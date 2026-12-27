import type { Metadata } from "next";
import Link from "next/link";
import {
  BUSINESS_NAME, BUSINESS_ADDRESS, STORE_HOURS, YAPE_NUMBER, YAPE_HOLDER, PAYMENT_TERMS,
  DELIVERY_FEE_TERMS, ABSENT_CUSTOMER_TERMS, HOLIDAY_TERMS, COMPLAINT_POLICY, CARD_TERMS,
} from "@/lib/business";
import { NIGHT_DELIVERY_NOTE } from "@/lib/delivery";
import { WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { PROVIDER, RESPONSE_DAYS } from "@/lib/reclamos";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Cómo funcionan los pedidos, pagos con Yape o Plin, entregas en Cusco, reclamos y datos personales en Detalles Cusco.",
  alternates: { canonical: "/terminos-y-condiciones" },
  robots: { index: true, follow: true },
};

/** Solo reglas dadas por darcy (16-26 dic 2026). Si cambia una regla, se cambia aquí o en src/lib/business.ts. */
const LAST_UPDATED = "26 de diciembre de 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-display text-xl text-brand-teal">{title}</h2>
      <ul className="list-disc space-y-1.5 pl-5">{children}</ul>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">{BUSINESS_NAME}</p>
      <h1 className="mt-2 font-display text-3xl text-brand-teal">Términos y condiciones</h1>
      <p className="mt-2 text-xs text-foreground/50">Última actualización: {LAST_UPDATED}</p>

      <div className="mt-8 space-y-8 leading-relaxed text-foreground/80">
        <p>
          Al confirmar un pedido en detallescusco.com, en el chat con SofIA o por WhatsApp, aceptas estas condiciones. {BUSINESS_NAME}{PROVIDER.ruc ? `, RUC ${PROVIDER.ruc}` : ""},{" "}
          {BUSINESS_ADDRESS}. WhatsApp {WHATSAPP_DISPLAY}.
        </p>

        <Section title="Pedidos">
          <li>Puedes pedir en la web, en el chat con SofIA (nuestra asistente virtual) o por WhatsApp. Recibimos pedidos las 24 horas.</li>
          <li>Antes de confirmar te mostramos un resumen con el producto, el envío, el total, la dirección y los datos de quien recibe. Revísalo bien.</li>
          <li>Tu pedido queda confirmado cuando nos envías la captura del pago y verificamos que llegó. Recién entonces lo preparamos y programamos la entrega.</li>
          <li>Quien compra se encarga de que los datos de entrega y de quien recibe sean correctos.</li>
        </Section>

        <Section title="Precios y pagos">
          <li>Los precios están en soles. {DELIVERY_FEE_TERMS}</li>
          <li>
            Pagas con Yape o Plin al <strong>{YAPE_NUMBER}</strong>, a nombre de {YAPE_HOLDER}. {PAYMENT_TERMS} {CARD_TERMS}
          </li>
          <li>Nunca te pediremos claves ni códigos de Yape, Plin o de tu banco.</li>
        </Section>

        <Section title="Entregas">
          <li>
            Entregamos solo en Cusco ciudad, con las tarifas por zona de{" "}
            <Link href="/envios-y-garantia" className="font-semibold text-brand-coral hover:underline">
              Envíos, pagos y reclamos
            </Link>
            . Puedes pedir desde otra ciudad para alguien que esté en Cusco.
          </li>
          <li>Recojo en tienda gratis, de {STORE_HOURS}.</li>
          <li>{NIGHT_DELIVERY_NOTE}</li>
          <li>{HOLIDAY_TERMS}</li>
          <li>{ABSENT_CUSTOMER_TERMS}</li>
        </Section>

        <Section title="Reclamos">
          <li>Escríbenos al {WHATSAPP_DISPLAY} con una foto. {COMPLAINT_POLICY}</li>
          <li>
            También puedes usar nuestro{" "}
            <Link href="/libro-de-reclamaciones" className="font-semibold text-brand-coral hover:underline">
              Libro de Reclamaciones
            </Link>
            . Respondemos en un plazo máximo de {RESPONSE_DAYS} días hábiles.
          </li>
        </Section>

        <Section title="Datos personales">
          <li>Usamos tus datos y los de quien recibe solo para preparar, entregar y darle seguimiento a tu pedido.</li>
          <li>Guardamos las conversaciones del chat con SofIA para atenderte mejor y mejorar nuestras respuestas. Solo las ve nuestro equipo.</li>
          <li>
            Más detalles en nuestra{" "}
            <Link href="/privacidad" className="font-semibold text-brand-coral hover:underline">
              Política de Privacidad
            </Link>
            .
          </li>
        </Section>
      </div>
    </div>
  );
}
