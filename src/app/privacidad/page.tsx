import type { Metadata } from "next";
import { WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { BUSINESS_NAME, BUSINESS_ADDRESS } from "@/lib/business";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description:
    "Política de privacidad de Detalles Cusco: qué datos recopilamos, para qué los usamos y cómo contactarnos.",
  alternates: { canonical: "/privacidad" },
  robots: { index: true, follow: true },
};

const CONTACT_EMAIL = "info.detallescusco@gmail.com";
const LAST_UPDATED = "31 de diciembre de 2026";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">
        {BUSINESS_NAME}
      </p>
      <h1 className="mt-2 font-display text-3xl text-brand-teal">Política de Privacidad</h1>
      <p className="mt-2 text-xs text-foreground/50">Última actualización: {LAST_UPDATED}</p>

      <div className="mt-8 space-y-6 text-foreground/80 leading-relaxed">
        <p>
          En {BUSINESS_NAME} respetamos tu privacidad. Esta política explica qué información
          recopilamos cuando nos compras un producto o nos escribes por WhatsApp, para qué la
          usamos y cómo puedes contactarnos sobre ella.
        </p>

        <section>
          <h2 className="font-display text-xl text-brand-teal mb-2">
            1. Qué datos recopilamos
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Nombre y número de teléfono (tuyo y, si aplica, del destinatario del pedido).</li>
            <li>Dirección de entrega y, si la compartes, tu ubicación en el mapa.</li>
            <li>
              El contenido de tus mensajes de WhatsApp cuando conversas con nuestro asesor o
              agente automatizado.
            </li>
            <li>Detalles del pedido: productos, método de pago elegido y notas o dedicatorias.</li>
            <li>
              Fechas especiales (cumpleaños, aniversarios, etc.) que decidas compartir con
              nosotros para recibir un recordatorio.
            </li>
            <li>
              Si recibiste un regalo y escaneaste su tarjeta: tu mensaje de agradecimiento y tu
              flor favorita, solo si decides escribirlos.
            </li>
          </ul>
          <p className="mt-2">
            Recopilamos estos datos a través de nuestro sitio web (formulario de pedido) y de
            WhatsApp, cuando tú nos los proporcionas directamente.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl text-brand-teal mb-2">
            2. Para qué usamos tus datos
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Procesar y confirmar tu pedido.</li>
            <li>Coordinar la entrega con nuestro equipo propio de delivery.</li>
            <li>Comunicarnos contigo sobre el estado de tu pedido.</li>
            <li>
              Enviarte un recordatorio antes de una fecha especial que tú mismo nos pediste
              guardar, solo si diste tu consentimiento para ello.
            </li>
            <li>
              Si recibiste un regalo: hacer llegar tu agradecimiento a quien te lo envió y
              sugerirle tu flor favorita. No te enviamos publicidad.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl text-brand-teal mb-2">
            3. Con quién compartimos tus datos
          </h2>
          <p>
            No vendemos ni compartimos tus datos con terceros con fines comerciales. Solo los
            compartimos con los proveedores estrictamente necesarios para operar el negocio,
            como Meta/WhatsApp (canal de mensajería) y nuestro proveedor de hosting, quienes
            procesan la información únicamente para que el servicio funcione.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl text-brand-teal mb-2">
            4. Cuánto tiempo guardamos tus datos
          </h2>
          <p>
            Conservamos los datos de tus pedidos mientras sea necesario para fines de atención al
            cliente, contabilidad y seguimiento del negocio. Las fechas especiales se guardan
            hasta que nos pidas eliminarlas.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl text-brand-teal mb-2">
            5. Tus derechos
          </h2>
          <p>
            Puedes pedirnos en cualquier momento acceder a tus datos, corregirlos o eliminarlos de
            nuestros registros. Para ejercer este derecho, escríbenos por WhatsApp al{" "}
            {WHATSAPP_DISPLAY} o al correo{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand-coral hover:underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl text-brand-teal mb-2">6. Contacto</h2>
          <p>
            {BUSINESS_NAME} — {BUSINESS_ADDRESS}
            <br />
            WhatsApp: {WHATSAPP_DISPLAY}
            <br />
            Correo:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand-coral hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
