import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// In-memory rate limiter
const hits = new Map();
function rateLimit(ip, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  const entry = hits.get(ip) || { count: 0, reset: now + windowMs };
  if (now > entry.reset) { entry.count = 0; entry.reset = now + windowMs; }
  entry.count++;
  hits.set(ip, entry);
  return entry.count <= limit;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now > v.reset) hits.delete(k); }, 120_000);

export async function middleware(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const path = req.nextUrl.pathname;
  let res = NextResponse.next();

  // Skip session refresh for API, static, auth routes
  const isPage = !path.startsWith("/api/") && !path.startsWith("/auth/") && !path.startsWith("/_next/") && !path.startsWith("/scan") && !path.startsWith("/offline");

  // Refresh Supabase session only on page routes
  if (isPage) {
    const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => req.cookies.getAll().map(c => ({ name: c.name, value: c.value })),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, ...opts }) => res.cookies.set(name, value, { ...opts, sameSite: "lax", secure: true }));
        },
      },
    }
  );
  const { data: { session } } = await supabase.auth.getSession();
  }

  // Security headers
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-XSS-Protection", "1; mode=block");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), interest-cohort=()");
  res.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self'; frame-src 'self' https://www.google.com; connect-src 'self' https://*.supabase.co https://accounts.google.com");

  // Rate limit API routes
  if (path.startsWith("/api/admin") && !rateLimit(ip, 100, 60_000)) return new NextResponse("Too many requests", { status: 429 });
  if (path.startsWith("/api/chat") && !rateLimit(ip, 20, 60_000)) return new NextResponse("Too many requests", { status: 429 });
  if (path.startsWith("/api/orders") && !rateLimit(ip, 100, 60_000)) return new NextResponse("Too many requests", { status: 429 });
  if (path.startsWith("/api/") && !rateLimit(ip, 300, 60_000)) return new NextResponse("Too many requests", { status: 429 });

  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.json|icon-).*)"] };
