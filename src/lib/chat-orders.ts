import { createHmac, timingSafeEqual } from "node:crypto";
import { query } from "@/lib/db";
import { createOrder, getOrder, type Order } from "@/lib/orders";
import { getProductBySlug } from "@/lib/catalog";
import { getZoneByName } from "@/lib/delivery";
import { notifyDispatchTeam } from "@/lib/notify";
import { scheduleOrderSync } from "@/lib/notion-sync";

/**
 * Pedidos que Sofía cierra dentro del chat de la web (darcy, 26 dic).
 * Entran a la misma tabla que el checkout, así llegan a /admin, /taller y Notion.
 * El pago queda "pendiente" hasta que el cliente sube su captura y pasa a
 * "por_verificar": darcy lo verifica en su Yape antes de entregar.
 */

export type ChatOrderInput = {
  producto: string;
  cantidad?: number;
  nombre: string;
  celular: string;
  zona: string;
  direccion: string;
  dia: string;
  hora: string;
  recibe?: string;
  celularRecibe?: string;
  sorpresa?: boolean;
  dedicatoria?: string;
};

function secret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

/** Clave para que solo quien hizo el pedido en el chat pueda subir su captura. */
export function chatOrderToken(orderId: string) {
  return createHmac("sha256", `chat-order:${secret()}`).update(orderId).digest("base64url").slice(0, 32);
}

export function checkChatOrderToken(orderId: string, token: unknown) {
  if (typeof token !== "string" || !secret()) return false;
  const a = Buffer.from(chatOrderToken(orderId));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

function cleanPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 9 ? `51${digits}` : digits;
}

/** Fecha en Cusco (UTC−5) en formato AAAA-MM-DD. */
function cuscoDate(offsetDays = 0) {
  const d = new Date(Date.now() - 5 * 3600 * 1000 + offsetDays * 86400 * 1000);
  return d.toISOString().slice(0, 10);
}

function normalizeDay(dia: string) {
  const t = dia.trim().toLowerCase();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  if (t.startsWith("hoy")) return cuscoDate(0);
  if (t.startsWith("mañana") || t.startsWith("manana")) return cuscoDate(1);
  return dia.trim().slice(0, 40);
}

export async function createChatOrder(input: ChatOrderInput): Promise<{ order: Order } | { error: string }> {
  const product = await getProductBySlug(input.producto);
  if (!product || product.price <= 0) return { error: "Ese producto no existe o no tiene precio." };
  const zone = getZoneByName(input.zona);
  if (!zone) return { error: "Zona fuera de la lista: pide al cliente su distrito o usa la zona más cercana; si no se puede, ofrece coordinar por WhatsApp." };
  const phone = cleanPhone(input.celular ?? "");
  if (phone.length < 9) return { error: "Falta un celular válido del cliente." };
  if (!input.nombre?.trim()) return { error: "Falta el nombre del cliente." };
  if (zone.fee > 0 && !input.direccion?.trim()) return { error: "Falta la dirección de entrega." };

  const quantity = Math.max(1, Math.min(10, Math.round(Number(input.cantidad) || 1)));
  const subtotal = product.price * quantity;
  const deliveryDate = normalizeDay(input.dia ?? "hoy");
  const isToday = deliveryDate === cuscoDate(0);

  const order = await createOrder({
    customerName: input.nombre.trim().slice(0, 80),
    customerPhone: phone,
    items: [{ productSlug: product.slug, productName: product.name, price: product.price, quantity }],
    subtotal,
    deliveryFee: zone.fee,
    total: subtotal + zone.fee,
    zone: zone.name,
    address: zone.fee === 0 ? "Recojo en tienda" : input.direccion.trim().slice(0, 200),
    recipientName: input.recibe?.trim() || undefined,
    recipientPhone: input.celularRecibe ? cleanPhone(input.celularRecibe) : undefined,
    isSurprise: Boolean(input.sorpresa),
    deliveryTiming: isToday ? "now" : "scheduled",
    deliveryDate,
    deliverySlot: (input.hora ?? "").slice(0, 40) || "Por coordinar",
    giftMessage: input.dedicatoria?.trim() || undefined,
    note: "Pedido cerrado por Sofía en el chat de la web",
    paymentMethod: "yape_plin",
    paymentStatus: "pendiente",
    source: "web", // cuenta como canal Web en Notion y en /taller
  });

  await notifyDispatchTeam(order).catch(() => undefined);
  scheduleOrderSync(order.id);
  return { order };
}

/** Guarda la captura del Yape/Plin y deja el pago "por verificar" (lo verifica darcy). */
export async function attachChatPaymentProof(orderId: string, imageUrl: string) {
  const order = await getOrder(orderId);
  if (!order) return false;
  const proof = { ...(order.paymentProof ?? {}), imageUrl };
  await query(
    `UPDATE orders SET payment_proof = $2::jsonb,
       payment_status = CASE WHEN payment_status = 'confirmado' THEN payment_status ELSE 'por_verificar' END
     WHERE id = $1`,
    [orderId, JSON.stringify(proof)]
  );
  scheduleOrderSync(orderId);
  return true;
}
