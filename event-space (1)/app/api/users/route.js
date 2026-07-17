import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { sanitize, sanitizeEmail } from "@/lib/sanitize";

// POST /api/users — simpan/update profil user
export async function POST(req) {
  const body = await req.json();
  const provider = sanitize(body.provider);
  const nama = sanitize(body.nama);
  const email = sanitizeEmail(body.email);
  const telp = sanitize(body.telp);
  const alamat = sanitize(body.alamat);
  const whatsapp = sanitize(body.whatsapp);
  const birthDate = sanitize(body.birthDate);
  const gender = sanitize(body.gender);
  const city = sanitize(body.city);

  if (!provider) {
    return NextResponse.json({ error: "Provider wajib diisi" }, { status: 400 });
  }

  const uid = email || ("user-" + Math.random().toString(36).slice(2, 8));
  const user = { uid, provider, nama, email, telp, alamat, whatsapp, birthDate, gender, city };

  const supabase = createServiceClient();
  if (supabase) {
    const { error } = await supabase.from("users").upsert(user, { onConflict: "uid" });
    if (error) {
      console.error("Save user error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json(user);
}
