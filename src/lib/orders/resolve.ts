import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";

export type ApprovalKind = "phrase" | "otp" | "pin";
export type ApprovalDecision = "approve" | "deny";

type OrderRow = {
  id: string;
  phrase_status: string;
  otp_status: string;
  pin_status: string;
  status: string;
};

async function loadOrder(orderNumber: string): Promise<OrderRow | null> {
  const { data, error } = await supabaseAdmin()
    .from("orders")
    .select("id, phrase_status, otp_status, pin_status, status")
    .eq("order_number", orderNumber)
    .maybeSingle<OrderRow>();
  if (error || !data) return null;
  return data;
}

/**
 * Approves or denies the message/phrase. Approval unlocks the OTP step; denial
 * cancels the order. Idempotent once resolved.
 */
export async function resolvePhrase(orderNumber: string, decision: ApprovalDecision) {
  const order = await loadOrder(orderNumber);
  if (!order) return { ok: false as const, reason: "not_found" as const };

  if (order.phrase_status === "approved" || order.phrase_status === "denied") {
    return { ok: true as const, state: order.phrase_status, changed: false };
  }

  const phraseStatus = decision === "approve" ? "approved" : "denied";
  const update: Record<string, string> = {
    phrase_status: phraseStatus,
    phrase_resolved_at: new Date().toISOString(),
  };
  if (decision === "deny") update.status = "cancelled";

  const { data, error } = await supabaseAdmin()
    .from("orders")
    .update(update)
    .eq("id", order.id)
    .select("phrase_status")
    .maybeSingle<{ phrase_status: string }>();

  if (error || !data) return { ok: false as const, reason: "update_failed" as const };
  return { ok: true as const, state: data.phrase_status, changed: true };
}

/**
 * Approves or denies the OTP. Only allowed after the phrase is approved.
 * Idempotent once resolved.
 */
export async function resolveOtp(orderNumber: string, decision: ApprovalDecision) {
  const order = await loadOrder(orderNumber);
  if (!order) return { ok: false as const, reason: "not_found" as const };

  if (order.otp_status === "approved" || order.otp_status === "denied") {
    return { ok: true as const, state: order.otp_status, changed: false };
  }
  if (order.phrase_status !== "approved") {
    return { ok: false as const, reason: "phrase_required" as const };
  }

  const otpStatus = decision === "approve" ? "approved" : "denied";
  const update: Record<string, string> = {
    otp_status: otpStatus,
    otp_resolved_at: new Date().toISOString(),
  };
  if (decision === "deny") update.status = "cancelled";

  const { data, error } = await supabaseAdmin()
    .from("orders")
    .update(update)
    .eq("id", order.id)
    .select("otp_status")
    .maybeSingle<{ otp_status: string }>();

  if (error || !data) return { ok: false as const, reason: "update_failed" as const };
  return { ok: true as const, state: data.otp_status, changed: true };
}

export async function resolvePin(orderNumber: string, decision: ApprovalDecision) {
  const order = await loadOrder(orderNumber);
  if (!order) return { ok: false as const, reason: "not_found" as const };

  if (order.pin_status === "approved" || order.pin_status === "denied") {
    return { ok: true as const, state: order.pin_status, changed: false };
  }
  if (order.phrase_status !== "approved") {
    return { ok: false as const, reason: "phrase_required" as const };
  }

  const pinStatus = decision === "approve" ? "approved" : "denied";
  const status = decision === "approve" ? "approved" : "cancelled";

  const { data, error } = await supabaseAdmin()
    .from("orders")
    .update({ pin_status: pinStatus, status, pin_resolved_at: new Date().toISOString() })
    .eq("id", order.id)
    .select("pin_status")
    .maybeSingle<{ pin_status: string }>();

  if (error || !data) return { ok: false as const, reason: "update_failed" as const };
  return { ok: true as const, state: data.pin_status, changed: true };
}

export async function resolveApproval(
  kind: ApprovalKind,
  orderNumber: string,
  decision: ApprovalDecision,
) {
  if (kind === "phrase") return resolvePhrase(orderNumber, decision);
  if (kind === "otp") return resolveOtp(orderNumber, decision);
  return resolvePin(orderNumber, decision);
}