import Link from "next/link";
import Image from "next/image";
import { getPublishedCategories } from "@/lib/catalog";
import { WHATSAPP_DISPLAY, buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import CartButton from "./CartButton";
import ProductSearch from "./ProductSearch";
import SocialLinks from "./SocialLinks";

export default async function Header() {
  const categories = await getPublishedCategories();

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9e2e0] bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 sm:py-3">
        <Link href="/" className="shrink-0">
          <Image
            src="/logo-detalles-cusco.png"
            alt="Detalles Cusco"
            width={52}
            height={52}
            className="h-10 w-10 object-contain mix-blend-multiply sm:h-14 sm:w-14"
            priority
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden sm:block">
            <SocialLinks className="text-brand-teal" iconClassName="h-5 w-5" />
          </span>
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
          <ProductSearch />
          <CartButton />
        </div>
      </div>

      {/* Full-width category strip, own row so it never fights the logo/actions for space. */}
      <div className="linea-dorada hidden border-t border-brand-teal-dark/20 bg-brand-teal md:block">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6 py-2.5 text-[13px] font-medium uppercase tracking-wider text-white/85">
          <Link href="/flores-para-hoy" className="font-semibold text-white border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white">
            Entrega hoy
          </Link>
          <Link href="/personalizado" className="font-semibold text-white border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white">
            Personalizado
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/${c.slug}`}
              className="border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white"
            >
              {c.name}
            </Link>
          ))}
          <Link href="/presupuesto/hasta-50" className="border-b-2 border-transparent py-1 transition-colors hover:border-brand-coral hover:text-white">
            Hasta S/ 50
          </Link>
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

      <nav className="flex gap-2 overflow-x-auto px-4 pb-2.5 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden">
        <Link href="/flores-para-hoy" className="flex h-11 items-center whitespace-nowrap rounded-full bg-brand-coral px-4 text-sm font-semibold text-white">
          🛵 Entrega hoy
        </Link>
        <Link href="/personalizado" className="flex h-11 items-center whitespace-nowrap rounded-full border border-brand-teal bg-white px-4 text-sm font-semibold text-brand-teal">
          Personalizado
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/${c.slug}`}
            className="flex h-11 items-center whitespace-nowrap rounded-full border border-[#d9e2e0] bg-white px-4 text-sm"
          >
            {c.name}
          </Link>
        ))}
        <Link href="/presupuesto/hasta-50" className="flex h-11 items-center whitespace-nowrap rounded-full border border-[#d9e2e0] bg-white px-4 text-sm">
          Hasta S/ 50
        </Link>
      </nav>
    </header>
  );
}
