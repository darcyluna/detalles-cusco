"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Video principal de la portada: una entrega real con voz en off.
 * Pedido de darcy (17 dic): que la web empiece hablando. Intentamos
 * reproducir con sonido desde el inicio; si el navegador lo bloquea
 * (política de autoplay), arranca en silencio y la voz se activa sola en
 * el primer toque, clic o tecla del visitante, reiniciando el video.
 */
export default function HeroDeliveryVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let done = false;
    const events = ["pointerdown", "touchend", "keydown", "click"] as const;

    const unmuteFromStart = () => {
      if (done) return;
      done = true;
      events.forEach((ev) => window.removeEventListener(ev, unmuteFromStart, true));
      v.muted = false;
      v.currentTime = 0;
      v.play().then(
        () => setMuted(false),
        () => {
          v.muted = true;
          setMuted(true);
          void v.play();
        },
      );
    };

    v.muted = false;
    v.play().then(
      () => {
        done = true;
        setMuted(false);
      },
      () => {
        v.muted = true;
        setMuted(true);
        void v.play().catch(() => {});
        events.forEach((ev) => window.addEventListener(ev, unmuteFromStart, { capture: true, passive: true }));
      },
    );

    return () => events.forEach((ev) => window.removeEventListener(ev, unmuteFromStart, true));
  }, []);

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
        muted
        loop
        playsInline
        preload="auto"
        aria-label={label}
      />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleSound();
        }}
        className={`absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white backdrop-blur ${
          muted ? "animate-pulse bg-brand-coral/90" : "bg-black/55 hover:bg-black/70"
        }`}
        aria-label={muted ? "Activar sonido del video" : "Silenciar video"}
      >
        {muted ? "🔊 Toca para escuchar" : "🔇 Silenciar"}
      </button>
    </>
  );
}
