"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import VideoEntregaModal from "./VideoEntregaModal";

export type VideoItem = {
  id: string;
  src: string;
  poster: string;
  title: string;
  fecha?: string;
  aiLabel?: string;
};

/** Todos los videos de entregas y de viaje de nuestros productos; al tocar uno se abre con sonido. */
export default function EntregasTodas({ items }: { items: VideoItem[] }) {
  const [abierto, setAbierto] = useState<VideoItem | null>(null);
  const cerrar = useCallback(() => setAbierto(null), []);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((v) => (
          <li key={v.id}>
            <button
              type="button"
              onClick={() => setAbierto(v)}
              aria-label={`Ver video con sonido: ${v.title}`}
              className="group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[16px] bg-brand-teal-dark text-left"
            >
              <Image src={v.poster} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition group-hover:brightness-90" />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-lg text-brand-coral shadow-lg">▶</span>
              </span>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2.5 pt-10 text-white">
                {v.fecha && (
                  <span className="inline-block rounded-full bg-brand-coral px-2 py-0.5 text-[10px] font-bold">{v.fecha}</span>
                )}
                {v.aiLabel && <span className="mt-0.5 block text-[9px] text-white/75">{v.aiLabel}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {abierto && <VideoEntregaModal src={abierto.src} poster={abierto.poster} titulo={abierto.title} onClose={cerrar} />}
    </>
  );
}
