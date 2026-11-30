"use client";

import { btnPrimary } from "@/components/ui";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-24">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-dark">
        Something went wrong
      </p>
      <h1 className="text-2xl font-bold tracking-tight">We could not load this page.</h1>
      <p className="text-sm text-ink/65">
        {error.message || "Please try again in a moment."}
      </p>
      <button type="button" onClick={reset} className={btnPrimary}>
        Try again
      </button>
    </main>
  );
}
