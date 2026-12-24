import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Cpu,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Truck,
  Wrench,
} from "lucide-react";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { PromoShowcase } from "@/components/home/PromoShowcase";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { DEFAULT_PROMO_BANNERS, type PromoBannerItem } from "@/config/banners";
import { SITE_CONFIG } from "@/config/site";
import { apiFetch, assetUrl } from "@/lib/api";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  themeKey: string;
  imageUrl: string | null;
}

interface BrandRow {
  id: string;
  name: string;
  slug: string;
}

export function HomePage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [brands, setBrands] = useState<BrandRow[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductCardData[]>([]);
  const [gamingProducts, setGamingProducts] = useState<ProductCardData[]>([]);
  const [workingProducts, setWorkingProducts] = useState<ProductCardData[]>([]);
  const [bestSellers, setBestSellers] = useState<ProductCardData[]>([]);
  const [promoBanners, setPromoBanners] = useState<PromoBannerItem[]>(DEFAULT_PROMO_BANNERS);
  const [galleryTab, setGalleryTab] = useState("all");

  useEffect(() => {
    apiFetch("/api/home", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setCategories(d.categories ?? []);
        setBrands(d.brands ?? []);
        setFeaturedProducts(d.featuredProducts ?? []);
        setGamingProducts(d.gamingProducts ?? []);
        setWorkingProducts(d.workingProducts ?? []);
        setBestSellers(d.bestSellers ?? []);
        if (Array.isArray(d.promoBanners) && d.promoBanners.length > 0) {
          setPromoBanners(d.promoBanners);
        }
      })
      .catch(() => {});
  }, []);

  const activePhoto =
    SITE_CONFIG.galleryCategories.find((g) => g.key === galleryTab) ?? SITE_CONFIG.galleryCategories[0];

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar themeKey="default" />

      <main>
        <PromoShowcase banners={promoBanners} />

        {/* Google Maps Service Options & Store Identity Strip */}
        <section className="mx-auto max-w-7xl px-4 py-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SITE_CONFIG.serviceOptions.map((opt, idx) => {
                const Icon = idx === 0 ? Store : idx === 1 ? Sparkles : Truck;
                return (
                  <div
                    key={opt.key}
                    className="rounded-2xl border border-[#292929] bg-[#141414] p-4 flex items-start gap-3"
                  >
                    <div className="rounded-xl bg-[#FF9933]/15 p-2.5 text-[#FF9933] shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{opt.label}</div>
                      <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{opt.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-[#FF9933]/30 bg-[#141414] p-4 flex flex-col justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {SITE_CONFIG.storeAttributes.map((attr) => (
                  <span
                    key={attr.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9933]/40 bg-[#FF9933]/15 px-3 py-1 text-[11px] font-semibold text-[#FFC15E]"
                  >
                    <HeartHandshake className="h-3.5 w-3.5" />
                    {attr.label}
                  </span>
                ))}
              </div>
              <p className="text-xs text-zinc-400">
                <strong className="text-white">{SITE_CONFIG.legalStoreName}</strong> ({SITE_CONFIG.hindiStoreName}) ·{" "}
                {SITE_CONFIG.hours.summary}
              </p>
            </div>
          </div>
        </section>

        {/* Shop by Category */}
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                Explore By Workload
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">Shop by Category</h2>
            </div>
            <Link to="/catalog" className="text-sm font-semibold text-[#FFC15E] hover:underline">
              View All Categories →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-[#292929] bg-[#141414] p-5 transition-all hover:-translate-y-1 hover:border-[#FF9933]/60"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={assetUrl(cat.imageUrl)}
                    alt={cat.name}
                    className="h-20 w-24 rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-white group-hover:text-[#FFC15E] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{cat.description}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#FF9933]">
                      Enter {cat.themeKey} theme <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                  Live Floor Stock
                </span>
                <h2 className="mt-1 text-3xl font-bold tracking-tight">Featured Machines</h2>
              </div>
              <Link to="/catalog" className="text-sm font-semibold text-[#FFC15E] hover:underline">
                Browse Full Catalog →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((p) => (
                <ProductCard key={p.id} product={p} themeKey="default" />
              ))}
            </div>
          </section>
        )}

        {/* GAMING COLLECTION */}
        {gamingProducts.length > 0 && (
          <section className="my-10 relative bg-[#05050C] overflow-hidden">
            <div className="rgb-border-bar h-1 w-full" />
            <div className="rgb-glow-card py-16">
              <div className="mx-auto max-w-7xl px-4">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#00F5FF]">
                      <span className="h-2 w-2 rounded-full bg-[#FF007F] animate-pulse" />
                      RGB Spectrum · ROG Strix & TUF Gaming
                    </div>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
                      Gaming Arena Collection
                    </h2>
                    <p className="mt-1 text-sm text-slate-300">
                      240Hz Nebula displays, GeForce RTX 40-Series GPUs, and liquid-metal thermal performance.
                    </p>
                  </div>
                  <Link
                    to="/category/gaming"
                    className="rounded-xl bg-gradient-to-r from-[#FF007F] via-[#A855F7] to-[#2563EB] px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_25px_rgba(168,85,247,0.4)] hover:opacity-95"
                  >
                    Enter RGB Gaming Zone →
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {gamingProducts.map((p) => (
                    <ProductCard key={p.id} product={p} themeKey="gaming" />
                  ))}
                </div>
              </div>
            </div>
            <div className="rgb-border-bar h-1 w-full" />
          </section>
        )}

        {/* WORKING & NORMAL LAPTOPS */}
        {workingProducts.length > 0 && (
          <section className="my-10 bg-[#FAF5EE] text-[#1F1A17] border-y border-[#E6DAC8] py-16">
            <div className="mx-auto max-w-7xl px-4">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-[#FEF3C7] border border-[#FDE68A] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#B45309]">
                    Everyday Work · Office · Study
                  </span>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1F1A17]">
                    Working, Business & Everyday Laptops
                  </h2>
                  <p className="mt-1 text-sm text-[#6B5E53]">
                    Light, whisper-quiet Zenbook OLED & Vivobook machines built for office teams, students, and daily work.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/category/business"
                    className="rounded-xl bg-[#D97706] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B45309]"
                  >
                    Working & Business
                  </Link>
                  <Link
                    to="/category/student"
                    className="rounded-xl border border-[#E6DAC8] bg-white px-4 py-2 text-xs font-semibold text-[#1F1A17] hover:border-[#D97706]"
                  >
                    Student Laptops
                  </Link>
                  <Link
                    to="/category/creator"
                    className="rounded-xl border border-[#E6DAC8] bg-white px-4 py-2 text-xs font-semibold text-[#1F1A17] hover:border-[#D97706]"
                  >
                    Creator Studio
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {workingProducts.map((p) => (
                  <ProductCard key={p.id} product={p} themeKey="business" />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Shop by Brand */}
        {brands.length > 0 && (
          <section className="border-b border-[#292929] bg-[#0D0D0D] py-12">
            <div className="mx-auto max-w-7xl px-4">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold">Shop by Brand</h2>
                <Link to="/brands" className="text-xs font-semibold text-[#FFC15E] hover:underline">
                  All Brands →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                {brands.map((b) => (
                  <Link
                    key={b.id}
                    to={`/catalog?brand=${b.slug}`}
                    className="flex flex-col items-center justify-center rounded-2xl border border-[#292929] bg-[#141414] px-4 py-5 text-center transition-colors hover:border-[#FF9933]/60"
                  >
                    <span className="text-sm font-bold text-white">{b.name}</span>
                    <span className="mt-1 text-[11px] text-zinc-500">View Lineup</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Best Selling Products */}
        {bestSellers.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-14">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                  Customer Favorites
                </span>
                <h2 className="mt-1 text-3xl font-bold tracking-tight">Best-Selling Hardware</h2>
              </div>
              <Link to="/catalog?sort=bestseller" className="text-sm font-semibold text-[#FFC15E] hover:underline">
                See All →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((p) => (
                <ProductCard key={p.id} product={p} themeKey="default" />
              ))}
            </div>
          </section>
        )}

        {/* Dual Promotional Banner */}
        <section className="mx-auto max-w-7xl px-4 py-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="saffron-glow-card rounded-3xl border border-[#292929] p-8">
              <RefreshCw className="h-8 w-8 text-[#FF9933]" />
              <h3 className="mt-4 text-2xl font-bold">Sell or Upgrade Your Laptop</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Get a transparent buyback valuation for your existing laptop. Upload photos and specs online—our Bhayandar West team responds with a direct offer.
              </p>
              <Link
                to="/sell-your-device"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF9933] px-5 py-2.5 text-sm font-bold text-black hover:bg-[#FFC15E]"
              >
                Get Instant Quote <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-[#292929] bg-[#141414] p-8">
              <Cpu className="h-8 w-8 text-[#FFC15E]" />
              <h3 className="mt-4 text-2xl font-bold">Custom PC & Enterprise Quotes</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Need a custom RTX workstation, 3D rendering rig, or bulk laptops for your office or studio? Request a tailored GST invoice quote.
              </p>
              <Link
                to="/request-quote"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#090909] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#FF9933]"
              >
                Request Custom Quote <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Showroom Photo & Experience Showcase */}
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="rounded-3xl border border-[#292929] bg-[#121212] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                  <Camera className="h-3.5 w-3.5" /> Showroom Tour · Bhayandar West
                </span>
                <h2 className="mt-1 text-2xl font-bold">Inside {SITE_CONFIG.legalStoreName}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {SITE_CONFIG.galleryCategories.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setGalleryTab(tab.key)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      galleryTab === tab.key
                        ? "bg-[#FF9933] text-black"
                        : "border border-[#292929] bg-[#181818] text-zinc-300 hover:border-[#FF9933]/50"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#292929]">
                <img
                  src={assetUrl(activePhoto.image)}
                  alt={activePhoto.caption}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
              <div className="lg:col-span-5 space-y-4">
                <h3 className="text-xl font-bold text-white">{activePhoto.caption}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{SITE_CONFIG.rating.summary}</p>
                <div className="grid grid-cols-1 gap-2">
                  {SITE_CONFIG.rating.highlights.map((h) => (
                    <div key={h} className="flex items-center gap-2 text-xs text-zinc-200">
                      <CheckCircle2 className="h-4 w-4 text-[#FF9933] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="mb-10 text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
              Why Universe.Digital
            </span>
            <h2 className="mt-2 text-3xl font-bold">Honest Guidance. Genuine Hardware.</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Every recommendation is matched to your real workload—students, creators, gamers, and businesses across Mira-Bhayandar and Mumbai.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "100% Genuine Warranty",
                desc: "Official ASUS India & component warranties with verified GST billing.",
              },
              {
                icon: Wrench,
                title: "In-Store Setup & Upgrades",
                desc: "RAM, NVMe SSD upgrades, thermal tuning, and excellent after-sales service.",
              },
              {
                icon: Award,
                title: "4.9 ★ Local Trust",
                desc: "Rated 4.9 stars across 113 verified Google reviews in Bhayandar West.",
              },
              {
                icon: CheckCircle2,
                title: "Competitive & Negotiable",
                desc: "Store discounts, student/bank offers & complimentary accessories in-store.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-[#292929] bg-[#141414] p-6">
                  <div className="inline-flex rounded-xl bg-[#FF9933]/15 p-3 text-[#FF9933]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Verified Customer Testimonials */}
        <section className="border-y border-[#292929] bg-[#0C0C0C] py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                  4.9 ★ From 113 Customers
                </span>
                <h2 className="mt-1 text-3xl font-bold">Trusted Across Mira-Bhayandar</h2>
              </div>
              <span className="text-xs text-zinc-400">Verified Google Reviews from our Bhayandar West store</span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {SITE_CONFIG.verifiedReviews.map((rev) => (
                <div
                  key={rev.author}
                  className="flex flex-col justify-between rounded-2xl border border-[#292929] bg-[#141414] p-6"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#FFC15E]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-300">“{rev.quote}”</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#292929]">
                    <div className="text-sm font-semibold text-white">{rev.author}</div>
                    <div className="text-xs text-zinc-500">{rev.badge}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="mx-auto max-w-4xl px-4 py-16">
          <div className="mb-8 text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
              Good Questions
            </span>
            <h2 className="mt-1 text-3xl font-bold">Questions? We’ve Got Answers.</h2>
          </div>
          <FaqAccordion items={SITE_CONFIG.faqs} />
        </section>

        {/* Showroom CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20">
          <div className="saffron-glow-card rounded-3xl border border-[#FF9933]/35 p-8 sm:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#FFC15E]">
                  Visit Our Showroom · {SITE_CONFIG.address.plusCode}
                </span>
                <h2 className="mt-2 text-3xl font-bold">Find Us at Saroj Plaza, Bhayandar West</h2>
                <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                  {SITE_CONFIG.address.line1}, {SITE_CONFIG.address.landmark},{" "}
                  {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state} {SITE_CONFIG.address.pincode}
                </p>
                <p className="mt-2 text-sm text-zinc-400">{SITE_CONFIG.hours.summary}</p>
                <p className="mt-1 text-xs text-zinc-500">{SITE_CONFIG.hours.holidayNote}</p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF9933] px-5 py-3 text-sm font-bold text-black hover:bg-[#FFC15E]"
                >
                  <Phone className="h-4 w-4" /> Call {SITE_CONFIG.contact.phoneDisplay}
                </a>
                <a
                  href={SITE_CONFIG.contact.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#141414] px-5 py-3 text-sm font-semibold text-white hover:border-[#FF9933]"
                >
                  <MessageCircle className="h-4 w-4 text-[#FFC15E]" /> WhatsApp Store
                </a>
                <a
                  href={SITE_CONFIG.address.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#141414] px-5 py-3 text-sm font-semibold text-white hover:border-zinc-500"
                >
                  <MapPin className="h-4 w-4" /> Directions
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
