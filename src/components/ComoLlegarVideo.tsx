// Video "¿Cómo llegas a nuestra tienda?" con Zoe (darcy lo aprobó el 28 dic).
// También lo manda SofIA cuando preguntan dónde queda la tienda.
export const VIDEO_UBICACION = "/videos/marca/ubicacion-tienda-v5.mp4";

export default function ComoLlegarVideo() {
  return (
    <section id="como-llegar" className="mx-auto mt-12 max-w-sm text-left">
      <p className="font-display text-xl text-brand-teal">Cómo llegar a la tienda</p>
      <p className="mt-1 text-sm text-foreground/70">Av. Micaela Bastidas 404, Wanchaq, Cusco</p>
      <video
        src={VIDEO_UBICACION}
        poster="/portada/ubicacion-tienda-v5.jpg"
        controls
        playsInline
        preload="none"
        className="mt-3 aspect-[9/16] w-full rounded-2xl bg-black object-cover"
      />
      <p className="mt-1 text-[11px] text-foreground/60">Zoe es una influencer creada con IA</p>
    </section>
  );
}
