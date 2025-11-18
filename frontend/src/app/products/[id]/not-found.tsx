import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-3xl border border-dashed border-rose-200 bg-white p-10 text-center">
      <p className="text-lg font-semibold text-rose-600">Product not found</p>
      <p className="mt-2 text-sm text-zinc-600">The requested product is no longer in the DummyJSON catalog.</p>
      <Link href="/products" className="mt-6 inline-flex items-center text-sm font-semibold text-black">
        Back to catalog
      </Link>
    </div>
  );
}
