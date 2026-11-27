import { NextResponse } from "next/server";

/**
 * Free Supabase projects pause after a week without traffic. A daily cron
 * (vercel.json) hits this route, which makes one tiny read.
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("Unauthorized", { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ ok: false, reason: "Supabase is not configured" }, { status: 200 });
  const res = await fetch(`${url}/rest/v1/rsvp_counts?select=event&limit=1`, { headers: { apikey: key, authorization: `Bearer ${key}` }, cache: "no-store" });
  return NextResponse.json({ ok: res.ok, status: res.status, at: new Date().toISOString() });
}
