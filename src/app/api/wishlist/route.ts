import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { getCurrentSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ items: [] });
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
  return NextResponse.json({ items });
}

const toggleSchema = z.object({ productId: z.string().min(1) });

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in to save items to your wishlist." }, { status: 401 });
  }

  const body = await req.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.userId, productId: parsed.data.productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  } else {
    await prisma.wishlistItem.create({
      data: { userId: session.userId, productId: parsed.data.productId },
    });
    return NextResponse.json({ saved: true });
  }
}
