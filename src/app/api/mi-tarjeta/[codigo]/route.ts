import { NextRequest, NextResponse } from "next/server";
import { guardarMiTarjeta, TarjetaError } from "@/lib/tarjeta-pedido";

export async function POST(request: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "No se entendió el envío." }, { status: 400 });
  try {
    await guardarMiTarjeta((await params).codigo, body as Record<string, unknown>);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof TarjetaError) return NextResponse.json({ error: err.message }, { status: 400 });
    throw err;
  }
}
