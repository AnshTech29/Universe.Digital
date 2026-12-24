"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Cpu, Heart, ShoppingCart } from "lucide-react";
import { CategoryTheme, getThemeByKey } from "@/config/themes";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/utils";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  modelNumber: string;
  price: number;
  discountPrice: number | null;
  stockQuantity: number;
  stockStatus: string;
  processor?: string | null;
  ram?: string | null;
  storage?: string | null;
  gpu?: string | null;
  brand: { name: string; slug: string };
  category: { name: string; slug: string; themeKey?: string };
  images: Array<{ imageUrl: string; altText: string }>;
}

export function ProductCard({
  product,
  themeKey = "default",
}: {
  product: ProductCardData;
  themeKey?: string;
}) {
  const theme: CategoryTheme = getThemeByKey(themeKey);
  const { addToCart, notify } = useStore();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice !== null && product.discountPrice < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;
  const isOutOfStock = product.stockQuantity <= 0;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock || adding) return;
    setAdding(true);
    const ok = await addToCart(product.id, 1);
    setAdding(false);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    if (res.status === 401) {
      notify("Sign in to save items to your wishlist", "error");
      return;
    }
    const data = await res.json();
    notify(data.saved ? "Saved to wishlist" : "Removed from wishlist");
  };

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-2xl border ${theme.border} ${theme.bgCard} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}
    >
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="relative aspect-[4/3] w-full overflow-hidden bg-black/30">
        <img
          src={product.images[0]?.imageUrl || "/images/vivobook-light.jpg"}
          alt={product.images[0]?.altText || product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                theme.isDark ? "text-black" : "text-white"
              }`}
              style={{ backgroundColor: theme.accent }}
            >
              {discountPct}% OFF
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${
              isOutOfStock
                ? "bg-red-600/90 text-white"
                : product.stockStatus === "LOW_STOCK"
                ? "bg-amber-500/90 text-black"
                : "bg-emerald-600/90 text-white"
            }`}
          >
            {isOutOfStock
              ? "Out of Stock"
              : product.stockStatus === "LOW_STOCK"
              ? `Only ${product.stockQuantity} left`
              : "In Stock"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Save to wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-[#FF9933] hover:text-black"
        >
          <Heart className="h-4 w-4" />
        </button>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider">
          <span style={{ color: theme.accent }}>{product.brand.name}</span>
          <span className={theme.textSecondary}>{product.modelNumber}</span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className={`line-clamp-2 text-base font-bold leading-snug ${theme.textPrimary} hover:underline`}
        >
          {product.name}
        </Link>

        {/* Key Specs */}
        <div className={`mt-2.5 flex flex-wrap gap-1.5 text-[11px] ${theme.textSecondary}`}>
          {product.processor && product.processor !== "N/A" && (
            <span className={`inline-flex items-center gap-1 rounded-md border ${theme.border} px-2 py-0.5`}>
              <Cpu className="h-3 w-3" /> {product.processor}
            </span>
          )}
          {product.ram && (
            <span className={`rounded-md border ${theme.border} px-2 py-0.5`}>{product.ram}</span>
          )}
          {product.gpu && product.gpu !== "N/A" && (
            <span className={`rounded-md border ${theme.border} px-2 py-0.5`}>{product.gpu}</span>
          )}
        </div>

        {/* Price + Action */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            <div className={`text-lg font-bold ${theme.textPrimary}`}>{formatINR(effectivePrice)}</div>
            {hasDiscount && (
              <div className={`text-xs line-through ${theme.textSecondary}`}>{formatINR(product.price)}</div>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock || adding}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${theme.buttonPrimary}`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added
              </>
            ) : isOutOfStock ? (
              "Unavailable"
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
