import Link from "next/link";

const highlights = [
  {
    title: "Live catalog",
    detail: "Server components stream live data from DummyJSON to keep pricing current.",
  },
  {
    title: "Resilient cart",
    detail: "Mutations sync with the PHP API before updating client state for real parity.",
  },
  {
    title: "UX telemetry",
    detail: "Loading and pending states are surfaced across components to keep intent clear.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-zinc-200 bg-gradient-to-br from-white to-zinc-100 p-8 shadow-sm">
        <p className="text-sm uppercase tracking-widest text-zinc-500">Rebuy assessment</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight">
          Cart orchestration meets high-signal merchandising.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-zinc-600">
          This small lab pairs a Next.js experience with a handcrafted PHP API to show how a front-end heavy
          architecture can stay fast, accessible, and dependable without sacrificing product storytelling.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-full bg-black px-6 py-3 text-base font-semibold text-white transition hover:bg-zinc-800"
          >
            Explore the catalog
          </Link>
          <Link
            href="https://dummyjson.com/products"
            target="_blank"
            className="inline-flex items-center justify-center rounded-full border border-zinc-300 px-6 py-3 text-base font-semibold text-zinc-800 hover:border-black"
          >
            Source data
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {highlights.map((highlight) => (
          <article key={highlight.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-zinc-900">{highlight.title}</p>
            <p className="mt-2 text-sm text-zinc-600">{highlight.detail}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
