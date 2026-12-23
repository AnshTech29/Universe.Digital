"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw, Upload } from "lucide-react";
import { DEFAULT_PROMO_BANNERS, PromoBannerItem } from "@/config/banners";
import { useStore } from "@/context/StoreContext";

export default function AdminSettingsPage() {
  const { notify } = useStore();
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementEnabled, setAnnouncementEnabled] = useState(true);
  const [banners, setBanners] = useState<PromoBannerItem[]>(DEFAULT_PROMO_BANNERS);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.announcement_bar) {
          setAnnouncementText(d.settings.announcement_bar.text || "");
          setAnnouncementEnabled(Boolean(d.settings.announcement_bar.enabled));
        }
        if (Array.isArray(d.settings?.promo_banners) && d.settings.promo_banners.length > 0) {
          setBanners(d.settings.promo_banners);
        }
      });
  }, []);

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "announcement_bar",
        value: { enabled: announcementEnabled, text: announcementText },
      }),
    });
    if (res.ok) notify("Announcement bar saved");
    else notify("Failed to save announcement", "error");
  };

  const handleBannerChange = (idx: number, patch: Partial<PromoBannerItem>) => {
    setBanners((prev) => prev.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  };

  const handleBannerImageUpload = async (idx: number, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      handleBannerChange(idx, { imageUrl: data.url });
      notify("Banner image uploaded");
    } else {
      notify(data.error || "Upload failed", "error");
    }
  };

  const handleSaveBanners = async () => {
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "promo_banners", value: banners }),
    });
    if (res.ok) notify("Promotional sales banners updated live!");
    else notify("Failed to save banners", "error");
  };

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Website Content & Promotional Banners</h1>
        <p className="text-xs text-zinc-400">
          Update homepage sales offer banners, custom graphics, and announcement bar without editing code
        </p>
      </div>

      {/* Announcement Bar */}
      <form onSubmit={handleSaveAnnouncement} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-sm">
        <h2 className="font-bold">Homepage Announcement Bar</h2>
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          <input
            type="checkbox"
            checked={announcementEnabled}
            onChange={(e) => setAnnouncementEnabled(e.target.checked)}
            className="accent-[#FF6A00]"
          />
          Enable announcement bar
        </label>
        <input
          value={announcementText}
          onChange={(e) => setAnnouncementText(e.target.value)}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
        />
        <button type="submit" className="rounded-xl bg-[#FF6A00] px-5 py-2.5 text-xs font-semibold text-white">
          Save Announcement
        </button>
      </form>

      {/* Promotional Sales Banners Manager */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-lg">Promotional Sales & Offer Banners</h2>
            <p className="text-xs text-zinc-400">
              Upload full graphic banners (enable &ldquo;Custom Image Only&rdquo;) or edit layered offer cards.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBanners(DEFAULT_PROMO_BANNERS)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 px-3.5 py-2 text-xs text-zinc-300 hover:border-zinc-600"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
            </button>
            <button
              type="button"
              onClick={handleSaveBanners}
              className="rounded-xl bg-[#FF6A00] px-5 py-2 text-xs font-semibold text-white hover:bg-[#e55f00]"
            >
              Publish Banners Live
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {banners.map((b, idx) => (
            <div key={b.id} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[#FF6A00]/20 px-2 py-0.5 font-mono text-[11px] text-[#FF9D42]">
                    {b.slot}
                  </span>
                  <strong className="text-sm text-white">{b.title}</strong>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(b.customImageOnly)}
                      onChange={(e) => handleBannerChange(idx, { customImageOnly: e.target.checked })}
                      className="accent-[#FF6A00]"
                    />
                    Custom Image Only
                  </label>
                  <label className="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={b.enabled}
                      onChange={(e) => handleBannerChange(idx, { enabled: e.target.checked })}
                      className="accent-[#FF6A00]"
                    />
                    Enabled
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input
                  value={b.badge}
                  onChange={(e) => handleBannerChange(idx, { badge: e.target.value })}
                  placeholder="Offer Badge"
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none"
                />
                <input
                  value={b.title}
                  onChange={(e) => handleBannerChange(idx, { title: e.target.value })}
                  placeholder="Headline"
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none"
                />
                <input
                  value={b.offerPrice || ""}
                  onChange={(e) => handleBannerChange(idx, { offerPrice: e.target.value })}
                  placeholder="Offer Price (e.g. ₹98,990)"
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none"
                />
                <input
                  value={b.href}
                  onChange={(e) => handleBannerChange(idx, { href: e.target.value })}
                  placeholder="Target URL"
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <img src={b.imageUrl} alt={b.title} className="h-12 w-20 rounded-lg object-cover border border-zinc-800" />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 hover:border-[#FF6A00]">
                  <Upload className="h-3.5 w-3.5 text-[#FF6A00]" />
                  <span>Upload Banner Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleBannerImageUpload(idx, f);
                    }}
                    className="hidden"
                  />
                </label>
                <input
                  value={b.subtitle}
                  onChange={(e) => handleBannerChange(idx, { subtitle: e.target.value })}
                  placeholder="Subtitle / Offer Details"
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
