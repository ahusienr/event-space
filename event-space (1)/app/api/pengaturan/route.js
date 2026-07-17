import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const HEADERS = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };

// GET /api/pengaturan — public
export async function GET() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/pengaturan?select=*`, { headers: HEADERS });
    const data = await res.json();
    const config = {};
    (data || []).forEach((r) => { config[r.key] = r.value; });
    return NextResponse.json(config, {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch {
    return NextResponse.json({});
  }
}

// PUT /api/pengaturan — admin only
export async function PUT(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await req.json();
  for (const { key, value } of items) {
    if (!key) continue;
    // Delete existing then insert (bypass upsert issue)
    await fetch(`${SUPABASE_URL}/rest/v1/pengaturan?key=eq.${encodeURIComponent(key)}`, {
      method: "DELETE", headers: HEADERS,
    });
    await fetch(`${SUPABASE_URL}/rest/v1/pengaturan`, {
      method: "POST",
      headers: { ...HEADERS, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ key, value: String(value) }),
    });
  }
  return NextResponse.json({ ok: true });
}
