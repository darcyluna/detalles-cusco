import Link from "next/link";
import { schoolsCampaignActive, SCHOOLS_PATH } from "@/data/schools";
import { IconGraduationCap } from "./icons";

/** Banner de portada "Colegios y promociones" (visible del 18 al 31 dic). */
export default function SchoolsBanner() {
  if (!schoolsCampaignActive()) return null;

  return (
    <section className="bg-brand-teal-light/60 py-8">
      <div className="mx-auto max-w-5xl px-4">
        <Link
          href={SCHOOLS_PATH}
          className="group flex flex-col items-center gap-4 rounded-[2rem] bg-gradient-to-r from-brand-teal to-brand-teal-dark p-6 text-center text-white shadow-xl sm:flex-row sm:p-8 sm:text-left"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/15">
            <IconGraduationCap className="h-7 w-7" />
          </span>
          <span className="flex-1">
            <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
              Colegios y promociones
            </span>
            <span className="mt-1 block font-display text-2xl">
              «Gracias, profe» a S/ 29,90 y ramos para la Promoción 2026
            </span>
            <span className="mt-1 block text-sm text-white/80">
              Pedidos para todo el salón, con tarjeta escrita a mano y entrega coordinada en el colegio.
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-brand-coral px-6 py-3 font-semibold shadow-lg transition-transform group-hover:scale-[1.03]">
            Ver promociones
          </span>
        </Link>
      </div>
    </section>
  );
}
