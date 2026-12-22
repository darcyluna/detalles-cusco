import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createOrder,
  findOrderByOperationNumber,
  type Order,
  type OrderItem,
  type PaymentProof,
} from "@/lib/orders";
import { getProductBySlug, getAllPublishedProducts } from "@/lib/catalog";
import { findZoneLoose } from "@/lib/delivery";
import { notifyDispatchTeam } from "@/lib/notify";
import { scheduleOrderSync, setOrderReferral } from "@/lib/notion-sync";
import { culqiEnabled, payUrl } from "@/lib/culqi";

/**
 * Entrada de pedidos desde el bot de WhatsApp (Detallito en SendPulse).
 *
 * SendPulse llama a este endpoint con un bloque "Solicitud API" cuando el
 * cliente envía la captura de su Yape/Plin. El pedido entra al CRM
 * (/admin) en la columna "Nuevo" con pago "por_verificar": una captura
 * puede ser falsa o editada, así que una persona debe confirmar el abono
 * en la app de Yape antes de despachar.
 *
 * Autenticación: cabecera `Authorization: Bearer <BOT_API_TOKEN>`.
 */

type BotOrderBody = {
  customerName?: string;
  customerPhone?: string;
  /** Slug o nombre del producto. Se aceptan varios separados por coma. */
  product?: string;
  quantity?: number | string;
  productPrice?: number | string;
  zone?: string;
  address?: string;
  recipientName?: string;
  recipientPhone?: string;
  isSurprise?: boolean | string;
  deliveryDate?: string;
  deliverySlot?: string;
  giftMessage?: string;
  note?: string;
  paymentMethod?: Order["paymentMethod"];
  /** Por dónde nos conoció el cliente (Instagram, TikTok, recomendación…). */
  origin?: string;
  payment?: PaymentProof & { amount?: number | string };
};

function isAuthorized(request: NextRequest) {
  const expected = process.env.BOT_API_TOKEN;
  if (!expected) return false;
  const header = request.headers.get("authorization") ?? "";
  const given = header.replace(/^Bearer\s+/i, "").trim();
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(String(value).replace(/[^0-9.,-]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}

function clean(value: unknown, max = 500): string | undefined {
  if (value === undefined || value === null) return undefined;
  const s = String(value).trim();
  // SendPulse deja el nombre de la variable sin reemplazar si está vacía.
  if (!s || /^\{\{.*\}\}$/.test(s)) return undefined;
  return s.slice(0, max);
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function resolveItem(raw: string, quantity: number, fallbackPrice?: number): Promise<OrderItem> {
  const bySlug = await getProductBySlug(raw);
  if (bySlug) {
    return { productSlug: bySlug.slug, productName: bySlug.name, price: bySlug.priceOnRequest ? (fallbackPrice ?? 0) : bySlug.price, quantity };
  }
  const wanted = normalize(raw);
  const products = await getAllPublishedProducts();
  const match =
    products.find((p) => normalize(p.name) === wanted) ??
    products.find((p) => normalize(p.name).includes(wanted) || wanted.includes(normalize(p.name)));
  if (match) {
    return { productSlug: match.slug, productName: match.name, price: match.priceOnRequest ? (fallbackPrice ?? 0) : match.price, quantity };
  }
  return { productSlug: "sin-catalogo", productName: raw, price: fallbackPrice ?? 0, quantity };
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: BotOrderBody;
  try {
    body = (await request.json()) as BotOrderBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const customerPhone = clean(body.customerPhone, 30);
  const productRaw = clean(body.product, 300);
  if (!customerPhone || !productRaw) {
    return NextResponse.json(
      { error: "Faltan datos obligatorios: customerPhone y product." },
      { status: 400 }
    );
  }

  const proof: PaymentProof = {
    amount: toNumber(body.payment?.amount),
    payerName: clean(body.payment?.payerName, 120),
    date: clean(body.payment?.date, 40),
    time: clean(body.payment?.time, 40),
    securityCode: clean(body.payment?.securityCode, 10),
    operationNumber: clean(body.payment?.operationNumber, 40)?.replace(/\s+/g, ""),
    destination: clean(body.payment?.destination, 40),
    phoneLast3: clean(body.payment?.phoneLast3, 10),
    imageUrl: clean(body.payment?.imageUrl, 1000),
  };

  if (proof.operationNumber) {
    const existing = await findOrderByOperationNumber(proof.operationNumber);
    if (existing) {
      return NextResponse.json({
        duplicated: true,
        order: { id: existing.id, total: existing.total, paymentStatus: existing.paymentStatus },
        message: `Ese número de operación ya está registrado en el pedido #${existing.id}.`,
      });
    }
  }

  const quantity = Math.max(1, Math.min(20, Math.round(toNumber(body.quantity) ?? 1)));
  const names = productRaw.split(/\s*[,;+]\s*/).filter(Boolean).slice(0, 5);
  const items = await Promise.all(
    names.map((n) => resolveItem(n, names.length === 1 ? quantity : 1, names.length === 1 ? toNumber(body.productPrice) : undefined))
  );

  const zoneRaw = clean(body.zone, 80) ?? "Por confirmar";
  const zone = findZoneLoose(zoneRaw);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = zone?.fee ?? 0;
  const total = subtotal + deliveryFee;

  const warnings: string[] = [];
  if (!zone) warnings.push(`Zona "${zoneRaw}" sin tarifa: confirmar costo de delivery.`);
  if (items.some((i) => i.productSlug === "sin-catalogo")) {
    warnings.push("Producto no encontrado en el catálogo: revisar nombre y precio.");
  }
  if (proof.amount !== undefined && Math.abs(proof.amount - total) > 0.5) {
    warnings.push(`El voucher dice S/ ${proof.amount.toFixed(2)} y el total calculado es S/ ${total.toFixed(2)}.`);
  }
  // "link_pago": el cliente paga después con el enlace de Yape (Culqi); no hay voucher todavía.
  const payByLink = body.paymentMethod === "link_pago";
  if (!proof.operationNumber && !payByLink) warnings.push("Sin número de operación: revisar la captura.");

  const isSurprise = body.isSurprise === true || String(body.isSurprise).toLowerCase() === "true" || String(body.isSurprise).toLowerCase() === "si";
  const deliveryDate = clean(body.deliveryDate, 40);
  const deliverySlot = clean(body.deliverySlot, 80);

  const order = await createOrder({
    customerName: clean(body.customerName, 120) ?? `Cliente WhatsApp ${customerPhone}`,
    customerPhone,
    items,
    subtotal,
    deliveryFee,
    total,
    zone: zone?.name ?? zoneRaw,
    address: clean(body.address, 300) ?? "Por confirmar",
    recipientName: clean(body.recipientName, 120),
    recipientPhone: clean(body.recipientPhone, 30),
    isSurprise,
    deliveryTiming: deliveryDate || deliverySlot ? "scheduled" : "now",
    deliveryDate: deliveryDate ?? new Date().toISOString().slice(0, 10),
    deliverySlot: deliverySlot ?? "Mínimo 1 h después de confirmar el pago",
    giftMessage: clean(body.giftMessage, 500),
    note: [clean(body.note, 500), ...warnings.map((w) => `⚠️ ${w}`)].filter(Boolean).join("\n") || undefined,
    paymentMethod: body.paymentMethod ?? "yape_plin",
    paymentStatus: payByLink ? "pendiente" : "por_verificar",
    source: "whatsapp_bot",
    paymentProof: proof,
  });

  await notifyDispatchTeam(order);
  const origin = clean(body.origin, 80);
  if (origin) await setOrderReferral(order.id, origin);
  scheduleOrderSync(order.id);

  return NextResponse.json({
    duplicated: false,
    order: { id: order.id, total: order.total, deliveryFee: order.deliveryFee, paymentStatus: order.paymentStatus },
    // Enlace para pagar con Yape vía Culqi (solo si las llaves están en Vercel y hay monto).
    payUrl: culqiEnabled() && order.total > 0 ? payUrl(order.id) : null,
    warnings,
  });
}
