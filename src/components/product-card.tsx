import Link from "next/link";

import { ProductImage } from "@/components/product-image";
import { formatUGX, termMonths } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-black/5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <ProductImage product={product} className="aspect-[4/3] w-full" />

      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-4">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:text-brand-dark sm:text-[0.95rem]">
            {product.name}
          </h3>
          {product.tagline ? (
            <p className="mt-1 hidden line-clamp-2 text-sm text-ink/60 sm:block">{product.tagline}</p>
          ) : null}
        </div>

        <div className="mt-auto border-t border-dashed border-black/10 pt-2 text-[11px] leading-tight sm:pt-3 sm:text-sm">
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="shrink-0 text-ink/50">
              Total
              {product.daily_price_ugx ? (
                <span className="hidden text-ink/35 sm:inline"> · {termMonths(product.term_days)} mo</span>
              ) : null}
            </span>
            <span className="truncate text-right font-semibold text-ink">
              {formatUGX(product.cash_price_ugx)}
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-1.5">
            <span className="shrink-0 text-ink/50">Deposit</span>
            <span className="truncate text-right font-semibold text-ink">
              {formatUGX(product.deposit_ugx)}
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-1.5">
            <span className="shrink-0 text-brand-dark/70">Per day</span>
            <span className="truncate text-right font-semibold text-brand-dark">
              {product.daily_price_ugx ? formatUGX(product.daily_price_ugx) : "cash only"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}