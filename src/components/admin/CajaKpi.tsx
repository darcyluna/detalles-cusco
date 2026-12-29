"use client";

import { useState, type ReactNode } from "react";
import type { CajaVenta } from "@/lib/caja-ventas";

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dia = (key: string) =>
  new Date(`${key}T12:00:00Z`).toLocaleDateString("es-PE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export type Detalle = "productos" | "ventas";

/** Agrupa cobros por producto: adelanto y saldo de un pedido cuentan como una venta. */
function porProducto(rows: CajaVenta[]) {
  const map = new Map<string, { total: number; sales: Set<string> }>();
  for (const r of rows) {
    const e = map.get(r.product) ?? { total: 0, sales: new Set<string>() };
    e.total += r.amount;
    e.sales.add(r.sale);
    map.set(r.product, e);
  }
  return [...map.entries()].map(([product, e]) => ({ product, total: e.total, count: e.sales.size })).sort((a, b) => b.total - a.total);
}

function porVenta(rows: CajaVenta[]) {
  const map = new Map<string, { product: string; day: string; total: number; medios: Set<string> }>();
  for (const r of rows) {
    const e = map.get(r.sale) ?? { product: r.product, day: r.day, total: 0, medios: new Set<string>() };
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
  const top = productos[0];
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
        <p className={`mt-1 text-2xl font-bold tabular-nums ${tone === "brand" ? "text-brand-teal" : "text-foreground"}`}>{value}</p>
        {sub && <p className="mt-0.5 text-xs text-foreground/55">{sub}</p>}
        <p className="mt-1 text-[11px] font-semibold text-brand-teal">Ver detalle ›</p>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setOpen(false)}>
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-brand-teal">{titulo}</h3>
                <p className="text-xs text-foreground/55">Pagado, sin delivery (Caja) · {soles(total)} · {ventas.length} venta{ventas.length === 1 ? "" : "s"}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-sm text-foreground/60 hover:bg-black/5" aria-label="Cerrar">
                ✕
              </button>
            </div>

            {rows.length === 0 ? (
              <p className="mt-6 text-sm text-foreground/60">Todavía no hay ventas pagadas en este periodo.</p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  {top && (
                    <div className="rounded-xl bg-brand-teal-light p-3">
                      <p className="text-foreground/55">Producto que más dejó</p>
                      <p className="mt-0.5 font-semibold">{top.product}</p>
                      <p className="tabular-nums text-foreground/70">{soles(top.total)}</p>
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

                {detalle === "productos" ? (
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
                          <td className="py-1.5 text-right tabular-nums">{p.count}</td>
                          <td className="py-1.5 text-right tabular-nums">{soles(p.total)}</td>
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
                          <td className="py-1.5 text-right tabular-nums">{soles(v.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
