import Link from "next/link";
import Image from "next/image";
import { getPublishedCategories, getProductsByCategory, getAllPublishedProducts } from "@/lib/catalog";
import ConfianzaStrip from "@/components/ConfianzaStrip";
import ProductCard from "@/components/ProductCard";
import HeroDeliveriesCollage from "@/components/HeroDeliveriesCollage";
import { ENAMORA_CATEGORY } from "@/data/lines";
import OpenSofiaButton from "@/components/OpenSofiaButton";
import { OCASIONES } from "@/data/ocasiones";
import { PRESUPUESTOS } from "@/lib/presupuestos";

// Nombre corto para los cuadros de ocasión (mismos casos que SofIA).
const CORTO: Record<string, string> = {
  declaracion: "Declaración",
  aniversario: "Amor y aniversario",
  cumpleanos: "Cumpleaños",
  mama: "Mamá",
  graduacion: "Graduación",
  agradecimiento: "Agradecer",
  amiga: "Amiga",
  para_el: "Para él",
  girasoles: "Girasoles",
  mas_pedidos: "Opciones",
};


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
  // darcy, 28 dic: el Pingüino Enamorado siempre a la vista (San Valentín, cumpleaños, aniversarios, matrimonios).
  "ramo-pinguino-enamorado",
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
  const masPedidos = MAS_PEDIDOS.map((s) => bySlug.get(s)).filter((p) => p !== undefined).sort((a, b) => a.price - b.price);

  const rows = await Promise.all(
    categories
      .filter((c) => c.slug !== ENAMORA_CATEGORY.slug)
      .map(async (c) => ({ category: c, items: (await getProductsByCategory(c.slug)).slice(0, 8) }))
  );

  // Comprar por ocasión con los mismos casos de SofIA; foto = su recomendado.
  const ocasiones = OCASIONES.filter((o) => o.id !== "mas_pedidos").map((o) => ({
    o,
    image: bySlug.get(o.recomendado)?.image ?? bySlug.get(o.tandas[0]?.[0] ?? "")?.image,
  }));

  return (
    <>
      {/* 1. Primera pantalla: qué vendemos, 1 hora en Cusco y botón para comprar. */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="rounded-[18px] bg-brand-teal px-4 py-5 text-white sm:flex sm:items-center sm:justify-between sm:px-8 sm:py-7">
          <div>
            <h1 className="font-display text-[26px] font-bold leading-tight sm:text-4xl">Florería en Cusco: flores a domicilio en 1 hora</h1>
            <p className="mt-1.5 text-sm text-[#dcebea]">La primera florería digital de Cusco · Yape o Plin · Envío desde S/ 10</p>
          </div>
          <div className="mt-4 flex gap-2 sm:mt-0 sm:shrink-0">
            <a href="#ramos" className="inline-flex h-12 flex-1 items-center justify-center rounded-[14px] bg-[#faf7f2] px-5 text-sm font-semibold text-brand-teal sm:flex-none">
              Ver opciones
            </a>
            <OpenSofiaButton className="inline-flex h-12 flex-1 items-center justify-center rounded-[14px] border border-white/40 px-5 text-sm font-semibold text-white sm:flex-none" />
          </div>
        </div>
        {/* 2. Confianza, pegada al botón de comprar. */}
        <ConfianzaStrip className="mt-3" />
      </section>

      {/* 3. Comprar por ocasión: los mismos casos que SofIA. */}
      <section className="mx-auto max-w-6xl pt-6" aria-label="Comprar por ocasión">
        <h2 className="px-4 font-display text-xl font-bold text-brand-teal sm:text-2xl">¿Para qué ocasión?</h2>
        <div className="mt-3 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:grid sm:grid-cols-9 sm:overflow-visible [&::-webkit-scrollbar]:hidden">
          {ocasiones.map(({ o, image }) => (
            <Link key={o.id} href={`/ocasion/${o.id}`} className="w-[88px] shrink-0 snap-start text-center sm:w-auto">
              <span className="relative block aspect-square overflow-hidden rounded-full border-2 border-[#c9a24a]/60 bg-brand-neutral">
                {image && <Image src={image} alt="" fill sizes="110px" className="object-cover" />}
              </span>
              <span className="mt-1.5 block text-[12px] font-medium leading-tight">{CORTO[o.id] ?? o.titulo}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Comprar por presupuesto. */}
      <section className="mx-auto max-w-6xl px-4 pt-5" aria-label="Comprar por presupuesto">
        <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="shrink-0 text-[13px] font-semibold text-brand-teal">Presupuesto:</span>
          {PRESUPUESTOS.map((r) => (
            <Link key={r.id} href={`/presupuesto/${r.id}`} className="inline-flex h-9 shrink-0 items-center rounded-full border border-[#d9e2e0] bg-white px-3 text-[13px] font-medium">
              {r.nombre}
            </Link>
          ))}
        </div>
      </section>

      {/* Arma tu ramo en 3D (darcy, 31 dic). */}
      <section className="mx-auto max-w-6xl px-4 pt-6">
        <Link href="/personalizado" className="flex items-center gap-4 overflow-hidden rounded-[18px] border border-[#c9a24a]/50 bg-[#f4ede3] pr-4">
          <Image src="/real/ramo/portada-3d.webp" alt="" width={150} height={150} className="h-[120px] w-[120px] shrink-0 object-cover sm:h-[150px] sm:w-[150px]" />
          <span>
            <span className="block font-display text-xl font-bold leading-tight text-brand-teal sm:text-2xl">Personalizado: arma tu ramo en 3D</span>
            <span className="mt-1 block text-sm">Elige flores, papel, lazo y peluche.</span>
            <span className="mt-2 inline-block text-sm font-semibold text-brand-coral">Empezar</span>
          </span>
        </Link>
      </section>

      <section id="ramos" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-7">
        <h2 className="font-display text-xl font-bold text-brand-teal sm:text-2xl">Nuestros ramos</h2>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
          {masPedidos.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 6. Entregas reales: la prueba de que llegamos. */}
      <section className="mx-auto max-w-6xl px-4 pt-8" aria-label="Entregas reales">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl font-bold text-brand-teal sm:text-2xl">Entregas reales en Cusco</h2>
          <Link href="/nuestras-entregas" className="shrink-0 pl-3 text-sm font-semibold text-brand-coral">
            Ver todo
          </Link>
        </div>
        <div className="mt-3 overflow-hidden rounded-[18px]">
          <HeroDeliveriesCollage />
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
