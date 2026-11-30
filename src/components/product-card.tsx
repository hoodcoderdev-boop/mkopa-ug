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

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-[0.95rem] font-semibold leading-snug text-ink group-hover:text-brand-dark">
            {product.name}
          </h3>
          {product.tagline ? (
            <p className="mt-1 line-clamp-2 text-sm text-ink/60">{product.tagline}</p>
          ) : null}
        </div>

        <div className="mt-auto border-t border-dashed border-black/10 pt-3 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-ink/50">
              Total
              {product.daily_price_ugx ? (
                <span className="text-ink/35"> · {termMonths(product.term_days)} mo</span>
              ) : null}
            </span>
            <span className="font-semibold text-ink">{formatUGX(product.cash_price_ugx)}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <span className="text-ink/50">Deposit</span>
            <span className="font-semibold text-ink">{formatUGX(product.deposit_ugx)}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <span className="text-brand-dark/70">Per day</span>
            <span className="font-semibold text-brand-dark">
              {product.daily_price_ugx ? formatUGX(product.daily_price_ugx) : "cash only"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
