import { NextRequest, NextResponse } from "next/server";
import { probarCodigo } from "@/lib/tarjeta-video";

const MENSAJES: Record<string, string> = {
  incorrecto: "Ese no es. Lee otra vez la pista y escribe los 6 números.",
  bloqueada: "Demasiados intentos. Vuelve a probar en unos minutos.",
  no_existe: "No encontramos esta tarjeta.",
};

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let codigo = "";
  try {
    const body = (await request.json()) as { codigo?: unknown };
    codigo = String(body.codigo ?? "").slice(0, 40);
  } catch {
    /* cuerpo vacío o roto: se trata como código incorrecto */
  }
  const r = await probarCodigo(id, codigo);
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (r.ok) {
    return NextResponse.json(
      { embed: `https://www.youtube-nocookie.com/embed/${r.videoId}?autoplay=1&playsinline=1&rel=0`, video: `https://youtu.be/${r.videoId}` },
      { headers },
    );
  }
  const mensaje = r.motivo === "bloqueada" && r.minutos ? r.minutos >= 60 ? `Demasiados intentos. Vuelve a probar en ${Math.round(r.minutos / 60)} h.` : `Demasiados intentos. Vuelve a probar en ${r.minutos} min.` : MENSAJES[r.motivo];
  return NextResponse.json({ error: mensaje }, { status: r.motivo === "incorrecto" ? 401 : 403, headers });
}
