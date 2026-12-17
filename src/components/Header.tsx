import Link from "next/link";
import Image from "next/image";
import { getPublishedCategories } from "@/lib/catalog";
import { WHATSAPP_DISPLAY, buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import CartButton from "./CartButton";
import { schoolsCampaignActive, SCHOOLS_PATH } from "@/data/schools";
import { IconTruck, IconChat, IconFlower, IconBolt } from "./icons";

export default async function Header() {
  const categories = await getPublishedCategories();
  const showSchools = schoolsCampaignActive();

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="overflow-hidden bg-gradient-to-r from-brand-coral via-brand-coral-dark to-brand-coral py-1.5">
        <div className="flex animate-marquee whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-white">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i} className="flex shrink-0 items-center gap-8 pr-8">
              <span className="inline-flex items-center gap-1.5">
                <IconTruck className="h-3.5 w-3.5" /> Delivery propio en Cusco
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconChat className="h-3.5 w-3.5" /> Entrega en 1 hora en Cusco
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconFlower className="h-3.5 w-3.5" /> Flores 100% frescas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconBolt className="h-3.5 w-3.5" /> Entrega el mismo día
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="shrink-0">
          <Image
            src="/logo-detalles-cusco.png"
            alt="Detalles Cusco"
            width={52}
            height={52}
            className="h-12 w-12 object-contain sm:h-14 sm:w-14"
            priority
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/contacto"
            className="hidden text-sm font-medium text-foreground/60 hover:text-brand-teal transition-colors lg:inline-block"
          >
            Contacto
          </Link>
          <a
            href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-md bg-brand-coral px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors sm:inline-flex"
          >
            WhatsApp {WHATSAPP_DISPLAY}
          </a>
          <CartButton />
        </div>
      </div>

      {/* Full-width category strip, own row so it never fights the logo/actions for space. */}
      <div className="hidden border-t border-brand-teal-dark/20 bg-brand-teal md:block">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6 py-2.5 text-[13px] font-medium uppercase tracking-wider text-white/85">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/${c.slug}`}
              className="border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white"
            >
              {c.name}
            </Link>
          ))}
          {showSchools && (
            <Link
              href={SCHOOLS_PATH}
              className="border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white"
            >
              Colegios y promociones
            </Link>
          )}
          <Link
            href="/nosotros"
            className="border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white"
          >
            Nosotros
          </Link>
          <Link
            href="/blog"
            className="border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white"
          >
            Blog
          </Link>
        </nav>
      </div>

      <div className="relative border-t border-brand-teal-light md:hidden">
        <nav className="flex items-center gap-5 overflow-x-auto px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-foreground/65 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => (
            <Link key={c.slug} href={`/${c.slug}`} className="whitespace-nowrap">
              {c.name}
            </Link>
          ))}
          {showSchools && (
            <Link href={SCHOOLS_PATH} className="whitespace-nowrap">
              Colegios
            </Link>
          )}
          <Link href="/nosotros" className="whitespace-nowrap">
            Nosotros
          </Link>
          <Link href="/blog" className="whitespace-nowrap">
            Blog
          </Link>
          <Link href="/contacto" className="whitespace-nowrap">
            Contacto
          </Link>
        </nav>
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-brand-cream to-transparent" />
      </div>
    </header>
  );
}
