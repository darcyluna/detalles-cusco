"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

function mover(key: string, dias: number) {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Fecha de todo el panel (darcy, 29 dic): discreta, con flechas, calendario y vuelta a hoy. */
export function FechaPanel({ fecha, hoy }: { fecha: string; hoy: string }) {
  const router = useRouter();
  const [cargando, start] = useTransition();
  const ir = (key: string) => start(() => router.push(key >= hoy ? "/admin" : `/admin?fecha=${key}`));
  const btn = "rounded-full px-2 py-1 text-foreground/55 hover:bg-black/5 disabled:opacity-30";
  return (
    <div className="flex flex-wrap items-center justify-end gap-1 text-xs text-foreground/60">
      {cargando && <span className="mr-1 text-foreground/45">Cargando…</span>}
      <span className="mr-1">Ver el panel del</span>
      <button type="button" className={btn} onClick={() => ir(mover(fecha, -1))} aria-label="Día anterior">
        ‹
      </button>
      <input
        type="date"
        value={fecha}
        max={hoy}
        onChange={(e) => e.target.value && ir(e.target.value)}
        className="rounded-full border border-black/10 bg-white px-2 py-1 text-xs text-foreground/80"
        aria-label="Fecha del panel"
      />
      <button type="button" className={btn} onClick={() => ir(mover(fecha, 1))} disabled={fecha >= hoy} aria-label="Día siguiente">
        ›
      </button>
      {fecha !== hoy && (
        <button type="button" onClick={() => ir(hoy)} className="ml-1 rounded-full bg-brand-teal-light px-2.5 py-1 font-semibold text-brand-teal">
          Volver a hoy
        </button>
      )}
    </div>
  );
}
