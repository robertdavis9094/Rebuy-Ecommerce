"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FALLBACK_IMAGE } from "@/lib/assets";
import { formatCurrency } from "@/lib/currency";
import {
  closeDrawer,
  removeCartItemById,
  selectCart,
  selectCartDrawerOpen,
  selectCartError,
  selectCartLastUpdated,
  selectCartPending,
  selectCartStatus,
  updateCartQuantity,
  useAppDispatch,
  useAppSelector,
} from "@/store";

export function CartDrawer() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector(selectCart);
  const status = useAppSelector(selectCartStatus);
  const drawerOpen = useAppSelector(selectCartDrawerOpen);
  const error = useAppSelector(selectCartError);
  const pending = useAppSelector(selectCartPending);
  const lastUpdated = useAppSelector(selectCartLastUpdated);
  const pathname = usePathname();

  const isLoading = status === "loading";
  const hasItems = cart.items.length > 0;

  const previousPathname = useRef(pathname);
  const maybeCloseDrawer = useCallback(() => dispatch(closeDrawer()), [dispatch]);

  useEffect(() => {
    if (!drawerOpen) return;

    // Keep Escape as a quick exit when focus is inside the drawer.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        maybeCloseDrawer();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, maybeCloseDrawer]);

  useEffect(() => {
    if (!drawerOpen) {
      previousPathname.current = pathname;
      return;
    }

    // Close the drawer if navigation sneaks in while it's open.
    if (pathname !== previousPathname.current) {
      maybeCloseDrawer();
    }

    previousPathname.current = pathname;
  }, [drawerOpen, pathname, maybeCloseDrawer]);

  // Prefer the product thumbnail but don't leave a broken image behind.
  const thumbnailFor = useMemo(
    () => (src?: string | null) => src && src.trim().length > 0 ? src : FALLBACK_IMAGE,
    [],
  );

  return (
    <>
      <div
        className={clsx(
          "fixed inset-0 z-40 bg-black/50 transition-opacity",
          drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden
        onClick={maybeCloseDrawer}
      />
      <aside
        className={clsx(
          "fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform",
          drawerOpen ? "translate-x-0" : "translate-x-full",
        )}
        aria-label="Cart drawer"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <p className="text-lg font-semibold">Active Cart</p>
            {lastUpdated && (
              <p className="text-xs text-zinc-500">Synced {new Date(lastUpdated).toLocaleTimeString()}</p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={maybeCloseDrawer} aria-label="Close cart">
            Close
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading && (
            <div className="space-y-4">
              {[0, 1, 2].map((key) => (
                <div key={key} className="flex gap-4">
                  <Skeleton className="h-20 w-20" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && !hasItems && (
            <div className="rounded-xl border border-dashed border-zinc-300 px-4 py-10 text-center">
              <p className="text-sm text-zinc-500">No items yet. Discover favorites in the catalog.</p>
            </div>
          )}

          {!isLoading && hasItems && (
            <ul className="space-y-5">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex gap-4">
                  <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-zinc-200">
                    <Image
                      src={thumbnailFor(item.thumbnail)}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="text-xs text-zinc-500">{formatCurrency(item.price, cart.currency)}</p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-auto px-2 text-xs text-zinc-500 hover:text-rose-500"
                        onClick={() => dispatch(removeCartItemById(item.productId))}
                        disabled={pending?.productId === item.productId}
                      >
                        Remove
                      </Button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-zinc-200">
                        <button
                          type="button"
                          className="px-3 py-1 text-sm"
                          onClick={() =>
                            item.quantity <= 1
                              ? dispatch(removeCartItemById(item.productId))
                              : dispatch(
                                  updateCartQuantity({
                                    productId: item.productId,
                                    quantity: item.quantity - 1,
                                  }),
                                )
                          }
                          disabled={pending?.productId === item.productId}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="px-4 text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          className="px-3 py-1 text-sm"
                          onClick={() =>
                            dispatch(
                              updateCartQuantity({
                                productId: item.productId,
                                quantity: item.quantity + 1,
                              }),
                            )
                          }
                          disabled={pending?.productId === item.productId}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatCurrency(item.lineTotal, cart.currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-zinc-200 px-6 py-4">
          {error && <p className="text-sm text-rose-500">{error}</p>}

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-zinc-500">
              <dt>Subtotal</dt>
              <dd>{formatCurrency(cart.pricing.subtotal, cart.currency)}</dd>
            </div>
            <div className="flex justify-between text-zinc-500">
              <dt>Discounts</dt>
              <dd>-{formatCurrency(cart.pricing.discounts, cart.currency)}</dd>
            </div>
            <div className="flex justify-between text-zinc-500">
              <dt>Shipping</dt>
              <dd>{formatCurrency(cart.pricing.shipping, cart.currency)}</dd>
            </div>
            <div className="flex justify-between text-zinc-500">
              <dt>Taxes</dt>
              <dd>{formatCurrency(cart.pricing.taxes, cart.currency)}</dd>
            </div>
            <div className="flex justify-between border-t border-dashed border-zinc-200 pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatCurrency(cart.pricing.total, cart.currency)}</dd>
            </div>
          </dl>
          <Button asChild className="mt-4 w-full" disabled={cart.items.length === 0}>
            <Link href="/checkout" onClick={maybeCloseDrawer}>
              Continue to checkout
            </Link>
          </Button>
        </div>
      </aside>
    </>
  );
}
