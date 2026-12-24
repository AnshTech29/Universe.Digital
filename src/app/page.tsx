import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { SITE_CONFIG } from "@/config/site";
import { DEFAULT_PROMO_BANNERS, PromoBannerItem } from "@/config/banners";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PromoShowcase } from "@/components/home/PromoShowcase";
import { ProductCard } from "@/components/products/ProductCard";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, brands, featuredProducts, gamingProducts, workingProducts, bestSellers, bannerSetting] =
    await Promise.all([
      prisma.category.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.brand.findMany({ orderBy: { name: "asc" } }),
      prisma.product.findMany({
        where: { archived: false, featured: true },
        take: 4,
        include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.findMany({
        where: { archived: false, category: { slug: "gaming" } },
        take: 3,
        include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
      }),
      prisma.product.findMany({
        where: { archived: false, category: { slug: { in: ["business", "student", "creator"] } } },
        take: 3,
        include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
      }),
      prisma.product.findMany({
        where: { archived: false, bestSeller: true },
        take: 4,
        include: { brand: true, category: true, images: { orderBy: { displayOrder: "asc" } } },
      }),
      prisma.siteSetting.findUnique({ where: { key: "promo_banners" } }),
    ]);

  let promoBanners: PromoBannerItem[] = DEFAULT_PROMO_BANNERS;
  if (bannerSetting) {
    try {
      const parsed = JSON.parse(bannerSetting.valueJson) as PromoBannerItem[];
      if (Array.isArray(parsed) && parsed.length > 0) promoBanners = parsed;
    } catch {
      promoBanners = DEFAULT_PROMO_BANNERS;
    }
  }

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar themeKey="default" />

      <main>
        <PromoShowcase banners={promoBanners} />

        {/* Shop by Category (Saffron & Deep Obsidian) */}
        <section className="mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                Explore By Workload
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">Shop by Category</h2>
            </div>
            <Link href="/catalog" className="text-sm font-semibold text-[#FFC15E] hover:underline">
              View All Categories →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-[#292929] bg-[#141414] p-5 transition-all hover:-translate-y-1 hover:border-[#FF9933]/60"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={cat.imageUrl || "/images/vivobook-light.jpg"}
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
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                Live Floor Stock
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">Featured Machines</h2>
            </div>
            <Link href="/catalog" className="text-sm font-semibold text-[#FFC15E] hover:underline">
              Browse Full Catalog →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} themeKey="default" />
            ))}
          </div>
        </section>

        {/* GAMING COLLECTION — Dedicated RGB Spectrum Section */}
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
                  href="/category/gaming"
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

        {/* WORKING & NORMAL LAPTOPS — Light Warm Cream & Honey Amber Section */}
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
                  href="/category/business"
                  className="rounded-xl bg-[#D97706] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B45309]"
                >
                  Working & Business
                </Link>
                <Link
                  href="/category/student"
                  className="rounded-xl border border-[#E6DAC8] bg-white px-4 py-2 text-xs font-semibold text-[#1F1A17] hover:border-[#D97706]"
                >
                  Student Laptops
                </Link>
                <Link
                  href="/category/creator"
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

        {/* Shop by Brand */}
        <section className="border-b border-[#292929] bg-[#0D0D0D] py-12">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Shop by Brand</h2>
              <Link href="/brands" className="text-xs font-semibold text-[#FFC15E] hover:underline">
                All Brands →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {brands.map((b) => (
                <Link
                  key={b.id}
                  href={`/catalog?brand=${b.slug}`}
                  className="flex flex-col items-center justify-center rounded-2xl border border-[#292929] bg-[#141414] px-4 py-5 text-center transition-colors hover:border-[#FF9933]/60"
                >
                  <span className="text-sm font-bold text-white">{b.name}</span>
                  <span className="mt-1 text-[11px] text-zinc-500">View Lineup</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Best Selling Products */}
        <section className="mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
                Customer Favorites
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-tight">Best-Selling Hardware</h2>
            </div>
            <Link href="/catalog?sort=bestseller" className="text-sm font-semibold text-[#FFC15E] hover:underline">
              See All →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} themeKey="default" />
            ))}
          </div>
        </section>

        {/* Dual Promotional Banner: Sell Device & Custom Workstation Quote */}
        <section className="mx-auto max-w-7xl px-4 py-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="saffron-glow-card rounded-3xl border border-[#292929] p-8">
              <RefreshCw className="h-8 w-8 text-[#FF9933]" />
              <h3 className="mt-4 text-2xl font-bold">Sell or Upgrade Your Laptop</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Get a transparent buyback valuation for your existing laptop. Upload photos and specs online—our Bhayandar West team responds with a direct offer.
              </p>
              <Link
                href="/sell-your-device"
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
                href="/request-quote"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#090909] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#FF9933]"
              >
                Request Custom Quote <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Why Choose Us & Services */}
        <section className="mx-auto max-w-7xl px-4 py-16">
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
                desc: "RAM, NVMe SSD upgrades, thermal tuning, and diagnostics by trained technicians.",
              },
              {
                icon: Award,
                title: "4.9 ★ Local Trust",
                desc: "Rated 4.9 stars across 113 verified Google reviews in Bhayandar West.",
              },
              {
                icon: CheckCircle2,
                title: "Zero Upsell Pressure",
                desc: "Transparent on-floor pricing, student & bank offers, and kerbside or local delivery.",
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
                  Visit Our Showroom
                </span>
                <h2 className="mt-2 text-3xl font-bold">Find Us at Saroj Plaza, Bhayandar West</h2>
                <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                  {SITE_CONFIG.address.line1}, {SITE_CONFIG.address.landmark},{" "}
                  {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state} {SITE_CONFIG.address.pincode}
                </p>
                <p className="mt-2 text-sm text-zinc-400">{SITE_CONFIG.hours.summary}</p>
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
