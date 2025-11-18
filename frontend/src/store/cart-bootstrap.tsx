"use client";

import { useEffect } from "react";

import { fetchCart } from "./cart-slice";
import { useAppDispatch } from "./hooks";

export function CartBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // I kick off the first cart fetch as soon as the provider mounts.
    dispatch(fetchCart());
  }, [dispatch]);

  return null;
}
