"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { buyProductAction, type BuyState } from "@/lib/actions";
import { btnPrimary, inputClass } from "@/components/ui";
import { DISTRICTS, formatPhone, formatUGX } from "@/lib/format";
import type { PaymentPlan } from "@/lib/types";

/**
 * The product page's primary action: choose instalments or cash, then pay the
 * deposit / full price with MTN Mobile Money through MarzPay.
 */
export function BuyForm({
  productId,
  deposit,
  cashTotal,
  dailyPrice,
  defaultName,
  defaultPhone,
}: {
  productId: string;
  deposit: number;
  cashTotal: number;
  dailyPrice: number | null;
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<BuyState, FormData>(buyProductAction, {});
  const [plan, setPlan] = useState<PaymentPlan>("daily");
  const amount = plan === "cash" ? cashTotal : deposit;

  const waiting = Boolean(state.ok) && Boolean(state.token);
  const token = state.token ?? "";

  useEffect(() => {
    if (!waiting || !token) return;
    let alive = true;

    const tick = async () => {
      try {
        const res = await fetch(`/api/order-status?token=${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { order_number?: string; payment_status?: string };
        if (!alive) return;
        if (data.payment_status === "paid") {
          router.replace(
            `/order-confirmed?ref=${encodeURIComponent(data.order_number ?? state.orderNumber ?? "")}&token=${encodeURIComponent(token)}`,
          );
        }
      } catch {
        // Next tick retries.
      }
    };

    const id = setInterval(tick, 3000);
    void tick();
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [waiting, token, router, state.orderNumber]);

  if (waiting) {
    return (
      <div className="rounded-2xl bg-brand-soft p-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 border-brand/20 border-t-brand text-brand-dark">
          <svg viewBox="0 0 24 24" className="h-6 w-6 animate-spin" fill="none">
            <path d="M21 12a9 9 0 1 1-6.2-8.56" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
        <p className="mt-4 font-semibold text-ink">Check your phone</p>
        <p className="mt-1 text-sm text-ink/65">
          We sent an MTN Mobile Money prompt for {formatUGX(amount)} to {formatPhone(defaultPhone)}.
          Enter your MoMo PIN to approve it.
        </p>
        {state.sandbox ? (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
            Sandbox mode — no real money is being charged.
          </p>
        ) : null}
        <p className="mt-3 text-xs text-ink/45">
          Keep this page open. It moves to your receipt when the payment lands.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="product_id" value={productId} />
      <input type="hidden" name="plan" value={plan} />

      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/55">
          How do you want to pay?
        </span>
        <div className="grid gap-2 sm:grid-cols-2">
          <PlanOption
            checked={plan === "daily"}
            onSelect={() => setPlan("daily")}
            title="Instalments"
            subtitle={dailyPrice ? `${formatUGX(dailyPrice)} per day` : "Pay small small"}
            amount={`${formatUGX(deposit)} today`}
          />
          <PlanOption
            checked={plan === "cash"}
            onSelect={() => setPlan("cash")}
            title="Cash pay"
            subtitle="Pay the full price once"
            amount={`${formatUGX(cashTotal)} today`}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="customer_name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/55">
            Full name
          </label>
          <input
            id="customer_name"
            name="customer_name"
            required
            minLength={2}
            maxLength={120}
            defaultValue={defaultName}
            autoComplete="name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="customer_phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/55">
            MTN Mobile Money number
          </label>
          <input
            id="customer_phone"
            name="customer_phone"
            type="tel"
            required
            defaultValue={defaultPhone}
            inputMode="tel"
            autoComplete="tel"
            placeholder="077 123 4567"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-ink/50">
            MTN only. Your MTN account must have enough money to approve the prompt.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="delivery_district" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/55">
            Delivery district
          </label>
          <select
            id="delivery_district"
            name="delivery_district"
            required
            defaultValue=""
            className={inputClass}
          >
            <option value="" disabled>
              Choose a district
            </option>
            {DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="delivery_address" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/55">
            Area and landmark
          </label>
          <input
            id="delivery_address"
            name="delivery_address"
            required
            minLength={6}
            maxLength={160}
            autoComplete="street-address"
            placeholder="e.g. Ntinda, Kigoowa, near Capital Shoppers"
            className={inputClass}
          />
        </div>
      </div>

      <p className="rounded-xl bg-mist px-3.5 py-2.5 text-xs leading-relaxed text-ink/60">
        Free delivery, Monday to Saturday. Kampala, Wakiso and Mukono are same-day before 3:00pm;
        upcountry takes 1–3 working days.{" "}
        <Link href="/delivery" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
          Delivery details
        </Link>
      </p>

      <div className="rounded-2xl bg-mist p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink/60">{plan === "cash" ? "Full price" : "Deposit"} to pay</span>
          <span className="text-lg font-bold">{formatUGX(amount)}</span>
        </div>
        <p className="mt-1 text-xs text-ink/50">
          {plan === "cash"
            ? "One payment for the whole product."
            : "The deposit only. Daily payments start after delivery."}
        </p>
      </div>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Sending prompt..." : `Pay ${formatUGX(amount)} with MoMo`}
      </button>

      <p className="rounded-xl bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-950 ring-1 ring-amber-200">
        All payments are by <span className="font-bold">MTN Mobile Money prompt</span>. Make sure
        your MTN account has enough money to approve it.
      </p>

      <p className="mt-1 text-xs text-ink/45">
            Enter your MoMo PIN on your phone to approve. An agent calls you to confirm the delivery
            day once the payment lands.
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
  subtitle: string;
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
      <input type="radio" name="plan_choice" className="sr-only" checked={checked} onChange={onSelect} />
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span
          className={`h-4 w-4 shrink-0 rounded-full border-2 ${
            checked ? "border-brand bg-brand" : "border-black/20"
          }`}
        />
      </span>
      <span className="mt-1 block text-xs text-ink/60">{subtitle}</span>
      <span className="mt-2 block text-sm font-bold text-brand-dark">{amount}</span>
    </label>
  );
}