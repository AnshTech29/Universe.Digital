import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";
import { computeStockStatus } from "@/lib/utils";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();

  const existing = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const nextFulfillment = body.fulfillmentStatus || existing.fulfillmentStatus;
  const shouldRestoreStock =
    (nextFulfillment === "CANCELLED" || nextFulfillment === "RETURNED") &&
    existing.fulfillmentStatus !== "CANCELLED" &&
    existing.fulfillmentStatus !== "RETURNED";

  const updated = await prisma.$transaction(async (tx) => {
    if (shouldRestoreStock) {
      for (const item of existing.items) {
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (prod) {
          const newQty = prod.stockQuantity + item.quantity;
          await tx.product.update({
            where: { id: prod.id },
            data: {
              stockQuantity: newQty,
              stockStatus: computeStockStatus(newQty, prod.lowStockLimit),
            },
          });
          await tx.inventoryMovement.create({
            data: {
              productId: prod.id,
              movementType: "ORDER_RESTORE",
              quantityChange: item.quantity,
              previousQty: prod.stockQuantity,
              newQty,
              reason: `Order ${existing.orderNumber} ${nextFulfillment}`,
              performedById: admin.userId,
            },
          });
        }
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        fulfillmentStatus: nextFulfillment,
        paymentStatus: body.paymentStatus || existing.paymentStatus,
        trackingNumber: body.trackingNumber !== undefined ? body.trackingNumber : existing.trackingNumber,
        courierName: body.courierName !== undefined ? body.courierName : existing.courierName,
        notes: body.notes !== undefined ? body.notes : existing.notes,
      },
      include: { items: true },
    });
  });

  return NextResponse.json({ order: updated });
}
