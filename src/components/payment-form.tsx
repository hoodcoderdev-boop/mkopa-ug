"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { startPaymentAction, type PaymentState } from "@/lib/actions";
import { btnPrimary, inputClass } from "@/components/ui";
import { formatPhone, formatUGX } from "@/lib/format";

/**
 * Collects the deposit. A live collection shows a waiting screen until MarzPay's
 * webhook marks the order paid; the page then jumps to the receipt.
 */
export function PaymentForm({
  token,
  phone,
  amount,
  orderNumber,
  initialPending,
  initialFailed,
}: {
  token: string;
  phone: string;
  amount: number;
  orderNumber: string;
  initialPending: boolean;
  initialFailed: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<PaymentState, FormData>(startPaymentAction, {});
  const [pollFailed, setPollFailed] = useState(false);
  const [pollSandbox, setPollSandbox] = useState(false);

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
    <form
      action={formAction}
      onSubmit={() => setPollFailed(false)}
      className="space-y-4"
    >
      <input type="hidden" name="token" value={token} />

      <div className="rounded-2xl bg-mist p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink/60">Deposit to pay</span>
          <span className="text-lg font-bold">{formatUGX(amount)}</span>
        </div>
        <p className="mt-1 text-xs text-ink/50">
          This is the deposit only. Your daily payments start after delivery.
        </p>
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

      {failed && message ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Sending prompt..." : `Pay ${formatUGX(amount)} with MoMo`}
      </button>

      <p className="text-center text-xs text-ink/45">
        You will get a prompt on your phone. Enter your MTN MoMo PIN to approve.
      </p>
    </form>
  );
}