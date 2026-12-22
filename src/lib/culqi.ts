import { createHmac, timingSafeEqual } from "node:crypto";
import { query } from "@/lib/db";
import { getOrder, ensureOrderExtraColumns, type Order } from "@/lib/orders";
import { SITE_URL } from "@/lib/site";

/**
 * Cobro con Yape a través de Culqi (pasarela), para que el pago se confirme
 * solo, sin vouchers ni acceso a la cuenta de Yape de darcy.
 *
 * Flujo (todo en el servidor, síncrono, sin depender de webhooks):
 *   1. Sofía o /admin comparte el enlace /pagar/<pedido>?t=<firma>.
 *   2. El cliente escribe su celular y el código de aprobación de Yape.
 *   3. Creamos el token Yape con la llave pública (secure.culqi.com) por el
 *      MONTO DEL PEDIDO GUARDADO (nunca el que manda el navegador).
 *   4. Creamos el cargo con la llave secreta (api.culqi.com). Solo si Culqi
 *      responde "venta_exitosa" y el monto coincide, el pedido pasa a
 *      pago "confirmado".
 *
 * Llaves (las pone darcy en Vercel, nunca en un chat):
 *   CULQI_PUBLIC_KEY  pk_test_... / pk_live_...
 *   CULQI_SECRET_KEY  sk_test_... / sk_live_...
 * Sin las dos llaves, el enlace de pago no se ofrece.
 *
 * Docs: https://docs.culqi.com/es/documentacion/pagos-online/cargo-unico/tokens
 *       https://docs.culqi.com/es/documentacion/pagos-online/cargo-unico/cargos/
 */

const TOKENS_URL = "https://secure.culqi.com/v2/tokens/yape";
const CHARGES_URL = "https://api.culqi.com/v2/charges";

export function culqiEnabled() {
  return Boolean(process.env.CULQI_PUBLIC_KEY && process.env.CULQI_SECRET_KEY);
}

export function culqiTestMode() {
  return (process.env.CULQI_SECRET_KEY ?? "").startsWith("sk_test_");
}

function linkSecret() {
  return process.env.CULQI_SECRET_KEY ?? "";
}

/** Firma corta del enlace: nadie puede adivinar el enlace de pago de otro pedido. */
export function payLinkSignature(orderId: string) {
  return createHmac("sha256", linkSecret()).update(`pagar:${orderId}`).digest("base64url").slice(0, 22);
}

export function verifyPayLink(orderId: string, signature: string | null | undefined) {
  if (!signature || !linkSecret()) return false;
  const expected = Buffer.from(payLinkSignature(orderId));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function payUrl(orderId: string) {
  return `${SITE_URL}/pagar/${encodeURIComponent(orderId)}?t=${payLinkSignature(orderId)}`;
}

/** Monto en céntimos, como lo pide Culqi. */
export function toCents(soles: number) {
  return Math.round(soles * 100);
}

type CulqiError = { user_message?: string; merchant_message?: string };

export class PaymentError extends Error {
  constructor(message: string, readonly userMessage: string) {
    super(message);
  }
}

async function createYapeToken(amountCents: number, phone: string, otp: string, orderId: string) {
  const res = await fetch(TOKENS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CULQI_PUBLIC_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: String(amountCents),
      number_phone: phone,
      otp,
      metadata: { order_id: orderId },
    }),
  });
  const json = (await res.json().catch(() => ({}))) as { id?: string } & CulqiError;
  if (!res.ok || !json.id?.startsWith("ype_")) {
    throw new PaymentError(
      `Culqi token ${res.status}: ${json.merchant_message ?? "sin detalle"}`,
      json.user_message ?? "No pudimos validar tu Yape. Revisa el celular y genera un código nuevo."
    );
  }
  return json.id;
}

type Charge = {
  id?: string;
  amount?: number;
  currency_code?: string;
  outcome?: { type?: string; code?: string; user_message?: string };
  response_code?: string;
  reference_code?: string;
} & CulqiError;

async function createCharge(order: Order, amountCents: number, tokenId: string) {
  const res = await fetch(CHARGES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CULQI_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: String(amountCents),
      currency_code: "PEN",
      email: `pedido-${order.id}@detallescusco.com`,
      source_id: tokenId,
      description: `Pedido ${order.id} - Detalles Cusco`.slice(0, 80),
      metadata: { order_id: order.id },
    }),
  });
  const json = (await res.json().catch(() => ({}))) as Charge;
  const ok =
    res.ok &&
    (json.response_code === "venta_exitosa" || json.outcome?.type === "venta_exitosa") &&
    Number(json.amount) === amountCents &&
    (json.currency_code ?? "PEN") === "PEN";
  if (!ok) {
    throw new PaymentError(
      `Culqi charge ${res.status}: ${json.merchant_message ?? json.outcome?.code ?? "sin detalle"}`,
      json.user_message ?? json.outcome?.user_message ?? "El pago no se completó. No se te cobró nada."
    );
  }
  return json;
}

/** Cobra el pedido con Yape. Devuelve el pedido actualizado o lanza PaymentError. */
export async function payOrderWithYape(orderId: string, phone: string, otp: string): Promise<Order> {
  if (!culqiEnabled()) throw new PaymentError("Culqi sin llaves", "El pago en línea aún no está disponible.");
  const order = await getOrder(orderId);
  if (!order) throw new PaymentError("Pedido no existe", "No encontramos ese pedido.");
  if (order.paymentStatus === "confirmado") {
    throw new PaymentError("Pedido ya pagado", "Este pedido ya está pagado. ¡Gracias!");
  }
  if (order.status === "cancelado") throw new PaymentError("Pedido cancelado", "Este pedido fue cancelado.");
  const amountCents = toCents(order.total);
  if (amountCents <= 0) {
    throw new PaymentError("Monto 0", "Este pedido aún no tiene precio confirmado. Escríbenos por WhatsApp.");
  }

  const token = await createYapeToken(amountCents, phone, otp, order.id);
  const charge = await createCharge(order, amountCents, token);

  await ensureOrderExtraColumns();
  await query(
    `UPDATE orders
        SET payment_status = 'confirmado',
            payment_method = 'link_pago',
            payment_proof = COALESCE(payment_proof, '{}'::jsonb) || $2::jsonb
      WHERE id = $1 AND payment_status <> 'confirmado'`,
    [
      order.id,
      JSON.stringify({
        amount: amountCents / 100,
        operationNumber: charge.reference_code ?? charge.id,
        destination: culqiTestMode() ? "Culqi Yape (PRUEBA)" : "Culqi Yape",
        phoneLast3: phone.slice(-3),
        date: new Date().toISOString(),
      }),
    ]
  );
  return (await getOrder(order.id)) ?? order;
}
