import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { FALLBACK_PRODUCTS, fallbackGuestCart } from "../data/dummyCatalog.js";
import { prisma } from "../lib/prisma.js";
import { getSessionFromRequest, GUEST_CART_COOKIE_NAME } from "../lib/session.js";

const router = Router();

function getFallbackCartItems(guestToken?: string) {
  if (!guestToken) return [];
  const entries = fallbackGuestCart.get(guestToken) || [];
  return entries
    .map((e) => {
      const product = FALLBACK_PRODUCTS.find((p) => p.id === e.productId);
      if (!product) return null;
      return { id: e.id, productId: e.productId, quantity: e.quantity, product };
    })
    .filter(Boolean);
}

async function getCartItems(userId?: string, guestToken?: string) {
  if (!userId && !guestToken) return [];
  return prisma.cartItem.findMany({
    where: userId ? { userId } : { guestToken },
    include: {
      product: {
        include: {
          brand: true,
          category: true,
          images: { take: 1, orderBy: { displayOrder: "asc" } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

router.get("/", async (req, res, next) => {
  const guestToken = req.cookies?.[GUEST_CART_COOKIE_NAME] as string | undefined;
  if (!env.dbStatus.valid) {
    res.json({ items: getFallbackCartItems(guestToken) });
    return;
  }
  try {
    const session = getSessionFromRequest(req);
    const items = await getCartItems(session?.userId, guestToken);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
});

router.post("/", async (req, res, next) => {
  const parsed = addSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid cart item" });
    return;
  }

  let guestToken = req.cookies?.[GUEST_CART_COOKIE_NAME] as string | undefined;
  let setGuestCookie = false;

  if (!env.dbStatus.valid) {
    const product = FALLBACK_PRODUCTS.find((p) => p.id === parsed.data.productId);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    if (product.stockQuantity <= 0) {
      res.status(400).json({ error: "This product is currently out of stock." });
      return;
    }
    if (!guestToken) {
      guestToken = crypto.randomUUID();
      setGuestCookie = true;
    }
    const list = fallbackGuestCart.get(guestToken) || [];
    const existing = list.find((i) => i.productId === product.id);
    const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
    if (nextQty > product.stockQuantity) {
      res.status(400).json({ error: `Only ${product.stockQuantity} unit(s) available in stock.` });
      return;
    }
    if (existing) existing.quantity = nextQty;
    else list.push({ id: crypto.randomUUID(), productId: product.id, quantity: nextQty });
    fallbackGuestCart.set(guestToken, list);

    if (setGuestCookie) {
      res.cookie(GUEST_CART_COOKIE_NAME, guestToken, {
        httpOnly: true,
        sameSite: env.isProduction ? "none" : "lax",
        secure: env.isProduction,
        path: "/",
        maxAge: 1000 * 60 * 60 * 24 * 30,
      });
    }
    res.json({ items: getFallbackCartItems(guestToken) });
    return;
  }

  try {
    const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
    if (!product || product.archived) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    if (product.stockQuantity <= 0) {
      res.status(400).json({ error: "This product is currently out of stock." });
      return;
    }

    const session = getSessionFromRequest(req);
    if (!session && !guestToken) {
      guestToken = crypto.randomUUID();
      setGuestCookie = true;
    }

    if (session) {
      const existing = await prisma.cartItem.findUnique({
        where: { userId_productId: { userId: session.userId, productId: product.id } },
      });
      const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
      if (nextQty > product.stockQuantity) {
        res.status(400).json({ error: `Only ${product.stockQuantity} unit(s) available in stock.` });
        return;
      }
      await prisma.cartItem.upsert({
        where: { userId_productId: { userId: session.userId, productId: product.id } },
        update: { quantity: nextQty },
        create: { userId: session.userId, productId: product.id, quantity: nextQty },
      });
    } else if (guestToken) {
      const existing = await prisma.cartItem.findUnique({
        where: { guestToken_productId: { guestToken, productId: product.id } },
      });
      const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
      if (nextQty > product.stockQuantity) {
        res.status(400).json({ error: `Only ${product.stockQuantity} unit(s) available in stock.` });
        return;
      }
      await prisma.cartItem.upsert({
        where: { guestToken_productId: { guestToken, productId: product.id } },
        update: { quantity: nextQty },
        create: { guestToken, productId: product.id, quantity: nextQty },
      });
    }

    const items = await getCartItems(session?.userId, guestToken);
    if (setGuestCookie && guestToken) {
      res.cookie(GUEST_CART_COOKIE_NAME, guestToken, {
        httpOnly: true,
        sameSite: env.isProduction ? "none" : "lax",
        secure: env.isProduction,
        path: "/",
        maxAge: 1000 * 60 * 60 * 24 * 30,
      });
    }
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

const patchSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(20),
});

router.patch("/", async (req, res, next) => {
  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const guestToken = req.cookies?.[GUEST_CART_COOKIE_NAME] as string | undefined;

  if (!env.dbStatus.valid) {
    if (!guestToken) {
      res.status(404).json({ error: "Cart item not found" });
      return;
    }
    const list = fallbackGuestCart.get(guestToken) || [];
    const idx = list.findIndex((i) => i.id === parsed.data.itemId);
    if (idx === -1) {
      res.status(404).json({ error: "Cart item not found" });
      return;
    }
    if (parsed.data.quantity === 0) {
      list.splice(idx, 1);
    } else {
      const product = FALLBACK_PRODUCTS.find((p) => p.id === list[idx].productId);
      if (product && parsed.data.quantity > product.stockQuantity) {
        res.status(400).json({ error: `Only ${product.stockQuantity} unit(s) available in stock.` });
        return;
      }
      list[idx].quantity = parsed.data.quantity;
    }
    fallbackGuestCart.set(guestToken, list);
    res.json({ items: getFallbackCartItems(guestToken) });
    return;
  }

  try {
    const session = getSessionFromRequest(req);
    const item = await prisma.cartItem.findUnique({
      where: { id: parsed.data.itemId },
      include: { product: true },
    });

    if (!item) {
      res.status(404).json({ error: "Cart item not found" });
      return;
    }
    if ((session && item.userId !== session.userId) || (!session && item.guestToken !== guestToken)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    if (parsed.data.quantity === 0) {
      await prisma.cartItem.delete({ where: { id: item.id } });
    } else {
      if (parsed.data.quantity > item.product.stockQuantity) {
        res.status(400).json({ error: `Only ${item.product.stockQuantity} unit(s) available in stock.` });
        return;
      }
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity: parsed.data.quantity },
      });
    }

    const items = await getCartItems(session?.userId, guestToken);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.delete("/", async (req, res, next) => {
  const guestToken = req.cookies?.[GUEST_CART_COOKIE_NAME] as string | undefined;
  if (!env.dbStatus.valid) {
    if (guestToken) fallbackGuestCart.delete(guestToken);
    res.json({ items: [] });
    return;
  }

  try {
    const session = getSessionFromRequest(req);
    if (session) {
      await prisma.cartItem.deleteMany({ where: { userId: session.userId } });
    } else if (guestToken) {
      await prisma.cartItem.deleteMany({ where: { guestToken } });
    }
    res.json({ items: [] });
  } catch (err) {
    next(err);
  }
});

export default router;
