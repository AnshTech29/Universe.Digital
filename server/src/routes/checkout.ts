import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { notifyAdmins, notifyCustomer } from "../lib/notifications.js";
import { prisma } from "../lib/prisma.js";
import { createPaymentOrder, verifyRazorpaySignature } from "../lib/razorpay.js";
import { getSessionFromRequest, GUEST_CART_COOKIE_NAME } from "../lib/session.js";
import { computeStockStatus } from "../lib/utils.js";

const router = Router();

const checkoutSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  line1: z.string().min(4),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(5).max(10),
  fulfillmentType: z.enum(["DELIVERY", "KERBSIDE_PICKUP", "IN_STORE_PICKUP"]).optional().default("DELIVERY"),
  paymentMethod: z.enum([
    "RAZORPAY_UPI",
    "RAZORPAY_CARD",
    "RAZORPAY_NETBANKING",
    "PAY_AT_STORE",
    "COD",
  ]),
  notes: z.string().optional(),
});

router.post("/", async (req, res) => {
  try {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Please fill in all required shipping and contact fields.",
        issues: parsed.error.flatten(),
      });
      return;
    }

    const session = getSessionFromRequest(req);
    const guestToken = req.cookies?.[GUEST_CART_COOKIE_NAME] as string | undefined;

    if (!session && !guestToken) {
      res.status(400).json({ error: "Your cart is empty." });
      return;
    }

    const cartItems = await prisma.cartItem.findMany({
      where: session ? { userId: session.userId } : { guestToken },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      res.status(400).json({ error: "Your cart is empty." });
      return;
    }

    const orderNumber = `UD-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData: Array<{
        productId: string;
        productName: string;
        sku: string;
        quantity: number;
        unitPrice: number;
      }> = [];

      for (const item of cartItems) {
        const freshProduct = await tx.product.findUnique({ where: { id: item.productId } });
        if (!freshProduct || freshProduct.archived) {
          throw new Error(`Product "${item.product.name}" is no longer available.`);
        }
        if (freshProduct.stockQuantity < item.quantity) {
          throw new Error(
            `Insufficient stock for "${freshProduct.name}". Available: ${freshProduct.stockQuantity}.`
          );
        }

        const unitPrice = freshProduct.discountPrice ?? freshProduct.price;
        subtotal += unitPrice * item.quantity;

        const newQty = freshProduct.stockQuantity - item.quantity;
        await tx.product.update({
          where: { id: freshProduct.id },
          data: {
            stockQuantity: newQty,
            stockStatus: computeStockStatus(newQty, freshProduct.lowStockLimit),
          },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: freshProduct.id,
            movementType: "ORDER_DEDUCTION",
            quantityChange: -item.quantity,
            previousQty: freshProduct.stockQuantity,
            newQty,
            reason: `Order ${orderNumber}`,
            performedById: session?.userId ?? null,
          },
        });

        orderItemsData.push({
          productId: freshProduct.id,
          productName: freshProduct.name,
          sku: freshProduct.sku,
          quantity: item.quantity,
          unitPrice,
        });
      }

      const shippingFee = 0;
      const totalAmount = subtotal + shippingFee;
      const isOnline = parsed.data.paymentMethod.startsWith("RAZORPAY_");
      const paymentOrder = isOnline ? await createPaymentOrder(totalAmount, orderNumber) : null;

      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId: session?.userId ?? null,
          customerName: parsed.data.customerName.trim(),
          customerEmail: parsed.data.customerEmail.toLowerCase().trim(),
          customerPhone: parsed.data.customerPhone.trim(),
          subtotal,
          discount: 0,
          shippingFee,
          totalAmount,
          paymentMethod: parsed.data.paymentMethod,
          paymentStatus: "PENDING",
          fulfillmentStatus: isOnline ? "PENDING" : "CONFIRMED",
          razorpayOrderId: paymentOrder?.orderId ?? null,
          shippingAddressJson: JSON.stringify({
            fulfillmentType: parsed.data.fulfillmentType,
            line1: parsed.data.line1,
            line2: parsed.data.line2 || "",
            city: parsed.data.city,
            state: parsed.data.state,
            pincode: parsed.data.pincode,
          }),
          notes: parsed.data.notes || null,
          items: {
            create: orderItemsData,
          },
          payments: paymentOrder
            ? {
                create: {
                  provider: paymentOrder.provider,
                  providerOrderId: paymentOrder.orderId,
                  amount: totalAmount,
                  status: "CREATED",
                  method: parsed.data.paymentMethod,
                },
              }
            : undefined,
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({
        where: session ? { userId: session.userId } : { guestToken },
      });

      return { order, paymentOrder };
    });

    await notifyAdmins({
      type: "ORDER",
      title: `New Order ${result.order.orderNumber}`,
      message: `${result.order.customerName} placed an order worth ₹${result.order.totalAmount.toLocaleString("en-IN")} (${parsed.data.fulfillmentType}).`,
      linkUrl: "/admin/orders",
    });

    if (session?.userId) {
      await notifyCustomer({
        userId: session.userId,
        type: "ORDER",
        title: `Order ${result.order.orderNumber} Placed`,
        message: `Thank you ${result.order.customerName}! Your order worth ₹${result.order.totalAmount.toLocaleString("en-IN")} is ${result.order.fulfillmentStatus}. You will be notified once delivery timing is scheduled.`,
        linkUrl: `/track-order?orderNumber=${result.order.orderNumber}`,
      });
    }

    res.status(201).json(result);
  } catch (err) {
    console.error("POST /api/checkout error:", err);
    res.status(400).json({ error: err instanceof Error ? err.message : "Checkout failed" });
  }
});

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().optional(),
  razorpaySignature: z.string().optional(),
  sandboxApprove: z.boolean().optional(),
});

router.post("/verify", async (req, res, next) => {
  try {
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid verification payload" });
      return;
    }

    const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    const isSandboxOrder = parsed.data.razorpayOrderId.startsWith("order_sbx_");
    const paymentId =
      parsed.data.razorpayPaymentId ||
      (isSandboxOrder ? `pay_sbx_${crypto.randomBytes(6).toString("hex")}` : "");
    const signature =
      parsed.data.razorpaySignature ||
      (isSandboxOrder && parsed.data.sandboxApprove ? `sandbox_verified_${order.orderNumber}` : "");

    const valid = verifyRazorpaySignature(parsed.data.razorpayOrderId, paymentId, signature);
    if (!valid) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      res.status(400).json({ error: "Payment signature verification failed." });
      return;
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        fulfillmentStatus: "CONFIRMED",
        razorpayPaymentId: paymentId,
      },
      include: { items: true },
    });

    await prisma.payment.updateMany({
      where: { orderId: order.id, providerOrderId: parsed.data.razorpayOrderId },
      data: {
        status: "VERIFIED",
        providerPaymentId: paymentId,
      },
    });

    await notifyAdmins({
      type: "ORDER",
      title: `Payment Verified · ${updated.orderNumber}`,
      message: `${updated.customerName} completed payment of ₹${updated.totalAmount.toLocaleString("en-IN")}.`,
      linkUrl: "/admin/orders",
    });

    if (updated.customerId) {
      await notifyCustomer({
        userId: updated.customerId,
        type: "ORDER",
        title: `Payment Confirmed for ${updated.orderNumber}`,
        message: `Your payment of ₹${updated.totalAmount.toLocaleString("en-IN")} is verified. Order status: ${updated.fulfillmentStatus}.`,
        linkUrl: `/track-order?orderNumber=${updated.orderNumber}`,
      });
    }

    res.json({ order: updated, isSandbox: isSandboxOrder });
  } catch (err) {
    next(err);
  }
});

export default router;
