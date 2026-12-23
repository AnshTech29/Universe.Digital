import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";
import { slugify } from "@/lib/utils";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();

  const existing = await prisma.sellRequest.findUnique({
    where: { id },
    include: { images: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Sell request not found" }, { status: 404 });
  }

  const updated = await prisma.sellRequest.update({
    where: { id },
    data: {
      status: body.status ?? existing.status,
      offeredPrice: body.offeredPrice !== undefined ? Number(body.offeredPrice) : existing.offeredPrice,
      adminNotes: body.adminNotes !== undefined ? body.adminNotes : existing.adminNotes,
    },
    include: { images: true },
  });

  // Optionally convert acquired device into an inventory product
  if (body.convertToInventory && !existing.acquiredProductId) {
    const fallbackCategory = await prisma.category.findFirst({ orderBy: { displayOrder: "asc" } });
    const fallbackBrand =
      (await prisma.brand.findFirst({ where: { name: { contains: existing.brand } } })) ||
      (await prisma.brand.findFirst());

    if (fallbackCategory && fallbackBrand) {
      const sellingPrice = Number(body.sellingPrice) || updated.offeredPrice || updated.expectedPrice;
      const sku = `USED-${existing.requestNumber}`;
      const slug = `${slugify(`${existing.brand}-${existing.model}`)}-${Date.now().toString().slice(-4)}`;

      const createdProduct = await prisma.product.create({
        data: {
          name: `${existing.brand} ${existing.model} (Certified Pre-Owned)`,
          slug,
          modelNumber: existing.model,
          sku,
          brandId: fallbackBrand.id,
          categoryId: fallbackCategory.id,
          description: existing.description,
          processor: existing.processor,
          ram: existing.ram,
          storage: existing.storage,
          price: sellingPrice,
          costPrice: updated.offeredPrice || updated.expectedPrice,
          stockQuantity: 1,
          stockStatus: "LOW_STOCK",
          condition: `Pre-Owned (${existing.condition})`,
          warranty: "3 Months Store Testing Warranty",
          images: {
            create: existing.images.map((img, i) => ({
              imageUrl: img.imageUrl,
              altText: `${existing.brand} ${existing.model}`,
              viewType: i === 0 ? "front" : "detail",
              displayOrder: i,
            })),
          },
          inventoryMovements: {
            create: {
              movementType: "ACQUISITION",
              quantityChange: 1,
              previousQty: 0,
              newQty: 1,
              reason: `Acquired from Sell Request ${existing.requestNumber}`,
              performedById: admin.userId,
            },
          },
        },
      });

      const finalReq = await prisma.sellRequest.update({
        where: { id },
        data: { status: "ACQUIRED", acquiredProductId: createdProduct.id },
        include: { images: true },
      });

      return NextResponse.json({ sellRequest: finalReq, createdProduct });
    }
  }

  return NextResponse.json({ sellRequest: updated });
}
