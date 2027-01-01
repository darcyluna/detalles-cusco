import { NextRequest, NextResponse } from "next/server";
import { getOrder } from "@/lib/orders";
import { SITE_URL } from "@/lib/site";
import { getTallerRole } from "@/lib/taller-auth";
import { abrirTarjeta, codigoLegible, guardarVideo, marcarImpresa, reabrirTarjeta } from "@/lib/tarjeta-pedido";

type Ctx = { params: Promise<{ id: string }> };

async function pedido({ params }: Ctx) {
  if (!(await getTallerRole())) return { error: NextResponse.json({ error: "Tu sesión se cerró." }, { status: 401 }) };
  const order = await getOrder((await params).id);
  if (!order) return { error: NextResponse.json({ error: "No encontramos ese pedido." }, { status: 404 }) };
  return { order };
}

/** Da el código de compra: con él, el cliente entra a escribir su tarjeta. */
export async function POST(_request: NextRequest, ctx: Ctx) {
  const { order, error } = await pedido(ctx);
  if (!order) return error;
  const t = await abrirTarjeta(order.id);
  return NextResponse.json({ code: codigoLegible(t.code), url: `${SITE_URL}/mi-tarjeta/${t.code}` });
}

export async function PATCH(request: NextRequest, ctx: Ctx) {
  const { order, error } = await pedido(ctx);
  if (!order) return error;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (body.video && typeof body.video === "object") {
    const ok = await guardarVideo(order.id, body.video as Record<string, unknown>);
    return ok ? NextResponse.json({ ok }) : NextResponse.json({ error: "No encontramos ese QR de video." }, { status: 400 });
  }
  if (body.impresa === true) await marcarImpresa(order.id, body.mensaje);
  else if (body.impresa === false) await reabrirTarjeta(order.id);
  return NextResponse.json({ ok: true });
}
