import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, BellRing, Clock, LogOut, Package, Wrench } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useStore } from "@/context/StoreContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/utils";

interface OrderRecord {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  estimatedDelivery: string | null;
  trackingNumber: string | null;
  courierName: string | null;
  createdAt: string;
  items: Array<{ id: string; productName: string; quantity: number; unitPrice: number }>;
}

interface ServiceBookingRecord {
  id: string;
  bookingNumber: string;
  serviceType: string;
  deviceModel: string;
  visitMode: string;
  status: string;
  technicianName: string | null;
  technicianPhone: string | null;
  estimatedArrival: string | null;
  adminNotes: string | null;
  createdAt: string;
}

export function AccountPage() {
  const navigate = useNavigate();
  const { user, pushPermission, enableBackgroundPush, logoutDevice, notify } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [bookings, setBookings] = useState<ServiceBookingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch("/api/orders"), apiFetch("/api/services/bookings")])
      .then(async ([oRes, bRes]) => {
        if (oRes.status === 401) {
          navigate("/login");
          return;
        }
        const oData = await oRes.json();
        setOrders(oData?.orders ?? []);
        if (bRes.ok) {
          const bData = await bRes.json();
          setBookings(bData?.bookings ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = async () => {
    await logoutDevice();
    notify("Signed out from this device");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#292929] bg-[#141414] p-6">
          <div>
            <h1 className="text-2xl font-bold">{user?.name || "Customer Account"}</h1>
            <p className="text-sm text-zinc-400">{user?.email} · Persistent Device Session</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pushPermission !== "granted" && pushPermission !== "unsupported" && (
              <button
                type="button"
                onClick={() => void enableBackgroundPush()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF9933] px-4 py-2 text-xs font-bold text-black hover:bg-[#FFC15E]"
              >
                <BellRing className="h-4 w-4" /> Enable Background Alerts
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-[#292929] px-4 py-2 text-sm hover:border-red-500/60 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Service Bookings */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Wrench className="h-5 w-5 text-[#FF9933]" /> Service & Technician Bookings
            </h2>
            <Link to="/services" className="text-xs font-semibold text-[#FFC15E] hover:underline">
              + Book New Service
            </Link>
          </div>

          {loading ? (
            <div className="h-24 animate-pulse rounded-2xl bg-[#141414]" />
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 text-sm text-zinc-400">
              No service bookings yet. Need laptop repair or an upgrade?{" "}
              <Link to="/services" className="text-[#FFC15E] underline">
                Book a technician
              </Link>
              .
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="rounded-2xl border border-[#292929] bg-[#141414] p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-white">{b.bookingNumber}</span>
                      <span className="ml-2 text-xs text-zinc-400">
                        {b.serviceType} · {b.deviceModel} ({b.visitMode})
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        b.status === "TECHNICIAN_UNAVAILABLE"
                          ? "bg-red-500/20 text-red-300"
                          : "bg-[#FF9933]/20 text-[#FFC15E]"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  {b.status === "TECHNICIAN_UNAVAILABLE" ? (
                    <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>
                        Technician is currently unavailable for this slot.{" "}
                        {b.adminNotes || "Please contact our Bhayandar West showroom to reschedule."}
                      </span>
                    </div>
                  ) : (
                    (b.technicianName || b.estimatedArrival) && (
                      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#292929] bg-[#090909] px-3.5 py-2.5 text-xs text-zinc-300">
                        {b.technicianName && (
                          <span>
                            Technician: <strong className="text-white">{b.technicianName}</strong>{" "}
                            {b.technicianPhone && `(${b.technicianPhone})`}
                          </span>
                        )}
                        {b.estimatedArrival && (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                            <Clock className="h-3.5 w-3.5" /> Expected Arrival: {b.estimatedArrival}
                          </span>
                        )}
                      </div>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Order History */}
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
                to="/catalog"
                className="mt-4 inline-block rounded-xl bg-[#FF9933] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="rounded-2xl border border-[#292929] bg-[#141414] p-5 space-y-3">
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
                  {o.estimatedDelivery && (
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs text-emerald-300">
                      <Clock className="h-3.5 w-3.5" /> Delivery ETA: <strong>{o.estimatedDelivery}</strong>
                    </div>
                  )}
                  <div className="space-y-1 text-sm text-zinc-300">
                    {o.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.productName} × {item.quantity}
                        </span>
                        <span>{formatINR(item.unitPrice * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#292929] flex justify-between font-bold text-sm">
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
