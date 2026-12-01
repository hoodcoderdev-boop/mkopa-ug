import Link from "next/link";

import { ProductCard } from "@/components/product-card";
import { btnSecondary } from "@/components/ui";
import { CATEGORIES, SUBCATEGORIES } from "@/lib/catalog";
import { listProducts } from "@/lib/data";

export const metadata = {
  title: "All products",
  description:
    "TVs, smartphones, bodas, appliances and furniture. Prices in Ugandan Shillings with daily payments over MTN Mobile Money.",
};


export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sub?: string; q?: string }>;
}) {
  const { category, sub, q } = await searchParams;
  const activeCategory = CATEGORIES.find((item) => item.value === category)?.value;
  const subcategories = activeCategory ? SUBCATEGORIES[activeCategory] ?? [] : [];
  const activeSub = subcategories.find((item) => item === sub);
  const products = await listProducts({
    category: activeCategory,
    subcategory: activeSub,
    search: q,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-ink/50">
        <Link href="/" className="hover:text-brand-dark">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink/70">Products</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        {activeCategory ? CATEGORIES.find((c) => c.value === activeCategory)?.label : "All products"}
      </h1>
      <p className="mt-3 max-w-2xl text-ink/65">
        Every price is in Ugandan Shillings, with the deposit and the daily payment shown up front.
        An agent calls you before anything is paid.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          <FilterChip href="/products" active={!activeCategory} label="All" />
          {CATEGORIES.map((item) => (
            <FilterChip
              key={item.value}
              href={`/products?category=${item.value}`}
              active={activeCategory === item.value}
              label={item.nav}
            />
          ))}
        </div>

        <form className="ml-auto flex w-full max-w-xs items-center gap-2" action="/products">
          {activeCategory ? <input type="hidden" name="category" value={activeCategory} /> : null}
          {activeSub ? <input type="hidden" name="sub" value={activeSub} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search products"
            className="w-full rounded-full border border-black/10 bg-white px-4 py-2 text-sm shadow-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
          />
          <button type="submit" className={btnSecondary}>
            Search
          </button>
        </form>
      </div>

      {subcategories.length ? (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-black/5 pt-4">
          <FilterChip
            href={`/products?category=${activeCategory}`}
            active={!activeSub}
            label={`All ${CATEGORIES.find((c) => c.value === activeCategory)?.nav ?? "products"}`}
          />
          {subcategories.map((item) => (
            <FilterChip
              key={item}
              href={`/products?category=${activeCategory}&sub=${encodeURIComponent(item)}`}
              active={activeSub === item}
              label={item}
            />
          ))}
        </div>
      ) : null}

      <p className="mt-6 text-sm text-ink/50">
        {products.length} {products.length === 1 ? "product" : "products"}
        {q ? ` matching “${q}”` : ""}
      </p>

      {products.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-card border border-dashed border-black/15 bg-white p-10 text-center">
          <p className="font-semibold text-ink">Nothing matched that search.</p>
          <p className="mt-2 text-sm text-ink/60">
            Try another word, or call 0770 000 000 and an agent will find it for you.
          </p>
        </div>
      )}
    </div>
  );
}

function FilterChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
        active
          ? "bg-brand text-white shadow-sm"
          : "border border-black/10 bg-white text-ink/70 hover:border-brand/40 hover:text-brand-dark"
      }`}
    >
      {label}
    </Link>
  );
}
