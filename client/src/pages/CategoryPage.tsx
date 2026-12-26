import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Cpu, Monitor, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { getThemeByKey } from "@/config/themes";
import { apiFetch, assetUrl } from "@/lib/api";

const CATEGORY_HIGHLIGHTS: Record<string, string[]> = {
  gaming: ["240Hz / 144Hz Nebula Displays", "NVIDIA GeForce RTX 40-Series", "Liquid-Metal Tri-Fan Cooling"],
  business: ["Featherweight 1.2kg Aluminum", "All-Day 15hr Battery Life", "Intel Core Ultra AI & 3K OLED"],
  creator: ["Pantone-Validated 4K OLED", "NVIDIA Studio Drivers", "ASUS DialPad & SD Express"],
  student: ["Value-Engineered Performance", "TÜV Rheinland Eye-Care", "Fast USB-C Charging"],
  desktops: ["Custom Component Matching", "24-Month Assembly Warranty", "Airflow & Liquid Cooling"],
  accessories: ["100% Genuine Brand Gear", "RTX GPUs & Mechanical Keys", "Official India Warranty"],
};

const RGB_KEY_ZONES = [
  { label: "ROG Red", color: "#FF0040" },
  { label: "Solar Orange", color: "#FF7A00" },
  { label: "Volt Yellow", color: "#FFE600" },
  { label: "Cyber Green", color: "#00FF87" },
  { label: "Aqua Cyan", color: "#00F5FF" },
  { label: "Hyper Blue", color: "#2563EB" },
  { label: "Aura Violet", color: "#A855F7" },
  { label: "Neon Magenta", color: "#FF007F" },
];

interface CategoryInfo {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  themeKey: string;
  imageUrl: string | null;
}

export function CategoryPage() {
  const { slug = "gaming" } = useParams();
  const [category, setCategory] = useState<CategoryInfo | null>(null);
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    apiFetch(`/api/categories/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((r) => {
        if (r.status === 404) {
          setNotFound(true);
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.category) {
          setCategory(d.category);
          setProducts(d.products ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const theme = getThemeByKey(category?.themeKey || slug);
  const isGaming = theme.key === "gaming";
  const highlights = CATEGORY_HIGHLIGHTS[slug] ?? CATEGORY_HIGHLIGHTS.accessories;

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#090909] text-white">
        <Navbar />
        <main className="mx-auto max-w-2xl px-4 py-24 text-center space-y-4">
          <h1 className="text-3xl font-bold">Category Not Found</h1>
          <Link to="/catalog" className="inline-block rounded-xl bg-[#FF9933] px-5 py-2.5 text-sm font-bold text-black">
            Browse Full Catalog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.bgPage} ${theme.textPrimary} transition-colors duration-300`}>
      <Navbar themeKey={theme.key} />
      {isGaming && <div className="rgb-border-bar h-1.5 w-full" />}

      {loading || !category ? (
        <div className="mx-auto max-w-7xl px-4 py-16">
          <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
        </div>
      ) : (
        <>
          <section
            className={`relative overflow-hidden border-b border-current/10 py-14 sm:py-20 ${
              isGaming ? "rgb-glow-card" : ""
            }`}
          >
            {!isGaming && (
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.heroGlow} opacity-80`} />
            )}

            <div className="relative mx-auto max-w-7xl px-4">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-5">
                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wider ${theme.badgeBg} ${theme.badgeText}`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span className={isGaming ? "rgb-keyboard-text font-extrabold" : ""}>{theme.label}</span>
                  </div>

                  <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                    {isGaming ? (
                      <>
                        <span className="rgb-keyboard-text">RGB</span> {category.name}
                      </>
                    ) : (
                      category.name
                    )}
                  </h1>
                  <p className={`max-w-2xl text-base sm:text-lg leading-relaxed ${theme.textSecondary}`}>
                    {category.description}
                  </p>

                  {/* Mechanical Keyboard Multi-Color RGB Light Strip for Gaming */}
                  {isGaming && (
                    <div className="rounded-2xl border border-white/15 bg-black/55 p-3 backdrop-blur-md space-y-2 max-w-xl">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                        <span>Per-Key Aura RGB Spectrum Active</span>
                        <span className="rgb-keyboard-text">Full 16.8M Color Wave</span>
                      </div>
                      <div className="grid grid-cols-8 gap-1.5">
                        {RGB_KEY_ZONES.map((z) => (
                          <div key={z.label} className="group flex flex-col items-center gap-1">
                            <div
                              className="h-3 w-full rounded-md transition-transform group-hover:scale-110"
                              style={{
                                backgroundColor: z.color,
                                boxShadow: `0 0 14px ${z.color}`,
                              }}
                              title={z.label}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {highlights.map((h, idx) => (
                      <span
                        key={h}
                        className={`inline-flex items-center gap-1.5 rounded-xl border ${theme.border} ${
                          isGaming ? "bg-[#090914]/90" : theme.bgCard
                        } px-3 py-1.5 text-xs font-medium`}
                      >
                        <Zap
                          className="h-3.5 w-3.5"
                          style={{
                            color: isGaming ? RGB_KEY_ZONES[(idx * 2) % RGB_KEY_ZONES.length].color : theme.accent,
                          }}
                        />
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      to={`/catalog?category=${category.slug}`}
                      className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold ${theme.buttonPrimary}`}
                    >
                      Filter {category.name} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/request-quote"
                      className={`inline-flex items-center gap-2 rounded-xl border ${theme.border} ${
                        isGaming ? "bg-[#090914]/90 hover:border-cyan-400/60" : theme.bgCard
                      } px-5 py-3 text-sm font-semibold`}
                    >
                      Ask Store Expert
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div
                    className={`overflow-hidden rounded-3xl p-2 shadow-2xl ${
                      isGaming ? "rgb-keyboard-frame" : `border ${theme.border} ${theme.bgCard}`
                    }`}
                  >
                    <img
                      src={assetUrl(category.imageUrl)}
                      alt={category.name}
                      className="aspect-[16/10] w-full rounded-2xl object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {isGaming && <div className="rgb-border-bar h-1 w-full" />}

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
                  <ShieldCheck className="h-4 w-4" style={{ color: isGaming ? "#00FF87" : theme.accent }} /> Genuine
                  Warranty
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-4 w-4" style={{ color: isGaming ? "#00F5FF" : theme.accent }} /> Live Stock Synced
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Monitor className="h-4 w-4" style={{ color: isGaming ? "#FF007F" : theme.accent }} /> In-Store Demo
                </span>
              </div>
            </div>

            {products.length === 0 ? (
              <div className={`rounded-2xl border ${theme.border} ${theme.bgCard} p-12 text-center`}>
                <p className="text-lg font-semibold">No products listed in this category yet.</p>
                <Link
                  to="/catalog"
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
        </>
      )}

      <Footer />
    </div>
  );
}
