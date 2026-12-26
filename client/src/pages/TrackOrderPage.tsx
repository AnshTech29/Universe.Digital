import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PackageSearch } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/utils";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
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

export function TrackOrderPage() {
  const [sp] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(sp.get("orderNumber") || "");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const searchOrder = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    setError("");
    const res = await apiFetch(`/api/orders/track?orderNumber=${encodeURIComponent(num.trim())}`);
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setOrder(null);
      setError(data.error || "Order not found");
      return;
    }
    setOrder(data.order);
  };

  useEffect(() => {
    const initial = sp.get("orderNumber");
    if (initial) searchOrder(initial);
  }, [sp]);

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-14 space-y-8">
        <div className="text-center">
          <PackageSearch className="mx-auto h-10 w-10 text-[#FF9933]" />
          <h1 className="mt-3 text-3xl font-bold">Track Your Order</h1>
          <p className="mt-1 text-sm text-zinc-400">Enter your Universe.Digital order number (e.g. UD-2026-...)</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            searchOrder(orderNumber);
          }}
          className="flex gap-3"
        >
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order Number (e.g. UD-2026-A1B2C3)"
            className="flex-1 rounded-xl border border-[#292929] bg-[#141414] px-4 py-3 text-sm outline-none focus:border-[#FF9933]"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#FF9933] px-6 py-3 text-sm font-semibold text-white hover:bg-[#E67E00]"
          >
            {loading ? "Checking..." : "Track"}
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {order && (
          <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-4">
            <div className="flex flex-wrap justify-between gap-2 border-b border-[#292929] pb-4">
              <div>
                <div className="text-xs text-zinc-400">Order Number</div>
                <div className="text-lg font-bold">{order.orderNumber}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-400">Status</div>
                <div className="text-sm font-bold text-[#FFC15E]">{order.fulfillmentStatus}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-zinc-400">Customer:</span> {order.customerName}
              </div>
              <div>
                <span className="text-zinc-400">Payment:</span> {order.paymentStatus}
              </div>
              {order.estimatedDelivery && (
                <div className="col-span-2 text-emerald-400">
                  Estimated Delivery: <strong>{order.estimatedDelivery}</strong>
                </div>
              )}
              {order.trackingNumber && (
                <div className="col-span-2">
                  <span className="text-zinc-400">Tracking:</span> {order.courierName || "Courier"} ·{" "}
                  <strong className="text-white">{order.trackingNumber}</strong>
                </div>
              )}
            </div>

            <div className="border-t border-[#292929] pt-3 space-y-1 text-sm">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-zinc-300">
                    {item.productName} × {item.quantity}
                  </span>
                  <span>{formatINR(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-2 text-[#FFC15E]">
                <span>Total</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
