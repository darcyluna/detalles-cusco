"use client";

import { useEffect, useRef } from "react";

// Clips cortos y sin sonido de entregas reales ya publicadas (personas que
// autorizaron su imagen). Hechos desde public/videos/entregas/ en 540x960.
const CLIPS = ["caja-peluche-26dic", "ramo-gerbera-26dic", "ramo-ferrero-24dic", "dos-ramos-24dic", "graduacion", "rosas-puesto-18dic", "sorpresa", "globo-cumpleanos-18dic", "dos-ramos"];

/** Collage de entregas reales que se reproducen solas en la portada. */
export default function HeroDeliveriesCollage() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Solo reproduce los videos visibles (en celular se ven 3, en computadora 5; los primeros son los más nuevos).
    ref.current?.querySelectorAll("video").forEach((v) => {
      if (v.offsetParent !== null) {
        v.preload = "auto";
        void v.play().catch(() => {});
      }
    });
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-3 gap-1 bg-white md:grid-cols-5">
      {CLIPS.map((id, i) => (
        <div key={id} className={`relative aspect-[9/16] overflow-hidden ${i >= 5 ? "hidden" : i >= 3 ? "hidden md:block" : ""}`}>
          <video
            src={`/videos/portada/${id}.mp4`}
            poster={`/portada/${id}.jpg`}
            muted
            loop
            playsInline
            autoPlay={i < 3}
            preload={i < 3 ? "auto" : "none"}
            aria-label="Video de una entrega real en Cusco"
            className="h-full w-full object-cover"
          />
        </div>
      ))}
    </div>
  );
}
