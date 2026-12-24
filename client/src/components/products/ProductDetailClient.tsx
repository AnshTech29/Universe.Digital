import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, Minus, Plus, ShieldCheck, ShoppingCart, Tag, Truck, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { type CategoryTheme, getThemeByKey } from "@/config/themes";
import { useStore } from "@/context/StoreContext";
import { assetUrl } from "@/lib/api";
import { formatINR } from "@/lib/utils";

export interface ProductDetailData {
  id: string;
  name: string;
  slug: string;
  modelNumber: string;
  sku: string;
  description: string;
  specsJson: string;
  processor: string | null;
  ram: string | null;
  storage: string | null;
  gpu: string | null;
  screenSize: string | null;
  refreshRate: string | null;
  price: number;
  discountPrice: number | null;
  stockQuantity: number;
  stockStatus: string;
  condition: string;
  warranty: string;
  brand: { name: string; slug: string };
  category: { name: string; slug: string; themeKey: string };
  images: Array<{ id: string; imageUrl: string; altText: string; viewType: string }>;
}

export function ProductDetailClient({ product }: { product: ProductDetailData }) {
  const theme: CategoryTheme = getThemeByKey(product.category.themeKey);
  const { addToCart } = useStore();
  const navigate = useNavigate();

  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice !== null && product.discountPrice < product.price;
  const isOutOfStock = product.stockQuantity <= 0;

  let parsedSpecs: Record<string, string> = {};
  try {
    parsedSpecs = JSON.parse(product.specsJson || "{}");
  } catch {
    parsedSpecs = {};
  }

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    setAdding(true);
    await addToCart(product.id, qty);
    setAdding(false);
  };

  const handleBuyNow = async () => {
    if (isOutOfStock) return;
    setAdding(true);
    const ok = await addToCart(product.id, qty);
    setAdding(false);
    if (ok) navigate("/checkout");
  };

  const whatsappMsg = encodeURIComponent(
    `Hi Universe.Digital team, I am interested in ${product.name} (Model: ${product.modelNumber}, SKU: ${product.sku}) listed at ${formatINR(effectivePrice)}. Can we check available store offers / negotiation & pickup options?`
  );

  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "fallback", imageUrl: "/images/vivobook-light.jpg", altText: product.name, viewType: "front" }];

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-4">
          <div className={`overflow-hidden rounded-3xl border ${theme.border} ${theme.bgCard} p-3`}>
            <img
              src={assetUrl(images[selectedImg]?.imageUrl)}
              alt={images[selectedImg]?.altText || product.name}
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImg(i)}
                  className={`overflow-hidden rounded-xl border-2 transition-all ${
                    selectedImg === i ? "border-[#FF9933]" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={assetUrl(img.imageUrl)} alt={img.altText} className="h-16 w-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <span style={{ color: theme.accent }}>{product.brand.name}</span>
              <span className={theme.textSecondary}>·</span>
              <span className={theme.textSecondary}>Model: {product.modelNumber}</span>
              <span className={theme.textSecondary}>·</span>
              <span className={theme.textSecondary}>SKU: {product.sku}</span>
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{product.name}</h1>
          </div>

          <div className={`rounded-2xl border ${theme.border} ${theme.bgCard} p-5 space-y-3`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold">{formatINR(effectivePrice)}</span>
              {hasDiscount && (
                <span className={`text-base line-through ${theme.textSecondary}`}>
                  {formatINR(product.price)}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9933]/40 bg-[#FF9933]/15 px-3 py-1 text-xs font-bold text-[#FFC15E]">
                <Tag className="h-3.5 w-3.5" />
                Negotiable · Offers Can Be Added
              </span>
            </div>
            <p className={`text-xs ${theme.textSecondary}`}>
              Inclusive of GST · Student discounts, exchange bonuses, bank offers & complimentary store accessories available.
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
                  isOutOfStock
                    ? "bg-red-600/20 text-red-400 border border-red-500/30"
                    : product.stockStatus === "LOW_STOCK"
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                }`}
              >
                {isOutOfStock
                  ? "Out of Stock"
                  : product.stockStatus === "LOW_STOCK"
                  ? `Low Stock · Only ${product.stockQuantity} left`
                  : `In Stock · ${product.stockQuantity} unit(s) ready`}
              </span>
              <span className={theme.textSecondary}>Condition: {product.condition}</span>
            </div>
          </div>

          <p className={`text-sm leading-relaxed ${theme.textSecondary}`}>{product.description}</p>

          <div className="space-y-3">
            {!isOutOfStock && (
              <div className="flex items-center gap-4">
                <span className={`text-xs font-semibold uppercase ${theme.textSecondary}`}>Quantity</span>
                <div className={`inline-flex items-center rounded-xl border ${theme.border} ${theme.bgCard}`}>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:opacity-70"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stockQuantity, q + 1))}
                    className="p-2.5 hover:opacity-70"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={isOutOfStock || adding}
                onClick={handleAddToCart}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${theme.buttonPrimary}`}
              >
                <ShoppingCart className="h-4 w-4" />
                {isOutOfStock ? "Out of Stock" : adding ? "Adding..." : "Add to Cart"}
              </button>

              <button
                type="button"
                disabled={isOutOfStock || adding}
                onClick={handleBuyNow}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-xl border ${theme.border} ${theme.bgCard} px-5 py-3.5 text-sm font-semibold hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40`}
              >
                <Zap className="h-4 w-4" style={{ color: theme.accent }} />
                Buy Now
              </button>

              <a
                href={`${SITE_CONFIG.contact.whatsappHref}?text=${whatsappMsg}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-600/15 px-5 py-3.5 text-sm font-semibold text-emerald-400 hover:bg-emerald-600/25"
              >
                <MessageCircle className="h-4 w-4" /> Ask Best Offer on WhatsApp
              </a>
            </div>
          </div>

          <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border ${theme.border} p-4 text-xs`}>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
              <div>
                <div className="font-semibold">Warranty</div>
                <div className={theme.textSecondary}>{product.warranty}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
              <div>
                <div className="font-semibold">Shopping & Pickup Options</div>
                <div className={theme.textSecondary}>
                  In-store shopping, Kerbside pickup at Bhayandar West & Mumbai Delivery
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`rounded-3xl border ${theme.border} ${theme.bgCard} p-6 sm:p-8`}>
        <h2 className="mb-5 text-2xl font-bold">Technical Specifications</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.entries({
            ...(product.processor ? { Processor: product.processor } : {}),
            ...(product.ram ? { Memory: product.ram } : {}),
            ...(product.storage ? { Storage: product.storage } : {}),
            ...(product.gpu ? { Graphics: product.gpu } : {}),
            ...(product.screenSize ? { Display: product.screenSize } : {}),
            ...(product.refreshRate ? { "Refresh Rate": product.refreshRate } : {}),
            ...parsedSpecs,
          }).map(([k, v]) => (
            <div
              key={k}
              className={`flex items-start justify-between gap-4 rounded-xl border ${theme.border} px-4 py-3 text-sm`}
            >
              <span className={`font-medium ${theme.textSecondary}`}>{k}</span>
              <span className="text-right font-semibold">{String(v)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
