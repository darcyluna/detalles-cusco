/* eslint-disable @next/next/no-img-element -- 6 KB, ya viene al tamaño justo */
/**
 * Avatar de SofIA, el chat de la web (darcy, 26 dic).
 * Es un personaje ilustrado y original, no la foto ni el retrato de una persona real,
 * para que nadie crea que hay alguien en particular detrás del chat.
 */
export default function SofiaAvatar({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <img
      src="/avatares/sofia.webp"
      alt=""
      width={192}
      height={192}
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
    />
  );
}
