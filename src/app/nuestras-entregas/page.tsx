import type { Metadata } from "next";
import Link from "next/link";
import EntregasTodas, { type VideoItem } from "@/components/EntregasTodas";
import { ENTREGAS_RECIENTES, archivoEntrega, fechaCorta, type Entrega } from "@/data/entregas";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Entregas reales en Cusco: videos",
  description: "Videos de entregas reales de Detalles Cusco y del viaje de nuestros ramos hasta quien los recibe.",
  alternates: { canonical: "/nuestras-entregas" },
};

/** Videos de marca que muestran el viaje de un producto (no son entregas a un cliente). */
const VIAJES: VideoItem[] = [
  {
    id: "corona-cinturon-v5",
    src: "/videos/marca/corona-cinturon-v5.mp4",
    poster: "/portada/corona-cinturon-v5.jpg",
    title: "Corona de Princesa viaja con cinturón",
    aiLabel: "Voz de Zoe, generada con IA",
  },
];

/** Una entrega con hora de salida (`desde`) solo se muestra desde esa hora. */
function publicada(e: Entrega) {
  const desde = (e as Entrega & { desde?: string }).desde;
  return !desde || Date.parse(desde) <= Date.now();
}

export default function NuestrasEntregasPage() {
  const entregas: VideoItem[] = ENTREGAS_RECIENTES.filter((e) => e.kind === "video" && publicada(e)).map((e) => {
    const archivo = archivoEntrega(e.id);
    return {
      id: e.id,
      src: `/videos/entregas/${archivo}.mp4`,
      poster: `/entregas/${archivo}.jpg`,
      title: e.title,
      fecha: fechaCorta(e.date),
      aiLabel: e.aiLabel ?? (e.aiVoice ? "Voz generada con IA" : undefined),
    };
  });

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <Link href="/" className="text-sm font-semibold text-brand-coral">
        ← Volver
      </Link>
      <h1 className="mt-2 font-display text-2xl font-bold text-brand-teal sm:text-3xl">Entregas reales en Cusco</h1>
      <p className="mt-1 text-sm text-foreground/70">Toca un video para verlo con sonido.</p>
      <div className="mt-4">
        <EntregasTodas items={[entregas[0], ...VIAJES, ...entregas.slice(1)].filter(Boolean)} />
      </div>
    </main>
  );
}
