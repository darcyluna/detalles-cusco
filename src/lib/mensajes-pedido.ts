import type { TallerOrder } from "@/lib/taller";

/**
 * El recorrido de cada pedido con su cliente (darcy, 31 dic 2026: «si una idea conduce a la otra,
 * que siga la otra»). Solo se ofrece un mensaje a la vez: el que toca ahora.
 */
export const PASOS_MENSAJE = ["salida", "entrega", "gracias", "resena", "respuesta"] as const;
export type PasoMensaje = (typeof PASOS_MENSAJE)[number];

export type MensajePedido = { paso: PasoMensaje; titulo: string; texto: string; foto?: string };

const RESENA = "https://g.page/r/CZ52wiEdzg6vEBI/review";

type Datos = Pick<TallerOrder, "customerName" | "recipientName" | "isPickup" | "departedAt" | "deliveredAt" | "approvedAt" | "photoId" | "deliveryPhotoId" | "paid" | "sent" | "hasDate" | "card">;

export function siguienteMensaje(o: Datos): MensajePedido | null {
  const falta = (p: PasoMensaje) => !o.sent.includes(p);
  const foto = (id: string | null) => (id ? `/api/taller/fotos/${id}` : undefined);
  const nombre = o.customerName.trim().split(/\s+/)[0] ?? "";
  const conNombre = /\p{L}{2,}/u.test(nombre);

  if (!o.deliveredAt) {
    const listo = o.isPickup && o.approvedAt && o.paid;
    if (!falta("salida") || !(o.departedAt || listo)) return null;
    return o.isPickup
      ? { paso: "salida", titulo: "Avisar que está listo", texto: "🌸 Su pedido ya está listo. Puede recogerlo en Av. Micaela Bastidas 404.", foto: foto(o.photoId) }
      : { paso: "salida", titulo: "Avisar que ya salió", texto: "🛵 Su pedido ya salió de la tienda.", foto: foto(o.photoId) };
  }
  // Ya entregado: avisar la salida no tiene sentido, se sigue con lo que viene.
  if (!o.isPickup && falta("entrega")) {
    return { paso: "entrega", titulo: "Avisar que ya se entregó", texto: "🎁 Su regalo ya fue entregado.", foto: foto(o.deliveryPhotoId) };
  }
  if (falta("gracias")) {
    return {
      paso: "gracias",
      titulo: "Dar las gracias",
      texto: `🎁 ${conNombre ? `${nombre}, gracias` : "Gracias"} por confiar en Detalles Cusco. Por su compra, ¡su próximo delivery será gratis!`,
    };
  }
  if (falta("resena")) {
    return {
      paso: "resena",
      titulo: o.hasDate ? "Pedir la reseña" : "Pedir la reseña y el cumpleaños",
      texto: `🌷 ¿Nos deja su reseña? ${RESENA}${o.hasDate ? "" : "\n🎂 ¿Y qué día cumple años su persona especial? Le avisamos antes."}`,
    };
  }
  if (o.card?.thanks && falta("respuesta")) {
    return {
      paso: "respuesta",
      titulo: "Reenviar las gracias de quien recibió",
      texto: `🌸 ${o.recipientName || "Quien recibió su detalle"} le dejó un mensaje: “${o.card.thanks}”`,
    };
  }
  return null;
}
