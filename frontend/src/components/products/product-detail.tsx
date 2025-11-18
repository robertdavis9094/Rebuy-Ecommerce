"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import clsx from "clsx";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FALLBACK_IMAGE } from "@/lib/assets";
import { formatCurrency } from "@/lib/currency";
import { Product, ProductReview } from "@/types/product";
import { addItemToCart, createProductPendingSelector, useAppDispatch, useAppSelector } from "@/store";

interface ProductDetailProps {
  product?: Product | null;
}

export function ProductDetail({ product }: ProductDetailProps) {
  // I keep a local fallback so hooks never have to juggle null data.
  const fallbackProduct: Product = {
    id: -1,
    title: "Product unavailable",
    description: "I could not load details, so I am showing a soft fallback instead.",
    price: 0,
    discountPercentage: 0,
    rating: 0,
    stock: 0,
    brand: "",
    category: "",
    thumbnail: FALLBACK_IMAGE,
    images: [FALLBACK_IMAGE],
  };

  const safeProduct = product ?? fallbackProduct;
  const gallery = useMemo(() => {
    const unique = Array.from(new Set([safeProduct.thumbnail, ...safeProduct.images])).filter(Boolean);
    const trimmed = unique.map((src) => (src && src.trim().length > 0 ? src : FALLBACK_IMAGE));
    return trimmed.length ? trimmed.slice(0, 5) : [FALLBACK_IMAGE];
  }, [safeProduct]);
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [quantity, setQuantity] = useState(1);
  const dispatch = useAppDispatch();
  const pendingSelector = useMemo(() => createProductPendingSelector(safeProduct.id), [safeProduct.id]);
  const pendingAction = useAppSelector(pendingSelector);
  const isPending = pendingAction === "add";
  const isOutOfStock = safeProduct.stock <= 0;
  const reviews = safeProduct.reviews ?? [];
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : safeProduct.rating;
  const isMissing = !product;

  const increment = () => setQuantity((qty) => Math.min(qty + 1, safeProduct.stock));
  const decrement = () => setQuantity((qty) => Math.max(1, qty - 1));

  if (isMissing) {
    return (
      <div className="rounded-3xl border border-dashed border-rose-200 bg-white p-8 text-center text-sm text-zinc-700">
        <p className="text-lg font-semibold text-rose-600">Product data is missing.</p>
        <p className="mt-2">I fall back to a gentle placeholder instead of breaking the page.</p>
      </div>
    );
  }

  return (
    <section className="grid gap-10 md:grid-cols-2">
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-zinc-200 bg-white">
          <Image
            src={activeImage}
            alt={safeProduct.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            loading="lazy"
            onError={() => setActiveImage(FALLBACK_IMAGE)}
          />
          <Badge tone="accent" className="absolute left-4 top-4">
            {safeProduct.category}
          </Badge>
        </div>
        <div className="mt-4 flex gap-3 overflow-x-auto">
          {gallery.map((image, index) => (
            <button
              type="button"
              key={`${image}-${index}`}
              className={clsx(
                "relative h-20 w-20 overflow-hidden rounded-2xl border",
                activeImage === image ? "border-black" : "border-transparent",
              )}
              onClick={() => setActiveImage(image)}
            >
              <Image
                src={image}
                alt="Preview"
                fill
                sizes="80px"
                className="object-cover"
                loading="lazy"
                onError={(event) => {
                  const target = event.currentTarget;
                  target.src = FALLBACK_IMAGE;
                  setActiveImage(FALLBACK_IMAGE);
                }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500">{safeProduct.brand}</p>
          <h1 className="mt-1 text-3xl font-semibold leading-tight">{safeProduct.title}</h1>
          <p className="mt-4 text-sm text-zinc-600">{safeProduct.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-700">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-700">
              <StarIcon /> {averageRating.toFixed(1)}
              {reviews.length > 0 && <span className="text-xs text-amber-600">({reviews.length} reviews)</span>}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              {safeProduct.stock} in stock
            </span>
          </div>
        </div>
        <div className="flex items-end gap-4">
          <p className="text-4xl font-bold">{formatCurrency(safeProduct.price)}</p>
          <div>
            <p className="text-sm text-zinc-500">Save {safeProduct.discountPercentage}% today</p>
            <p className="text-xs text-emerald-600">{safeProduct.stock} units available</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 rounded-3xl bg-white p-4 shadow-inner">
          <div className="flex items-center rounded-full border border-zinc-200">
            <button type="button" className="px-4 py-2 text-xl" onClick={decrement}>
              −
            </button>
            <span className="min-w-[3rem] text-center text-lg font-semibold">{quantity}</span>
            <button type="button" className="px-4 py-2 text-xl" onClick={increment}>
              +
            </button>
          </div>
          <Button
            size="lg"
            className="flex-1"
            disabled={isPending || isOutOfStock}
            onClick={() =>
              dispatch(
                addItemToCart({
                  productId: safeProduct.id,
                  title: safeProduct.title,
                  price: safeProduct.price,
                  thumbnail: activeImage || FALLBACK_IMAGE,
                  quantity,
                  variant: safeProduct.category,
                }),
              )
            }
          >
            {isOutOfStock ? "Sold out" : isPending ? "Adding" : "Add to cart"}
          </Button>
        </div>
        <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
          <p>
            <span className="font-semibold text-zinc-900">Delivery promise:</span> Carbon-neutral shipping in 3-5
            business days.
          </p>
          <p>
            <span className="font-semibold text-zinc-900">Returns?</span> 30-day free returns and exchanges, no
            questions asked.
          </p>
          <p>
            <span className="font-semibold text-zinc-900">Warranty:</span> 2-year coverage on manufacturing defects
            and hardware integrity.
          </p>
        </div>
        <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Highlights</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <CheckIcon />
              <span>Responsive merchandising-ready UI with stock awareness and fast add-to-cart.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckIcon />
              <span>Optimized imagery with a curated gallery capped for performance.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckIcon />
              <span>Pricing paired with inline incentives (discount + delivery + returns).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckIcon />
              <span>Category-backed variant tagging for faster recommendations.</span>
            </li>
          </ul>
        </div>
        <ReviewsPanel reviews={reviews} rating={averageRating} />
      </div>
    </section>
  );
}

function ReviewsPanel({ reviews, rating }: { reviews: ProductReview[]; rating: number }) {
  if (!reviews.length) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
        <p className="font-semibold text-zinc-900">Reviews</p>
        <p className="mt-2">No written reviews yet. Be the first to share feedback.</p>
      </div>
    );
  }

  const recent = reviews.slice(0, 4);

  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500">Reviews</p>
          <p className="text-lg font-semibold text-zinc-900">Rated {rating.toFixed(1)} by shoppers</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700">
          <StarIcon /> {rating.toFixed(1)}
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {recent.map((review, index) => (
          <article
            key={`${review.reviewerEmail}-${index}`}
            className="rounded-xl border border-zinc-100 bg-zinc-50 p-3 shadow-sm"
          >
            <div className="flex items-center justify-between text-sm font-semibold text-zinc-900">
              <span>{review.reviewerName}</span>
              <span className="inline-flex items-center gap-1 text-amber-600">
                <StarIcon /> {review.rating.toFixed(1)}
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-700">{review.comment}</p>
            <p className="mt-2 text-xs text-zinc-500">
              {new Date(review.date).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden className="fill-current">
      <path d="M12 17.3 5.82 21l1.64-7.03L2 8.77l7.19-.62L12 1.5l2.81 6.65 7.19.62-5.46 5.2L18.18 21z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden className="fill-current text-emerald-600">
      <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
    </svg>
  );
}
