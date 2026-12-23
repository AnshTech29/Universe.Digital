import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { getThemeByKey } from "@/config/themes";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductCard } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      images: { orderBy: { displayOrder: "asc" } },
    },
  });

  if (!product || product.archived) {
    notFound();
  }

  const theme = getThemeByKey(product.category.themeKey);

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

  return (
    <div className={`min-h-screen ${theme.bgPage} ${theme.textPrimary}`}>
      <Navbar themeKey={theme.key} />

      <main className="mx-auto max-w-7xl px-4 py-10">
        <nav className={`mb-6 flex items-center gap-2 text-xs ${theme.textSecondary}`}>
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <span>/</span>
          <Link href={`/category/${product.category.slug}`} className="hover:underline">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className={theme.textPrimary}>{product.name}</span>
        </nav>

        <ProductDetailClient product={product} />

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-bold">Related {product.category.name}</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard key={r.id} product={r} themeKey={theme.key} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
