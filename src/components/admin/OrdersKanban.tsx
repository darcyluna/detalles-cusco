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
    wrapper: "rounded-2xl border-2 border-dashed border-brand-sky/30 bg-brand-sky-light p-3 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 font-display text-sm font-semibold text-brand-sky",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-sky",
  },
  {
    status: "en_preparacion",
    label: "En preparación",
    emoji: "🧁",
    wrapper: "rounded-2xl border-2 border-dashed border-brand-sun/30 bg-brand-sun-light p-3 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 font-display text-sm font-semibold text-brand-sun",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-sun",
  },
  {
    status: "en_camino",
    label: "En camino",
    emoji: "🛵",
    wrapper: "rounded-2xl border-2 border-dashed border-brand-violet/30 bg-brand-violet-light p-3 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 font-display text-sm font-semibold text-brand-violet",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-violet",
  },
  {
    status: "entregado",
    label: "Entregado",
    emoji: "✅",
    wrapper: "rounded-2xl border-2 border-dashed border-brand-leaf/30 bg-brand-leaf-light p-3 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 font-display text-sm font-semibold text-brand-leaf",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-leaf",
  },
  {
    status: "cancelado",
    label: "Cancelado",
    emoji: "🚫",
    wrapper: "rounded-2xl border-2 border-dashed border-brand-coral/30 bg-brand-coral-light p-3 min-h-[120px] transition-colors",
    heading: "flex items-center gap-1.5 font-display text-sm font-semibold text-brand-coral-dark",
    countBadge: "rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-coral-dark",
  },
];

function waLink(phone: string, text: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export default function OrdersKanban({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {COLUMNS.map((col) => {
        const items = orders.filter((o) => o.status === col.status);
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
                <span>{col.emoji}</span> {col.label}
              </p>
              <span className={col.countBadge}>{items.length}</span>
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
                  className={`cursor-grab rounded-xl bg-white p-3 text-xs shadow-sm active:cursor-grabbing ${
                    draggingId === o.id ? "opacity-40" : ""
                  } ${savingId === o.id ? "animate-pulse" : ""}`}
                >
                  <p className="font-display text-sm text-brand-teal">
                    #{o.id} — {o.customerName}
                  </p>
                  <p className="mt-1 text-foreground/70">
                    {o.items.map((i) => `${i.quantity}x ${i.productName}`).join(", ")}
                  </p>
                  <p className="mt-1 text-foreground/60">📍 {o.zone}</p>
                  {o.source === "whatsapp_bot" && (
                    <p className="mt-1 text-[11px] font-semibold text-brand-leaf">🤖 Pedido de Detallito (WhatsApp)</p>
                  )}
                  <p
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      o.paymentStatus === "confirmado"
                        ? "bg-brand-leaf-light text-brand-leaf"
                        : "bg-brand-sun-light text-brand-sun"
                    }`}
                  >
                    {o.paymentStatus === "confirmado" ? "✅ Pago confirmado" : "⏳ Pago por verificar"}
                  </p>
                  {o.paymentProof && (
                    <div className="mt-1 rounded-lg bg-brand-violet-light p-2 text-[11px] text-foreground/80">
                      <p className="font-semibold text-brand-violet">🧾 Voucher</p>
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
                    </div>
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
                      className="rounded-full bg-brand-leaf-light px-2 py-1 font-semibold text-brand-leaf hover:brightness-95"
                    >
                      💬 WhatsApp
                    </a>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <p className="py-4 text-center text-[11px] text-foreground/40">Arrastra pedidos aquí</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
