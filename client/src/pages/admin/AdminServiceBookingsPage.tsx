import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { apiFetch } from "@/lib/api";

interface ServiceBookingRow {
  id: string;
  bookingNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceType: string;
  deviceModel: string;
  issueDescription: string;
  visitMode: string;
  address: string | null;
  preferredSlot: string | null;
  status: string;
  technicianName: string | null;
  technicianPhone: string | null;
  estimatedArrival: string | null;
  adminNotes: string | null;
  createdAt: string;
}

const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "TECHNICIAN_ASSIGNED",
  "ON_THE_WAY",
  "TECHNICIAN_UNAVAILABLE",
  "COMPLETED",
  "CANCELLED",
];

export function AdminServiceBookingsPage() {
  const { notify } = useStore();
  const [bookings, setBookings] = useState<ServiceBookingRow[]>([]);
  const [drafts, setDrafts] = useState<
    Record<string, { status: string; technicianName: string; technicianPhone: string; estimatedArrival: string; adminNotes: string }>
  >({});

  const load = async () => {
    const res = await apiFetch("/api/admin/service-bookings", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const rows: ServiceBookingRow[] = data.bookings ?? [];
      setBookings(rows);
      const map: typeof drafts = {};
      for (const b of rows) {
        map[b.id] = {
          status: b.status,
          technicianName: b.technicianName || "",
          technicianPhone: b.technicianPhone || "",
          estimatedArrival: b.estimatedArrival || "",
          adminNotes: b.adminNotes || "",
        };
      }
      setDrafts(map);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (id: string) => {
    const d = drafts[id];
    if (!d) return;
    const res = await apiFetch(`/api/admin/service-bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(d),
    });
    if (res.ok) {
      notify("Service booking updated & customer notified");
      load();
    } else {
      notify("Failed to update service booking", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Service & Technician Bookings</h1>
        <p className="text-xs text-zinc-400">
          Assign technician, set arrival ETA, or mark technician unavailable — sends instant background alerts to the customer.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center text-sm text-zinc-400">
          No service bookings submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const d = drafts[b.id] || {
              status: b.status,
              technicianName: "",
              technicianPhone: "",
              estimatedArrival: "",
              adminNotes: "",
            };
            return (
              <div key={b.id} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                  <div>
                    <span className="text-sm font-bold text-white">
                      {b.bookingNumber} — {b.serviceType}
                    </span>
                    <div className="text-zinc-400">
                      {b.customerName} · {b.customerPhone} · {b.customerEmail}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#FF9933]/20 px-3 py-1 font-semibold text-[#FFC15E]">
                    {b.visitMode} · {b.status}
                  </span>
                </div>

                <div className="space-y-1 text-zinc-300">
                  <div>
                    <strong>Device:</strong> {b.deviceModel} {b.preferredSlot ? `· Preferred: ${b.preferredSlot}` : ""}
                  </div>
                  {b.address && (
                    <div>
                      <strong>Address:</strong> {b.address}
                    </div>
                  )}
                  <div className="text-zinc-400">{b.issueDescription}</div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <select
                    value={d.status}
                    onChange={(e) =>
                      setDrafts((p) => ({ ...p, [b.id]: { ...d, status: e.target.value } }))
                    }
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-white"
                  >
                    {BOOKING_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    value={d.technicianName}
                    onChange={(e) =>
                      setDrafts((p) => ({ ...p, [b.id]: { ...d, technicianName: e.target.value } }))
                    }
                    placeholder="Technician Name"
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-white outline-none"
                  />
                  <input
                    value={d.technicianPhone}
                    onChange={(e) =>
                      setDrafts((p) => ({ ...p, [b.id]: { ...d, technicianPhone: e.target.value } }))
                    }
                    placeholder="Technician Phone"
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-white outline-none"
                  />
                  <input
                    value={d.estimatedArrival}
                    onChange={(e) =>
                      setDrafts((p) => ({ ...p, [b.id]: { ...d, estimatedArrival: e.target.value } }))
                    }
                    placeholder="Arrival Time (e.g. Today 3:30 PM)"
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-white outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <input
                    value={d.adminNotes}
                    onChange={(e) =>
                      setDrafts((p) => ({ ...p, [b.id]: { ...d, adminNotes: e.target.value } }))
                    }
                    placeholder="Availability note or instructions sent to customer"
                    className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSave(b.id)}
                    className="rounded-lg bg-[#FF9933] px-4 py-2 font-semibold text-black hover:bg-[#FFC15E]"
                  >
                    Update & Notify Customer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
