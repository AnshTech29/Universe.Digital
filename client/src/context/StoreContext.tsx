import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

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

interface StoreContextValue {
  user: AuthUser | null;
  authLoaded: boolean;
  cartItems: CartItemType[];
  cartCount: number;
  cartSubtotal: number;
  loadingCart: boolean;
  refreshAuth: () => Promise<void>;
  refreshCart: () => Promise<void>;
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
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const notify = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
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

  useEffect(() => {
    refreshAuth();
    refreshCart();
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
        refreshAuth,
        refreshCart,
        addToCart,
        updateCartQty,
        notify,
      }}
    >
      {children}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md transition-all ${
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
