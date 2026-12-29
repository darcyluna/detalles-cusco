"use client";

import { useState } from "react";
import type { Order } from "@/lib/orders";

const COLUMNS: {
  status: Order["status"];
  label: string;
  emoji: string;
  wrapper: string;
  heading: string;
  countBadge: string;
}[] = [
  {
    status: "nuevo",
    label: "Nuevo",
    emoji: "🆕",
    wrapper: "rounded-xl border-t-4 border-brand-sky bg-brand-neutral/70 p-2.5 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 text-sm font-semibold text-brand-sky",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-sky",
  },
  {
    status: "en_preparacion",
    label: "En preparación",
    emoji: "🧁",
    wrapper: "rounded-xl border-t-4 border-brand-sun bg-brand-neutral/70 p-2.5 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 text-sm font-semibold text-brand-sun",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-sun",
  },
  {
    status: "en_camino",
    label: "En camino",
    emoji: "🛵",
    wrapper: "rounded-xl border-t-4 border-brand-violet bg-brand-neutral/70 p-2.5 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 text-sm font-semibold text-brand-violet",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-violet",
  },
  {
    status: "entregado",
    label: "Entregado",
    emoji: "✅",
    wrapper: "rounded-xl border-t-4 border-brand-leaf bg-brand-neutral/70 p-2.5 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 text-sm font-semibold text-brand-leaf",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-leaf",
  },
  {
    status: "cancelado",
    label: "Cancelado",
    emoji: "🚫",
    wrapper: "rounded-xl border-t-4 border-brand-coral bg-brand-neutral/70 p-2.5 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 text-sm font-semibold text-brand-coral-dark",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-coral-dark",
  },
];

const CLOSED_LIMIT = 6;

function waLink(phone: string, text: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export default function OrdersKanban({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Partial<Record<Order["status"], boolean>>>({});

  async function moveOrder(id: string, status: Order["status"]) {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    setSavingId(id);
    try {
      await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 [&>*]:min-w-0">
      {COLUMNS.map((col) => {
        const all = orders.filter((o) => o.status === col.status);
        // Las columnas cerradas crecen sin fin: se muestran solo las más recientes salvo que se expandan.
        const isClosed = col.status === "entregado" || col.status === "cancelado";
        const items = isClosed && !expanded[col.status] ? all.slice(0, CLOSED_LIMIT) : all;
        return (
          <div
            key={col.status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData("text/order-id");
              if (id) moveOrder(id, col.status);
              setDraggingId(null);
            }}
            className={col.wrapper}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className={col.heading}>
                {col.label}
              </p>
              <span className={col.countBadge}>{all.length}</span>
            </div>

            <div className="space-y-2">
              {items.map((o) => (
                <div
                  key={o.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/order-id", o.id);
                    setDraggingId(o.id);
                  }}
                  onDragEnd={() => setDraggingId(null)}
                  className={`cursor-grab rounded-lg border border-black/5 bg-white p-2.5 text-xs shadow-sm active:cursor-grabbing ${
                    draggingId === o.id ? "opacity-40" : ""
                  } ${savingId === o.id ? "animate-pulse" : ""}`}
                >
                  <p className="text-sm font-semibold text-foreground">
                    #{o.id} · {o.customerName}
                  </p>
                  <p className="mt-1 text-foreground/70">
                    {o.items.map((i) => `${i.quantity}x ${i.productName}`).join(", ")}
                  </p>
                  <p className="mt-1 text-foreground/60">📍 {o.zone} · {o.deliveryTiming === "now" ? "Lo antes posible" : `${o.deliveryDate} ${o.deliverySlot}`}</p>
                  {o.source === "whatsapp_bot" && (
                    <p className="mt-1 text-[11px] font-semibold text-brand-teal">Vía WhatsApp (bot)</p>
                  )}
                  <p
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      o.paymentStatus === "confirmado"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-brand-coral-light text-brand-coral-dark"
                    }`}
                  >
                    {o.paymentStatus === "confirmado" ? "Pago confirmado" : "Pago por verificar"}
                  </p>
                  {o.paymentProof && (
                    <details className="mt-1 rounded-md bg-brand-neutral p-1.5 text-[11px] text-foreground/80">
                      <summary className="cursor-pointer font-semibold text-brand-teal">Ver voucher</summary>
                      {o.paymentProof.amount !== undefined && <p>Monto: S/ {o.paymentProof.amount.toFixed(2)}</p>}
                      {o.paymentProof.payerName && <p>Nombre: {o.paymentProof.payerName}</p>}
                      {(o.paymentProof.date || o.paymentProof.time) && (
                        <p>Fecha: {[o.paymentProof.date, o.paymentProof.time].filter(Boolean).join(" ")}</p>
                      )}
                      {o.paymentProof.operationNumber && <p>N.º operación: {o.paymentProof.operationNumber}</p>}
                      {o.paymentProof.securityCode && <p>Código: {o.paymentProof.securityCode}</p>}
                      {o.paymentProof.imageUrl && (
                        <a
                          href={o.paymentProof.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-brand-violet underline"
                        >
                          Ver captura
                        </a>
                      )}
                    </details>
                  )}
                  {o.note && <p className="mt-1 whitespace-pre-line text-[11px] text-brand-coral-dark">{o.note}</p>}
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-semibold text-brand-coral-dark">S/ {o.total.toFixed(2)}</span>
                    <a
                      href={waLink(
                        o.customerPhone,
                        `Hola ${o.customerName}, te escribimos de Detalles Cusco sobre tu pedido #${o.id} 🌸`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-brand-teal/20 px-2 py-0.5 font-semibold text-brand-teal hover:bg-brand-teal-light"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              ))}
              {all.length > items.length && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => ({ ...prev, [col.status]: true }))}
                  className="w-full rounded-lg py-1.5 text-[11px] font-semibold text-brand-teal hover:bg-white"
                >
                  Ver {all.length - items.length} más
                </button>
              )}
              {all.length === 0 && (
                <p className="py-4 text-center text-[11px] text-foreground/40">Arrastra pedidos aquí</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
