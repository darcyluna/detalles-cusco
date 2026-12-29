"use client";

import { useState, type ReactNode } from "react";
import type { CajaVenta } from "@/lib/caja-ventas";
import { PanelModal } from "@/components/admin/DetalleCard";

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dia = (key: string) =>
  new Date(`${key}T12:00:00Z`).toLocaleDateString("es-PE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export type Detalle = "productos" | "ventas" | "hoy";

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

function porVenta(rows: CajaVenta[]) {
  const map = new Map<string, { product: string; day: string; total: number; medios: Set<string>; celular?: string }>();
  for (const r of rows) {
    const e = map.get(r.sale) ?? { product: r.product, day: r.day, total: 0, medios: new Set<string>(), celular: r.celular };
    e.total += r.amount;
    if (r.medio) e.medios.add(r.medio);
    if (r.day > e.day) e.day = r.day;
    map.set(r.sale, e);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

export function CajaKpi({
  label,
  value,
  sub,
  tone,
  titulo,
  rows,
  detalle,
}: {
  label: string;
  value: string;
  sub?: ReactNode;
  tone?: "brand";
  titulo: string;
  rows: CajaVenta[];
  detalle: Detalle;
}) {
  const [open, setOpen] = useState(false);
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const productos = porProducto(rows);
  const ventas = porVenta(rows);
  const top = masVendidos(rows);
  const dias = new Map<string, number>();
  for (const r of rows) dias.set(r.day, (dias.get(r.day) ?? 0) + r.amount);
  const mejorDia = [...dias.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-2xl border border-black/5 bg-white p-4 text-left shadow-sm transition hover:border-brand-teal/40 hover:shadow"
      >
        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">{label}</p>
        <p className={`mt-1 break-words text-2xl font-bold tabular-nums ${tone === "brand" ? "text-brand-teal" : "text-foreground"}`}>{value}</p>
        {sub && <p className="mt-0.5 text-xs text-foreground/55">{sub}</p>}
        <p className="mt-1 text-[11px] font-semibold text-brand-teal">Ver detalle ›</p>
      </button>
      {open && (
        <PanelModal
          titulo={titulo}
          sub={<>Pagado, sin delivery (Caja) · {soles(total)} · {ventas.length} venta{ventas.length === 1 ? "" : "s"}</>}
          onClose={() => setOpen(false)}
        >
            {rows.length === 0 ? (
              <p className="mt-6 text-sm text-foreground/60">Todavía no hay ventas pagadas en este periodo.</p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  {top.length > 0 && (
                    <div className="rounded-xl bg-brand-teal-light p-3">
                      <p className="text-foreground/55">{top.length > 1 ? `Más vendidos (empate de ${top.length})` : "Producto que más se vendió"}</p>
                      <p className="mt-0.5 font-semibold">{top.length > 1 ? top.slice(0, 3).map((t) => t.product).join(", ") + (top.length > 3 ? "…" : "") : top[0].product}</p>
                      <p className="tabular-nums text-foreground/70">
                        {top[0].count} venta{top[0].count === 1 ? "" : "s"}{top.length > 1 ? " cada uno" : ""}
                      </p>
                    </div>
                  )}
                  {detalle === "productos" && mejorDia && dias.size > 1 ? (
                    <div className="rounded-xl bg-brand-teal-light p-3">
                      <p className="text-foreground/55">Mejor día</p>
                      <p className="mt-0.5 font-semibold capitalize">{dia(mejorDia[0])}</p>
                      <p className="tabular-nums text-foreground/70">{soles(mejorDia[1])}</p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-brand-teal-light p-3">
                      <p className="text-foreground/55">Ticket promedio</p>
                      <p className="mt-0.5 font-semibold tabular-nums">{soles(ventas.length ? total / ventas.length : 0)}</p>
                    </div>
                  )}
                </div>

                {detalle === "hoy" ? (
                  <ol className="mt-4 divide-y divide-black/5">
                    {ventas.map((v, i) => (
                      <li key={i} className="flex items-start justify-between gap-3 py-2">
                        <span>
                          <span className="font-semibold tabular-nums">{i + 1}.</span> {v.product}{" "}
                          <span className="whitespace-nowrap text-foreground/70">({v.celular ?? "sin celular"})</span>
                          {v.medios.size > 0 && <span className="block text-[11px] text-foreground/50">{[...v.medios].join(" + ")}</span>}
                        </span>
                        <span className="shrink-0 whitespace-nowrap tabular-nums">{soles(v.total)}</span>
                      </li>
                    ))}
                  </ol>
                ) : detalle === "productos" ? (
                  <table className="mt-4 w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wider text-foreground/50">
                        <th className="pb-1 font-semibold">Producto</th>
                        <th className="pb-1 text-right font-semibold">Ventas</th>
                        <th className="pb-1 text-right font-semibold">S/</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productos.map((p) => (
                        <tr key={p.product} className="border-t border-black/5">
                          <td className="py-1.5 pr-2">{p.product}</td>
                          <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{p.count}</td>
                          <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{soles(p.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="mt-4 w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wider text-foreground/50">
                        <th className="pb-1 font-semibold">Venta</th>
                        <th className="pb-1 font-semibold">Día</th>
                        <th className="pb-1 text-right font-semibold">S/</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ventas.map((v, i) => (
                        <tr key={i} className="border-t border-black/5">
                          <td className="py-1.5 pr-2">
                            {v.product}
                            {v.medios.size > 0 && <span className="block text-[11px] text-foreground/50">{[...v.medios].join(" + ")}</span>}
                          </td>
                          <td className="py-1.5 pr-2 text-xs capitalize text-foreground/60">{dia(v.day)}</td>
                          <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{soles(v.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
        </PanelModal>
      )}
    </>
  );
}
