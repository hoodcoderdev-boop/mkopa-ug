import "server-only";

import { createClient } from "@supabase/supabase-js";

import { retryFetch } from "@/lib/supabase/fetch";

/**
 * Server-only client that bypasses RLS. Used by the Telegram webhook to resolve
 * an order's OTP when no admin session exists. Never import this in a component.
 */
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to .env.local (server-only) " +
        "so the Telegram webhook can approve or deny orders.",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: retryFetch },
  });
}