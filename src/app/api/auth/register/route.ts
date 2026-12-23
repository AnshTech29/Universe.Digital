import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { hashPassword } from "@/lib/auth/crypto";
import { GUEST_CART_COOKIE_NAME, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(10).max(16).optional(),
  password: z.string().min(8).max(128),
  emailOptIn: z.boolean().optional().default(false),
  whatsappOptIn: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid registration details", issues: parsed.error.flatten() }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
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

    // Merge guest cart if present
    const guestToken = req.cookies.get(GUEST_CART_COOKIE_NAME)?.value;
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

    const res = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
