import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { notifyAdmins, notifyCustomer } from "../lib/notifications.js";
import { prisma } from "../lib/prisma.js";
import { getSessionFromRequest } from "../lib/session.js";

const router = Router();

const sellSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email(),
  deviceType: z.string().min(2),
  brand: z.string().min(2),
  model: z.string().min(1),
  processor: z.string().min(2),
  ram: z.string().min(2),
  storage: z.string().min(2),
  age: z.string().min(1),
  condition: z.string().min(2),
  expectedPrice: z.number().int().positive(),
  description: z.string().min(5),
  imageUrls: z.array(z.string()).default([]),
});

router.post("/sell-requests", async (req, res, next) => {
  try {
    const parsed = sellSchema.safeParse({
      ...req.body,
      expectedPrice: Number(req.body?.expectedPrice),
    });

    if (!parsed.success) {
      res.status(400).json({ error: "Please complete all required device specification fields." });
      return;
    }

    const session = getSessionFromRequest(req);
    const requestNumber = `SELL-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const sellRequest = await prisma.sellRequest.create({
      data: {
        requestNumber,
        customerId: session?.userId ?? null,
        fullName: parsed.data.fullName.trim(),
        phone: parsed.data.phone.trim(),
        email: parsed.data.email.toLowerCase().trim(),
        deviceType: parsed.data.deviceType,
        brand: parsed.data.brand,
        model: parsed.data.model,
        processor: parsed.data.processor,
        ram: parsed.data.ram,
        storage: parsed.data.storage,
        age: parsed.data.age,
        condition: parsed.data.condition,
        expectedPrice: parsed.data.expectedPrice,
        description: parsed.data.description,
        images: {
          create: parsed.data.imageUrls.map((imageUrl) => ({ imageUrl })),
        },
      },
      include: { images: true },
    });

    await notifyAdmins({
      type: "SELL_REQUEST",
      title: `New Sell Request ${requestNumber}`,
      message: `${parsed.data.fullName} submitted ${parsed.data.brand} ${parsed.data.model} (Expected ₹${parsed.data.expectedPrice.toLocaleString("en-IN")}).`,
      linkUrl: "/admin/sell-requests",
    });

    if (session?.userId) {
      await notifyCustomer({
        userId: session.userId,
        type: "SELL_REQUEST",
        title: `Trade-In ${requestNumber} Submitted`,
        message: `We received your valuation request for ${parsed.data.brand} ${parsed.data.model}. Our team will send an offer shortly.`,
        linkUrl: "/account",
      });
    }

    res.status(201).json({ sellRequest });
  } catch (err) {
    next(err);
  }
});

const quoteSchema = z.object({
  customerName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  company: z.string().optional(),
  requirements: z.string().min(5),
  budget: z.string().optional(),
});

router.post("/quotes", async (req, res, next) => {
  try {
    const parsed = quoteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please complete all required quote fields." });
      return;
    }

    const requestNumber = `QT-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const quote = await prisma.quoteRequest.create({
      data: {
        requestNumber,
        customerName: parsed.data.customerName.trim(),
        email: parsed.data.email.toLowerCase().trim(),
        phone: parsed.data.phone.trim(),
        company: parsed.data.company?.trim() || null,
        requirements: parsed.data.requirements.trim(),
        budget: parsed.data.budget?.trim() || null,
      },
    });

    await notifyAdmins({
      type: "QUOTE",
      title: `New Quote Request ${requestNumber}`,
      message: `${quote.customerName} requested a custom/bulk quote.`,
      linkUrl: "/admin/dashboard",
    });

    res.status(201).json({ quote });
  } catch (err) {
    next(err);
  }
});

export default router;
