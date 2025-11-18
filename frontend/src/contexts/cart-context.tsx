"use client";

import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  addCartItem,
  getCart,
  removeCartItem,
  updateCartItem,
} from "@/lib/cart-api";
import { AddToCartPayload, CartResponse } from "@/types/cart";

type CartStatus = "idle" | "loading" | "error";
type CartAction = "add" | "update" | "remove";

type PendingAction = {
  action: CartAction;
  productId: number;
} | null;

interface CartContextValue {
  cart: CartResponse;
  status: CartStatus;
  error: string | null;
  drawerOpen: boolean;
  lastUpdated: string | null;
  pending: PendingAction;
  addItem: (payload: AddToCartPayload) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  refresh: () => Promise<void>;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

const DEFAULT_CART: CartResponse = {
  currency: "USD",
  items: [],
  pricing: {
    subtotal: 0,
    discounts: 0,
    shipping: 0,
    taxes: 0,
    total: 0,
  },
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: PropsWithChildren) {
  const [cart, setCart] = useState<CartResponse>(DEFAULT_CART);
  const [status, setStatus] = useState<CartStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pending, setPending] = useState<PendingAction>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const assignCart = useCallback((data: CartResponse, generatedAt?: string) => {
    setCart(data);
    setLastUpdated(generatedAt ?? null);
    setStatus("idle");
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    // Pull the latest snapshot on mount so the UI never renders stale guesses.
    try {
      setStatus("loading");
      const { data, meta } = await getCart();
      assignCart(data, meta.generatedAt);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed loading cart");
    }
  }, [assignCart]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const mutate = useCallback(
    async (
      action: CartAction,
      productId: number,
      handler: () => Promise<{ data: CartResponse; meta: { generatedAt: string } }>,
    ) => {
      // Flag what is changing so buttons can gray out in a friendly way.
      setPending({ action, productId });

      try {
        const { data, meta } = await handler();
        assignCart(data, meta.generatedAt);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Cart request failed");
      } finally {
        setPending(null);
      }
    },
    [assignCart],
  );

  const addItem = useCallback(
    async (payload: AddToCartPayload) => {
      await mutate("add", payload.productId, () => addCartItem(payload));
      // Opening the drawer after add feels closer to a real shop flow.
      setDrawerOpen(true);
    },
    [mutate],
  );

  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      await mutate("update", productId, () => updateCartItem(productId, quantity));
    },
    [mutate],
  );

  const removeItem = useCallback(
    async (productId: number) => {
      await mutate("remove", productId, () => removeCartItem(productId));
    },
    [mutate],
  );

  const value = useMemo(
    () => ({
      cart,
      status,
      error,
      drawerOpen,
      lastUpdated,
      pending,
      addItem,
      updateQuantity,
      removeItem,
      refresh,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      toggleDrawer: () => setDrawerOpen((open) => !open),
    }),
    [
      cart,
      status,
      error,
      drawerOpen,
      lastUpdated,
      pending,
      addItem,
      updateQuantity,
      removeItem,
      refresh,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
