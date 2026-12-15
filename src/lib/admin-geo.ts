import type { Order } from "@/lib/orders";
import { findZoneLoose } from "@/lib/delivery";
import { cuscoDateKey } from "@/lib/admin-metrics";

/**
 * Centro aproximado de cada zona de delivery. Se usa para ubicar en el mapa los pedidos
 * que no guardaron coordenadas exactas (por ejemplo, los que llegan por el bot de WhatsApp).
 */
const ZONE_CENTERS: Record<string, [number, number]> = {
  "Cusco Cercado": [-13.5168, -71.9785],
  Wanchaq: [-13.5262, -71.962],
  Santiago: [-13.5325, -71.985],
  "San Sebastián": [-13.531, -71.934],
  "San Jerónimo": [-13.5465, -71.887],
  "Arco Tica Tica": [-13.5097, -71.9996],
  "Universidad Continental": [-13.5228, -71.9562],
  "Recojo en tienda": [-13.5256, -71.969],
};

export type MapPoint = {
  id: string;
  lat: number;
  lng: number;
  exact: boolean;
  zone: string;
  customerName: string;
  total: number;
  status: Order["status"];
  day: string;
  products: string;
};

export type ZoneStat = {
  zone: string;
  orders: number;
  revenue: number;
  avgTicket: number;
  share: number;
  last30: number;
  prev30: number;
  customers: number;
  center: [number, number] | null;
};

/** Pequeño desplazamiento estable por pedido para que los puntos aproximados no se encimen. */
function jitter(id: string): [number, number] {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const angle = (h % 360) * (Math.PI / 180);
  const r = 0.0015 + ((h >> 9) % 100) / 100000;
  return [Math.sin(angle) * r, Math.cos(angle) * r];
}

function zoneName(raw: string) {
  return findZoneLoose(raw || "")?.name ?? (raw?.trim() || "Sin zona");
}

const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function computeGeoInsights(orders: Order[], now: Date = new Date()) {
  const valid = orders.filter((o) => o.status !== "cancelado");
  const todayKey = cuscoDateKey(now);
  const dayMs = 86_400_000;
  const todayMs = Date.parse(`${todayKey}T00:00:00Z`);
  const ageDays = (o: Order) => Math.floor((todayMs - Date.parse(`${cuscoDateKey(o.createdAt)}T00:00:00Z`)) / dayMs);

  const points: MapPoint[] = [];
  for (const o of valid) {
    const zone = zoneName(o.zone);
    let lat: number;
    let lng: number;
    let exact = false;
    if (o.coords && Number.isFinite(o.coords.lat) && Number.isFinite(o.coords.lng)) {
      ({ lat, lng } = o.coords);
      exact = true;
    } else if (ZONE_CENTERS[zone]) {
      const [dl, dg] = jitter(o.id);
      lat = ZONE_CENTERS[zone][0] + dl;
      lng = ZONE_CENTERS[zone][1] + dg;
    } else {
      continue;
    }
    points.push({
      id: o.id,
      lat,
      lng,
      exact,
      zone,
      customerName: o.customerName,
      total: o.total,
      status: o.status,
      day: cuscoDateKey(o.createdAt),
      products: o.items.map((i) => `${i.quantity}× ${i.productName}`).join(", "),
    });
  }

  const totalRevenue = valid.reduce((s, o) => s + o.total, 0);
  const byZone = new Map<string, Order[]>();
  for (const o of valid) {
    const z = zoneName(o.zone);
    byZone.set(z, [...(byZone.get(z) ?? []), o]);
  }
  const zones: ZoneStat[] = [...byZone.entries()]
    .map(([zone, list]) => {
      const revenue = list.reduce((s, o) => s + o.total, 0);
      return {
        zone,
        orders: list.length,
        revenue,
        avgTicket: revenue / list.length,
        share: totalRevenue ? revenue / totalRevenue : 0,
        last30: list.filter((o) => ageDays(o) < 30).length,
        prev30: list.filter((o) => ageDays(o) >= 30 && ageDays(o) < 60).length,
        customers: new Set(list.map((o) => o.customerPhone)).size,
        center: ZONE_CENTERS[zone] ?? null,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  // Cuándo compran: día de la semana y franja horaria (hora de Cusco) en que se hace el pedido.
  const weekday = WEEKDAYS.map((label) => ({ label, orders: 0 }));
  const hours = [
    { label: "Madrugada (0–6)", from: 0, to: 6, orders: 0 },
    { label: "Mañana (6–12)", from: 6, to: 12, orders: 0 },
    { label: "Tarde (12–18)", from: 12, to: 18, orders: 0 },
    { label: "Noche (18–24)", from: 18, to: 24, orders: 0 },
  ];
  for (const o of valid) {
    const local = new Date(new Date(o.createdAt).getTime() - 5 * 3_600_000);
    weekday[local.getUTCDay()].orders++;
    const h = local.getUTCHours();
    const slot = hours.find((s) => h >= s.from && h < s.to);
    if (slot) slot.orders++;
  }

  // Recompra: clientes con más de un pedido.
  const perCustomer = new Map<string, number>();
  for (const o of valid) perCustomer.set(o.customerPhone, (perCustomer.get(o.customerPhone) ?? 0) + 1);
  const buyers = perCustomer.size;
  const repeatBuyers = [...perCustomer.values()].filter((n) => n > 1).length;

  return {
    points,
    exactCount: points.filter((p) => p.exact).length,
    zones,
    weekday,
    hours,
    buyers,
    repeatRate: buyers ? repeatBuyers / buyers : 0,
    surpriseShare: valid.length ? valid.filter((o) => o.isSurprise).length / valid.length : 0,
    scheduledShare: valid.length ? valid.filter((o) => o.deliveryTiming === "scheduled").length / valid.length : 0,
  };
}

export type GeoInsights = ReturnType<typeof computeGeoInsights>;
