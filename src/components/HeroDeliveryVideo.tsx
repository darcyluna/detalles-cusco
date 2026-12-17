"use client";

import { useRef, useState } from "react";

/**
 * Video principal de la portada: una entrega real con voz en off.
 * Empieza en silencio (los navegadores no permiten autoplay con sonido) y
 * tiene un botón para activar la voz.
 */
export default function HeroDeliveryVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    if (!next) {
      v.currentTime = 0;
      void v.play();
    }
    setMuted(next);
  };

  return (
    <>
      <video
        ref={ref}
        className="h-full w-full object-cover"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label={label}
      />
      <button
        type="button"
        onClick={toggleSound}
        className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-black/70"
        aria-label={muted ? "Activar sonido del video" : "Silenciar video"}
      >
        {muted ? "🔊 Escuchar" : "🔇 Silenciar"}
      </button>
    </>
  );
}
