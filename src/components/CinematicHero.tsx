import Link from "next/link";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { IconChat, IconFlower, IconShieldCheck, IconStarBadge } from "@/components/icons";

const BADGES = [
  { Icon: IconShieldCheck, label: "Pago seguro Yape/Plin" },
  { Icon: IconStarBadge, label: "Tarjeta dedicatoria incluida" },
  { Icon: IconFlower, label: "Envío anónimo si lo prefieres" },
];

type Props = {
  productName: string;
  productHref: string;
};

/**
 * Portada a pantalla completa con un video cinematográfico real (sin IA)
 * de un ramo de la tienda. En celular el video ocupa toda la pantalla;
 * en computadora va en un marco vertical sobre el mismo video desenfocado.
 */
export default function CinematicHero({ productName, productHref }: Props) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-teal-dark text-white">
      {/* Fondo desenfocado (solo computadora) */}
      <video
        className="absolute inset-0 -z-20 hidden h-full w-full scale-110 object-cover lg:block"
        src="/videos/hero/hero-bg.mp4"
        poster="/hero/hero-bg.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-brand-teal-dark via-brand-teal-dark/80 to-brand-teal-dark/30 lg:block" />

      <div className="mx-auto grid min-h-[84svh] max-w-6xl items-center gap-10 px-4 lg:min-h-[86vh] lg:grid-cols-[1.25fr_0.75fr] lg:py-12">
        {/* Video principal: pantalla completa en celular, marco vertical en computadora */}
        <div className="absolute inset-0 -z-10 lg:relative lg:inset-auto lg:z-0 lg:order-2 lg:mx-auto lg:aspect-[9/16] lg:h-[66vh] lg:max-h-[700px] lg:overflow-hidden lg:rounded-[2rem] lg:shadow-2xl lg:ring-1 lg:ring-white/30">
          <video
            className="h-full w-full object-cover"
            src="/videos/hero/hero-v.mp4"
            poster="/hero/hero-v.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label={`Video real del ${productName}`}
          />
          {/* Oscurecido para leer el texto en celular */}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-teal-dark from-25% via-brand-teal-dark/70 via-50% to-transparent to-80% lg:hidden" />
          <Link
            href={productHref}
            className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-brand-teal shadow-lg backdrop-blur hover:bg-white lg:inline-flex"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-brand-coral" />
            Video real · {productName}
          </Link>
        </div>

        <div className="relative self-end pb-8 pt-64 lg:order-1 lg:self-center lg:p-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white ring-1 ring-white/30 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" /> Ramos reales · hechos en Cusco
          </span>
          <h1 className="mt-4 font-display text-[2.15rem] leading-[1.05] drop-shadow-lg sm:text-5xl lg:text-6xl">
            Flores y regalos que
            <span className="block text-brand-coral">sí llegan a tiempo</span>
            en Cusco
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85 drop-shadow sm:text-base">
            Lo que ves es lo que llega: armamos cada ramo a mano y nuestro propio
            equipo lo entrega en 1 hora. Elige y coordina todo por WhatsApp.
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
          <Link
            href={productHref}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white/90 underline-offset-4 hover:underline lg:hidden"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-brand-coral" />
            En el video: {productName} →
          </Link>
          <div className="mt-7 hidden flex-wrap gap-2 sm:flex">
            {BADGES.map(({ Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm"
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
