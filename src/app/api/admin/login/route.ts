import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_SECONDS,
  checkAdminPassword,
  clearLoginFailures,
  createAdminSession,
  isAdminPasswordConfigured,
  isLoginBlocked,
  recordLoginFailure,
} from "@/lib/admin-auth";

function clientIp(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "desconocida"
  );
}

export async function POST(request: NextRequest) {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD no está configurado en el servidor." },
      { status: 500 }
    );
  }

  const ip = clientIp(request);
  if (await isLoginBlocked(ip)) {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera 15 minutos y vuelve a intentar." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => ({}));
  if (!checkAdminPassword((body as { password?: unknown }).password)) {
    await recordLoginFailure(ip);
    return NextResponse.json({ error: "Contraseña incorrecta." }, { status: 401 });
  }

  await clearLoginFailures(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createAdminSession()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ADMIN_SESSION_SECONDS,
    path: "/",
  });
  return response;
}
