#! /usr/bin/env node
// Registers (or removes) the Telegram webhook for a deployed app.
//   npm run telegram:webhook           → set the webhook
//   npm run telegram:webhook -- delete → remove it (use long polling instead)

const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
if (!token) {
  console.error("TELEGRAM_BOT_TOKEN is not set in .env.local.");
  process.exit(1);
}

async function telegram(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  console.log(method, res.status, JSON.stringify(json));
  return json;
}

async function main() {
  const action = process.argv[2] ?? "set";

  if (action === "delete") {
    await telegram("deleteWebhook", { drop_pending_updates: false });
    console.log("Webhook removed. You can run `npm run telegram` for long polling.");
    return;
  }

  const site = (process.env.SITE_URL ?? "").replace(/\/$/, "");
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!site || !secret) {
    console.error("Set SITE_URL (https, public) and TELEGRAM_WEBHOOK_SECRET in .env.local.");
    process.exit(1);
  }
  if (!site.startsWith("https://")) {
    console.error("Telegram needs a public HTTPS URL; localhost will not work. Deploy or use a tunnel.");
    process.exit(1);
  }

  const result = await telegram("setWebhook", {
    url: `${site}/api/telegram/webhook`,
    secret_token: secret,
    allowed_updates: ["callback_query"],
    drop_pending_updates: true,
  });
  if (!result?.ok) {
    console.error("Webhook was NOT set — Telegram rejected the bot token or URL.");
    process.exit(1);
  }
  console.log(`Webhook set to ${site}/api/telegram/webhook`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});