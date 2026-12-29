"use client";

import { useEffect, useRef } from "react";
import { archivoEntrega, idPublicado } from "@/data/entregas";

// Clips cortos y sin sonido de entregas reales ya publicadas (personas que
// autorizaron su imagen). Hechos desde public/videos/entregas/ en 540x960.
// Orden por CALIDAD de imagen (darcy, 27 dic): primero los más nítidos y con mejor luz;
// los opacos van al final (siguen en la sección de entregas). Al sumar una entrega nueva,
// ubicarla según su calidad, no solo por fecha.
// "corona-cinturon-v5" es video de marca (darcy lo aprobó el 27 dic), no una entrega.
const MARCA: Record<string, string> = { "corona-cinturon-v5": "Video del ramo Corona de Princesa" };
const CLIPS = ["graduacion", "corona-cinturon-v5", "pareja-stitch-andina-29dic", "graduacion-29dic-titulo-y-stitch", "graduacion-29dic-un-titulo-no-se-logra-solo", "graduacion-29dic-tus-madrugadas", "graduacion-29dic-levanta-ese-birrete", "graduacion-29dic-gracias-por-confiar", "graduacion-29dic-mision-cumplida", "graduacion-29dic-sacrificio-de-tus-padres", "pinguino-28dic", "san-sebastian-28dic", "globo-cumpleanos-18dic", "ramo-ferrero-24dic", "rosas-puesto-18dic", "caja-peluche-26dic", "ramo-rosas-27dic", "dos-ramos-24dic", "sorpresa", "ramo-gerbera-26dic", "dos-ramos"];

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
      {CLIPS.filter((id) => idPublicado(id)).map((id, i) => (
        <div key={id} className={`relative aspect-[9/16] overflow-hidden ${i >= 5 ? "hidden" : i >= 3 ? "hidden md:block" : ""}`}>
          <video
            src={`/videos/portada/${archivoEntrega(id)}.mp4`}
            poster={`/portada/${archivoEntrega(id)}.jpg`}
            muted
            loop
            playsInline
            autoPlay={i < 3}
            preload={i < 3 ? "auto" : "none"}
            aria-label={MARCA[id] ?? "Video de una entrega real en Cusco"}
            className="h-full w-full object-cover"
          />
        </div>
      ))}
    </div>
  );
}
