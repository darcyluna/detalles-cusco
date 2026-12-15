import type { Order } from "@/lib/orders";
import type { Customer, SpecialDate } from "@/lib/customers";

/** Cusco está en UTC-5 todo el año (sin horario de verano). */
const CUSCO_OFFSET_MS = -5 * 60 * 60 * 1000;
const DAY_MS = 86_400_000;

/** Fecha YYYY-MM-DD en hora de Cusco. */
export function cuscoDateKey(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Date(d.getTime() + CUSCO_OFFSET_MS).toISOString().slice(0, 10);
}

function addDays(key: string, days: number): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Días que faltan para una fecha MM-DD que se repite cada año (0 = hoy). */
export function daysUntilMonthDay(monthDay: string, todayKey: string): number {
  const [month, day] = monthDay.split("-").map(Number);
  const year = Number(todayKey.slice(0, 4));
  const today = Date.parse(`${todayKey}T00:00:00Z`);
  let target = Date.UTC(year, month - 1, day);
  if (target < today) target = Date.UTC(year + 1, month - 1, day);
  return Math.round((target - today) / DAY_MS);
}

const ACTIVE: Order["status"][] = ["nuevo", "en_preparacion", "en_camino"];

export const STATUS_META: Record<Order["status"], { label: string; color: string }> = {
  nuevo: { label: "Nuevo", color: "var(--color-sky)" },
  en_preparacion: { label: "En preparación", color: "var(--color-sun)" },
  en_camino: { label: "En camino", color: "var(--color-violet)" },
  entregado: { label: "Entregado", color: "var(--color-leaf)" },
  cancelado: { label: "Cancelado", color: "var(--color-coral)" },
};

export type DashboardMetrics = ReturnType<typeof computeDashboardMetrics>;

export function computeDashboardMetrics(
  orders: Order[],
  customers: Customer[],
  specialDates: SpecialDate[],
  now: Date = new Date()
) {
  const todayKey = cuscoDateKey(now);
  const tomorrowKey = addDays(todayKey, 1);
  const monthKey = todayKey.slice(0, 7);
  const prevMonthKey = addDays(`${monthKey}-01`, -1).slice(0, 7);
  const dayOfMonth = Number(todayKey.slice(8, 10));

  const valid = orders.filter((o) => o.status !== "cancelado");
  const withDay = valid.map((o) => ({ o, day: cuscoDateKey(o.createdAt) }));

  const sum = (list: Order[]) => list.reduce((s, o) => s + o.total, 0);

  const todayOrders = withDay.filter((x) => x.day === todayKey).map((x) => x.o);
  const monthOrders = withDay.filter((x) => x.day.startsWith(monthKey)).map((x) => x.o);
  // Mismo tramo del mes anterior (del 1 al día de hoy) para comparar de forma justa.
  const prevMonthSameSpan = withDay
    .filter((x) => x.day.startsWith(prevMonthKey) && Number(x.day.slice(8, 10)) <= dayOfMonth)
    .map((x) => x.o);

  const monthRevenue = sum(monthOrders);
  const prevRevenue = sum(prevMonthSameSpan);
  const monthChange = prevRevenue > 0 ? (monthRevenue - prevRevenue) / prevRevenue : null;

  // Ventas de los últimos 14 días (hora de Cusco).
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(todayKey, i - 13)).map((day) => {
    const list = withDay.filter((x) => x.day === day).map((x) => x.o);
    return { day, revenue: sum(list), orders: list.length };
  });

  const statusCounts = (Object.keys(STATUS_META) as Order["status"][]).map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  }));

  const active = orders.filter((o) => ACTIVE.includes(o.status));
  const paymentsToVerify = orders.filter(
    (o) => o.status !== "cancelado" && o.paymentStatus !== "confirmado"
  );
  const newOrders = orders.filter((o) => o.status === "nuevo");

  // Entregas: pedidos activos con fecha de hoy o mañana (o "ahora", que se entrega hoy).
  const deliveries = active
    .map((o) => {
      const key = /^\d{4}-\d{2}-\d{2}$/.test(o.deliveryDate) ? o.deliveryDate : null;
      const when = o.deliveryTiming === "now" ? todayKey : key;
      return { order: o, when };
    })
    .filter((d) => d.when !== null && d.when <= tomorrowKey)
    .map((d) => ({ ...d, overdue: d.when! < todayKey, isToday: d.when! <= todayKey }))
    .sort((a, b) => (a.when! < b.when! ? -1 : a.when! > b.when! ? 1 : a.order.deliverySlot.localeCompare(b.order.deliverySlot)));

  // Top productos y zonas del mes.
  const productMap = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of monthOrders) {
    for (const i of o.items) {
      const cur = productMap.get(i.productSlug) ?? { name: i.productName, qty: 0, revenue: 0 };
      cur.qty += i.quantity;
      cur.revenue += i.price * i.quantity;
      productMap.set(i.productSlug, cur);
    }
  }
  const topProducts = [...productMap.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 5);

  const zoneMap = new Map<string, number>();
  for (const o of monthOrders) zoneMap.set(o.zone || "Sin zona", (zoneMap.get(o.zone || "Sin zona") ?? 0) + 1);
  const topZones = [...zoneMap.entries()]
    .map(([zone, count]) => ({ zone, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const channels = {
    web: monthOrders.filter((o) => o.source !== "whatsapp_bot").length,
    whatsapp: monthOrders.filter((o) => o.source === "whatsapp_bot").length,
  };

  const reminders = specialDates
    .map((d) => ({ ...d, days: daysUntilMonthDay(d.monthDay, todayKey) }))
    .filter((d) => d.days <= 7)
    .sort((a, b) => a.days - b.days);

  const newCustomersMonth = customers.filter((c) => cuscoDateKey(c.createdAt).startsWith(monthKey)).length;
  const repeatCustomers = customers.filter((c) => c.totalOrders > 1).length;

  return {
    todayKey,
    tomorrowKey,
    todayRevenue: sum(todayOrders),
    todayCount: todayOrders.length,
    monthRevenue,
    monthCount: monthOrders.length,
    monthChange,
    avgTicket: monthOrders.length ? monthRevenue / monthOrders.length : 0,
    activeCount: active.length,
    newOrders,
    paymentsToVerify,
    paymentsToVerifyAmount: sum(paymentsToVerify),
    deliveries,
    last14,
    statusCounts,
    topProducts,
    topZones,
    channels,
    reminders,
    customersTotal: customers.length,
    newCustomersMonth,
    repeatCustomers,
  };
}
