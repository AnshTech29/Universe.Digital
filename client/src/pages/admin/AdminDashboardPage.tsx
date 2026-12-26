import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, BellRing, Boxes, IndianRupee, Megaphone, Package, ShoppingBag, Users } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/utils";

interface OverviewData {
  stats: {
    totalProducts: number;
    availableProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalCustomers: number;
    totalOrders: number;
    pendingOrders: number;
    pendingSellRequests: number;
    revenue: number;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    paymentStatus: string;
    fulfillmentStatus: string;
    createdAt: string;
  }>;
  recentMovements: Array<{
    id: string;
    movementType: string;
    quantityChange: number;
    newQty: number;
    reason: string;
    createdAt: string;
    product: { name: string; sku: string };
  }>;
  recentBroadcasts: Array<{
    id: string;
    name: string;
    channel: string;
    status: string;
    sentCount: number;
    totalRecipients: number;
  }>;
}

export function AdminDashboardPage() {
  const { pushPermission, enableBackgroundPush } = useStore();
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    apiFetch("/api/admin/overview", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data?.stats) {
    return <div className="h-64 animate-pulse rounded-2xl bg-zinc-900" />;
  }

  const s = data.stats;

  const cards = [
    { label: "Total Revenue", value: formatINR(s.revenue), icon: IndianRupee, color: "text-emerald-400" },
    { label: "Total Orders", value: `${s.totalOrders} (${s.pendingOrders} pending)`, icon: ShoppingBag, color: "text-[#FFC15E]" },
    { label: "Total Products", value: `${s.totalProducts} (${s.availableProducts} in stock)`, icon: Package, color: "text-sky-400" },
    { label: "Stock Alerts", value: `${s.lowStockProducts} low · ${s.outOfStockProducts} out`, icon: AlertTriangle, color: "text-amber-400" },
    { label: "Customers", value: String(s.totalCustomers), icon: Users, color: "text-violet-400" },
    { label: "Pending Sell Requests", value: String(s.pendingSellRequests), icon: Boxes, color: "text-pink-400" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Business Overview</h1>
          <p className="text-xs text-zinc-400">Live metrics from Universe.Digital Supabase database</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {pushPermission !== "granted" && pushPermission !== "unsupported" && (
            <button
              type="button"
              onClick={() => void enableBackgroundPush()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF9933]/50 bg-[#FF9933]/15 px-4 py-2 text-xs font-semibold text-[#FFC15E] hover:bg-[#FF9933]/25"
            >
              <BellRing className="h-3.5 w-3.5" /> Enable Background Alerts
            </button>
          )}
          <Link to="/admin/products" className="rounded-xl bg-[#FF9933] px-4 py-2 text-xs font-semibold text-white">
            + Add Product
          </Link>
          <Link to="/admin/broadcasts" className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold">
            New Broadcast
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">{c.label}</span>
                <Icon className={`h-4 w-4 ${c.color}`} />
              </div>
              <div className="mt-2 text-2xl font-bold">{c.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-[#FFC15E] hover:underline">
              View All →
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="text-xs text-zinc-500">No orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3.5 py-2.5 text-xs">
                  <div>
                    <div className="font-semibold text-white">{o.orderNumber}</div>
                    <div className="text-zinc-400">{o.customerName}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#FFC15E]">{formatINR(o.totalAmount)}</div>
                    <div className="text-zinc-400">{o.fulfillmentStatus}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">Recent Inventory Movements</h2>
            <Link to="/admin/inventory" className="text-xs text-[#FFC15E] hover:underline">
              Manage Stock →
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.recentMovements.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3.5 py-2 text-xs">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-white">{m.product.name}</div>
                  <div className="text-zinc-400">{m.reason}</div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <span className={m.quantityChange >= 0 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                    {m.quantityChange >= 0 ? `+${m.quantityChange}` : m.quantityChange}
                  </span>
                  <div className="text-zinc-500">Now: {m.newQty}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold">
            <Megaphone className="h-4 w-4 text-[#FF9933]" /> Recent Broadcast Campaigns
          </h2>
          <Link to="/admin/broadcasts" className="text-xs text-[#FFC15E] hover:underline">
            Broadcast Center →
          </Link>
        </div>
        {data.recentBroadcasts.length === 0 ? (
          <p className="text-xs text-zinc-500">No broadcast campaigns sent yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {data.recentBroadcasts.map((b) => (
              <div key={b.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-xs">
                <div className="font-semibold text-white">{b.name}</div>
                <div className="mt-1 text-zinc-400">
                  {b.channel} · {b.status} · {b.sentCount}/{b.totalRecipients} sent
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
