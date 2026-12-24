import React from "react";
import Link from "next/link";
import { Cpu, HardDrive, MessageCircle, ShieldCheck, Wrench } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ServicesPage() {
  const services = [
    {
      icon: Wrench,
      title: "Laptop Diagnostics & Repairs",
      desc: "Screen replacements, keyboard & hinge repairs, battery swaps, and motherboard diagnostics for ASUS, Dell, HP, Lenovo, and Acer.",
    },
    {
      icon: HardDrive,
      title: "RAM & NVMe SSD Upgrades",
      desc: "Instant speed boosts with genuine DDR5/DDR4 memory and PCIe 4.0 NVMe SSDs installed with OS migration.",
    },
    {
      icon: Cpu,
      title: "Custom Gaming & Studio PC Assembly",
      desc: "Component-matched RTX builds with cable management, thermal stress testing, and store support.",
    },
    {
      icon: ShieldCheck,
      title: "Official Warranty & In-Store Setup",
      desc: "First-boot setup, driver updates, Microsoft Office activation, and warranty registration right at our Bhayandar West desk.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-14 space-y-12">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">
            Repairs · Upgrades · Consultation
          </span>
          <h1 className="mt-2 text-4xl font-bold">Services & Technical Support</h1>
          <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
            Beyond selling laptops, {SITE_CONFIG.legalStoreName} provides hands-on hardware upgrades, repairs, and workload-matched consultation in Bhayandar West.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-3">
                <div className="inline-flex rounded-xl bg-[#FF9933]/15 p-3 text-[#FF9933]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold">{s.title}</h2>
                <p className="text-sm text-zinc-400 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="orange-glow-card rounded-3xl border border-[#FF9933]/30 p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Need a Repair or Upgrade Estimate?</h2>
            <p className="mt-1 text-sm text-zinc-300">{SITE_CONFIG.hours.summary}</p>
          </div>
          <div className="flex gap-3">
            <a
              href={SITE_CONFIG.contact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF9933] px-5 py-3 text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Service Desk
            </a>
            <Link
              href="/request-quote"
              className="rounded-xl border border-[#292929] bg-[#090909] px-5 py-3 text-sm font-semibold"
            >
              Request Quote
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
