import { pool, query } from "@/lib/db";
import { upsertCustomer } from "@/lib/customers";

export type OrderItem = {
  productSlug: string;
  productName: string;
  price: number;
  quantity: number;
  customization?: string;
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
  };
}

export async function createOrder(input: Omit<Order, "id" | "status" | "createdAt">): Promise<Order> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock the table for the duration of this transaction so two
    // concurrent orders can't ever compute the same next id.
    await client.query("LOCK TABLE orders IN SHARE ROW EXCLUSIVE MODE");
    const { rows: seqRows } = await client.query("SELECT COUNT(*)::int AS count FROM orders");
    const id = `DC-${String(seqRows[0].count + 1).padStart(5, "0")}`;

    await client.query(
      `INSERT INTO orders
         (id, customer_name, customer_phone, subtotal, delivery_fee, total, zone, address,
          coords_lat, coords_lng, recipient_name, recipient_phone, is_surprise, delivery_timing,
          delivery_date, delivery_slot, note, gift_message, payment_method, payment_status, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,'nuevo')`,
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

export async function updateOrderStatus(id: string, status: Order["status"]): Promise<void> {
  await query("UPDATE orders SET status = $2 WHERE id = $1", [id, status]);
}

export async function listOrders(): Promise<Order[]> {
  const orderRows = await query<OrderRow>("SELECT * FROM orders ORDER BY created_at");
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
