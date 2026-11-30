import "server-only";

import { createClient } from "@supabase/supabase-js";

import { supabaseEnv } from "@/lib/env";
import { retryFetch } from "@/lib/supabase/fetch";

/**
 * Anonymous, cookie-free client for public catalogue reads. No session means no
 * per-request state, so these reads can be cached or prerendered freely.
 */
export function supabasePublic() {
  const { url, key } = supabaseEnv();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: retryFetch },
  });
}
