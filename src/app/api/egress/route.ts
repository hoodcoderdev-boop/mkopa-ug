import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Temporary diagnostic: the outbound IP this deployment uses. */
export async function GET() {
  const out: Record<string, string | null> = {};
  for (const url of ["https://api.ipify.org?format=json", "https://api64.ipify.org?format=json"]) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      const data = (await res.json()) as { ip?: string };
      out[url] = data?.ip ?? null;
    } catch {
      out[url] = null;
    }
  }
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}