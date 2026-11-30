/**
 * fetch wrapper for Supabase.
 *
 * This network drops parallel connections (only a handful of sockets are allowed
 * at once), so a page that reads several tables at the same time loses some of
 * them. Reads are safe to repeat, so they get retried; writes are not retried,
 * because a half-finished write must not run twice.
 */
const RETRIES = 3;

export const retryFetch: typeof fetch = async (input, init) => {
  const method = (init?.method ?? "GET").toUpperCase();
  const attempts = method === "GET" || method === "HEAD" ? RETRIES : 0;

  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(input, init);
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
    }
  }
};
