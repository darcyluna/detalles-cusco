import Link from "next/link";
import type { Idea } from "@/lib/ideas";

/** Arriba del panel: qué idea toca hoy y cuál es su próximo paso. */
export default function IdeasDeHoy({ ideas, hoy, avisos }: { ideas: Idea[]; hoy: string; avisos: number }) {
  const abiertas = ideas.filter((i) => i.estado !== "hecha" && i.estado !== "descartada");
  const atrasadas = abiertas.filter((i) => i.fin < hoy);
  const ahora = abiertas
    .filter((i) => i.fin >= hoy && (i.inicio <= hoy || i.estado === "en_marcha"))
    .sort((a, b) => Number(b.estado === "en_marcha") - Number(a.estado === "en_marcha"));
  if (!ideas.length && !avisos) return null;
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm" aria-label="Hoy toca">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-brand-teal">Hoy toca</h2>
        <Link href="/admin/ideas" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-teal underline">
          Ver todas las ideas
        </Link>
      </div>
      <ul className="grid gap-2 text-sm md:grid-cols-3">
        {avisos > 0 && (
          <li className="rounded-xl bg-brand-coral-light p-3">
            <a href="#recordatorios" className="font-semibold text-brand-coral-dark">
              {avisos === 1 ? "1 aviso de cumpleaños por mandar" : `${avisos} avisos de cumpleaños por mandar`}
            </a>
          </li>
        )}
        {[...atrasadas, ...ahora].slice(0, 3).map((i) => (
          <li key={i.codigo} className="rounded-xl bg-brand-neutral p-3">
            <p className="font-semibold">{i.titulo}</p>
            <p className="mt-1">{i.pasos.find((_, n) => !i.hechos.includes(n)) ?? "Anota el resultado y ciérrala."}</p>
            {i.fin < hoy && <p className="mt-1 font-medium text-brand-coral-dark">Pasó su fecha</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
