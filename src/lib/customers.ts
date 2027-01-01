import { query } from "@/lib/db";
import { PEDIDOS_PRUEBA } from "@/lib/pedidos-prueba";

export type SpecialDate = {
  id: string;
  customerName: string;
  customerPhone: string;
  personName: string;
  relationship: string;
  /** MM-DD, year-independent so it repeats every year. */
  monthDay: string;
  createdAt: string;
  /** Flor favorita de esa persona (id de src/lib/flores.ts), si la eligió al escanear su tarjeta. */
  flower?: string;
};

export type CustomerSource = "pedido" | "fecha_especial" | "whatsapp_agent" | "promocion" | "manual";

export type Customer = {
  phone: string;
  name: string;
  source: CustomerSource;
  notes?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type SpecialDateRow = {
  id: string;
  customer_name: string;
  customer_phone: string;
  person_name: string;
  relationship: string;
  month_day: string;
  created_at: string;
  flower?: string | null;
};

type CustomerRow = {
  phone: string;
  name: string;
  source: CustomerSource;
  notes: string | null;
  total_orders: string;
  total_spent: string;
  last_order_at: string | null;
  created_at: string;
  updated_at: string;
};

function mapSpecialDate(row: SpecialDateRow): SpecialDate {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    personName: row.person_name,
    relationship: row.relationship,
    monthDay: row.month_day,
    createdAt: new Date(row.created_at).toISOString(),
    flower: row.flower ?? undefined,
  };
}

function mapCustomer(row: CustomerRow): Customer {
  return {
    phone: row.phone,
    name: row.name,
    source: row.source,
    notes: row.notes ?? undefined,
    totalOrders: Number(row.total_orders),
    totalSpent: Number(row.total_spent),
    lastOrderAt: row.last_order_at ? new Date(row.last_order_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

let columnasListas: Promise<unknown> | null = null;

/** Columnas de las fechas que llegan desde la tarjeta de un pedido: de qué pedido son, la flor y cuándo dio su sí. */
export function ensureSpecialDateColumns() {
  columnasListas ??= query(
    `ALTER TABLE special_dates
       ADD COLUMN IF NOT EXISTS order_id TEXT,
       ADD COLUMN IF NOT EXISTS flower TEXT,
       ADD COLUMN IF NOT EXISTS consent_at TIMESTAMPTZ`
  ).catch((err) => {
    columnasListas = null;
    throw err;
  });
  return columnasListas;
}

export async function addSpecialDate(
  input: Omit<SpecialDate, "id" | "createdAt">
): Promise<SpecialDate> {
  const id = `FE-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await query(
    `INSERT INTO special_dates (id, customer_name, customer_phone, person_name, relationship, month_day)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [id, input.customerName, input.customerPhone, input.personName, input.relationship, input.monthDay]
  );
  await upsertCustomer(input.customerPhone, input.customerName, "fecha_especial");
  return { ...input, id, createdAt: new Date().toISOString() };
}

export async function listSpecialDates(): Promise<SpecialDate[]> {
  await ensureSpecialDateColumns();
  const rows = await query<SpecialDateRow>("SELECT * FROM special_dates ORDER BY created_at");
  return rows.map(mapSpecialDate);
}

/**
 * Special dates occurring within `daysAhead` days from today, ignoring
 * year. Used by the reminder job to know who to notify.
 */
export async function getUpcomingSpecialDates(daysAhead = 2): Promise<SpecialDate[]> {
  const all = await listSpecialDates();
  const today = new Date();
  return all.filter((entry) => {
    const [month, day] = entry.monthDay.split("-").map(Number);
    const target = new Date(today.getFullYear(), month - 1, day);
    if (target < today) target.setFullYear(target.getFullYear() + 1);
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
    return diffDays >= 0 && diffDays <= daysAhead;
  });
}

/**
 * Creates or refreshes a customer record. Called every time we learn
 * about a customer — a checkout, a WhatsApp order, a captured special
 * date — so the CRM customer list always reflects everyone we've ever
 * reached, even if they never actually ordered.
 */
export async function upsertCustomer(
  phone: string,
  name: string,
  source: CustomerSource = "manual"
): Promise<void> {
  await query(
    `INSERT INTO customers (phone, name, source)
     VALUES ($1, $2, $3)
     ON CONFLICT (phone) DO UPDATE SET name = $2, updated_at = now()`,
    [phone, name, source]
  );
}

export async function listCustomers(): Promise<Customer[]> {
  const rows = await query<CustomerRow>(`
    SELECT
      c.phone,
      c.name,
      c.source,
      c.notes,
      c.created_at,
      c.updated_at,
      COUNT(o.id)::int AS total_orders,
      COALESCE(SUM(o.total), 0) AS total_spent,
      MAX(o.created_at) AS last_order_at
    FROM customers c
    LEFT JOIN orders o ON o.customer_phone = c.phone AND o.id <> ALL($1::text[])
    -- Fuera los clientes que solo existen por un pedido de prueba.
    WHERE NOT (
      EXISTS (SELECT 1 FROM orders t WHERE t.customer_phone = c.phone AND t.id = ANY($1::text[]))
      AND NOT EXISTS (SELECT 1 FROM orders r WHERE r.customer_phone = c.phone AND r.id <> ALL($1::text[]))
    )
    GROUP BY c.phone, c.name, c.source, c.notes, c.created_at, c.updated_at
    ORDER BY c.updated_at DESC
  `, [PEDIDOS_PRUEBA]);
  return rows.map(mapCustomer);
}

export async function createManualCustomer(input: {
  phone: string;
  name: string;
  source: CustomerSource;
  notes?: string;
}): Promise<void> {
  await query(
    `INSERT INTO customers (phone, name, source, notes)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (phone) DO UPDATE SET name = $2, source = $3, notes = $4, updated_at = now()`,
    [input.phone, input.name, input.source, input.notes ?? null]
  );
}

export async function updateCustomerNotes(phone: string, notes: string): Promise<void> {
  await query(`UPDATE customers SET notes = $2, updated_at = now() WHERE phone = $1`, [phone, notes]);
}

export async function deleteCustomer(phone: string): Promise<void> {
  await query(`DELETE FROM customers WHERE phone = $1`, [phone]);
}
