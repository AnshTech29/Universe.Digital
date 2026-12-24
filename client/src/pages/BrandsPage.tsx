import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { apiFetch } from "@/lib/api";

interface BrandRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count?: { products: number };
}

export function BrandsPage() {
  const [brands, setBrands] = useState<BrandRow[]>([]);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setBrands(d.brands ?? []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-14">
        <h1 className="text-3xl font-bold">Shop by Brand</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Authorized hardware and genuine components from leading global manufacturers.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => {
            const count = b._count?.products ?? 0;
            return (
              <Link
                key={b.id}
                to={`/catalog?brand=${b.slug}`}
                className="rounded-2xl border border-[#292929] bg-[#141414] p-6 transition-all hover:border-[#FF9933]/60"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">{b.name}</h2>
                  <span className="rounded-full bg-[#FF9933]/15 px-3 py-1 text-xs font-semibold text-[#FFC15E]">
                    {count} Product{count === 1 ? "" : "s"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-zinc-400">{b.description}</p>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
