import { INSTAGRAM_URL } from "@/lib/site";

// Sorteo de Instagram y Facebook (ver src/data/novedades.ts).
// Horas en Perú (UTC-5). La franja desaparece sola al cerrar el sorteo.
const SORTEO_POST = new Date("2026-12-18T19:30:00-05:00");
const SORTEO_CIERRE = new Date("2026-12-22T18:00:00-05:00");

export default function PromoBanner() {
  const now = new Date();
  if (now >= SORTEO_CIERRE) return null;

  const text =
    now < SORTEO_POST
      ? "Este viernes 18 sorteamos un ramo de girasoles. Síguenos en Instagram para participar."
      : "Sorteo de un ramo de girasoles: participa en Instagram hasta el martes 22, 6 p. m.";

  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-brand-coral px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-coral-dark"
    >
      {text} <span className="underline">Ir a Instagram</span>
    </a>
  );
}
