"use client";

import { useFormStatus } from "react-dom";

import { btnPrimary } from "@/components/ui";

export function SubmitButton({
  children,
  pendingLabel = "Working…",
  className = btnPrimary,
  name,
  value,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} name={name} value={value}>
      {pending ? pendingLabel : children}
    </button>
  );
}
