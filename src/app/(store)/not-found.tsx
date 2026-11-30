import Link from "next/link";

import { btnPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">We could not find that page.</h1>
      <p className="mt-3 text-ink/65">
        The product may have been removed, or the link is wrong. Everything we currently sell is in
        the catalogue.
      </p>
      <Link href="/products" className={`${btnPrimary} mt-8`}>
        Go to the catalogue
      </Link>
    </div>
  );
}
