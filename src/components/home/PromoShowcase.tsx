"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Flame, ShieldCheck, Sparkles, Star, Tag } from "lucide-react";
import { PromoBannerItem } from "@/config/banners";
import { SITE_CONFIG } from "@/config/site";

export function PromoShowcase({ banners }: { banners: PromoBannerItem[] }) {
  const activeBanners = banners.filter((b) => b.enabled);
  const heroSlides = activeBanners.filter((b) => b.slot === "hero_slide");
  const leftSide = activeBanners.find((b) => b.slot === "hero_left");
  const rightSide = activeBanners.find((b) => b.slot === "hero_right");
  const widePair = activeBanners.filter((b) => b.slot === "wide_pair");
  const fullStrips = activeBanners.filter((b) => b.slot === "full_strip");
  const squareQuad = activeBanners.filter((b) => b.slot === "square_quad");

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (heroSlides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length, paused]);

  const currentSlide = heroSlides[slideIdx] ?? heroSlides[0];

  return (
    <section className="mx-auto max-w-[96rem] px-4 py-6 lg:py-8 space-y-4">
      {/* S1: Computech-inspired Split Hero (Side Offer Cards + Center 16:9 Offer Carousel) */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4 items-stretch">
        {/* Left Side Vertical Offer Banner */}
        {leftSide && (
          <Link
            href={leftSide.href}
            className="hidden lg:flex lg:col-span-2 group relative overflow-hidden rounded-3xl border border-[#292929] bg-[#141414] flex-col justify-between"
          >
            {leftSide.customImageOnly ? (
              <img
                src={leftSide.imageUrl}
                alt={leftSide.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <>
                <img
                  src={leftSide.imageUrl}
                  alt={leftSide.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/65 to-black/30" />
                <div className="relative z-10 p-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6A00] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
                    <Flame className="h-3 w-3" /> {leftSide.badge}
                  </span>
                  {leftSide.discountTag && (
                    <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold text-[#FF9D42] backdrop-blur-md">
                      {leftSide.discountTag}
                    </span>
                  )}
                </div>
                <div className="relative z-10 p-4 space-y-2">
                  <h3 className="text-base font-bold leading-snug text-white group-hover:text-[#FF9D42] transition-colors">
                    {leftSide.title}
                  </h3>
                  <p className="text-[11px] text-zinc-300">{leftSide.subtitle}</p>
                  {leftSide.offerPrice && (
                    <div className="pt-1">
                      <span className="text-lg font-extrabold text-white">{leftSide.offerPrice}</span>
                      {leftSide.originalPrice && (
                        <span className="ml-2 text-xs text-zinc-400 line-through">{leftSide.originalPrice}</span>
                      )}
                    </div>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF9D42] pt-1">
                    {leftSide.ctaText} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </>
            )}
          </Link>
        )}

        {/* Center Hero Carousel */}
        {currentSlide && (
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="lg:col-span-8 relative overflow-hidden rounded-3xl border border-[#292929] bg-[#141414] min-h-[340px] sm:min-h-[420px] lg:min-h-[460px] group shadow-[0_20px_70px_rgba(255,106,0,0.12)]"
          >
            {currentSlide.customImageOnly ? (
              <Link href={currentSlide.href} className="block h-full w-full">
                <img
                  src={currentSlide.imageUrl}
                  alt={currentSlide.title}
                  className="h-full w-full object-cover"
                />
              </Link>
            ) : (
              <Link href={currentSlide.href} className="relative flex h-full w-full flex-col justify-between p-6 sm:p-10">
                <img
                  src={currentSlide.imageUrl}
                  alt={currentSlide.title}
                  className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                {/* Dramatic Burnt Orange + Black Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#090909] via-[#090909]/85 to-[#090909]/25" />
                <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-96 rounded-full bg-[#FF6A00]/25 blur-[90px]" />

                {/* Top Trust & Offer Bar */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6A00]/50 bg-[#FF6A00]/20 px-3.5 py-1 text-xs font-bold tracking-wider text-[#FF9D42] backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5" /> {currentSlide.badge}
                  </span>
                  <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs text-zinc-200 backdrop-blur-md">
                    <Star className="h-3.5 w-3.5 fill-[#FF9D42] text-[#FF9D42]" />
                    <span>
                      <strong>{SITE_CONFIG.rating.score} ★</strong> ({SITE_CONFIG.rating.reviewCount} Google Reviews)
                    </span>
                  </div>
                </div>

                {/* Main Offer Headline + Pricing Callout */}
                <div className="relative z-10 my-auto max-w-xl space-y-4 py-6">
                  {currentSlide.discountTag && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6A00] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg">
                      <Tag className="h-3.5 w-3.5" /> {currentSlide.discountTag}
                    </div>
                  )}

                  <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl leading-[1.08]">
                    {currentSlide.title}
                  </h1>

                  <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                    {currentSlide.subtitle}
                  </p>

                  {currentSlide.offerPrice && (
                    <div className="flex flex-wrap items-baseline gap-3 pt-1">
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#FF9D42]">
                        {currentSlide.offerPrice}
                      </span>
                      {currentSlide.originalPrice && (
                        <span className="text-sm sm:text-base text-zinc-400 line-through">
                          {currentSlide.originalPrice}
                        </span>
                      )}
                      <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5" /> Genuine GST Billing
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom CTA & Slide Dots */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF9D42] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-[0_0_25px_rgba(255,106,0,0.4)]">
                    {currentSlide.ctaText} <ArrowRight className="h-4 w-4" />
                  </span>

                  <div className="flex items-center gap-2" onClick={(e) => e.preventDefault()}>
                    {heroSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          slideIdx === idx ? "w-7 bg-[#FF6A00]" : "w-2 bg-white/40 hover:bg-white/70"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </Link>
            )}

            {/* Left / Right Carousel Arrows */}
            {heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                  aria-label="Previous offer banner"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/50 p-2 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#FF6A00]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % heroSlides.length)}
                  aria-label="Next offer banner"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/50 p-2 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#FF6A00]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Right Side Vertical Offer Banner */}
        {rightSide && (
          <Link
            href={rightSide.href}
            className="hidden lg:flex lg:col-span-2 group relative overflow-hidden rounded-3xl border border-[#292929] bg-[#141414] flex-col justify-between"
          >
            {rightSide.customImageOnly ? (
              <img
                src={rightSide.imageUrl}
                alt={rightSide.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <>
                <img
                  src={rightSide.imageUrl}
                  alt={rightSide.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/65 to-black/30" />
                <div className="relative z-10 p-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
                    {rightSide.badge}
                  </span>
                  {rightSide.discountTag && (
                    <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold text-[#FF9D42] backdrop-blur-md">
                      {rightSide.discountTag}
                    </span>
                  )}
                </div>
                <div className="relative z-10 p-4 space-y-2">
                  <h3 className="text-base font-bold leading-snug text-white group-hover:text-[#FF9D42] transition-colors">
                    {rightSide.title}
                  </h3>
                  <p className="text-[11px] text-zinc-300">{rightSide.subtitle}</p>
                  {rightSide.offerPrice && (
                    <div className="pt-1">
                      <span className="text-lg font-extrabold text-white">{rightSide.offerPrice}</span>
                      {rightSide.originalPrice && (
                        <span className="ml-2 text-xs text-zinc-400 line-through">{rightSide.originalPrice}</span>
                      )}
                    </div>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF9D42] pt-1">
                    {rightSide.ctaText} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </>
            )}
          </Link>
        )}
      </div>

      {/* S2: 2-Column Wide Offer Banners (aspect 3:1 style) */}
      {widePair.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-4">
          {widePair.map((b) => (
            <Link
              key={b.id}
              href={b.href}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#292929] bg-[#141414] min-h-[170px] sm:min-h-[200px] flex items-center"
            >
              {b.customImageOnly ? (
                <img
                  src={b.imageUrl}
                  alt={b.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <>
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-45 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#090909] via-[#090909]/85 to-transparent" />
                  <div className="relative z-10 p-6 sm:p-7 flex w-full items-center justify-between gap-4">
                    <div className="space-y-2 max-w-sm">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#FF6A00]/20 border border-[#FF6A00]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FF9D42]">
                          {b.badge}
                        </span>
                        {b.discountTag && (
                          <span className="rounded-md bg-[#FF6A00] px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {b.discountTag}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-[#FF9D42] transition-colors">
                        {b.title}
                      </h3>
                      <p className="text-xs text-zinc-300">{b.subtitle}</p>
                      {b.offerPrice && (
                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="text-lg font-extrabold text-[#FF9D42]">{b.offerPrice}</span>
                          {b.originalPrice && (
                            <span className="text-xs text-zinc-400 line-through">{b.originalPrice}</span>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white group-hover:bg-[#FF6A00] group-hover:border-[#FF6A00] transition-colors">
                      {b.ctaText} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* S3: Full-Width Ultrawide Sales Offer Strips */}
      {fullStrips.length > 0 && (
        <div className="space-y-3">
          {fullStrips.map((strip) => (
            <Link
              key={strip.id}
              href={strip.href}
              className="group relative flex overflow-hidden rounded-2xl border border-[#292929] bg-[#141414] min-h-[110px] items-center"
            >
              {strip.customImageOnly ? (
                <img
                  src={strip.imageUrl}
                  alt={strip.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <>
                  <img
                    src={strip.imageUrl}
                    alt={strip.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-30 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#090909] via-[#141414]/90 to-[#FF6A00]/20" />
                  <div className="relative z-10 flex w-full flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-8">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF9D42]">
                        {strip.badge}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-white">{strip.title}</h3>
                      <p className="text-xs text-zinc-400">{strip.subtitle}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-xl bg-[#FF6A00] px-5 py-2.5 text-xs font-bold text-white group-hover:bg-[#e55f00]">
                      {strip.ctaText} <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* S4: 4-Column Square Sales & Deal Offer Cards */}
      {squareQuad.length > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {squareQuad.map((sq) => (
            <Link
              key={sq.id}
              href={sq.href}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#292929] bg-[#141414] aspect-[4/4.3] flex flex-col justify-between"
            >
              {sq.customImageOnly ? (
                <img
                  src={sq.imageUrl}
                  alt={sq.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <>
                  <img
                    src={sq.imageUrl}
                    alt={sq.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/60 to-transparent" />
                  <div className="relative z-10 p-3.5 sm:p-4">
                    <span className="inline-block rounded-full bg-[#FF6A00] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white shadow">
                      {sq.badge}
                    </span>
                  </div>
                  <div className="relative z-10 p-3.5 sm:p-4 space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-white leading-tight group-hover:text-[#FF9D42]">
                      {sq.title}
                    </h3>
                    <p className="text-[11px] text-zinc-300">{sq.subtitle}</p>
                    {sq.offerPrice && (
                      <div className="pt-1 flex items-baseline gap-2">
                        <span className="text-sm sm:text-base font-extrabold text-[#FF9D42]">
                          {sq.offerPrice}
                        </span>
                        {sq.originalPrice && (
                          <span className="text-[11px] text-zinc-400 line-through">{sq.originalPrice}</span>
                        )}
                      </div>
                    )}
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
