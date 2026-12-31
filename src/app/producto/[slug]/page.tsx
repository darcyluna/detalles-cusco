import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getProductBySlug, getCategoryBySlug, getProductsByCategory, getAllPublishedProducts } from "@/lib/catalog";
import { buildWhatsAppLink, productInquiryMessage } from "@/lib/whatsapp";
import AddToCartButton from "@/components/AddToCartButton";
import ConfianzaStrip from "@/components/ConfianzaStrip";
import ProductCard from "@/components/ProductCard";
import ShippingEstimator from "@/components/ShippingEstimator";
import { SITE_URL } from "@/lib/site";
import { pelucheCostado } from "@/data/peluches";
import { esPeluche, PELUCHE_ADICIONAL } from "@/lib/precio-peluche";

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
    : `${product.name} — S/ ${Number.isInteger(product.price) ? product.price : product.price.toFixed(2).replace(".", ",")}`;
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

  // "Te puede gustar": primero de su categoría y, si faltan, los de precio más cercano.
  const sameCategory = (await getProductsByCategory(product.categorySlug)).filter((p) => p.slug !== product.slug);
  const others = (await getAllPublishedProducts())
    .filter((p) => p.slug !== product.slug && p.categorySlug !== product.categorySlug && p.price > 0)
    .sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price));
  const related = [...sameCategory, ...others].slice(0, 4);
  const costado = pelucheCostado(product.slug);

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
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:py-16">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <nav className="mb-3 text-xs text-foreground/50 sm:mb-8 sm:text-sm">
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

      <div className="grid items-start gap-6 sm:grid-cols-2 sm:gap-10">
        <div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-brand-neutral">
          {product.image && (
            <div className="absolute inset-x-[4%] top-1/2 aspect-[15/17] -translate-y-1/2 overflow-hidden rounded-[14px]">
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-contain"
                priority
              />
            </div>
          )}
          {product.badge && (
            <span className="absolute left-3 top-3 rounded-full bg-brand-coral px-3 py-1 text-xs font-bold text-white">
              {product.badge}
            </span>
          )}
        </div>
        {costado && (
          <div className="relative mt-3 aspect-[15/17] w-1/2 overflow-hidden rounded-[14px] bg-brand-neutral">
            <Image src={costado} alt={`${product.name} de costado`} fill sizes="(min-width: 640px) 25vw, 50vw" className="object-contain" />
          </div>
        )}
        </div>

        <div>
          <h1 className="font-display text-2xl font-bold text-brand-teal sm:text-4xl">{product.name}</h1>
          <div className="mt-2 flex items-end gap-3">
            <p className="text-2xl font-semibold text-brand-coral">
              {product.priceOnRequest ? "Consultar precio" : `S/ ${product.price.toFixed(2).replace(".", ",")}`}
            </p>
            {product.compareAtPrice && !product.priceOnRequest && (
              <p className="pb-1 text-lg text-foreground/40 line-through">
                S/ {product.compareAtPrice.toFixed(2).replace(".", ",")}
              </p>
            )}
          </div>
          {esPeluche(product) && (
            <p className="mt-1 text-sm text-foreground/70">
              S/ {PELUCHE_ADICIONAL} si lo sumas a otro regalo de tu pedido.
            </p>
          )}
          {product.stock !== undefined && (
            <p className="mt-1 text-sm font-semibold text-brand-coral-dark">
              {product.stock > 0 ? `Solo quedan ${product.stock}` : "Agotado"}
            </p>
          )}
          {!product.priceOnRequest && <ShippingEstimator price={product.price} />}

          <div className="mt-4 grid gap-2.5 sm:flex sm:flex-wrap">
            {!product.priceOnRequest && product.stock !== 0 && (
              <AddToCartButton
                slug={product.slug}
                className="h-[50px] rounded-[14px] bg-brand-coral px-7 font-semibold text-white hover:bg-brand-coral-dark transition-colors"
              >
                Pedir
              </AddToCartButton>
            )}
            <a
              href={buildWhatsAppLink(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[50px] items-center justify-center rounded-[14px] bg-brand-teal-light px-7 font-semibold text-brand-teal"
            >
              Pedir por WhatsApp
            </a>
          </div>

          <ConfianzaStrip className="mt-4" />

          <ul className="mt-5 space-y-1.5 text-sm text-foreground/80">
            {product.includes.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-brand-coral">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-sm leading-relaxed text-foreground/60">{product.description}</p>

          {product.video && (
            <video
              src={product.video}
              poster={product.image}
              muted
              loop
              playsInline
              controls
              preload="none"
              aria-label={`Video real del ${product.name}`}
              className="mt-6 aspect-[9/16] w-full max-w-[220px] rounded-2xl bg-black shadow-md"
            />
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-brand-teal">Te puede gustar</h2>
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
