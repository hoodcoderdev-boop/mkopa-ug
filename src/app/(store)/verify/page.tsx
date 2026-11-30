import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { CodeForm } from "@/components/code-form";
import { PhraseForm } from "@/components/phrase-form";
import { btnSecondary } from "@/components/ui";
import { submitFinalPinAction, submitOtpAction } from "@/lib/actions";
import { formatPhone } from "@/lib/format";
import { supabasePublic } from "@/lib/supabase/public";

export const metadata = {
  title: "Verify your order",
  robots: { index: false },
};

type OrderStatus = {
  order_number: string;
  phrase_status: string;
  otp_status: string;
  pin_status: string;
  status: string;
};

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (!token) redirect("/");

  const { data } = await supabasePublic().rpc("get_order_status", { p_token: token });
  const status = data as OrderStatus | null;

  if (!status) {
    return (
      <Shell>
        <h1 className="text-2xl font-bold tracking-tight">We could not find that order</h1>
        <p className="mt-3 text-ink/70">
          The link may have expired or been mistyped. Start again from the product page.
        </p>
        <div className="mt-6">
          <Link href="/products" className={btnSecondary}>
            Browse products
          </Link>
        </div>
      </Shell>
    );
  }

  if (status.pin_status === "approved") {
    redirect(
      `/order-confirmed?ref=${encodeURIComponent(status.order_number)}&token=${encodeURIComponent(token)}`,
    );
  }

  if (
    status.phrase_status === "denied" ||
    status.otp_status === "denied" ||
    status.pin_status === "denied"
  ) {
    return (
      <Shell>
        <h1 className="text-2xl font-bold tracking-tight">That was not approved</h1>
        <p className="mt-3 text-ink/70">
          Nothing has been charged. Call 0770 000 000 and an agent will help you finish order{" "}
          <span className="font-mono font-semibold text-brand-deep">{status.order_number}</span>.
        </p>
        <div className="mt-6">
          <Link href="/products" className={btnSecondary}>
            Browse products
          </Link>
        </div>
      </Shell>
    );
  }

  const store = await cookies();
  const phone = store.get("mk_lead_phone")?.value ?? "";
  const displayPhone = phone ? formatPhone(phone) : "your MTN number";

  const phraseApproved = status.phrase_status === "approved";
  const otpApproved = status.otp_status === "approved";

  return (
    <Shell>
      <p className="font-mono text-xs font-bold text-brand-deep">{status.order_number}</p>

      <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-ink/50">
        <Step n={1} label="Message" done={phraseApproved} active={!phraseApproved} />
        <span className="h-px flex-1 bg-black/10" />
        <Step n={2} label="OTP" done={otpApproved} active={phraseApproved && !otpApproved} />
        <span className="h-px flex-1 bg-black/10" />
        <Step n={3} label="PIN" done={false} active={otpApproved} />
      </div>

      {!phraseApproved ? (
        <>
          <h1 className="mt-5 text-2xl font-bold tracking-tight">Copy and send the message</h1>
          <p className="mt-2 text-ink/70">
            Copy the whole message we sent to{" "}
            <span className="font-semibold text-ink">{displayPhone}</span> and send it below. Our
            team approves it before the OTP step opens.
          </p>
          <div className="mt-6">
            <PhraseForm token={token} initialAwaiting={status.phrase_status === "awaiting"} />
          </div>
        </>
      ) : !otpApproved ? (
        <>
          <h1 className="mt-5 text-2xl font-bold tracking-tight">Enter your OTP</h1>
          <p className="mt-2 text-ink/70">
            Enter the 4 or 5 digit code we sent to{" "}
            <span className="font-semibold text-ink">{displayPhone}</span>. Our team approves it
            before the final PIN step.
          </p>
          <div className="mt-6">
            <CodeForm
              key="otp"
              token={token}
              action={submitOtpAction}
              field="otp"
              minLength={4}
              maxLength={5}
              placeholder="••••"
              submitLabel="Submit OTP"
              watch="otp_status"
              mode="advance"
              initialAwaiting={status.otp_status === "awaiting"}
            />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-5 text-2xl font-bold tracking-tight">Enter your final PIN</h1>
          <p className="mt-2 text-ink/70">
            Enter your 4 digit PIN to finish. Our team approves it and your order is confirmed.
          </p>
          <div className="mt-6">
            <CodeForm
              key="pin"
              token={token}
              action={submitFinalPinAction}
              field="pin"
              minLength={4}
              maxLength={4}
              placeholder="••••"
              submitLabel="Submit PIN"
              watch="pin_status"
              mode="finish"
              initialAwaiting={status.pin_status === "awaiting"}
            />
          </div>
        </>
      )}

      <p className="mt-6 text-center text-xs text-ink/45">
        Nothing is paid yet. An agent calls you before anything is charged.
      </p>
    </Shell>
  );
}

function Step({ n, label, done, active }: { n: number; label: string; done: boolean; active: boolean }) {
  const tone = done || active ? "bg-brand text-white" : "bg-zinc-200 text-zinc-600";
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${tone}`}>
        {done ? "✓" : n}
      </span>
      {label}
    </span>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-card border border-black/5 bg-white p-8 shadow-sm">{children}</div>
    </div>
  );
}