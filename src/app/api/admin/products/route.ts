import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";
import { computeStockStatus, slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const includeArchived = req.nextUrl.searchParams.get("archived") === "true";
  const q = req.nextUrl.searchParams.get("q")?.trim();

  const products = await prisma.product.findMany({
    where: {
      ...(includeArchived ? {} : { archived: false }),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { sku: { contains: q } },
              { modelNumber: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      brand: true,
      category: true,
      images: { orderBy: { displayOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

const createProductSchema = z.object({
  name: z.string().min(2),
  modelNumber: z.string().min(1),
  sku: z.string().min(2),
  brandId: z.string().min(1),
  categoryId: z.string().min(1),
  description: z.string().min(5),
  processor: z.string().optional(),
  ram: z.string().optional(),
  storage: z.string().optional(),
  gpu: z.string().optional(),
  screenSize: z.string().optional(),
  refreshRate: z.string().optional(),
  specsJson: z.string().optional(),
  price: z.number().int().positive(),
  costPrice: z.number().int().nonnegative().optional().nullable(),
  discountPrice: z.number().int().positive().optional().nullable(),
  stockQuantity: z.number().int().min(0),
  lowStockLimit: z.number().int().min(0).default(3),
  condition: z.string().default("Brand New"),
  warranty: z.string().default("1 Year Official Brand Warranty"),
  featured: z.boolean().default(false),
  bestSeller: z.boolean().default(false),
  imageUrls: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse({
      ...body,
      price: Number(body.price),
      costPrice: body.costPrice ? Number(body.costPrice) : null,
      discountPrice: body.discountPrice ? Number(body.discountPrice) : null,
      stockQuantity: Number(body.stockQuantity),
      lowStockLimit: body.lowStockLimit !== undefined ? Number(body.lowStockLimit) : 3,
    });

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid product payload", issues: parsed.error.flatten() }, { status: 400 });
    }

    const baseSlug = slugify(parsed.data.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const stockStatus = computeStockStatus(parsed.data.stockQuantity, parsed.data.lowStockLimit);

    const product = await prisma.product.create({
      data: {
        name: parsed.data.name.trim(),
        slug,
        modelNumber: parsed.data.modelNumber.trim(),
        sku: parsed.data.sku.trim().toUpperCase(),
        brandId: parsed.data.brandId,
        categoryId: parsed.data.categoryId,
        description: parsed.data.description.trim(),
        processor: parsed.data.processor?.trim() || null,
        ram: parsed.data.ram?.trim() || null,
        storage: parsed.data.storage?.trim() || null,
        gpu: parsed.data.gpu?.trim() || null,
        screenSize: parsed.data.screenSize?.trim() || null,
        refreshRate: parsed.data.refreshRate?.trim() || null,
        specsJson: parsed.data.specsJson || "{}",
        price: parsed.data.price,
        costPrice: parsed.data.costPrice ?? null,
        discountPrice: parsed.data.discountPrice ?? null,
        stockQuantity: parsed.data.stockQuantity,
        lowStockLimit: parsed.data.lowStockLimit,
        stockStatus,
        condition: parsed.data.condition,
        warranty: parsed.data.warranty,
        featured: parsed.data.featured,
        bestSeller: parsed.data.bestSeller,
        images: {
          create: parsed.data.imageUrls.map((url, idx) => ({
            imageUrl: url,
            altText: `${parsed.data.name} image ${idx + 1}`,
            viewType: idx === 0 ? "front" : "detail",
            displayOrder: idx,
          })),
        },
        inventoryMovements: {
          create: {
            movementType: "INITIAL",
            quantityChange: parsed.data.stockQuantity,
            previousQty: 0,
            newQty: parsed.data.stockQuantity,
            reason: "Product created by admin",
            performedById: admin.userId,
          },
        },
      },
      include: { brand: true, category: true, images: true },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.userId,
        action: "CREATE_PRODUCT",
        entityType: "Product",
        entityId: product.id,
        detailsJson: JSON.stringify({ sku: product.sku, stockQuantity: product.stockQuantity }),
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product" },
      { status: 400 }
    );
  }
}
