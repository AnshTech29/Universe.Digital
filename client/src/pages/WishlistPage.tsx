import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { apiFetch } from "@/lib/api";

export function WishlistPage() {
  const [items, setItems] = useState<Array<{ id: string; product: ProductCardData }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/wishlist")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="flex items-center gap-2 text-3xl font-bold">
          <Heart className="h-7 w-7 text-[#FF9933]" /> Saved Wishlist
        </h1>

        {loading ? (
          <div className="mt-8 h-48 animate-pulse rounded-2xl bg-[#141414]" />
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#292929] bg-[#141414] p-10 text-center">
            <p className="text-zinc-400">Your wishlist is empty (or sign in to view saved items).</p>
            <Link
              to="/catalog"
              className="mt-4 inline-block rounded-xl bg-[#FF9933] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Browse Laptops
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((w) => (
              <ProductCard key={w.id} product={w.product} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
