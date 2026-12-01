import Link from "next/link";
import type { Metadata } from "next";

import { CategoryGlyph } from "@/components/category-glyph";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { SectionHeading, btnLight, btnPrimary, btnSecondary } from "@/components/ui";
import { CATEGORIES } from "@/lib/catalog";
import { countProductsByCategory, listProducts } from "@/lib/data";
import { DISTRICTS, formatUGX } from "@/lib/format";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: {
    absolute: "M-KOPA Uganda — buy TVs, phones, bodas and appliances on daily payments",
  },
  description:
    "Own a TV, smartphone, boda, appliance or furniture set with a small deposit, then pay a fixed amount every day by MTN Mobile Money. Free delivery across Uganda.",
};


const STEPS = [
  {
    title: "Pick what you need",
    body: "Choose a TV, phone, boda, appliance or piece of furniture. Every price is shown in Ugandan Shillings with the daily payment.",
  },
  {
    title: "Pay the deposit",
    body: "All payments are by MTN Mobile Money prompt. Make sure your MTN account has enough money to approve it — then your product is delivered or installed.",
  },
  {
    title: "Pay daily, then keep it",
    body: "Top up a little every day from your phone. When the total is paid, the product is yours for good.",
  },
];

const FAQS = [
  {
    q: "How does the daily payment work?",
    a: "You pay a deposit today, then a fixed amount every day by MTN Mobile Money until the total price is paid. The product is yours once the last payment clears — there is no balloon payment at the end.",
  },
  {
    q: "Do I need a deposit, and is it extra?",
    a: "Every product shows its deposit up front. It is part of the total price, not an application fee, and it is the only money you pay on the day.",
  },
  {
    q: "Which phone number can I pay with?",
    a: "MTN Uganda numbers starting 076, 077 or 078. The name registered on the Mobile Money account must match the national ID you give the agent.",
  },
  {
    q: "What happens if I miss a day?",
    a: "Nothing is taken back on the first missed day. Your agent calls to agree a catch-up plan, and you can clear the balance in one payment at any time.",
  },
  {
    q: "Can I just pay cash for the whole product?",
    a: "Yes. On any product page choose Cash instead of Instalments and you will get one MTN Mobile Money prompt for the full price.",
  },
  {
    q: "How long does delivery take?",
    a: "Same day or next day in Kampala, Wakiso and Mukono. Upcountry orders arrive in one to three working days, and installation is included where it is needed.",
  },
];

export default async function HomePage() {
  const [products, counts] = await Promise.all([listProducts(), countProductsByCategory()]);

  const featured = products.slice(0, 8);
  // One product per category, so the hero collage does not show the same glyph twice.
  const collage = CATEGORIES.map((category) =>
    products.find((product) => product.category === category.value),
  )
    .filter((product) => product !== undefined)
    .slice(0, 3);
  const cheapestDaily = products.reduce<number | null>((lowest, product) => {
    if (!product.daily_price_ugx) return lowest;
    return lowest === null || product.daily_price_ugx < lowest ? product.daily_price_ugx : lowest;
  }, null);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }}
      />
      <section className="relative overflow-hidden bg-white">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(40% 60% at 85% 10%, #00a651, transparent 70%), radial-gradient(30% 50% at 15% 0%, #ffc53d, transparent 70%)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-brand-deep">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              M-KOPA Uganda
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
              Own it with <span className="text-brand">small daily payments.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">
              Take home a TV, a smartphone, a boda or a sofa for a small deposit, then pay a little
              every day with MTN Mobile Money until it is yours. No bank account needed.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className={btnPrimary}>
                Browse all {products.length} products
              </Link>
              <Link href="#how-it-works" className={btnSecondary}>
                How it works
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {[
                cheapestDaily ? `From ${formatUGX(cheapestDaily)} a day` : "Daily instalments",
                `${DISTRICTS.length - 1} districts served`,
                "12-month warranty",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm font-semibold text-ink/75">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                  {item}
                </div>
              ))}
            </dl>
          </div>

          {collage.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href={`/products/${collage[0].slug}`}
                className="col-span-2 overflow-hidden rounded-card shadow-lg shadow-brand/10 ring-1 ring-black/5 transition hover:-translate-y-0.5"
              >
                <ProductImage product={collage[0]} className="aspect-[16/10] w-full" sizes="(min-width: 1024px) 45vw, 100vw" />
              </Link>
              {collage.slice(1, 3).map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="overflow-hidden rounded-card shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5"
                >
                  <ProductImage product={product} className="aspect-square w-full" sizes="25vw" />
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section aria-label="Why buy from M-KOPA" className="border-y border-black/5 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-4">
          {[
            ["MTN Mobile Money", "Approve a prompt — no card needed"],
            ["Free delivery", "Kampala, Wakiso, Mukono and upcountry"],
            ["12-month warranty", "Swapped if it arrives faulty"],
            ["No collateral", "National ID and an MTN number is enough"],
          ].map(([title, body]) => (
            <div key={title}>
              <p className="text-sm font-bold text-ink">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/55">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <SectionHeading
          eyebrow="Shop by category"
          title="What do you need for your home?"
          blurb="Every product comes with delivery, installation where it is needed, and an agent who calls you before anything is paid."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={`/products?category=${category.value}`}
              className="group flex flex-col gap-4 rounded-card border border-black/5 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-brand/10"
            >
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${category.gradient} text-white`}>
                <CategoryGlyph category={category.value} className="h-7 w-7" />
              </span>
              <span>
                <span className="flex items-center gap-2 text-base font-semibold text-ink group-hover:text-brand-dark">
                  {category.label}
                  <span className="rounded-full bg-mist px-2 py-0.5 text-xs font-bold text-ink/50">
                    {counts.get(category.value) ?? 0}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-ink/60">{category.blurb}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <SectionHeading
          eyebrow="Popular right now"
          title="Highlighted products"
          blurb="All prices in Ugandan Shillings, with the deposit and daily payment shown up front."
          action={
            <Link href="/products" className={btnSecondary}>
              See everything
            </Link>
          }
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps, no paperwork"
          blurb="From your first call to the day you own the product, everything happens on your phone."
        />
        <ol className="mt-8 grid gap-4 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-card border border-black/5 bg-white p-6 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-base font-bold text-brand-deep">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <SectionHeading
          eyebrow="Questions"
          title="Everything buyers ask before the first payment"
          blurb="Straight answers — the same ones our agents give on the phone."
        />
        <div className="mt-8 grid gap-3 lg:grid-cols-2">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-card border border-black/5 bg-white px-5 py-4 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink">
                {faq.q}
                <span className="text-ink/40 transition group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-ink/70">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="relative overflow-hidden rounded-card bg-brand-deep px-6 py-10 text-white sm:px-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(50% 70% at 90% 20%, rgba(255,197,61,0.5), transparent 60%)",
            }}
          />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Not sure which one to take?
              </h2>
              <p className="mt-3 text-white/75">
                Tell us what it is for and how much you can put down. An agent will recommend the
                right product — and the smallest deposit — for your budget.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/products" className={btnLight}>
                Start an order
              </Link>
              <span className="text-center text-sm font-semibold text-white/80">
                Call 0770 000 000
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
