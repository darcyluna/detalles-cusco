import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getOrder } from "@/lib/orders";
import { SITE_URL } from "@/lib/site";
import { getTallerRole } from "@/lib/taller-auth";
import { pestanas } from "@/lib/panel";
import { abrirTarjeta } from "@/lib/tarjeta-pedido";

/**
 * El generador de tarjetas de darcy (dedicatoria y tarjeta con video), dentro de la web y solo con
 * sesión del equipo. Con ?pedido=<id> llega lleno con lo que escribió el cliente.
 */
export async function GET(request: NextRequest) {
  const role = await getTallerRole();
  if (!role) return NextResponse.redirect(new URL("/taller", request.url));
  let html = await readFile(path.join(process.cwd(), "src/generador/tarjetas.html"), "utf8");

  const id = request.nextUrl.searchParams.get("pedido");
  const order = id ? await getOrder(id) : undefined;
  if (id && !order) return NextResponse.redirect(new URL("/taller", request.url));
  if (order) {
    const t = await abrirTarjeta(order.id);
    const pedido = {
      id: order.id,
      para: order.recipientName ?? "",
      mensaje: order.giftMessage ?? "",
      color: t.color,
      gracias: `${SITE_URL}/gracias/${t.gracias_id}`,
      video: t.video_ref ? { url: `${SITE_URL}/v/${t.video_ref}`, pista: t.video_pista ?? "" } : null,
    };
    // «<» escapado: un mensaje del cliente nunca puede cerrar el <script>.
    const json = JSON.stringify(pedido).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
    html = html.replace("/*PEDIDO*/null", () => json);
  }
  const barra = pestanas(role)
    .map((p) => `<a href="${p.href}"${p.href === "/taller/tarjetas" ? ' aria-current="page"' : ""}><i aria-hidden="true">${p.icono}</i>${p.nombre}</a>`)
    .join("");
  html = html.replace("<!--PANEL-->", () => `<nav id="panel" aria-label="Panel privado"><span>${barra}</span></nav>`);
  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer",
    },
  });
}
