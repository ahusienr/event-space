/**
 * Simple input sanitizer — strips HTML tags and trims.
 * React JSX auto-escapes, but this is defense-in-depth for stored data
 * that might be consumed outside React context.
 */
export function sanitize(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/<[^>]*>/g, "")   // strip HTML tags
    .replace(/[<>]/g, "")       // strip angle brackets
    .trim()
    .slice(0, 5000);            // max length
}

export function sanitizeEmail(str) {
  if (typeof str !== "string") return "";
  return str.replace(/[<>]/g, "").trim().slice(0, 254).toLowerCase();
}

export function sanitizeAll(obj) {
  if (typeof obj !== "object" || obj === null) return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string") out[k] = sanitize(v);
    else if (Array.isArray(v)) out[k] = v.map((i) => (typeof i === "string" ? sanitize(i) : i));
    else out[k] = v;
  }
  return out;
}
