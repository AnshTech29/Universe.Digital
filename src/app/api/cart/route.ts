import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { getCurrentSession, GUEST_CART_COOKIE_NAME } from "@/lib/auth/session";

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

export async function GET(req: NextRequest) {
  const session = await getCurrentSession();
  const guestToken = req.cookies.get(GUEST_CART_COOKIE_NAME)?.value;
  const items = await getCartItems(session?.userId, guestToken);
  return NextResponse.json({ items });
}

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = addSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
    if (!product || product.archived) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    if (product.stockQuantity <= 0) {
      return NextResponse.json({ error: "This product is currently out of stock." }, { status: 400 });
    }

    const session = await getCurrentSession();
    let guestToken = req.cookies.get(GUEST_CART_COOKIE_NAME)?.value;
    let setGuestCookie = false;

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
        return NextResponse.json(
          { error: `Only ${product.stockQuantity} unit(s) available in stock.` },
          { status: 400 }
        );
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
        return NextResponse.json(
          { error: `Only ${product.stockQuantity} unit(s) available in stock.` },
          { status: 400 }
        );
      }
      await prisma.cartItem.upsert({
        where: { guestToken_productId: { guestToken, productId: product.id } },
        update: { quantity: nextQty },
        create: { guestToken, productId: product.id, quantity: nextQty },
      });
    }

    const items = await getCartItems(session?.userId, guestToken);
    const res = NextResponse.json({ items });
    if (setGuestCookie && guestToken) {
      res.cookies.set(GUEST_CART_COOKIE_NAME, guestToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return res;
  } catch (err) {
    console.error("POST /api/cart error:", err);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

const patchSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(20),
});

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const session = await getCurrentSession();
    const guestToken = req.cookies.get(GUEST_CART_COOKIE_NAME)?.value;
    const item = await prisma.cartItem.findUnique({
      where: { id: parsed.data.itemId },
      include: { product: true },
    });

    if (!item) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }
    if ((session && item.userId !== session.userId) || (!session && item.guestToken !== guestToken)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (parsed.data.quantity === 0) {
      await prisma.cartItem.delete({ where: { id: item.id } });
    } else {
      if (parsed.data.quantity > item.product.stockQuantity) {
        return NextResponse.json(
          { error: `Only ${item.product.stockQuantity} unit(s) available in stock.` },
          { status: 400 }
        );
      }
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity: parsed.data.quantity },
      });
    }

    const items = await getCartItems(session?.userId, guestToken);
    return NextResponse.json({ items });
  } catch (err) {
    console.error("PATCH /api/cart error:", err);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  const guestToken = req.cookies.get(GUEST_CART_COOKIE_NAME)?.value;
  if (session) {
    await prisma.cartItem.deleteMany({ where: { userId: session.userId } });
  } else if (guestToken) {
    await prisma.cartItem.deleteMany({ where: { guestToken } });
  }
  return NextResponse.json({ items: [] });
}
