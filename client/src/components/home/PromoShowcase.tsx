import { Link } from "react-router-dom";
import type { PromoBannerItem } from "@/config/banners";
import { assetUrl } from "@/lib/api";

export function PromoShowcase({ banners }: { banners: PromoBannerItem[] }) {
  const activeBanners = banners.filter((b) => b.enabled);
  const heroBanner = activeBanners.find((b) => b.slot === "hero_slide");
  const widePair = activeBanners.filter((b) => b.slot === "wide_pair");
  const fullStrips = activeBanners.filter((b) => b.slot === "full_strip");

  return (
    <section className="mx-auto max-w-[90rem] px-4 py-6 lg:py-8 space-y-4">
      {/* Main Static Hero Banner Image (Admin-Changeable, No Slider) */}
      {heroBanner && (
        <Link
          to={heroBanner.href || "/catalog"}
          className="group relative block overflow-hidden rounded-3xl border border-[#292929] bg-[#141414] aspect-[16/7] min-h-[220px] sm:min-h-[320px] lg:max-h-[480px] w-full shadow-[0_20px_70px_rgba(255,153,51,0.12)] hover:border-[#FF9933]/60 transition-colors"
        >
          <img
            src={assetUrl(heroBanner.imageUrl)}
            alt={heroBanner.title}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.01]"
          />
          {!heroBanner.customImageOnly && (
            <>
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 z-10">
                <h2 className="text-2xl sm:text-4xl font-bold text-white">{heroBanner.title}</h2>
                {heroBanner.subtitle && (
                  <p className="mt-1 text-sm text-zinc-200 max-w-2xl">{heroBanner.subtitle}</p>
                )}
              </div>
            </>
          )}
        </Link>
      )}

      {/* Secondary Static Banner Pair */}
      {widePair.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-4">
          {widePair.map((b) => (
            <Link
              key={b.id}
              to={b.href || "/catalog"}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#292929] bg-[#141414] aspect-[16/7] min-h-[160px] hover:border-[#FF9933]/60 transition-colors"
            >
              <img
                src={assetUrl(b.imageUrl)}
                alt={b.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              {!b.customImageOnly && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 z-10">
                    <h3 className="text-lg sm:text-xl font-bold text-white">{b.title}</h3>
                    {b.subtitle && <p className="text-xs text-zinc-300">{b.subtitle}</p>}
                  </div>
                </>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* Optional Full-Width Static Strip Banners */}
      {fullStrips.length > 0 && (
        <div className="space-y-3">
          {fullStrips.map((strip) => (
            <Link
              key={strip.id}
              to={strip.href || "/catalog"}
              className="group relative block overflow-hidden rounded-2xl border border-[#292929] bg-[#141414] aspect-[21/5] min-h-[110px] hover:border-[#FF9933]/60 transition-colors"
            >
              <img
                src={assetUrl(strip.imageUrl)}
                alt={strip.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
              />
              {!strip.customImageOnly && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
                  <div className="absolute inset-y-0 left-6 flex flex-col justify-center z-10">
                    <h3 className="text-lg sm:text-xl font-bold text-white">{strip.title}</h3>
                    {strip.subtitle && <p className="text-xs text-zinc-300">{strip.subtitle}</p>}
                  </div>
                </>
              )}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
