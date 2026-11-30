import { createHmac, timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type MarzPayPayload = {
  event_type?: string;
  transaction?: {
    reference?: string;
    status?: string;
    provider?: string;
    mode?: string;
  };
  collection?: {
    provider?: string;
    mode?: string;
    provider_transaction_id?: string;
  };
  data?: MarzPayPayload;
};

/** Verifies the optional X-MarzPay-Signature header (t=...,v1=...). */
function signatureValid(raw: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const [k, v] = part.split("=");
      return [k?.trim(), v?.trim()];
    }),
  );
  if (!parts.t || !parts.v1) return false;

  const expected = createHmac("sha256", secret).update(`${parts.t}.${raw}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * MarzPay callback. Handles both a direct per-request callback and the
 * dashboard `{ data: ... }` wrapper. Only final collection events matter.
 */
export async function POST(request: Request) {
  const raw = await request.text();

  const secret = process.env.MARZPAY_WEBHOOK_SECRET?.trim();
  if (secret) {
    const header = request.headers.get("x-marzpay-signature");
    if (!signatureValid(raw, header, secret)) {
      return NextResponse.json({ ok: false, error: "bad signature" }, { status: 401 });
    }
  }

  let body: MarzPayPayload;
  try {
    body = JSON.parse(raw) as MarzPayPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  // Dashboard webhooks wrap the callback payload under `data`.
  const payload = body.data?.transaction ? body.data : body;
  const eventType = payload.event_type ?? body.event_type ?? "";
  const reference = payload.transaction?.reference;

  if (!reference) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const status = eventType.endsWith(".completed")
    ? "paid"
    : eventType.endsWith(".failed") || eventType.endsWith(".cancelled")
      ? "failed"
      : null;

  if (!status) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const providerTx = payload.collection?.provider_transaction_id ?? null;
  const provider = payload.collection?.provider ?? payload.transaction?.provider ?? null;
  const sandbox = (payload.collection?.mode ?? payload.transaction?.mode ?? "")
    .toLowerCase()
    .includes("sandbox");
  const reason = payload.transaction?.status ?? eventType;

  const { error } = await supabaseAdmin().rpc("settle_order_payment", {
    p_reference: reference,
    p_status: status,
    p_provider_tx_id: providerTx,
    p_provider: provider,
    p_sandbox: sandbox,
    p_reason: status === "failed" ? reason : null,
  });

  if (error) {
    console.error("marzpay webhook settle failed:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}