import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET(_req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!product || product.archived) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        archived: false,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      take: 4,
      include: {
        brand: true,
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    return NextResponse.json({ product, related });
  } catch (err) {
    console.error("GET /api/products/[slug] error:", err);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}
