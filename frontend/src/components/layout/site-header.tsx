import Link from "next/link";

import { CartToggle } from "@/components/cart/cart-toggle";

const links = [
  { href: "/products", label: "Catalog" },
  { href: "/", label: "Inspiration" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/70 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Rebuy Merch Lab
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 sm:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-black"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <CartToggle />
      </div>
    </header>
  );
}
