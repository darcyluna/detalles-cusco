import { createHash } from "node:crypto";
import { after } from "next/server";
import { query } from "@/lib/db";
import { deliveryNotionProperties } from "@/lib/taller";
import { getOrder, listOrders, type Order } from "@/lib/orders";
import { listCustomers, type Customer } from "@/lib/customers";

/**
 * Copia de una sola vía: CRM de la web (Postgres) → base "Pedidos" de Notion.
 *
 * La web es la fuente principal; Notion queda solo para consulta de las
 * áreas (Estrategia, Finanzas, Caja). Cada pedido de la web es una fila de
 * Pedidos, con el código del pedido (DC-00012) en la columna "Pedido".
 *
 * Solo se escriben las columnas que la web conoce. Las que se llenan a mano
 * en Notion (Costo S/, Hora entrega, Comprobante emitido, Reseña pedida,
 * Próximo seguimiento, Fecha para recordar…) nunca se tocan.
 *
 * Cuándo corre:
 *  - al instante, cuando entra un pedido o cambia su estado (scheduleOrderSync);
 *  - una vez al día, repaso completo con /api/cron/notion-sync (vercel.json).
 *
 * Variables de entorno:
 *  - NOTION_TOKEN: secreto de la integración interna de Notion (lo pone darcy en Vercel).
 *  - NOTION_PEDIDOS_DB: id de la base Pedidos (por defecto la de "Áreas de la empresa").
 */

const NOTION_VERSION = "2022-06-28";
const DEFAULT_PEDIDOS_DB = "437f2d7786a8811a8582d3f44186a0d8";

/** Columna nueva que agrega la sincronización si aún no existe en Pedidos. */
const PAYMENT_STATUS_PROP = "Estado de pago";
const PAYMENT_STATUS_LABEL: Record<Order["paymentStatus"], string> = {
  pendiente: "Pendiente",
  por_verificar: "Por verificar",
  confirmado: "Pagado",
};

const STATUS_LABEL: Record<Order["status"], string> = {
  nuevo: "Confirmado",
  en_preparacion: "Armando",
  en_camino: "En camino",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

const OCCASIONS: { label: string; rx: RegExp }[] = [
  { label: "San Valentín", rx: /valent[ií]n|14 de febrero|d[ií]a del amor/i },
  { label: "Día de la Madre", rx: /d[ií]a de la madre|mam[aá]\b|mami/i },
  { label: "Navidad", rx: /navid|navide/i },
  { label: "Año Nuevo", rx: /a[ñn]o nuevo/i },
  { label: "Graduación", rx: /gradua|colegiatura|titula|sustenta|tesis|bachiller/i },
  { label: "Cumpleaños", rx: /cumplea|cumple\b|vuelta al sol|happy birthday/i },
  { label: "Aniversario", rx: /aniversario|novi[oa]|enamorad|pareja|esposa|esposo|te amo|declara/i },
  { label: "Empresa", rx: /empresa|corporativ|\bruc\b|factura|oficina/i },
];

const CHANNELS: { label: string; rx: RegExp }[] = [
  { label: "TikTok", rx: /tik ?tok/i },
  { label: "Instagram", rx: /instagram|\big\b/i },
  { label: "Facebook", rx: /facebook|\bfb\b|messenger/i },
  { label: "Google", rx: /google|maps/i },
  { label: "Anuncio", rx: /anuncio|publicidad|\bads?\b/i },
  { label: "Recomendación", rx: /recomend|un amig|una amig|referid/i },
];

export function isNotionSyncConfigured() {
  return Boolean(process.env.NOTION_TOKEN);
}

export function databaseId() {
  return (process.env.NOTION_PEDIDOS_DB || DEFAULT_PEDIDOS_DB).replace(/-/g, "");
}

export async function notion<T = Record<string, unknown>>(path: string, method: string, body?: unknown): Promise<T> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(`https://api.notion.com/v1/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    if (res.status === 429 || res.status >= 500) {
      const wait = Number(res.headers.get("retry-after")) || attempt + 1;
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(`Notion ${method} ${path}: ${res.status} ${(json as { message?: string }).message ?? ""}`);
    }
    return json as T;
  }
  throw new Error(`Notion ${method} ${path}: demasiados reintentos`);
}

let columnsReady: Promise<void> | null = null;

/** Columnas en la tabla orders para recordar la fila de Notion y no reenviar lo que no cambió. */
export function ensureSyncColumns(): Promise<void> {
  if (!columnsReady) {
    columnsReady = query(
      `ALTER TABLE orders
         ADD COLUMN IF NOT EXISTS notion_page_id TEXT,
         ADD COLUMN IF NOT EXISTS notion_hash TEXT,
         ADD COLUMN IF NOT EXISTS referral TEXT`
    )
      .then(() =>
        query(
          `ALTER TABLE customers
             ADD COLUMN IF NOT EXISTS notion_page_id TEXT,
             ADD COLUMN IF NOT EXISTS notion_hash TEXT`
        )
      )
      .then(() => undefined)
      .catch((err) => {
        columnsReady = null;
        throw err;
      });
  }
  return columnsReady;
}

let paymentColumnReady: Promise<void> | null = null;

/** Agrega la columna "Estado de pago" a Pedidos si todavía no existe. */
function ensurePaymentStatusColumn(): Promise<void> {
  if (!paymentColumnReady) {
    paymentColumnReady = (async () => {
      const db = await notion<{ properties: Record<string, unknown> }>(`databases/${databaseId()}`, "GET");
      if (db.properties[PAYMENT_STATUS_PROP]) return;
      await notion(`databases/${databaseId()}`, "PATCH", {
        properties: {
          [PAYMENT_STATUS_PROP]: {
            select: {
              options: [
                { name: "Pendiente", color: "red" },
                { name: "Por verificar", color: "yellow" },
                { name: "Pagado", color: "green" },
              ],
            },
          },
        },
      });
    })().catch((err) => {
      paymentColumnReady = null;
      throw err;
    });
  }
  return paymentColumnReady;
}

function limaParts(iso: string) {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(d);
  const time = new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return { date, time };
}

function orderText(order: Order) {
  return [
    order.giftMessage,
    order.note,
    ...order.items.map((i) => `${i.productName} ${i.productSlug} ${i.customization ?? ""}`),
  ]
    .filter(Boolean)
    .join(" ");
}

export function detectOccasion(order: Order): string | undefined {
  const text = orderText(order);
  return OCCASIONS.find((o) => o.rx.test(text))?.label;
}

export function detectChannel(order: Order, referral?: string | null): string {
  const hint = `${referral ?? ""} ${order.note ?? ""}`;
  const found = CHANNELS.find((c) => c.rx.test(hint));
  if (found) return found.label;
  return order.source === "web" ? "Web" : "WhatsApp directo";
}

function paymentMethodLabel(order: Order): string {
  switch (order.paymentMethod) {
    case "yape_plin":
      return /plin/i.test(order.paymentProof?.destination ?? "") ? "Plin" : "Yape";
    case "transferencia":
      return "Transferencia";
    case "link_pago":
      return "Tarjeta";
    case "efectivo":
      return "Efectivo";
  }
}

const text = (value: string | undefined) => ({
  rich_text: value ? [{ type: "text", text: { content: value.slice(0, 1900) } }] : [],
});
const select = (value: string | undefined) => ({ select: value ? { name: value } : null });

export function buildNotionProperties(order: Order, referral?: string | null) {
  const { date, time } = limaParts(order.createdAt);
  const products = order.items
    .map((i) => `${i.quantity > 1 ? `${i.quantity}× ` : ""}${i.productName}`)
    .join(", ");
  return {
    Pedido: { title: [{ type: "text", text: { content: order.id } }] },
    Cliente: text(order.customerName),
    Teléfono: { phone_number: order.customerPhone || null },
    "Canal de origen": select(detectChannel(order, referral)),
    Ocasión: select(detectOccasion(order)),
    Producto: text(products),
    Estado: select(STATUS_LABEL[order.status]),
    [PAYMENT_STATUS_PROP]: select(PAYMENT_STATUS_LABEL[order.paymentStatus]),
    "Monto S/": { number: order.total },
    "Medio de pago": select(paymentMethodLabel(order)),
    Distrito: text(order.zone),
    Fecha: { date: { start: date } },
    "Hora pedido": text(time),
  };
}

type SyncState = { notion_page_id: string | null; notion_hash: string | null; referral: string | null };

async function findPageByOrderId(orderId: string): Promise<string | undefined> {
  const res = await notion<{ results: { id: string }[] }>(`databases/${databaseId()}/query`, "POST", {
    filter: { property: "Pedido", title: { equals: orderId } },
    page_size: 1,
  });
  return res.results[0]?.id;
}

async function isAnotherOrder(pageId: string, orderId: string): Promise<boolean> {
  const page = await notion<{ properties?: Record<string, { title?: { plain_text: string }[] }> }>(`pages/${pageId}`, "GET");
  const title = (page.properties?.["Pedido"]?.title ?? []).map((t) => t.plain_text).join("");
  const id = /^(?:WA|DC)-\d+/.exec(title.trim())?.[0];
  return Boolean(id && id !== orderId);
}

/** Envía un pedido a Notion. Devuelve "created", "updated" o "unchanged". */
export async function syncOrderToNotion(order: Order): Promise<"created" | "updated" | "unchanged"> {
  await ensureSyncColumns();
  await ensurePaymentStatusColumn();

  const [state] = await query<SyncState>(
    "SELECT notion_page_id, notion_hash, referral FROM orders WHERE id = $1",
    [order.id]
  );
  // Los pedidos WA- nacen en Notion: solo se devuelve su avance, sin tocar lo que escribió Sofía.
  const bornInNotion = order.source === "notion";
  if (bornInNotion && !state?.notion_page_id) return "unchanged";
  const properties = {
    ...(bornInNotion
      ? {
          Estado: select(STATUS_LABEL[order.status]),
          [PAYMENT_STATUS_PROP]: select(PAYMENT_STATUS_LABEL[order.paymentStatus]),
        }
      : buildNotionProperties(order, state?.referral)),
    ...(await deliveryNotionProperties(order.id)),
  };
  const hash = createHash("sha1").update(JSON.stringify(properties)).digest("hex");
  if (state?.notion_page_id && state.notion_hash === hash) return "unchanged";

  let pageId = state?.notion_page_id ?? (await findPageByOrderId(order.id));
  let result: "created" | "updated";
  if (pageId) {
    try {
      // El equipo a veces convierte la fila en otro pedido (DC- pasa a ser WA-): esa ya no se toca.
      if (!bornInNotion && (await isAnotherOrder(pageId, order.id))) return "unchanged";
      await notion(`pages/${pageId}`, "PATCH", { properties });
      result = "updated";
    } catch (err) {
      // La fila se borró o se archivó en Notion: se vuelve a crear.
      if (bornInNotion || !/40[04]/.test(String(err))) throw err;
      pageId = undefined;
    }
  }
  if (!pageId) {
    const page = await notion<{ id: string }>("pages", "POST", {
      parent: { database_id: databaseId() },
      properties,
    });
    pageId = page.id;
    result = "created";
  }
  await query("UPDATE orders SET notion_page_id = $2, notion_hash = $3 WHERE id = $1", [order.id, pageId, hash]);
  return result!;
}

/**
 * Copia el pedido a Notion después de responder la petición, sin hacer
 * esperar al cliente ni romper el pedido si Notion falla.
 */
export function scheduleOrderSync(orderId: string) {
  if (!isNotionSyncConfigured()) return;
  const run = async () => {
    try {
      const order = await getOrder(orderId);
      if (order) await syncOrderToNotion(order);
    } catch (err) {
      console.error("[notion-sync]", orderId, err);
    }
  };
  try {
    after(run);
  } catch {
    void run();
  }
}

/** Guarda la red por la que el cliente dice que nos conoció (Instagram, TikTok…). */
export async function setOrderReferral(orderId: string, referral: string) {
  await ensureSyncColumns();
  await query("UPDATE orders SET referral = $2 WHERE id = $1", [orderId, referral.slice(0, 80)]);
}

/**
 * Contactos del CRM que todavía no compraron: van a Pedidos como una fila
 * en estado "Consulta" (título CL-<teléfono>), para que Notion muestre a
 * todos los clientes y no solo a los que ya tienen pedido.
 */
export function buildContactProperties(customer: Customer) {
  const { date } = limaParts(customer.createdAt);
  const channel = CHANNELS.find((c) => c.rx.test(customer.notes ?? ""))?.label ?? "WhatsApp directo";
  return {
    Pedido: { title: [{ type: "text", text: { content: `CL-${customer.phone}` } }] },
    Cliente: text(customer.name),
    Teléfono: { phone_number: customer.phone || null },
    "Canal de origen": select(channel),
    Estado: select("Consulta"),
    Fecha: { date: { start: date } },
  };
}

type ContactSyncState = { notion_page_id: string | null; notion_hash: string | null };

export async function syncContactToNotion(customer: Customer): Promise<"created" | "updated" | "unchanged"> {
  await ensureSyncColumns();
  const [state] = await query<ContactSyncState>(
    "SELECT notion_page_id, notion_hash FROM customers WHERE phone = $1",
    [customer.phone]
  );
  const properties = buildContactProperties(customer);
  const hash = createHash("sha1").update(JSON.stringify(properties)).digest("hex");
  if (state?.notion_page_id && state.notion_hash === hash) return "unchanged";

  let pageId = state?.notion_page_id ?? (await findPageByOrderId(`CL-${customer.phone}`));
  let result: "created" | "updated";
  if (pageId) {
    try {
      // Si el equipo ya cambió el estado en Notion (Cotizado, Perdido…), no se pisa.
      const { Estado: _estado, ...rest } = properties;
      void _estado;
      await notion(`pages/${pageId}`, "PATCH", { properties: rest });
      result = "updated";
    } catch (err) {
      if (!/40[04]/.test(String(err))) throw err;
      pageId = undefined;
    }
  }
  if (!pageId) {
    const page = await notion<{ id: string }>("pages", "POST", {
      parent: { database_id: databaseId() },
      properties,
    });
    pageId = page.id;
    result = "created";
  }
  await query("UPDATE customers SET notion_page_id = $2, notion_hash = $3 WHERE phone = $1", [
    customer.phone,
    pageId,
    hash,
  ]);
  return result!;
}

/** Repaso completo: envía todo pedido nuevo o con cambios, y los contactos que solo consultaron. */
export async function syncAllOrdersToNotion() {
  const [orders, customers] = await Promise.all([listOrders(), listCustomers()]);
  const buyers = new Set(orders.map((o) => o.customerPhone));
  const contacts = customers.filter((c) => c.totalOrders === 0 && !buyers.has(c.phone));
  const summary = {
    total: orders.length + contacts.length,
    orders: orders.length,
    contacts: contacts.length,
    created: 0,
    updated: 0,
    unchanged: 0,
    failed: 0,
    errors: [] as string[],
  };
  for (const order of orders) {
    try {
      summary[await syncOrderToNotion(order)]++;
    } catch (err) {
      summary.failed++;
      if (summary.errors.length < 5) summary.errors.push(`${order.id}: ${String(err)}`);
    }
  }
  for (const contact of contacts) {
    try {
      summary[await syncContactToNotion(contact)]++;
    } catch (err) {
      summary.failed++;
      if (summary.errors.length < 5) summary.errors.push(`CL-${contact.phone}: ${String(err)}`);
    }
  }
  return summary;
}
