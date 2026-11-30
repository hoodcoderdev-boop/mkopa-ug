import "server-only";

const DEFAULT_BASE = "https://wallet.wearemarz.com/api/v1";

export type CollectOutcome =
  | { ok: true; transactionUuid: string | null; provider: string | null; mode: string | null }
  | { ok: false; error: string };

function authorization() {
  const key = process.env.MARZPAY_API_KEY?.trim();
  const secret = process.env.MARZPAY_API_SECRET?.trim();
  if (!key || !secret) return null;
  return `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`;
}

/** Turns MarzPay's error codes into something a customer can act on. */
function humanize(code: string | undefined, message: string | undefined, status: number) {
  switch (code) {
    case "IP_WHITELIST_REQUIRED":
      return "Payments are not switched on yet. Please call 0770 000 000 to pay your deposit.";
    case "INVALID_PHONE_NUMBER":
      return "That number cannot receive a mobile money prompt. Check it and try again.";
    case "SERVICE_NOT_SUBSCRIBED":
    case "SERVICE_NOT_AVAILABLE":
      return "Mobile money is not enabled on our account yet. Please call 0770 000 000.";
    case "ACCOUNT_FROZEN":
      return "Payments are paused right now. Please call 0770 000 000.";
    case "VALIDATION_ERROR":
      return message || "We could not start that payment. Check the amount and number.";
    default:
      return message || `We could not start the payment (error ${status}). Please try again.`;
  }
}

/**
 * Requests a mobile-money collection from the customer. The response starts in
 * `processing`; the order is only paid once MarzPay sends a completed callback.
 */
export async function collectMobileMoney(input: {
  amount: number;
  phone: string;
  reference: string;
  description: string;
  callbackUrl: string;
  orderNumber: string;
}): Promise<CollectOutcome> {
  const auth = authorization();
  if (!auth) {
    return { ok: false, error: "Payments are not configured on this server yet." };
  }

  const base = (process.env.MARZPAY_API_BASE?.trim() || DEFAULT_BASE).replace(/\/$/, "");

  try {
    const res = await fetch(`${base}/collect-money`, {
      method: "POST",
      headers: {
        Authorization: auth,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(input.amount),
        phone_number: input.phone,
        reference: input.reference,
        country: "UG",
        description: input.description.slice(0, 255),
        callback_url: input.callbackUrl,
        metadata: [{ orderId: input.orderNumber }],
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });

    const json = (await res.json().catch(() => null)) as
      | {
          status?: string;
          message?: string;
          error_code?: string;
          data?: {
            transaction?: { uuid?: string | null };
            collection?: { provider?: string | null; mode?: string | null };
            metadata?: { sandbox_mode?: boolean };
          };
        }
      | null;

    if (!res.ok || json?.status !== "success") {
      console.error("marzpay collect failed:", res.status, json?.error_code, json?.message);
      return { ok: false, error: humanize(json?.error_code, json?.message, res.status) };
    }

    const mode =
      json?.data?.collection?.mode ??
      (json?.data?.metadata?.sandbox_mode ? "sandbox" : null);

    return {
      ok: true,
      transactionUuid: json?.data?.transaction?.uuid ?? null,
      provider: json?.data?.collection?.provider ?? null,
      mode,
    };
  } catch (error) {
    console.error("marzpay collect error:", error);
    return { ok: false, error: "We could not reach the mobile money service. Please try again." };
  }
}

/** True when MarzPay says this collection was simulated rather than charged. */
export function isSandboxMode(mode: string | null) {
  return Boolean(mode && mode.toLowerCase().includes("sandbox"));
}