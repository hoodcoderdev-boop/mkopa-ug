"use client";

import { useActionState, useState } from "react";

import { ErrorNote, Field, btnPrimary, inputClass, labelClass } from "@/components/ui";
import { placeOrderAction, type FormState } from "@/lib/actions";
import { DISTRICTS, formatTerm, formatUGX } from "@/lib/format";
import type { PaymentPlan, Product } from "@/lib/types";

export function OrderForm({
  product,
  defaultName = "",
  defaultPhone = "",
}: {
  product: Product;
  defaultName?: string;
  defaultPhone?: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(placeOrderAction, {});
  const [plan, setPlan] = useState<PaymentPlan>(
    state.values?.payment_plan === "cash" ? "cash" : "daily",
  );
  const [quantity, setQuantity] = useState(Math.max(1, Number(state.values?.quantity) || 1));

  const dueToday = (plan === "cash" ? product.cash_price_ugx : product.deposit_ugx) * quantity;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="product_id" value={product.id} />
      <input type="hidden" name="payment_plan" value={plan} />
      <input type="hidden" name="quantity" value={quantity} />

      <div>
        <span className={labelClass}>How do you want to pay?</span>
        <div className="grid gap-2 sm:grid-cols-2">
          <PlanOption
            checked={plan === "daily"}
            onSelect={() => setPlan("daily")}
            title="Daily instalments"
            subtitle={product.daily_price_ugx ? `${formatUGX(product.daily_price_ugx)} per day` : undefined}
            amount={`${formatUGX(product.deposit_ugx)} today`}
          />
          <PlanOption
            checked={plan === "cash"}
            onSelect={() => setPlan("cash")}
            title="Pay cash once"
            subtitle="Pay the full price at delivery"
            amount={`${formatUGX(product.cash_price_ugx)} today`}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <input
            className={inputClass}
            name="customer_name"
            required
            minLength={2}
            maxLength={120}
            defaultValue={state.values?.customer_name ?? defaultName}
            autoComplete="name"
          />
        </Field>

        <Field label="MTN mobile number" hint="We will call this number.">
          <input
            className={inputClass}
            name="customer_phone"
            type="tel"
            required
            defaultValue={state.values?.customer_phone ?? defaultPhone}
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="077 123 4567"
          />
        </Field>

        <Field label="District">
          <select className={inputClass} name="district" required defaultValue={state.values?.district ?? ""}>
            <option value="" disabled>
              Choose your district
            </option>
            {DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Quantity">
          <input
            className={inputClass}
            type="number"
            min={1}
            max={20}
            value={quantity}
            onChange={(event) => setQuantity(Math.min(20, Math.max(1, Number(event.target.value) || 1)))}
          />
        </Field>
      </div>

      <Field label="Village, street or landmark" hint="Optional, but it helps the agent find you.">
        <input className={inputClass} name="address" maxLength={200} placeholder="Ntinda, Kigoowa" defaultValue={state.values?.address} />
      </Field>

      <Field label="Anything else?" hint="Optional.">
        <textarea className={inputClass} name="notes" rows={3} maxLength={500} defaultValue={state.values?.notes} />
      </Field>

      <div className="rounded-2xl bg-brand-soft p-4">
        <dl className="space-y-2 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink/70">{plan === "cash" ? "Full payment" : "Deposit"} × {quantity}</dt>
            <dd className="font-semibold text-ink">{formatUGX(dueToday)}</dd>
          </div>
          {plan === "daily" && product.daily_price_ugx ? (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink/70">Then every day</dt>
                <dd className="font-semibold text-ink">{formatUGX(product.daily_price_ugx)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink/70">Plan</dt>
                <dd className="font-semibold text-ink">{formatTerm(product.term_days)}</dd>
              </div>
            </>
          ) : null}
          <div className="flex items-baseline justify-between gap-4 border-t border-brand/20 pt-2">
            <dt className="font-semibold text-brand-deep">Due on delivery</dt>
            <dd className="text-lg font-bold text-brand-deep">{formatUGX(dueToday)}</dd>
          </div>
        </dl>
      </div>

      {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}

      <button type="submit" className={`${btnPrimary} w-full`} disabled={pending}>
        {pending ? "Placing your order…" : "Place my order"}
      </button>

      <p className="text-center text-xs text-ink/50">
        No payment is taken now. An agent calls you to confirm before anything is paid.
      </p>
    </form>
  );
}

function PlanOption({
  checked,
  onSelect,
  title,
  subtitle,
  amount,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  subtitle?: string;
  amount: string;
}) {
  return (
    <label
      className={`cursor-pointer rounded-2xl border p-3.5 transition ${
        checked
          ? "border-brand bg-white shadow-sm ring-2 ring-brand/25"
          : "border-black/10 bg-white/60 hover:border-brand/40"
      }`}
    >
      <input
        type="radio"
        name="plan_choice"
        className="sr-only"
        checked={checked}
        onChange={onSelect}
      />
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span
          className={`h-4 w-4 shrink-0 rounded-full border-2 ${
            checked ? "border-brand bg-brand" : "border-black/20"
          }`}
        />
      </span>
      {subtitle ? <span className="mt-1 block text-xs text-ink/60">{subtitle}</span> : null}
      <span className="mt-2 block text-sm font-bold text-brand-dark">{amount}</span>
    </label>
  );
}
