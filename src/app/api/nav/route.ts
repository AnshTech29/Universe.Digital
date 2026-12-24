import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      themeKey: true,
      products: {
        where: { archived: false },
        take: 6,
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          discountPrice: true,
          stockQuantity: true,
          brand: { select: { name: true } },
        },
      },
    },
  });

  return NextResponse.json({ categories });
}
