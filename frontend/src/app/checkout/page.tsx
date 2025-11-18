"use client";

import Link from "next/link";

import { formatCurrency } from "@/lib/currency";
import { selectCart, useAppSelector } from "@/store";

export default function CheckoutPage() {
  const cart = useAppSelector(selectCart);

  return (
    <div className="space-y-6 rounded-3xl border border-zinc-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-zinc-500">Checkout</p>
          <h1 className="text-3xl font-semibold">Order preview</h1>
        </div>
        <Link href="/products" className="text-sm font-semibold text-black">
          Continue shopping
        </Link>
      </div>

      {cart.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center text-sm text-zinc-600">
          Cart is empty. Add products to proceed.
        </div>
      ) : (
        <>
          <ul className="divide-y divide-zinc-100">
            {cart.items.map((item) => (
              <li key={item.productId} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-zinc-900">{item.title}</p>
                  <p className="text-xs text-zinc-500">Qty {item.quantity}</p>
                </div>
                <span className="font-semibold">{formatCurrency(item.lineTotal, cart.currency)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-700">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatCurrency(cart.pricing.subtotal, cart.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Discounts</dt>
              <dd>-{formatCurrency(cart.pricing.discounts, cart.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{formatCurrency(cart.pricing.shipping, cart.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Taxes</dt>
              <dd>{formatCurrency(cart.pricing.taxes, cart.currency)}</dd>
            </div>
            <div className="flex justify-between border-t border-dashed border-zinc-200 pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatCurrency(cart.pricing.total, cart.currency)}</dd>
            </div>
          </dl>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
            This is a mock checkout. In production this button would hand off to payments and capture shipping details.
          </div>
        </>
      )}
    </div>
  );
}
