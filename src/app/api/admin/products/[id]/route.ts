import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";
import { computeStockStatus } from "@/lib/utils";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const nextQty = body.stockQuantity !== undefined ? Number(body.stockQuantity) : existing.stockQuantity;
    const lowLimit = body.lowStockLimit !== undefined ? Number(body.lowStockLimit) : existing.lowStockLimit;
    const stockStatus = computeStockStatus(nextQty, lowLimit);

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          name: body.name ?? existing.name,
          modelNumber: body.modelNumber ?? existing.modelNumber,
          sku: body.sku ?? existing.sku,
          brandId: body.brandId ?? existing.brandId,
          categoryId: body.categoryId ?? existing.categoryId,
          description: body.description ?? existing.description,
          processor: body.processor !== undefined ? body.processor : existing.processor,
          ram: body.ram !== undefined ? body.ram : existing.ram,
          storage: body.storage !== undefined ? body.storage : existing.storage,
          gpu: body.gpu !== undefined ? body.gpu : existing.gpu,
          screenSize: body.screenSize !== undefined ? body.screenSize : existing.screenSize,
          refreshRate: body.refreshRate !== undefined ? body.refreshRate : existing.refreshRate,
          price: body.price !== undefined ? Number(body.price) : existing.price,
          costPrice: body.costPrice !== undefined ? (body.costPrice ? Number(body.costPrice) : null) : existing.costPrice,
          discountPrice:
            body.discountPrice !== undefined
              ? body.discountPrice
                ? Number(body.discountPrice)
                : null
              : existing.discountPrice,
          stockQuantity: nextQty,
          lowStockLimit: lowLimit,
          stockStatus,
          condition: body.condition ?? existing.condition,
          warranty: body.warranty ?? existing.warranty,
          featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
          bestSeller: body.bestSeller !== undefined ? Boolean(body.bestSeller) : existing.bestSeller,
          archived: body.archived !== undefined ? Boolean(body.archived) : existing.archived,
        },
        include: { brand: true, category: true, images: true },
      });

      if (nextQty !== existing.stockQuantity) {
        await tx.inventoryMovement.create({
          data: {
            productId: id,
            movementType: "MANUAL_ADJUSTMENT",
            quantityChange: nextQty - existing.stockQuantity,
            previousQty: existing.stockQuantity,
            newQty: nextQty,
            reason: body.adjustmentReason || "Admin product update",
            performedById: admin.userId,
          },
        });
      }

      return prod;
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("PATCH /api/admin/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await prisma.product.update({
    where: { id },
    data: { archived: true },
  });

  return NextResponse.json({ archived: true });
}
