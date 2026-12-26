"use client";

import { useState } from "react";
import type { TallerOrder } from "@/lib/taller";
import { dayKey, input, label, primary, sendJson } from "./ui";

export type FormProduct = { slug: string; name: string; price: number };
export type FormZone = { name: string; fee: number };

const time24 = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "America/Lima", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** Sirve para agregar un pedido y para completar los datos de uno que ya existe. */
export default function OrderForm({
  order,
  products,
  zones,
  onDone,
}: {
  order?: TallerOrder;
  products: FormProduct[];
  zones: FormZone[];
  onDone: (message: string) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [zone, setZone] = useState(order?.zone ?? "");
  const [fee, setFee] = useState("");
  const [productName, setProductName] = useState("");
  const [today] = useState(() => dayKey(Date.now()));
  const [price, setPrice] = useState("");
  const zoneNames = zones.map((z) => z.name);
  const isPickup = zone === "Recojo en tienda";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const body = {
      ...data,
      isSurprise: data.isSurprise === "on",
      ...(order
        ? { action: "editar" }
        : { productSlug: products.find((p) => p.name === productName)?.slug, price: Number(price), fee: Number(fee) }),
    };
    setSaving(true);
    setError("");
    const res = await sendJson(order ? `/api/taller/pedidos/${order.id}` : "/api/taller/pedidos", order ? "PATCH" : "POST", body);
    setSaving(false);
    if (!res.ok) setError(String(res.data.error ?? "No se pudo guardar. Intenta otra vez."));
    else onDone(order ? "Datos guardados." : `Pedido ${res.data.id} agregado.`);
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      {!order && (
        <>
          <label className={label}>
            Ramo o detalle
            <input
              name="productName"
              list="taller-productos"
              required
              className={input}
              placeholder="Elige uno o escríbelo"
              value={productName}
              onChange={(e) => {
                setProductName(e.target.value);
                const product = products.find((p) => p.name === e.target.value);
                if (product) setPrice(String(product.price));
              }}
            />
            <datalist id="taller-productos">
              {products.map((p) => (
                <option key={p.slug} value={p.name} />
              ))}
            </datalist>
          </label>
          <label className={label}>
            Precio sin envío (S/)
            <input type="number" inputMode="decimal" min="0.1" step="0.1" required className={input} value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
        </>
      )}
      <label className={label}>
        Celular del cliente
        <input name="customerPhone" type="tel" required className={input} defaultValue={order?.customerPhone} />
      </label>
      <label className={label}>
        Nombre del cliente
        <input name="customerName" className={input} defaultValue={order?.customerName} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Día
          <input name="date" type="date" required className={input} defaultValue={order?.agreedAt ? dayKey(order.agreedAt) : today} />
        </label>
        <label className={label}>
          Hora acordada
          <input name="time" type="time" required className={input} defaultValue={order?.agreedAt ? time24(order.agreedAt) : ""} />
        </label>
      </div>
      <label className={label}>
        Distrito
        <select
          name="zone"
          required
          className={input}
          value={zone}
          onChange={(e) => {
            setZone(e.target.value);
            setFee(String(zones.find((z) => z.name === e.target.value)?.fee ?? 0));
          }}
        >
          <option value="">Elige el distrito</option>
          {zone && !zoneNames.includes(zone) && <option>{zone}</option>}
          {zoneNames.map((z) => (
            <option key={z}>{z}</option>
          ))}
        </select>
      </label>
      {!order && (
        <label className={label}>
          Envío (S/)
          <input type="number" inputMode="decimal" min="0" step="0.5" required className={input} value={fee} onChange={(e) => setFee(e.target.value)} />
        </label>
      )}
      {!isPickup && (
        <label className={label}>
          Dirección y referencia
          <textarea name="address" rows={2} className={input} defaultValue={order?.address} />
        </label>
      )}
      <label className={label}>
        {isPickup ? "¿Quién recoge?" : "¿Quién recibe?"}
        <input name="recipientName" className={input} defaultValue={order?.recipientName} />
      </label>
      <label className={label}>
        Celular de quien {isPickup ? "recoge" : "recibe"}
        <input name="recipientPhone" type="tel" className={input} defaultValue={order?.recipientPhone} />
      </label>
      <label className={label}>
        Dedicatoria
        <textarea name="giftMessage" rows={2} className={input} defaultValue={order?.giftMessage} />
      </label>
      <label className={label}>
        Nota para el taller
        <textarea name="note" rows={2} className={input} defaultValue={order?.note} />
      </label>
      <label className="flex min-h-[44px] items-center gap-3 text-sm font-medium">
        <input name="isSurprise" type="checkbox" className="h-5 w-5 accent-brand-teal" defaultChecked={order?.isSurprise} />
        Es sorpresa: no decir quién lo envía
      </label>
      {error && <p role="alert" className="text-sm font-medium text-brand-coral-dark">{error}</p>}
      <button className={primary} disabled={saving}>{saving ? "Guardando..." : order ? "Guardar datos" : "Agregar pedido"}</button>
    </form>
  );
}
