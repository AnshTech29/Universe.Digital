import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";

const quoteSchema = z.object({
  customerName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  company: z.string().optional(),
  requirements: z.string().min(5),
  budget: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    const requestNumber = `QTE-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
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

    return NextResponse.json({ quote }, { status: 201 });
  } catch (err) {
    console.error("POST /api/quotes error:", err);
    return NextResponse.json({ error: "Failed to submit quote request" }, { status: 500 });
  }
}
