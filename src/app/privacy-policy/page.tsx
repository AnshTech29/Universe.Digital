import React from "react";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 space-y-6 text-sm text-zinc-300 leading-relaxed">
        <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
        <p>
          {SITE_CONFIG.legalStoreName} ({SITE_CONFIG.brandName}) collects only the information necessary to process your orders, evaluate device trade-in requests, and send updates when you explicitly opt in.
        </p>
        <p>
          We do not sell customer data. Promotional WhatsApp and Email communications are sent strictly to customers who have provided explicit consent, and you may opt out at any time by contacting{" "}
          {SITE_CONFIG.contact.phoneDisplay}.
        </p>
        <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-xs text-amber-200">
          Note: Legal entity registration and grievance officer email placeholders are ready to be finalized by the business owner in Admin Settings.
        </p>
      </main>
      <Footer />
    </div>
  );
}
