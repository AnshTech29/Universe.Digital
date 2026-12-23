import React from "react";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ReturnsPage() {
  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 space-y-6 text-sm text-zinc-300 leading-relaxed">
        <h1 className="text-3xl font-bold text-white">Return & Refund Policy</h1>
        <p>
          For sealed-box hardware purchases or Dead-on-Arrival (DOA) cases, please contact our Bhayandar West showroom at {SITE_CONFIG.contact.phoneDisplay} immediately with your invoice and unboxing details so we can coordinate official brand DOA/warranty support.
        </p>
        <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-xs text-amber-200">
          Placeholder Notice: Specific return window days and restocking terms should be confirmed by {SITE_CONFIG.legalStoreName} before production launch.
        </p>
      </main>
      <Footer />
    </div>
  );
}
