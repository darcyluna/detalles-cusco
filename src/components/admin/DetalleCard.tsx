"use client";

import { useState, type ReactNode } from "react";

/** Tarjeta del panel que al tocarla abre su detalle (darcy, 29 dic). */
export function DetalleCard({
  label,
  value,
  sub,
  titulo,
  tone,
  children,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  titulo: string;
  tone?: "alert" | "brand";
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const color = tone === "alert" ? "text-brand-coral-dark" : tone === "brand" ? "text-brand-teal" : "text-foreground";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-2xl border border-black/5 bg-white p-4 text-left shadow-sm transition hover:border-brand-teal/40 hover:shadow"
      >
        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">{label}</p>
        <p className={`mt-1 text-2xl font-bold tabular-nums ${color}`}>{value}</p>
        {sub && <p className="mt-0.5 text-xs text-foreground/55">{sub}</p>}
        <p className="mt-1 text-[11px] font-semibold text-brand-teal">Ver detalle ›</p>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={() => setOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-brand-teal">{titulo}</h3>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-sm text-foreground/60 hover:bg-black/5" aria-label="Cerrar">
                ✕
              </button>
            </div>
            <div className="mt-3 text-sm">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}
