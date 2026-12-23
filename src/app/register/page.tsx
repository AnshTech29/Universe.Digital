"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useStore } from "@/context/StoreContext";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth, refreshCart, notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [emailOptIn, setEmailOptIn] = useState(true);
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password, emailOptIn, whatsappOptIn }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      notify(data.error || "Registration failed", "error");
      return;
    }

    await refreshAuth();
    await refreshCart();
    notify("Account created successfully!");
    router.push("/account");
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-3xl border border-[#292929] bg-[#141414] p-8 space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF6A00]/15 text-[#FF6A00]">
              <UserPlus className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold">Create Account</h1>
            <p className="mt-1 text-xs text-zinc-400">Join Universe.Digital for faster checkout & tracking</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF6A00]"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF6A00]"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone / WhatsApp (+91...)"
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF6A00]"
            />
            <input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF6A00]"
            />

            <div className="space-y-2 rounded-xl border border-[#292929] bg-[#090909] p-3 text-xs text-zinc-300">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailOptIn}
                  onChange={(e) => setEmailOptIn(e.target.checked)}
                  className="mt-0.5 accent-[#FF6A00]"
                />
                <span>Receive new laptop launches and seasonal offers via Email</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={whatsappOptIn}
                  onChange={(e) => setWhatsappOptIn(e.target.checked)}
                  className="mt-0.5 accent-[#FF6A00]"
                />
                <span>Receive order updates & stock alerts on WhatsApp</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#FF6A00] py-3 text-sm font-semibold text-white hover:bg-[#e55f00] disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-xs text-zinc-400">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#FF9D42] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
