import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const category = sp.get("category");
    const brand = sp.get("brand");
    const q = sp.get("q")?.trim();
    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const ram = sp.get("ram");
    const storage = sp.get("storage");
    const processor = sp.get("processor");
    const gpu = sp.get("gpu");
    const screenSize = sp.get("screenSize");
    const availability = sp.get("availability");
    const featured = sp.get("featured");
    const bestSeller = sp.get("bestSeller");
    const sort = sp.get("sort") || "featured";
    const page = Math.max(1, Number(sp.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 24)));

    const where: Prisma.ProductWhereInput = {
      archived: false,
    };

    if (category) {
      where.category = { slug: category };
    }
    if (brand) {
      where.brand = { slug: brand };
    }
    if (featured === "true") where.featured = true;
    if (bestSeller === "true") where.bestSeller = true;
    if (availability === "in_stock") {
      where.stockQuantity = { gt: 0 };
    } else if (availability === "out_of_stock") {
      where.stockQuantity = { lte: 0 };
    }
    if (ram) where.ram = { contains: ram };
    if (storage) where.storage = { contains: storage };
    if (processor) where.processor = { contains: processor };
    if (gpu) where.gpu = { contains: gpu };
    if (screenSize) where.screenSize = { contains: screenSize };

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined && !Number.isNaN(minPrice)) where.price.gte = minPrice;
      if (maxPrice !== undefined && !Number.isNaN(maxPrice)) where.price.lte = maxPrice;
    }

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { modelNumber: { contains: q } },
        { sku: { contains: q } },
        { description: { contains: q } },
        { processor: { contains: q } },
        { gpu: { contains: q } },
        { brand: { name: { contains: q } } },
        { category: { name: { contains: q } } },
      ];
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ featured: "desc" }, { createdAt: "desc" }];
    if (sort === "price_asc") orderBy = [{ price: "asc" }];
    else if (sort === "price_desc") orderBy = [{ price: "desc" }];
    else if (sort === "newest") orderBy = [{ createdAt: "desc" }];
    else if (sort === "bestseller") orderBy = [{ bestSeller: "desc" }, { createdAt: "desc" }];

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          brand: true,
          category: true,
          images: { orderBy: { displayOrder: "asc" } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}
