"use client";

import { useState } from "react";
import type { CajaVenta } from "@/lib/caja-ventas";
import { PanelModal } from "@/components/admin/DetalleCard";

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dia = (key: string) =>
  new Date(`${key}T12:00:00Z`).toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" });

type Venta = { product: string; total: number; medios: string[]; celular?: string };

/** Agrupa los cobros de Caja por día y por venta (adelanto + saldo = una venta). */
function porDia(rows: CajaVenta[]) {
  const dias = new Map<string, Map<string, Venta>>();
  for (const r of rows) {
    const d = dias.get(r.day) ?? new Map<string, Venta>();
    const v = d.get(r.sale) ?? { product: r.product, total: 0, medios: [], celular: r.celular };
    v.total += r.amount;
    if (r.medio && !v.medios.includes(r.medio)) v.medios.push(r.medio);
    d.set(r.sale, v);
    dias.set(r.day, d);
  }
  return [...dias.entries()]
    .map(([day, m]) => {
      const ventas = [...m.values()].sort((a, b) => b.total - a.total);
      return { day, ventas, total: ventas.reduce((s, v) => s + v.total, 0) };
    })
    .sort((a, b) => b.day.localeCompare(a.day));
}

/** Tarjeta «Ventas por día» (darcy, 29 dic): lista de días; al tocar uno, sus ventas numeradas con el celular del cliente. */
export function VentasPorDia({ rows }: { rows: CajaVenta[] }) {
  const [open, setOpen] = useState(false);
  const [abierto, setAbierto] = useState<string | null>(null);
  const dias = porDia(rows);
  const total = dias.reduce((s, d) => s + d.total, 0);
  const mejor = [...dias].sort((a, b) => b.total - a.total)[0];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-2xl border border-black/5 bg-white p-4 text-left shadow-sm transition hover:border-brand-teal/40 hover:shadow"
      >
        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">Ventas por día</p>
        <p className="mt-1 break-words text-2xl font-bold tabular-nums text-foreground">{dias.length} días</p>
        <p className="mt-0.5 text-xs text-foreground/55">{mejor ? `Mejor: ${dia(mejor.day)} · ${soles(mejor.total)}` : "Sin ventas este mes"}</p>
        <p className="mt-1 text-[11px] font-semibold text-brand-teal">Ver detalle ›</p>
      </button>
      {open && (
        <PanelModal titulo="Ventas por día" sub={<>Pagado, sin delivery (Caja) · {soles(total)} en el mes</>} onClose={() => setOpen(false)}>
          {dias.length === 0 ? (
            <p className="text-foreground/60">Todavía no hay ventas pagadas este mes.</p>
          ) : (
            <ul className="divide-y divide-black/5">
              {dias.map((d) => (
                <li key={d.day}>
                  <button
                    type="button"
                    onClick={() => setAbierto(abierto === d.day ? null : d.day)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left"
                    aria-expanded={abierto === d.day}
                  >
                    <span className="capitalize">
                      <span className="mr-1 inline-block w-3 text-brand-teal">{abierto === d.day ? "▾" : "▸"}</span>
                      {dia(d.day)} <span className="text-foreground/55">· {d.ventas.length} venta{d.ventas.length === 1 ? "" : "s"}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums">{soles(d.total)}</span>
                  </button>
                  {abierto === d.day && (
                    <ol className="mb-3 ml-4 space-y-1.5 rounded-xl bg-brand-teal-light/60 p-3">
                      {d.ventas.map((v, i) => (
                        <li key={i} className="flex items-start justify-between gap-3">
                          <span>
                            <span className="font-semibold tabular-nums">{i + 1}.</span> {v.product}{" "}
                            <span className="whitespace-nowrap text-foreground/70">({v.celular ?? "sin celular"})</span>
                            {v.medios.length > 0 && <span className="block text-[11px] text-foreground/50">{v.medios.join(" + ")}</span>}
                          </span>
                          <span className="shrink-0 whitespace-nowrap tabular-nums">{soles(v.total)}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ul>
          )}
        </PanelModal>
      )}
    </>
  );
}
