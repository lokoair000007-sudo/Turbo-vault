"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getDiscountedPriceInr } from "@/lib/pricing";
import type { CartItem, Product, Profile } from "@/types/database";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "error" | "info";
}

interface StoreContextValue {
  userId: string | null;
  profile: Profile | null;
  authLoading: boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalInr: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  clearCart: () => void;
  wishlistIds: string[];
  wishlistProducts: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, variant?: ToastMessage["variant"]) => void;
  dismissToast: (id: string) => void;
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "turbovault_cart_v1";
const WISHLIST_STORAGE_KEY = "turbovault_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(() => isSupabaseConfigured());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastMessage["variant"] = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Hydrate localStorage cart & wishlist on mount
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) {
          const parsed = JSON.parse(savedCart) as CartItem[];
          if (Array.isArray(parsed)) setCart(parsed);
        }
        const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (savedWishlist) {
          const parsedW = JSON.parse(savedWishlist) as Product[];
          if (Array.isArray(parsedW)) setWishlistProducts(parsedW);
        }
      } catch {
        // Ignore malformed storage
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistProducts));
    } catch {
      // ignore
    }
  }, [wishlistProducts, hydrated]);

  const loadProfileAndSync = useCallback(async (uid: string | null) => {
    if (!uid || !isSupabaseConfigured()) {
      setProfile(null);
      setAuthLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .single();

      if (prof) {
        setProfile(prof as Profile);
      }
    } catch {
      // fallback silently
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setUserId(null);
      setProfile(null);
      setAuthLoading(false);
      return;
    }
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);
    await loadProfileAndSync(user?.id ?? null);
  }, [loadProfileAndSync]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createClient();
    void Promise.resolve().then(() => refreshAuth());

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      loadProfileAndSync(uid);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadProfileAndSync, refreshAuth]);

  // Sync cart items to server DB when logged in (best-effort)
  const syncCartToServer = useCallback(
    async (nextCart: CartItem[]) => {
      if (!userId || !isSupabaseConfigured()) return;
      try {
        await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: nextCart.map((c) => ({
              productId: c.product.id,
              quantity: c.quantity,
            })),
          }),
        });
      } catch {
        // Non-blocking sync
      }
    },
    [userId]
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (product.stock_qty <= 0) {
        showToast("Out of Stock", `${product.name} is currently sold out.`, "error");
        return;
      }

      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        let next: CartItem[];
        if (existing) {
          const targetQty = Math.min(product.stock_qty, existing.quantity + quantity);
          if (targetQty === existing.quantity) {
            showToast("Max Stock Reached", `Only ${product.stock_qty} available.`, "info");
            return prev;
          }
          next = prev.map((item) =>
            item.product.id === product.id ? { ...item, product, quantity: targetQty } : item
          );
        } else {
          const targetQty = Math.min(product.stock_qty, Math.max(1, quantity));
          next = [...prev, { product, quantity: targetQty }];
        }
        syncCartToServer(next);
        return next;
      });

      showToast("Added to Cart", `${product.name} added to your garage.`, "success");
    },
    [showToast, syncCartToServer]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) => {
        const next = prev.filter((item) => item.product.id !== productId);
        syncCartToServer(next);
        return next;
      });
    },
    [syncCartToServer]
  );

  const updateCartQty = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId);
        return;
      }
      setCart((prev) => {
        const next = prev.map((item) => {
          if (item.product.id !== productId) return item;
          const clamped = Math.min(item.product.stock_qty || 1, Math.max(1, quantity));
          return { ...item, quantity: clamped };
        });
        syncCartToServer(next);
        return next;
      });
    },
    [removeFromCart, syncCartToServer]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    syncCartToServer([]);
  }, [syncCartToServer]);

  const wishlistIds = useMemo(
    () => wishlistProducts.map((p) => p.id),
    [wishlistProducts]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlistProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          showToast("Removed from Wishlist", product.name, "info");
          return prev.filter((p) => p.id !== product.id);
        }
        showToast("Saved to Wishlist", product.name, "success");
        return [product, ...prev];
      });
    },
    [showToast]
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setUserId(null);
    setProfile(null);
    showToast("Signed Out", "See you on the track soon.", "info");
  }, [showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalInr = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum +
          getDiscountedPriceInr(item.product.price_inr, item.product.discount_percent) *
            item.quantity,
        0
      ),
    [cart]
  );

  const value: StoreContextValue = {
    userId,
    profile,
    authLoading,
    cart,
    cartCount,
    cartSubtotalInr,
    cartOpen,
    setCartOpen,
    addToCart,
    removeFromCart,
    updateCartQty,
    clearCart,
    wishlistIds,
    wishlistProducts,
    toggleWishlist,
    isInWishlist,
    quickViewProduct,
    setQuickViewProduct,
    toasts,
    showToast,
    dismissToast,
    signOut,
    refreshAuth,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
