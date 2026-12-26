import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Cpu, HardDrive, MessageCircle, ShieldCheck, Wrench } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SITE_CONFIG } from "@/config/site";
import { useStore } from "@/context/StoreContext";
import { apiFetch } from "@/lib/api";

export function ServicesPage() {
  const { user, notify } = useStore();
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [serviceType, setServiceType] = useState("Laptop Diagnostics & Repair");
  const [deviceModel, setDeviceModel] = useState("");
  const [visitMode, setVisitMode] = useState<"DOORSTEP" | "IN_STORE">("DOORSTEP");
  const [address, setAddress] = useState("");
  const [preferredSlot, setPreferredSlot] = useState("Today · 4:00 PM – 6:00 PM");
  const [issueDescription, setIssueDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookedRef, setBookedRef] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((v) => v || user.name);
      setCustomerEmail((v) => v || user.email);
      setCustomerPhone((v) => v || user.phone || "");
    }
  }, [user]);

  const handleBookService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch("/api/services/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerEmail,
        customerPhone,
        serviceType,
        deviceModel,
        visitMode,
        address,
        preferredSlot,
        issueDescription,
      }),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      notify(data.error || "Could not create service booking", "error");
      return;
    }

    setBookedRef(data.booking.bookingNumber);
    notify("Service booked! You will receive live technician ETA updates.");
  };

  const services = [
    {
      icon: Wrench,
      title: "Laptop Diagnostics & After-Sales Service",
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
            Repairs · Upgrades · Doorstep Technician
          </span>
          <h1 className="mt-2 text-4xl font-bold">Services & Technical Support</h1>
          <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
            Book an in-store desk visit or request a doorstep technician across Mira-Bhayandar & Mumbai. Signed-in customers get live notifications when a technician is assigned, their arrival time, or availability updates.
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

        {/* Service & Technician Booking Form */}
        <section className="rounded-3xl border border-[#FF9933]/35 bg-[#141414] p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FFC15E]">
              Live Service Dispatch
            </span>
            <h2 className="mt-1 text-2xl font-bold">Book a Technician or Store Service Slot</h2>
          </div>

          {bookedRef ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-[#090909] p-6 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <h3 className="text-xl font-bold">Service Booking Confirmed</h3>
              <p className="text-sm text-zinc-300">
                Booking Reference: <strong className="text-[#FFC15E]">{bookedRef}</strong>
              </p>
              <p className="text-xs text-zinc-400">
                Track technician assignment & arrival time in your{" "}
                <Link to="/account" className="text-[#FFC15E] underline">
                  Account
                </Link>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={handleBookService} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name"
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
                />
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email Address"
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
                />
                <input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none"
                >
                  <option>Laptop Diagnostics & Repair</option>
                  <option>RAM / NVMe SSD Upgrade</option>
                  <option>Thermal Paste & Fan Cleaning</option>
                  <option>Custom PC Build / Troubleshooting</option>
                  <option>OS Setup & Software Support</option>
                </select>
                <input
                  required
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  placeholder="Device Model (e.g. ASUS ROG Strix G16)"
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
                />
                <select
                  value={visitMode}
                  onChange={(e) => setVisitMode(e.target.value as "DOORSTEP" | "IN_STORE")}
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none"
                >
                  <option value="DOORSTEP">Doorstep Technician Visit</option>
                  <option value="IN_STORE">In-Store Desk (Saroj Plaza)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required={visitMode === "DOORSTEP"}
                  placeholder={
                    visitMode === "DOORSTEP"
                      ? "Your Visit Address (Bhayandar / Mira Road / Mumbai)"
                      : "Optional Note (In-store at Saroj Plaza)"
                  }
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
                />
                <input
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  placeholder="Preferred Time Slot"
                  className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
                />
              </div>

              <textarea
                required
                rows={3}
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="Describe the issue or upgrade requirement..."
                className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
              />

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#FF9933] px-6 py-3 text-sm font-bold text-black hover:bg-[#FFC15E] disabled:opacity-50"
              >
                {submitting ? "Booking Service..." : "Book Service Technician"}
              </button>
            </form>
          )}
        </section>

        <div className="orange-glow-card rounded-3xl border border-[#FF9933]/30 p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Need Instant WhatsApp Help?</h2>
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
              to="/request-quote"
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
