import { NextRequest, NextResponse } from "next/server";
import { checkChatOrderToken } from "@/lib/chat-orders";
import { getOrder } from "@/lib/orders";

/** Estado del pago de un pedido cerrado en el chat (solo con su token). */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const token = request.nextUrl.searchParams.get("token");
  if (!/^DC-\d{5}$/.test(id) || !checkChatOrderToken(id, token)) {
    return NextResponse.json({ error: "Pedido no válido." }, { status: 403 });
  }
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
  return NextResponse.json({
    paymentStatus: order.paymentStatus ?? "pendiente",
    cancelled: order.status === "cancelado",
  });
}
