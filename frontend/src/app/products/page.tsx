import { ProductCard } from "@/components/products/product-card";
import { formatCurrency } from "@/lib/currency";
import { fetchProducts } from "@/lib/products";

export const metadata = {
  title: "Rebuy Merch Lab — Catalog",
};

export default async function ProductsPage() {
  const products = await fetchProducts();
  // Keep a quick read on average price to showcase catalog stats.
  const avgPrice =
    products.reduce((acc, product) => acc + product.price, 0) / products.length;

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-widest text-zinc-500">Curated catalog</p>
            <h1 className="mt-2 text-3xl font-semibold">Shop the personalization-ready lineup</h1>
            <p className="mt-3 text-sm text-zinc-600">
              Pulling live data from DummyJSON and syncing with the bespoke cart API to demonstrate resilient
              merchandising UX.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm text-zinc-700">
            <div>
              <p className="text-xs uppercase text-zinc-500">Products</p>
              <p className="text-2xl font-semibold">{products.length}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-zinc-500">Avg Price</p>
              <p className="text-2xl font-semibold">{formatCurrency(avgPrice)}</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
