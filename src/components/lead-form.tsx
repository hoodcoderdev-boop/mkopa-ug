"use client";

import { useActionState } from "react";

import { ErrorNote, Field, btnPrimary, inputClass } from "@/components/ui";
import { captureLeadAction, type FormState } from "@/lib/actions";

export function LeadForm({ source = "/welcome", next = "/" }: { source?: string; next?: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(captureLeadAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="next" value={next} />

      <Field label="Full name">
        <input
          className={inputClass}
          name="full_name"
          type="text"
          required
          minLength={2}
          maxLength={120}
          autoComplete="name"
          placeholder="Namutebi Sarah"
          defaultValue={state.values?.full_name}
        />
      </Field>

      <Field label="MTN mobile number" hint="MTN only. For example 077 123 4567 or 078 123 4567.">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-sun-soft px-3 text-sm font-bold text-amber-900 ring-1 ring-inset ring-sun/60">
            <span className="h-2 w-2 rounded-full bg-sun" />
            MTN
          </span>
          <input
            className={inputClass}
            name="phone"
            type="tel"
            required
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="077 123 4567"
            pattern="[0-9+ ]{9,17}"
            defaultValue={state.values?.phone}
          />
        </div>
      </Field>

      {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}

      <button type="submit" className={`${btnPrimary} w-full`} disabled={pending}>
        {pending ? "Saving…" : "See products and prices"}
      </button>

      <p className="text-center text-xs leading-relaxed text-ink/50">
        We use your number to call you about your order and instalments. No Airtel numbers yet.
      </p>
    </form>
  );
}
