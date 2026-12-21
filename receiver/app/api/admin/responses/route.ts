import { authenticated, githubToken, loadResponses, reply, sameOrigin, validEntry, validId } from "@/lib/admin";
import { bindings } from "@/lib/rsvp";
import { publishSnapshot } from "@/lib/github-rsvp.mjs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  if (!await authenticated(request)) return reply({ error: "Logi sisse." }, 401);
  try { return reply({ responses: await loadResponses() }); }
  catch { return reply({ error: "Vastuste lugemine ebaõnnestus." }, 503); }
}
async function mutate(request: Request, method: "POST" | "PATCH" | "DELETE") {
  if (!sameOrigin(request)) return reply({ error: "Päritolu pole lubatud." }, 403);
  if (!await authenticated(request)) return reply({ error: "Logi sisse." }, 401);
  try {
    const raw = await request.text();
    if (raw.length > 2048) return reply({ error: "Vigane päring." }, 400);
    let input;
    try { input = JSON.parse(raw); } catch { return reply({ error: "Vigane päring." }, 400); }
    if (!input || typeof input !== "object") return reply({ error: "Vigane päring." }, 400);
    const { db } = bindings();
    let created;
    if (method === "DELETE") {
      if (!validId(input.id)) return reply({ error: "Vigane tunnus." }, 400);
      const result = await db.prepare("DELETE FROM responses WHERE id = ?").bind(input.id).run();
      if (!result.meta.changes) return reply({ error: "Vastust ei leitud." }, 404);
    } else {
      const entry = validEntry(input);
      if (!entry || (method === "PATCH" && !validId(input.id))) return reply({ error: "Kontrolli nime ja osalemisvalikut." }, 400);
      if (method === "POST") {
        created = { id: crypto.randomUUID(), name: entry.name, companionName: entry.companionName,
          attendance: entry.attendance, submittedAt: new Date().toISOString() };
        await db.prepare("INSERT INTO responses (id, name, companion_name, attendance, submitted_at) VALUES (?, ?, ?, ?, ?)")
          .bind(created.id, created.name, created.companionName, created.attendance, created.submittedAt).run();
      } else {
        const result = await db.prepare("UPDATE responses SET name = ?, companion_name = ?, attendance = ? WHERE id = ?")
          .bind(entry.name, entry.companionName, entry.attendance, input.id).run();
        if (!result.meta.changes) return reply({ error: "Vastust ei leitud." }, 404);
      }
    }
    const synced = await publishSnapshot(loadResponses, githubToken());
    return reply({ ok: true, synced, ...(created ? { entry: created } : {}) });
  } catch { return reply({ error: "Muudatuse salvestamine ebaõnnestus." }, 503); }
}
export function POST(request: Request) { return mutate(request, "POST"); }
export function PATCH(request: Request) { return mutate(request, "PATCH"); }
export function DELETE(request: Request) { return mutate(request, "DELETE"); }
