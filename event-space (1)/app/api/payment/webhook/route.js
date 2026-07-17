import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import crypto from "crypto";

export async function POST(req) {
  const body = await req.json();
  const callbackSignature = req.headers.get("x-callback-signature") || "";

  // Verify Tripay signature
  const event = JSON.stringify(body);
  const signature = crypto.createHmac("sha256", process.env.TRIPAY_PRIVATE_KEY || "").update(event).digest("hex");
  if (signature !== callbackSignature) {
    return NextResponse.json({ success: false }, { status: 403 });
  }

  // Tripay statuses: UNPAID, PAID, FAILED, EXPIRED, REFUND
  const { merchant_ref, status, reference } = body;
  if (!merchant_ref) return NextResponse.json({ success: false }, { status: 400 });

  const supabase = createServiceClient();

  if (status === "PAID") {
    await supabase.from("orders").update({ status: "Lunas", tripay_ref: reference }).eq("id", merchant_ref);
  } else if (status === "EXPIRED" || status === "FAILED") {
    await supabase.from("orders").update({ status: "Gagal" }).eq("id", merchant_ref);
  } else if (status === "REFUND") {
    await supabase.from("orders").update({ status: "Refund" }).eq("id", merchant_ref);
  }

  return NextResponse.json({ success: true });
}
