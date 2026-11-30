import Link from "next/link";

import { ProductImage } from "@/components/product-image";
import { SubmitButton } from "@/components/submit-button";
import { btnPrimary, btnQuiet } from "@/components/ui";
import { toggleProductActiveAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { categoryMeta } from "@/lib/catalog";
import { listAdminProducts } from "@/lib/data";
import { formatUGX } from "@/lib/format";

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await listAdminProducts();
  const hidden = products.filter((product) => !product.is_active).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="mt-1 text-sm text-ink/60">
            {products.length} products · {hidden} hidden from the shop
          </p>
        </div>
        <Link href="/admin/products/new" className={btnPrimary}>
          Add product
        </Link>
      </div>

      <ul className="space-y-3">
        {products.map((product) => (
          <li
            key={product.id}
            className="flex flex-wrap items-center gap-4 rounded-card border border-black/5 bg-white p-4 shadow-sm"
          >
            <ProductImage
              product={product}
              className="h-16 w-16 shrink-0 rounded-xl"
              sizes="64px"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/products/${product.id}`}
                  className="font-semibold text-ink hover:text-brand-dark"
                >
                  {product.name}
                </Link>
                {!product.is_active ? (
                  <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-semibold text-zinc-700">
                    Hidden
                  </span>
                ) : null}
                {product.stock_quantity === 0 ? (
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800">
                    No stock
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-ink/50">
                {categoryMeta(product.category).label} · /{product.slug} · order {product.sort_order}
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-4 text-xs sm:gap-6">
              <div>
                <dt className="text-ink/45">Cash</dt>
                <dd className="font-semibold">{formatUGX(product.cash_price_ugx)}</dd>
              </div>
              <div>
                <dt className="text-ink/45">Deposit</dt>
                <dd className="font-semibold">{formatUGX(product.deposit_ugx)}</dd>
              </div>
              <div>
                <dt className="text-ink/45">Daily</dt>
                <dd className="font-semibold">
                  {product.daily_price_ugx ? formatUGX(product.daily_price_ugx) : "—"}
                </dd>
              </div>
            </dl>

            <div className="flex items-center gap-2">
              <Link href={`/admin/products/${product.id}`} className={btnQuiet}>
                Edit
              </Link>
              <form action={toggleProductActiveAction}>
                <input type="hidden" name="id" value={product.id} />
                <SubmitButton className={btnQuiet} pendingLabel="…">
                  {product.is_active ? "Hide" : "Show"}
                </SubmitButton>
              </form>
            </div>
          </li>
        ))}
      </ul>

      {products.length === 0 ? (
        <p className="rounded-card border border-dashed border-black/15 bg-white p-8 text-center text-sm text-ink/60">
          No products yet. Run <code className="font-mono">npm run db:push</code> to load the demo
          catalogue, or add one by hand.
        </p>
      ) : null}
    </div>
  );
}
