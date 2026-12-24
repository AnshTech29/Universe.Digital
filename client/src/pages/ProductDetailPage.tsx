import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { ProductDetailClient, type ProductDetailData } from "@/components/products/ProductDetailClient";
import { getThemeByKey } from "@/config/themes";
import { apiFetch } from "@/lib/api";

export function ProductDetailPage() {
  const { slug = "" } = useParams();
  const [product, setProduct] = useState<ProductDetailData | null>(null);
  const [related, setRelated] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    apiFetch(`/api/products/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((r) => {
        if (r.status === 404) {
          setNotFound(true);
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.product) {
          setProduct(d.product);
          setRelated(d.related ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const theme = getThemeByKey(product?.category.themeKey);

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#090909] text-white">
        <Navbar />
        <main className="mx-auto max-w-2xl px-4 py-24 text-center space-y-4">
          <h1 className="text-3xl font-bold">Product Not Found</h1>
          <Link to="/catalog" className="inline-block rounded-xl bg-[#FF9933] px-5 py-2.5 text-sm font-bold text-black">
            Browse Catalog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.bgPage} ${theme.textPrimary}`}>
      <Navbar themeKey={theme.key} />

      <main className="mx-auto max-w-7xl px-4 py-10">
        {loading || !product ? (
          <div className="h-96 animate-pulse rounded-3xl bg-white/5" />
        ) : (
          <>
            <nav className={`mb-6 flex items-center gap-2 text-xs ${theme.textSecondary}`}>
              <Link to="/" className="hover:underline">
                Home
              </Link>
              <span>/</span>
              <Link to={`/category/${product.category.slug}`} className="hover:underline">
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
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
