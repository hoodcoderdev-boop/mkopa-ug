import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { supabaseEnv } from "@/lib/env";
import { retryFetch } from "@/lib/supabase/fetch";

/**
 * Request-scoped client that carries the visitor's Supabase session, so every
 * query runs under row level security as that user.
 */
export async function supabaseServer() {
  const { url, key } = supabaseEnv();
  const store = await cookies();

  return createServerClient(url, key, {
    global: { fetch: retryFetch },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Server Components cannot set cookies; the session is refreshed by
          // the Server Action or proxy that can.
        }
      },
    },
  });
}
