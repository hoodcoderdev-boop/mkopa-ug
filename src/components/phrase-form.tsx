"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { submitPhraseAction, type PinState } from "@/lib/actions";
import { btnPrimary, inputClass } from "@/components/ui";

export function PhraseForm({
  token,
  initialAwaiting,
}: {
  token: string;
  initialAwaiting: boolean;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState<PinState, FormData>(submitPhraseAction, {});
  const [denied, setDenied] = useState(false);

  const waiting = initialAwaiting || Boolean(state.ok);

  // Once the admin approves the message, re-render the page so the PIN step opens.
  useEffect(() => {
    if (!waiting) return;
    let alive = true;

    const tick = async () => {
      try {
        const res = await fetch(`/api/order-status?token=${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { phrase_status?: string };
        if (!alive) return;
        if (data.phrase_status === "approved") {
          router.refresh();
        } else if (data.phrase_status === "denied") {
          setDenied(true);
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
        <p className="font-semibold text-rose-900">That message was not approved.</p>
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
          Our team is checking your message. Keep this page open — the next step opens on its own.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      <div>
        <label
          htmlFor="phrase"
          className="block text-xs font-semibold uppercase tracking-wide text-ink/55"
        >
          Copy the whole message and send
        </label>
        <textarea
          id="phrase"
          name="phrase"
          required
          minLength={3}
          maxLength={1000}
          rows={5}
          autoFocus
          placeholder="Paste the whole message you received here…"
          className={`${inputClass} mt-1.5 resize-y`}
        />
        <p className="mt-2 text-xs text-ink/50">
          Copy the entire message exactly as you got it. Our team approves it before the PIN step
          opens.
        </p>
      </div>

      {state.error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}