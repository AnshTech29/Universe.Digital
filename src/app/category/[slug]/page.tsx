import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Cpu, Monitor, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { getThemeByKey } from "@/config/themes";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

const CATEGORY_HIGHLIGHTS: Record<string, string[]> = {
  gaming: ["240Hz / 144Hz Nebula Displays", "NVIDIA GeForce RTX 40-Series", "Liquid-Metal Tri-Fan Cooling"],
  business: ["Featherweight 1.2kg Aluminum", "All-Day 15hr Battery Life", "Intel Core Ultra AI & 3K OLED"],
  creator: ["Pantone-Validated 4K OLED", "NVIDIA Studio Drivers", "ASUS DialPad & SD Express"],
  student: ["Value-Engineered Performance", "TÜV Rheinland Eye-Care", "Fast USB-C Charging"],
  desktops: ["Custom Component Matching", "24-Month Assembly Warranty", "Airflow & Liquid Cooling"],
  accessories: ["100% Genuine Brand Gear", "RTX GPUs & Mechanical Keys", "Official India Warranty"],
};

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) {
    notFound();
  }

  const theme = getThemeByKey(category.themeKey);
  const products = await prisma.product.findMany({
    where: { archived: false, categoryId: category.id },
    include: {
      brand: true,
      category: true,
      images: { orderBy: { displayOrder: "asc" } },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  const highlights = CATEGORY_HIGHLIGHTS[slug] ?? CATEGORY_HIGHLIGHTS.accessories;

  return (
    <div className={`min-h-screen ${theme.bgPage} ${theme.textPrimary} transition-colors duration-300`}>
      <Navbar themeKey={theme.key} />

      {/* Category Dynamic Hero */}
      <section className="relative overflow-hidden border-b border-current/10 py-14 sm:py-20">
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.heroGlow} opacity-80`}
        />
        <div className="relative mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wider ${theme.badgeBg} ${theme.badgeText}`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {theme.label}
              </div>

              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{category.name}</h1>
              <p className={`max-w-2xl text-base sm:text-lg leading-relaxed ${theme.textSecondary}`}>
                {category.description}
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {highlights.map((h) => (
                  <span
                    key={h}
                    className={`inline-flex items-center gap-1.5 rounded-xl border ${theme.border} ${theme.bgCard} px-3 py-1.5 text-xs font-medium`}
                  >
                    <Zap className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    {h}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/catalog?category=${category.slug}`}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold ${theme.buttonPrimary}`}
                >
                  Filter {category.name} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/request-quote"
                  className={`inline-flex items-center gap-2 rounded-xl border ${theme.border} ${theme.bgCard} px-5 py-3 text-sm font-semibold`}
                >
                  Ask Store Expert
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className={`overflow-hidden rounded-3xl border ${theme.border} ${theme.bgCard} p-2 shadow-2xl`}>
                <img
                  src={category.imageUrl || "/images/rog-strix-rgb.jpg"}
                  alt={category.name}
                  className="aspect-[16/10] w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <main className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Available {category.name}</h2>
            <p className={`text-sm ${theme.textSecondary}`}>
              {products.length} model{products.length === 1 ? "" : "s"} in our live inventory
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" style={{ color: theme.accent }} /> Genuine Warranty
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4" style={{ color: theme.accent }} /> Live Stock Synced
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Monitor className="h-4 w-4" style={{ color: theme.accent }} /> In-Store Demo
            </span>
          </div>
        </div>

        {products.length === 0 ? (
          <div className={`rounded-2xl border ${theme.border} ${theme.bgCard} p-12 text-center`}>
            <p className="text-lg font-semibold">No products listed in this category yet.</p>
            <Link
              href="/catalog"
              className={`mt-4 inline-block rounded-xl px-5 py-2.5 text-sm font-semibold ${theme.buttonPrimary}`}
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} themeKey={theme.key} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
