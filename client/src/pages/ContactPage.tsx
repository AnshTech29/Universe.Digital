import { Clock, ExternalLink, HeartHandshake, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SITE_CONFIG } from "@/config/site";

export function ContactPage() {
  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-14 space-y-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#FF9933]">Get In Touch</span>
          <h1 className="mt-2 text-4xl font-bold">Contact {SITE_CONFIG.legalStoreName}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {SITE_CONFIG.hindiStoreName} · {SITE_CONFIG.address.plusCode}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-4 text-sm">
            <h2 className="text-lg font-bold">Showroom & Direct Contacts</h2>
            <p className="flex items-start gap-3 text-zinc-300">
              <MapPin className="h-5 w-5 shrink-0 text-[#FF9933]" />
              <span>
                {SITE_CONFIG.address.line1}, {SITE_CONFIG.address.landmark}, {SITE_CONFIG.address.city},{" "}
                {SITE_CONFIG.address.state} {SITE_CONFIG.address.pincode}
              </span>
            </p>
            <p className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-[#FF9933]" />
              <a href={SITE_CONFIG.contact.phoneHref} className="font-semibold hover:text-[#FFC15E]">
                {SITE_CONFIG.contact.phoneDisplay} ({SITE_CONFIG.contact.phoneLocal})
              </a>
            </p>
            <p className="flex items-start gap-3 text-zinc-300">
              <Clock className="h-5 w-5 shrink-0 text-[#FF9933] mt-0.5" />
              <span>
                {SITE_CONFIG.hours.summary}
                <span className="block text-xs text-zinc-500 mt-1">{SITE_CONFIG.hours.holidayNote}</span>
              </span>
            </p>
            <p className="flex items-center gap-3 text-zinc-400">
              <Mail className="h-5 w-5 shrink-0 text-[#FF9933]" />
              <span>
                {SITE_CONFIG.contact.email}{" "}
                <em className="text-xs text-amber-400">({SITE_CONFIG.contact.emailPlaceholderNotice})</em>
              </span>
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {SITE_CONFIG.storeAttributes.map((attr) => (
                <span
                  key={attr.key}
                  className="inline-flex items-center gap-1 rounded-full border border-[#292929] bg-[#090909] px-3 py-1 text-xs text-zinc-300"
                >
                  <HeartHandshake className="h-3.5 w-3.5 text-[#FF9933]" />
                  {attr.label}
                </span>
              ))}
            </div>
          </div>

          <div className="orange-glow-card rounded-2xl border border-[#FF9933]/30 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h2 className="text-lg font-bold">Instant WhatsApp, Grexa & Directions</h2>
              <p className="text-sm text-zinc-300">
                Message us for live stock availability, student & bank discounts, complimentary accessories, in-store shopping, kerbside pickup, or local delivery in Mira-Bhayandar and Mumbai.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.contact.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF9933] px-5 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </a>
              <a
                href={SITE_CONFIG.address.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[#292929] bg-[#090909] px-5 py-3 text-sm font-semibold"
              >
                Open Google Maps
              </a>
              <a
                href={SITE_CONFIG.contact.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm font-semibold text-zinc-300"
              >
                Official Store Page <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
