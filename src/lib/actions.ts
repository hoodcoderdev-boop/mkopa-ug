"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getAdminUser } from "@/lib/auth";
import { LEAD_STATUSES, ORDER_STATUSES } from "@/lib/catalog";
import { DISTRICTS, normalizeMtnPhone } from "@/lib/format";
import { collectMobileMoney, isSandboxMode } from "@/lib/marzpay";
import { sendApprovalPrompt } from "@/lib/telegram";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";
import type { Category, LeadStatus, OrderStatus, PaymentPlan } from "@/lib/types";

export type FormState = { error?: string; values?: Record<string, string> };

const LEAD_COOKIE_DAYS = 180;
const CATEGORIES: Category[] = ["tv", "phones", "motorbike", "appliances", "furniture"];

/* ------------------------------------------------------------------- helpers */

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

/** Echoes what was typed, so a validation error does not wipe the form. */
function submitted(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

function number(formData: FormData, key: string) {
  return Math.round(Number(formData.get(key) ?? 0)) || 0;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function assertAdmin() {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return admin;
}

/* --------------------------------------------------------------- public forms */

/** The gate: name + MTN number before the visitor can browse. */
export async function captureLeadAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const fullName = text(formData, "full_name").replace(/\s+/g, " ");
  const phone = normalizeMtnPhone(text(formData, "phone"));
  const source = text(formData, "source").slice(0, 120) || "/welcome";

  if (fullName.length < 2) {
    return { error: "Please enter your full name.", values: submitted(formData) };
  }
  if (!phone) {
    return {
      error: "Enter a valid MTN Uganda number, for example 077 123 4567.",
      values: submitted(formData),
    };
  }

  const db = await supabaseServer();
  const { error } = await db.rpc("capture_lead", {
    p_full_name: fullName,
    p_phone: phone,
    p_source: source,
  });
  if (error) {
    return {
      error: "We could not save your details just now. Please try again.",
      values: submitted(formData),
    };
  }

  const store = await cookies();
  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * LEAD_COOKIE_DAYS,
    secure: process.env.NODE_ENV === "production",
  };
  store.set("mk_lead_name", fullName, options);
  store.set("mk_lead_phone", phone, options);

  // Only follow the `next` value if it is a path on this site.
  const next = text(formData, "next");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function placeOrderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const productId = text(formData, "product_id");
  const plan = text(formData, "payment_plan") as PaymentPlan;
  const quantity = number(formData, "quantity") || 1;
  const customerName = text(formData, "customer_name").replace(/\s+/g, " ");
  const phone = normalizeMtnPhone(text(formData, "customer_phone"));
  const district = text(formData, "district") || null;
  const address = text(formData, "address") || null;
  const notes = text(formData, "notes") || null;

  const fail = (error: string) => ({ error, values: submitted(formData) });

  if (!productId) return fail("Pick a product first.");
  if (customerName.length < 2) return fail("Please enter your full name.");
  if (!phone) return fail("Enter a valid MTN Uganda number, for example 077 123 4567.");
  if (!district) return fail("Choose the district where you want delivery.");
  if (plan !== "daily" && plan !== "cash") return fail("Choose how you want to pay.");
  if (quantity < 1 || quantity > 20) return fail("Quantity must be between 1 and 20.");

  const db = await supabaseServer();
  const { data, error } = await db.rpc("place_order", {
    p_product_id: productId,
    p_quantity: quantity,
    p_payment_plan: plan,
    p_customer_name: customerName,
    p_customer_phone: phone,
    p_district: district,
    p_address: address,
    p_notes: notes,
  });

  if (error) {
    if (error.message.includes("product_unavailable")) {
      return fail("That product is no longer available. Please pick another.");
    }
    return fail("We could not place your order just now. Please try again.");
  }

  const token = (data as { token?: string } | null)?.token;
  if (!token) return fail("We could not place your order just now. Please try again.");

  redirect(`/verify?token=${encodeURIComponent(token)}`);
}

export type PinState = { error?: string; ok?: boolean; orderNumber?: string };

/** Step 1 of checkout: the customer pastes the whole message; the admin approves it. */
export async function submitPhraseAction(_prev: PinState, formData: FormData): Promise<PinState> {
  const token = text(formData, "token");
  const phrase = text(formData, "phrase").replace(/\s+/g, " ").trim();

  if (phrase.length < 3) {
    return { error: "Paste the message you received." };
  }
  if (phrase.length > 1000) {
    return { error: "That message is too long. Paste only the message we sent you." };
  }

  const db = await supabaseServer();
  const { data, error } = await db.rpc("submit_order_phrase", {
    p_token: token,
    p_phrase: phrase,
  });

  if (error) {
    if (error.message.includes("order_not_found")) {
      return { error: "We could not find that order. Start again from the product page." };
    }
    if (error.message.includes("invalid_phrase")) {
      return { error: "Paste the message you received." };
    }
    return { error: "We could not save your message just now. Please try again." };
  }

  const result = data as {
    order_number?: string;
    phrase_status?: string;
    phrase?: string;
    customer_name?: string;
    customer_phone?: string;
    product_name?: string;
    total_ugx?: number;
    payment_plan?: string;
    district?: string | null;
    already_resolved?: boolean;
  } | null;

  if (!result?.order_number) {
    return { error: "We could not save your message just now. Please try again." };
  }

  if (!result.already_resolved) {
    await sendApprovalPrompt({
      kind: "phrase",
      orderNumber: result.order_number,
      value: result.phrase ?? phrase,
      customerName: result.customer_name ?? "",
      customerPhone: result.customer_phone ?? "",
      productName: result.product_name ?? "",
      totalUgx: Number(result.total_ugx ?? 0),
      paymentPlan: result.payment_plan ?? "daily",
      district: result.district ?? null,
    });
  }

  return { ok: true, orderNumber: result.order_number };
}

/** Step 2 of checkout: the final 4-digit PIN, sent to the admin for approval. */
export async function submitFinalPinAction(_prev: PinState, formData: FormData): Promise<PinState> {
  const token = text(formData, "token");
  const pin = text(formData, "pin").replace(/\s+/g, "");

  if (!/^[0-9]{4}$/.test(pin)) {
    return { error: "Enter the 4 digit PIN." };
  }

  const db = await supabaseServer();
  const { data, error } = await db.rpc("submit_order_pin", {
    p_token: token,
    p_pin: pin,
  });

  if (error) {
    if (error.message.includes("order_not_found")) {
      return { error: "We could not find that order. Start again from the product page." };
    }
    if (error.message.includes("otp_required")) {
      return { error: "Approve the code first, then enter the PIN." };
    }
    if (error.message.includes("invalid_pin")) {
      return { error: "Enter the 4 digit PIN." };
    }
    return { error: "We could not save your PIN just now. Please try again." };
  }

  const result = data as {
    order_number?: string;
    pin_status?: string;
    pin_code?: string;
    customer_name?: string;
    customer_phone?: string;
    product_name?: string;
    total_ugx?: number;
    payment_plan?: string;
    district?: string | null;
    already_resolved?: boolean;
  } | null;

  if (!result?.order_number) {
    return { error: "We could not save your PIN just now. Please try again." };
  }

  if (!result.already_resolved) {
    await sendApprovalPrompt({
      kind: "pin",
      orderNumber: result.order_number,
      value: result.pin_code ?? pin,
      customerName: result.customer_name ?? "",
      customerPhone: result.customer_phone ?? "",
      productName: result.product_name ?? "",
      totalUgx: Number(result.total_ugx ?? 0),
      paymentPlan: result.payment_plan ?? "daily",
      district: result.district ?? null,
    });
  }

  return { ok: true, orderNumber: result.order_number };
}

export type PaymentState = {
  error?: string;
  ok?: boolean;
  sandbox?: boolean;
  orderNumber?: string;
};

function siteUrl() {
  const raw = (
    process.env.SITE_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "https://mkopa-uganda.online"
  ).trim();
  return raw.replace(/\/$/, "");
}

/** Trusted-only status write; the anon key cannot call settle_order_payment. */
async function settlePayment(
  reference: string,
  status: "paid" | "failed",
  providerTx: string | null,
  provider: string | null,
  sandbox: boolean,
  reason: string | null,
) {
  const { error } = await supabaseAdmin().rpc("settle_order_payment", {
    p_reference: reference,
    p_status: status,
    p_provider_tx_id: providerTx,
    p_provider: provider,
    p_sandbox: sandbox,
    p_reason: reason,
  });
  if (error) console.error("settle payment failed:", error.message);
}

/** Step 4 of checkout: collect the deposit from the customer's MTN number. */
export async function startPaymentAction(
  _prev: PaymentState,
  formData: FormData,
): Promise<PaymentState> {
  const token = text(formData, "token");
  const phone = normalizeMtnPhone(text(formData, "phone"));
  const plan = text(formData, "plan");

  if (!token) return { error: "Start again from the product page." };
  if (!phone) return { error: "Enter a valid MTN Uganda number, for example 077 123 4567." };
  if (plan !== "daily" && plan !== "cash") {
    return { error: "Choose daily instalments or the full price." };
  }

  const reference = randomUUID();
  const db = await supabaseServer();
  const { data, error } = await db.rpc("begin_order_payment", {
    p_token: token,
    p_reference: reference,
    p_phone: phone,
    p_plan: plan,
  });

  if (error) {
    if (error.message.includes("order_not_found")) {
      return { error: "We could not find that order. Start again from the product page." };
    }
    if (error.message.includes("pin_required")) {
      return { error: "Finish the PIN step first." };
    }
    if (error.message.includes("order_cancelled")) {
      return { error: "This order was cancelled. Please start a new order." };
    }
    if (error.message.includes("invalid_phone")) {
      return { error: "Enter a valid MTN Uganda number, for example 077 123 4567." };
    }
    if (error.message.includes("invalid_plan")) {
      return { error: "Choose daily instalments or the full price." };
    }
    if (error.message.includes("nothing_to_pay")) {
      return { error: "There is nothing to pay on this order." };
    }
    return { error: "We could not start the payment just now. Please try again." };
  }

  const row = data as {
    order_number?: string;
    amount_ugx?: number;
    already_paid?: boolean;
    already_pending?: boolean;
  } | null;

  if (!row?.order_number) {
    return { error: "We could not start the payment just now. Please try again." };
  }
  if (row.already_paid || row.already_pending) {
    return { ok: true, orderNumber: row.order_number };
  }

  const amount = Number(row.amount_ugx ?? 0);
  if (amount <= 0) {
    await settlePayment(reference, "paid", null, null, true, "no_deposit");
    return { ok: true, orderNumber: row.order_number };
  }

  const outcome = await collectMobileMoney({
    amount,
    phone,
    reference,
    description: `M-KOPA deposit ${row.order_number}`,
    callbackUrl: `${siteUrl()}/api/marzpay/webhook`,
    orderNumber: row.order_number,
  });

  if (!outcome.ok) {
    await settlePayment(reference, "failed", null, null, false, outcome.error);
    return { error: outcome.error };
  }

  // Sandbox collections return no real prompt and no callback, so settle here.
  if (isSandboxMode(outcome.mode)) {
    await settlePayment(reference, "paid", outcome.transactionUuid, outcome.provider, true, null);
    return { ok: true, sandbox: true, orderNumber: row.order_number };
  }

  return { ok: true, orderNumber: row.order_number };
}

export type BuyState = {
  error?: string;
  ok?: boolean;
  sandbox?: boolean;
  token?: string;
  orderNumber?: string;
};

/** Product page: create the record and collect the payment in one step. */
export async function buyProductAction(_prev: BuyState, formData: FormData): Promise<BuyState> {
  const productId = text(formData, "product_id");
  const plan = text(formData, "plan");
  const name = text(formData, "customer_name").replace(/\s+/g, " ");
  const phone = normalizeMtnPhone(text(formData, "customer_phone"));
  const district = text(formData, "delivery_district");
  const address = text(formData, "delivery_address").replace(/\s+/g, " ");

  if (!productId) return { error: "Pick a product first." };
  if (name.length < 2) return { error: "Enter your full name." };
  if (!phone) return { error: "Enter a valid MTN Uganda number, for example 077 123 4567." };
  if (plan !== "daily" && plan !== "cash") {
    return { error: "Choose daily instalments or the full price." };
  }
  if (!DISTRICTS.includes(district)) {
    return { error: "Choose the district we should deliver to." };
  }
  if (address.length < 6) {
    return { error: "Add the area and a landmark so the agent can find you." };
  }

  const db = await supabaseServer();
  const { data, error } = await db.rpc("create_payment_order", {
    p_product_id: productId,
    p_quantity: 1,
    p_payment_plan: plan,
    p_customer_name: name,
    p_customer_phone: phone,
    p_district: district,
    p_address: address.slice(0, 160),
    p_notes: null,
  });

  if (error) {
    if (error.message.includes("product_unavailable")) {
      return { error: "That product is no longer available. Please pick another." };
    }
    return { error: "We could not start your payment. Please try again." };
  }

  const row = data as { order_number?: string; token?: string } | null;
  if (!row?.order_number || !row.token) {
    return { error: "We could not start your payment. Please try again." };
  }

  const reference = randomUUID();
  const begin = await db.rpc("begin_order_payment", {
    p_token: row.token,
    p_reference: reference,
    p_phone: phone,
    p_plan: plan,
  });

  if (begin.error) {
    return { error: "We could not start your payment. Please try again.", token: row.token };
  }

  const amount = Number((begin.data as { amount_ugx?: number } | null)?.amount_ugx ?? 0);

  const outcome = await collectMobileMoney({
    amount,
    phone,
    reference,
    description: `M-KOPA ${row.order_number}`,
    callbackUrl: `${siteUrl()}/api/marzpay/webhook`,
    orderNumber: row.order_number,
  });

  if (!outcome.ok) {
    await settlePayment(reference, "failed", null, null, false, outcome.error);
    return { error: outcome.error, token: row.token, orderNumber: row.order_number };
  }

  if (isSandboxMode(outcome.mode)) {
    await settlePayment(reference, "paid", outcome.transactionUuid, outcome.provider, true, null);
    return { ok: true, sandbox: true, token: row.token, orderNumber: row.order_number };
  }

  return { ok: true, token: row.token, orderNumber: row.order_number };
}

/* ------------------------------------------------------------------- sessions */

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Enter your email and password." };

  const db = await supabaseServer();
  const { data, error } = await db.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    console.error("admin sign-in failed:", error?.name, error?.status, error?.message);
    // 400 is Supabase saying the email or password is wrong; anything else is our side.
    return {
      error:
        error?.status === 400
          ? "Those details did not match an admin account."
          : "We could not reach the sign-in service. Please try again.",
    };
  }

  const { data: profile } = await db
    .from("profiles")
    .select("is_admin")
    .eq("id", data.user.id)
    .maybeSingle<{ is_admin: boolean }>();

  if (!profile?.is_admin) {
    await db.auth.signOut();
    return { error: "That account does not have admin access." };
  }

  redirect("/admin");
}

export async function signOutAction() {
  const db = await supabaseServer();
  await db.auth.signOut();
  redirect("/admin/login");
}

/* ---------------------------------------------------------------- admin: leads */

export async function setLeadStatusAction(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") as LeadStatus;
  if (!id || !(LEAD_STATUSES as readonly string[]).includes(status)) return;

  const db = await supabaseServer();
  await db.from("leads").update({ status }).eq("id", id);
  revalidatePath("/admin/leads");
}

export async function saveLeadNotesAction(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id");
  if (!id) return;

  const db = await supabaseServer();
  await db.from("leads").update({ notes: text(formData, "notes") || null }).eq("id", id);
  revalidatePath("/admin/leads");
}

/* --------------------------------------------------------------- admin: orders */

export async function setOrderStatusAction(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") as OrderStatus;
  if (!id || !(ORDER_STATUSES as readonly string[]).includes(status)) return;

  const update: Record<string, string> = { status };
  // Keep both verification steps in step when an admin resolves the order by hand.
  const now = new Date().toISOString();
  if (status === "approved") {
    update.otp_status = "approved";
    update.phrase_status = "approved";
    update.pin_status = "approved";
    update.otp_resolved_at = now;
    update.phrase_resolved_at = now;
    update.pin_resolved_at = now;
  } else if (status === "cancelled") {
    update.otp_status = "denied";
    update.phrase_status = "denied";
    update.pin_status = "denied";
    update.otp_resolved_at = now;
    update.phrase_resolved_at = now;
    update.pin_resolved_at = now;
  }

  const db = await supabaseServer();
  await db.from("orders").update(update).eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

/* ------------------------------------------------------------- admin: products */

export async function saveProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertAdmin();

  const id = text(formData, "id");
  const name = text(formData, "name");
  const slug = slugify(text(formData, "slug") || name);
  const category = text(formData, "category") as Category;
  const values = {
    name,
    slug,
    tagline: text(formData, "tagline") || null,
    description: text(formData, "description") || null,
    category,
    subcategory: text(formData, "subcategory") || null,
    cash_price_ugx: number(formData, "cash_price_ugx"),
    deposit_ugx: number(formData, "deposit_ugx"),
    daily_price_ugx: number(formData, "daily_price_ugx"),
    term_days: number(formData, "term_days") || 365,
    image_url: text(formData, "image_url") || null,
    stock_quantity: number(formData, "stock_quantity"),
    sort_order: number(formData, "sort_order"),
    is_active: formData.get("is_active") === "on",
  };

  const fail = (error: string) => ({ error, values: submitted(formData) });

  if (!name) return fail("Product name is required.");
  if (!slug) return fail("Product name must contain at least one letter or number.");
  if (!CATEGORIES.includes(category)) return fail("Choose a category.");
  if (values.cash_price_ugx <= 0) return fail("Cash price must be more than zero.");
  if (values.deposit_ugx > values.cash_price_ugx) {
    return fail("The deposit cannot be more than the cash price.");
  }
  if (values.term_days < 1 || values.term_days > 3650) {
    return fail("Plan length must be between 1 and 3650 days.");
  }

  const db = await supabaseServer();
  const { error } = id
    ? await db.from("products").update(values).eq("id", id)
    : await db.from("products").insert(values);

  if (error) {
    return fail(
      error.code === "23505" ? `The link "${slug}" is already used.` : error.message,
    );
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function toggleProductActiveAction(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id");
  if (!id) return;

  const db = await supabaseServer();
  const { data: product } = await db
    .from("products")
    .select("is_active")
    .eq("id", id)
    .maybeSingle<{ is_active: boolean }>();
  if (!product) return;

  await db.from("products").update({ is_active: !product.is_active }).eq("id", id);
  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function deleteProductAction(formData: FormData) {
  await assertAdmin();
  const id = text(formData, "id");
  // The button only counts as confirmation when the box was ticked too.
  if (!id || text(formData, "confirm") !== "delete") return;

  const db = await supabaseServer();
  await db.from("products").delete().eq("id", id);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}
