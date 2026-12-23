"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Cpu,
  Gamepad2,
  GraduationCap,
  Heart,
  Laptop,
  Menu,
  Monitor,
  Palette,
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
  stockQuantity: number;
  brand: { name: string };
  category: { name: string; slug: string };
  images: Array<{ imageUrl: string }>;
}

const MEGA_CATEGORIES = [
  { name: "Gaming Laptops", slug: "gaming", desc: "ROG Strix & TUF high-FPS rigs", icon: Gamepad2 },
  { name: "Business & Pro", slug: "business", desc: "Zenbook OLED & ExpertBook", icon: Laptop },
  { name: "Creator Studio", slug: "creator", desc: "ProArt 4K OLED workstations", icon: Palette },
  { name: "Student Laptops", slug: "student", desc: "Vivobook everyday value", icon: GraduationCap },
  { name: "Desktops & Rigs", slug: "desktops", desc: "Custom RTX builds & towers", icon: Monitor },
  { name: "Components & Gear", slug: "accessories", desc: "RTX GPUs, peripherals & SSDs", icon: Cpu },
];

export function Navbar({ themeKey = "default" }: { themeKey?: string }) {
  const theme: CategoryTheme = getThemeByKey(themeKey);
  const { user, cartCount } = useStore();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);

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

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-[#090909] border-b border-[#292929] px-4 py-2 text-xs text-zinc-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#FF6A00]" />
            <span>
              <strong className="text-white">{SITE_CONFIG.legalStoreName}</strong> · Bhayandar West ·{" "}
              {SITE_CONFIG.hours.summary}
            </span>
          </p>
          <div className="hidden sm:flex items-center gap-4">
            <a href={SITE_CONFIG.contact.phoneHref} className="flex items-center gap-1 hover:text-[#FF9D42]">
              <Phone className="h-3 w-3 text-[#FF6A00]" />
              {SITE_CONFIG.contact.phoneDisplay}
            </a>
            <Link href="/track-order" className="hover:text-white">
              Track Order
            </Link>
            <Link href="/sell-your-device" className="text-[#FF9D42] font-medium hover:underline">
              Sell Your Laptop
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav
        className={`border-b ${theme.border} ${
          theme.isDark ? "bg-[#090909]/92 text-white" : "bg-white/95 text-slate-900"
        } backdrop-blur-xl transition-colors duration-300`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl font-bold text-white shadow-lg"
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

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1 py-2 hover:opacity-80 transition-opacity"
                onClick={() => setMegaOpen((v) => !v)}
              >
                Categories <ChevronDown className="h-4 w-4" />
              </button>
              {megaOpen && (
                <div
                  className={`absolute left-0 top-full w-[560px] rounded-2xl border p-4 shadow-2xl ${
                    theme.isDark
                      ? "border-[#292929] bg-[#121212] text-white"
                      : "border-slate-200 bg-white text-slate-900"
                  }`}
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    {MEGA_CATEGORIES.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <Link
                          key={cat.slug}
                          href={`/category/${cat.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className={`flex items-start gap-3 rounded-xl p-3 transition-colors ${
                            theme.isDark ? "hover:bg-white/5" : "hover:bg-slate-50"
                          }`}
                        >
                          <div
                            className="rounded-lg p-2"
                            style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-sm">{cat.name}</div>
                            <div className={`text-xs ${theme.textSecondary}`}>{cat.desc}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <div className={`mt-3 pt-3 border-t ${theme.border} flex items-center justify-between text-xs`}>
                    <Link
                      href="/catalog"
                      onClick={() => setMegaOpen(false)}
                      className="font-semibold hover:underline"
                      style={{ color: theme.accent }}
                    >
                      Browse All Products →
                    </Link>
                    <Link
                      href="/brands"
                      onClick={() => setMegaOpen(false)}
                      className={theme.textSecondary}
                    >
                      Shop by Brand
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link href="/catalog" className="hover:opacity-80">
              All Products
            </Link>
            <Link href="/category/gaming" className="hover:opacity-80">
              Gaming
            </Link>
            <Link href="/category/business" className="hover:opacity-80">
              Business
            </Link>
            <Link href="/services" className="hover:opacity-80">
              Services
            </Link>
            <Link href="/sell-your-device" className="hover:opacity-80">
              Sell Device
            </Link>
            <Link href="/contact" className="hover:opacity-80">
              Contact
            </Link>
          </div>

          {/* Search Bar */}
          <div className="relative hidden md:block flex-1 max-w-xs">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${theme.textSecondary}`} />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ROG, Zenbook, RTX..."
                className={`w-full rounded-xl border py-2 pl-9 pr-3 text-sm outline-none transition-colors ${
                  theme.isDark
                    ? "border-[#292929] bg-[#141414] text-white placeholder:text-zinc-500 focus:border-[#FF6A00]"
                    : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-blue-500"
                }`}
              />
            </form>

            {searchFocused && query.trim().length >= 2 && (
              <div
                className={`absolute left-0 right-0 top-full mt-2 rounded-2xl border p-2 shadow-2xl ${
                  theme.isDark
                    ? "border-[#292929] bg-[#141414] text-white"
                    : "border-slate-200 bg-white text-slate-900"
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
                          theme.isDark ? "hover:bg-white/5" : "hover:bg-slate-50"
                        }`}
                      >
                        <img
                          src={r.images[0]?.imageUrl || "/images/vivobook-light.jpg"}
                          alt={r.name}
                          className="h-10 w-10 rounded-lg object-cover"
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

          {/* Action Icons */}
          <div className="flex items-center gap-2">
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
              className={`relative flex h-9 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium ${theme.border} hover:opacity-80`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-white"
                  style={{ backgroundColor: theme.accent }}
                >
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              href={user ? (user.role === "ADMIN" ? "/admin/dashboard" : "/account") : "/login"}
              className={`hidden sm:flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium ${theme.buttonPrimary}`}
            >
              <User className="h-4 w-4" />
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

        {/* Computech-inspired Secondary Category & Zone Bar */}
        <div className={`hidden lg:block border-t ${theme.border}`}>
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 h-11 text-xs font-semibold uppercase tracking-wider">
            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              className="flex h-full items-center gap-2 px-4 text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.accent }}
            >
              <Menu className="h-3.5 w-3.5" />
              <span>Browse Gear</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="flex flex-1 items-center gap-5 overflow-x-auto">
              <Link href="/category/gaming" className="whitespace-nowrap hover:opacity-80">
                Gaming Arena
              </Link>
              <Link href="/category/business" className="whitespace-nowrap hover:opacity-80">
                Business & OLED
              </Link>
              <Link href="/category/creator" className="whitespace-nowrap hover:opacity-80">
                Creator Studio
              </Link>
              <Link href="/category/student" className="whitespace-nowrap hover:opacity-80">
                Student Series
              </Link>
              <Link href="/category/desktops" className="whitespace-nowrap hover:opacity-80">
                Custom Desktops
              </Link>
              <Link href="/category/accessories" className="whitespace-nowrap hover:opacity-80">
                RTX & Peripherals
              </Link>
              <Link href="/request-quote" className="whitespace-nowrap hover:opacity-80">
                Custom PC Quote
              </Link>
              <Link href="/sell-your-device" className="whitespace-nowrap" style={{ color: theme.accent }}>
                Sell Laptop
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className={`lg:hidden border-t ${theme.border} px-4 py-4 space-y-4`}>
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
            <div className="grid grid-cols-2 gap-2 text-sm">
              {MEGA_CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl border ${theme.border} px-3 py-2.5 font-medium`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2 text-sm pt-2 border-t border-white/10">
              <Link href="/catalog" onClick={() => setMobileOpen(false)} className="py-1.5">
                Full Product Catalog
              </Link>
              <Link href="/services" onClick={() => setMobileOpen(false)} className="py-1.5 flex items-center gap-2">
                <Wrench className="h-4 w-4" /> Services & Repairs
              </Link>
              <Link href="/sell-your-device" onClick={() => setMobileOpen(false)} className="py-1.5">
                Sell Your Device
              </Link>
              <Link href="/request-quote" onClick={() => setMobileOpen(false)} className="py-1.5">
                Request a Quote
              </Link>
              <Link
                href={user ? (user.role === "ADMIN" ? "/admin/dashboard" : "/account") : "/login"}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 font-semibold"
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
