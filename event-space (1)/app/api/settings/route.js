import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

// GET /api/settings — rebuild event cache, check for special "__qris__" event
export async function GET() {
  const supabase = createServiceClient();
  // Try reading from events table where deskripsi = '__QRIS__'
  const { data } = await supabase.from("events").select("image").eq("deskripsi", "__QRIS__").limit(1);
  const qris = data?.[0]?.image || null;
  return NextResponse.json({ qris: qris && qris.startsWith("http") ? qris : null });
}

// PUT /api/settings — save QRIS URL as a special event record
export async function PUT(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { value } = await req.json();
  const supabase = createServiceClient();

  // Delete old QRIS record
  await supabase.from("events").delete().eq("deskripsi", "__QRIS__");

  // Insert new QRIS record
  if (value && value.trim()) {
    await supabase.from("events").insert({
      id: "qr-" + Date.now(),
      nama: "QRIS Payment",
      kategori: "Lainnya",
      tanggal: "",
      jam: "",
      lokasi: "",
      kota: "",
      deskripsi: "__QRIS__",
      image: String(value).trim(),
      tickets: [],
      published: false,
    });
  }

  return NextResponse.json({ ok: true });
}
