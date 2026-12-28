import Link from "next/link";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import HeroDeliveryVideo from "@/components/HeroDeliveryVideo";
import { HERO_ENTREGA, archivoEntrega } from "@/data/entregas";
import { IconChat } from "@/components/icons";



/**
 * Portada a pantalla completa con el video de una entrega real (con voz en
 * off generada con IA, indicada en el video), pedido de darcy del 17 dic. En celular el video ocupa toda la pantalla;
 * en computadora va en un marco vertical sobre el mismo video desenfocado.
 */
export default function CinematicHero() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-teal-dark text-white">
      {/* Fondo desenfocado (solo computadora) */}
      <video
        className="absolute inset-0 -z-20 hidden h-full w-full scale-110 object-cover blur-2xl lg:block"
        src={`/videos/entregas/${archivoEntrega(HERO_ENTREGA.id)}.mp4`}
        poster={`/entregas/${archivoEntrega(HERO_ENTREGA.id)}.jpg`}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-brand-teal-dark via-brand-teal-dark/80 to-brand-teal-dark/30 lg:block" />

      <div className="mx-auto grid max-w-6xl items-center gap-6 lg:gap-10 px-4 lg:min-h-[86vh] lg:grid-cols-[1.25fr_0.75fr] lg:py-12">
        {/* Video principal: pantalla completa en celular, marco vertical en computadora */}
        <div className="relative -mx-4 h-[64svh] overflow-hidden lg:mx-auto lg:order-2 lg:aspect-[9/16] lg:h-[66vh] lg:max-h-[700px] lg:overflow-hidden lg:rounded-[2rem] lg:shadow-2xl lg:ring-1 lg:ring-white/30">
          <HeroDeliveryVideo
            src={`/videos/entregas/${archivoEntrega(HERO_ENTREGA.id)}.mp4`}
            poster={`/entregas/${archivoEntrega(HERO_ENTREGA.id)}.jpg`}
            label={`Video de una entrega real: ${HERO_ENTREGA.title}`}
          />
          {/* Oscurecido para leer el texto en celular */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-brand-teal-dark to-transparent lg:hidden" />
          <a
            href="#nuestras-entregas"
            className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-brand-teal shadow-lg backdrop-blur hover:bg-white lg:inline-flex"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-brand-coral" />
            Entrega real · {HERO_ENTREGA.title}
          </a>
        </div>

        <div className="relative pb-10 lg:order-1 lg:self-center lg:p-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white ring-1 ring-white/30 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" /> Entregas reales en Cusco
          </span>
          <h1 className="mt-3 font-display text-[1.9rem] leading-[1.05] drop-shadow-lg sm:text-5xl lg:text-6xl">
            Llegamos a la hora
            <span className="block text-brand-coral">y al lugar exactos</span>
            en Cusco
          </h1>
          <p className="mt-4 max-w-md text-base font-semibold text-white/90 drop-shadow sm:text-lg">
            Del corazón a sus manos. Pide hoy, llega en 1 hora.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="animate-pulse-glow inline-flex items-center gap-2 rounded-full bg-brand-coral px-7 py-3.5 font-semibold text-white shadow-lg transition-all hover:scale-[1.03] hover:bg-brand-coral-dark"
            >
              <IconChat className="h-4.5 w-4.5" /> Pedir por WhatsApp
            </a>
            <Link
              href="#ramos-reales"
              className="rounded-full border-2 border-white/80 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur-sm transition-all hover:scale-[1.03] hover:bg-white hover:text-brand-teal"
            >
              Ver ramos reales
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
