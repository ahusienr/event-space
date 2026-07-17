import { NextResponse } from "next/server";
import { getAll } from "@/lib/db";

// GET /api/admin — dashboard ringkasan (admin only)
export async function GET(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { events, orders, users } = await getAll();
  const pendapatan = orders.reduce((a, o) => a + (o.total || 0), 0);
  const tiketTerjual = orders.reduce((a, o) => a + (o.tiket?.length || 0), 0);

  return NextResponse.json({
    events,
    orders,
    users,
    stats: {
      pendapatan,
      tiketTerjual,
      totalPesanan: orders.length,
      eventAktif: events.length,
      totalUser: users.length,
    },
  });
}
