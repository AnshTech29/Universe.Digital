import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { verifyPassword } from "@/lib/auth/crypto";
import { checkRateLimit, resetRateLimit } from "@/lib/auth/rate-limit";
import { GUEST_CART_COOKIE_NAME, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  requireAdmin: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email and password are required." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rateKey = `login:${ip}:${email}`;
    const rate = checkRateLimit(rateKey);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Try again in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (parsed.data.requireAdmin && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Administrator privileges required." }, { status: 403 });
    }

    resetRateLimit(rateKey);

    if (user.role === "CUSTOMER") {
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
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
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
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
