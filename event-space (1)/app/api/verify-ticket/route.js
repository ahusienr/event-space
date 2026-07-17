import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

// POST /api/verify-ticket — verifikasi tiket untuk check-in
export async function POST(req) {
  try {
    const { code } = await req.json();
    if (!code || typeof code !== "string") {
      return NextResponse.json({ ok: false, error: "Kode tiket wajib diisi" }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    const supabase = createServiceClient();
    const { data: orders } = await supabase.from("orders").select("*");

    // Cari tiket berdasarkan kode
    let foundOrder = null;
    let foundTicket = null;
    let foundIndex = -1;

    for (const order of orders || []) {
      const tickets = order.tiket || [];
      for (let i = 0; i < tickets.length; i++) {
        if (tickets[i].kode === cleanCode) {
          foundOrder = order;
          foundTicket = tickets[i];
          foundIndex = i;
          break;
        }
      }
      if (foundTicket) break;
    }

    if (!foundTicket) {
      return NextResponse.json({
        ok: false,
        error: "Kode tiket tidak ditemukan. Pastikan kode benar.",
      }, { status: 404 });
    }

    // Cek apakah sudah di-check-in
    if (foundTicket.checkedIn) {
      return NextResponse.json({
        ok: false,
        error: `Tiket sudah di-check-in pada ${foundTicket.checkedInAt || "sebelumnya"}.`,
        tiket: foundTicket,
      });
    }

    // Tandai sebagai checked-in
    const updatedTickets = [...foundOrder.tiket];
    updatedTickets[foundIndex] = {
      ...foundTicket,
      checkedIn: true,
      checkedInAt: new Date().toLocaleString("id-ID"),
    };

    await supabase.from("orders").update({ tiket: updatedTickets }).eq("id", foundOrder.id);

    return NextResponse.json({
      ok: true,
      message: "Check-in berhasil!",
      tiket: { ...updatedTickets[foundIndex] },
    });
  } catch (err) {
    console.error("[VERIFY-TICKET] Error:", err);
    return NextResponse.json({ ok: false, error: "Gagal memverifikasi tiket" }, { status: 500 });
  }
}
