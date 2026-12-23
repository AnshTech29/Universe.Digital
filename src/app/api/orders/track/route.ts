import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim().toUpperCase();
  const contact = req.nextUrl.searchParams.get("contact")?.trim().toLowerCase();

  if (!orderNumber) {
    return NextResponse.json({ error: "Order number is required" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "No order found with that order number." }, { status: 404 });
  }

  if (contact && order.customerEmail.toLowerCase() !== contact && order.customerPhone !== contact) {
    return NextResponse.json({ error: "Contact details do not match this order." }, { status: 403 });
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      fulfillmentStatus: order.fulfillmentStatus,
      trackingNumber: order.trackingNumber,
      courierName: order.courierName,
      createdAt: order.createdAt,
      items: order.items,
    },
  });
}
