"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useStore } from "@/context/StoreContext";

export default function CustomerLoginPage() {
  const router = useRouter();
  const { refreshAuth, refreshCart, notify } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      notify(data.error || "Login failed", "error");
      return;
    }

    await refreshAuth();
    await refreshCart();
    notify("Welcome back!");
    router.push(data.user.role === "ADMIN" ? "/admin/dashboard" : "/account");
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-[#292929] bg-[#141414] p-8 space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF6A00]/15 text-[#FF6A00]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold">Customer Sign In</h1>
            <p className="mt-1 text-xs text-zinc-400">Access your orders, wishlist, and sell requests</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-3 text-sm outline-none focus:border-[#FF6A00]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#FF6A00] py-3 text-sm font-semibold text-white hover:bg-[#e55f00] disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-xs text-zinc-400">
            New to Universe.Digital?{" "}
            <Link href="/register" className="font-semibold text-[#FF9D42] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
