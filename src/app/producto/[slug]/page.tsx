import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getProductBySlug, getCategoryBySlug } from "@/lib/catalog";
import { buildWhatsAppLink, productInquiryMessage } from "@/lib/whatsapp";
import AddToCartButton from "@/components/AddToCartButton";
import { SITE_URL } from "@/lib/site";

// Products can change anytime from /admin, so this page is rendered
// fresh on every request instead of pre-built at deploy time.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const title = product.priceOnRequest
    ? `${product.name} — Detalles Cusco`
    : `${product.name} — S/ ${product.price.toFixed(0)}`;
  return {
    title,
    description: product.description,
    alternates: { canonical: `/producto/${slug}` },
    openGraph: {
      title,
      description: product.description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const category = await getCategoryBySlug(product.categorySlug);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.image ? `${SITE_URL}${product.image}` : undefined,
    sku: product.id,
    category: category?.name,
    offers: product.priceOnRequest
      ? undefined
      : {
          "@type": "Offer",
          priceCurrency: "PEN",
          price: product.price,
          availability: product.stock === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          url: `${SITE_URL}/producto/${product.slug}`,
        },
  };
  const whatsappMessage = productInquiryMessage(product);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <nav className="text-sm text-foreground/50 mb-8">
        <Link href="/" className="hover:text-brand-coral">Inicio</Link>
        {" / "}
        {category && (
          <>
            <Link href={`/${category.slug}`} className="hover:text-brand-coral">
              {category.name}
            </Link>
            {" / "}
          </>
        )}
        <span>{product.name}</span>
      </nav>

      <div className="grid gap-10 sm:grid-cols-2 items-start">
        <div className="space-y-4">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-brand-neutral">
          {product.image && (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          )}
        </div>
        {product.video && (
          <video
            src={product.video}
            poster={product.image}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={`Video real del ${product.name}`}
            className="mx-auto aspect-[9/16] w-full max-w-xs rounded-xl bg-black shadow-md"
          />
        )}
        </div>

        <div>
          {product.badge && (
            <span className="inline-block rounded-sm bg-brand-coral px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white mb-4">
              {product.badge}
            </span>
          )}
          <h1 className="font-display text-3xl sm:text-4xl text-brand-teal">{product.name}</h1>
          <p className="mt-4 text-foreground/70 leading-relaxed">{product.description}</p>

          <div className="mt-5 flex items-end gap-3">
            <p className="font-display text-3xl text-brand-coral">
              {product.priceOnRequest ? "Precio por WhatsApp" : `S/ ${product.price.toFixed(2)}`}
            </p>
            {product.compareAtPrice && !product.priceOnRequest && (
              <p className="pb-1 text-lg text-foreground/40 line-through">
                S/ {product.compareAtPrice.toFixed(2)}
              </p>
            )}
          </div>
          {product.stock !== undefined && (
            <p className="mt-2 text-sm font-semibold text-brand-coral-dark">
              {product.stock > 0
                ? `Edición limitada: solo quedan ${product.stock} ramos.`
                : "Agotado: se vendieron todos los ramos de esta edición."}
            </p>
          )}
          <p className="mt-1 text-xs text-foreground/45">
            {product.video
              ? "Foto y video reales de un ramo armado en nuestra tienda."
              : "Imágenes referenciales, pueden existir ligeras variaciones."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {!product.priceOnRequest && product.stock !== 0 && (
              <AddToCartButton
                slug={product.slug}
                className="inline-flex items-center gap-2 rounded-md bg-brand-coral px-7 py-3.5 font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors"
              >
                Agregar al carrito
              </AddToCartButton>
            )}
            <a
              href={buildWhatsAppLink(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-brand-teal px-7 py-3.5 font-semibold text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
            >
              Pedir por WhatsApp
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 divide-y divide-brand-teal-light rounded-xl border border-brand-teal-light bg-white text-sm text-foreground/70 sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
            <div className="flex items-center gap-2 px-4 py-3">
              <span className="text-brand-teal">⟡</span> Entrega en 1 hora en Cusco
            </div>
            <div className="flex items-center gap-2 px-4 py-3">
              <span className="text-brand-teal">⟡</span> Envíos a todo Cusco
            </div>
            <div className="flex items-center gap-2 px-4 py-3">
              <span className="text-brand-teal">⟡</span> Asesoría por WhatsApp
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-lg text-brand-teal">Este detalle incluye</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-foreground/75">
              {product.includes.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-brand-coral">—</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-8 border-t border-brand-teal-light pt-6 text-sm text-foreground/55 leading-relaxed">
            El presente no incluye información de precios y llega de forma anónima.
            La persona sorprendida solo recibe la tarjeta de dedicatoria con el
            mensaje que elijas; si quieres que tu nombre aparezca, agrégalo como
            firma en el mensaje de la tarjeta.
          </p>
        </div>
      </div>
    </div>
  );
}
