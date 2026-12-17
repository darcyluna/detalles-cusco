import Link from "next/link";
import Image from "next/image";
import { getPublishedCategories, getProductsByCategory, getProductBySlug, getAllPublishedProducts } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import Testimonials from "@/components/Testimonials";
import RealProductsGallery from "@/components/RealProductsGallery";
import PromoBanner from "@/components/PromoBanner";
import ReviewsCta from "@/components/ReviewsCta";
import ZoeReels from "@/components/ZoeReels";
import CinematicHero from "@/components/CinematicHero";
import EnamoraSection from "@/components/EnamoraSection";
import SchoolsBanner from "@/components/SchoolsBanner";
import { ENAMORA_CATEGORY, ENTRY_PRODUCT } from "@/data/lines";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { DELIVERY_ZONES, NIGHT_DELIVERY_NOTE, formatEta } from "@/lib/delivery";
import { IconTruck, IconBolt, IconFlower, IconChat, IconGraduationCap } from "@/components/icons";

// Catalog can change anytime from /admin.
export const dynamic = "force-dynamic";

// Solo colores de marca (verde petróleo, coral y crema) en la tienda.
const SECTION_BACKGROUNDS = [
  "bg-white",
  "bg-brand-teal-light/60",
  "bg-brand-cream",
  "bg-brand-coral-light/40",
];

const TRUST_STATS = [
  { Icon: IconTruck, label: "Delivery propio", sub: "en todo Cusco" },
  { Icon: IconBolt, label: "Entrega en 1 hora", sub: "o agenda fecha y hora" },
  { Icon: IconFlower, label: "Flores 100% frescas", sub: "seleccionadas a mano" },
  { Icon: IconChat, label: "Pedidos por WhatsApp", sub: "te ayudamos a elegir" },
];

export default async function Home() {
  const categories = await getPublishedCategories();
  const heroProduct =
    (await getProductBySlug("ramo-rojo-gran-gala")) ??
    (await getProductsByCategory(categories[0]?.slug ?? ""))[0];

  const enamoraProducts = await getProductsByCategory(ENAMORA_CATEGORY.slug);
  const entryProduct = await getProductBySlug(ENTRY_PRODUCT.slug);

  const videoProducts = (await getAllPublishedProducts()).filter((p) => p.video);

  const categoryCovers = await Promise.all(
    categories.map(async (c) => ({ slug: c.slug, cover: (await getProductsByCategory(c.slug))[0] }))
  );
  const categorySections = await Promise.all(
    categories
      // La línea ENAMORA ya tiene su propia sección arriba.
      .filter((c) => c.slug !== ENAMORA_CATEGORY.slug)
      .map(async (c) => ({ category: c, items: (await getProductsByCategory(c.slug)).slice(0, 4) }))
  );

  return (
    <>
      <PromoBanner />
      <CinematicHero
        productName={heroProduct?.name ?? "Ramo Rojo Gran Gala"}
        productHref={`/producto/${heroProduct?.slug ?? "ramo-rojo-gran-gala"}`}
      />
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-coral-light via-brand-cream to-brand-teal-light">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-coral/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-brand-teal/10 blur-3xl" />

        {/* TRUST STRIP */}
        <section className="relative mx-auto max-w-6xl px-4 pb-10 pt-10">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TRUST_STATS.map((s) => (
              <div key={s.label} className="rounded-2xl border border-brand-teal/10 bg-white/85 p-4 text-center shadow-sm sm:text-left">
                <s.Icon className="h-6 w-6 text-brand-coral" />
                <p className="mt-2 font-display text-sm font-bold text-brand-teal">{s.label}</p>
                <p className="text-xs text-foreground/60">{s.sub}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative mx-auto max-w-6xl px-4 pb-14">
          <div className="grid gap-5 sm:grid-cols-3">
            {categories.map((c) => {
              const cover = categoryCovers.find((cc) => cc.slug === c.slug)?.cover;
              return (
                <Link key={c.slug} href={`/${c.slug}`} className="group block">
                  <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-brand-neutral shadow-md ring-2 ring-white transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                    {cover?.image ? (
                      <Image
                        src={cover.image}
                        alt={c.name}
                        fill
                        sizes="(min-width: 640px) 33vw, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-teal to-brand-teal-dark text-5xl transition-transform duration-300 group-hover:scale-105">
                        {c.emoji}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <p className="font-display text-xl drop-shadow">{c.name}</p>
                      <p className="text-xs text-white/85">{c.tagline}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <EnamoraSection enamora={enamoraProducts} entry={entryProduct} />
      <SchoolsBanner />

      <ZoeReels />

      {categorySections.map(({ category: c, items }, sectionIndex) => (
        <section
          key={c.slug}
          className={`${SECTION_BACKGROUNDS[sectionIndex % SECTION_BACKGROUNDS.length]} py-12`}
        >
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex items-end justify-between mb-6">
              <h2 className="font-display text-2xl text-brand-teal">{c.name}</h2>
              <Link
                href={`/${c.slug}`}
                className="text-sm font-semibold text-brand-coral hover:underline"
              >
                Ver todo →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((p, i) => (
                <div key={p.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 60}ms` }}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section id="ramos-reales" className="bg-brand-cream py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral-dark">Fotos y videos reales</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl text-brand-teal">
              Ramos reales, armados a mano en nuestra tienda
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-foreground/70">
              Lo que ves es lo que llega. Toca un ramo para ver su video y pídelo por WhatsApp.
            </p>
          </div>
          <RealProductsGallery items={videoProducts} />
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-br from-brand-teal-light via-white to-brand-coral-light py-14">
        <div className="relative mx-auto max-w-5xl px-4">
          <div className="grid items-center gap-6 rounded-[2rem] bg-white/70 p-6 shadow-xl backdrop-blur-sm sm:grid-cols-[auto_1fr] sm:p-10">
            <video
              src="/videos/real/v09.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Video: así entregamos los regalos de graduación en Cusco"
              className="mx-auto h-80 w-auto max-w-full rounded-2xl shadow-lg ring-4 ring-white"
            />
            <div className="text-center sm:text-left">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-coral-light px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-brand-coral-dark">
                <IconGraduationCap className="h-3.5 w-3.5" /> Temporada de graduaciones
              </p>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl text-brand-teal">
                Así entregamos cada detalle de graduación en Cusco
              </h2>
              <p className="mt-3 text-foreground/70">
                Peluches, flores y globos listos para sorprender al graduado. Mira el video
                y encuentra el detalle perfecto para celebrar su logro.
              </p>
              <Link
                href="/graduaciones"
                className="mt-5 inline-flex rounded-full bg-brand-coral px-6 py-3 font-semibold text-white shadow-lg hover:bg-brand-coral-dark hover:scale-[1.03] transition-all"
              >
                Ver detalles de graduación
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="envios" className="bg-white py-14">
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl text-brand-teal">Envíos en Cusco</h2>
            <p className="mt-2 text-foreground/70">
              Tarifa fija por zona, entregado por nuestro propio equipo. El costo se suma al confirmar tu pedido.
            </p>
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DELIVERY_ZONES.map((z) => (
              <li
                key={z.name}
                className="flex items-center justify-between rounded-2xl border border-brand-teal/10 bg-brand-cream px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-brand-teal">{z.name}</p>
                  <p className="text-xs text-foreground/60">Entrega inmediata desde ~{formatEta(z.etaMinutes)}</p>
                </div>
                <p className="font-display text-lg font-bold text-brand-coral">
                  {z.fee === 0 ? "Gratis" : `S/ ${z.fee}`}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-sm text-foreground/70">
            {NIGHT_DELIVERY_NOTE} Enviamos a todo Cusco y a todo el Perú: si tu zona no aparece,{" "}
            <a
              href={buildWhatsAppLink("Hola, quiero cotizar un envío. La dirección de entrega es: ")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-coral hover:underline"
            >
              envíanos la dirección por WhatsApp
            </a>{" "}
            y te confirmamos el precio. Si tu pedido llega mal, lo reponemos sin costo.{" "}
            <Link href="/envios-y-garantia" className="font-semibold text-brand-teal hover:underline">
              Ver envíos y garantía
            </Link>
          </p>
        </div>
      </section>

      <Testimonials />
      <ReviewsCta />

      <section className="relative overflow-hidden bg-gradient-to-br from-brand-teal via-brand-teal to-brand-teal-dark text-white">
        <div className="pointer-events-none absolute -left-10 top-0 h-48 w-48 rounded-full bg-white/10 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute right-0 bottom-0 h-56 w-56 rounded-full bg-brand-coral/25 blur-3xl animate-float-slow-reverse" />
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center">
          <h2 className="font-display text-2xl sm:text-3xl">
            Escríbenos por WhatsApp y te lo entregamos en 1 hora
          </h2>
          <p className="mt-3 text-white/75">
            Pregunta por un producto, personaliza tu pedido y agenda la entrega en
            Cusco sin salir de WhatsApp.
          </p>
          <a
            href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="animate-pulse-glow mt-7 inline-flex rounded-full bg-brand-coral px-7 py-3.5 font-semibold shadow-lg hover:bg-brand-coral-dark hover:scale-[1.03] transition-all"
          >
            Escríbenos ahora
          </a>
        </div>
      </section>
    </>
  );
}
