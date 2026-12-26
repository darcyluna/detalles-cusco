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
  const id = /^WA-\d+/.exec(title)?.[0];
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

async function savePedido(o: Pedido) {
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
  if (STATUS_RANK.indexOf(o.status) > STATUS_RANK.indexOf(current)) await updateOrderStatus(o.id, o.status);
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
}

const REFRESH_MS = 60_000;
let lastRun = 0;
let lastOk = true;

/**
 * Lee Notion como máximo una vez por minuto. Devuelve false si no está
 * configurado o falló, para avisar en pantalla en vez de esconderlo.
 */
export async function importWhatsAppOrders(): Promise<boolean> {
  if (!isNotionSyncConfigured()) return false;
  if (Date.now() - lastRun < REFRESH_MS) return lastOk;
  lastRun = Date.now();
  try {
    const since = limaDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000));
    const estado = (name: string) => ({ property: "Estado", select: { equals: name } });
    const res = await notion<{ results: NotionPedido[] }>(`databases/${databaseId()}/query`, "POST", {
      filter: {
        and: [
          { property: "Pedido", title: { starts_with: "WA-" } },
          {
            or: [
              { property: "Fecha", date: { on_or_after: since } },
              estado("Confirmado"),
              estado("Armando"),
              estado("En camino"),
            ],
          },
        ],
      },
      page_size: 100,
    });
    await importPages(res.results);
    lastOk = true;
  } catch (err) {
    console.error("[taller-notion]", err);
    lastOk = false;
  }
  return lastOk;
}
