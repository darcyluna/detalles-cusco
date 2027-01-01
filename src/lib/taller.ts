import { randomBytes } from "node:crypto";
import { query } from "@/lib/db";
import { getAllPublishedProducts } from "@/lib/catalog";
import { ensureOrderExtraColumns, getOrder, listOrders, updateOrderStatus, type Order } from "@/lib/orders";
import { agreedFromOrder, limaDate, limaInstant, limaTime } from "@/lib/taller-horas";
import { recorridos, tarjetasPorPedido, type Recorrido, type TarjetaResumen } from "@/lib/tarjeta-pedido";
import type { TallerRole } from "@/lib/taller-auth";

/**
 * Taller y reparto: lo que pasa con un pedido desde que se arma hasta que se entrega.
 *
 * Reglas (darcy, 22 dic 2026): el armado empieza con el voucher; ningún pedido
 * sale sin foto, visto bueno y pago confirmado por darcy; el motorizado no
 * recibe efectivo y, si es sorpresa, no ve quién lo envía.
 */

export const PICKUP_ZONE = "Recojo en tienda";

export class TallerError extends Error {}

type DispatchRow = {
  order_id: string;
  agreed_at: Date | null;
  edited_at: Date | null;
  armed_at: Date | null;
  approved_at: Date | null;
  approved_by: string | null;
  paid_at: Date | null;
  paid_amount: string | null;
  courier_token: string | null;
  departed_at: Date | null;
  absent_at: Date | null;
  delivered_at: Date | null;
};

type PhotoRow = { id: string; order_id: string; kind: PhotoKind; created_at: Date };
export type PhotoKind = "arreglo" | "entrega";

export type TallerOrder = {
  id: string;
  source: string;
  customerName: string;
  customerPhone: string;
  recipientName: string;
  recipientPhone: string;
  items: { name: string; quantity: number; image?: string; detail?: string }[];
  zone: string;
  address: string;
  coords?: { lat: number; lng: number };
  isPickup: boolean;
  isSurprise: boolean;
  giftMessage: string;
  note: string;
  total: number;
  paidAmount: number | null;
  balance: number;
  voucher?: Order["paymentProof"];
  createdAt: string;
  agreedAt: string | null;
  /** Día de entrega (Lima), aunque todavía falte la hora. */
  day: string;
  armedAt: string | null;
  photoId: string | null;
  photoAt: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  paid: boolean;
  /** El cliente todavía no mandó la captura: no se arma. */
  awaitingVoucher: boolean;
  departedAt: string | null;
  absentAt: string | null;
  deliveredAt: string | null;
  deliveryPhotoId: string | null;
  cancelled: boolean;
  /** Tarjeta del cliente, si ya se le dio su código de compra. */
  card: TarjetaResumen | null;
  /** Mensajes del recorrido que ya se mandaron al cliente. */
  sent: string[];
  /** El cliente ya dejó una fecha para recordar. */
  hasDate: boolean;
  /** Datos que faltan para poder mandarlo con el motorizado. */
  missing: string[];
};

let tablesReady: Promise<unknown> | null = null;

export function ensureTallerTables() {
  tablesReady ??= ensureOrderExtraColumns()
    .then(() =>
      query(`
        CREATE TABLE IF NOT EXISTS order_dispatch (
          order_id TEXT PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
          agreed_at TIMESTAMPTZ,
          edited_at TIMESTAMPTZ,
          armed_at TIMESTAMPTZ,
          approved_at TIMESTAMPTZ,
          approved_by TEXT,
          paid_at TIMESTAMPTZ,
          paid_amount NUMERIC,
          courier_token TEXT UNIQUE,
          departed_at TIMESTAMPTZ,
          absent_at TIMESTAMPTZ,
          delivered_at TIMESTAMPTZ
        );
        CREATE TABLE IF NOT EXISTS order_photos (
          id TEXT PRIMARY KEY,
          order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
          kind TEXT NOT NULL,
          mime TEXT NOT NULL,
          bytes BYTEA NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS order_photos_order_idx ON order_photos (order_id, created_at);
      `)
    )
    .catch((err) => {
      tablesReady = null;
      throw err;
    });
  return tablesReady;
}

const iso = (d: Date | null | undefined) => (d ? new Date(d).toISOString() : null);

function isPlaceholder(text: string) {
  return !text.trim() || /^por confirmar$/i.test(text.trim());
}

function toTallerOrder(
  order: Order,
  d: DispatchRow | undefined,
  photos: PhotoRow[],
  images: Map<string, string>,
  card: TarjetaResumen | undefined,
  path: Recorrido | undefined
): TallerOrder {
  const agreed = d?.agreed_at ?? agreedFromOrder(order);
  const isPickup = order.zone === PICKUP_ZONE;
  const paid = order.paymentStatus === "confirmado";
  const paidAmount = d?.paid_amount != null ? Number(d.paid_amount) : null;
  // Si quien recibe es otra persona y no dejó teléfono, hay que pedirlo.
  const recipientPhone = order.recipientPhone ?? (order.recipientName ? "" : order.customerPhone);
  const latest = (kind: PhotoKind) => photos.filter((p) => p.kind === kind).at(-1);
  const arreglo = latest("arreglo");

  const missing: string[] = [];
  if (!agreed) missing.push("hora");
  if (!isPickup) {
    if (isPlaceholder(order.address)) missing.push("dirección");
    if (!recipientPhone) missing.push("teléfono de quien recibe");
  }

  return {
    id: order.id,
    source: order.source ?? "web",
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    recipientName: order.recipientName ?? order.customerName,
    recipientPhone,
    items: order.items.map((i) => ({
      name: i.productName,
      quantity: i.quantity,
      image: images.get(i.productSlug),
      detail: i.customization,
    })),
    zone: order.zone,
    address: order.address,
    coords: order.coords,
    isPickup,
    isSurprise: Boolean(order.isSurprise),
    giftMessage: order.giftMessage ?? "",
    note: order.note ?? "",
    total: order.total,
    paidAmount,
    balance: paid && paidAmount !== null ? Math.max(0, Math.round((order.total - paidAmount) * 100) / 100) : 0,
    voucher: order.paymentProof,
    createdAt: order.createdAt,
    agreedAt: iso(agreed),
    day: agreed
      ? limaDate(new Date(agreed))
      : /^\d{4}-\d{2}-\d{2}$/.test(order.deliveryDate)
        ? order.deliveryDate
        : limaDate(new Date(order.createdAt)),
    armedAt: iso(d?.armed_at),
    photoId: arreglo?.id ?? null,
    photoAt: iso(arreglo?.created_at),
    approvedAt: iso(d?.approved_at),
    approvedBy: d?.approved_by ?? null,
    paid,
    awaitingVoucher: order.paymentStatus === "pendiente",
    departedAt: iso(d?.departed_at),
    absentAt: iso(d?.absent_at),
    deliveredAt: iso(d?.delivered_at),
    deliveryPhotoId: latest("entrega")?.id ?? null,
    cancelled: order.status === "cancelado",
    card: card ?? null,
    sent: path?.sent ?? [],
    hasDate: path?.hasDate ?? false,
    missing,
  };
}

/** Pedidos abiertos y los entregados desde el taller en los últimos 60 días. */
export async function listTallerOrders(): Promise<TallerOrder[]> {
  await ensureTallerTables();
  const [orders, dispatch, photos, products, cards, paths] = await Promise.all([
    listOrders(),
    query<DispatchRow>("SELECT * FROM order_dispatch"),
    query<PhotoRow>("SELECT id, order_id, kind, created_at FROM order_photos ORDER BY created_at"),
    getAllPublishedProducts(),
    tarjetasPorPedido(),
    recorridos(),
  ]);
  const byOrder = new Map(dispatch.map((d) => [d.order_id, d]));
  const images = new Map(products.flatMap((p) => (p.image ? [[p.slug, p.image] as const] : [])));
  const since = Date.now() - 60 * 24 * 60 * 60 * 1000;

  return orders
    .filter((o) => {
      if (o.status === "cancelado") return false;
      if (o.status !== "entregado") return true;
      const delivered = byOrder.get(o.id)?.delivered_at;
      return Boolean(delivered && new Date(delivered).getTime() > since);
    })
    .map((o) => toTallerOrder(o, byOrder.get(o.id), photos.filter((p) => p.order_id === o.id), images, cards.get(o.id), paths.get(o.id)))
    .sort((a, b) => (a.agreedAt ?? "9999").localeCompare(b.agreedAt ?? "9999"));
}

export async function getTallerOrder(id: string): Promise<TallerOrder | undefined> {
  await ensureTallerTables();
  const order = await getOrder(id);
  if (!order) return undefined;
  const [[dispatch], photos, products, cards, paths] = await Promise.all([
    query<DispatchRow>("SELECT * FROM order_dispatch WHERE order_id = $1", [id]),
    query<PhotoRow>("SELECT id, order_id, kind, created_at FROM order_photos WHERE order_id = $1 ORDER BY created_at", [id]),
    getAllPublishedProducts(),
    tarjetasPorPedido([id]),
    recorridos([id]),
  ]);
  const images = new Map(products.flatMap((p) => (p.image ? [[p.slug, p.image] as const] : [])));
  return toTallerOrder(order, dispatch, photos, images, cards.get(id), paths.get(id));
}

export async function getOrderIdByCourierToken(token: string): Promise<string | undefined> {
  if (!/^[\w-]{32}$/.test(token)) return undefined;
  await ensureTallerTables();
  const [row] = await query<{ order_id: string }>("SELECT order_id FROM order_dispatch WHERE courier_token = $1", [token]);
  return row?.order_id;
}

type DispatchColumn = Exclude<keyof DispatchRow, "order_id">;

export async function setDispatch(id: string, values: Partial<Record<DispatchColumn, Date | string | number | null>>) {
  await ensureTallerTables();
  const columns = Object.keys(values) as DispatchColumn[];
  await query(
    `INSERT INTO order_dispatch (order_id, ${columns.join(", ")})
     VALUES ($1, ${columns.map((_, i) => `$${i + 2}`).join(", ")})
     ON CONFLICT (order_id) DO UPDATE SET ${columns.map((c) => `${c} = EXCLUDED.${c}`).join(", ")}`,
    [id, ...columns.map((c) => values[c])]
  );
}

/* ---------- Fotos ---------- */

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

function imageMime(bytes: Buffer): string | null {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

/**
 * Las fotos se guardan en la base de datos y no en un enlace público, porque
 * en las de entrega salen personas. Solo se ven con sesión del equipo.
 */
export async function savePhoto(orderId: string, kind: PhotoKind, file: unknown) {
  if (!(file instanceof File)) throw new TallerError("No llegó la foto. Tómala de nuevo.");
  if (file.size > MAX_PHOTO_BYTES) throw new TallerError("La foto pesa demasiado.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = imageMime(bytes);
  if (!mime) throw new TallerError("Ese archivo no es una foto.");
  await query("INSERT INTO order_photos (id, order_id, kind, mime, bytes) VALUES ($1, $2, $3, $4, $5)", [
    randomBytes(16).toString("hex"),
    orderId,
    kind,
    mime,
    bytes,
  ]);
}

export async function getPhoto(id: string) {
  await ensureTallerTables();
  const [row] = await query<{ mime: string; bytes: Buffer }>("SELECT mime, bytes FROM order_photos WHERE id = $1", [id]);
  return row;
}

/* ---------- Pasos del pedido ---------- */

export function assertCanLeave(o: TallerOrder) {
  if (!o.photoId) throw new TallerError("Falta la foto del arreglo.");
  if (!o.approvedAt) throw new TallerError("Falta el visto bueno.");
  if (!o.paid) throw new TallerError("darcy todavía no confirma el pago.");
  if (o.missing.length) throw new TallerError(`Falta: ${o.missing.join(", ")}.`);
}

export async function addArrangementPhoto(o: TallerOrder, file: unknown) {
  if (o.departedAt || o.deliveredAt) throw new TallerError("El pedido ya salió.");
  await savePhoto(o.id, "arreglo", file);
  // Una foto nueva necesita un visto bueno nuevo.
  await setDispatch(o.id, { armed_at: o.armedAt ?? new Date(), approved_at: null, approved_by: null });
  await updateOrderStatus(o.id, "en_preparacion");
}

export async function depart(o: TallerOrder) {
  if (o.deliveredAt) throw new TallerError("El pedido ya se entregó.");
  if (o.isPickup) throw new TallerError("Este pedido se recoge en tienda.");
  assertCanLeave(o);
  if (o.departedAt) return;
  await setDispatch(o.id, { departed_at: new Date() });
  await updateOrderStatus(o.id, "en_camino");
}

export async function deliver(o: TallerOrder) {
  if (o.deliveredAt) return;
  assertCanLeave(o);
  if (!o.isPickup && !o.departedAt) throw new TallerError("Primero marca la salida.");
  await setDispatch(o.id, { delivered_at: new Date() });
  await updateOrderStatus(o.id, "entregado");
}

/** Deshace el último paso, por si alguien tocó el botón equivocado. */
async function undo(o: TallerOrder, role: TallerRole) {
  if (o.deliveredAt) {
    await setDispatch(o.id, { delivered_at: null });
    await updateOrderStatus(o.id, o.departedAt ? "en_camino" : "en_preparacion");
  } else if (o.absentAt) {
    await setDispatch(o.id, { absent_at: null });
  } else if (o.departedAt) {
    await setDispatch(o.id, { departed_at: null });
    await updateOrderStatus(o.id, "en_preparacion");
  } else if (o.approvedAt) {
    if (o.approvedBy === "darcy" && role !== "darcy") throw new TallerError("Ese visto bueno lo dio darcy.");
    await setDispatch(o.id, { approved_at: null, approved_by: null });
  } else if (o.armedAt) {
    await setDispatch(o.id, { armed_at: null });
    await updateOrderStatus(o.id, "nuevo");
  }
}

export type TallerAction =
  | { action: "armar" | "voucher" | "visto_bueno" | "enlace" | "entregado_tienda" | "deshacer" | "pago_no" | "cancelar" | "cerrar" }
  | { action: "pago"; amount: number };

export async function runAction(o: TallerOrder, body: TallerAction, role: TallerRole): Promise<{ courierToken?: string }> {
  if (o.cancelled) throw new TallerError("El pedido está cancelado.");
  switch (body.action) {
    case "armar":
      if (o.armedAt) return {};
      if (o.awaitingVoucher) throw new TallerError("Falta el voucher del cliente.");
      await setDispatch(o.id, { armed_at: new Date() });
      await updateOrderStatus(o.id, "en_preparacion");
      return {};
    case "voucher":
      await query("UPDATE orders SET payment_status = 'por_verificar' WHERE id = $1 AND payment_status = 'pendiente'", [o.id]);
      return {};
    case "visto_bueno":
      if (!o.photoId) throw new TallerError("Primero toma la foto del arreglo.");
      if (!o.approvedAt) {
        await setDispatch(o.id, { approved_at: new Date(), approved_by: role === "darcy" ? "darcy" : "Yuliana" });
      }
      return {};
    case "pago": {
      if (role !== "darcy") throw new TallerError("El pago lo confirma darcy.");
      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount <= 0 || amount > o.total + 0.01) {
        throw new TallerError("Escribe cuánto entró, sin pasar del total.");
      }
      await setDispatch(o.id, { paid_at: new Date(), paid_amount: amount });
      await query("UPDATE orders SET payment_status = 'confirmado' WHERE id = $1", [o.id]);
      return {};
    }
    case "pago_no":
      if (role !== "darcy") throw new TallerError("El pago lo confirma darcy.");
      if (o.departedAt) throw new TallerError("El pedido ya salió.");
      await setDispatch(o.id, { paid_at: null, paid_amount: null });
      await query("UPDATE orders SET payment_status = 'por_verificar' WHERE id = $1", [o.id]);
      return {};
    case "enlace": {
      if (o.isPickup) throw new TallerError("Este pedido se recoge en tienda.");
      if (o.deliveredAt) throw new TallerError("El pedido ya se entregó.");
      assertCanLeave(o);
      const [row] = await query<{ courier_token: string | null }>(
        "SELECT courier_token FROM order_dispatch WHERE order_id = $1",
        [o.id]
      );
      const courierToken = row?.courier_token ?? randomBytes(24).toString("base64url");
      if (!row?.courier_token) await setDispatch(o.id, { courier_token: courierToken });
      return { courierToken };
    }
    case "entregado_tienda":
      if (!o.isPickup) throw new TallerError("Este pedido lo entrega el motorizado.");
      await deliver(o);
      return {};
    case "cancelar":
      if (role !== "darcy") throw new TallerError("Solo darcy cancela pedidos.");
      if (o.departedAt) throw new TallerError("El pedido ya salió.");
      await updateOrderStatus(o.id, "cancelado");
      return {};
    case "cerrar":
      // Se entregó sin pasar por el taller: se cierra sin inventar una hora de entrega.
      if (role !== "darcy") throw new TallerError("Solo darcy cierra pedidos de días anteriores.");
      if (o.deliveredAt || o.day >= limaDate()) throw new TallerError("Este pedido todavía está en marcha.");
      await updateOrderStatus(o.id, "entregado");
      return {};
    case "deshacer":
      await undo(o, role);
      return {};
    default:
      throw new TallerError("Acción no válida.");
  }
}

/* ---------- Datos del pedido ---------- */

export type OrderDetails = {
  customerName: string;
  customerPhone: string;
  recipientName: string;
  recipientPhone: string;
  zone: string;
  address: string;
  date: string;
  time: string;
  giftMessage: string;
  note: string;
  isSurprise: boolean;
};

export function parseDetails(body: Record<string, unknown>): OrderDetails {
  const text = (key: keyof OrderDetails, max: number) => String(body[key] ?? "").trim().slice(0, max);
  const details: OrderDetails = {
    customerName: text("customerName", 120),
    customerPhone: text("customerPhone", 30),
    recipientName: text("recipientName", 120),
    recipientPhone: text("recipientPhone", 30),
    zone: text("zone", 80),
    address: text("address", 300),
    date: text("date", 10),
    time: text("time", 5),
    giftMessage: text("giftMessage", 500),
    note: text("note", 500),
    isSurprise: body.isSurprise === true,
  };
  if (!details.customerPhone) throw new TallerError("Falta el celular del cliente.");
  if (!details.zone) throw new TallerError("Falta el distrito.");
  if ((details.date || details.time) && !limaInstant(details.date, details.time)) {
    throw new TallerError("Revisa el día y la hora de entrega.");
  }
  return details;
}

export async function editDetails(o: TallerOrder, d: OrderDetails) {
  if (o.deliveredAt) throw new TallerError("El pedido ya se entregó.");
  await query(
    `UPDATE orders SET customer_name = $2, customer_phone = $3, recipient_name = $4, recipient_phone = $5,
            zone = $6, address = $7, gift_message = $8, note = $9, is_surprise = $10
      WHERE id = $1`,
    [
      o.id,
      d.customerName || d.customerPhone,
      d.customerPhone,
      d.recipientName || null,
      d.recipientPhone || null,
      d.zone,
      d.address || (d.zone === PICKUP_ZONE ? PICKUP_ZONE : "Por confirmar"),
      d.giftMessage || null,
      d.note || null,
      d.isSurprise,
    ]
  );
  await setDispatch(o.id, { agreed_at: limaInstant(d.date, d.time), edited_at: new Date() });
}

/* ---------- Lo que se devuelve a Notion al entregar ---------- */

/** Hora real de entrega y si llegó a tiempo. Vacío hasta que el pedido se entrega. */
export async function deliveryNotionProperties(orderId: string) {
  const o = await getTallerOrder(orderId);
  if (!o?.deliveredAt) return {};
  const delivered = new Date(o.deliveredAt);
  const agreed = o.agreedAt ? new Date(o.agreedAt) : null;
  const parts = [`${limaDate(delivered)} ${limaTime(delivered)}`];
  if (agreed) parts.push(`(acordada ${limaTime(agreed)})`);
  if (o.departedAt) parts.push(`salió ${limaTime(new Date(o.departedAt))}`);
  if (o.absentAt) parts.push(`nadie en casa ${limaTime(new Date(o.absentAt))}`);
  // Si a la primera no había nadie, cuenta la hora en que llegamos.
  const arrived = o.absentAt ? new Date(o.absentAt) : delivered;
  return {
    "Hora entrega": { rich_text: [{ type: "text", text: { content: parts.join(" ") } }] },
    ...(agreed && !o.isPickup ? { "Entregado en 1 hora": { checkbox: minuteKey(arrived) <= minuteKey(agreed) + TOLERANCE_MINUTES } } : {}),
  };
}

/** darcy, 30 dic: hasta 15 minutos después de la hora acordada cuenta como a tiempo. Solo mide, no se promete. */
const TOLERANCE_MINUTES = 15;

/** Compara por minuto: llegar a las 3:00 y 20 segundos sigue siendo a tiempo. */
function minuteKey(at: Date) {
  return Math.floor(at.getTime() / 60000);
}
