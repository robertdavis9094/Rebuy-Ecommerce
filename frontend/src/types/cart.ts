export interface CartPricing {
  subtotal: number;
  discounts: number;
  shipping: number;
  taxes: number;
  total: number;
}

export type CartActionType = "add" | "update" | "remove";
export type CartStatus = "idle" | "loading" | "error";

export interface CartItem {
  productId: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
  variant?: string;
  lineTotal: number;
}

export interface CartResponse {
  currency: string;
  items: CartItem[];
  pricing: CartPricing;
}

export interface ApiEnvelope<T> {
  data: T;
  meta: {
    generatedAt: string;
  };
}

export interface AddToCartPayload {
  productId: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity?: number;
  variant?: string;
}
