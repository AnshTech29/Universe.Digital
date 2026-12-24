import React, { useState } from "react";
import { CheckCircle2, FileText } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useStore } from "@/context/StoreContext";
import { apiFetch } from "@/lib/api";

export function RequestQuotePage() {
  const { notify } = useStore();
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [budget, setBudget] = useState("");
  const [requirements, setRequirements] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await apiFetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerName, email, phone, company, budget, requirements }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      notify(data.error || "Failed to submit quote", "error");
      return;
    }
    setSubmittedRef(data.quote.requestNumber);
    notify("Quote request submitted!");
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="mb-8 text-center">
          <FileText className="mx-auto h-10 w-10 text-[#FF9933]" />
          <h1 className="mt-3 text-3xl font-bold">Request a Custom / Bulk Quote</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Custom PC builds, studio workstations, or business laptop orders with GST billing.
          </p>
        </div>

        {submittedRef ? (
          <div className="rounded-3xl border border-emerald-500/30 bg-[#141414] p-8 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h2 className="text-xl font-bold">Quote Request Logged</h2>
            <p className="text-sm text-zinc-300">
              Reference: <strong className="text-[#FFC15E]">{submittedRef}</strong>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-[#292929] bg-[#141414] p-6 sm:p-8 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company / Studio (Optional)"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
              />
            </div>
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Estimated Budget (e.g. ₹1,50,000)"
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
            />
            <textarea
              required
              rows={4}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Tell us your software workload (Premiere, Blender, AutoCAD, Gaming, Office) and required specs..."
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#FF9933] py-3.5 text-sm font-semibold text-white hover:bg-[#E67E00]"
            >
              {loading ? "Submitting..." : "Submit Quote Request"}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
