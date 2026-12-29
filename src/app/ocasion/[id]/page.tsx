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

/** Misma lista y orden que usa SofIA para este caso (tabla compartida con el WhatsApp). */
export default async function OcasionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = getOcasion(id);
  if (!o) notFound();
  const products = (await Promise.all(o.tandas.flat().map((s) => getProductBySlug(s)))).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  ).sort((a, b) => a.price - b.price); // darcy, 27 dic: de menor a mayor precio
  if (!products.length) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <h1 className="font-display text-2xl font-bold text-brand-teal sm:text-3xl">{o.titulo}</h1>
      <p className="mt-1 text-sm text-[#1c2b28]/65">Entrega en 1 hora en Cusco · Yape o Plin</p>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={{ ...p, badge: p.slug === o.recomendado ? "Recomendado" : p.badge }} />
        ))}
      </div>
    </div>
  );
}
