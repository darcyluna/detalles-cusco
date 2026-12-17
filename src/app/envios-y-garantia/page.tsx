import type { Metadata } from "next";
import Link from "next/link";
import {
  BUSINESS_NAME, BUSINESS_ADDRESS, STORE_HOURS, YAPE_NUMBER, YAPE_HOLDER, PAYMENT_TERMS,
  DELIVERY_FEE_TERMS, ABSENT_CUSTOMER_TERMS, HOLIDAY_TERMS,
} from "@/lib/business";
import { DELIVERY_ZONES, NIGHT_DELIVERY_NOTE, formatEta } from "@/lib/delivery";
import { buildWhatsAppLink, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Envíos y garantía de reposición",
  description:
    "Tarifas de delivery de flores y regalos en Cusco por zona, envíos a todo el Perú y nuestra garantía: si tu pedido llega mal, lo reponemos sin costo.",
  alternates: { canonical: "/envios-y-garantia" },
  robots: { index: true, follow: true },
};

const LAST_UPDATED = "17 de diciembre de 2026";

export default function ShippingAndGuaranteePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">{BUSINESS_NAME}</p>
      <h1 className="mt-2 font-display text-3xl text-brand-teal">Envíos y garantía de reposición</h1>
      <p className="mt-2 text-xs text-foreground/50">Última actualización: {LAST_UPDATED}</p>

      <div className="mt-8 space-y-8 text-foreground/80 leading-relaxed">
        <section>
          <h2 className="mb-3 font-display text-xl text-brand-teal">Tarifas de envío en Cusco</h2>
          <p>
            La tarifa depende de la zona y se suma al confirmar tu pedido. {DELIVERY_FEE_TERMS}
          </p>
          <table className="mt-4 w-full overflow-hidden rounded-2xl text-sm">
            <thead className="bg-brand-teal text-left text-white">
              <tr>
                <th className="px-4 py-2 font-semibold">Zona</th>
                <th className="px-4 py-2 font-semibold">Tarifa</th>
                <th className="px-4 py-2 font-semibold">Entrega inmediata</th>
              </tr>
            </thead>
            <tbody>
              {DELIVERY_ZONES.map((z, i) => (
                <tr key={z.name} className={i % 2 ? "bg-white" : "bg-brand-cream"}>
                  <td className="px-4 py-2 font-medium text-brand-teal">{z.name}</td>
                  <td className="px-4 py-2">{z.fee === 0 ? "Gratis" : `S/ ${z.fee}`}</td>
                  <td className="px-4 py-2">desde ~{formatEta(z.etaMinutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4">{NIGHT_DELIVERY_NOTE}</p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl text-brand-teal">Horarios, pagos y condiciones</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Recibimos pedidos las 24 horas. {NIGHT_DELIVERY_NOTE}</li>
            <li>{HOLIDAY_TERMS}</li>
            <li>
              Tienda y recojo: {BUSINESS_ADDRESS}, de {STORE_HOURS}.
            </li>
            <li>
              Pago con Yape al <strong>{YAPE_NUMBER}</strong> (a nombre de {YAPE_HOLDER}). {PAYMENT_TERMS}
            </li>
            <li>{ABSENT_CUSTOMER_TERMS}</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl text-brand-teal">Otras zonas de Cusco y envíos a todo el Perú</h2>
          <p>
            Enviamos a todo Cusco y a todo el Perú. Si tu zona no está en la lista, envíanos la
            dirección de entrega por WhatsApp y te confirmamos el precio antes de que pagues.
          </p>
          <a
            href={buildWhatsAppLink("Hola, quiero cotizar un envío. La dirección de entrega es: ")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full bg-brand-coral px-6 py-3 font-semibold text-white shadow hover:bg-brand-coral-dark"
          >
            Cotizar envío por WhatsApp
          </a>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl text-brand-teal">Garantía de reposición</h2>
          <p>
            Si tu pedido llega en mal estado, escríbenos al {WHATSAPP_DISPLAY} con una foto y elige
            una de estas opciones:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Lo reponemos sin ningún costo.</li>
            <li>Lo reprogramamos para otra fecha especial, para la persona que tú elijas.</li>
          </ul>
          <p className="mt-3">
            No hacemos devoluciones de dinero, porque cada producto sale revisado de nuestra tienda y
            lo entregamos nosotros mismos. Solo en un caso excepcional y comprobado se evaluará la
            devolución del dinero.
          </p>
        </section>

        <p className="text-sm">
          ¿Dudas? Visita nuestra página de <Link href="/contacto" className="font-semibold text-brand-coral hover:underline">contacto</Link>.
        </p>
      </div>
    </div>
  );
}
