import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getProductsByCategory } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const category = await getCategoryBySlug(categoria);
  if (!category) return {};

  const title = `${category.name} en Cusco`;
  const description = `${category.tagline}. ${category.name} con delivery propio el mismo día en Cusco. Pide por WhatsApp.`;

  return {
    title,
    description,
    alternates: { canonical: `/${categoria}` },
    openGraph: { title, description },
  };
}

// Products/categories can change anytime from /admin, so these pages
// are rendered fresh on every request instead of pre-built at deploy
// time — otherwise an edit wouldn't show up until the next deploy.
export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const category = await getCategoryBySlug(categoria);
  const products = await getProductsByCategory(categoria);
  if (!category || products.length === 0) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <h1 className="font-display text-2xl font-bold text-brand-teal sm:text-3xl">{category.name}</h1>
      <p className="mt-1 text-sm text-[#1c2b28]/65">{category.name} con delivery hoy en Cusco · Yape o Plin</p>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
