import { NextRequest, NextResponse } from "next/server";
import { createOrder, findRecentDuplicateOrder, type OrderItem, type Order } from "@/lib/orders";
import { getProductBySlug } from "@/lib/catalog";
import { getZoneByName, getDeliveryEta } from "@/lib/delivery";
import { abrirTarjeta } from "@/lib/tarjeta-pedido";
import { notifyDispatchTeam } from "@/lib/notify";
import { scheduleOrderSync } from "@/lib/notion-sync";
import { limaDate } from "@/lib/taller-horas";
import { llevaOtroRegalo, precioEnPedido } from "@/lib/precio-peluche";
import { decodificar, esPersonalizado, productoPersonalizado } from "@/lib/ramo";
import { PELUCHES } from "@/data/peluches";
import { SITE_URL } from "@/lib/site";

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

  // «Arma tu ramo»: el precio se recalcula aquí con el código del diseño.
  const pelucheNombre = (n: number) => PELUCHES.find((p) => p.n === n)?.name;
  const products = await Promise.all(
    body.items.map((item) => (esPersonalizado(item.slug) ? (productoPersonalizado(item.slug, pelucheNombre) ?? undefined) : getProductBySlug(item.slug)))
  );
  if (body.items.some((item, i) => esPersonalizado(item.slug) && !products[i])) {
    return NextResponse.json({ error: "No pudimos leer tu ramo personalizado. Ármalo de nuevo, por favor." }, { status: 400 });
  }
  const disenos = body.items.filter((item) => esPersonalizado(item.slug));
  const peluchesDeRamos = await Promise.all(
    disenos.map((item) => {
      const slug = PELUCHES.find((p) => p.n === decodificar(item.slug)?.peluche)?.slug;
      return slug ? getProductBySlug(slug) : undefined;
    })
  );
  const agotado = [...products, ...peluchesDeRamos].find((p) => p?.stock === 0);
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
      deliveryTiming === "scheduled" ? body.deliveryDate! : limaDate(),
    deliverySlot:
      deliveryTiming === "scheduled"
        ? body.deliverySlot!
        : eta.covered
          ? eta.etaLabel
          : "Entrega inmediata",
    // El taller abre el mismo ramo en 3D desde la nota.
    note: [body.note, ...disenos.map((item) => `Ramo en 3D: ${SITE_URL}/personalizado?r=${item.slug}`)].filter(Boolean).join("\n") || undefined,
    giftMessage: body.giftMessage,
    paymentMethod: body.paymentMethod,
    paymentStatus: "por_verificar",
  });

  // El pedido ya está guardado: un fallo al avisar al equipo no debe hacer que el cliente reintente.
  await notifyDispatchTeam(order).catch((err) => console.error("notifyDispatchTeam", err));
  scheduleOrderSync(order.id);

  // Solo para el pedido recién hecho: con este código el cliente ve su tarjeta y anota el cumpleaños.
  const tarjeta = await abrirTarjeta(order.id).then((t) => t?.code ?? null, () => null);
  return NextResponse.json({ order, tarjeta });
}
