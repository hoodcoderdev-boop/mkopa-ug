import { NextResponse } from "next/server";

import { supabasePublic } from "@/lib/supabase/public";

/** Tiny, token-scoped status feed for the /verify poller. No PII. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return NextResponse.json({ error: "missing token" }, { status: 400 });

  const { data, error } = await supabasePublic().rpc("get_order_status", { p_token: token });
  if (error) return NextResponse.json({ error: "lookup failed" }, { status: 500 });
  if (!data) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}