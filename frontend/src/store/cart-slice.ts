import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { addCartItem, getCart, removeCartItem, updateCartItem } from "@/lib/cart-api";
import { AddToCartPayload, CartActionType, CartResponse, CartStatus } from "@/types/cart";

// I keep a cheap baseline cart so the UI never renders against undefined fields.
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

export interface PendingAction {
  action: CartActionType;
  productId: number;
}

export interface CartState {
  cart: CartResponse;
  status: CartStatus;
  error: string | null;
  drawerOpen: boolean;
  lastUpdated: string | null;
  pending: PendingAction | null;
}

const initialState: CartState = {
  cart: DEFAULT_CART,
  status: "loading",
  error: null,
  drawerOpen: false,
  lastUpdated: null,
  pending: null,
};

export const fetchCart = createAsyncThunk("cart/fetch", async () => {
  const { data, meta } = await getCart();
  return { cart: data, generatedAt: meta.generatedAt };
});

export const addItemToCart = createAsyncThunk(
  "cart/addItem",
  async (payload: AddToCartPayload) => {
    const { data, meta } = await addCartItem(payload);
    return { cart: data, generatedAt: meta.generatedAt };
  },
);

export const updateCartQuantity = createAsyncThunk(
  "cart/updateQuantity",
  async ({ productId, quantity }: { productId: number; quantity: number }) => {
    const { data, meta } = await updateCartItem(productId, quantity);
    return { cart: data, generatedAt: meta.generatedAt, productId };
  },
);

export const removeCartItemById = createAsyncThunk(
  "cart/removeItem",
  async (productId: number) => {
    const { data, meta } = await removeCartItem(productId);
    return { cart: data, generatedAt: meta.generatedAt, productId };
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    openDrawer(state) {
      state.drawerOpen = true;
    },
    closeDrawer(state) {
      state.drawerOpen = false;
    },
    toggleDrawer(state) {
      state.drawerOpen = !state.drawerOpen;
    },
    clearCartError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // I centralize request states here so components stay lean and render-only.
    builder
      .addCase(fetchCart.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.cart = action.payload.cart;
        state.lastUpdated = action.payload.generatedAt ?? null;
        state.status = "idle";
        state.error = null;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message ?? "Failed to load cart";
      })
      .addCase(addItemToCart.pending, (state, action) => {
        state.pending = { action: "add", productId: action.meta.arg.productId };
        state.error = null;
      })
      .addCase(addItemToCart.fulfilled, (state, action) => {
        state.cart = action.payload.cart;
        state.lastUpdated = action.payload.generatedAt ?? null;
        state.pending = null;
        state.drawerOpen = true;
      })
      .addCase(addItemToCart.rejected, (state, action) => {
        state.pending = null;
        state.error = action.error.message ?? "Unable to add to cart";
      })
      .addCase(updateCartQuantity.pending, (state, action) => {
        state.pending = { action: "update", productId: action.meta.arg.productId };
        state.error = null;
      })
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        state.cart = action.payload.cart;
        state.lastUpdated = action.payload.generatedAt ?? null;
        state.pending = null;
      })
      .addCase(updateCartQuantity.rejected, (state, action) => {
        state.pending = null;
        state.error = action.error.message ?? "Unable to update quantity";
      })
      .addCase(removeCartItemById.pending, (state, action) => {
        state.pending = { action: "remove", productId: action.meta.arg };
        state.error = null;
      })
      .addCase(removeCartItemById.fulfilled, (state, action) => {
        state.cart = action.payload.cart;
        state.lastUpdated = action.payload.generatedAt ?? null;
        state.pending = null;
      })
      .addCase(removeCartItemById.rejected, (state, action) => {
        state.pending = null;
        state.error = action.error.message ?? "Unable to remove item";
      });
  },
});

export const { openDrawer, closeDrawer, toggleDrawer, clearCartError } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;
