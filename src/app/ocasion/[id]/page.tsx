import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { getOcasion } from "@/data/ocasiones";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const o = getOcasion(id);
  if (!o) return {};
  const title = `${o.titulo}: flores y regalos en Cusco`;
  return { title, description: `${o.titulo} con entrega en 1 hora en Cusco. Paga con Yape o Plin.`, alternates: { canonical: `/ocasion/${id}` } };
}

/** darcy, 30 dic: en Cumpleaños, los regalos se separan en varón y mujer. */
const CUMPLE_VARON = ["canasta-monito-azul-cumpleanos", "ramo-cielo-azul", "ramo-eterno-azul-campeon"];

/** Misma lista y orden que usa SofIA para este caso (tabla compartida con el WhatsApp). */
export default async function OcasionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = getOcasion(id);
  if (!o) notFound();
  const products = (await Promise.all([...new Set([...o.tandas.flat(), ...(id === "cumpleanos" ? CUMPLE_VARON : [])])].map((s) => getProductBySlug(s)))).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  ).sort((a, b) => a.price - b.price); // darcy, 27 dic: de menor a mayor precio
  if (!products.length) notFound();
  const grupos =
    id === "cumpleanos"
      ? [
          { titulo: "Para mujer", items: products.filter((p) => !CUMPLE_VARON.includes(p.slug)) },
          { titulo: "Para varón", items: products.filter((p) => CUMPLE_VARON.includes(p.slug)) },
        ]
      : [{ titulo: "", items: products }];
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <h1 className="font-display text-2xl font-bold text-brand-teal sm:text-3xl">{o.titulo}</h1>
      <p className="mt-1 text-sm text-[#1c2b28]/65">Entrega en 1 hora en Cusco · Yape o Plin</p>
      {id === "cumpleanos" && (
        <nav className="mt-3 flex gap-2">
          {[["para-mujer", "Para mujer"], ["para-varon", "Para varón"]].map(([ancla, texto]) => (
            <a key={ancla} href={`#${ancla}`} className="inline-flex min-h-11 items-center rounded-full border border-brand-teal/25 bg-white px-4 text-sm font-semibold text-brand-teal">{texto}</a>
          ))}
        </nav>
      )}
      {grupos.filter((g) => g.items.length).map((g) => (
        <section key={g.titulo} id={g.titulo === "Para mujer" ? "para-mujer" : g.titulo ? "para-varon" : undefined} className="scroll-mt-28">
          {g.titulo && <h2 className="mt-6 font-display text-xl font-bold text-brand-teal">{g.titulo}</h2>}
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
            {g.items.map((p) => (
              <ProductCard key={p.id} product={{ ...p, badge: p.slug === o.recomendado ? "Recomendado" : p.badge }} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
