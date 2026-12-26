import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { attachChatPaymentProof, checkChatOrderToken } from "@/lib/chat-orders";

const MAX_BYTES = 6 * 1024 * 1024;

/** El cliente sube la captura de su Yape/Plin desde el chat de Sofía. */
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const orderId = String(form?.get("orderId") ?? "");
  const token = form?.get("token");
  const file = form?.get("file");

  if (!/^DC-\d{5}$/.test(orderId) || !checkChatOrderToken(orderId, token)) {
    return NextResponse.json({ error: "Pedido no válido." }, { status: 403 });
  }
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Sube una imagen de tu Yape o Plin." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "La imagen es muy pesada (máx. 6 MB)." }, { status: 400 });
  }

  const ext = file.type.split("/")[1]?.replace(/[^a-z0-9]/g, "") || "jpg";
  const blob = await put(`vouchers/${orderId}.${ext}`, file, { access: "public", addRandomSuffix: true });
  const ok = await attachChatPaymentProof(orderId, blob.url);
  if (!ok) return NextResponse.json({ error: "No encontramos el pedido." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
