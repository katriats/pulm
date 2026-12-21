import { env } from "cloudflare:workers";
import { notifyAttending } from "@/lib/rsvp-email.mjs";
import { publishSnapshot } from "@/lib/github-rsvp.mjs";
import { githubToken, loadResponses } from "@/lib/admin";
import { allowed, bindings, json, preflight, verify, withinLimit } from "@/lib/rsvp";
export const dynamic = "force-dynamic";
export function OPTIONS() { return preflight(); }

// Export only the fields needed for attendance.
export async function GET() {
  try {
    const { db } = bindings();
    const result = await db.prepare("SELECT id, name, companion_name AS companionName, attendance, submitted_at AS submittedAt FROM responses ORDER BY submitted_at, id").all();
    return json({ responses: result.results });
  } catch { return json({ error: "Eksport ebaõnnestus." }, 503); }
}
export async function POST(request: Request) {
  if (!allowed(request)) return json({ error: "Päritolu pole lubatud." }, 403);
  if (!(request.headers.get("Content-Type") || "").toLowerCase().startsWith("application/json")) return json({ error: "Vigane vorming." }, 415);
  if (Number(request.headers.get("Content-Length") || 0) > 2048) return json({ error: "Vastus on liiga pikk." }, 413);
  try {
    if (!await withinLimit(request)) return json({ error: "Proovi hiljem uuesti." }, 429);
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 2048) return json({ error: "Vastus on liiga pikk." }, 413);
    let input;
    try { input = JSON.parse(raw); } catch { return json({ error: "Vigane vastus." }, 400); }
    if (!input || !await verify(request, input.nonce)) return json({ error: "Vorm aegus. Proovi uuesti." }, 403);
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const companionName = input.companionName == null ? "" : typeof input.companionName === "string" ? input.companionName.trim() : null;
    if (companionName === null || companionName.length > 100 || /[\u0000-\u001f]/.test(companionName)) {
      return json({ error: "Kontrolli kaaslase nime." }, 400);
    }
    if (!name || name.length > 100 || /[\u0000-\u001f]/.test(name) ||
      !["yes", "no"].includes(input.attendance) ||
      typeof input.id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(input.id)) {
      return json({ error: "Kontrolli nime ja osalemisvalikut." }, 400);
    }
    const { db } = bindings();
    const inserted = await db.prepare("INSERT OR IGNORE INTO responses (id, name, companion_name, attendance, submitted_at) VALUES (?, ?, ?, ?, ?)")
      .bind(input.id, name, companionName || null, input.attendance, new Date().toISOString()).run();
    if (inserted.meta.changes && input.attendance === "yes") {
      const settings = env as unknown as { RSVP_RELAY_URL?: string; RSVP_RELAY_SECRET?: string };
      await notifyAttending({ id: input.id, name, companionName, attendance: input.attendance }, {
        url: settings.RSVP_RELAY_URL, secret: settings.RSVP_RELAY_SECRET
      });
    }
    const synced = await publishSnapshot(loadResponses, githubToken());
    return json({ ok: true, synced });
  } catch { return json({ error: "Salvestamine ebaõnnestus." }, 503); }
}
