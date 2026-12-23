import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { getCurrentSession, GUEST_CART_COOKIE_NAME } from "@/lib/auth/session";
import { createPaymentOrder } from "@/lib/payments/razorpay";
import { computeStockStatus } from "@/lib/utils";

const checkoutSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  line1: z.string().min(4),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(5).max(10),
  paymentMethod: z.enum([
    "RAZORPAY_UPI",
    "RAZORPAY_CARD",
    "RAZORPAY_NETBANKING",
    "PAY_AT_STORE",
    "COD",
  ]),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in all required shipping and contact fields.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await getCurrentSession();
    const guestToken = req.cookies.get(GUEST_CART_COOKIE_NAME)?.value;

    if (!session && !guestToken) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const cartItems = await prisma.cartItem.findMany({
      where: session ? { userId: session.userId } : { guestToken },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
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

      // Clear cart
      await tx.cartItem.deleteMany({
        where: session ? { userId: session.userId } : { guestToken },
      });

      // Notify admin
      await tx.notification.create({
        data: {
          type: "ORDER",
          title: `New Order ${order.orderNumber}`,
          message: `${order.customerName} placed an order worth ₹${order.totalAmount.toLocaleString("en-IN")}.`,
          linkUrl: "/admin/orders",
        },
      });

      return { order, paymentOrder };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("POST /api/checkout error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 400 }
    );
  }
}
