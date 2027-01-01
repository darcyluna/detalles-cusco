import { pool, query } from "@/lib/db";
import { PEDIDOS_PRUEBA } from "@/lib/pedidos-prueba";
import { upsertCustomer } from "@/lib/customers";

export type OrderItem = {
  productSlug: string;
  productName: string;
  price: number;
  quantity: number;
  customization?: string;
};

/** Datos leídos de la captura de pago (Yape/Plin) que envía el cliente por WhatsApp. */
export type PaymentProof = {
  amount?: number;
  payerName?: string;
  date?: string;
  time?: string;
  securityCode?: string;
  operationNumber?: string;
  destination?: string;
  phoneLast3?: string;
  imageUrl?: string;
};

export type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  zone: string;
  address: string;
  coords?: { lat: number; lng: number };
  recipientName?: string;
  recipientPhone?: string;
  isSurprise?: boolean;
  deliveryTiming: "now" | "scheduled";
  deliveryDate: string;
  deliverySlot: string;
  note?: string;
  giftMessage?: string;
  paymentMethod: "yape_plin" | "transferencia" | "link_pago" | "efectivo";
  paymentStatus: "pendiente" | "por_verificar" | "confirmado";
  status: "nuevo" | "en_preparacion" | "en_camino" | "entregado" | "cancelado";
  createdAt: string;
  /** "web" (checkout), "whatsapp_bot" (Detallito en SendPulse), "notion" (pedido WA- que Sofía anota en Pedidos) o "taller" (agregado a mano). */
  source?: string;
  paymentProof?: PaymentProof;
};

type OrderRow = {
  id: string;
  customer_name: string;
  customer_phone: string;
  subtotal: string;
  delivery_fee: string;
  total: string;
  zone: string;
  address: string;
  coords_lat: number | null;
  coords_lng: number | null;
  recipient_name: string | null;
  recipient_phone: string | null;
  is_surprise: boolean;
  delivery_timing: Order["deliveryTiming"];
  delivery_date: string;
  delivery_slot: string;
  note: string | null;
  gift_message: string | null;
  payment_method: Order["paymentMethod"];
  payment_status: Order["paymentStatus"];
  status: Order["status"];
  created_at: string;
  source?: string | null;
  payment_proof?: PaymentProof | null;
};

type OrderItemRow = {
  order_id: string;
  product_slug: string;
  product_name: string;
  price: string;
  quantity: number;
  customization: string | null;
};

function mapOrder(row: OrderRow, items: OrderItem[]): Order {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    items,
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    zone: row.zone,
    address: row.address,
    coords: row.coords_lat != null && row.coords_lng != null
      ? { lat: row.coords_lat, lng: row.coords_lng }
      : undefined,
    recipientName: row.recipient_name ?? undefined,
    recipientPhone: row.recipient_phone ?? undefined,
    isSurprise: row.is_surprise,
    deliveryTiming: row.delivery_timing,
    deliveryDate: row.delivery_date,
    deliverySlot: row.delivery_slot,
    note: row.note ?? undefined,
    giftMessage: row.gift_message ?? undefined,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    source: row.source ?? undefined,
    paymentProof: row.payment_proof ?? undefined,
  };
}

let extraColumnsReady: Promise<void> | null = null;

/**
 * Añade (una sola vez por instancia, de forma idempotente) las columnas
 * que usan los pedidos que llegan del bot de WhatsApp, para no depender
 * de correr scripts/migrate.ts a mano en producción.
 */
export function ensureOrderExtraColumns(): Promise<void> {
  if (!extraColumnsReady) {
    extraColumnsReady = query(
      `ALTER TABLE orders
         ADD COLUMN IF NOT EXISTS source TEXT,
         ADD COLUMN IF NOT EXISTS payment_proof JSONB`
    )
      .then(() => undefined)
      .catch((err) => {
        extraColumnsReady = null;
        throw err;
      });
  }
  return extraColumnsReady;
}

/** Busca un pedido que ya use ese número de operación de Yape/Plin (evita registrar dos veces el mismo voucher). */
export async function findOrderByOperationNumber(operationNumber: string): Promise<Order | undefined> {
  await ensureOrderExtraColumns();
  const rows = await query<{ id: string }>(
    "SELECT id FROM orders WHERE payment_proof->>'operationNumber' = $1 LIMIT 1",
    [operationNumber]
  );
  return rows[0] ? getOrder(rows[0].id) : undefined;
}

/**
 * Pedido igual hecho hace poco (mismo celular y total, por la tienda web): si el
 * cliente reintenta tras un error o una red lenta, se devuelve el mismo pedido
 * en vez de crear otro (27 dic: DC-00008 a 00010 salieron triplicados).
 */
export async function findRecentDuplicateOrder(
  customerPhone: string,
  total: number,
  minutes = 15
): Promise<Order | undefined> {
  const rows = await query<{ id: string }>(
    `SELECT id FROM orders
      WHERE customer_phone = $1 AND total = $2 AND source = 'web' AND status <> 'cancelado'
        AND created_at > now() - ($3::int * interval '1 minute')
      ORDER BY created_at DESC LIMIT 1`,
    [customerPhone, total, minutes]
  );
  return rows[0] ? getOrder(rows[0].id) : undefined;
}

export async function createOrder(input: Omit<Order, "id" | "status" | "createdAt">): Promise<Order> {
  await ensureOrderExtraColumns();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock the table for the duration of this transaction so two
    // concurrent orders can't ever compute the same next id.
    await client.query("LOCK TABLE orders IN SHARE ROW EXCLUSIVE MODE");
    const { rows: seqRows } = await client.query(
      // El mayor número usado, no la cantidad: si falta algún pedido, contar repetiría un número.
      "SELECT COALESCE(MAX(substring(id from '^DC-(\\d+)$')::int), 0) AS ultimo FROM orders"
    );
    const id = `DC-${String(seqRows[0].ultimo + 1).padStart(5, "0")}`;

    await client.query(
      `INSERT INTO orders
         (id, customer_name, customer_phone, subtotal, delivery_fee, total, zone, address,
          coords_lat, coords_lng, recipient_name, recipient_phone, is_surprise, delivery_timing,
          delivery_date, delivery_slot, note, gift_message, payment_method, payment_status, status,
          source, payment_proof)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,'nuevo',$21,$22)`,
      [
        id,
        input.customerName,
        input.customerPhone,
        input.subtotal,
        input.deliveryFee,
        input.total,
        input.zone,
        input.address,
        input.coords?.lat ?? null,
        input.coords?.lng ?? null,
        input.recipientName ?? null,
        input.recipientPhone ?? null,
        input.isSurprise ?? false,
        input.deliveryTiming,
        input.deliveryDate,
        input.deliverySlot,
        input.note ?? null,
        input.giftMessage ?? null,
        input.paymentMethod,
        input.paymentStatus,
        input.source ?? "web",
        input.paymentProof ? JSON.stringify(input.paymentProof) : null,
      ]
    );

    for (const item of input.items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_slug, product_name, price, quantity, customization)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [id, item.productSlug, item.productName, item.price, item.quantity, item.customization ?? null]
      );
    }

    await client.query("COMMIT");

    await upsertCustomer(input.customerPhone, input.customerName, "pedido");

    return {
      ...input,
      id,
      status: "nuevo",
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export const ORDER_STATUSES = ["nuevo", "en_preparacion", "en_camino", "entregado", "cancelado"] as const;

/** Estados en los que el pedido ya descontó stock (pago visto y en marcha). */
const RESERVES_STOCK: Order["status"][] = ["en_preparacion", "en_camino", "entregado"];

export async function updateOrderStatus(
  id: string,
  status: Order["status"],
  opts: { stock?: boolean } = {}
): Promise<void> {
  const prev = await query<{ status: Order["status"] }>("SELECT status FROM orders WHERE id = $1", [id]);
  await query("UPDATE orders SET status = $2 WHERE id = $1", [id, status]);

  // Productos con stock limitado: se descuenta al pasar a "en preparación"
  // (o más allá) y se devuelve si el pedido se cancela o vuelve a "nuevo".
  const wasReserved = prev[0] ? RESERVES_STOCK.includes(prev[0].status) : false;
  const isReserved = RESERVES_STOCK.includes(status);
  if (opts.stock !== false && wasReserved !== isReserved) {
    await query(
      `UPDATE products p SET stock = GREATEST(0, p.stock ${isReserved ? "-" : "+"} i.qty), updated_at = now()
         FROM (SELECT product_slug, SUM(quantity)::int AS qty FROM order_items WHERE order_id = $1 GROUP BY product_slug) i
        WHERE p.slug = i.product_slug AND p.stock IS NOT NULL`,
      [id]
    );
  }
}

export async function listOrders(): Promise<Order[]> {
  const orderRows = await query<OrderRow>("SELECT * FROM orders WHERE id <> ALL($1::text[]) ORDER BY created_at", [PEDIDOS_PRUEBA]);
  const itemRows = await query<OrderItemRow>("SELECT * FROM order_items");

  return orderRows.map((row) => {
    const items = itemRows
      .filter((i) => i.order_id === row.id)
      .map((i) => ({
        productSlug: i.product_slug,
        productName: i.product_name,
        price: Number(i.price),
        quantity: i.quantity,
        customization: i.customization ?? undefined,
      }));
    return mapOrder(row, items);
  });
}

export async function getOrder(id: string): Promise<Order | undefined> {
  const orderRows = await query<OrderRow>("SELECT * FROM orders WHERE id = $1", [id]);
  if (!orderRows[0]) return undefined;
  const itemRows = await query<OrderItemRow>(
    "SELECT * FROM order_items WHERE order_id = $1",
    [id]
  );
  return mapOrder(
    orderRows[0],
    itemRows.map((i) => ({
      productSlug: i.product_slug,
      productName: i.product_name,
      price: Number(i.price),
      quantity: i.quantity,
      customization: i.customization ?? undefined,
    }))
  );
}
