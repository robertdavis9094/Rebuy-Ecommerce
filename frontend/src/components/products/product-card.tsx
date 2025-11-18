"use client";

import { useMemo } from "react";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FALLBACK_IMAGE } from "@/lib/assets";
import { formatCurrency } from "@/lib/currency";
import { Product } from "@/types/product";
import { addItemToCart, createProductPendingSelector, useAppDispatch, useAppSelector } from "@/store";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  // Memoize the selector so each card only listens to its own pending state.
  const pendingSelector = useMemo(() => createProductPendingSelector(product.id), [product.id]);
  const pendingAction = useAppSelector(pendingSelector);
  const isPending = pendingAction === "add";
  const isOutOfStock = product.stock <= 0;
  // Prefer the provided thumbnail, but never ship a broken image.
  const thumb = product.thumbnail?.trim() ? product.thumbnail : FALLBACK_IMAGE;

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/products/${product.id}`} className="relative block overflow-hidden rounded-2xl bg-zinc-50">
        <Image
          src={thumb}
          alt={product.title}
          width={400}
          height={400}
          className="h-60 w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <Badge
          tone="accent"
          className="absolute left-3 top-3 text-[10px] uppercase tracking-tight"
        >
          Quick look
        </Badge>
      </Link>
      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-xs uppercase tracking-widest text-zinc-500">{product.category}</p>
        <Link href={`/products/${product.id}`} className="mt-2 text-base font-semibold leading-tight">
          {product.title}
        </Link>
        <p className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
          <span className="inline-flex items-center gap-1 text-amber-500">
            <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden>
              <path
                fill="currentColor"
                d="M12 17.3 5.82 21l1.64-7.03L2 8.77l7.19-.62L12 1.5l2.81 6.65 7.19.62-5.46 5.2L18.18 21z"
              />
            </svg>
            {product.rating.toFixed(1)}
          </span>
          <span>{product.stock} in stock</span>
        </p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <div>
            <p className="text-lg font-bold">{formatCurrency(product.price)}</p>
            <p className="text-xs text-zinc-500">Save {product.discountPercentage}%</p>
          </div>
          <Button
            size="sm"
            onClick={() =>
              dispatch(
                addItemToCart({
                  productId: product.id,
                  title: product.title,
                  price: product.price,
                  thumbnail: thumb,
                  quantity: 1,
                }),
              )
            }
            // Guard both ongoing requests and products marked out of stock.
            disabled={isPending || isOutOfStock}
          >
            {isOutOfStock ? "Sold out" : isPending ? "Adding..." : "Add to cart"}
          </Button>
        </div>
      </div>
    </article>
  );
}
