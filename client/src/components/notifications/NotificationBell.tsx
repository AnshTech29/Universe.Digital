import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BellRing, CheckCheck, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function NotificationBell({
  borderClass = "border-[#292929]",
}: {
  borderClass?: string;
}) {
  const {
    user,
    notifications,
    unreadCount,
    pushPermission,
    enableBackgroundPush,
    markNotificationRead,
  } = useStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className={`relative flex h-9 w-9 items-center justify-center rounded-xl border ${borderClass} hover:opacity-85`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF9933] px-1 text-[10px] font-extrabold text-black">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-50 w-80 sm:w-96 rounded-2xl border border-[#292929] bg-[#121212] text-white shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#292929] px-4 py-3">
            <div>
              <h3 className="text-sm font-bold">Live Updates & Alerts</h3>
              <p className="text-[11px] text-zinc-400">
                {pushPermission === "granted"
                  ? "Background alerts active on this device"
                  : "Enable background alerts for closed tabs"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void markNotificationRead()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#292929] px-2 py-1 text-[10px] text-[#FFC15E] hover:border-[#FF9933]"
                >
                  <CheckCheck className="h-3 w-3" /> Read all
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {pushPermission !== "granted" && pushPermission !== "unsupported" && (
            <div className="border-b border-[#292929] bg-[#FF9933]/10 px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#FFC15E]">
                Get order, delivery & service alerts even when tabs are closed
              </span>
              <button
                type="button"
                onClick={() => void enableBackgroundPush()}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#FF9933] px-2.5 py-1.5 text-[11px] font-bold text-black hover:bg-[#FFC15E]"
              >
                <BellRing className="h-3 w-3" /> Enable
              </button>
            </div>
          )}

          <div className="max-h-80 overflow-y-auto divide-y divide-[#292929]">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-xs text-zinc-500">
                No notifications yet. Order, delivery, and service updates appear here in real time.
              </p>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (!n.isRead) void markNotificationRead(n.id);
                    setOpen(false);
                    if (n.linkUrl) navigate(n.linkUrl);
                  }}
                  className={`w-full text-left px-4 py-3 transition-colors hover:bg-white/5 ${
                    n.isRead ? "opacity-75" : "bg-[#FF9933]/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-white">{n.title}</span>
                    {!n.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FF9933]" />}
                  </div>
                  <p className="mt-1 text-xs text-zinc-300 leading-relaxed">{n.message}</p>
                  <span className="mt-1 block text-[10px] text-zinc-500">
                    {new Date(n.createdAt).toLocaleString("en-IN")}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
