"use client";

import { useActionState } from "react";

import { ErrorNote, Field, inputClass } from "@/components/ui";
import { signInAction, type FormState } from "@/lib/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(signInAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Admin email">
        <input
          className={inputClass}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="admin@mkopa.ug"
        />
      </Field>

      <Field label="Password">
        <input
          className={inputClass}
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </Field>

      {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
