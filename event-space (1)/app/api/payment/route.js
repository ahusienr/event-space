import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { sanitize, sanitizeEmail } from "@/lib/sanitize";
import crypto from "crypto";

const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const API_KEY = process.env.TRIPAY_API_KEY;
const PRIVATE_KEY = process.env.TRIPAY_PRIVATE_KEY;
const MERCHANT = process.env.TRIPAY_MERCHANT_CODE;
const SANDBOX = !API_KEY || API_KEY.startsWith("DEV-");
const BASE = SANDBOX ? "https://tripay.co.id/api-sandbox" : "https://tripay.co.id/api";

function sign(merchantRef, amount) {
  return crypto.createHmac("sha256", PRIVATE_KEY).update(merchant + amount + merchantRef).digest("hex");
}

// GET /api/payment — list payment channels
export async function GET() {
  if (!API_KEY) return NextResponse.json({ error: "Tripay belum dikonfigurasi" }, { status: 500 });
  const res = await fetch(BASE + "/merchant/payment-channel", {
    headers: { Authorization: "Bearer " + API_KEY },
  });
  const data = await res.json();
  return NextResponse.json(data.data || []);
}

// POST /api/payment — create transaction
export async function POST(req) {
  if (!API_KEY || !PRIVATE_KEY || !MERCHANT) {
    return NextResponse.json({ error: "Tripay belum dikonfigurasi" }, { status: 500 });
  }

  const body = await req.json();
  const { nama, email, items, orderId, method } = body;

  if (!nama || !email || !items?.length || !method) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  // Calculate total
  const supabase = createServiceClient();
  const { data: events } = await supabase.from("events").select("*");
  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const ev = events.find((e) => e.id === item.eventId);
    const t = ev?.tickets?.find((tk) => tk.id === item.ticketId);
    if (!ev || !t) return NextResponse.json({ error: "Event/tiket tidak ditemukan" }, { status: 400 });
    if (t.kuota < item.qty) return NextResponse.json({ error: "Kuota tidak cukup" }, { status: 400 });

    const sub = t.harga * item.qty;
    total += sub;
    orderItems.push({ eventId: ev.id, ticketId: t.id, qty: item.qty, nama: ev.nama, jenis: t.nama, harga: t.harga, sub });
  }

  const biayaLayanan = 5000 * items.reduce((a, it) => a + it.qty, 0);
  total += biayaLayanan;

  const signature = sign(orderId, total);

  try {
    const tripayRes = await fetch(BASE + "/transaction/create", {
      method: "POST",
      headers: { Authorization: "Bearer " + API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        method,
        merchant_ref: orderId,
        amount: total,
        customer_name: sanitize(nama),
        customer_email: sanitizeEmail(email),
        order_items: orderItems.map((it) => ({ name: `${it.nama} — ${it.jenis}`, price: it.harga, quantity: it.qty })),
        signature,
      }),
    });

    const data = await tripayRes.json();
    if (!data.success) {
      return NextResponse.json({ error: data.message || "Gagal membuat transaksi" }, { status: 400 });
    }

    // Save pending order
    const order = {
      id: orderId, nama: sanitize(nama), email: sanitizeEmail(email),
      metode: method, items: orderItems, total, status: "Pending",
      waktu: new Date().toLocaleString("id-ID"), tiket: [],
      tripay_ref: data.data.reference,
    };
    await supabase.from("orders").insert(order);

    return NextResponse.json({ success: true, data: data.data });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
