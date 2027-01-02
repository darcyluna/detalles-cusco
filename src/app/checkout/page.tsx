"use client";

import { guardarDedicatoria, leerDedicatoria } from "@/lib/ramo-foto";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart-context";
import { SV_FRANJAS, SV_MARCA, SV_GARANTIA, diasDisponibles, esDiaSanValentin } from "@/lib/san-valentin";
import { DELIVERY_ZONES, DELIVERY_TIME_WINDOWS, getZoneByName, getDeliveryEta } from "@/lib/delivery";
import { buildWhatsAppLink, orderWhatsAppMessage } from "@/lib/whatsapp";
import { limaDate } from "@/lib/taller-horas";
import { trackEvent, trackWhatsAppClick } from "@/components/Analytics";
import { YAPE_NUMBER, YAPE_HOLDER, PAYMENT_TERMS, CARD_TERMS, DELIVERY_FEE_TERMS } from "@/lib/business";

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

// Yape y Plin al mismo número; tarjeta solo a pedido (darcy, 17 dic).
const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; hint: string }[] = [
  {
    value: "yape_plin",
    label: "Yape o Plin",
    hint: `Yapea o plinea al ${YAPE_NUMBER} (a nombre de ${YAPE_HOLDER}) y envíanos la captura por WhatsApp. ${PAYMENT_TERMS} ${CARD_TERMS}`,
  },
];

const ULTIMO_PEDIDO = "detalles-cusco-ultimo-pedido";

export default function CheckoutPage() {
  const { lines, subtotal, clearCart, getProduct, unitPrice } = useCart();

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
  // Reserva de San Valentín: llega desde /san-valentin (marca en sessionStorage).
  const [reservaSV, setReservaSV] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");

  const [hecho, setHecho] = useState<{ whatsapp: string; tarjeta: string | null } | null>(null);
  useEffect(() => {
    const today = limaDate();
    // Si volvió de WhatsApp y la página se cargó de nuevo, se muestra su pedido y no un carrito vacío.
    try {
      const guardado = sessionStorage.getItem(ULTIMO_PEDIDO);
      if (guardado) setHecho(JSON.parse(guardado));
    } catch {}
    setMinDate(today);
    // dedicatoria que ya escribió al armar su ramo en 3D
    setGiftMessage((actual) => actual || leerDedicatoria());
    setDeliveryDate((current) => current || today);
    try {
      if (sessionStorage.getItem(SV_MARCA)) {
        setReservaSV(true);
        setDeliveryTiming("scheduled");
        setDeliveryDate(diasDisponibles().at(-1)!.fecha);
      }
    } catch {}
  }, []);
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("yape_plin");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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

  /** Muestra el aviso junto al botón y lleva al cliente al primer dato que falta (en iPhone el aviso del navegador no se veía). */
  function avisar(mensaje: string, campo?: string) {
    setError(mensaje);
    const el = campo ? document.getElementById(campo) : null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLInputElement).focus({ preventScroll: true });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const faltan: [string, string, string][] = [
      [customerName.trim(), "tu nombre", "co-nombre"],
      [customerPhone.trim(), "tu celular", "co-celular"],
      [address.trim(), "la dirección", "co-direccion"],
      [zone, "el distrito o zona", "co-zona"],
    ];
    const falta = faltan.filter(([v]) => !v);
    if (falta.length) {
      avisar(`Falta ${falta.map(([, n]) => n).join(", ")}.`, falta[0][2]);
      return;
    }

    if (deliveryTiming === "scheduled" && (!deliveryDate || !deliverySlot)) {
      avisar("Elige la fecha y el horario en que quieres agendar la entrega.", !deliveryDate ? "co-fecha" : "co-horario");
      return;
    }

    // Resumen para WhatsApp; si el registro falla, igual se abre WhatsApp con el resumen (darcy, 1 ene: que siempre llegue al 944).
    const resumen = (orderId: string, fecha: string, horario: string) =>
      orderWhatsAppMessage({
        orderId,
        items: items.map((i) => ({ name: i.product.name, quantity: i.quantity, price: unitPrice(i.product) })),
        subtotal,
        deliveryFee,
        total,
        zone,
        address,
        mapsLink: coords ? `https://maps.google.com/?q=${coords.lat},${coords.lng}` : undefined,
        recipientName,
        isSurprise,
        deliveryDate: fecha,
        deliverySlot: horario,
        note,
        giftMessage,
        paymentMethod,
      });
    const abrirWhatsApp = (whatsapp: string, tarjeta: string | null) => {
      const listo = { whatsapp, tarjeta };
      setHecho(listo);
      try {
        sessionStorage.setItem(ULTIMO_PEDIDO, JSON.stringify(listo));
      } catch {}
      clearCart();
      guardarDedicatoria("");
      window.scrollTo(0, 0);
      // El botón abre WhatsApp por código (no es un enlace), así que el clic se mide aquí.
      trackWhatsAppClick(whatsapp);
      setTimeout(() => window.location.assign(whatsapp), 300);
    };
    const sinRegistro = () =>
      abrirWhatsApp(
        buildWhatsAppLink(
          resumen("", deliveryTiming === "scheduled" ? deliveryDate : "Lo antes posible", deliveryTiming === "scheduled" ? deliverySlot : "")
        ),
        null
      );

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
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        // Un dato que el cliente puede corregir (zona, ramo): se lo decimos. Si es falla nuestra, igual va a WhatsApp.
        if (res.status === 400 && data.error) {
          avisar(data.error);
          setSubmitting(false);
          return;
        }
        sinRegistro();
        return;
      }

      const { order, tarjeta } = await res.json();

      trackEvent("purchase", {
        transaction_id: order.id,
        value: total,
        currency: "PEN",
        items: items.map((i) => ({ item_name: i.product.name, quantity: i.quantity, price: unitPrice(i.product) })),
      });

      // Al volver de WhatsApp queda esta pantalla: ahí puede anotar el cumpleaños, si quiere.
      abrirWhatsApp(buildWhatsAppLink(resumen(order.id, order.deliveryDate, order.deliverySlot)), tarjeta ?? null);
    } catch {
      sinRegistro();
    }
  }

  if (hecho && lines.length === 0) {
    return (
      <div className="mx-auto grid max-w-md gap-3 px-4 py-14 text-center">
        <h1 className="font-display text-2xl text-brand-teal">¡Recibimos tu pedido!</h1>
        <p className="text-foreground/70">Envíanos el resumen por WhatsApp para confirmar el pago.</p>
        <a href={hecho.whatsapp} className="grid min-h-[50px] place-content-center rounded-[14px] bg-brand-coral px-6 font-semibold text-white">
          Abrir WhatsApp
        </a>
        {hecho.tarjeta && (
          <div className="mt-4 grid gap-3 rounded-2xl bg-brand-teal-light p-4">
            <p>💌 Revisa el mensaje de tu tarjeta. También podemos avisarte antes de su cumpleaños.</p>
            <Link href={`/mi-tarjeta/${hecho.tarjeta}`} className="grid min-h-[50px] place-content-center rounded-[14px] bg-brand-teal px-6 font-semibold text-white">
              Dejar mi mensaje
            </Link>
            <p className="text-sm text-foreground/70">Es opcional.</p>
          </div>
        )}
      </div>
    );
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
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          <section>
            <h2 className="font-display text-lg text-brand-teal mb-1">Tus datos</h2>
            <p className="mb-3 text-sm text-foreground/70">No necesitas crear una cuenta.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                id="co-nombre"
                placeholder="Tu nombre *"
                autoComplete="name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <input
                className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                id="co-celular"
                placeholder="Tu celular (WhatsApp) *"
                type="tel"
                autoComplete="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
              />
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg text-brand-teal mb-3">Entrega</h2>

            {reservaSV ? (
              <div className="mb-3 rounded-md bg-brand-coral/10 p-3">
                <p className="text-sm font-semibold text-brand-coral-dark">❤️ Reserva de San Valentín</p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <select
                    id="co-fecha"
                    className="rounded-md border border-brand-teal-light bg-white px-3 py-2.5 text-sm"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                  >
                    {diasDisponibles().map((d) => (
                      <option key={d.fecha} value={d.fecha}>
                        {d.nombre}
                      </option>
                    ))}
                  </select>
                  <select
                    id="co-horario"
                    className="rounded-md border border-brand-teal-light bg-white px-3 py-2.5 text-sm"
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                  >
                    <option value="">Horario de entrega *</option>
                    {SV_FRANJAS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
                {deliveryDate === "2027-02-12" && (
                  <p className="mt-2 text-xs text-[#1c2b28]">
                    Si es en su trabajo, escribe en la dirección la empresa o entidad, el área y hasta qué hora está.
                  </p>
                )}
                <p className="mt-2 text-xs text-[#1c2b28]/70">{SV_GARANTIA}</p>
                <button
                  type="button"
                  className="mt-2 text-xs text-foreground/60 underline"
                  onClick={() => {
                    try {
                      sessionStorage.removeItem(SV_MARCA);
                    } catch {}
                    setReservaSV(false);
                    setDeliverySlot("");
                    setDeliveryDate(minDate);
                  }}
                >
                  No es para San Valentín
                </button>
              </div>
            ) : (
            <>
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
                  id="co-fecha"
                  type="date"
                  className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                  min={minDate}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  required
                />
                <select
                  className="rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                  id="co-horario"
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  required
                >
                  <option value="">Horario de entrega *</option>
                  {(esDiaSanValentin(deliveryDate) ? SV_FRANJAS : DELIVERY_TIME_WINDOWS).map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            )}
            </>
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
                id="co-direccion"
                placeholder="Dirección / referencia de entrega *"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
              <select
                className="sm:col-span-2 rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
                id="co-zona"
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
            {DELIVERY_FEE_TERMS}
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
                  S/ {(unitPrice(product) * quantity).toFixed(2)}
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
