import React from "react";
import { Award, MapPin, ShieldCheck, Star } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-14 space-y-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#FF6A00]">About Us</span>
          <h1 className="mt-2 text-4xl font-bold">{SITE_CONFIG.legalStoreName}</h1>
          <p className="mt-4 text-base text-zinc-300 leading-relaxed">
            Located at Saroj Plaza in Bhayandar West, {SITE_CONFIG.legalStoreName} (powered online by{" "}
            <strong>{SITE_CONFIG.brandName}</strong>) is your dedicated destination for genuine ASUS ROG, TUF Gaming, Zenbook OLED, Vivobook, ProArt Studio laptops, custom desktops, and components across Mira-Bhayandar and Mumbai.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6">
            <Star className="h-6 w-6 text-[#FF9D42]" />
            <div className="mt-3 text-2xl font-bold">{SITE_CONFIG.rating.score} ★</div>
            <p className="text-xs text-zinc-400">From {SITE_CONFIG.rating.reviewCount} Google Reviews</p>
          </div>
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6">
            <ShieldCheck className="h-6 w-6 text-[#FF6A00]" />
            <div className="mt-3 text-2xl font-bold">100% Genuine</div>
            <p className="text-xs text-zinc-400">Official brand warranty & zero upsell pressure</p>
          </div>
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6">
            <Award className="h-6 w-6 text-[#FF6A00]" />
            <div className="mt-3 text-2xl font-bold">Open Daily</div>
            <p className="text-xs text-zinc-400">{SITE_CONFIG.hours.summary}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#FF6A00]" /> Showroom Address
          </h2>
          <p className="text-sm text-zinc-300">
            {SITE_CONFIG.address.line1}, {SITE_CONFIG.address.landmark}, {SITE_CONFIG.address.city},{" "}
            {SITE_CONFIG.address.state} {SITE_CONFIG.address.pincode} (Plus Code: {SITE_CONFIG.address.plusCode})
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
