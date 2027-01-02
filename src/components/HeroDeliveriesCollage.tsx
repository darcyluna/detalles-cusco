"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { archivoEntrega, idPublicado } from "@/data/entregas";
import VideoEntregaModal from "./VideoEntregaModal";

// Clips cortos y sin sonido de entregas reales ya publicadas (personas que
// autorizaron su imagen). Hechos desde public/videos/entregas/ en 540x960.
// Orden por CALIDAD de imagen (darcy, 27 dic): primero los más nítidos y con mejor luz;
// los opacos van al final (siguen en la sección de entregas). Al sumar una entrega nueva,
// ubicarla según su calidad, no solo por fecha.
// "corona-cinturon-v5" es video de marca (darcy lo aprobó el 27 dic), no una entrega.
const MARCA: Record<string, string> = { "corona-cinturon-v5": "Video del ramo Corona de Princesa" };
/** Video completo (con voz) que se abre al tocar un clip. */
function videoCompleto(id: string) {
  return MARCA[id] ? `/videos/marca/${id}.mp4` : `/videos/entregas/${archivoEntrega(id)}.mp4`;
}
const CLIPS = ["semana-gris-02ene", "graduacion", "corona-cinturon-v5", "pareja-stitch-andina-29dic", "graduacion-29dic-titulo-y-stitch", "graduacion-29dic-un-titulo-no-se-logra-solo", "graduacion-29dic-tus-madrugadas", "graduacion-29dic-levanta-ese-birrete", "graduacion-29dic-gracias-por-confiar", "graduacion-29dic-mision-cumplida", "graduacion-29dic-sacrificio-de-tus-padres", "pinguino-28dic", "san-sebastian-28dic", "globo-cumpleanos-18dic", "ramo-ferrero-24dic", "rosas-puesto-18dic", "caja-peluche-26dic", "ramo-rosas-27dic", "dos-ramos-24dic", "sorpresa", "ramo-gerbera-26dic", "dos-ramos"];

/** Collage de entregas reales que se reproducen solas en la portada. */
export default function HeroDeliveriesCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const [abierto, setAbierto] = useState<string | null>(null);
  const cerrar = useCallback(() => setAbierto(null), []);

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
    <>
      <div ref={ref} className="grid grid-cols-3 gap-1 bg-white md:grid-cols-5">
        {CLIPS.filter((id) => idPublicado(id)).map((id, i) => (
          <button
            key={id}
            type="button"
            onClick={() => setAbierto(id)}
            aria-label={`Ver con sonido: ${MARCA[id] ?? "video de una entrega real en Cusco"}`}
            className={`group relative block aspect-[9/16] cursor-pointer overflow-hidden ${i >= 5 ? "hidden" : i >= 3 ? "hidden md:block" : ""}`}
          >
            <video
              data-clip-portada
              src={`/videos/portada/${archivoEntrega(id)}.mp4`}
              poster={`/portada/${archivoEntrega(id)}.jpg`}
              muted
              loop
              playsInline
              autoPlay={i < 3}
              preload={i < 3 ? "auto" : "none"}
              aria-hidden
              className="pointer-events-none h-full w-full object-cover transition group-hover:brightness-90"
            />
            <span className="pointer-events-none absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sm text-brand-coral shadow">
              ▶
            </span>
          </button>
        ))}
      </div>
      {abierto && (
        <VideoEntregaModal
          src={videoCompleto(abierto)}
          poster={`/portada/${archivoEntrega(abierto)}.jpg`}
          titulo={MARCA[abierto] ?? "Video de una entrega real en Cusco"}
          onClose={cerrar}
        />
      )}
    </>
  );
}
