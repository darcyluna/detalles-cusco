"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart-context";
import { DELIVERY_ZONES, DELIVERY_TIME_WINDOWS, getZoneByName, getDeliveryEta } from "@/lib/delivery";
import { buildWhatsAppLink, orderWhatsAppMessage } from "@/lib/whatsapp";
import { trackEvent } from "@/components/Analytics";
import { YAPE_NUMBER, YAPE_HOLDER, PAYMENT_TERMS, DELIVERY_FEE_TERMS, HOLIDAY_TERMS } from "@/lib/business";

const LocationPicker = dynamic(() => import("@/components/LocationPicker"), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 w-full items-center justify-center rounded-md border border-brand-teal-light bg-brand-neutral text-sm text-foreground/50">
      Cargando mapa...
    </div>
  ),
});

type PaymentMethod = "yape_plin" | "transferencia" | "efectivo";
type DeliveryTiming = "now" | "scheduled";

// Por ahora solo Yape (Ficha del negocio, 17 dic). Plin, transferencia y
// contra entrega quedan por confirmar: se vuelven a agregar aquí cuando darcy
// los apruebe.
const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; hint: string }[] = [
  {
    value: "yape_plin",
    label: "Yape",
    hint: `Yapea al ${YAPE_NUMBER} (a nombre de ${YAPE_HOLDER}) y envíanos la captura por WhatsApp. ${PAYMENT_TERMS}`,
  },
];

const RELATIONSHIPS = ["Mamá", "Papá", "Esposo/a", "Pareja", "Hijo/a", "Amigo/a", "Otro"];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function CheckoutPage() {
  const { lines, subtotal, clearCart, getProduct } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [isSurprise, setIsSurprise] = useState(true);
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [zone, setZone] = useState("");
  const [deliveryTiming, setDeliveryTiming] = useState<DeliveryTiming>("now");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("");

  useEffect(() => {
    const today = todayISO();
    setMinDate(today);
    setDeliveryDate((current) => current || today);
  }, []);
  const [note, setNote] = useState("");
  const [giftMessage, setGiftMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("yape_plin");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [wantsReminder, setWantsReminder] = useState(false);
  const [specialPersonName, setSpecialPersonName] = useState("");
  const [specialRelationship, setSpecialRelationship] = useState("Mamá");
  const [specialMonthDay, setSpecialMonthDay] = useState("");

  const zoneInfo = zone ? getZoneByName(zone) : undefined;
  const deliveryFee = zoneInfo?.fee ?? 0;
  const total = subtotal + deliveryFee;
  const eta = zone ? getDeliveryEta(zone) : undefined;

  const items = useMemo(
    () =>
      lines
        .map((line) => {
          const product = getProduct(line.slug);
          return product ? { product, quantity: line.quantity } : null;
        })
        .filter((l): l is { product: NonNullable<ReturnType<typeof getProduct>>; quantity: number } => l !== null),
    [lines, getProduct]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!customerName || !customerPhone || !address || !zone) {
      setError("Completa todos los campos obligatorios antes de continuar.");
      return;
    }

    if (deliveryTiming === "scheduled" && (!deliveryDate || !deliverySlot)) {
      setError("Elige la fecha y el horario en que quieres agendar la entrega.");
      return;
    }

    if (wantsReminder && (!specialPersonName || !specialMonthDay)) {
      setError("Completa el nombre y la fecha de la persona especial, o desmarca el recordatorio.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          items: lines,
          zone,
          address,
          coords,
          recipientName,
          recipientPhone,
          isSurprise,
          deliveryTiming,
          deliveryDate: deliveryTiming === "scheduled" ? deliveryDate : undefined,
          deliverySlot: deliveryTiming === "scheduled" ? deliverySlot : undefined,
          note,
          giftMessage,
          paymentMethod,
          specialDate: wantsReminder
            ? {
                personName: specialPersonName,
                relationship: specialRelationship,
                monthDay: specialMonthDay,
              }
            : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No pudimos registrar el pedido. Intenta de nuevo.");
        setSubmitting(false);
        return;
      }

      const { order } = await res.json();

      const message = orderWhatsAppMessage({
        orderId: order.id,
        items: items.map((i) => ({
          name: i.product.name,
          quantity: i.quantity,
          price: i.product.price,
        })),
        subtotal,
        deliveryFee,
        total,
        zone,
        address,
        mapsLink: coords ? `https://maps.google.com/?q=${coords.lat},${coords.lng}` : undefined,
        recipientName,
        isSurprise,
        deliveryDate: order.deliveryDate,
        deliverySlot: order.deliverySlot,
        note,
        giftMessage,
        paymentMethod,
      });

      trackEvent("purchase", {
        transaction_id: order.id,
        value: total,
        currency: "PEN",
        items: items.map((i) => ({ item_name: i.product.name, quantity: i.quantity, price: i.product.price })),
      });

      clearCart();
      window.location.href = buildWhatsAppLink(message);
    } catch {
      setError("No pudimos registrar el pedido. Intenta de nuevo.");
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl text-brand-teal">Tu carrito está vacío</h1>
        <p className="mt-2 text-foreground/60">Agrega algún detalle antes de pasar al checkout.</p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-md bg-brand-coral px-6 py-3 font-semibold text-white hover:bg-brand-coral-dark transition-colors"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-3xl text-brand-teal mb-8">Finalizar pedido</h1>

      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={handleSubmit} className="space-y-8">
          <section>
            <h2 className="font-display text-lg text-brand-teal mb-3">Tus datos</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                placeholder="Tu nombre *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <input
                className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                placeholder="Tu teléfono (WhatsApp) *"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
              />
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg text-brand-teal mb-3">Entrega</h2>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryTiming("now")}
                className={`rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  deliveryTiming === "now"
                    ? "border-brand-teal bg-brand-teal text-white"
                    : "border-brand-teal-light text-brand-teal hover:bg-brand-teal-light"
                }`}
              >
                🚀 Ahora mismo
              </button>
              <button
                type="button"
                onClick={() => setDeliveryTiming("scheduled")}
                className={`rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  deliveryTiming === "scheduled"
                    ? "border-brand-teal bg-brand-teal text-white"
                    : "border-brand-teal-light text-brand-teal hover:bg-brand-teal-light"
                }`}
              >
                📅 Agendar fecha y hora
              </button>
            </div>

            {deliveryTiming === "now" ? (
              <p className="mb-3 rounded-md bg-brand-teal-light px-3 py-2 text-sm text-brand-teal">
                Despachamos apenas confirmes el pago.{" "}
                {eta?.covered && <>{eta.etaLabel}</>}
              </p>
            ) : (
              <div className="mb-3 grid gap-3 sm:grid-cols-2">
                <input
                  type="date"
                  className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                  min={minDate}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  required
                />
                <select
                  className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  required
                >
                  <option value="">Horario de entrega *</option>
                  {DELIVERY_TIME_WINDOWS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <label className="mb-3 flex items-center gap-2 text-sm text-foreground/70">
              <input
                type="checkbox"
                checked={isSurprise}
                onChange={(e) => setIsSurprise(e.target.checked)}
              />
              Es una sorpresa (no avisar antes al destinatario)
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                placeholder="Nombre de quien recibe"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
              <input
                className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                placeholder="Teléfono de quien recibe (opcional)"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
              />
              <input
                className="sm:col-span-2 rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                placeholder="Dirección / referencia de entrega *"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
              <select
                className="sm:col-span-2 rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                required
              >
                <option value="">Distrito / zona *</option>
                {DELIVERY_ZONES.map((z) => (
                  <option key={z.name} value={z.name}>
                    {z.name} — S/ {z.fee.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3">
              <LocationPicker value={coords} onChange={setCoords} />
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg text-brand-teal mb-3">Mensaje y nota</h2>
            <textarea
              className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
              placeholder="Mensaje para la tarjeta de dedicatoria"
              rows={2}
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
            />
            <textarea
              className="mt-3 w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
              placeholder="Nota adicional para el pedido (opcional)"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </section>

          <section className="rounded-xl border border-dashed border-brand-coral/50 bg-brand-coral-light/40 p-4">
            <label className="flex items-start gap-2 text-sm font-semibold text-brand-teal">
              <input
                type="checkbox"
                className="mt-1"
                checked={wantsReminder}
                onChange={(e) => setWantsReminder(e.target.checked)}
              />
              Nunca más olvides una fecha especial (opcional)
            </label>
            <p className="mt-1 text-xs text-foreground/60">
              Te escribimos por WhatsApp 3 días antes del cumpleaños de esa persona y te
              ayudamos a coordinar el detalle.
            </p>
            {wantsReminder && (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <input
                  className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                  placeholder="Nombre de la persona"
                  value={specialPersonName}
                  onChange={(e) => setSpecialPersonName(e.target.value)}
                />
                <select
                  className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                  value={specialRelationship}
                  onChange={(e) => setSpecialRelationship(e.target.value)}
                >
                  {RELATIONSHIPS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                  value={specialMonthDay}
                  onChange={(e) => setSpecialMonthDay(e.target.value)}
                />
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display text-lg text-brand-teal mb-3">Método de pago</h2>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border px-4 py-3 text-sm ${
                    paymentMethod === opt.value
                      ? "border-brand-teal bg-brand-teal-light"
                      : "border-brand-teal-light"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    className="mt-1"
                    checked={paymentMethod === opt.value}
                    onChange={() => setPaymentMethod(opt.value)}
                  />
                  <span>
                    <span className="block font-semibold text-brand-teal">{opt.label}</span>
                    <span className="block text-foreground/60">{opt.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          {error && <p className="text-sm text-brand-coral-dark">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-brand-coral px-6 py-3.5 font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors disabled:opacity-60"
          >
            {submitting ? "Confirmando..." : "Confirmar pedido por WhatsApp"}
          </button>
          <p className="text-xs text-foreground/50 text-center">
            Al confirmar, se abrirá WhatsApp con el resumen de tu pedido para coordinar el
            pago y la entrega con nuestro equipo.
          </p>
          <p className="text-xs text-foreground/50 text-center">
            {DELIVERY_FEE_TERMS} {HOLIDAY_TERMS}
          </p>
        </form>

        <div className="rounded-xl border border-brand-teal-light bg-white p-5 h-fit">
          <h2 className="font-display text-lg text-brand-teal mb-4">Resumen del pedido</h2>
          <div className="space-y-3">
            {items.map(({ product, quantity }) => (
              <div key={product.slug} className="flex gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-brand-neutral">
                  {product.image && (
                    <Image src={product.image} alt={product.name} fill sizes="56px" className="object-cover" />
                  )}
                </div>
                <div className="flex-1 text-sm">
                  <p className="text-brand-teal">{product.name}</p>
                  <p className="text-foreground/60">Cantidad: {quantity}</p>
                </div>
                <p className="text-sm font-semibold text-brand-coral">
                  S/ {(product.price * quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-1 border-t border-brand-teal-light pt-4 text-sm">
            <div className="flex justify-between text-foreground/70">
              <span>Subtotal</span>
              <span>S/ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-foreground/70">
              <span>Delivery {zoneInfo ? `(${zoneInfo.name})` : ""}</span>
              <span>S/ {deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-display text-lg text-brand-teal pt-2">
              <span>Total</span>
              <span>S/ {total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
