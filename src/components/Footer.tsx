import Link from "next/link";
import { getPublishedCategories } from "@/lib/catalog";
import { WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { BUSINESS_ADDRESS } from "@/lib/business";
import { INSTAGRAM_URL, FACEBOOK_URL, TIKTOK_URL } from "@/lib/site";

export default async function Footer() {
  const categories = await getPublishedCategories();

  return (
    <footer className="bg-brand-teal text-white mt-20">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl">Detalles Cusco</p>
          <p className="mt-3 text-sm text-white/70 leading-relaxed">
            Vendemos momentos: flores, cestas y regalos personalizados con
            delivery propio en Cusco.
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-brand-coral-light mb-3">
            Categorías
          </p>
          <ul className="space-y-2 text-sm text-white/80">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className="hover:text-brand-coral-light">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/nosotros" className="hover:text-brand-coral-light">
                Nosotros
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-brand-coral-light">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/envios-y-garantia" className="hover:text-brand-coral-light">
                Envíos, pagos y reclamos
              </Link>
            </li>
            <li>
              <Link href="/regalos-para-empresas" className="hover:text-brand-coral-light">
                Regalos para empresas
              </Link>
            </li>
            <li>
              <Link href="/flores-a-cusco-desde-lima" className="hover:text-brand-coral-light">
                Envía flores a Cusco desde lejos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-brand-coral-light mb-3">
            Contacto
          </p>
          <p className="text-sm text-white/80">WhatsApp: {WHATSAPP_DISPLAY}</p>
          <p className="text-sm text-white/80">{BUSINESS_ADDRESS}</p>
          <p className="text-sm text-white/80">Entrega en 1 hora en Cusco</p>
          <div className="mt-4 flex gap-4 text-sm">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/80 hover:text-brand-coral-light"
            >
              Instagram
            </a>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/80 hover:text-brand-coral-light"
            >
              Facebook
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/80 hover:text-brand-coral-light"
            >
              TikTok
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/55">
        <Link
          href="/libro-de-reclamaciones"
          className="mb-3 inline-flex items-center gap-2 rounded-md border border-white/30 px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/10"
        >
          📕 Libro de Reclamaciones
        </Link>
        <br />
        <Link href="/privacidad" className="hover:text-white/80">
          Política de Privacidad
        </Link>
        <span className="mx-2">·</span>
        © 2026 Detalles Cusco. Todos los derechos reservados.
      </div>
    </footer>
  );
}
