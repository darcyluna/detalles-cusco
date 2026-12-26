import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAccessLinkToken, revokeTallerAccess } from "@/lib/taller-auth";

const unauthorized = () => NextResponse.json({ error: "Solo darcy puede hacer esto." }, { status: 401 });

/** Crea el enlace de acceso para Yuliana (vence en 24 horas). */
export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const token = await createAccessLinkToken();
  // El token va después de # para que no quede en los registros del servidor.
  return NextResponse.json({ url: `${request.nextUrl.origin}/taller/entrar#${token}` });
}

/** Cierra todas las sesiones y enlaces del taller. */
export async function DELETE() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  await revokeTallerAccess();
  return NextResponse.json({ ok: true });
}
