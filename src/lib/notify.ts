import { sendWhatsAppMessage } from "@/lib/whatsapp-client";
import type { Order } from "@/lib/orders";

/**
 * Notifies the internal dispatch team (INTERNAL_ALERT_WHATSAPP) the
 * moment a new order is created — from the web checkout or from the
 * WhatsApp sales agent — so whoever is packing/delivering can act on it
 * immediately. Requires INTERNAL_ALERT_WHATSAPP and the Meta Cloud API
 * credentials to actually send; otherwise it just logs (see
 * sendWhatsAppMessage's mock fallback).
 */
export async function notifyDispatchTeam(order: Order) {
  const internalNumber = process.env.INTERNAL_ALERT_WHATSAPP;
  if (!internalNumber) return;

  const lines = [
    `🆕 *Nuevo pedido #${order.id}* — ¡a despachar ya!`,
    "",
    ...order.items.map(
      (i) => `• ${i.quantity}x ${i.productName} — S/ ${(i.price * i.quantity).toFixed(2)}`
    ),
    "",
    `Cliente: ${order.customerName} · ${order.customerPhone}`,
    order.recipientName ? `Destinatario: ${order.recipientName}` : "",
    order.isSurprise ? "⚠️ Es sorpresa: no llamar al destinatario, solo al cliente" : "",
    `Dirección: ${order.address} (${order.zone})`,
    order.coords ? `Mapa: https://maps.google.com/?q=${order.coords.lat},${order.coords.lng}` : "",
    `Entrega: ${order.deliveryTiming === "scheduled" ? `${order.deliveryDate} · ${order.deliverySlot}` : order.deliverySlot}`,
    order.giftMessage ? `Tarjeta: "${order.giftMessage}"` : "",
    order.note ? `Nota: ${order.note}` : "",
    "",
    `Pago: ${order.paymentMethod} (${order.paymentStatus}) · Total S/ ${order.total.toFixed(2)}`,
    ...voucherLines(order),
  ].filter(Boolean);

  await sendWhatsAppMessage(internalNumber, lines.join("\n"));
}

function voucherLines(order: Order): string[] {
  const p = order.paymentProof;
  if (!p) return [];
  return [
    "",
    "🧾 *Voucher enviado por el cliente (verificar en Yape antes de despachar):*",
    p.amount !== undefined ? `Monto: S/ ${p.amount.toFixed(2)}` : "",
    p.payerName ? `Nombre: ${p.payerName}` : "",
    p.date || p.time ? `Fecha: ${[p.date, p.time].filter(Boolean).join(" ")}` : "",
    p.operationNumber ? `N.º operación: ${p.operationNumber}` : "",
    p.securityCode ? `Código de seguridad: ${p.securityCode}` : "",
    p.imageUrl ? `Captura: ${p.imageUrl}` : "",
  ].filter(Boolean);
}
