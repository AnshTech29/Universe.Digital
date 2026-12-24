import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SITE_CONFIG } from "@/config/site";
import { useStore } from "@/context/StoreContext";
import { assetUrl } from "@/lib/api";
import { formatINR } from "@/lib/utils";

export function CartPage() {
  const { cartItems, cartSubtotal, loadingCart, updateCartQty } = useStore();

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">Shopping Cart</h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9933]/40 bg-[#FF9933]/15 px-3 py-1 text-xs font-bold text-[#FFC15E]">
            <Tag className="h-3.5 w-3.5" /> Prices are Negotiable · Store & Bank Offers Can Be Added
          </span>
        </div>

        {loadingCart ? (
          <div className="mt-8 h-48 animate-pulse rounded-2xl bg-[#141414]" />
        ) : cartItems.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#292929] bg-[#141414] p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#FF9933]" />
            <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Explore our ASUS ROG, Zenbook OLED, Vivobook, and custom workstation lineup.
            </p>
            <Link
              to="/catalog"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF9933] px-6 py-3 text-sm font-semibold text-white"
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
                      src={assetUrl(item.product.images[0]?.imageUrl)}
                      alt={item.product.name}
                      className="h-24 w-28 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product.slug}`}
                        className="font-bold text-white hover:text-[#FFC15E]"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {item.product.brand.name} · SKU: {item.product.sku}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#FFC15E]">{formatINR(price)}</span>
                        <span className="rounded-full bg-[#FF9933]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FFC15E]">
                          Negotiable · Offers Applicable
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-xl border border-[#292929] bg-[#090909]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          className="p-2 hover:text-[#FF9933]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          className="p-2 hover:text-[#FF9933]"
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
                  <span>Estimated Subtotal</span>
                  <span className="text-white font-semibold">{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-zinc-400">
                  <span>In-store / Kerbside / Local Delivery</span>
                  <span className="text-emerald-400 font-semibold">FREE</span>
                </div>
                <div className="rounded-xl border border-[#FF9933]/30 bg-[#FF9933]/10 p-3 text-xs text-[#FFC15E]">
                  <strong>Negotiable · Offers Can Be Added:</strong> Ask our Bhayandar West desk for student discounts, trade-in bonuses, or complimentary accessories.
                </div>
                <div className="border-t border-[#292929] pt-4 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-[#FFC15E]">{formatINR(cartSubtotal)}</span>
                </div>
                <Link
                  to="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF9933] py-3.5 text-sm font-semibold text-white hover:bg-[#E67E00]"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`${SITE_CONFIG.contact.whatsappHref}?text=${encodeURIComponent(
                    `Hi Universe.Digital, I have items worth ${formatINR(cartSubtotal)} in my cart. Can we discuss available store offers or negotiation?`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-600/15 py-3 text-xs font-semibold text-emerald-400 hover:bg-emerald-600/25"
                >
                  <MessageCircle className="h-4 w-4" /> Negotiate / Ask Offers on WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
