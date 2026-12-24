"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Package } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/utils";

interface OrderRecord {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  createdAt: string;
  items: Array<{ id: string; productName: string; quantity: number; unitPrice: number }>;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, refreshAuth, notify } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => {
        if (r.status === 401) {
          router.push("/login");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.orders) setOrders(d.orders);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshAuth();
    notify("Signed out");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#292929] bg-[#141414] p-6">
          <div>
            <h1 className="text-2xl font-bold">{user?.name || "Customer Account"}</h1>
            <p className="text-sm text-zinc-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-[#292929] px-4 py-2 text-sm hover:border-red-500/60 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
            <Package className="h-5 w-5 text-[#FF9933]" /> Order History
          </h2>
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-[#141414]" />
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-[#292929] bg-[#141414] p-8 text-center">
              <p className="text-zinc-400">You haven’t placed any orders yet.</p>
              <Link
                href="/catalog"
                className="mt-4 inline-block rounded-xl bg-[#FF9933] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="rounded-2xl border border-[#292929] bg-[#141414] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292929] pb-3">
                    <div>
                      <span className="font-bold text-white">{o.orderNumber}</span>
                      <span className="ml-3 text-xs text-zinc-400">
                        {new Date(o.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-white/10 px-2.5 py-1">{o.paymentStatus}</span>
                      <span className="rounded-full bg-[#FF9933]/20 px-2.5 py-1 text-[#FFC15E]">
                        {o.fulfillmentStatus}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-zinc-300">
                    {o.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.productName} × {item.quantity}
                        </span>
                        <span>{formatINR(item.unitPrice * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-2 border-t border-[#292929] flex justify-between font-bold text-sm">
                    <span>Total</span>
                    <span className="text-[#FFC15E]">{formatINR(o.totalAmount)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
