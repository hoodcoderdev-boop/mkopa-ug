import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BuyForm } from "@/components/buy-form";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { SectionHeading } from "@/components/ui";
import { categoryMeta } from "@/lib/catalog";
import { getProductBySlug, listRelatedProducts } from "@/lib/data";
import { formatTerm, formatUGX } from "@/lib/format";


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.tagline ?? undefined };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, store] = await Promise.all([listRelatedProducts(product), cookies()]);
  const meta = categoryMeta(product.category);
  const inStock = product.stock_quantity > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-ink/50">
        <Link href="/" className="hover:text-brand-dark">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/products?category=${product.category}`} className="hover:text-brand-dark">
          {meta.label}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink/70">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <ProductImage
            product={product}
            className="aspect-[4/3] w-full rounded-card ring-1 ring-black/5"
            sizes="(min-width: 1024px) 55vw, 100vw"
          />
          <p className="mt-3 text-xs text-ink/45">
            {product.image_url
              ? "Photo supplied by M-KOPA. The exact unit is confirmed by your agent."
              : "Illustrative image. Your agent shows you the exact unit before delivery."}
          </p>

          {product.description ? (
            <>
              <h2 className="mt-8 text-lg font-bold tracking-tight">About this product</h2>
              <p className="mt-3 leading-relaxed text-ink/75">{product.description}</p>
            </>
          ) : null}

          <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <Spec label="Total price" value={formatUGX(product.cash_price_ugx)} />
            <Spec label="Deposit today" value={formatUGX(product.deposit_ugx)} />
            <Spec
              label="Daily payment"
              value={product.daily_price_ugx ? formatUGX(product.daily_price_ugx) : "Cash only"}
            />
            <Spec
              label="Plan"
              value={product.daily_price_ugx ? formatTerm(product.term_days) : "One payment"}
            />
            <Spec label="Availability" value={inStock ? `${product.stock_quantity} in stock` : "Order on request"} />
          </dl>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-black/5 bg-white p-6 shadow-sm">
            <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-deep">
              {meta.label}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>
            {product.tagline ? <p className="mt-2 text-ink/65">{product.tagline}</p> : null}

            <div className="mt-5 flex items-baseline gap-3 border-y border-dashed border-black/10 py-4">
              <span className="text-2xl font-bold text-brand-dark">
                {formatUGX(product.deposit_ugx)}
              </span>
              <span className="text-sm text-ink/55">
                deposit
                {product.daily_price_ugx ? `, then ${formatUGX(product.daily_price_ugx)} a day` : ""}
              </span>
            </div>

            <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950 ring-1 ring-amber-200">
              All payments are by <span className="font-bold">MTN Mobile Money prompt</span>. Your
              MTN account must have enough money to approve it.
            </p>

            <div className="mt-6">
              <BuyForm
                productId={product.id}
                deposit={product.deposit_ugx}
                cashTotal={product.cash_price_ugx}
                dailyPrice={product.daily_price_ugx}
                defaultName={store.get("mk_lead_name")?.value ?? ""}
                defaultPhone={store.get("mk_lead_phone")?.value ?? ""}
              />
            </div>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="mt-20">
          <SectionHeading eyebrow="You may also like" title={`More ${meta.label.toLowerCase()}`} />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-3.5 ring-1 ring-black/5">
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}
