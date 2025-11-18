"use client";

import { PropsWithChildren } from "react";

import { Provider } from "react-redux";

import { CartBootstrap } from "@/store/cart-bootstrap";
import { store } from "@/store/store";

export function Providers({ children }: PropsWithChildren) {
  return (
    <Provider store={store}>
      <CartBootstrap />
      {children}
    </Provider>
  );
}
