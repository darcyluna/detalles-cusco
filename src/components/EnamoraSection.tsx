import Link from "next/link";
import type { Product } from "@/lib/catalog";
import ProductCard from "./ProductCard";
import { LINES, ENAMORA_CATEGORY } from "@/data/lines";
import { buildWhatsAppLink } from "@/lib/whatsapp";

/**
 * Portada: línea ENAMORA (desde S/ 29,90) + producto de entrada, para que
 * quien viene de un video con "Ramos desde S/ 29,90" lo encuentre en la web.
 */
export default function EnamoraSection({
  enamora,
  entry,
}: {
  enamora: Product[];
  entry?: Product;
}) {
  if (enamora.length === 0 && !entry) return null;

  return (
    <section id="enamora" className="bg-white py-14">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral-dark">
            Comenta ENAMORA y te enviamos el catálogo
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl text-brand-teal">
            Ramos desde S/ 29,90
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-foreground/70">
            Detalles accesibles armados a mano en nuestra tienda, con foto real y entrega en 1 hora en Cusco.
          </p>
        </div>

        <ul className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-3">
          {LINES.map((l) => (
            <li key={l.name} className="rounded-2xl border border-brand-teal/10 bg-brand-cream px-4 py-3 text-center">
              <p className="font-display text-sm font-bold tracking-wide text-brand-teal">{l.name}</p>
              <p className="font-display text-lg font-bold text-brand-coral">desde {l.from}</p>
              <p className="text-xs text-foreground/60">{l.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enamora.map((p) => (
            <div key={p.id} className="relative">
              <span className="absolute right-3 top-3 z-10 rounded-full bg-brand-teal px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
                ENAMORA
              </span>
              <ProductCard product={p} />
            </div>
          ))}
          {entry && (
            <div className="relative">
              <span className="absolute right-3 top-3 z-10 rounded-full bg-brand-coral px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
                Para empezar
              </span>
              <ProductCard product={entry} />
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm">
          {enamora.length > 0 && (
            <Link
              href={`/${ENAMORA_CATEGORY.slug}`}
              className="rounded-full border-2 border-brand-teal px-6 py-2.5 font-semibold text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
            >
              Ver la línea ENAMORA
            </Link>
          )}
          <a
            href={buildWhatsAppLink("Hola, vi la línea ENAMORA en la web. ¿Qué modelos tienen disponibles hoy?")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-brand-coral px-6 py-2.5 font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors"
          >
            Ver modelos de hoy por WhatsApp
          </a>
        </div>
        <p className="mt-3 text-center text-xs text-foreground/50">
          Precios desde, según el modelo disponible del día. Delivery aparte según tu zona.
        </p>
      </div>
    </section>
  );
}
