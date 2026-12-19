"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ENTREGAS_RECIENTES, fechaCorta, type Entrega } from "@/data/entregas";
import { buildWhatsAppLink } from "@/lib/whatsapp";

function DeliveryVideo({ e }: { e: Entrega }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      document.querySelectorAll<HTMLVideoElement>("video[data-entrega]").forEach((o) => {
        if (o !== v) o.pause();
      });
      v.muted = false;
      void v.play();
    } else {
      v.pause();
    }
  };

  return (
    <>
      <video
        ref={ref}
        data-entrega
        src={`/videos/entregas/${e.id}.mp4`}
        poster={`/entregas/${e.id}.jpg`}
        preload="none"
        playsInline
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={toggle}
        aria-label={`Video de una entrega real: ${e.title}`}
        className="h-full w-full cursor-pointer object-cover"
      />
      {!playing && (
        <button
          type="button"
          onClick={toggle}
          aria-label={`Reproducir: ${e.title}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-2xl text-brand-coral shadow-lg">
            ▶
          </span>
        </button>
      )}
    </>
  );
}

/** Collage de entregas reales: "Nuestras entregas. Del corazón a sus manos". */
export default function DeliveriesSection() {
  return (
    <section id="nuestras-entregas" className="bg-white py-14">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">Entregas reales en Cusco</p>
          <h2 className="mt-2 font-display text-3xl text-brand-teal sm:text-4xl">
            Nuestras entregas: del corazón para ti
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-foreground/70 sm:text-base">
            Sonrisas reales que ya entregamos en Cusco.
          </p>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {ENTREGAS_RECIENTES.map((e) => (
            <li
              key={e.id}
              className={`relative overflow-hidden rounded-2xl bg-brand-teal-dark shadow-lg ring-1 ring-black/5 ${
                ""
              }`}
            >
              <div className="relative aspect-[9/16]">
                {e.kind === "video" ? (
                  <DeliveryVideo e={e} />
                ) : (
                  <Image
                    src={`/entregas/${e.id}.jpg`}
                    alt={`Entrega real: ${e.title}`}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-10 text-white">
                  {e.date && (
                    <p className="mb-1 inline-block rounded-full bg-brand-coral px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                      Entregado el {fechaCorta(e.date)}
                    </p>
                  )}
                  <p className="text-sm font-semibold">{e.title}</p>
                  <p className="text-xs text-white/80">{e.caption}</p>
                  {(e.aiVoice || e.aiLabel) && (
                    <p className="mt-1 text-[10px] text-white/70">{e.aiLabel ?? "Voz generada con IA"}</p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 text-center">
          <a
            href={buildWhatsAppLink("Hola, vi sus entregas reales en la web. Quiero pedir un detalle.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full bg-brand-coral px-7 py-3.5 font-semibold text-white shadow-lg hover:bg-brand-coral-dark"
          >
            Quiero que llegue así
          </a>
        </div>
      </div>
    </section>
  );
}
