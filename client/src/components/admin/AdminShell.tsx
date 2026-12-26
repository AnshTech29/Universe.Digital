import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Package,
  RefreshCw,
  Settings,
  ShoppingBag,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useStore } from "@/context/StoreContext";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/service-bookings", label: "Service Bookings", icon: Wrench },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/sell-requests", label: "Sell Requests", icon: RefreshCw },
  { href: "/admin/broadcasts", label: "Broadcast Center", icon: Megaphone },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell() {
  const { user, authLoaded, logoutDevice } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (authLoaded && (!user || user.role !== "ADMIN")) {
      navigate("/admin/login", { replace: true });
    }
  }, [authLoaded, user, navigate]);

  if (!authLoaded || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0B0E] text-zinc-400 text-sm">
        Verifying administrator session...
      </div>
    );
  }

  const handleLogout = async () => {
    await logoutDevice();
    navigate("/admin/login");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF9933] font-bold text-white">
            U
          </div>
          <div>
            <div className="text-sm font-bold text-white">Universe.Digital</div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">Admin Console</div>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#FF9933] text-white"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-zinc-800 pt-4">
        <Link
          to="/"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-white"
        >
          <span>View Public Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-950/40"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-zinc-100 flex">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-zinc-800 bg-zinc-950">
        {SidebarContent}
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border border-zinc-800 p-2"
              aria-label="Open admin menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium text-zinc-400">
              Signed in as <strong className="text-white">{user.name}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell borderClass="border-zinc-800" />
            <Link to="/catalog" className="text-xs text-[#FFC15E] hover:underline">
              Live Storefront →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/75 lg:hidden">
          <div className="w-64 bg-zinc-950 border-r border-zinc-800 relative">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 text-zinc-400"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
