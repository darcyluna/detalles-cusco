import { INSTAGRAM_URL } from "@/lib/site";

// Sorteo de Instagram y Facebook (ver src/data/novedades.ts).
// El sorteo es el martes 22 (decisión de darcy, 15 dic). Hora de Perú (UTC-5).
// La franja desaparece sola cuando se anuncia el ganador.
const SORTEO_FIN = new Date("2026-12-22T20:00:00-05:00");

export default function PromoBanner() {
  const now = new Date();
  if (now >= SORTEO_FIN) return null;

  const text = "El martes 22 sorteamos un ramo de girasoles. Síguenos en Instagram y participa.";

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
