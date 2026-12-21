import { env } from "cloudflare:workers";

const origin = "https://katriats.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
  "Vary": "Origin"
};

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers });
}
export function allowed(request: Request) {
  return request.headers.get("Origin") === origin;
}
export function bindings() {
  const values = env as unknown as Cloudflare.Env;
  if (!values.DB || !values.RSVP_SIGNING_KEY) throw new Error("Seadistus puudub");
  return { db: values.DB, key: values.RSVP_SIGNING_KEY };
}
export async function sign(value: string) {
  const { key } = bindings();
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(value));
  return Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, "0")).join("");
}
function ip(request: Request) {
  return request.headers.get("CF-Connecting-IP") || "unknown";
}
export async function nonce(request: Request) {
  const payload = Date.now() + "." + crypto.randomUUID();
  return payload + "." + await sign(payload + "|" + ip(request));
}
export async function verify(request: Request, token: unknown) {
  if (typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3 || !/^\d{13}$/.test(parts[0]) || !/^[a-f0-9-]{36}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
  const age = Date.now() - Number(parts[0]);
  if (age < 0 || age > 15 * 60 * 1000) return false;
  const expected = await sign(parts[0] + "." + parts[1] + "|" + ip(request));
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ parts[2].charCodeAt(i);
  return diff === 0;
}
export async function withinLimit(request: Request, scope = "rsvp", limit = 12) {
  const { db } = bindings();
  const minute = Math.floor(Date.now() / 60000);
  const bucket = await sign("rate|" + scope + "|" + ip(request) + "|" + minute);
  const row = await db.prepare("INSERT INTO limits (bucket, count, expires) VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET count = count + 1 RETURNING count")
    .bind(bucket, (minute + 2) * 60000).first<{count: number}>();
  await db.prepare("DELETE FROM limits WHERE expires < ?").bind(Date.now()).run();
  return !!row && row.count <= limit;
}
export function preflight() {
  return new Response(null, { status: 204, headers });
}
