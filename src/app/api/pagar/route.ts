import { NextRequest, NextResponse } from "next/server";
import { payOrderWithYape, verifyPayLink, PaymentError } from "@/lib/culqi";
import { sendWhatsAppMessage } from "@/lib/whatsapp-client";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const t = typeof body.t === "string" ? body.t : "";
  const phone = String(body.phone ?? "").replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, "");
  const otp = String(body.otp ?? "").replace(/\D/g, "");

  if (!orderId || !verifyPayLink(orderId, t)) {
    return NextResponse.json({ error: "Enlace de pago no válido." }, { status: 403 });
  }
  if (!/^9\d{8}$/.test(phone) || !/^\d{6}$/.test(otp)) {
    return NextResponse.json(
      { error: "Escribe tu celular de 9 dígitos y el código de aprobación de 6 dígitos de Yape." },
      { status: 400 }
    );
  }

  try {
    const order = await payOrderWithYape(orderId, phone, otp);
    const internal = process.env.INTERNAL_ALERT_WHATSAPP;
    if (internal) {
      await sendWhatsAppMessage(
        internal,
        `✅ *Pedido #${order.id} PAGADO con Yape (Culqi)*: S/ ${order.total.toFixed(2)}. Ya se puede armar.`
      ).catch(() => undefined);
    }
    return NextResponse.json({ ok: true, orderId: order.id, total: order.total });
  } catch (err) {
    if (err instanceof PaymentError) {
      console.warn("[pagar]", err.message);
      return NextResponse.json({ error: err.userMessage }, { status: 402 });
    }
    console.error("[pagar]", err);
    return NextResponse.json({ error: "No se pudo procesar el pago. No se te cobró nada." }, { status: 500 });
  }
}
