"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ENTREGAS_RECIENTES, archivoEntrega, entregaPublicada, fechaCorta, type Entrega } from "@/data/entregas";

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
        src={`/videos/entregas/${archivoEntrega(e.id)}.mp4`}
        poster={`/entregas/${archivoEntrega(e.id)}.jpg`}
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
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg text-brand-coral shadow-lg">
            ▶
          </span>
        </button>
      )}
    </>
  );
}

/** Entregas reales en una fila deslizable: poco texto, solo la fecha. */
export default function DeliveriesSection() {
  return (
    <section id="nuestras-entregas" className="py-6">
      <h2 className="mx-auto max-w-6xl px-4 font-display text-xl text-brand-teal sm:text-2xl">Entregas reales</h2>
      <ul className="mx-auto mt-3 flex max-w-6xl snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {ENTREGAS_RECIENTES.filter((e) => entregaPublicada(e)).map((e) => (
          <li
            key={e.id}
            className="relative w-36 shrink-0 snap-start overflow-hidden rounded-2xl bg-brand-teal-dark shadow ring-1 ring-black/5 sm:w-44"
          >
            <div className="relative aspect-[9/16]">
              {e.kind === "video" ? (
                <DeliveryVideo e={e} />
              ) : (
                <Image
                  src={`/entregas/${archivoEntrega(e.id)}.jpg`}
                  alt={`Entrega real: ${e.title}`}
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-8 text-white">
                {e.date && (
                  <p className="inline-block rounded-full bg-brand-coral px-2 py-0.5 text-[10px] font-bold">
                    {fechaCorta(e.date)}
                  </p>
                )}
                {(e.aiVoice || e.aiLabel) && (
                  <p className="mt-1 text-[9px] text-white/75">{e.aiLabel ?? "Voz generada con IA"}</p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
