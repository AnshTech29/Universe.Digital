import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const results = await prisma.product.findMany({
    where: {
      archived: false,
      OR: [
        { name: { contains: q } },
        { modelNumber: { contains: q } },
        { sku: { contains: q } },
        { brand: { name: { contains: q } } },
        { category: { name: { contains: q } } },
      ],
    },
    take: 6,
    select: {
      id: true,
      name: true,
      slug: true,
      modelNumber: true,
      price: true,
      discountPrice: true,
      stockQuantity: true,
      stockStatus: true,
      brand: { select: { name: true } },
      category: { select: { name: true, slug: true } },
      images: { take: 1, orderBy: { displayOrder: "asc" }, select: { imageUrl: true } },
    },
  });

  return NextResponse.json({ results });
}
