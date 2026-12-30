import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";
import { getProductBySlug } from "@/lib/catalog";
import { scheduleOrderSync } from "@/lib/notion-sync";
import { getTallerRole } from "@/lib/taller-auth";
import { ensureTallerTables, listTallerOrders, parseDetails, setDispatch, TallerError } from "@/lib/taller";
import { limaDate, limaInstant } from "@/lib/taller-horas";
import { importWhatsAppOrders } from "@/lib/taller-notion";

const unauthorized = () => NextResponse.json({ error: "Tu sesión se cerró." }, { status: 401 });

export async function GET() {
  const role = await getTallerRole();
  if (!role) return unauthorized();
  const { ok: whatsappOk, deliveries } = await importWhatsAppOrders();
  const orders = await listTallerOrders();
  // Lo entregado desde el taller ya sale con su foto: de Notion solo se suma el resto.
  const shown = new Set(orders.map((o) => o.id));
  return NextResponse.json({ role, whatsappOk, orders, deliveries: deliveries.filter((d) => !shown.has(d.id)) });
}

/** Agrega a mano un pedido que llegó por WhatsApp o en la tienda. */
export async function POST(request: NextRequest) {
  if (!(await getTallerRole())) return unauthorized();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const d = parseDetails(body);
    const product = await getProductBySlug(String(body.productSlug ?? ""));
    const productName = String(body.productName ?? "").trim().slice(0, 300) || product?.name;
    if (!productName) throw new TallerError("Falta el producto.");
    const price = Number(body.price);
    const fee = Number(body.fee);
    if (!(price > 0) || !(fee >= 0)) throw new TallerError("Revisa el precio y el envío.");

    await ensureTallerTables();
    const order = await createOrder({
      customerName: d.customerName || d.customerPhone,
      customerPhone: d.customerPhone,
      items: [{ productSlug: product?.slug ?? "sin-catalogo", productName, price, quantity: 1 }],
      subtotal: price,
      deliveryFee: fee,
      total: price + fee,
      zone: d.zone,
      address: d.address || "Por confirmar",
      recipientName: d.recipientName || undefined,
      recipientPhone: d.recipientPhone || undefined,
      isSurprise: d.isSurprise,
      deliveryTiming: "scheduled",
      deliveryDate: d.date || limaDate(),
      deliverySlot: d.time || "Por coordinar",
      note: d.note || undefined,
      giftMessage: d.giftMessage || undefined,
      paymentMethod: "yape_plin",
      paymentStatus: "por_verificar",
      source: "taller",
    });
    await setDispatch(order.id, { agreed_at: limaInstant(d.date, d.time) });
    scheduleOrderSync(order.id);
    return NextResponse.json({ id: order.id });
  } catch (err) {
    if (err instanceof TallerError) return NextResponse.json({ error: err.message }, { status: 400 });
    throw err;
  }
}
