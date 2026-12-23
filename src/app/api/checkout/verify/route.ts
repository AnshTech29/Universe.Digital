import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().optional(),
  razorpaySignature: z.string().optional(),
  sandboxApprove: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification payload" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const isSandboxOrder = parsed.data.razorpayOrderId.startsWith("order_sbx_");
    const paymentId =
      parsed.data.razorpayPaymentId ||
      (isSandboxOrder ? `pay_sbx_${crypto.randomBytes(6).toString("hex")}` : "");
    const signature =
      parsed.data.razorpaySignature ||
      (isSandboxOrder && parsed.data.sandboxApprove ? `sandbox_verified_${order.orderNumber}` : "");

    const valid = verifyRazorpaySignature(parsed.data.razorpayOrderId, paymentId, signature);
    if (!valid) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        fulfillmentStatus: "CONFIRMED",
        razorpayPaymentId: paymentId,
      },
      include: { items: true },
    });

    await prisma.payment.updateMany({
      where: { orderId: order.id, providerOrderId: parsed.data.razorpayOrderId },
      data: {
        status: "VERIFIED",
        providerPaymentId: paymentId,
      },
    });

    return NextResponse.json({ order: updated, isSandbox: isSandboxOrder });
  } catch (err) {
    console.error("POST /api/checkout/verify error:", err);
    return NextResponse.json({ error: "Payment verification error" }, { status: 500 });
  }
}
