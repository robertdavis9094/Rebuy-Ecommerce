import { CART_API_BASE_URL } from "@/lib/config";
import { AddToCartPayload, ApiEnvelope, CartResponse } from "@/types/cart";

async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<ApiEnvelope<T>> {
  const response = await fetch(`${CART_API_BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  // Bubble up the raw message from the backend so errors feel specific.
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Cart API request failed");
  }

  return (await response.json()) as ApiEnvelope<T>;
}

export function getCart() {
  return request<CartResponse>("/api/cart", { cache: "no-store" });
}

export function addCartItem(payload: AddToCartPayload) {
  return request<CartResponse>("/api/cart/add", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCartItem(productId: number, quantity: number) {
  return request<CartResponse>(`/api/cart/update/${productId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(productId: number) {
  return request<CartResponse>(`/api/cart/remove/${productId}`, {
    method: "DELETE",
  });
}
