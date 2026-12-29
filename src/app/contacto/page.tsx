import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE, WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { BUSINESS_ADDRESS } from "@/lib/business";
import ComoLlegarVideo from "@/components/ComoLlegarVideo";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="font-display text-3xl text-brand-teal">Hablemos por WhatsApp</h1>
      <p className="mt-3 text-foreground/70">
        Todo nuestro proceso de ventas, personalización y coordinación de delivery en
        Cusco se hace a través de WhatsApp, con entrega en 1 hora.
      </p>

      <a
        href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex rounded-md bg-brand-coral px-8 py-4 text-lg font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors"
      >
        Escribir a {WHATSAPP_DISPLAY}
      </a>

      <div className="mt-10 grid gap-4 sm:grid-cols-3 text-left">
        <div className="rounded-xl border border-brand-teal-light bg-white p-5">
          <p className="font-display text-brand-teal">Cobertura</p>
          <p className="mt-1 text-sm text-foreground/70">{BUSINESS_ADDRESS}</p>
        </div>
        <div className="rounded-xl border border-brand-teal-light bg-white p-5">
          <p className="font-display text-brand-teal">Tiempo de entrega</p>
          <p className="mt-1 text-sm text-foreground/70">Pide por WhatsApp y recibe tu pedido en 1 hora.</p>
        </div>
        <div className="rounded-xl border border-brand-teal-light bg-white p-5">
          <p className="font-display text-brand-teal">Pedidos</p>
          <p className="mt-1 text-sm text-foreground/70">Elige, personaliza y recibe en minutos: entrega inmediata.</p>
        </div>
      </div>

      <ComoLlegarVideo />
    </div>
  );
}
