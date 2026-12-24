import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/database/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: { where: { archived: false } } } } },
  });

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14">
        <h1 className="text-3xl font-bold">Shop by Brand</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Authorized hardware and genuine components from leading global manufacturers.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/catalog?brand=${b.slug}`}
              className="rounded-2xl border border-[#292929] bg-[#141414] p-6 transition-all hover:border-[#FF9933]/60"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{b.name}</h2>
                <span className="rounded-full bg-[#FF9933]/15 px-3 py-1 text-xs font-semibold text-[#FFC15E]">
                  {b._count.products} Product{b._count.products === 1 ? "" : "s"}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-400">{b.description}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
