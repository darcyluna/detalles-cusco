import type { CajaVenta } from "@/lib/caja-ventas";

// Sin "use client": lo usan el panel (servidor, DecisionesRow) y la tarjeta (cliente, CajaKpi).

/** Clave para juntar un mismo producto escrito de dos formas ("Rojo Gran Gala" = "rojo gran  gala"). */
const clave = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Productos de más a menos vendidos (darcy, 29 dic): por número de ventas; adelanto y saldo
 * de un pedido cuentan como una venta. Con el mismo número, primero el que dejó más.
 */
export function porProducto(rows: CajaVenta[]) {
  const map = new Map<string, { product: string; total: number; sales: Set<string> }>();
  for (const r of rows) {
    const k = clave(r.product);
    const e = map.get(k) ?? { product: r.product, total: 0, sales: new Set<string>() };
    e.total += r.amount;
    e.sales.add(r.sale);
    map.set(k, e);
  }
  return [...map.values()]
    .map((e) => ({ product: e.product, total: e.total, count: e.sales.size }))
    .sort((a, b) => b.count - a.count || b.total - a.total);
}

/** Los productos empatados en el primer lugar (por número de ventas). */
export function masVendidos(rows: CajaVenta[]) {
  const lista = porProducto(rows);
  return lista.filter((p) => p.count === lista[0]?.count);
}

