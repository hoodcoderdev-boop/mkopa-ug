import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import { btnPrimary, btnSecondary } from "@/components/ui";
import { formatPhone, formatUGX } from "@/lib/format";
import { supabasePublic } from "@/lib/supabase/public";

export const metadata = {
  title: "Order received",
  robots: { index: false },
};

export default async function OrderConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; token?: string }>;
}) {
  const { ref, token } = await searchParams;

  // Only a paid order may see this page. Everyone else goes back to /verify.
  if (!token) redirect("/");
  const { data } = await supabasePublic().rpc("get_order_status", { p_token: token });
  const status = data as
    | {
        order_number?: string;
        payment_status?: string;
        payment_plan?: string;
        deposit_ugx?: number;
        payment_amount_ugx?: number;
        payment_sandbox?: boolean;
      }
    | null;

  const paid =
    status?.payment_status === "paid" || Number(status?.deposit_ugx ?? 0) <= 0;
  if (!status || !paid) {
    redirect(`/verify?token=${encodeURIComponent(token)}`);
  }

  const reference = status.order_number ?? ref;
  const amount = Number(status.payment_amount_ugx ?? status.deposit_ugx ?? 0);
  const paidLabel = status.payment_plan === "cash" ? "payment" : "deposit";
  const store = await cookies();
  const name = store.get("mk_lead_name")?.value ?? "";
  const phone = store.get("mk_lead_phone")?.value ?? "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-card border border-black/5 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand-dark">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 13 4 4L19 7" />
          </svg>
        </span>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          Thank you{name ? `, ${name}` : ""}.
        </h1>
        <p className="mt-3 text-ink/70">
          {amount > 0
            ? `We received your ${formatUGX(amount)} ${paidLabel}. Your order is now with our team.`
            : "Your order is with our team."}
        </p>

        {status.payment_sandbox ? (
          <p className="mx-auto mt-4 max-w-md rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
            Sandbox payment — no real money was charged on this deployment.
          </p>
        ) : null}

        {reference ? (
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-sm">
            <span className="text-ink/55">Order reference</span>
            <span className="font-mono font-bold text-brand-deep">{reference}</span>
          </p>
        ) : null}

        <dl className="mt-8 space-y-3 rounded-2xl bg-brand-soft p-5 text-left text-sm">
          <Step number={1} text="An M-KOPA agent calls you to confirm the product and your delivery address." />
          <Step number={2} text={`Your ${paidLabel} is paid from ${phone ? formatPhone(phone) : "your MTN number"}.`} />
          <Step number={3} text="The product is delivered or installed, and your daily payments start." />
        </dl>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products" className={btnPrimary}>
            Browse more products
          </Link>
          <Link href="/" className={btnSecondary}>
            Back home
          </Link>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-ink/50">
        Keep your reference {reference ? `(${reference})` : ""} — it helps us find your order when you call
        0770 000 000.
      </p>
    </div>
  );
}

function Step({ number, text }: { number: number; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
        {number}
      </span>
      <p className="text-ink/75">{text}</p>
    </div>
  );
}