import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SCHOOL_PROMOS } from "@/data/schools";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Colegios y promociones en Cusco: Gracias, profe y Promoción 2026",
  description:
    "Detalles para colegios de Cusco: «Gracias, profe» a S/ 29,90, ramos para la Promoción 2026, pack de corsage y boutonniere y regalos de Navidad para el personal. Pide por WhatsApp.",
  alternates: { canonical: "/colegios-y-promociones" },
};

const RULES = [
  "Pedidos para todo el salón o la promoción con 48 horas de anticipación.",
  "Entrega a la hora que coordinemos en el colegio (estos pedidos no van con la entrega en 1 hora).",
  "Solo Cusco ciudad: Cusco, Santiago, Wánchaq, San Sebastián, San Jerónimo, Saylla y Poroy.",
  "Fotos reales de nuestros arreglos. Te enviamos la foto del pedido antes de salir.",
];

export default function SchoolsPage() {
  return (
    <>
      <section className="bg-gradient-to-br from-brand-teal-light via-brand-cream to-brand-coral-light">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-coral-dark">
            Colegios, institutos y universidades de Cusco
          </p>
          <h1 className="mt-3 font-display text-4xl text-brand-teal sm:text-5xl">Colegios y promociones</h1>
          <p className="mx-auto mt-4 max-w-2xl text-foreground/70">
            Cierra el año agradeciendo a los profes y celebrando a la Promoción 2026. Armamos cada
            detalle a mano en nuestra tienda de Av. Micaela Bastidas y lo llevamos al colegio.
          </p>
          <a
            href={buildWhatsAppLink("Hola, vi la página de Colegios y promociones en la web. Quiero cotizar.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex rounded-full bg-brand-coral px-7 py-3.5 font-semibold text-white shadow-lg hover:bg-brand-coral-dark"
          >
            Cotizar por WhatsApp
          </a>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4">
          {SCHOOL_PROMOS.map((p) => (
            <article key={p.title} className="flex flex-col overflow-hidden rounded-2xl border border-brand-teal/10 bg-brand-cream shadow-sm">
              {p.image ? (
                <div className="relative aspect-[4/5] bg-brand-neutral">
                  <Image src={p.image} alt={p.title} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] text-white">
                    Foto real de referencia
                  </span>
                </div>
              ) : (
                <div className="flex aspect-[4/5] items-center justify-center bg-gradient-to-br from-brand-teal to-brand-teal-dark px-6 text-center font-display text-2xl text-white">
                  {p.title}
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl text-brand-teal">{p.title}</h2>
                <p className="mt-2 text-sm text-foreground/70">{p.includes}</p>
                <p className="mt-3 font-display text-lg font-bold text-brand-coral">{p.price}</p>
                <p className="mt-1 text-xs text-foreground/55">{p.forWho} · {p.until}</p>
                <a
                  href={buildWhatsAppLink(p.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto pt-4"
                >
                  <span className="flex w-full items-center justify-center rounded-md bg-[#25D366]/10 px-3 py-2 text-sm font-semibold text-[#128C4A] hover:bg-[#25D366]/20">
                    Pedir por WhatsApp
                  </span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-brand-teal-light/60 py-12">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="font-display text-2xl text-brand-teal">Cómo funcionan los pedidos de colegio</h2>
          <ul className="mt-4 space-y-2 text-foreground/75">
            {RULES.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="text-brand-coral">—</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-foreground/70">
            ¿Quieres un convenio para tu colegio o institución (cumpleaños del personal, Día del
            Maestro, Día de la Madre)?{" "}
            <a
              href={buildWhatsAppLink("Hola, vi la página de Colegios en la web. Quiero información sobre un convenio para mi institución.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-coral hover:underline"
            >
              Escríbenos por WhatsApp
            </a>
            . También tenemos <Link href="/graduaciones" className="font-semibold text-brand-teal hover:underline">detalles de graduación</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
