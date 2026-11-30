"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import type { PinState } from "@/lib/actions";
import { btnPrimary, inputClass } from "@/components/ui";

type VerifyAction = (prev: PinState, formData: FormData) => Promise<PinState>;

/** The OTP (advance) and final PIN (finish) steps share this form. */
export function CodeForm({
  token,
  action,
  field,
  minLength,
  maxLength,
  placeholder,
  submitLabel,
  watch,
  mode,
  initialAwaiting,
}: {
  token: string;
  action: VerifyAction;
  field: "otp" | "pin";
  minLength: number;
  maxLength: number;
  placeholder: string;
  submitLabel: string;
  watch: "otp_status" | "pin_status";
  mode: "advance" | "finish";
  initialAwaiting: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<PinState, FormData>(action, {});
  const [denied, setDenied] = useState(false);

  const waiting = initialAwaiting || Boolean(state.ok);

  // Advance to the next step, or jump to the success page, once approved.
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
          otp_status?: string;
          pin_status?: string;
        };
        if (!alive) return;

        const value = watch === "pin_status" ? data.pin_status : data.otp_status;
        if (value === "denied") {
          setDenied(true);
        } else if (value === "approved") {
          if (mode === "finish" && data.order_number) {
            router.replace(
              `/order-confirmed?ref=${encodeURIComponent(data.order_number)}&token=${encodeURIComponent(token)}`,
            );
          } else {
            router.refresh();
          }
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
  }, [waiting, token, watch, mode, router]);

  if (denied) {
    return (
      <div className="rounded-2xl bg-rose-50 p-6 text-center ring-1 ring-rose-200">
        <p className="font-semibold text-rose-900">That was not approved.</p>
        <p className="mt-2 text-sm text-rose-800/80">
          Nothing has been charged. Call 0770 000 000 and an agent will help you finish the order.
        </p>
      </div>
    );
  }

  if (waiting) {
    return (
      <div className="rounded-2xl bg-brand-soft p-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 border-brand/20 border-t-brand text-brand-dark">
          <svg viewBox="0 0 24 24" className="h-6 w-6 animate-spin" fill="none">
            <path d="M21 12a9 9 0 1 1-6.2-8.56" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
        <p className="mt-4 font-semibold text-ink">Waiting for approval…</p>
        <p className="mt-1 text-sm text-ink/65">
          Our team is checking it. Keep this page open — the next step opens on its own.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      <div>
        <label
          htmlFor={field}
          className="block text-xs font-semibold uppercase tracking-wide text-ink/55"
        >
          {minLength === maxLength ? `${maxLength} digit code` : `${minLength} or ${maxLength} digit code`}
        </label>
        <input
          id={field}
          name={field}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={`[0-9]{${minLength},${maxLength}}`}
          minLength={minLength}
          maxLength={maxLength}
          required
          autoFocus
          placeholder={placeholder}
          className={`${inputClass} mt-1.5 text-center text-2xl tracking-[0.5em]`}
        />
      </div>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}