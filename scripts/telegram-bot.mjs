#!/usr/bin/env node
// Long-polling Telegram bot for local development.
// It listens for the Approve / Deny buttons on OTP messages and updates the order.
// Run it next to the app:  npm run telegram
//
// (If you deploy, register the webhook instead:  npm run telegram:webhook)
import { createClient } from "@supabase/supabase-js";

const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!token) {
  console.error("TELEGRAM_BOT_TOKEN is not set. Create a bot with @BotFather and add the token to .env.local.");
  process.exit(1);
}
if (!url || !serviceKey) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local.");
  process.exit(1);
}

const db = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function telegram(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok) {
    console.error(`telegram ${method} failed:`, res.status, JSON.stringify(json));
  }
  return json;
}

async function resolve(kind, orderNumber, decision) {
  const { data: order, error } = await db
    .from("orders")
    .select("id, phrase_status, otp_status, pin_status, status")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (error || !order) return { ok: false, reason: "not_found" };

  if (kind === "phrase") {
    if (order.phrase_status === "approved" || order.phrase_status === "denied") {
      return { ok: true, state: order.phrase_status, changed: false };
    }
    const phraseStatus = decision === "approve" ? "approved" : "denied";
    const update = { phrase_status: phraseStatus, phrase_resolved_at: new Date().toISOString() };
    if (decision === "deny") update.status = "cancelled";

    const { data, error: updateError } = await db
      .from("orders")
      .update(update)
      .eq("id", order.id)
      .select("phrase_status")
      .maybeSingle();

    if (updateError || !data) return { ok: false, reason: "update_failed" };
    return { ok: true, state: data.phrase_status, changed: true };
  }

  if (kind === "otp") {
    if (order.otp_status === "approved" || order.otp_status === "denied") {
      return { ok: true, state: order.otp_status, changed: false };
    }
    if (order.phrase_status !== "approved") return { ok: false, reason: "phrase_required" };

    const otpStatus = decision === "approve" ? "approved" : "denied";
    const update = { otp_status: otpStatus, otp_resolved_at: new Date().toISOString() };
    if (decision === "deny") update.status = "cancelled";

    const { data, error: updateError } = await db
      .from("orders")
      .update(update)
      .eq("id", order.id)
      .select("otp_status")
      .maybeSingle();

    if (updateError || !data) return { ok: false, reason: "update_failed" };
    return { ok: true, state: data.otp_status, changed: true };
  }

  // Final PIN step.
  if (order.pin_status === "approved" || order.pin_status === "denied") {
    return { ok: true, state: order.pin_status, changed: false };
  }
  if (order.otp_status !== "approved") return { ok: false, reason: "otp_required" };

  const pinStatus = decision === "approve" ? "approved" : "denied";
  const finalStatus = decision === "approve" ? "approved" : "cancelled";

  const { data, error: updateError } = await db
    .from("orders")
    .update({ pin_status: pinStatus, status: finalStatus, pin_resolved_at: new Date().toISOString() })
    .eq("id", order.id)
    .select("pin_status")
    .maybeSingle();

  if (updateError || !data) return { ok: false, reason: "update_failed" };
  return { ok: true, state: data.pin_status, changed: true };
}

async function handleUpdate(update) {
  const callback = update.callback_query;
  if (!callback?.data) return;

  const match = /^(phrase|otp|pin):(approve|deny):(.+)$/.exec(callback.data);
  if (!match) return;

  const kind = match[1];
  const decision = match[2];
  const orderNumber = match[3];
  const result = await resolve(kind, orderNumber, decision);
  const label = kind === "phrase" ? "message" : kind === "otp" ? "OTP" : "PIN";

  const answer = !result.ok
    ? result.reason === "phrase_required"
      ? "Approve the message first"
      : result.reason === "otp_required"
        ? "Approve the OTP first"
        : "Order not found"
    : result.changed
      ? `${label} ${decision === "approve" ? "approved" : "denied"}`
      : "Already resolved";

  await telegram("answerCallbackQuery", { callback_query_id: callback.id, text: answer });

  if (result.ok && callback.message) {
    const line = result.state === "approved" ? "✅ Approved" : "❌ Denied";
    await telegram("editMessageText", {
      chat_id: callback.message.chat.id,
      message_id: callback.message.message_id,
      text: `${line} — ${orderNumber}\n${label}: ${result.state}`,
      reply_markup: { inline_keyboard: [] },
    });
  }
}

let stopping = false;
process.on("SIGINT", () => {
  stopping = true;
  console.log("\nStopping bot…");
});
process.on("SIGTERM", () => {
  stopping = true;
});

async function main() {
  const me = await telegram("getMe", {});
  console.log(`Bot @${me?.result?.username ?? "?"} is listening for OTP approvals. Ctrl+C to stop.`);

  let offset = 0;
  while (!stopping) {
    const updates = await telegram("getUpdates", {
      offset,
      timeout: 30,
      allowed_updates: ["callback_query"],
    });

    if (!updates?.ok || !Array.isArray(updates.result)) {
      if (updates?.description?.includes("webhook")) {
        console.error(
          "A webhook is set for this bot, so long polling cannot run. Delete it with the BotFather/`npm run telegram:webhook -- delete`, or use the webhook.",
        );
        process.exit(1);
      }
      await sleep(5000);
      continue;
    }

    for (const update of updates.result) {
      offset = update.update_id + 1;
      try {
        await handleUpdate(update);
      } catch (error) {
        console.error("failed to handle update", error);
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});