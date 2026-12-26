import { Router } from "express";
import { z } from "zod";
import { hashPassword, verifyPassword } from "../lib/crypto.js";
import { prisma } from "../lib/prisma.js";
import { checkRateLimit, resetRateLimit } from "../lib/rateLimit.js";
import {
  clearSessionCookie,
  getSessionFromRequest,
  GUEST_CART_COOKIE_NAME,
  setSessionCookie,
  signSessionToken,
} from "../lib/session.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(10).max(16).optional(),
  password: z.string().min(8).max(128),
  emailOptIn: z.boolean().optional().default(false),
  whatsappOptIn: z.boolean().optional().default(false),
});

router.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid registration details", issues: parsed.error.flatten() });
      return;
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        phone: parsed.data.phone?.trim() || null,
        passwordHash: hashPassword(parsed.data.password),
        role: "CUSTOMER",
        emailOptIn: parsed.data.emailOptIn,
        whatsappOptIn: parsed.data.whatsappOptIn,
      },
    });

    const guestToken = req.cookies?.[GUEST_CART_COOKIE_NAME] as string | undefined;
    if (guestToken) {
      const guestItems = await prisma.cartItem.findMany({ where: { guestToken } });
      for (const item of guestItems) {
        await prisma.cartItem.upsert({
          where: { userId_productId: { userId: user.id, productId: item.productId } },
          update: { quantity: { increment: item.quantity } },
          create: { userId: user.id, productId: item.productId, quantity: item.quantity },
        });
      }
      await prisma.cartItem.deleteMany({ where: { guestToken } });
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: "CUSTOMER",
    });

    setSessionCookie(res, token);
    res.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  requireAdmin: z.boolean().optional(),
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Valid email and password are required." });
      return;
    }

    const email = parsed.data.email.toLowerCase().trim();
    const ip = req.ip || "local";
    const rateKey = `login:${ip}:${email}`;
    const rate = checkRateLimit(rateKey);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many login attempts. Try again in ${rate.retryAfterSeconds}s.`,
      });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    if (parsed.data.requireAdmin && user.role !== "ADMIN") {
      res.status(403).json({ error: "Administrator privileges required." });
      return;
    }

    resetRateLimit(rateKey);

    if (user.role === "CUSTOMER") {
      const guestToken = req.cookies?.[GUEST_CART_COOKIE_NAME] as string | undefined;
      if (guestToken) {
        const guestItems = await prisma.cartItem.findMany({ where: { guestToken } });
        for (const item of guestItems) {
          await prisma.cartItem.upsert({
            where: { userId_productId: { userId: user.id, productId: item.productId } },
            update: { quantity: { increment: item.quantity } },
            create: { userId: user.id, productId: item.productId, quantity: item.quantity },
          });
        }
        await prisma.cartItem.deleteMany({ where: { guestToken } });
      }
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    });

    setSessionCookie(res, token);
    res.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", async (req, res) => {
  const endpoint = typeof req.body?.endpoint === "string" ? req.body.endpoint : "";
  if (endpoint) {
    await prisma.pushSubscription.deleteMany({ where: { endpoint } }).catch(() => {});
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get("/me", async (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) {
    res.json({ user: null });
    return;
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });
    res.json({ user });
  } catch {
    res.json({
      user: {
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
      },
    });
  }
});

export default router;
