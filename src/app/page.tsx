import Link from "next/link";
import Image from "next/image";
import { getPublishedCategories, getProductsByCategory, getAllPublishedProducts } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import HeroDeliveriesCollage from "@/components/HeroDeliveriesCollage";
import { ENAMORA_CATEGORY } from "@/data/lines";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";

// Catalog can change anytime from /admin.
export const dynamic = "force-dynamic";

// Portada pensada para vender desde el celular: poco texto, foto, precio y "Pedir".
const MAS_PEDIDOS = [
  "ramo-20-rosas-rojas",
  "ramo-sol-de-cusco",
  "ramo-girasol-rosas-rojas",
  "ramo-rojo-gran-gala",
  "ramo-girasoles-rosas-rojas-premium",
  "ramo-sol-y-oro",
  "caja-sol-radiante",
  "ramo-cielo-azul",
];

const ENVIOS = [
  { zona: "Centro, Wanchaq, Santiago", precio: "S/ 10" },
  { zona: "San Sebastián", precio: "S/ 12" },
  { zona: "San Jerónimo", precio: "S/ 15" },
  { zona: "Recojo en tienda", precio: "Gratis" },
];

export default async function Home() {
  const categories = await getPublishedCategories();
  const all = await getAllPublishedProducts();
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const masPedidos = MAS_PEDIDOS.map((s) => bySlug.get(s)).filter((p) => p !== undefined);

  const rows = await Promise.all(
    categories
      .filter((c) => c.slug !== ENAMORA_CATEGORY.slug)
      .map(async (c) => ({ category: c, items: (await getProductsByCategory(c.slug)).slice(0, 8) }))
  );

  // Comprar por ocasión (idea de Sorprende Lima): una foto real por categoría, sin texto extra.
  const ocasiones = rows
    .filter((r) => r.items.length > 0)
    .slice(0, 4)
    .map((r) => ({ category: r.category, image: r.items.find((p) => p.image)?.image }));

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="overflow-hidden rounded-t-[18px]">
          <HeroDeliveriesCollage />
        </div>
        <div className="-mt-1 flex flex-wrap items-center justify-between gap-3 rounded-b-[18px] bg-brand-teal px-4 py-4 text-white sm:px-6">
          <div>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-4xl">
              La primera florería digital de Cusco
            </h1>
            <p className="mt-1 text-sm text-[#dcebea]">Armado y entregado por manos cusqueñas · Yape o Plin · Envío desde S/ 10</p>
          </div>
          <a
            href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-[50px] items-center rounded-[14px] bg-brand-coral px-6 text-sm font-semibold text-white md:inline-flex"
          >
            Pedir por WhatsApp
          </a>
        </div>
      </section>

      {ocasiones.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-6" aria-label="Comprar por ocasión">
          <div className="mx-auto grid max-w-3xl grid-cols-4 gap-2 sm:gap-3">
            {ocasiones.map(({ category: c, image }) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-brand-teal-light"
              >
                {image && (
                  <Image src={image} alt="" fill sizes="(min-width: 768px) 190px, 25vw" className="object-cover" />
                )}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 pb-1.5 pt-5 text-[11px] font-semibold leading-tight text-white sm:px-3 sm:pb-2 sm:text-sm">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="ramos" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-7">
        <h2 className="font-display text-xl font-bold text-brand-teal sm:text-2xl">Más pedidos</h2>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
          {masPedidos.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {rows
        .filter((r) => r.items.length > 0)
        .map(({ category: c, items }) => (
          <section key={c.slug} className="pt-7">
            <div className="mx-auto flex max-w-6xl items-baseline justify-between px-4">
              <h2 className="font-display text-xl font-bold text-brand-teal sm:text-2xl">{c.name}</h2>
              <Link href={`/${c.slug}`} className="text-sm font-semibold text-brand-coral">
                Ver todo
              </Link>
            </div>
            <div className="mx-auto mt-3 flex max-w-6xl snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((p) => (
                <div key={p.id} className="w-40 shrink-0 snap-start sm:w-52">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>
        ))}

      <section id="envios" className="mx-auto max-w-6xl px-4 pb-10 pt-7">
        <h2 className="font-display text-xl font-bold text-brand-teal sm:text-2xl">Envío en Cusco</h2>
        <ul className="mt-3 divide-y divide-[#d9e2e0] rounded-[18px] border border-[#d9e2e0] px-4 py-1 text-sm sm:max-w-md">
          {ENVIOS.map((e) => (
            <li key={e.zona} className="flex justify-between py-2.5">
              <span>{e.zona}</span>
              <span className="font-semibold text-brand-coral">{e.precio}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-foreground/60">
          Otras zonas y 24, 25 y 31 dic: coordinamos por WhatsApp.{" "}
          <Link href="/envios-y-garantia" className="font-semibold text-brand-teal underline">
            Más info
          </Link>
        </p>
      </section>
    </>
  );
}
