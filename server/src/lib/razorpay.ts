import crypto from "node:crypto";
import { env } from "../config/env.js";

export interface RazorpayOrderResult {
  provider: "razorpay_live" | "razorpay_sandbox";
  orderId: string;
  amountPaise: number;
  currency: string;
  keyId: string | null;
  isSandbox: boolean;
}

export async function createPaymentOrder(amountInr: number, receipt: string): Promise<RazorpayOrderResult> {
  const keyId = env.razorpayKeyId;
  const keySecret = env.razorpayKeySecret;
  const amountPaise = Math.round(amountInr * 100);

  if (keyId && keySecret) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Razorpay order creation failed: ${errText}`);
    }

    const data = (await res.json()) as { id: string };
    return {
      provider: "razorpay_live",
      orderId: data.id,
      amountPaise,
      currency: "INR",
      keyId,
      isSandbox: false,
    };
  }

  return {
    provider: "razorpay_sandbox",
    orderId: `order_sbx_${crypto.randomBytes(8).toString("hex")}`,
    amountPaise,
    currency: "INR",
    keyId: null,
    isSandbox: true,
  };
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string
): boolean {
  const keySecret = env.razorpayKeySecret;
  if (!keySecret) {
    return signature.startsWith("sandbox_verified_");
  }
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected);
  const sigBuf = Buffer.from(signature);
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}
