import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, apiUrl } from "@/lib/api";
import {
  isPushSupported,
  requestAndSubscribePush,
  subscribeDeviceToPush,
  unsubscribeDeviceFromPush,
} from "@/lib/pushNotifications";

export interface CartProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  discountPrice: number | null;
  stockQuantity: number;
  stockStatus: string;
  brand: { name: string };
  category: { name: string; slug: string };
  images: Array<{ imageUrl: string }>;
}

export interface CartItemType {
  id: string;
  productId: string;
  quantity: number;
  product: CartProduct;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "ADMIN" | "CUSTOMER";
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoaded: boolean;
  cartItems: CartItemType[];
  cartCount: number;
  cartSubtotal: number;
  loadingCart: boolean;
  notifications: AppNotification[];
  unreadCount: number;
  pushPermission: NotificationPermission | "unsupported";
  refreshAuth: () => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  enableBackgroundPush: () => Promise<void>;
  markNotificationRead: (id?: string) => Promise<void>;
  logoutDevice: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  updateCartQty: (itemId: string, quantity: number) => Promise<void>;
  notify: (message: string, type?: "success" | "error") => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">(
    isPushSupported() ? Notification.permission : "unsupported"
  );
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const notify = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await apiFetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoaded(true);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await apiFetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data.items ?? []);
      }
    } catch {
      setCartItems([]);
    } finally {
      setLoadingCart(false);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await apiFetch("/api/notifications", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications ?? []);
        setUnreadCount(data.unreadCount ?? 0);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    refreshCart();

    // Keep backend connection warm every 60s while client is open
    const healthTimer = setInterval(() => {
      void apiFetch("/api/health", { cache: "no-store" }).catch(() => {});
    }, 60_000);

    return () => clearInterval(healthTimer);
  }, [refreshAuth, refreshCart]);

  // Persistent device notification sync + live SSE stream whenever logged in
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    refreshNotifications();

    if (isPushSupported()) {
      setPushPermission(Notification.permission);
      if (Notification.permission === "granted") {
        void subscribeDeviceToPush();
      }
    }

    const es = new EventSource(apiUrl("/api/notifications/stream"), { withCredentials: true });
    es.addEventListener("notification", (event) => {
      try {
        const item = JSON.parse((event as MessageEvent).data) as AppNotification;
        setNotifications((prev) => [item, ...prev.filter((n) => n.id !== item.id)].slice(0, 30));
        setUnreadCount((c) => c + 1);
        notify(`${item.title}: ${item.message}`, "success");

        // Also show native desktop notification if permission granted and tab is hidden
        if (isPushSupported() && Notification.permission === "granted" && document.hidden) {
          navigator.serviceWorker.getRegistration("/sw.js").then((reg) => {
            reg?.showNotification(item.title, {
              body: item.message,
              icon: "/favicon.svg",
              badge: "/favicon.svg",
              data: { url: item.linkUrl || "/" },
            });
          });
        }
      } catch {
        // ignore parse errors
      }
    });

    return () => {
      es.close();
    };
  }, [user, refreshNotifications, notify]);

  const enableBackgroundPush = useCallback(async () => {
    const result = await requestAndSubscribePush();
    if (result === "granted") {
      setPushPermission("granted");
      notify("Background device alerts enabled! You will receive updates even when tabs are closed.");
    } else if (result === "denied") {
      setPushPermission("denied");
      notify("Notification permission blocked in browser settings.", "error");
    } else {
      notify("Push notifications are not supported in this browser.", "error");
    }
  }, [notify]);

  const markNotificationRead = useCallback(async (id?: string) => {
    const res = await apiFetch("/api/notifications/read", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : { all: true }),
    });
    if (res.ok) {
      if (id) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } else {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    }
  }, []);

  const logoutDevice = useCallback(async () => {
    const endpoint = await unsubscribeDeviceFromPush();
    await apiFetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint }),
    });
    await refreshAuth();
    await refreshCart();
  }, [refreshAuth, refreshCart]);

  const addToCart = useCallback(
    async (productId: string, quantity = 1): Promise<boolean> => {
      try {
        const res = await apiFetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error || "Could not add item to cart", "error");
          return false;
        }
        setCartItems(data.items ?? []);
        notify("Added to your cart", "success");
        return true;
      } catch {
        notify("Network error adding to cart", "error");
        return false;
      }
    },
    [notify]
  );

  const updateCartQty = useCallback(
    async (itemId: string, quantity: number) => {
      const res = await apiFetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not update quantity", "error");
        return;
      }
      setCartItems(data.items ?? []);
    },
    [notify]
  );

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, i) => sum + (i.product.discountPrice ?? i.product.price) * i.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoaded,
        cartItems,
        cartCount,
        cartSubtotal,
        loadingCart,
        notifications,
        unreadCount,
        pushPermission,
        refreshAuth,
        refreshCart,
        refreshNotifications,
        enableBackgroundPush,
        markNotificationRead,
        logoutDevice,
        addToCart,
        updateCartQty,
        notify,
      }}
    >
      {children}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md transition-all ${
            toast.type === "error"
              ? "border-red-500/40 bg-red-950/90 text-red-100"
              : "border-[#FF9933]/40 bg-[#141414]/95 text-white"
          }`}
        >
          {toast.message}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
