"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Video de entrega en grande, con sonido, como en redes (darcy, 29 dic): se abre al medio,
 * tiene una X en la esquina y al cerrar la persona sigue en el mismo punto de la página.
 */
export default function VideoEntregaModal({
  src,
  poster,
  titulo,
  onClose,
}: {
  src: string;
  poster?: string;
  titulo: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Pausa los demás videos de la página mientras se ve este.
    document.querySelectorAll("video").forEach((v) => {
      if (v !== ref.current) v.pause();
    });
    const v = ref.current;
    if (v) {
      v.muted = false;
      void v.play().catch(() => {
        // Si el navegador no deja sonar, que al menos se reproduzca (la persona sube el volumen).
        v.muted = true;
        void v.play().catch(() => {});
      });
    }
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      html.style.overflow = antes;
      window.removeEventListener("keydown", esc);
      // Los clips sin sonido de la portada siguen reproduciéndose.
      document.querySelectorAll<HTMLVideoElement>("video[data-clip-portada]").forEach((c) => {
        if (c.offsetParent !== null) void c.play().catch(() => {});
      });
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/85 p-3"
      onClick={onClose}
    >
      <div
        className="relative aspect-[9/16] h-auto max-h-[92dvh] w-full max-w-[min(92vw,calc(92dvh*9/16))] overflow-hidden rounded-2xl bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <video
          ref={ref}
          src={src}
          poster={poster}
          playsInline
          controls
          autoPlay
          className="h-full w-full object-contain"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar video"
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-2xl leading-none text-white ring-1 ring-white/40 backdrop-blur"
        >
          ×
        </button>
      </div>
    </div>,
    document.body,
  );
}
