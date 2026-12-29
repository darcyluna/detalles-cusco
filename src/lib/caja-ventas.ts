import { cuscoDateKey } from "@/lib/admin-metrics";
import { isNotionSyncConfigured, notion } from "@/lib/notion-sync";

/**
 * Venta real del negocio (darcy, 29 dic): se lee de la base "Caja" de Notion,
 * que junta lo cobrado por WhatsApp, web y tienda. Solo filas Ingreso + Venta,
 * así que el delivery ("Envío cobrado") queda fuera y todo lo contado está pagado
 * (cada fila es un cobro: pago total, adelanto o saldo). Un pedido web copiado a
 * Pedidos no suma aparte: lo único que cuenta es su cobro en Caja.
 */

const DEFAULT_CAJA_DB = "437f2d7786a88150bf2aef6d7bf471f8";

export type CajaVenta = { day: string; product: string; amount: number; sale: string; medio: string };

export type CajaVentas = {
  rows: CajaVenta[];
  todayKey: string;
  month: number;
  today: number;
  todayCount: number;
  sales: number;
  avgTicket: number;
  monthChange: number | null;
};

type Row = { id: string; properties: Record<string, { number?: number | null; date?: { start?: string } | null; relation?: { id: string }[]; title?: { plain_text: string }[]; select?: { name: string } | null }> };

/** "Venta (adelanto): Rojo Gran Gala + Ferrero - cliente 9xx" → "Rojo Gran Gala + Ferrero" (sin datos del cliente). */
function producto(concepto: string) {
  const sinPrefijo = concepto.replace(/^Venta\s*(\([^)]*\))?\s*:\s*/i, "");
  const i = sinPrefijo.lastIndexOf(" - ");
  return (i > 0 ? sinPrefijo.slice(0, i) : sinPrefijo).trim() || "Sin nombre";
}

function shiftDay(key: string, days: number) {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function ventasDesde(fromKey: string, toKey: string) {
  const db = (process.env.NOTION_CAJA_DB || DEFAULT_CAJA_DB).replace(/-/g, "");
  const rows: Row[] = [];
  let cursor: string | undefined;
  do {
    const res = await notion<{ results: Row[]; has_more: boolean; next_cursor: string | null }>(`databases/${db}/query`, "POST", {
      filter: {
        and: [
          { property: "Tipo", select: { equals: "Ingreso" } },
          { property: "Categoría", select: { equals: "Venta" } },
          { property: "Fecha", date: { on_or_after: fromKey } },
          { property: "Fecha", date: { on_or_before: toKey } },
        ],
      },
      page_size: 100,
      start_cursor: cursor,
    });
    rows.push(...res.results);
    cursor = res.has_more ? res.next_cursor ?? undefined : undefined;
  } while (cursor);
  return rows.map((r) => ({
    product: producto(r.properties["Concepto"]?.title?.map((t) => t.plain_text).join("") ?? ""),
    medio: r.properties["Medio de pago"]?.select?.name ?? "",
    amount: Number(r.properties["Monto S/"]?.number ?? 0),
    day: (r.properties["Fecha"]?.date?.start ?? "").slice(0, 10),
    // Adelanto y saldo del mismo pedido cuentan como una sola venta.
    sale: r.properties["Pedido"]?.relation?.[0]?.id ?? (r.properties["Concepto"]?.title?.map((t) => t.plain_text).join("") ?? r.id).replace(/^Venta\s*\((adelanto|saldo)\)/i, "Venta"),
  }));
}

/** null si Notion no está configurado o falla: el panel vuelve a los pedidos de la web. */
export async function getCajaVentas(now: Date = new Date()): Promise<CajaVentas | null> {
  if (!isNotionSyncConfigured()) return null;
  try {
    const todayKey = cuscoDateKey(now);
    const monthStart = `${todayKey.slice(0, 7)}-01`;
    const prevStart = `${shiftDay(monthStart, -1).slice(0, 7)}-01`;
    const dayOfMonth = Number(todayKey.slice(8, 10));
    const prevEnd = shiftDay(prevStart, dayOfMonth - 1);
    const [cur, prev] = await Promise.all([ventasDesde(monthStart, todayKey), ventasDesde(prevStart, prevEnd < monthStart ? prevEnd : shiftDay(monthStart, -1))]);
    const sum = (l: { amount: number }[]) => l.reduce((s, x) => s + x.amount, 0);
    const month = sum(cur);
    const todayRows = cur.filter((x) => x.day === todayKey);
    const sales = new Set(cur.map((x) => x.sale)).size;
    const prevTotal = sum(prev);
    return {
      rows: cur.sort((a, b) => b.day.localeCompare(a.day)),
      todayKey,
      month,
      today: sum(todayRows),
      todayCount: new Set(todayRows.map((x) => x.sale)).size,
      sales,
      avgTicket: sales ? month / sales : 0,
      monthChange: prevTotal > 0 ? (month - prevTotal) / prevTotal : null,
    };
  } catch (e) {
    console.error("caja-ventas", e);
    return null;
  }
}
