"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { startPaymentAction, type PaymentState } from "@/lib/actions";
import { btnPrimary, inputClass } from "@/components/ui";
import { formatPhone, formatUGX } from "@/lib/format";
import type { PaymentPlan } from "@/lib/types";

/**
 * Collects the deposit (instalments) or the full price (cash) with MarzPay. A
 * live collection waits for the webhook; the page then jumps to the receipt.
 */
export function PaymentForm({
  token,
  phone,
  deposit,
  cashTotal,
  initialPlan,
  orderNumber,
  initialPending,
  initialFailed,
}: {
  token: string;
  phone: string;
  deposit: number;
  cashTotal: number;
  initialPlan: PaymentPlan;
  orderNumber: string;
  initialPending: boolean;
  initialFailed: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<PaymentState, FormData>(startPaymentAction, {});
  const [plan, setPlan] = useState<PaymentPlan>(initialPlan);
  const [pollFailed, setPollFailed] = useState(false);
  const [pollSandbox, setPollSandbox] = useState(false);

  const amount = plan === "cash" ? cashTotal : deposit;
  const actionFailed = state.error ?? null;
  const actionOk = Boolean(state.ok);
  const waiting = (initialPending || actionOk) && !pollFailed && !actionFailed;
  const failed = !waiting && (Boolean(actionFailed) || pollFailed || initialFailed);
  const sandbox = Boolean(state.sandbox) || pollSandbox;
  const message = actionFailed
    ? actionFailed
    : pollFailed
      ? "The payment did not go through. Check your balance and try again."
      : initialFailed
        ? "Your last payment did not go through. Please try again."
        : "";

  useEffect(() => {
    if (!waiting) return;
    let alive = true;

    const tick = async () => {
      try {
        const res = await fetch(`/api/order-status?token=${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          order_number?: string;
          payment_status?: string;
          payment_sandbox?: boolean;
        };
        if (!alive) return;

        if (data.payment_status === "paid") {
          router.replace(
            `/order-confirmed?ref=${encodeURIComponent(data.order_number ?? orderNumber)}&token=${encodeURIComponent(token)}`,
          );
        } else if (data.payment_status === "failed") {
          setPollFailed(true);
        } else if (data.payment_sandbox) {
          setPollSandbox(true);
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
  }, [waiting, token, orderNumber, router]);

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
          We sent an MTN Mobile Money prompt for {formatUGX(amount)} to {formatPhone(phone)}. Enter
          your MoMo PIN to approve it.
        </p>
        {sandbox ? (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
            Sandbox mode — no real money is being charged.
          </p>
        ) : null}
        <p className="mt-3 text-xs text-ink/45">
          Keep this page open. It updates by itself when the payment lands.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={() => setPollFailed(false)} className="space-y-5">
      <input type="hidden" name="token" value={token} />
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
            subtitle="Small deposit now, then daily"
            amount={`${formatUGX(deposit)} today`}
          />
          <PlanOption
            checked={plan === "cash"}
            onSelect={() => setPlan("cash")}
            title="Cash pay"
            subtitle="Pay the full price at once"
            amount={`${formatUGX(cashTotal)} today`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wide text-ink/55">
          MTN Mobile Money number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          defaultValue={phone}
          placeholder="077 123 4567"
          required
          className={`${inputClass} mt-1.5`}
        />
      </div>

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

      {failed && message ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Sending prompt..." : `Pay ${formatUGX(amount)} with MoMo`}
      </button>

      <p className="rounded-xl bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-950 ring-1 ring-amber-200">
        All payments are by <span className="font-bold">MTN Mobile Money prompt</span>. Make sure
        your MTN account has enough money to approve it.
      </p>

      <p className="text-center text-xs text-ink/45">
        Enter your MoMo PIN on your phone to approve.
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