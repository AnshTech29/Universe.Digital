import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiFetch, apiUrl } from "@/lib/api";

interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  lowStockLimit: number;
  stockStatus: string;
  brand: { name: string };
  category: { name: string };
}

interface Movement {
  id: string;
  movementType: string;
  quantityChange: number;
  previousQty: number;
  newQty: number;
  reason: string;
  createdAt: string;
  product: { name: string; sku: string };
  performedBy?: { name: string } | null;
}

export function AdminInventoryPage() {
  const { notify } = useStore();
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [filter, setFilter] = useState("all");
  const [adjusting, setAdjusting] = useState<{ id: string; qty: number; reason: string } | null>(null);

  const load = async () => {
    const res = await apiFetch(`/api/admin/inventory?filter=${filter}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products ?? []);
      setMovements(data.movements ?? []);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjusting) return;
    const res = await apiFetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: adjusting.id,
        newQuantity: adjusting.qty,
        reason: adjusting.reason,
      }),
    });
    if (res.ok) {
      notify("Inventory adjusted and logged");
      setAdjusting(null);
      load();
    } else {
      notify("Failed to adjust stock", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Inventory Management</h1>
          <p className="text-xs text-zinc-400">Real-time stock levels, low-stock alerts, and audit movements</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["all", "low", "out"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize ${
                filter === f ? "bg-[#FF9933] text-white" : "border border-zinc-800 bg-zinc-900 text-zinc-400"
              }`}
            >
              {f === "all" ? "All Stock" : f === "low" ? "Low Stock" : "Out of Stock"}
            </button>
          ))}
          <a
            href={apiUrl("/api/admin/inventory?format=csv")}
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
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-mono">{p.sku}</td>
                <td className="px-4 py-3 font-semibold text-white">{p.name}</td>
                <td className="px-4 py-3">{p.category.name}</td>
                <td className="px-4 py-3 font-bold">{p.stockQuantity}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      p.stockStatus === "OUT_OF_STOCK"
                        ? "bg-red-500/20 text-red-400"
                        : p.stockStatus === "LOW_STOCK"
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {p.stockStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setAdjusting({ id: p.id, qty: p.stockQuantity, reason: "Manual stock count" })}
                    className="rounded-lg border border-zinc-700 px-3 py-1 hover:border-[#FF9933]"
                  >
                    Adjust
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adjusting && (
        <form onSubmit={handleAdjust} className="rounded-2xl border border-[#FF9933]/40 bg-zinc-950 p-5 space-y-3">
          <h3 className="font-bold text-sm">Adjust Stock Quantity</h3>
          <div className="flex flex-wrap gap-3">
            <input
              type="number"
              min={0}
              required
              value={adjusting.qty}
              onChange={(e) => setAdjusting({ ...adjusting, qty: Number(e.target.value) })}
              className="w-32 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm"
            />
            <input
              required
              value={adjusting.reason}
              onChange={(e) => setAdjusting({ ...adjusting, reason: e.target.value })}
              placeholder="Reason for adjustment"
              className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-xl bg-[#FF9933] px-4 py-2 text-xs font-semibold text-white">
              Save
            </button>
            <button
              type="button"
              onClick={() => setAdjusting(null)}
              className="rounded-xl border border-zinc-800 px-4 py-2 text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
        <h2 className="font-bold">Stock Movement Audit Log</h2>
        <div className="space-y-2 text-xs">
          {movements.map((m) => (
            <div key={m.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2">
              <div>
                <strong className="text-white">{m.product.name}</strong> ({m.product.sku}) ·{" "}
                <span className="text-zinc-400">{m.movementType}</span> — {m.reason}
              </div>
              <div>
                <span className={m.quantityChange >= 0 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                  {m.quantityChange >= 0 ? `+${m.quantityChange}` : m.quantityChange}
                </span>{" "}
                ({m.previousQty} → {m.newQty})
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
