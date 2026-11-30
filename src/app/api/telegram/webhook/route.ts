import { resolveApproval } from "@/lib/orders/resolve";
import {
  answerCallbackQuery,
  editTelegramMessage,
  parseApprovalCallback,
} from "@/lib/telegram";

type TelegramUpdate = {
  callback_query?: {
    id: string;
    data?: string;
    message?: { message_id: number; chat: { id: number } };
  };
};

export async function POST(request: Request) {
  const secret = request.headers.get("x-telegram-bot-api-secret-token");
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected || secret !== expected) {
    return new Response("unauthorized", { status: 401 });
  }

  const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
  const callback = update?.callback_query;
  const parsed = callback ? parseApprovalCallback(callback.data) : null;

  if (callback && parsed) {
    const result = await resolveApproval(parsed.kind, parsed.orderNumber, parsed.decision);
    const label = parsed.kind === "phrase" ? "message" : parsed.kind === "otp" ? "OTP" : "PIN";

    const answer = !result.ok
      ? result.reason === "phrase_required"
        ? "Approve the message first"
        : result.reason === "otp_required"
          ? "Approve the OTP first"
          : "Order not found"
      : result.changed
        ? parsed.decision === "approve"
          ? `${label} approved`
          : `${label} denied`
        : "Already resolved";

    await answerCallbackQuery(callback.id, answer);

    if (result.ok && callback.message) {
      const line = result.state === "approved" ? "✅ Approved" : "❌ Denied";
      await editTelegramMessage(
        callback.message.chat.id,
        callback.message.message_id,
        `${line} — ${parsed.orderNumber}\n${label}: ${result.state}`,
      );
    }
  }

  return Response.json({ ok: true });
}