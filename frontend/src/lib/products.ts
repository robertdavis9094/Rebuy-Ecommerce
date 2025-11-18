import { PRODUCTS_API_BASE_URL } from "@/lib/config";
import { FALLBACK_PRODUCTS, getFallbackProductById } from "@/lib/fixtures/products";
import { Product, ProductListResponse } from "@/types/product";

const PRODUCT_LIMIT = 24;

export async function fetchProducts(): Promise<Product[]> {
  const url = new URL("/products", PRODUCTS_API_BASE_URL);
  url.searchParams.set("limit", String(PRODUCT_LIMIT));

  try {
    const response = await fetch(url.toString(), {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Upstream returned ${response.status}`);
    }

    const data = (await response.json()) as ProductListResponse;
    if (Array.isArray(data.products) && data.products.length > 0) {
      return data.products;
    }
  } catch (error) {
    console.warn("Primary product fetch failed", error);
  }

  console.warn("Falling back to local product fixture");
  return FALLBACK_PRODUCTS;
}

export async function fetchProductById(id: string): Promise<Product | null> {
  try {
    const response = await fetch(`${PRODUCTS_API_BASE_URL}/products/${id}`, {
      cache: "no-store",
    });

    if (response.ok) {
      return (await response.json()) as Product;
    }
  } catch (error) {
    console.warn("Primary product fetch failed", error);
  }

  try {
    const products = await fetchProducts();
    const matched = products.find((p) => String(p.id) === String(id));
    if (matched) {
      return matched;
    }
  } catch (error) {
    console.warn("Fallback catalog fetch failed", error);
  }

  return getFallbackProductById(id);
}
