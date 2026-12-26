import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/utils";

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  trackingNumber: string | null;
  courierName: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  items: Array<{ id: string; productName: string; quantity: number; unitPrice: number }>;
}

const STATUSES = ["ALL", "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"];

export function AdminOrdersPage() {
  const { notify } = useStore();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [etaDrafts, setEtaDrafts] = useState<Record<string, string>>({});

  const load = async () => {
    const res = await apiFetch(`/api/admin/orders?status=${statusFilter}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const list: AdminOrder[] = data.orders ?? [];
      setOrders(list);
      const map: Record<string, string> = {};
      for (const o of list) map[o.id] = o.estimatedDelivery || "";
      setEtaDrafts(map);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const updateOrder = async (id: string, patch: Record<string, string>) => {
    const res = await apiFetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify("Order updated & customer notified");
      load();
    } else {
      notify("Failed to update order", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Order Management</h1>
          <p className="text-xs text-zinc-400">
            Update fulfillment, payment status, and delivery ETA (sends live & background push alerts to customer)
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs text-white"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center text-sm text-zinc-400">
          No orders found for this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                <div>
                  <span className="font-bold text-white">{o.orderNumber}</span>
                  <span className="ml-3 text-xs text-zinc-400">
                    {o.customerName} · {o.customerPhone} · {o.customerEmail}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-base font-bold text-[#FFC15E]">{formatINR(o.totalAmount)}</span>
                  <span className="ml-2 text-xs text-zinc-400">({o.paymentMethod})</span>
                </div>
              </div>

              <div className="space-y-1 text-xs text-zinc-300">
                {o.items.map((item) => (
                  <div key={item.id}>
                    {item.productName} × {item.quantity} — {formatINR(item.unitPrice * item.quantity)}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                <label className="flex items-center gap-2">
                  <span className="text-zinc-400">Fulfillment:</span>
                  <select
                    value={o.fulfillmentStatus}
                    onChange={(e) => updateOrder(o.id, { fulfillmentStatus: e.target.value })}
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-white"
                  >
                    {STATUSES.filter((s) => s !== "ALL").map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2">
                  <span className="text-zinc-400">Payment:</span>
                  <select
                    value={o.paymentStatus}
                    onChange={(e) => updateOrder(o.id, { paymentStatus: e.target.value })}
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-white"
                  >
                    {["PENDING", "PAID", "FAILED", "REFUNDED"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-1 min-w-[240px] items-center gap-2">
                  <input
                    value={etaDrafts[o.id] ?? ""}
                    onChange={(e) => setEtaDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))}
                    placeholder="Delivery ETA (e.g. Today 5:00 PM – 7:00 PM)"
                    className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-white outline-none focus:border-[#FF9933]"
                  />
                  <button
                    type="button"
                    onClick={() => updateOrder(o.id, { estimatedDelivery: etaDrafts[o.id] || "" })}
                    className="rounded-lg bg-[#FF9933] px-3 py-1.5 font-semibold text-black hover:bg-[#FFC15E]"
                  >
                    Send ETA
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
