import { Award, CheckCircle2, HeartHandshake, MapPin, ShieldCheck, Star, Store, Truck, Sparkles } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SITE_CONFIG } from "@/config/site";

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-14 space-y-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">About Us</span>
          <h1 className="mt-2 text-4xl font-bold">{SITE_CONFIG.legalStoreName}</h1>
          <p className="mt-1 text-sm text-zinc-500">{SITE_CONFIG.hindiStoreName} · {SITE_CONFIG.storeCategory}</p>
          <p className="mt-4 text-base text-zinc-300 leading-relaxed">
            Located at Saroj Plaza in Bhayandar West, {SITE_CONFIG.legalStoreName} (powered online by{" "}
            <strong>{SITE_CONFIG.brandName}</strong>) is your dedicated destination for genuine ASUS ROG, TUF Gaming, Zenbook OLED, Vivobook, ProArt Studio laptops, custom desktops, and components across Mira-Bhayandar and Mumbai.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6">
            <Star className="h-6 w-6 text-[#FFC15E]" />
            <div className="mt-3 text-2xl font-bold">{SITE_CONFIG.rating.score} ★</div>
            <p className="text-xs text-zinc-400">From {SITE_CONFIG.rating.reviewCount} Google Reviews</p>
          </div>
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6">
            <ShieldCheck className="h-6 w-6 text-[#FF9933]" />
            <div className="mt-3 text-2xl font-bold">100% Genuine</div>
            <p className="text-xs text-zinc-400">Official brand warranty & zero upsell pressure</p>
          </div>
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6">
            <Award className="h-6 w-6 text-[#FF9933]" />
            <div className="mt-3 text-2xl font-bold">Opens {SITE_CONFIG.hours.opensAt}</div>
            <p className="text-xs text-zinc-400">{SITE_CONFIG.hours.summary}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SITE_CONFIG.serviceOptions.map((opt, idx) => {
            const Icon = idx === 0 ? Store : idx === 1 ? Sparkles : Truck;
            return (
              <div key={opt.key} className="rounded-2xl border border-[#292929] bg-[#141414] p-5 space-y-2">
                <Icon className="h-5 w-5 text-[#FF9933]" />
                <h2 className="font-bold text-sm">{opt.label}</h2>
                <p className="text-xs text-zinc-400">{opt.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-3">
          <h2 className="text-lg font-bold">Community & Customer Promise</h2>
          <div className="flex flex-wrap gap-2">
            {SITE_CONFIG.storeAttributes.map((attr) => (
              <span
                key={attr.key}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9933]/40 bg-[#FF9933]/15 px-3 py-1 text-xs font-semibold text-[#FFC15E]"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                {attr.label}
              </span>
            ))}
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed">{SITE_CONFIG.rating.summary}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
            {SITE_CONFIG.rating.highlights.map((h) => (
              <div key={h} className="flex items-center gap-2 text-xs text-zinc-300">
                <CheckCircle2 className="h-4 w-4 text-[#FF9933]" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#FF9933]" /> Showroom Address
          </h2>
          <p className="text-sm text-zinc-300">
            {SITE_CONFIG.address.line1}, {SITE_CONFIG.address.landmark}, {SITE_CONFIG.address.city},{" "}
            {SITE_CONFIG.address.state} {SITE_CONFIG.address.pincode}
          </p>
          <p className="text-xs text-zinc-500">Plus Code: {SITE_CONFIG.address.plusCode}</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
