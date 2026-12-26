import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { notifyAdmins, notifyCustomer } from "../lib/notifications.js";
import { prisma } from "../lib/prisma.js";
import { getSessionFromRequest } from "../lib/session.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const bookingSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  serviceType: z.string().min(2),
  deviceModel: z.string().min(2),
  issueDescription: z.string().min(5),
  visitMode: z.enum(["DOORSTEP", "IN_STORE"]).default("DOORSTEP"),
  address: z.string().optional(),
  preferredSlot: z.string().optional(),
});

router.post("/bookings", async (req, res, next) => {
  try {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please fill in all required service booking fields." });
      return;
    }

    const session = getSessionFromRequest(req);
    const bookingNumber = `SRV-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const booking = await prisma.serviceBooking.create({
      data: {
        bookingNumber,
        customerId: session?.userId ?? null,
        customerName: parsed.data.customerName.trim(),
        customerEmail: parsed.data.customerEmail.toLowerCase().trim(),
        customerPhone: parsed.data.customerPhone.trim(),
        serviceType: parsed.data.serviceType.trim(),
        deviceModel: parsed.data.deviceModel.trim(),
        issueDescription: parsed.data.issueDescription.trim(),
        visitMode: parsed.data.visitMode,
        address: parsed.data.address?.trim() || null,
        preferredSlot: parsed.data.preferredSlot?.trim() || null,
        status: "PENDING",
      },
    });

    await notifyAdmins({
      type: "SERVICE_BOOKING",
      title: `New Service Booking ${bookingNumber}`,
      message: `${booking.customerName} booked ${booking.serviceType} (${booking.visitMode}) for ${booking.deviceModel}.`,
      linkUrl: "/admin/service-bookings",
    });

    if (session?.userId) {
      await notifyCustomer({
        userId: session.userId,
        type: "SERVICE_BOOKING",
        title: `Service Booking ${bookingNumber} Received`,
        message: `We received your ${booking.serviceType} request for ${booking.deviceModel}. You will get an alert as soon as a technician & arrival time is assigned.`,
        linkUrl: "/account",
      });
    }

    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
});

router.get("/bookings", requireAuth, async (req, res, next) => {
  try {
    const bookings = await prisma.serviceBooking.findMany({
      where: { customerId: req.sessionUser!.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

export default router;
