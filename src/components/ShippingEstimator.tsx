"use client";

import { useState } from "react";
import { DELIVERY_ZONES } from "@/lib/delivery";

const soles = (n: number) => `S/ ${n.toFixed(2).replace(".", ",")}`;

// Orden para elegir rápido: lo más pedido primero, recojo al final.
const ZONES = [...DELIVERY_ZONES].sort((a, b) => (a.fee === 0 ? 1 : b.fee === 0 ? -1 : a.fee - b.fee));

/** "¿Cuánto cuesta el envío?" debajo del precio (idea tomada de Sorprende Lima, 26 dic). */
export default function ShippingEstimator({ price }: { price: number }) {
  const [zone, setZone] = useState("");
  const selected = ZONES.find((z) => z.name === zone);

  return (
    <div className="mt-3 rounded-2xl border border-[#d9e2e0] p-3 text-sm">
      <label className="flex items-center gap-2">
        <span className="shrink-0 font-medium">Envío a</span>
        <select
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          className="h-10 min-w-0 flex-1 rounded-xl border border-[#d9e2e0] bg-white px-2 text-sm"
        >
          <option value="">Elige tu zona</option>
          {ZONES.map((z) => (
            <option key={z.name} value={z.name}>
              {z.name} · {z.fee === 0 ? "gratis" : soles(z.fee)}
            </option>
          ))}
        </select>
      </label>
      {selected && price > 0 && (
        <p className="mt-2 font-semibold text-brand-coral">
          Total con envío: {soles(price + selected.fee)}
        </p>
      )}
      <p className="mt-2 text-[13px] text-[#1c2b28]/65">Entrega hoy, en 1 hora desde tu pago · Recojo en tienda gratis</p>
    </div>
  );
}
