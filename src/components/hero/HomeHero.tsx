"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Cpu, ShieldCheck, Sparkles, Star, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const HERO_SLIDES = [
  {
    badge: "FLAGSHIP PERFORMANCE",
    title: "Power Your World With Next-Generation Technology.",
    subtitle:
      "Explore genuine ASUS ROG gaming rigs, Zenbook Lumina OLED ultrabooks, ProArt creator studios, and custom RTX workstations—backed by expert guidance in Bhayandar West.",
    image: "/images/hero-rig.jpg",
    specLabel: "RTX 4070 / 4080 · DDR5 · PCIe 4.0",
    href: "/catalog",
  },
  {
    badge: "ROG & TUF GAMING ARENA",
    title: "Built For 240Hz Esports & Ray-Traced Realism.",
    subtitle:
      "Experience liquid-metal cooling, Nebula QHD+ displays, and full-TGP GeForce RTX graphics—ready for hands-on demo at Saroj Plaza.",
    image: "/images/rog-strix-rgb.jpg",
    specLabel: "Core i9-14900HX · 240Hz Nebula",
    href: "/category/gaming",
  },
  {
    badge: "ZENBOOK & PROART STUDIO",
    title: "Featherweight OLED Precision For Work & Creation.",
    subtitle:
      "Pantone-validated 3K & 4K Lumina OLED displays with Intel Core Ultra AI acceleration and all-day battery life.",
    image: "/images/zenbook-pro-blue.jpg",
    specLabel: "1.2kg Aluminum · 3K 120Hz OLED",
    href: "/category/business",
  },
];

export function HomeHero() {
  const [active, setActive] = useState(0);
  const slide = HERO_SLIDES[active];

  return (
    <section className="relative overflow-hidden bg-[#090909] pt-10 pb-16 sm:pt-16 sm:pb-24">
      {/* Subtle radial burnt orange ambient glow matching reference */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[#FF6A00]/15 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#FF6A00]/10 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Content */}
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/35 bg-[#FF6A00]/10 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#FF9D42]">
              <Sparkles className="h-3.5 w-3.5" />
              {slide.badge}
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              {slide.title}
            </h1>

            <p className="max-w-xl text-base text-zinc-400 sm:text-lg leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={slide.href}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF9D42] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(255,106,0,0.35)] transition-transform hover:scale-[1.02]"
              >
                Explore Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/catalog?sort=featured"
                className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#141414] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6A00]/60"
              >
                Find Your Perfect Laptop
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3 border-t border-[#292929]">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <Star className="h-4 w-4 fill-[#FF9D42] text-[#FF9D42] shrink-0" />
                <span>
                  <strong className="text-white">{SITE_CONFIG.rating.score} ★</strong> ({SITE_CONFIG.rating.reviewCount} Reviews)
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <ShieldCheck className="h-4 w-4 text-[#FF6A00] shrink-0" />
                <span>100% Genuine Brand Warranty</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <CheckCircle2 className="h-4 w-4 text-[#FF6A00] shrink-0" />
                <span>In-Store & Kerbside Pickup</span>
              </div>
            </div>
          </motion.div>

          {/* Right Product Presentation */}
          <div className="lg:col-span-6">
            <motion.div
              key={`img-${active}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="relative overflow-hidden rounded-3xl border border-[#292929] bg-[#141414] p-3 shadow-[0_25px_80px_rgba(255,106,0,0.12)]"
            >
              <div className="relative aspect-[16/11] overflow-hidden rounded-2xl">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                {/* Floating Spec Chip */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/75 px-4 py-3 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-xs font-medium text-white">
                    <Cpu className="h-4 w-4 text-[#FF6A00]" />
                    <span>{slide.specLabel}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF9D42]">
                    <Zap className="h-3.5 w-3.5" /> Live Inventory Ready
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Slide Switcher */}
            <div className="mt-4 flex items-center justify-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.badge}
                  type="button"
                  onClick={() => setActive(idx)}
                  className={`h-2 rounded-full transition-all ${
                    active === idx ? "w-8 bg-[#FF6A00]" : "w-2 bg-zinc-700 hover:bg-zinc-500"
                  }`}
                  aria-label={`Show slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
