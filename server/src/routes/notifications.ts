import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { ensureVapidKeys, registerSseClient } from "../lib/notifications.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/vapid-public-key", async (_req, res, next) => {
  try {
    const { publicKey } = await ensureVapidKeys();
    res.json({ publicKey });
  } catch (err) {
    next(err);
  }
});

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

router.post("/subscribe", requireAuth, async (req, res, next) => {
  try {
    const parsed = subscribeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid push subscription payload" });
      return;
    }

    const user = req.sessionUser!;
    await prisma.pushSubscription.upsert({
      where: { endpoint: parsed.data.endpoint },
      update: {
        userId: user.userId,
        role: user.role,
        p256dh: parsed.data.keys.p256dh,
        auth: parsed.data.keys.auth,
        userAgent: req.headers["user-agent"] || null,
      },
      create: {
        userId: user.userId,
        role: user.role,
        endpoint: parsed.data.endpoint,
        p256dh: parsed.data.keys.p256dh,
        auth: parsed.data.keys.auth,
        userAgent: req.headers["user-agent"] || null,
      },
    });

    res.json({ subscribed: true });
  } catch (err) {
    next(err);
  }
});

router.post("/unsubscribe", async (req, res, next) => {
  try {
    const endpoint = typeof req.body?.endpoint === "string" ? req.body.endpoint : "";
    if (endpoint && env.dbStatus.valid) {
      await prisma.pushSubscription.deleteMany({ where: { endpoint } });
    }
    res.json({ unsubscribed: true });
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const user = req.sessionUser!;
    const where =
      user.role === "ADMIN"
        ? { OR: [{ userId: null }, { userId: user.userId }] }
        : { userId: user.userId };

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.notification.count({
        where: { ...where, isRead: false },
      }),
    ]);

    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
});

router.patch("/read", requireAuth, async (req, res, next) => {
  try {
    const user = req.sessionUser!;
    const where =
      user.role === "ADMIN"
        ? { OR: [{ userId: null }, { userId: user.userId }] }
        : { userId: user.userId };

    if (req.body?.all) {
      await prisma.notification.updateMany({ where: { ...where, isRead: false }, data: { isRead: true } });
    } else if (typeof req.body?.id === "string") {
      await prisma.notification.updateMany({ where: { id: req.body.id, ...where }, data: { isRead: true } });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get("/stream", requireAuth, (req, res) => {
  const user = req.sessionUser!;
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ userId: user.userId, role: user.role })}\n\n`);

  const clientId = crypto.randomUUID();
  const cleanup = registerSseClient({
    id: clientId,
    userId: user.userId,
    role: user.role,
    res,
  });

  const keepAlive = setInterval(() => {
    res.write(": ping\n\n");
  }, 25000);

  req.on("close", () => {
    clearInterval(keepAlive);
    cleanup();
  });
});

export default router;
