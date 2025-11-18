import { createSelector } from "@reduxjs/toolkit";

import { RootState } from "./store";

const selectCartState = (state: RootState) => state.cart;

export const selectCart = createSelector(selectCartState, (state) => state.cart);
export const selectCartItems = createSelector(selectCart, (cart) => cart.items);
export const selectCartPricing = createSelector(selectCart, (cart) => cart.pricing);
export const selectCartStatus = createSelector(selectCartState, (state) => state.status);
export const selectCartError = createSelector(selectCartState, (state) => state.error);
export const selectCartDrawerOpen = createSelector(selectCartState, (state) => state.drawerOpen);
export const selectCartPending = createSelector(selectCartState, (state) => state.pending);
export const selectCartLastUpdated = createSelector(selectCartState, (state) => state.lastUpdated);

export const selectCartItemCount = createSelector(selectCartItems, (items) =>
  items.reduce((count, item) => count + item.quantity, 0),
);

export const selectCartTotals = createSelector(selectCart, (cart) => cart.pricing);

export const createProductPendingSelector = (productId: number) =>
  createSelector(selectCartPending, (pending) => pending?.productId === productId ? pending.action : null);
