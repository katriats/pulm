import { authenticated, login, logout, reply, sameOrigin } from "@/lib/admin";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  return reply({ authenticated: await authenticated(request) });
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "Päritolu pole lubatud." }, 403);
  try {
    const raw = await request.text();
    if (raw.length > 1024) return reply({ error: "Vigane päring." }, 400);
    const input = JSON.parse(raw);
    if (!input || typeof input !== "object") return reply({ error: "Vigane päring." }, 400);
    return await login(request, input);
  } catch { return reply({ error: "Sisselogimine ebaõnnestus." }, 503); }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "Päritolu pole lubatud." }, 403);
  return logout();
}
