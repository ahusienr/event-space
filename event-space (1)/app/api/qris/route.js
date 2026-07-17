import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// GET /api/qris — public
export async function GET() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/events?deskripsi=eq.__QRIS__&limit=1`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    const data = await res.json();
    const qris = data?.[0]?.image;
    return NextResponse.json({ qris: qris && qris.match(/^https?:/) ? qris : null });
  } catch {
    return NextResponse.json({ qris: null });
  }
}

// POST /api/qris — admin save
export async function POST(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { value } = await req.json();

  // Delete old
  await fetch(`${SUPABASE_URL}/rest/v1/events?deskripsi=eq.__QRIS__`, {
    method: "DELETE",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });

  if (value && value.trim()) {
    // Insert new
    await fetch(`${SUPABASE_URL}/rest/v1/events`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        id: "qr" + Date.now(),
        nama: "QRIS", kategori: "Lainnya", tanggal: "-", jam: "-", lokasi: "-", kota: "-",
        deskripsi: "__QRIS__", image: value.trim(), tickets: [], published: false,
      }),
    });
  }

  return NextResponse.json({ ok: true });
}
