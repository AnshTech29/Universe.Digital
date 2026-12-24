import React, { useState } from "react";
import { CheckCircle2, RefreshCw, Upload, X } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useStore } from "@/context/StoreContext";
import { apiFetch, assetUrl } from "@/lib/api";

export function SellYourDevicePage() {
  const { notify } = useStore();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deviceType, setDeviceType] = useState("Laptop");
  const [brand, setBrand] = useState("ASUS");
  const [model, setModel] = useState("");
  const [processor, setProcessor] = useState("");
  const [ram, setRam] = useState("16GB");
  const [storage, setStorage] = useState("512GB SSD");
  const [age, setAge] = useState("1-2 Years");
  const [condition, setCondition] = useState("Excellent");
  const [expectedPrice, setExpectedPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await apiFetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok && data.url) {
          setImageUrls((prev) => [...prev, data.url]);
        } else {
          notify(data.error || "Failed to upload image", "error");
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch("/api/sell-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone,
        email,
        deviceType,
        brand,
        model,
        processor,
        ram,
        storage,
        age,
        condition,
        expectedPrice: Number(expectedPrice),
        description,
        imageUrls,
      }),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      notify(data.error || "Failed to submit sell request", "error");
      return;
    }

    setSubmittedRef(data.sellRequest.requestNumber);
    notify("Sell request submitted for admin review!");
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF9933]/15 text-[#FF9933]">
            <RefreshCw className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">Sell or Trade In Your Device</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Submit your laptop or desktop specifications and photos. Our Bhayandar West team reviews every request and sends a transparent buyback offer.
          </p>
        </div>

        {submittedRef ? (
          <div className="rounded-3xl border border-emerald-500/30 bg-[#141414] p-8 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="text-2xl font-bold">Request Received!</h2>
            <p className="text-sm text-zinc-300">
              Reference ID: <strong className="text-[#FFC15E]">{submittedRef}</strong>
            </p>
            <p className="text-xs text-zinc-400">
              Our store team will review your device photos and contact you with an evaluation offer.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-[#292929] bg-[#141414] p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-bold border-b border-[#292929] pb-2">1. Your Contact Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
            </div>

            <h2 className="text-lg font-bold border-b border-[#292929] pb-2 pt-2">2. Device Specifications</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none"
              >
                <option>Laptop</option>
                <option>Gaming Laptop</option>
                <option>Desktop / PC</option>
                <option>Graphics Card / Component</option>
              </select>
              <input
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Brand (e.g. ASUS, Dell)"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Model (e.g. ROG Strix G15)"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                required
                value={processor}
                onChange={(e) => setProcessor(e.target.value)}
                placeholder="Processor (e.g. Ryzen 7 / i7)"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                required
                value={ram}
                onChange={(e) => setRam(e.target.value)}
                placeholder="RAM (e.g. 16GB)"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
              <input
                required
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                placeholder="Storage (e.g. 512GB SSD)"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
              <select
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none"
              >
                <option>Under 6 Months</option>
                <option>6-12 Months</option>
                <option>1-2 Years</option>
                <option>2-3 Years</option>
                <option>3+ Years</option>
              </select>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none"
              >
                <option>Like New (Mint)</option>
                <option>Excellent</option>
                <option>Good (Minor Wear)</option>
                <option>Fair / Needs Repair</option>
              </select>
              <input
                required
                type="number"
                min={1000}
                value={expectedPrice}
                onChange={(e) => setExpectedPrice(e.target.value)}
                placeholder="Expected Price (INR)"
                className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
              />
            </div>

            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe battery health, box/charger availability, warranty remaining, or any scratches..."
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
            />

            <div>
              <label className="mb-2 block text-xs font-semibold text-zinc-400">
                Upload Device Photos (JPG / PNG / WEBP)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#292929] bg-[#090909] p-5 text-sm text-zinc-400 hover:border-[#FF9933]">
                <Upload className="h-4 w-4 text-[#FF9933]" />
                <span>{uploading ? "Uploading..." : "Click to upload device photos"}</span>
                <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
              {imageUrls.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {imageUrls.map((url) => (
                    <div key={url} className="relative">
                      <img src={assetUrl(url)} alt="Uploaded device" className="h-20 w-24 rounded-xl object-cover border border-[#292929]" />
                      <button
                        type="button"
                        onClick={() => setImageUrls((prev) => prev.filter((u) => u !== url))}
                        className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full rounded-xl bg-[#FF9933] py-3.5 text-sm font-semibold text-white hover:bg-[#E67E00] disabled:opacity-50"
            >
              {submitting ? "Submitting Request..." : "Submit Device for Valuation"}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
