import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPublishedProducts } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { PRESUPUESTOS } from "@/lib/presupuestos";
import { PELUCHES_CATEGORY } from "@/data/peluches";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ rango: string }> }): Promise<Metadata> {
  const { rango } = await params;
  const r = PRESUPUESTOS.find((x) => x.id === rango);
  if (!r) return {};
  return { title: `Flores ${r.nombre.toLowerCase()} en Cusco`, alternates: { canonical: `/presupuesto/${rango}` } };
}

export default async function PresupuestoPage({ params }: { params: Promise<{ rango: string }> }) {
  const { rango } = await params;
  const r = PRESUPUESTOS.find((x) => x.id === rango);
  if (!r) notFound();
  const products = (await getAllPublishedProducts())
    .filter((p) => p.categorySlug !== PELUCHES_CATEGORY.slug && !p.priceOnRequest && p.price >= r.min && p.price <= r.max)
    .sort((a, b) => a.price - b.price);
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <h1 className="font-display text-2xl font-bold text-brand-teal sm:text-3xl">{r.nombre}</h1>
      <p className="mt-1 text-sm text-[#1c2b28]/65">Precio sin envío · Envío desde S/ 10 · Yape o Plin</p>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
