import { NextResponse } from "next/server";
import { writeFile, readFile } from "fs/promises";
import { join } from "path";

// POST /api/upload-qris — admin upload QRIS
export async function POST(req) {
  const apiKey = req.headers.get("x-admin-key");
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { image } = await req.json();
    const path = join("/tmp", "qris.jpg");
    if (!image || image === "") {
      await writeFile(path, Buffer.alloc(0)).catch(() => {});
      return NextResponse.json({ ok: true });
    }
    if (!image.startsWith("data:image/")) {
      return NextResponse.json({ error: "Format tidak valid" }, { status: 400 });
    }
    const buf = Buffer.from(image.split(",")[1], "base64");
    if (buf.length > 200 * 1024) {
      return NextResponse.json({ error: "Maks 200KB" }, { status: 400 });
    }
    await writeFile(path, buf);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// GET /api/upload-qris — public, serve QRIS image
export async function GET() {
  try {
    const buf = await readFile(join("/tmp", "qris.jpg"));
    if (buf.length === 0) return new NextResponse(null, { status: 404 });
    return new NextResponse(buf, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
