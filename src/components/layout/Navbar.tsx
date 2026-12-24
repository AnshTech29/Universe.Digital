"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  User,
  Wrench,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { CategoryTheme, getThemeByKey } from "@/config/themes";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/utils";

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  modelNumber: string;
  price: number;
  discountPrice: number | null;
  brand: { name: string };
  images: Array<{ imageUrl: string }>;
}

interface NavProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice: number | null;
  stockQuantity: number;
  brand: { name: string };
}

interface NavCategory {
  id: string;
  name: string;
  slug: string;
  themeKey: string;
  products: NavProduct[];
}

export function Navbar({ themeKey = "default" }: { themeKey?: string }) {
  const theme: CategoryTheme = getThemeByKey(themeKey);
  const { user, cartCount } = useStore();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [navCategories, setNavCategories] = useState<NavCategory[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hoveredCatSlug, setHoveredCatSlug] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    fetch("/api/nav")
      .then((r) => r.json())
      .then((d) => {
        const cats: NavCategory[] = d.categories ?? [];
        setNavCategories(cats);
        if (cats[0]) setHoveredCatSlug(cats[0].slug);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results ?? []);
        }
      } catch {
        setResults([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchFocused(false);
      router.push(`/catalog?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const getCategory = (slug: string) => navCategories.find((c) => c.slug === slug);
  const activeHoverCat = navCategories.find((c) => c.slug === hoveredCatSlug) ?? navCategories[0];

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Compact Store Info Bar */}
      <div className="bg-[#090909] border-b border-[#292929] px-4 py-1.5 text-[11px] text-zinc-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#FF9933]" />
            <span>
              <strong className="text-white">{SITE_CONFIG.legalStoreName}</strong> · Bhayandar West ·{" "}
              {SITE_CONFIG.hours.summary}
            </span>
          </p>
          <div className="hidden sm:flex items-center gap-4">
            <a href={SITE_CONFIG.contact.phoneHref} className="flex items-center gap-1 hover:text-[#FFC15E]">
              <Phone className="h-3 w-3 text-[#FF9933]" />
              {SITE_CONFIG.contact.phoneDisplay}
            </a>
            <Link href="/track-order" className="hover:text-white">
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* SINGLE UNIFIED NAVBAR */}
      <nav
        className={`border-b ${theme.border} ${
          theme.isDark ? "bg-[#090909]/95 text-white" : "bg-[#FFFDF9]/95 text-[#1F1A17]"
        } backdrop-blur-xl transition-colors duration-300`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl font-extrabold text-black shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
              }}
            >
              U
            </div>
            <div className="leading-tight">
              <span className="block font-bold tracking-tight text-base sm:text-lg">
                Universe<span style={{ color: theme.accent }}>.Digital</span>
              </span>
              <span className={`block text-[10px] uppercase tracking-widest ${theme.textSecondary}`}>
                ASUS Premium Store
              </span>
            </div>
          </Link>

          {/* Single-Line Desktop Navigation with Hover Vertical List & Product Subsections */}
          <div className="hidden lg:flex items-center gap-5 text-sm font-medium whitespace-nowrap">
            <Link href="/" className="hover:opacity-80 transition-opacity">
              Home
            </Link>

            {/* All Products Single-Column Hover List -> Flyout Product Subsection */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("products")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                href="/catalog"
                className="flex items-center gap-1 py-2 hover:opacity-80 transition-opacity"
              >
                Products <ChevronDown className="h-3.5 w-3.5" />
              </Link>

              {openMenu === "products" && (
                <div className="absolute left-0 top-full pt-1 z-50 flex">
                  {/* Single-column list of sections */}
                  <ul
                    className={`w-64 rounded-l-2xl border py-2 shadow-2xl ${
                      theme.isDark
                        ? "border-[#292929] bg-[#121212] text-white"
                        : "border-[#E6DAC8] bg-[#FFFDF9] text-[#1F1A17]"
                    }`}
                  >
                    {navCategories.map((cat) => {
                      const isActive = activeHoverCat?.slug === cat.slug;
                      return (
                        <li
                          key={cat.id}
                          onMouseEnter={() => setHoveredCatSlug(cat.slug)}
                        >
                          <Link
                            href={`/category/${cat.slug}`}
                            onClick={() => setOpenMenu(null)}
                            className={`flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                              isActive
                                ? theme.isDark
                                  ? "bg-[#FF9933]/15 text-[#FFC15E] font-semibold"
                                  : "bg-[#FEF3C7] text-[#B45309] font-semibold"
                                : theme.isDark
                                ? "hover:bg-white/5"
                                : "hover:bg-[#FAF5EE]"
                            }`}
                          >
                            <span>{cat.name}</span>
                            <ChevronRight className="h-4 w-4 opacity-70" />
                          </Link>
                        </li>
                      );
                    })}
                    <li className={`mt-1 border-t pt-1 ${theme.border}`}>
                      <Link
                        href="/catalog"
                        onClick={() => setOpenMenu(null)}
                        className="block px-4 py-2 text-xs font-bold uppercase tracking-wider"
                        style={{ color: theme.accent }}
                      >
                        View All Products →
                      </Link>
                    </li>
                  </ul>

                  {/* Subsection of products for the hovered category */}
                  {activeHoverCat && (
                    <div
                      className={`w-80 rounded-r-2xl border border-l-0 p-3 shadow-2xl ${
                        theme.isDark
                          ? "border-[#292929] bg-[#161616] text-white"
                          : "border-[#E6DAC8] bg-white text-[#1F1A17]"
                      }`}
                    >
                      <div className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.accent }}>
                        {activeHoverCat.name} · Subsection
                      </div>
                      {activeHoverCat.products.length === 0 ? (
                        <p className={`px-2 py-3 text-xs ${theme.textSecondary}`}>
                          Explore all items in {activeHoverCat.name}.
                        </p>
                      ) : (
                        <ul className="space-y-1">
                          {activeHoverCat.products.map((prod) => (
                            <li key={prod.id}>
                              <Link
                                href={`/products/${prod.slug}`}
                                onClick={() => setOpenMenu(null)}
                                className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                                  theme.isDark ? "hover:bg-white/5" : "hover:bg-[#FAF5EE]"
                                }`}
                              >
                                <span className="truncate font-medium">{prod.name}</span>
                                <span className="shrink-0 font-bold" style={{ color: theme.accent }}>
                                  {formatINR(prod.discountPrice ?? prod.price)}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Direct Hover Dropdowns for Key Sections (Single-column list of products) */}
            {[
              { label: "Gaming", slug: "gaming" },
              { label: "Working Laptops", slug: "business" },
              { label: "Desktops", slug: "desktops" },
            ].map((item) => {
              const cat = getCategory(item.slug);
              return (
                <div
                  key={item.slug}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.slug)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <Link
                    href={`/category/${item.slug}`}
                    className="flex items-center gap-1 py-2 hover:opacity-80 transition-opacity"
                  >
                    {item.label} <ChevronDown className="h-3.5 w-3.5" />
                  </Link>
                  {openMenu === item.slug && cat && (
                    <div className="absolute left-0 top-full pt-1 z-50">
                      <ul
                        className={`w-72 rounded-2xl border py-2 shadow-2xl ${
                          theme.isDark
                            ? "border-[#292929] bg-[#141414] text-white"
                            : "border-[#E6DAC8] bg-white text-[#1F1A17]"
                        }`}
                      >
                        <li className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.accent }}>
                          {cat.name}
                        </li>
                        {cat.products.map((prod) => (
                          <li key={prod.id}>
                            <Link
                              href={`/products/${prod.slug}`}
                              onClick={() => setOpenMenu(null)}
                              className={`flex items-center justify-between gap-2 px-4 py-2 text-xs ${
                                theme.isDark ? "hover:bg-white/5" : "hover:bg-[#FAF5EE]"
                              }`}
                            >
                              <span className="truncate font-medium">{prod.name}</span>
                              <span className="shrink-0 font-bold" style={{ color: theme.accent }}>
                                {formatINR(prod.discountPrice ?? prod.price)}
                              </span>
                            </Link>
                          </li>
                        ))}
                        <li className={`mt-1 border-t pt-1 ${theme.border}`}>
                          <Link
                            href={`/category/${cat.slug}`}
                            onClick={() => setOpenMenu(null)}
                            className="block px-4 py-2 text-xs font-bold"
                            style={{ color: theme.accent }}
                          >
                            Explore All {item.label} →
                          </Link>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}

            <Link href="/services" className="hover:opacity-80 transition-opacity">
              Services
            </Link>
            <Link href="/sell-your-device" className="font-semibold hover:opacity-80" style={{ color: theme.accent }}>
              Sell Laptop
            </Link>
            <Link href="/contact" className="hover:opacity-80 transition-opacity">
              Contact
            </Link>
          </div>

          {/* Search */}
          <div className="relative hidden md:block w-52 xl:w-64 shrink-0">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${theme.textSecondary}`} />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search laptops, GPUs..."
                className={`w-full rounded-xl border py-2 pl-9 pr-3 text-xs outline-none transition-colors ${
                  theme.isDark
                    ? "border-[#292929] bg-[#141414] text-white placeholder:text-zinc-500 focus:border-[#FF9933]"
                    : "border-[#E6DAC8] bg-[#FAF5EE] text-[#1F1A17] placeholder:text-[#8C7E72] focus:border-[#D97706]"
                }`}
              />
            </form>

            {searchFocused && query.trim().length >= 2 && (
              <div
                className={`absolute left-0 right-0 top-full mt-2 rounded-2xl border p-2 shadow-2xl ${
                  theme.isDark
                    ? "border-[#292929] bg-[#141414] text-white"
                    : "border-[#E6DAC8] bg-white text-[#1F1A17]"
                }`}
              >
                {results.length === 0 ? (
                  <p className={`p-3 text-xs ${theme.textSecondary}`}>No matching models found.</p>
                ) : (
                  <div className="space-y-1">
                    {results.map((r) => (
                      <Link
                        key={r.id}
                        href={`/products/${r.slug}`}
                        className={`flex items-center gap-3 rounded-xl p-2 ${
                          theme.isDark ? "hover:bg-white/5" : "hover:bg-[#FAF5EE]"
                        }`}
                      >
                        <img
                          src={r.images[0]?.imageUrl || "/images/vivobook-light.jpg"}
                          alt={r.name}
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold">{r.name}</p>
                          <p className={`text-[11px] ${theme.textSecondary}`}>
                            {r.brand.name} · {formatINR(r.discountPrice ?? r.price)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border ${theme.border} hover:opacity-80`}
            >
              <Heart className="h-4 w-4" />
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping Cart"
              className={`relative flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${theme.border} hover:opacity-80`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden xl:inline">Cart</span>
              {cartCount > 0 && (
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-black"
                  style={{ backgroundColor: theme.accent }}
                >
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              href={user ? (user.role === "ADMIN" ? "/admin/dashboard" : "/account") : "/login"}
              className={`hidden sm:flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs ${theme.buttonPrimary}`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{user ? (user.role === "ADMIN" ? "Admin" : user.name.split(" ")[0]) : "Sign In"}</span>
            </Link>

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen((v) => !v)}
              className={`lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border ${theme.border}`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation (Single-line category list with expandable product subsections) */}
        {mobileOpen && (
          <div className={`lg:hidden border-t ${theme.border} px-4 py-4 space-y-3`}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search laptops, GPUs, models..."
                className="w-full rounded-xl border border-[#292929] bg-[#141414] py-2.5 pl-9 pr-3 text-sm text-white outline-none"
              />
            </form>

            <ul className="divide-y divide-white/10 text-sm">
              {navCategories.map((c) => {
                const expanded = mobileExpanded === c.slug;
                return (
                  <li key={c.id} className="py-2">
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/category/${c.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="font-semibold"
                      >
                        {c.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(expanded ? null : c.slug)}
                        className="p-1 text-zinc-400"
                        aria-label={`Toggle ${c.name} products`}
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                    {expanded && c.products.length > 0 && (
                      <ul className="mt-2 space-y-1.5 pl-3 border-l border-[#FF9933]/40 text-xs">
                        {c.products.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={`/products/${p.slug}`}
                              onClick={() => setMobileOpen(false)}
                              className="flex justify-between py-1 text-zinc-300"
                            >
                              <span className="truncate">{p.name}</span>
                              <span className="text-[#FFC15E] font-semibold">
                                {formatINR(p.discountPrice ?? p.price)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col gap-2 text-sm pt-2 border-t border-white/10">
              <Link href="/catalog" onClick={() => setMobileOpen(false)} className="py-1">
                Full Product Catalog
              </Link>
              <Link href="/services" onClick={() => setMobileOpen(false)} className="py-1 flex items-center gap-2">
                <Wrench className="h-4 w-4" /> Services & Repairs
              </Link>
              <Link href="/sell-your-device" onClick={() => setMobileOpen(false)} className="py-1">
                Sell Your Laptop
              </Link>
              <Link
                href={user ? (user.role === "ADMIN" ? "/admin/dashboard" : "/account") : "/login"}
                onClick={() => setMobileOpen(false)}
                className="py-1 font-semibold"
                style={{ color: theme.accent }}
              >
                {user ? `Account (${user.name})` : "Customer Sign In / Register"}
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
