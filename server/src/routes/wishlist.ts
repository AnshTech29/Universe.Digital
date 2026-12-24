import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { getSessionFromRequest } from "../lib/session.js";

const router = Router();

router.get("/", async (req, res, next) => {
  if (!env.dbStatus.valid) {
    res.json({ items: [] });
    return;
  }
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      res.json({ items: [] });
      return;
    }
    const items = await prisma.wishlistItem.findMany({
      where: { userId: session.userId },
      include: {
        product: {
          include: {
            brand: true,
            category: true,
            images: { take: 1, orderBy: { displayOrder: "asc" } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

const toggleSchema = z.object({ productId: z.string().min(1) });

router.post("/", async (req, res, next) => {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      res.status(401).json({ error: "Please sign in to save items to your wishlist." });
      return;
    }

    const parsed = toggleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid productId" });
      return;
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: session.userId, productId: parsed.data.productId } },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      res.json({ saved: false });
    } else {
      await prisma.wishlistItem.create({
        data: { userId: session.userId, productId: parsed.data.productId },
      });
      res.json({ saved: true });
    }
  } catch (err) {
    next(err);
  }
});

export default router;
