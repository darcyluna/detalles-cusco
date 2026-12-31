import { NextRequest, NextResponse } from "next/server";
import { createOrder, findRecentDuplicateOrder, type OrderItem, type Order } from "@/lib/orders";
import { getProductBySlug } from "@/lib/catalog";
import { getZoneByName, getDeliveryEta } from "@/lib/delivery";
import { addSpecialDate } from "@/lib/customers";
import { notifyDispatchTeam } from "@/lib/notify";
import { scheduleOrderSync } from "@/lib/notion-sync";
import { llevaOtroRegalo, precioEnPedido } from "@/lib/precio-peluche";

type OrderRequestBody = {
  customerName: string;
  customerPhone: string;
  items: { slug: string; quantity: number }[];
  zone: string;
  address: string;
  coords?: { lat: number; lng: number } | null;
  recipientName?: string;
  recipientPhone?: string;
  isSurprise?: boolean;
  deliveryTiming?: "now" | "scheduled";
  deliveryDate?: string;
  deliverySlot?: string;
  note?: string;
  giftMessage?: string;
  paymentMethod: Order["paymentMethod"];
  specialDate?: {
    personName: string;
    relationship: string;
    monthDay: string;
  };
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as OrderRequestBody;

  if (
    !body.customerName ||
    !body.customerPhone ||
    !body.items?.length ||
    !body.zone ||
    !body.address ||
    !body.paymentMethod
  ) {
    return NextResponse.json({ error: "Faltan datos obligatorios del pedido." }, { status: 400 });
  }

  const zoneInfo = getZoneByName(body.zone);
  if (!zoneInfo) {
    return NextResponse.json({ error: "Zona de entrega no cubierta." }, { status: 400 });
  }

  const deliveryTiming = body.deliveryTiming === "scheduled" ? "scheduled" : "now";
  if (deliveryTiming === "scheduled" && (!body.deliveryDate || !body.deliverySlot)) {
    return NextResponse.json({ error: "Falta la fecha u horario agendado." }, { status: 400 });
  }

  const products = await Promise.all(body.items.map((item) => getProductBySlug(item.slug)));
  const agotado = products.find((p) => p?.stock === 0);
  if (agotado) {
    return NextResponse.json({ error: `${agotado.name} está agotado. Quítalo del carrito para continuar.` }, { status: 400 });
  }
  // Peluche junto a otro regalo: S/ 25 (darcy, 31 dic).
  const otroRegalo = llevaOtroRegalo(products.filter((p): p is NonNullable<typeof p> => Boolean(p)));
  const items: OrderItem[] = body.items.map((item, i) => {
    const product = products[i];
    return {
      productSlug: item.slug,
      productName: product?.name ?? item.slug,
      price: product ? precioEnPedido(product, otroRegalo) : 0,
      quantity: item.quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = zoneInfo.fee;
  const eta = getDeliveryEta(body.zone);

  // Reintento del mismo pedido (doble envío o error de red): devolver el que ya existe.
  const repetido = await findRecentDuplicateOrder(body.customerPhone, subtotal + deliveryFee);
  if (repetido) return NextResponse.json({ order: repetido });

  const order = await createOrder({
    customerName: body.customerName,
    customerPhone: body.customerPhone,
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    zone: zoneInfo.name,
    address: body.address,
    coords: body.coords ?? undefined,
    recipientName: body.recipientName,
    recipientPhone: body.recipientPhone,
    isSurprise: body.isSurprise,
    deliveryTiming,
    deliveryDate:
      deliveryTiming === "scheduled" ? body.deliveryDate! : new Date().toISOString().slice(0, 10),
    deliverySlot:
      deliveryTiming === "scheduled"
        ? body.deliverySlot!
        : eta.covered
          ? eta.etaLabel
          : "Entrega inmediata",
    note: body.note,
    giftMessage: body.giftMessage,
    paymentMethod: body.paymentMethod,
    paymentStatus: "por_verificar",
  });

  if (body.specialDate?.personName && body.specialDate?.monthDay) {
    await addSpecialDate({
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      personName: body.specialDate.personName,
      relationship: body.specialDate.relationship,
      monthDay: body.specialDate.monthDay.slice(5), // keep MM-DD only
    });
  }

  // El pedido ya está guardado: un fallo al avisar al equipo no debe hacer que el cliente reintente.
  await notifyDispatchTeam(order).catch((err) => console.error("notifyDispatchTeam", err));
  scheduleOrderSync(order.id);

  return NextResponse.json({ order });
}
