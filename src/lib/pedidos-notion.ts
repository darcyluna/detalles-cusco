import { cuscoDateKey } from "@/lib/admin-metrics";
import { databaseId, isNotionSyncConfigured, notion } from "@/lib/notion-sync";

/**
 * Lo que registra Sofía en la base "Pedidos" de Notion, leído en vivo al abrir
 * /admin (darcy, 29 dic: el panel siempre sincronizado con Sofía). Solo códigos,
 * productos, montos y distritos: nada de nombres ni teléfonos.
 */

export type PedidoResumen = {
  codigo: string;
  producto: string;
  monto: number;
  fecha: string;
  hora: string;
  distrito: string;
  canal: string;
};

export type Decisiones = {
  meta: number;
  /** Mes actual (AAAA-MM, hora de Lima). */
  mes: string;
  pagadas: number;
  /** Las ventas que suman a la meta, de la más nueva a la más antigua. */
  ventas: PedidoResumen[];
  porVerificar: PedidoResumen[];
  pendientes: PedidoResumen[];
  canalesMes: { canal: string; ventas: number; monto: number }[];
};

type Prop = {
  title?: { plain_text: string }[];
  rich_text?: { plain_text: string }[];
  number?: number | null;
  select?: { name: string } | null;
  multi_select?: { name: string }[];
  date?: { start?: string } | null;
};
type Page = { properties: Record<string, Prop> };

const texto = (p?: Prop) => (p?.title ?? p?.rich_text ?? []).map((t) => t.plain_text).join("").trim();

export async function getDecisiones(now: Date = new Date()): Promise<Decisiones | null> {
  if (!isNotionSyncConfigured()) return null;
  try {
    const pages: Page[] = [];
    let cursor: string | undefined;
    do {
      const res = await notion<{ results: Page[]; has_more: boolean; next_cursor: string | null }>(
        `databases/${databaseId()}/query`,
        "POST",
        {
          filter: {
            and: [
              { or: [{ property: "Pedido", title: { starts_with: "WA-" } }, { property: "Pedido", title: { starts_with: "DC-" } }] },
              { property: "Estado", select: { does_not_equal: "Cancelado" } },
              { property: "Estado", select: { does_not_equal: "Perdido" } },
            ],
          },
          page_size: 100,
          start_cursor: cursor,
        }
      );
      pages.push(...res.results);
      cursor = res.has_more ? res.next_cursor ?? undefined : undefined;
    } while (cursor);

    const dayKey = cuscoDateKey(now);
    const monthKey = dayKey.slice(0, 7);
    const rows = pages.map((p) => {
      const pr = p.properties;
      const titulo = texto(pr["Pedido"]);
      return {
        codigo: titulo.split(/\s+/)[0] ?? titulo,
        noCuenta: /no cuenta/i.test(titulo),
        producto: texto(pr["Producto"]) || "Sin producto",
        monto: Number(pr["Monto S/"]?.number ?? 0),
        fecha: (pr["Fecha"]?.date?.start ?? "").slice(0, 10),
        hora: texto(pr["Hora entrega"]),
        distrito: texto(pr["Distrito"]),
        // Sofía puede usar select, multi-select o texto en «Canal de origen»: se lee cualquiera.
        canal:
          pr["Canal de origen"]?.select?.name ??
          pr["Canal de origen"]?.multi_select?.map((x) => x.name).join(" + ") ??
          (texto(pr["Canal de origen"]) || "Sin dato"),
        estado: pr["Estado"]?.select?.name ?? "",
        pago: pr["Estado de pago"]?.select?.name ?? "",
      };
    });

    // Meta de 100: solo ventas pagadas del 944 (códigos WA-).
    // Los primeros pedidos (antes de la columna "Estado de pago") cuentan si se entregaron.
    const wa = rows.filter((r) => r.codigo.startsWith("WA-") && !r.noCuenta);
    // Con otra fecha elegida en el panel: solo lo vendido hasta ese día (sin fecha = se cuenta).
    const pagadas = wa.filter((r) => (r.pago === "Pagado" || (!r.pago && r.estado === "Entregado")) && (!r.fecha || r.fecha <= dayKey));
    const canales = new Map<string, { ventas: number; monto: number }>();
    for (const r of pagadas.filter((x) => x.fecha.startsWith(monthKey))) {
      const c = canales.get(r.canal) ?? { ventas: 0, monto: 0 };
      c.ventas += 1;
      c.monto += r.monto;
      canales.set(r.canal, c);
    }
    const resumen = (r: (typeof rows)[number]): PedidoResumen => ({
      codigo: r.codigo,
      producto: r.producto,
      monto: r.monto,
      fecha: r.fecha,
      hora: r.hora,
      distrito: r.distrito,
      canal: r.canal,
    });
    return {
      meta: 100,
      mes: monthKey,
      pagadas: pagadas.length,
      ventas: [...pagadas].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.codigo.localeCompare(a.codigo)).map(resumen),
      porVerificar: rows.filter((r) => r.pago === "Por verificar" && r.monto > 0 && !r.noCuenta).map(resumen),
      pendientes: rows
        .filter((r) => ["Confirmado", "Armando", "En camino"].includes(r.estado))
        .sort((a, b) => a.fecha.localeCompare(b.fecha))
        .map(resumen),
      canalesMes: [...canales.entries()].map(([canal, v]) => ({ canal, ...v })).sort((a, b) => b.monto - a.monto),
    };
  } catch (e) {
    console.error("pedidos-notion", e);
    return null;
  }
}
