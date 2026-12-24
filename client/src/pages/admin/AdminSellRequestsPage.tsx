import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { apiFetch, assetUrl } from "@/lib/api";
import { formatINR } from "@/lib/utils";

interface SellRequestRow {
  id: string;
  requestNumber: string;
  fullName: string;
  phone: string;
  email: string;
  deviceType: string;
  brand: string;
  model: string;
  processor: string;
  ram: string;
  storage: string;
  age: string;
  condition: string;
  expectedPrice: number;
  offeredPrice: number | null;
  description: string;
  status: string;
  adminNotes: string | null;
  acquiredProductId: string | null;
  images: Array<{ id: string; imageUrl: string }>;
}

export function AdminSellRequestsPage() {
  const { notify } = useStore();
  const [requests, setRequests] = useState<SellRequestRow[]>([]);

  const load = async () => {
    const res = await apiFetch("/api/admin/sell-requests", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setRequests(data.sellRequests ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateRequest = async (id: string, body: Record<string, unknown>) => {
    const res = await apiFetch(`/api/admin/sell-requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      notify("Sell request updated");
      load();
    } else {
      notify("Update failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sell Your Device Requests</h1>
        <p className="text-xs text-zinc-400">Review customer devices, send offers, or acquire into inventory</p>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center text-sm text-zinc-400">
          No sell requests submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
              <div className="flex flex-wrap justify-between gap-2 border-b border-zinc-800 pb-3">
                <div>
                  <span className="font-bold text-white">
                    {r.requestNumber} — {r.brand} {r.model}
                  </span>
                  <div className="text-xs text-zinc-400">
                    {r.fullName} · {r.phone} · {r.email}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="text-zinc-400">Expected: {formatINR(r.expectedPrice)}</div>
                  <div className="font-semibold text-[#FFC15E]">{r.status}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-zinc-300 sm:grid-cols-5">
                <div>CPU: {r.processor}</div>
                <div>RAM: {r.ram}</div>
                <div>Storage: {r.storage}</div>
                <div>Age: {r.age}</div>
                <div>Condition: {r.condition}</div>
              </div>

              <p className="text-xs text-zinc-400">{r.description}</p>

              {r.images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {r.images.map((img) => (
                    <a key={img.id} href={assetUrl(img.imageUrl)} target="_blank" rel="noreferrer">
                      <img src={assetUrl(img.imageUrl)} alt="Device" className="h-20 w-24 rounded-xl object-cover border border-zinc-800" />
                    </a>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                <select
                  value={r.status}
                  onChange={(e) => updateRequest(r.id, { status: e.target.value })}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-white"
                >
                  {["PENDING", "UNDER_REVIEW", "OFFER_SENT", "ACCEPTED", "REJECTED", "ACQUIRED"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                {!r.acquiredProductId && (
                  <button
                    type="button"
                    onClick={() => updateRequest(r.id, { convertToInventory: true })}
                    className="rounded-lg bg-[#FF9933] px-3.5 py-1.5 font-semibold text-white hover:bg-[#E67E00]"
                  >
                    Acquire & Add to Inventory
                  </button>
                )}
                {r.acquiredProductId && (
                  <span className="text-emerald-400 font-semibold">Added to Inventory</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
