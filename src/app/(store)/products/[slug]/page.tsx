import { cookies } from "next/headers";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BuyForm } from "@/components/buy-form";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { SectionHeading } from "@/components/ui";
import { categoryMeta } from "@/lib/catalog";
import { getProductBySlug, listRelatedProducts } from "@/lib/data";
import { CORE_DISTRICTS, deliveryEstimate, formatDeliveryDate } from "@/lib/delivery";
import { formatTerm, formatUGX, DISTRICTS } from "@/lib/format";
import { SITE, absoluteUrl } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found", robots: { index: false, follow: true } };

  const meta = categoryMeta(product.category);
  const daily = product.daily_price_ugx
    ? ` then ${formatUGX(product.daily_price_ugx)} a day for ${formatTerm(product.term_days)}`
    : "";
  const description = `${product.name} — ${product.tagline ?? meta.label}. ${formatUGX(
    product.deposit_ugx,
  )} deposit${daily}, delivered anywhere in Uganda and paid by MTN Mobile Money.`;
  const image = absoluteUrl(product.image_url ?? "/og.jpg");
  const url = absoluteUrl(`/products/${product.slug}`);

  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      url,
      title: `${product.name} · ${formatUGX(product.deposit_ugx)} deposit`,
      description,
      images: [{ url: image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} · ${formatUGX(product.deposit_ugx)} deposit`,
      description,
      images: [image],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, store] = await Promise.all([listRelatedProducts(product), cookies()]);
  const meta = categoryMeta(product.category);
  const inStock = product.stock_quantity > 0;
  const productUrl = absoluteUrl(`/products/${product.slug}`);
  const delivery = deliveryEstimate();

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    description: product.description ?? product.tagline ?? meta.label,
    image: [absoluteUrl(product.image_url ?? "/og.jpg")],
    sku: product.slug,
    category: meta.label,
    url: productUrl,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: SITE.currency,
      price: product.cash_price_ugx,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/PreOrder",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: SITE.name, url: SITE.url },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: 0, currency: SITE.currency },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "UG" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 3,
            unitCode: "DAY",
          },
        },
      },
    },
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      {
        "@type": "ListItem",
        position: 2,
        name: meta.label,
        item: absoluteUrl(`/products?category=${product.category}`),
      },
      { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd data={[productSchema, breadcrumbs]} />
      <nav aria-label="Breadcrumb" className="text-sm text-ink/50">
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

          <div className="mt-5 rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wide text-ink/50">
                Delivery
              </h2>
              <Link
                href="/delivery"
                className="text-xs font-semibold text-brand-dark underline-offset-2 hover:underline"
              >
                Full policy
              </Link>
            </div>
            <ul className="mt-3 grid gap-2 text-sm text-ink/70 sm:grid-cols-2">
              <li className="flex gap-2">
                <span className="font-semibold text-ink">Free</span>
                <span>in every district we serve</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-ink">Mon–Sat</span>
                <span>delivery and installation</span>
              </li>
              <li className="flex gap-2 sm:col-span-2">
                <span className="font-semibold text-ink">{CORE_DISTRICTS.join(", ")}:</span>
                <span>
                  {delivery.zone === "core" && delivery.earliestLabel === "Today"
                    ? "order before 3:00pm and it arrives today"
                    : `next working day, by ${formatDeliveryDate(delivery.latest)}`}
                </span>
              </li>
              <li className="flex gap-2 sm:col-span-2">
                <span className="font-semibold text-ink">Upcountry:</span>
                <span>
                  {delivery.earliestLabel} – {delivery.latestLabel}, by bus or courier
                </span>
              </li>
            </ul>
          </div>

          {product.description ? (
            <>
              <h2 className="mt-8 text-lg font-bold tracking-tight">About this product</h2>
              <p className="mt-3 leading-relaxed text-ink/75">{product.description}</p>
            </>
          ) : null}

          <div className="mt-8 divide-y divide-black/5 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
            <Disclosure title="How the payment works" open>
              Choose <strong>instalments</strong> or <strong>cash</strong>, enter the name and the
              MTN number you registered, and we send a Mobile Money prompt straight to your phone.
              Approve it with your MTN PIN — the money has to be in the account already — and the
              product is reserved for you. There is no OTP, no card and no hidden charge.
            </Disclosure>
            <Disclosure title="Delivery and installation">
              Free delivery in {DISTRICTS.filter((district) => district !== "Other").join(", ")} and
              anywhere else an agent can reach, Monday to Saturday. Kampala, Wakiso and Mukono are
              same-day when you pay before 3:00pm. TVs are set up and tuned, fridges and cookers are
              switched on and tested, and bodas are handed over with the toolkit and paperwork.{" "}
              <Link href="/delivery" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
                Delivery policy
              </Link>
            </Disclosure>
            <Disclosure title="Warranty and after-sales support">
              Every new product carries a 12-month warranty. Faults found on delivery are swapped,
              not repaired. Motorbikes are serviced at any M-KOPA motorbike point, and appliances
              are repaired by our technicians while you keep paying.
            </Disclosure>
            <Disclosure title="What you need to qualify">
              Be 18 or older, have a valid Ugandan national ID and an active MTN number in your
              own name. No collateral, no guarantor and no bank account required — your daily
              payments are what build your ownership.
            </Disclosure>
          </div>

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

function Disclosure({
  title,
  children,
  open = false,
}: {
  title: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open} className="group px-4 py-3.5 sm:px-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink">
        {title}
        <span className="text-ink/40 transition group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="mt-2.5 text-sm leading-relaxed text-ink/70">{children}</div>
    </details>
  );
}
