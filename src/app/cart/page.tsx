"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/utils";

export default function CartPage() {
  const { cartItems, cartSubtotal, loadingCart, updateCartQty } = useStore();

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>

        {loadingCart ? (
          <div className="mt-8 h-48 animate-pulse rounded-2xl bg-[#141414]" />
        ) : cartItems.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#292929] bg-[#141414] p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#FF6A00]" />
            <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Explore our ASUS ROG, Zenbook OLED, Vivobook, and custom workstation lineup.
            </p>
            <Link
              href="/catalog"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF6A00] px-6 py-3 text-sm font-semibold text-white"
            >
              Browse Catalog <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => {
                const price = item.product.discountPrice ?? item.product.price;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#292929] bg-[#141414] p-4 sm:flex-row sm:items-center"
                  >
                    <img
                      src={item.product.images[0]?.imageUrl || "/images/vivobook-light.jpg"}
                      alt={item.product.name}
                      className="h-24 w-28 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="font-bold text-white hover:text-[#FF9D42]"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {item.product.brand.name} · SKU: {item.product.sku}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#FF9D42]">{formatINR(price)}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-xl border border-[#292929] bg-[#090909]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          className="p-2 hover:text-[#FF6A00]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          className="p-2 hover:text-[#FF6A00]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 0)}
                        className="p-2 text-zinc-400 hover:text-red-400"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-4">
                <h2 className="text-lg font-bold">Order Summary</h2>
                <div className="flex justify-between text-sm text-zinc-400">
                  <span>Subtotal</span>
                  <span className="text-white font-semibold">{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-zinc-400">
                  <span>Pickup / Local Delivery</span>
                  <span className="text-emerald-400 font-semibold">FREE</span>
                </div>
                <div className="border-t border-[#292929] pt-4 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-[#FF9D42]">{formatINR(cartSubtotal)}</span>
                </div>
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6A00] py-3.5 text-sm font-semibold text-white hover:bg-[#e55f00]"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
