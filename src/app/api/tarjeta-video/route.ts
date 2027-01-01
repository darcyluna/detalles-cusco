import { NextRequest, NextResponse } from "next/server";
import { checkDerivedAdminKey } from "@/lib/admin-auth";
import { PROPOSITO_CLAVE, crearTarjeta, normalizarClave } from "@/lib/tarjeta-video";
import { getTallerRole } from "@/lib/taller-auth";
import { idVideoYoutube } from "@/lib/youtube-qr";
import { SITE_URL } from "@/lib/site";

/**
 * Crea una tarjeta con video para el generador de tarjetas (un HTML que darcy abre desde su PC,
 * por eso el navegador manda Origin: null). Pide la clave del generador que se ve en /admin/qr-video.
 * El generador de la web (/taller/tarjetas) entra con la sesión del equipo, sin clave.
 * POST {"video":"https://youtu.be/ID","clave":"150398","pista":"Tu cumpleaños"}
 *   → {"url":"https://detallescusco.com/v/<id>","vence":null} (no vencen)
 */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { ...CORS, "Cache-Control": "no-store" } });

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? "";
  const llave = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!checkDerivedAdminKey(PROPOSITO_CLAVE, llave) && !(await getTallerRole())) {
    return json({ error: "Clave del generador incorrecta. Cópiala de nuevo desde el panel (/admin/qr-video)." }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "No se entendió el pedido." }, 400);
  }
  const b = (typeof body === "object" && body ? body : {}) as Record<string, unknown>;
  const videoId = idVideoYoutube(String(b.video ?? ""));
  if (!videoId) return json({ error: "Ese enlace no es de un video de YouTube." }, 400);
  const clave = String(b.clave ?? "").slice(0, 40);
  if (!normalizarClave(clave)) return json({ error: "La contraseña debe tener exactamente 6 números, por ejemplo 150398." }, 400);
  const pista = String(b.pista ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  if (!pista) return json({ error: "Escribe una pista para quien recibe, por ejemplo «La fecha de tu cumpleaños»." }, 400);

  const { id } = await crearTarjeta(videoId, clave, pista);
  return json({ url: `${SITE_URL}/v/${id}`, vence: null });
}
