import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: { _count: { select: { products: { where: { archived: false } } } } },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: { where: { archived: false } } } } },
    }),
  ]);
  return NextResponse.json({ categories, brands });
}
