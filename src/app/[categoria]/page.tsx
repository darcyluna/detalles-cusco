import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { getCategoryBySlug, getProductsByCategory } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";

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

const CATEGORY_VIDEOS: Record<string, { src: string; caption: string }> = {
  graduaciones: {
    src: "/videos/graduaciones-promo.mp4",
    caption: "Así entregamos cada detalle de graduación en Cusco 🎓",
  },
};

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

  const cover = products[0];
  const video = CATEGORY_VIDEOS[categoria];

  return (
    <div>
      <div className="relative h-64 w-full overflow-hidden sm:h-80">
        {cover.image ? (
          <Image
            src={cover.image}
            alt={category.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-brand-teal to-brand-teal-dark" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">Catálogo</p>
          <h1 className="mt-3 font-display text-4xl drop-shadow-sm sm:text-6xl">{category.name}</h1>
          <p className="mt-3 max-w-md text-white/90">{category.tagline}</p>
        </div>
      </div>

      {video && (
        <section className="bg-brand-teal-light">
          <div className="mx-auto grid max-w-5xl items-center gap-6 px-4 py-10 sm:grid-cols-[auto_1fr] sm:py-12">
            <video
              src={video.src}
              autoPlay
              muted
              loop
              playsInline
              controls
              className="mx-auto h-[420px] w-auto max-w-full rounded-xl shadow-lg"
            />
            <div className="text-center sm:text-left">
              <p className="font-display text-2xl text-brand-teal">{video.caption}</p>
              <p className="mt-2 text-foreground/70">
                Cada pedido de {category.name.toLowerCase()} se entrega con el mismo cuidado
                que ves aquí, directo a la puerta en Cusco.
              </p>
              <a
                href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex rounded-md bg-brand-coral px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors"
              >
                Pedir por WhatsApp
              </a>
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <div
              key={p.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}
            >
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
