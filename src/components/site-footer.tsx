import Link from "next/link";

import { Logo } from "@/components/logo";
import { CATEGORIES } from "@/lib/catalog";
import { DISTRICTS } from "@/lib/format";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer id="contact" className="mt-20 bg-brand-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo variant="light" showCountry />
          <p className="mt-4 max-w-sm text-sm text-white/70">
            TVs, smartphones, bodas, appliances and furniture for Ugandan homes and small
            businesses. A small deposit, then pay daily with MTN Mobile Money until the product is
            yours.
          </p>
          <p className="mt-5 text-sm font-semibold">
            Talk to us: <span className="text-sun">{SITE.phoneDisplay}</span>
          </p>
          <p className="text-xs text-white/60">Mon–Sat, 8:00am – 6:00pm (EAT)</p>
          <ul className="mt-4 space-y-1 text-sm text-white/70">
            <li>
              <a href={`mailto:${SITE.email}`} className="transition hover:text-sun">
                {SITE.email}
              </a>
            </li>
            <li>
              {SITE.city}, {SITE.country === "UG" ? "Uganda" : SITE.country}
            </li>
            <li className="text-xs text-white/50">
              Payments by MTN Mobile Money only. Prices in Ugandan Shillings.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.map((category) => (
              <li key={category.value}>
                <Link
                  href={`/products?category=${category.value}`}
                  className="text-white/80 transition hover:text-sun"
                >
                  {category.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="text-white/80 transition hover:text-sun">
                All products
              </Link>
            </li>
            <li>
              <Link href="/delivery" className="text-white/80 transition hover:text-sun">
                Delivery &amp; installation
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">
            Where we deliver
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            {DISTRICTS.filter((district) => district !== "Other").join(" · ")}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-white/50">
            Free delivery Monday to Saturday. Same day in Kampala, Wakiso and Mukono before 3:00pm;
            1–3 working days upcountry. Installation included.
          </p>
          <Link
            href="/delivery"
            className="mt-3 inline-block text-xs font-semibold text-sun underline-offset-2 hover:underline"
          >
            Delivery timelines by district
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-white/50 sm:px-6">
          <p>© {new Date().getFullYear()} M-KOPA Uganda. A demonstration storefront.</p>
          <div className="flex items-center gap-4">
            <p>Prices in Ugandan Shillings (UGX).</p>
            <Link href="/admin/login" className="transition hover:text-white">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
