import { allowed, json, nonce, preflight } from "@/lib/rsvp";
export const dynamic = "force-dynamic";
export function OPTIONS() { return preflight(); }
export async function GET(request: Request) {
  if (!allowed(request)) return json({ error: "Päritolu pole lubatud." }, 403);
  try { return json({ nonce: await nonce(request) }); }
  catch { return json({ error: "Teenuse tõrge." }, 503); }
}
