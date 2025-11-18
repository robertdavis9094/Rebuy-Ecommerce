import { notFound } from "next/navigation";

import { ProductDetail } from "@/components/products/product-detail";
import { fetchProductById } from "@/lib/products";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ProductPageProps) {
  const { id } = await params;
  try {
    const product = await fetchProductById(id);
    if (product) {
      return {
        title: `${product.title} — Rebuy Merch Lab`,
        description: product.description,
      };
    }
  } catch {
  }
  return { title: "Product not found" };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  // Fetch server-side to keep SSR layout fast and cached when possible.
  const product = await fetchProductById(id).catch(() => null);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ProductDetail product={product} />
    </div>
  );
}

// Avoid static caching so upstream 404s don't get memoized when the API hiccups.
export const dynamic = "force-dynamic";
