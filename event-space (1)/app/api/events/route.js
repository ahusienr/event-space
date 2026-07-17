import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { sanitize } from "@/lib/sanitize";

const supabase = () => createServiceClient();

// GET /api/events — always fresh, no cache
export async function GET() {
  const { data } = await supabase().from("events").select("*");
  const events = (data || []).filter(e => e.deskripsi !== "__QRIS__" && e.nama !== "QRIS");
  return NextResponse.json(events, {
    headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
  });
}

// POST /api/events — admin only
export async function POST(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const nama = sanitize(body.nama);
  const tanggal = sanitize(body.tanggal);
  const lokasi = sanitize(body.lokasi);
  if (!nama || !tanggal || !lokasi) return NextResponse.json({ error: "Nama, tanggal, lokasi wajib" }, { status: 400 });

  const event = {
    id: "ev" + Math.random().toString(36).slice(2, 8),
    nama,
    kategori: sanitize(body.kategori) || "Musik",
    tanggal,
    jam: sanitize(body.jam) || "19:00",
    lokasi,
    kota: sanitize(body.kota) || "Bekasi",
    deskripsi: sanitize(body.deskripsi),
    image: body.image || null,
    published: body.published !== false,
    tickets: (body.tickets || [{ nama: "Reguler", harga: 0, kuota: 100 }]).map(t => ({
      id: "t" + Math.random().toString(36).slice(2, 6),
      nama: sanitize(t.nama) || "Reguler",
      harga: parseInt(t.harga) || 0,
      kuota: parseInt(t.kuota) || 100,
    })),
  };

  await supabase().from("events").insert(event);
  return NextResponse.json(event, { status: 201 });
}

// DELETE /api/events — admin only
export async function DELETE(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "ID wajib" }, { status: 400 });
  await supabase().from("events").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}

// PUT /api/events — admin only
export async function PUT(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "ID wajib" }, { status: 400 });
  for (const k of ["nama", "kategori", "tanggal", "jam", "lokasi", "kota", "deskripsi"]) {
    if (body[k]) body[k] = sanitize(body[k]);
  }
  await supabase().from("events").update(body).eq("id", body.id);
  return NextResponse.json({ ok: true });
}
