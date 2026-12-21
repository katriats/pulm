import { env } from "cloudflare:workers";
import { bindings, sign, withinLimit } from "@/lib/rsvp";

const cookieName = "__Host-pulm_admin";
const lifetime = 4 * 60 * 60;
const origin = "https://pulm-rsvp-2027.stoutdart257.chatgpt.site";
export const adminHeaders = { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff" };
export function reply(data: unknown, status = 200, cookie?: string) {
  return new Response(JSON.stringify(data), { status, headers: { ...adminHeaders, ...(cookie ? { "Set-Cookie": cookie } : {}) } });
}
export function sameOrigin(request: Request) {
  return request.headers.get("Origin") === origin && (request.headers.get("Content-Type") || "").startsWith("application/json");
}
function password() { return (env as unknown as { ADMIN_PASSWORD?: string }).ADMIN_PASSWORD || ""; }
async function equal(a: string, b: string) {
  const x = await sign("compare|" + a), y = await sign("compare|" + b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}
function cookie(value: string, age: number) {
  return cookieName + "=" + value + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + age;
}
export async function login(request: Request, input: { username?: unknown; password?: unknown }) {
  if (!await withinLimit(request, "admin-login", 5)) return reply({ error: "Liiga palju katseid. Proovi hiljem uuesti." }, 429);
  const expected = password();
  if (!expected || input.username !== "admin" || typeof input.password !== "string" ||
      input.password.length > 200 || !await equal(input.password, expected)) {
    return reply({ error: "Vale kasutajatunnus või parool." }, 401);
  }
  const payload = Math.floor(Date.now() / 1000 + lifetime) + "." + crypto.randomUUID();
  const signature = await sign("admin-session|" + expected + "|" + payload);
  return reply({ ok: true }, 200, cookie(payload + "." + signature, lifetime));
}
export function logout() { return reply({ ok: true }, 200, cookie("", 0)); }
export async function authenticated(request: Request) {
  const value = (request.headers.get("Cookie") || "").split(";").map(v => v.trim())
    .find(v => v.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  if (!value || !password()) return false;
  const parts = value.split(".");
  if (parts.length !== 3 || !/^\d{10}$/.test(parts[0]) || !/^[a-f0-9-]{36}$/.test(parts[1]) ||
      !/^[a-f0-9]{64}$/.test(parts[2]) || Number(parts[0]) <= Date.now() / 1000) return false;
  const expected = await sign("admin-session|" + password() + "|" + parts[0] + "." + parts[1]);
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ parts[2].charCodeAt(i);
  return diff === 0;
}
export function validEntry(input: Record<string, unknown>) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const companionName = input.companionName == null ? "" : typeof input.companionName === "string" ? input.companionName.trim() : null;
  if (!name || name.length > 100 || companionName === null || companionName.length > 100 ||
      /[\u0000-\u001f]/.test(name + companionName) || !["yes", "no"].includes(String(input.attendance))) return null;
  return { name, companionName: companionName || null, attendance: String(input.attendance) };
}
export function validId(id: unknown): id is string {
  return typeof id === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id);
}
export async function loadResponses() {
  const { db } = bindings();
  return (await db.prepare("SELECT id, name, companion_name AS companionName, attendance, submitted_at AS submittedAt FROM responses ORDER BY submitted_at, id").all()).results
    .map((row: Record<string, unknown>) => ({ id: row.id, name: row.name, ...(row.companionName ? { companionName: row.companionName } : {}), attendance: row.attendance, submittedAt: row.submittedAt }));
}
export function githubToken() { return (env as unknown as { GITHUB_RSVP_TOKEN?: string }).GITHUB_RSVP_TOKEN; }
