import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";
import { computeStockStatus } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const filter = req.nextUrl.searchParams.get("filter");
  const format = req.nextUrl.searchParams.get("format");

  const products = await prisma.product.findMany({
    where: {
      archived: false,
      ...(filter === "low" ? { stockStatus: "LOW_STOCK" } : {}),
      ...(filter === "out" ? { stockStatus: "OUT_OF_STOCK" } : {}),
    },
    include: { brand: true, category: true },
    orderBy: [{ stockQuantity: "asc" }, { name: "asc" }],
  });

  if (format === "csv") {
    const header = "SKU,Name,Category,Brand,StockQuantity,LowStockLimit,StockStatus,PriceINR\n";
    const rows = products
      .map(
        (p) =>
          `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category.name}","${p.brand.name}",${p.stockQuantity},${p.lowStockLimit},"${p.stockStatus}",${p.price}`
      )
      .join("\n");
    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="universe-digital-inventory.csv"',
      },
    });
  }

  const movements = await prisma.inventoryMovement.findMany({
    take: 40,
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true, sku: true } },
      performedBy: { select: { name: true } },
    },
  });

  return NextResponse.json({ products, movements });
}

const adjustSchema = z.object({
  productId: z.string().min(1),
  newQuantity: z.number().int().min(0),
  reason: z.string().min(2),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = adjustSchema.safeParse({
    ...body,
    newQuantity: Number(body.newQuantity),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid stock adjustment" }, { status: 400 });
  }

  const existing = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const delta = parsed.data.newQuantity - existing.stockQuantity;
  const stockStatus = computeStockStatus(parsed.data.newQuantity, existing.lowStockLimit);

  const updated = await prisma.$transaction(async (tx) => {
    const prod = await tx.product.update({
      where: { id: existing.id },
      data: {
        stockQuantity: parsed.data.newQuantity,
        stockStatus,
      },
    });

    await tx.inventoryMovement.create({
      data: {
        productId: existing.id,
        movementType: delta >= 0 ? "RESTOCK" : "MANUAL_ADJUSTMENT",
        quantityChange: delta,
        previousQty: existing.stockQuantity,
        newQty: parsed.data.newQuantity,
        reason: parsed.data.reason,
        performedById: admin.userId,
      },
    });

    return prod;
  });

  return NextResponse.json({ product: updated });
}
