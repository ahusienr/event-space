import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { sanitize, sanitizeEmail } from "@/lib/sanitize";

const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

// GET /api/orders — admin: semua pesanan
export async function GET(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = createServiceClient();
  const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  return NextResponse.json(data || []);
}

// POST /api/orders — buat pesanan baru (checkout) → status Pending
export async function POST(req) {
  const body = await req.json();
  const nama = sanitize(body.nama);
  const email = sanitizeEmail(body.email);
  const metode = sanitize(body.metode);
  const items = body.items;

  if (!nama || !email || !metode || !items?.length) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Format email tidak valid" }, { status: 400 });
  }
  for (const item of items) {
    if (!item.eventId || !item.ticketId || !item.qty || item.qty < 1 || item.qty > 10) {
      return NextResponse.json({ error: "Data tiket tidak valid" }, { status: 400 });
    }
  }

  const supabase = createServiceClient();
  const { data: events } = await supabase.from("events").select("*");
  let totalHarga = 0;
  const orderItems = [];
  const tiketList = [];

  for (const item of items) {
    const ev = events.find((e) => e.id === item.eventId);
    if (!ev) return NextResponse.json({ error: "Event tidak ditemukan" }, { status: 400 });
    const t = ev.tickets.find((tk) => tk.id === item.ticketId);
    if (!t) return NextResponse.json({ error: "Tiket tidak ditemukan" }, { status: 400 });
    if (t.kuota < item.qty) return NextResponse.json({ error: `Kuota ${t.nama} tidak cukup` }, { status: 400 });

    const sub = t.harga * item.qty;
    totalHarga += sub;
    orderItems.push({ event: ev.nama, jenis: t.nama, qty: item.qty, sub });

    for (let i = 0; i < item.qty; i++) {
      tiketList.push({
        kode: "ES-" + uid() + "-" + uid(),
        event: ev.nama, jenis: t.nama,
        tanggal: ev.tanggal, jam: ev.jam,
        lokasi: ev.lokasi + ", " + ev.kota,
        pemilik: nama,
      });
    }
    t.kuota -= item.qty;
    await supabase.from("events").update({ tickets: ev.tickets }).eq("id", ev.id);
  }

  const biayaLayanan = 5000 * items.reduce((a, it) => a + it.qty, 0);
  const total = totalHarga + biayaLayanan;

  const order = {
    id: "ORD-" + uid(), nama, email, metode,
    items: orderItems, total, status: "Pending",
    waktu: new Date().toLocaleString("id-ID"), tiket: tiketList,
  };

  await supabase.from("orders").insert(order);

  // Send "menunggu konfirmasi" email
  try { await sendEmail(order, "pending"); } catch {}

  return NextResponse.json(order, { status: 201 });
}

// PUT /api/orders — admin konfirmasi pembayaran
export async function PUT(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, status } = await req.json();
  if (!id) return NextResponse.json({ error: "ID wajib" }, { status: 400 });

  const supabase = createServiceClient();
  const newStatus = status || "Lunas";

  // Get order data first
  const { data: orders } = await supabase.from("orders").select("*").eq("id", id);
  if (!orders?.length) return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });

  await supabase.from("orders").update({ status: newStatus }).eq("id", id);
  const order = { ...orders[0], status: newStatus };

  // Send confirmation email if Lunased
  if (newStatus === "Lunas") {
    try { await sendEmail(order, "confirmed"); } catch {}
  }

  return NextResponse.json({ ok: true, order });
}

// ─── Email helpers ───
async function sendEmail(order, type) {
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.default.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  const tiketRows = (order.tiket || []).map((t) =>
    `<div style="border:1px solid #EAE3DA;border-radius:12px;padding:16px;margin-bottom:12px;background:#faf8f5">
      <h3 style="margin:0 0 4px;color:#D85A30">${t.event}</h3>
      <p style="margin:2px 0;font-size:13px">🎫 ${t.jenis} | 🎟 Kode: <b style="font-family:monospace;font-size:15px">${t.kode}</b></p>
      <p style="margin:2px 0;font-size:13px">📅 ${t.tanggal} · ${t.jam}</p>
      <p style="margin:2px 0;font-size:13px">📍 ${t.lokasi}</p>
      <p style="margin:2px 0;font-size:13px">👤 ${t.pemilik || order.nama}</p>
    </div>`
  ).join("");

  // QR code images for confirmed email
  const qrImages = (order.tiket || []).map((t) =>
    `<div style="text-align:center;margin-bottom:14px">
      <p style="margin:0 0 4px;font-size:11px;color:#999;font-weight:700">SCAN QR — ${t.kode}</p>
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(t.kode)}" alt="QR ${t.kode}" width="140" height="140" style="border:2px solid #EAE3DA;border-radius:12px;display:block;margin:0 auto" />
    </div>`
  ).join("");

  if (type === "pending") {
    const html = `
      <div style="max-width:560px;margin:0 auto;font-family:sans-serif">
        <div style="background:linear-gradient(135deg,#92400E,#D85A30);padding:24px;border-radius:16px 16px 0 0;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">⏳ Menunggu Konfirmasi</h1>
          <p style="color:#FED7AA;margin:6px 0 0;font-size:14px">Order #${order.id}</p>
        </div>
        <div style="background:#fff;padding:24px;border:1px solid #EAE3DA;border-top:0;border-radius:0 0 16px 16px">
          <p style="margin:0 0 16px;font-size:14px">Halo <b>${order.nama}</b>, pesanan kamu sudah diterima dan menunggu verifikasi admin.</p>
          <div style="background:#FEF3C7;color:#92400E;padding:14px;border-radius:12px;text-align:center;margin:16px 0">
            <p style="margin:0;font-size:13px;font-weight:700">Status: Menunggu Konfirmasi</p>
            <p style="margin:4px 0 0;font-size:12px">Admin akan memverifikasi pembayaran kamu. E-ticket akan dikirim setelah pembayaran dikonfirmasi.</p>
          </div>
          <div style="background:#D85A30;color:#fff;padding:14px;border-radius:12px;text-align:center;margin-top:16px">
            <p style="margin:0;font-size:12px;opacity:0.8">Total pembayaran</p>
            <p style="margin:4px 0 0;font-size:22px;font-weight:800">Rp ${order.total.toLocaleString("id-ID")}</p>
          </div>
          <p style="margin:16px 0 0;font-size:12px;color:#999;text-align:center">Event Space — © 2026</p>
        </div>
      </div>`;
    await transporter.sendMail({
      from: `"Event Space" <${process.env.EMAIL_USER}>`,
      to: order.email,
      subject: `⏳ Pesanan Diterima — Order #${order.id}`,
      html,
    });
  } else if (type === "confirmed") {
    const html = `
      <div style="max-width:560px;margin:0 auto;font-family:sans-serif">
        <div style="background:linear-gradient(135deg,#4A1B0C,#D85A30);padding:24px;border-radius:16px 16px 0 0;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">🎉 Pembayaran Dikonfirmasi!</h1>
          <p style="color:#FED7AA;margin:6px 0 0;font-size:14px">Order #${order.id}</p>
        </div>
        <div style="background:#fff;padding:24px;border:1px solid #EAE3DA;border-top:0;border-radius:0 0 16px 16px">
          <p style="margin:0 0 16px;font-size:14px">Halo <b>${order.nama}</b>, pembayaran kamu sudah dikonfirmasi oleh admin. Berikut e-ticket kamu:</p>
          ${qrImages}
          ${tiketRows}
          <div style="background:#D85A30;color:#fff;padding:14px;border-radius:12px;text-align:center;margin-top:16px">
            <p style="margin:0;font-size:12px;opacity:0.8">Total pembayaran</p>
            <p style="margin:4px 0 0;font-size:22px;font-weight:800">Rp ${order.total.toLocaleString("id-ID")}</p>
          </div>
          <p style="margin:16px 0 0;font-size:12px;color:#999;text-align:center">Event Space — © 2026</p>
        </div>
      </div>`;
    await transporter.sendMail({
      from: `"Event Space" <${process.env.EMAIL_USER}>`,
      to: order.email,
      subject: `✅ Pembayaran Dikonfirmasi — E-Ticket #${order.id}`,
      html,
    });
  }
}
