import React from "react";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 space-y-6 text-sm text-zinc-300 leading-relaxed">
        <h1 className="text-3xl font-bold text-white">Terms & Conditions</h1>
        <p>
          All prices listed on {SITE_CONFIG.brandName} are in Indian Rupees (INR). Product availability is synced with live inventory at {SITE_CONFIG.legalStoreName}, Bhayandar West.
        </p>
        <p>
          Manufacturer warranties are governed by the respective brand’s official India service policy (ASUS India, NVIDIA, AMD, Intel, Corsair).
        </p>
      </main>
      <Footer />
    </div>
  );
}
