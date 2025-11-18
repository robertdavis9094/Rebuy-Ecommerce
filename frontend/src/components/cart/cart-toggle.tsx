"use client";

import { Button } from "@/components/ui/button";
import {
  openDrawer,
  selectCartItemCount,
  selectCartPending,
  useAppDispatch,
  useAppSelector,
} from "@/store";

export function CartToggle() {
  const dispatch = useAppDispatch();
  const itemCount = useAppSelector(selectCartItemCount);
  const pending = useAppSelector(selectCartPending);

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => dispatch(openDrawer())}
      aria-label="Open cart drawer"
      className="gap-2"
    >
      <span className="relative flex items-center">
        <svg
          viewBox="0 0 24 24"
          width={18}
          height={18}
          aria-hidden
          className="mr-1"
        >
          <path
            fill="currentColor"
            d="M7 5h-2l-1 2h2l3.6 7.59-1.35 2.45a1 1 0 0 0 .9 1.49h9v-2h-7.42l.93-1.71h5.99a1 1 0 0 0 .92-.62l3-7A1 1 0 0 0 20 5H7z"
          />
        </svg>
        <span className="text-sm font-semibold">Cart</span>
      </span>
      <span className="inline-flex min-w-[1.5rem] items-center justify-center rounded-full bg-black px-2 text-xs text-white">
        {itemCount}
      </span>
      {pending && <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />}
    </Button>
  );
}
