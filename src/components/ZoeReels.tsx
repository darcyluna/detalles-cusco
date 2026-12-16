"use client";

import { useRef, useState } from "react";
import { buildWhatsAppLink } from "@/lib/whatsapp";

// Videos de Zoe aprobados por darcy (Drive: Influencer Zoe / 6-Zoe /
// Videos aprobados). Zoe es una presentadora generada con IA: se indica
// siempre en pantalla. Los ramos que muestra son reales.
const REELS = [
  { id: "navidad-1hora", title: "¿Se te olvidó el regalo?", caption: "Tranquila: llega en 1 hora" },
  { id: "ano-nuevo-girasoles", title: "¿Flores amarillas para el 2027?", caption: "Girasoles para recibir el año" },
  { id: "humor-paneton", title: "¿Solo te regalan panetón?", caption: "Este año regala flores" },
  { id: "asi-somos", title: "Así somos · Parte 1", caption: "Un pedido real, de principio a fin" },
  { id: "rosas-rojas", title: "¿Aún sin regalo?", caption: "Rosas rojas armadas a mano" },
  { id: "ramo-rosado", title: "¿Para mamá o para ti?", caption: "Rosas y margaritas en tonos suaves" },
  { id: "caja-girasoles", title: "¿Sabías esto?", caption: "Caja de girasoles, llega en 1 hora" },
  { id: "ramo-girasoles", title: "¿Quieres sorprender?", caption: "Ramo de girasoles" },
  { id: "turistas-cusco", title: "¿Llegaste a Cusco?", caption: "Flores a tu hotel en 1 hora" },
];

function Reel({ id, title, caption }: (typeof REELS)[number]) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      document.querySelectorAll<HTMLVideoElement>("video[data-zoe-reel]").forEach((o) => {
        if (o !== v) o.pause();
      });
      v.muted = false;
      void v.play();
    } else {
      v.pause();
    }
  };

  return (
    <li className="w-[220px] shrink-0 snap-start sm:w-[240px]">
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-brand-teal-dark shadow-lg ring-1 ring-black/5">
        <video
          ref={ref}
          data-zoe-reel
          src={`/videos/zoe/${id}.mp4`}
          poster={`/zoe/${id}.jpg`}
          preload="none"
          playsInline
          loop
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={toggle}
          aria-label={`Video de Zoe: ${title}`}
          className="h-full w-full cursor-pointer object-cover"
        />
        {!playing && (
          <button
            type="button"
            onClick={toggle}
            aria-label={`Reproducir: ${title}`}
            className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/20"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-brand-coral shadow-xl">
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
        <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          Presentadora generada con IA
        </span>
      </div>
      <p className="mt-2 text-sm text-foreground/70">{caption}</p>
    </li>
  );
}

export default function ZoeReels() {
  return (
    <section id="zoe" className="relative overflow-hidden bg-gradient-to-br from-brand-teal via-brand-teal to-brand-teal-dark py-14 text-white">
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-coral/25 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral-light">Zoe te recomienda</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">Mira nuestros ramos en acción</h2>
            <p className="mt-2 max-w-xl text-white/80">
              Zoe te presenta los ramos que armamos a mano en nuestra tienda. Toca un video y
              escríbenos: te mostramos los modelos disponibles de hoy.
            </p>
          </div>
          <a
            href={buildWhatsAppLink("Hola, vi los videos de Zoe en la web. ¿Qué modelos tienen disponibles hoy?")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand-coral px-6 py-3 font-semibold text-white shadow-lg transition-all hover:scale-[1.03] hover:bg-brand-coral-dark"
          >
            Ver modelos de hoy por WhatsApp
          </a>
        </div>
        <ul className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [&_p]:text-white/75">
          {REELS.map((r) => (
            <Reel key={r.id} {...r} />
          ))}
        </ul>
      </div>
    </section>
  );
}
