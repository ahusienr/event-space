import { NextResponse } from "next/server";
import { getCollection } from "@/lib/db";

// POST /api/chat — proxy ke Anthropic API, API key aman di server
export async function POST(req) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      content: [{ type: "text", text: "Asisten AI belum dikonfigurasi. Tambahkan ANTHROPIC_API_KEY di environment variables." }],
    });
  }

  const { messages } = await req.json();
  const events = await getCollection("events");

  const katalog = events.map((e) => ({
    nama: e.nama, kategori: e.kategori, tanggal: e.tanggal, jam: e.jam,
    lokasi: e.lokasi + ", " + e.kota, gratis: e.gratis,
    tiket: e.tickets?.map((t) =>
      `${t.nama} ${t.harga === 0 ? "gratis" : "Rp" + t.harga.toLocaleString("id-ID")} (sisa ${t.kuota})`
    ).join("; "),
  }));

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: `Kamu asisten platform ticketing "Event Space" (Indonesia). Jawab singkat, ramah, dalam bahasa Indonesia. Bantu user menemukan event, jelaskan cara beli (pilih tiket → keranjang → checkout → bayar via QRIS/VA BCA/Mandiri/SeaBank/DANA/OVO/GoPay/ShopeePay → e-ticket QR), dan jawab pertanyaan umum. Katalog event saat ini: ${JSON.stringify(katalog)}. Jika ditanya di luar topik event, arahkan kembali dengan sopan.`,
        messages,
      }),
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({
      content: [{ type: "text", text: "Gagal menghubungi asisten AI. Coba lagi nanti." }],
    });
  }
}
