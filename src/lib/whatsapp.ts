export const WHATSAPP_NUMBER = "51944370232";
export const WHATSAPP_DISPLAY = "+51 944 370 232";

export function buildWhatsAppLink(message: string) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

export function productWhatsAppMessage(productName: string, price: number) {
  return `Hola Detalles Cusco, quiero pedir: ${productName} (S/ ${price.toFixed(
    2
  )}). ¿Me ayudan a coordinar la entrega?`;
}

/**
 * Texto de origen para el botón de WhatsApp de cada producto (orden del
 * Gerente, 17 dic): siempre empieza con "Hola, vi este producto en la web"
 * para que Sofía y el CRM sepan que el chat viene de la web.
 */
export const WEB_PRODUCT_ORIGIN = "Hola, vi este producto en la web";

export function productInquiryMessage(product: {
  name: string;
  price: number;
  priceOnRequest?: boolean;
}) {
  const price = product.priceOnRequest || product.price <= 0 ? "" : ` (S/ ${product.price.toFixed(2)})`;
  return `${WEB_PRODUCT_ORIGIN}: ${product.name}${price}`;
}

export const GENERIC_WHATSAPP_MESSAGE =
  "Hola Detalles Cusco, quiero hacer un pedido. ¿Me ayudan?";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  yape_plin: "Yape / Plin",
  transferencia: "Transferencia bancaria",
  efectivo: "Efectivo / Yape contra entrega",
  link_pago: "Link de pago",
};

export function orderWhatsAppMessage(params: {
  orderId: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  zone: string;
  address: string;
  mapsLink?: string;
  recipientName?: string;
  isSurprise?: boolean;
  deliveryDate: string;
  deliverySlot: string;
  note?: string;
  giftMessage?: string;
  paymentMethod: string;
}) {
  const lines = [
    params.orderId ? `Hola Detalles Cusco, quiero confirmar mi pedido *#${params.orderId}*:` : "Hola Detalles Cusco, quiero confirmar mi pedido:",
    "",
    ...params.items.map(
      (i) => `• ${i.quantity}x ${i.name} — S/ ${(i.price * i.quantity).toFixed(2)}`
    ),
    "",
    `Subtotal: S/ ${params.subtotal.toFixed(2)}`,
    `Delivery (${params.zone}): S/ ${params.deliveryFee.toFixed(2)}`,
    `Total: S/ ${params.total.toFixed(2)}`,
    "",
    `Entrega: ${[params.deliveryDate, params.deliverySlot].filter(Boolean).join(" - ")}`,
    `Dirección: ${params.address}`,
    params.mapsLink ? `Ubicación en el mapa: ${params.mapsLink}` : "",
    params.recipientName ? `Destinatario: ${params.recipientName}` : "",
    params.isSurprise ? "Es una sorpresa: no avisar antes al destinatario" : "",
    params.giftMessage ? `Mensaje para la tarjeta: "${params.giftMessage}"` : "",
    params.note ? `Nota adicional: ${params.note}` : "",
    "",
    `Método de pago: ${PAYMENT_METHOD_LABELS[params.paymentMethod] ?? params.paymentMethod}`,
    "",
    "¿Me confirman cómo completar el pago?",
  ].filter(Boolean);

  return lines.join("\n");
}
