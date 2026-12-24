import React, { useEffect, useState } from "react";
import { Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { DEFAULT_PROMO_BANNERS, type PromoBannerItem } from "@/config/banners";
import { useStore } from "@/context/StoreContext";
import { apiFetch, assetUrl } from "@/lib/api";

export function AdminSettingsPage() {
  const { notify } = useStore();
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementEnabled, setAnnouncementEnabled] = useState(true);
  const [banners, setBanners] = useState<PromoBannerItem[]>(DEFAULT_PROMO_BANNERS);

  useEffect(() => {
    apiFetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.announcement_bar) {
          setAnnouncementText(d.settings.announcement_bar.text || "");
          setAnnouncementEnabled(Boolean(d.settings.announcement_bar.enabled));
        }
        if (Array.isArray(d.settings?.promo_banners) && d.settings.promo_banners.length > 0) {
          setBanners(d.settings.promo_banners);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/admin/settings", {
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

  const handleAddBanner = () => {
    setBanners((prev) => [
      ...prev,
      {
        id: `banner-${Date.now()}`,
        slot: "wide_pair",
        title: "New Promotional Banner",
        subtitle: "",
        href: "/catalog",
        imageUrl: "/images/hero-rig.jpg",
        customImageOnly: true,
        enabled: true,
      },
    ]);
  };

  const handleRemoveBanner = (idx: number) => {
    setBanners((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleBannerImageUpload = async (idx: number, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await apiFetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      handleBannerChange(idx, { imageUrl: data.url });
      notify("Banner image uploaded");
    } else {
      notify(data.error || "Upload failed", "error");
    }
  };

  const handleSaveBanners = async () => {
    const res = await apiFetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "promo_banners", value: banners }),
    });
    if (res.ok) notify("Hero & promotional banners updated live!");
    else notify("Failed to save banners", "error");
  };

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Website Content & Hero Banner Images</h1>
        <p className="text-xs text-zinc-400">
          Upload and manage pure hero banner images, secondary promo banners, and the announcement bar from here.
        </p>
      </div>

      <form onSubmit={handleSaveAnnouncement} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-sm">
        <h2 className="font-bold">Homepage Announcement Bar</h2>
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          <input
            type="checkbox"
            checked={announcementEnabled}
            onChange={(e) => setAnnouncementEnabled(e.target.checked)}
            className="accent-[#FF9933]"
          />
          Enable announcement bar
        </label>
        <input
          value={announcementText}
          onChange={(e) => setAnnouncementText(e.target.value)}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 outline-none"
        />
        <button type="submit" className="rounded-xl bg-[#FF9933] px-5 py-2.5 text-xs font-semibold text-white">
          Save Announcement
        </button>
      </form>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-lg">Hero & Promotional Banner Images</h2>
            <p className="text-xs text-zinc-400">
              Keep &ldquo;Image Only&rdquo; checked for clean full-graphic hero banners with no text overlay.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAddBanner}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF9933]"
            >
              <Plus className="h-3.5 w-3.5 text-[#FF9933]" /> Add Banner Image
            </button>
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
              className="rounded-xl bg-[#FF9933] px-5 py-2 text-xs font-semibold text-white hover:bg-[#E67E00]"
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
                  <select
                    value={b.slot}
                    onChange={(e) => handleBannerChange(idx, { slot: e.target.value as PromoBannerItem["slot"] })}
                    className="rounded-md bg-[#FF9933]/20 px-2 py-1 font-mono text-[11px] text-[#FFC15E] outline-none"
                  >
                    <option value="hero_slide">Main Hero Banner</option>
                    <option value="wide_pair">2-Column Wide Banner</option>
                    <option value="full_strip">Full-Width Strip Banner</option>
                  </select>
                  <strong className="text-sm text-white">{b.title}</strong>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(b.customImageOnly)}
                      onChange={(e) => handleBannerChange(idx, { customImageOnly: e.target.checked })}
                      className="accent-[#FF9933]"
                    />
                    Image Only
                  </label>
                  <label className="flex items-center gap-1.5 text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={b.enabled}
                      onChange={(e) => handleBannerChange(idx, { enabled: e.target.checked })}
                      className="accent-[#FF9933]"
                    />
                    Enabled
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveBanner(idx)}
                    className="text-zinc-500 hover:text-red-400"
                    title="Remove banner"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  value={b.title}
                  onChange={(e) => handleBannerChange(idx, { title: e.target.value })}
                  placeholder="Banner Label / Alt Text"
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none"
                />
                <input
                  value={b.subtitle || ""}
                  onChange={(e) => handleBannerChange(idx, { subtitle: e.target.value })}
                  placeholder="Optional Caption (shown if Image Only is off)"
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none"
                />
                <input
                  value={b.href}
                  onChange={(e) => handleBannerChange(idx, { href: e.target.value })}
                  placeholder="Click Target URL (e.g. /category/gaming)"
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <img src={assetUrl(b.imageUrl)} alt={b.title} className="h-16 w-32 rounded-lg object-cover border border-zinc-800" />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 hover:border-[#FF9933]">
                  <Upload className="h-3.5 w-3.5 text-[#FF9933]" />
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
                  value={b.imageUrl}
                  onChange={(e) => handleBannerChange(idx, { imageUrl: e.target.value })}
                  placeholder="Or paste image URL"
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 outline-none font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
