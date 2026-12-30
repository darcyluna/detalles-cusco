import { query } from "@/lib/db";
import { upsertCustomer } from "@/lib/customers";
import { getAllPublishedProducts, type Product } from "@/lib/catalog";
import { findZoneLoose } from "@/lib/delivery";
import { databaseId, ensureSyncColumns, isNotionSyncConfigured, notion } from "@/lib/notion-sync";
import { updateOrderStatus, type Order } from "@/lib/orders";
import { ensureTallerTables, PICKUP_ZONE, setDispatch } from "@/lib/taller";
import { limaDate, limaInstant, limaTime, parseHour } from "@/lib/taller-horas";

/**
 * Trae a la web los pedidos de WhatsApp que Sofía anota en Notion (base
 * Pedidos, código WA-0XX), para que el taller vea una sola lista.
 *
 * Notion manda en los datos del cliente hasta que alguien los corrige en el
 * taller o el pedido sale. El avance (armado, salida, entrega) lo manda el
 * taller y vuelve a Notion con syncOrderToNotion.
 */

type NotionProperty = {
  title?: { plain_text: string }[];
  rich_text?: { plain_text: string }[];
  select?: { name: string } | null;
  number?: number | null;
  phone_number?: string | null;
  date?: { start: string } | null;
};

export type NotionPedido = { id: string; properties: Record<string, NotionProperty> };

const STATUS: Record<string, Order["status"]> = {
  Confirmado: "nuevo",
  Armando: "en_preparacion",
  "En camino": "en_camino",
  Entregado: "entregado",
  Cancelado: "cancelado",
  // Venta que no se concretó: en el taller es lo mismo que cancelada.
  Perdido: "cancelado",
};
const STATUS_RANK: Order["status"][] = ["nuevo", "en_preparacion", "en_camino", "entregado", "cancelado"];

function plain(p: NotionProperty | undefined) {
  return (p?.title ?? p?.rich_text ?? []).map((t) => t.plain_text).join("").trim();
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** El motorizado y el taller ven qué lleva, no cuánto costó. */
function withoutPrice(text: string) {
  return text.replace(/\s*(?:de\s+)?S\/\s*\d+(?:[.,]\d+)?/g, "").trim();
}

/** "Ana (recibe Bea Ejemplo, 900 000 001)" → cliente Ana, recibe Bea Ejemplo. */
function parsePeople(text: string) {
  const match = /^(.*?)\s*\((?:.*?\b)?recibe\s+(.+?)\)?$/i.exec(text);
  if (!match) return { customerName: text.replace(/\s*\(.*\)$/, "") };
  const phone = /\+?\d[\d ]{7,}\d/.exec(match[2])?.[0].trim();
  const name = match[2].replace(phone ?? "", "").replace(/[\s,;:]+$/, "").trim();
  return { customerName: match[1].trim(), recipientName: name || undefined, recipientPhone: phone };
}

export function parsePedido(page: NotionPedido, products: Pick<Product, "slug" | "name">[]) {
  const p = page.properties;
  const title = plain(p["Pedido"]);
  const id = /^(?:WA|DC)-\d+/.exec(title)?.[0];
  const status = STATUS[p["Estado"]?.select?.name ?? ""];
  if (!id || !status) return null;

  const productText = plain(p["Producto"]) || "Por confirmar";
  const place = plain(p["Distrito"]);
  const [area, ...rest] = place.split(":");
  const zone = findZoneLoose(area)?.name ?? findZoneLoose(place)?.name ?? (area.trim().slice(0, 80) || "Por confirmar");
  const pin = /(-1[2-5]\.\d{4,})\s*,\s*(-7[0-3]\.\d{4,})/.exec(place);

  const fecha = p["Fecha"]?.date?.start ?? "";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(fecha);
  const at = fecha && !dateOnly ? new Date(fecha) : null;
  const date = at ? limaDate(at) : dateOnly ? fecha : "";
  const time = at ? limaTime(at) : (parseHour(title) ?? parseHour(plain(p["Hora entrega"])) ?? "");

  const price = p["Monto S/"]?.number ?? 0;
  const fee = p["Envío S/"]?.number ?? 0;
  const wanted = normalize(productText);
  const product = products.find((x) => wanted.includes(normalize(x.name)));

  return {
    id,
    pageId: page.id,
    status,
    ...parsePeople(plain(p["Cliente"])),
    customerPhone: p["Teléfono"]?.phone_number ?? "",
    item: { slug: product?.slug ?? "sin-catalogo", name: withoutPrice(productText).slice(0, 300), price },
    subtotal: price,
    fee,
    total: price + fee,
    zone,
    address: zone === PICKUP_ZONE ? place : rest.join(":").trim() || place || "Por confirmar",
    coords: pin ? { lat: Number(pin[1]), lng: Number(pin[2]) } : undefined,
    date,
    agreedAt: limaInstant(date, time),
    isSurprise: /sorpresa/i.test(`${title} ${productText} ${place}`),
    paid: p["Estado de pago"]?.select?.name === "Pagado",
    advance: p["Adelanto S/"]?.number ?? null,
  };
}

type Pedido = NonNullable<ReturnType<typeof parsePedido>>;

/** Una entrega que consta en Pedidos. Solo se muestra: no se guarda en la web. */
export type TallerDelivery = {
  id: string;
  customerPhone: string;
  customerName: string;
  recipientName: string;
  product: string;
  zone: string;
  total: number;
  day: string;
  /** "16:50", o vacío si nadie anotó la hora real. */
  time: string;
  aboutTime: boolean;
};

/** Hora real de entrega: la primera escrita, sin contar lo que va entre paréntesis ("acordada 3 p. m."). */
function deliveredHour(text: string) {
  const clean = text.replace(/\([^)]*\)|\[[^\]]*\]/g, " ");
  if (/recojo/i.test(clean) || /programada/i.test(text)) return { time: "", aboutTime: false };
  return { time: parseHour(clean, "first") ?? "", aboutTime: clean.includes("~") };
}

/** Entregas ya cerradas en Pedidos, de la más nueva a la más antigua. Las marcadas "NO CUENTA" no son nuestras. */
export function listDeliveries(pages: NotionPedido[], products: Pick<Product, "slug" | "name">[]): TallerDelivery[] {
  return pages
    .flatMap((page) => {
      const o = parsePedido(page, products);
      if (!o || o.status !== "entregado" || /no cuenta/i.test(plain(page.properties["Pedido"]))) return [];
      return [
        {
          id: o.id,
          customerPhone: o.customerPhone,
          customerName: o.customerName,
          recipientName: o.recipientName ?? "",
          product: o.item.name,
          zone: /\bpin\b/i.test(o.zone) ? "" : o.zone,
          total: o.total,
          day: o.date,
          ...deliveredHour(plain(page.properties["Hora entrega"])),
        },
      ];
    })
    .sort((a, b) => b.day.localeCompare(a.day) || b.time.localeCompare(a.time) || b.id.localeCompare(a.id));
}

/**
 * El bot de WhatsApp crea un DC- cuando llega el voucher y el equipo a veces
 * renombra esa misma fila de Notion como WA-. El pedido queda con el código
 * nuevo y la copia de la web se cierra, para que no se arme dos veces.
 */
async function closeRenamedCopies(pages: NotionPedido[]) {
  const titleByPage = new Map(
    pages.map((p) => [p.id.replace(/-/g, ""), /^(?:WA|DC)-\d+/.exec(plain(p.properties["Pedido"]))?.[0]])
  );
  const open = await query<{ id: string; notion_page_id: string }>(
    `SELECT id, notion_page_id FROM orders
      WHERE id LIKE 'DC-%' AND notion_page_id IS NOT NULL AND status NOT IN ('entregado', 'cancelado')`
  );
  for (const order of open) {
    const current = titleByPage.get(order.notion_page_id.replace(/-/g, ""));
    if (current && current !== order.id) await updateOrderStatus(order.id, "cancelado", { stock: false });
  }
}

async function savePedido(o: Pedido) {
  // Pedidos de la web (DC-): los datos los manda la web; de Notion solo se toma
  // el estado (p. ej. duplicados o pruebas que el equipo canceló allí).
  if (o.id.startsWith("DC-")) {
    const [web] = await query<{ status: Order["status"] }>("SELECT status FROM orders WHERE id = $1", [o.id]);
    if (web && STATUS_RANK.indexOf(o.status) > STATUS_RANK.indexOf(web.status)) {
      await updateOrderStatus(o.id, o.status, { stock: false });
    }
    return;
  }
  const [existing] = await query<{ status: Order["status"]; payment_status: string; locked: boolean }>(
    `SELECT o.status, o.payment_status, (d.edited_at IS NOT NULL OR d.departed_at IS NOT NULL) AS locked
       FROM orders o LEFT JOIN order_dispatch d ON d.order_id = o.id WHERE o.id = $1`,
    [o.id]
  );
  // Un pedido que ya terminó antes de llegar aquí no hace falta en el taller.
  if (!existing && (o.status === "entregado" || o.status === "cancelado")) return;

  if (!existing) {
    await query(
      `INSERT INTO orders
         (id, customer_name, customer_phone, subtotal, delivery_fee, total, zone, address, coords_lat, coords_lng,
          recipient_name, recipient_phone, is_surprise, delivery_timing, delivery_date, delivery_slot,
          payment_method, payment_status, status, source, notion_page_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'scheduled',$14,$15,'yape_plin','por_verificar','nuevo','notion',$16)
       ON CONFLICT (id) DO NOTHING`,
      [...orderValues(o), o.pageId]
    );
    await query(
      `INSERT INTO order_items (order_id, product_slug, product_name, price, quantity) VALUES ($1,$2,$3,$4,1)`,
      [o.id, o.item.slug, o.item.name, o.item.price]
    );
    if (o.customerPhone) await upsertCustomer(o.customerPhone, o.customerName, "pedido");
  } else if (!existing.locked) {
    await query(
      `UPDATE orders SET customer_name = $2, customer_phone = $3, subtotal = $4, delivery_fee = $5, total = $6,
              zone = $7, address = $8, coords_lat = $9, coords_lng = $10, recipient_name = $11, recipient_phone = $12,
              is_surprise = $13, delivery_date = $14, delivery_slot = $15
        WHERE id = $1`,
      orderValues(o)
    );
  }
  if (!existing?.locked) await setDispatch(o.id, { agreed_at: o.agreedAt });

  if (o.paid && existing?.payment_status !== "confirmado") {
    await query("UPDATE orders SET payment_status = 'confirmado' WHERE id = $1", [o.id]);
    await setDispatch(o.id, { paid_at: new Date(), paid_amount: o.advance || o.total });
  }
  // Notion solo hace avanzar el estado: nunca devuelve un pedido a un paso anterior.
  const current = existing?.status ?? "nuevo";
  // Sin tocar stock: las ventas de WhatsApp se restan a mano en /admin.
  if (STATUS_RANK.indexOf(o.status) > STATUS_RANK.indexOf(current)) await updateOrderStatus(o.id, o.status, { stock: false });
}

function orderValues(o: Pedido) {
  return [
    o.id,
    o.customerName || o.customerPhone || "Cliente de WhatsApp",
    o.customerPhone,
    o.subtotal,
    o.fee,
    o.total,
    o.zone,
    o.address,
    o.coords?.lat ?? null,
    o.coords?.lng ?? null,
    o.recipientName ?? null,
    o.recipientPhone ?? null,
    o.isSurprise,
    o.date,
    o.agreedAt ? limaTime(o.agreedAt) : "Por coordinar",
  ];
}

export async function importPages(pages: NotionPedido[]) {
  await Promise.all([ensureTallerTables(), ensureSyncColumns()]);
  const products = await getAllPublishedProducts();
  for (const page of pages) {
    const pedido = parsePedido(page, products);
    if (!pedido) continue;
    try {
      await savePedido(pedido);
    } catch (err) {
      console.error("[taller-notion]", pedido.id, err);
    }
  }
  await closeRenamedCopies(pages);
  return listDeliveries(pages, products);
}

const REFRESH_MS = 60_000;
type ImportResult = { ok: boolean; deliveries: TallerDelivery[] };
let lastRun = 0;
let last: Promise<ImportResult> = Promise.resolve({ ok: true, deliveries: [] });

/**
 * Lee Notion como máximo una vez por minuto. Devuelve ok = false si no está
 * configurado o falló, para avisar en pantalla en vez de esconderlo.
 */
export async function importWhatsAppOrders(): Promise<ImportResult> {
  if (!isNotionSyncConfigured()) return { ok: false, deliveries: [] };
  if (Date.now() - lastRun >= REFRESH_MS) {
    lastRun = Date.now();
    last = readNotion(last);
  }
  return last;
}

async function readNotion(previous: Promise<ImportResult>): Promise<ImportResult> {
  try {
    // Todos los WA- y DC- (son pocos): así un pedido que pasó a Entregado o
    // Cancelado en Notion después de su fecha también se cierra en el taller.
    const pages: NotionPedido[] = [];
    let cursor: string | undefined;
    do {
      const res: { results: NotionPedido[]; has_more?: boolean; next_cursor?: string | null } = await notion(
        `databases/${databaseId()}/query`,
        "POST",
        {
          filter: {
            or: [
              { property: "Pedido", title: { starts_with: "WA-" } },
              { property: "Pedido", title: { starts_with: "DC-" } },
            ],
          },
          page_size: 100,
          ...(cursor ? { start_cursor: cursor } : {}),
        }
      );
      pages.push(...res.results);
      cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
    } while (cursor && pages.length < 1000);
    return { ok: true, deliveries: await importPages(pages) };
  } catch (err) {
    console.error("[taller-notion]", err);
    return { ok: false, deliveries: (await previous).deliveries };
  }
}
