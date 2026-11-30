import Link from "next/link";

import { Logo } from "@/components/logo";
import { CATEGORIES } from "@/lib/catalog";

const NAV = [
  ...CATEGORIES.map((category) => ({
    href: `/products?category=${category.value}`,
    label: category.nav,
  })),
  { href: "/products", label: "All products" },
  { href: "/#how-it-works", label: "How it works" },
];

export function SiteHeader() {
  return (
    <>
      <div className="bg-brand-deep text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-center text-xs font-medium sm:justify-between sm:text-left">
          <p>Pay small small from UGX 250 a day — no bank account needed.</p>
          <p className="text-white/75">MTN Mobile Money · Free delivery in Kampala</p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-black/5 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="M-KOPA Uganda, home">
            <Logo showCountry />
          </Link>

          <nav className="ml-auto hidden items-center gap-0.5 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-2.5 py-2 text-sm font-medium text-ink/70 transition hover:bg-brand-soft hover:text-brand-dark"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/products"
            className="ml-auto hidden rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark lg:ml-2 lg:inline-flex"
          >
            Order now
          </Link>

          <details className="relative ml-auto lg:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-black/10 bg-white text-ink">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              <span className="sr-only">Menu</span>
            </summary>
            <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-black/10 bg-white p-2 shadow-xl">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-ink/80 hover:bg-brand-soft hover:text-brand-dark"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/products"
                className="mt-1 block rounded-xl bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white"
              >
                Order now
              </Link>
            </div>
          </details>
        </div>
      </header>
    </>
  );
}
