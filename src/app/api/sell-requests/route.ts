import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { getCurrentSession } from "@/lib/auth/session";

const sellSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email(),
  deviceType: z.string().min(2),
  brand: z.string().min(2),
  model: z.string().min(2),
  processor: z.string().min(2),
  ram: z.string().min(2),
  storage: z.string().min(2),
  age: z.string().min(1),
  condition: z.string().min(2),
  expectedPrice: z.number().int().positive(),
  description: z.string().min(5),
  imageUrls: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = sellSchema.safeParse({
      ...body,
      expectedPrice: Number(body.expectedPrice),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required device fields.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await getCurrentSession();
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
        status: "PENDING",
        images: {
          create: parsed.data.imageUrls.map((url) => ({ imageUrl: url })),
        },
      },
      include: { images: true },
    });

    await prisma.notification.create({
      data: {
        type: "SELL_REQUEST",
        title: `New Sell Request ${requestNumber}`,
        message: `${parsed.data.fullName} wants to sell ${parsed.data.brand} ${parsed.data.model} (Expected ₹${parsed.data.expectedPrice.toLocaleString("en-IN")}).`,
        linkUrl: "/admin/sell-requests",
      },
    });

    return NextResponse.json({ sellRequest }, { status: 201 });
  } catch (err) {
    console.error("POST /api/sell-requests error:", err);
    return NextResponse.json({ error: "Failed to submit sell request" }, { status: 500 });
  }
}
