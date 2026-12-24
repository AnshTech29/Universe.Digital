import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { apiFetch, apiUrl } from "@/lib/api";
import { formatINR } from "@/lib/utils";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  segment: string;
  emailOptIn: boolean;
  whatsappOptIn: boolean;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    apiFetch(`/api/admin/customers?q=${encodeURIComponent(q)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers ?? []))
      .catch(() => {});
  }, [q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-xs text-zinc-400">Customer purchase history, segments, and communication consent</p>
        </div>
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone..."
            className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs text-white outline-none"
          />
          <a
            href={apiUrl("/api/admin/customers?format=csv")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-semibold hover:border-[#FF9933]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-800 bg-zinc-900/60 text-zinc-400 uppercase">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Segment</th>
              <th className="px-4 py-3">Consent</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Total Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-zinc-400">{c.email}</div>
                </td>
                <td className="px-4 py-3">{c.phone || "—"}</td>
                <td className="px-4 py-3 capitalize">{c.segment}</td>
                <td className="px-4 py-3 space-x-1">
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      c.emailOptIn ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    Email
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      c.whatsappOptIn ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    WhatsApp
                  </span>
                </td>
                <td className="px-4 py-3">{c.totalOrders}</td>
                <td className="px-4 py-3 font-semibold text-[#FFC15E]">{formatINR(c.totalSpent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
