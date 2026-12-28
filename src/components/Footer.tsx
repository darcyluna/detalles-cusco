import Link from "next/link";
import SocialLinks from "./SocialLinks";
import { getPublishedCategories } from "@/lib/catalog";
import { WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { BUSINESS_ADDRESS } from "@/lib/business";

export default async function Footer() {
  const categories = await getPublishedCategories();

  return (
    <footer className="bg-brand-teal text-white mt-20">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl">Detalles Cusco</p>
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
          <Link href="/contacto#como-llegar" className="text-sm text-white/80 underline hover:text-white">
            Cómo llegar (video)
          </Link>
          <p className="text-sm text-white/80">Entrega en 1 hora en Cusco</p>
          <p className="mt-4 text-xs uppercase tracking-wide text-brand-coral-light">Síguenos</p>
          <SocialLinks className="mt-2 gap-4 text-white/85" iconClassName="h-6 w-6" showLabels />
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
        <Link href="/terminos-y-condiciones" className="hover:text-white/80">
          Términos y condiciones
        </Link>
        <span className="mx-2">·</span>
        © 2026 Detalles Cusco. Todos los derechos reservados.
      </div>
    </footer>
  );
}
