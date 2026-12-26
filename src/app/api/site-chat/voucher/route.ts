import { NextRequest, NextResponse } from "next/server";
import { attachChatPaymentProof, checkChatOrderToken } from "@/lib/chat-orders";

/** El cliente sube la captura de su Yape/Plin desde el chat de Sofía. */
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const orderId = String(form?.get("orderId") ?? "");
  const token = form?.get("token");
  const file = form?.get("file");

  if (!/^DC-\d{5}$/.test(orderId) || !checkChatOrderToken(orderId, token)) {
    return NextResponse.json({ error: "Pedido no válido." }, { status: 403 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Sube una imagen de tu Yape o Plin." }, { status: 400 });
  }
  const error = await attachChatPaymentProof(orderId, file);
  if (error) return NextResponse.json({ error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
