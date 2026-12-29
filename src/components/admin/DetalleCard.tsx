"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Ventana de detalle del panel. Se dibuja directo en <body> (portal), arriba de todo,
 * con su propio scroll, para que se vea igual en Android, iPhone y computadora (darcy, 29 dic).
 */
export function PanelModal({ titulo, sub, onClose, children }: { titulo: string; sub?: ReactNode; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-black/45 px-3 py-6"
      onClick={onClose}
    >
      <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 text-left shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-brand-teal">{titulo}</h3>
            {sub && <p className="text-xs text-foreground/55">{sub}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg px-3 py-1.5 text-base text-foreground/60 hover:bg-black/5" aria-label="Cerrar">
            ✕
          </button>
        </div>
        <div className="mt-3 text-sm font-normal normal-case tracking-normal text-foreground">{children}</div>
      </div>
    </div>,
    // Dentro del contenedor del panel: el layout de /admin oculta todo lo que cuelga directo de <body>.
    document.querySelector("[data-admin-shell]") ?? document.body
  );
}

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
        <p className={`mt-1 break-words text-2xl font-bold tabular-nums ${color}`}>{value}</p>
        {sub && <p className="mt-0.5 text-xs text-foreground/55">{sub}</p>}
        <p className="mt-1 text-[11px] font-semibold text-brand-teal">Ver detalle ›</p>
      </button>
      {open && (
        <PanelModal titulo={titulo} onClose={() => setOpen(false)}>
          {children}
        </PanelModal>
      )}
    </>
  );
}

/** Botón o fila cualquiera que abre un detalle (para tarjetas del panel que no son KPI). */
export function DetalleModal({
  titulo,
  trigger,
  className = "text-xs font-semibold text-brand-teal hover:underline",
  children,
}: {
  titulo: string;
  trigger?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {trigger ?? "Ver detalle ›"}
      </button>
      {open && (
        <PanelModal titulo={titulo} onClose={() => setOpen(false)}>
          {children}
        </PanelModal>
      )}
    </>
  );
}
