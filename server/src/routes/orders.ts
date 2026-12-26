import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: req.sessionUser!.userId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get("/track", async (req, res, next) => {
  try {
    const orderNumber = String(req.query.orderNumber || "").trim().toUpperCase();
    const contact = String(req.query.contact || "").trim().toLowerCase();

    if (!orderNumber) {
      res.status(400).json({ error: "Order number is required" });
      return;
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });

    if (!order) {
      res.status(404).json({ error: "No order found with that order number." });
      return;
    }

    if (contact && order.customerEmail.toLowerCase() !== contact && order.customerPhone !== contact) {
      res.status(403).json({ error: "Contact details do not match this order." });
      return;
    }

    res.json({
      order: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        fulfillmentStatus: order.fulfillmentStatus,
        trackingNumber: order.trackingNumber,
        courierName: order.courierName,
        estimatedDelivery: order.estimatedDelivery,
        createdAt: order.createdAt,
        items: order.items,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
