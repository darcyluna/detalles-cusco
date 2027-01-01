import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { actualizarIdea } from "@/lib/ideas";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Tu sesión se cerró." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "No se entendió el cambio." }, { status: 400 });
  const ok = await actualizarIdea((await params).codigo, body as Record<string, unknown>);
  return NextResponse.json(ok ? { ok } : { error: "No encontramos esa idea." }, { status: ok ? 200 : 404 });
}
