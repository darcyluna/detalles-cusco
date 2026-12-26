import { NextRequest, NextResponse } from "next/server";
import { exchangeAccessLink, TALLER_COOKIE, TALLER_SESSION_SECONDS } from "@/lib/taller-auth";

/** Cambia el enlace que mandó darcy por la sesión de este celular. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const session = await exchangeAccessLink((body as { token?: unknown }).token);
  if (!session) {
    return NextResponse.json({ error: "Este enlace ya venció. Pídele uno nuevo a darcy." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(TALLER_COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: TALLER_SESSION_SECONDS,
    path: "/",
  });
  return response;
}
