import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

// POST /api/email-ticket — kirim e-tiket via email
export async function POST(req) {
  try {
    const body = await req.json();
    const { kode, tiket } = body;

    if (!kode || !tiket) {
      return NextResponse.json({ error: "Data tiket tidak lengkap" }, { status: 400 });
    }

    // Cari order yang memiliki tiket dengan kode ini
    const supabase = createServiceClient();
    const { data: orders } = await supabase.from("orders").select("*");

    let order = null;
    for (const o of orders || []) {
      const tiketFound = (o.tiket || []).find((t) => t.kode === kode);
      if (tiketFound) { order = o; break; }
    }

    if (!order) {
      return NextResponse.json({ error: "Tiket tidak ditemukan" }, { status: 404 });
    }

    // Di production, gunakan email service (Resend, SendGrid, dll).
    // Untuk saat ini kita log dan return success — email dikirim secara simulasi.
    console.log(`[EMAIL-TICKET] Mengirim tiket ${kode} ke ${order.email}`);
    console.log(`[EMAIL-TICKET] Event: ${tiket.event}, Jenis: ${tiket.jenis}`);

    // TODO: Integrasi email service sesungguhnya — contoh:
    // await sendEmail({
    //   to: order.email,
    //   subject: `E-Tiket Event Space — ${tiket.event}`,
    //   html: `<h2>${tiket.event}</h2><p>Kode: ${kode}</p>...`
    // });

    return NextResponse.json({
      ok: true,
      message: `E-tiket dikirim ke ${order.email}`,
      email: order.email,
    });
  } catch (err) {
    console.error("[EMAIL-TICKET] Error:", err);
    return NextResponse.json({ error: "Gagal mengirim email" }, { status: 500 });
  }
}
