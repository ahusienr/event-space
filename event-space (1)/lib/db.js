/**
 * Database — Supabase PostgreSQL.
 */
import { createServiceClient } from "@/lib/supabase/service";

const SEED = [
  { id: "ev1", nama: "Senja Fest 2026", kategori: "Musik", tanggal: "Sab, 22 Agu 2026", jam: "15.00 WIB", lokasi: "Summarecon Mall Bekasi", kota: "Bekasi", gratis: false, image: null, published: true, deskripsi: "Festival musik senja dengan 12 penampil lintas genre, food market lokal, dan area komunitas.", tickets: [{ id: "t1", nama: "Presale 1", harga: 150000, kuota: 24 }, { id: "t2", nama: "Reguler", harga: 225000, kuota: 200 }, { id: "t3", nama: "VIP", harga: 450000, kuota: 0 }] },
  { id: "ev2", nama: "Meetup React Indonesia", kategori: "Teknologi", tanggal: "Min, 30 Agu 2026", jam: "10.00 WIB", lokasi: "Kota Harapan Indah", kota: "Bekasi", gratis: true, image: null, published: true, deskripsi: "Meetup komunitas developer React se-Jabodetabek. 3 sesi talk, lightning talks, dan networking.", tickets: [{ id: "t1", nama: "Umum", harga: 0, kuota: 80 }] },
  { id: "ev3", nama: "Kelas Baking Weekend", kategori: "Hobi", tanggal: "Sab, 5 Sep 2026", jam: "09.00 WIB", lokasi: "Grand Galaxy Park", kota: "Bekasi", gratis: false, image: null, published: true, deskripsi: "Belajar bikin sourdough dan pastry dasar bareng chef profesional. Semua bahan disediakan.", tickets: [{ id: "t1", nama: "Peserta", harga: 275000, kuota: 16 }] },
  { id: "ev4", nama: "Digital Creator Summit", kategori: "Bisnis", tanggal: "Min, 6 Sep 2026", jam: "09.30 WIB", lokasi: "JCC Senayan", kota: "Jakarta", gratis: false, image: null, published: true, deskripsi: "Konferensi untuk content creator dan brand: monetisasi, personal branding, dan tren platform 2026.", tickets: [{ id: "t1", nama: "Early bird", harga: 250000, kuota: 50 }, { id: "t2", nama: "Reguler", harga: 400000, kuota: 300 }] },
  { id: "ev5", nama: "Fun Run Bekasi 5K", kategori: "Olahraga", tanggal: "Min, 13 Sep 2026", jam: "06.00 WIB", lokasi: "Stadion Patriot", kota: "Bekasi", gratis: false, image: null, published: true, deskripsi: "Lari santai 5K keliling kota, dapat jersey, medali finisher, dan refreshment.", tickets: [{ id: "t1", nama: "Runner", harga: 185000, kuota: 500 }] },
];

async function ensureSeed(supabase) {
  const { count } = await supabase.from("events").select("*", { count: "exact", head: true });
  if (count === 0) {
    for (const ev of SEED) await supabase.from("events").insert(ev);
  }
}

export async function getCollection(name) {
  const supabase = createServiceClient();
  if (!supabase) return name === "events" ? SEED : [];
  await ensureSeed(supabase);
  const { data } = await supabase.from(name).select("*");
  const result = data || [];
  if (name === "events") return result.filter(e => e.deskripsi !== "__QRIS__" && e.nama !== "QRIS");
  return result;
}

export async function setCollection(name, data) {
  const supabase = createServiceClient();
  if (!supabase || !data.length) return;
  await supabase.from(name).delete().neq("id", "__never__");
  for (let i = 0; i < data.length; i += 50) {
    await supabase.from(name).upsert(data.slice(i, i + 50), { onConflict: "id" });
  }
}

export async function getAll() {
  const supabase = createServiceClient();
  if (!supabase) return { events: SEED, orders: [], users: [] };
  await ensureSeed(supabase);
  const [eventsRaw, orders, users] = await Promise.all([
    supabase.from("events").select("*").then(r => r.data || []),
    supabase.from("orders").select("*").then(r => r.data || []),
    supabase.from("users").select("*").then(r => r.data || []),
  ]);
  const events = eventsRaw.filter(e => e.deskripsi !== "__QRIS__" && e.nama !== "QRIS");
  return { events, orders, users };
}
