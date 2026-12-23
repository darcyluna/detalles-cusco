import Link from "next/link";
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

  return (
    <>
      <section>
        <HeroDeliveriesCollage />
        <div className="bg-brand-teal px-4 py-4 text-white sm:py-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl leading-tight sm:text-3xl">La primera florería digital de Cusco</h1>
              <p className="text-sm text-white/85">Armado y entregado por manos cusqueñas</p>
            </div>
            <div className="flex gap-2">
              <a href="#ramos" className="rounded-full bg-brand-coral px-5 py-2.5 text-sm font-bold text-white">
                Ver ramos
              </a>
              <a
                href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white md:inline-block"
              >
                Pedir por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-around bg-brand-teal-light px-2 py-2.5 text-[12px] font-semibold text-brand-teal sm:text-sm">
        <span>Fotos reales</span>
        <span>Paga con Yape o Plin</span>
        <span>Envío desde S/ 10</span>
      </div>

      <section id="ramos" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-6">
        <h2 className="font-display text-xl text-brand-teal sm:text-2xl">Más pedidos</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
              <h2 className="font-display text-xl text-brand-teal sm:text-2xl">{c.name}</h2>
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
        <h2 className="font-display text-xl text-brand-teal sm:text-2xl">Envío en Cusco</h2>
        <ul className="mt-3 divide-y divide-black/5 rounded-2xl bg-white px-4 py-1 text-sm shadow-sm ring-1 ring-black/5 sm:max-w-md">
          {ENVIOS.map((e) => (
            <li key={e.zona} className="flex justify-between py-2.5">
              <span>{e.zona}</span>
              <span className="font-bold text-brand-coral">{e.precio}</span>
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
