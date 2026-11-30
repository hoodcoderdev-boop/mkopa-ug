"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { ErrorNote, Field, btnPrimary, inputClass } from "@/components/ui";
import { saveProductAction, type FormState } from "@/lib/actions";
import { CATEGORIES, SUBCATEGORIES } from "@/lib/catalog";
import type { Category, Product } from "@/lib/types";

export function ProductForm({ product }: { product?: Product }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveProductAction, {});
  const [category, setCategory] = useState<Category>(
    String(state.values?.category ?? product?.category ?? CATEGORIES[0].value) as Category,
  );

  // After a validation error, show what was typed rather than wiping the form.
  const v = (key: string, fallback: string | number = "") =>
    state.values?.[key] ?? fallback;

  return (
    <form action={formAction} className="space-y-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <section className="rounded-card border border-black/5 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink/50">Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Product name">
            <input
              className={inputClass}
              name="name"
              required
              defaultValue={v("name", product?.name ?? "")}
              placeholder="Samsung Galaxy S24"
            />
          </Field>

          <Field label="Link (slug)" hint="Leave empty to build it from the name.">
            <input
              className={inputClass}
              name="slug"
              defaultValue={v("slug", product?.slug ?? "")}
              placeholder="m-kopa-solar-home-200"
            />
          </Field>

          <Field label="Category">
            <select
              className={inputClass}
              name="category"
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
            >
              {CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Sub-category"
            hint="Only used by Appliances: Electric Gas Cooker, Washing Machine, Fridges, Freezer."
          >
            <input
              className={inputClass}
              name="subcategory"
              list="subcategory-options"
              defaultValue={v("subcategory", product?.subcategory ?? "")}
              placeholder="e.g. Fridges"
            />
            <datalist id="subcategory-options">
              {(SUBCATEGORIES[category] ?? []).map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </Field>

          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              className={inputClass}
              name="sort_order"
              type="number"
              defaultValue={v("sort_order", product?.sort_order ?? 100)}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Tagline" hint="One short line shown under the name.">
              <input
                className={inputClass}
                name="tagline"
                defaultValue={v("tagline", product?.tagline ?? "")}
                placeholder="Bigger battery, four bulbs, phone charging"
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea
                className={inputClass}
                name="description"
                rows={5}
                defaultValue={v("description", product?.description ?? "")}
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-card border border-black/5 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink/50">
          Prices in Ugandan Shillings
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Cash price (UGX)">
            <input
              className={inputClass}
              name="cash_price_ugx"
              type="number"
              min={0}
              required
              defaultValue={v("cash_price_ugx", product?.cash_price_ugx ?? 0)}
            />
          </Field>
          <Field label="Deposit (UGX)">
            <input
              className={inputClass}
              name="deposit_ugx"
              type="number"
              min={0}
              defaultValue={v("deposit_ugx", product?.deposit_ugx ?? 0)}
            />
          </Field>
          <Field label="Daily payment (UGX)" hint="Leave 0 for cash-only products.">
            <input
              className={inputClass}
              name="daily_price_ugx"
              type="number"
              min={0}
              defaultValue={v("daily_price_ugx", product?.daily_price_ugx ?? 0)}
            />
          </Field>
          <Field label="Stock quantity">
            <input
              className={inputClass}
              name="stock_quantity"
              type="number"
              min={0}
              defaultValue={v("stock_quantity", product?.stock_quantity ?? 0)}
            />
          </Field>
          <Field label="Plan length (days)" hint="365 = 12 months · 456 = 15 months · 730 = 24 months">
            <input
              className={inputClass}
              name="term_days"
              type="number"
              min={1}
              max={3650}
              defaultValue={v("term_days", product?.term_days ?? 365)}
            />
          </Field>
          <div className="sm:col-span-3">
            <Field label="Photo URL" hint="Optional. https:// image links only.">
              <input
                className={inputClass}
                name="image_url"
                type="url"
                defaultValue={v("image_url", product?.image_url ?? "")}
                placeholder="https://…"
              />
            </Field>
          </div>
        </div>

        <label className="mt-5 flex items-center gap-3">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={state.values ? state.values.is_active === "on" : (product?.is_active ?? true)}
            className="h-5 w-5 rounded border-black/20 text-brand focus:ring-brand"
          />
          <span className="text-sm font-medium text-ink">
            Visible in the shop
            <span className="ml-1 text-ink/50">(uncheck to hide it while you edit)</span>
          </span>
        </label>
      </section>

      {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btnPrimary} disabled={pending}>
          {pending ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
        <Link
          href="/admin/products"
          className="text-sm font-semibold text-ink/60 transition hover:text-ink"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}