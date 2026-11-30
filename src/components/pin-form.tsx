"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { submitFinalPinAction, type PinState } from "@/lib/actions";
import { btnPrimary, inputClass } from "@/components/ui";

/** The final 4-digit PIN; the admin approves it in Telegram before payment. */
export function PinForm({ token, initialAwaiting }: { token: string; initialAwaiting: boolean }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<PinState, FormData>(submitFinalPinAction, {});
  const [denied, setDenied] = useState(false);

  const waiting = initialAwaiting || Boolean(state.ok);

  useEffect(() => {
    if (!waiting) return;
    let alive = true;

    const tick = async () => {
      try {
        const res = await fetch(`/api/order-status?token=${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { pin_status?: string };
        if (!alive) return;

        if (data.pin_status === "denied") {
          setDenied(true);
        } else if (data.pin_status === "approved") {
          // Re-render /verify, which shows the payment step.
          router.refresh();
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
  }, [waiting, token, router]);

  if (denied) {
    return (
      <div className="rounded-2xl bg-rose-50 p-6 text-center ring-1 ring-rose-200">
        <p className="font-semibold text-rose-900">That PIN was not approved.</p>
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
        <p className="mt-4 font-semibold text-ink">Waiting for approval...</p>
        <p className="mt-1 text-sm text-ink/65">
          Our team is checking your PIN. Keep this page open — the payment step opens on its own.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      <div>
        <label htmlFor="pin" className="block text-xs font-semibold uppercase tracking-wide text-ink/55">
          4 digit PIN
        </label>
        <input
          id="pin"
          name="pin"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{4}"
          minLength={4}
          maxLength={4}
          required
          autoFocus
          placeholder="••••"
          className={`${inputClass} mt-1.5 text-center text-2xl tracking-[0.5em]`}
        />
      </div>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Sending..." : "Submit PIN"}
      </button>
    </form>
  );
}