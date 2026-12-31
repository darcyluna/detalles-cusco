import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BUSINESS_NAME, BUSINESS_ADDRESS } from "@/lib/business";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { TIKTOK_URL, INSTAGRAM_URL, FACEBOOK_URL, YOUTUBE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nosotros: la primera florería digital de Cusco",
  description:
    "Detalles Cusco es la primera florería digital de Cusco: la inteligencia artificial atiende y organiza, y manos cusqueñas arman y entregan tu detalle en 1 hora.",
  alternates: { canonical: "/nosotros" },
};

const IA_HACE = [
  "SofIA, nuestra asesora virtual, te atiende en la web y en WhatsApp, te recomienda según la ocasión y tu presupuesto, y cierra tu pedido en el chat.",
  "Zoe, un personaje creado con IA, te cuenta nuestras novedades en redes.",
  "La IA organiza cada pedido para que llegue completo al taller, sin copiar datos a mano.",
];

const PERSONAS_HACEN = [
  "Elegimos las flores una por una.",
  "Armamos cada detalle a mano y lo revisamos con foto antes de que salga.",
  "Una persona del equipo confirma tu pago.",
  "Nuestro reparto lo entrega en 1 hora en horario de tienda.",
];

const ARTICULOS = [
  { href: "/blog/floreria-digital-cusco", title: "Así trabajamos" },
  { href: "/blog/sofia-asesora-virtual-flores-cusco", title: "Conoce a SofIA" },
  { href: "/blog/inteligencia-artificial-delivery-flores-1-hora-cusco", title: "Cómo llegamos en 1 hora" },
  { href: "/blog/como-evolucionamos-floreria-digital-cusco", title: "Cómo hemos ido mejorando" },
];

const VALUES = [
  { title: "Puntualidad", text: "Lo que prometemos, lo cumplimos: entrega en 1 hora." },
  { title: "Cariño en el detalle", text: "Cada arreglo se arma a mano, como si fuera para alguien nuestro." },
  { title: "Honestidad", text: "Precios claros y fotos reales. Lo que ves es lo que llega." },
  { title: "Cercanía", text: "Trato humano y respuesta rápida. Somos cusqueños atendiendo a cusqueños." },
  { title: "Creatividad", text: "Cada detalle cuenta una historia distinta." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-gradient-to-br from-brand-coral-light via-brand-cream to-brand-teal-light">
        <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:py-12">
          {/* Portada (darcy, 31 dic): aquí y no en el inicio. */}
          <Image
            src="/portada/portada-31dic.jpg"
            alt={`${BUSINESS_NAME}: flores a domicilio en Cusco, en 1 hora. La primera florería digital de Cusco.`}
            width={1344}
            height={756}
            priority
            sizes="(min-width: 928px) 864px, calc(100vw - 32px)"
            className="mx-auto h-auto w-full rounded-[18px] shadow-sm"
          />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">Nosotros</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl text-brand-teal">
            La primera florería digital de Cusco
          </h1>
          <p className="mt-3 font-semibold text-brand-coral">Armado y entregado por manos cusqueñas. Del corazón a sus manos.</p>
          <p className="mx-auto mt-5 max-w-2xl text-foreground/70 leading-relaxed">
            En {BUSINESS_NAME} la inteligencia artificial se encarga de todo lo que no son flores:
            atenderte al momento, mostrarte fotos y precios reales y organizar tu pedido. Las flores
            las elegimos, armamos y entregamos personas, desde nuestra tienda de {BUSINESS_ADDRESS}.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-4 py-14 sm:grid-cols-2">
        <div className="rounded-2xl border border-brand-teal/10 bg-white p-8 shadow-sm">
          <h2 className="font-display text-2xl text-brand-teal">Misión</h2>
          <p className="mt-3 text-foreground/75 leading-relaxed">
            Ayudar a las personas a expresar lo que sienten con flores y detalles armados a mano,
            entregados en Cusco en 1 hora y con una atención cercana de principio a fin.
          </p>
        </div>
        <div className="rounded-2xl border border-brand-teal/10 bg-white p-8 shadow-sm">
          <h2 className="font-display text-2xl text-brand-teal">Visión</h2>
          <p className="mt-3 text-foreground/75 leading-relaxed">
            Ser, para 2028, la marca de flores y detalles más querida y confiable de Cusco: la
            primera en la que piensa la gente cuando quiere sorprender a alguien.
          </p>
        </div>
      </section>

      <section className="bg-brand-teal-light/60 py-14">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center font-display text-3xl text-brand-teal">Nuestros valores</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {VALUES.map((v, i) => (
              <li key={v.title} className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="font-display text-3xl font-bold text-brand-coral">{i + 1}</p>
                <p className="mt-2 font-semibold text-brand-teal">{v.title}</p>
                <p className="mt-1 text-sm text-foreground/70">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-center font-display text-3xl text-brand-teal">Cómo trabajamos</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-brand-teal/10 bg-white p-7 shadow-sm">
            <p className="font-semibold text-brand-teal">Lo que hace la inteligencia artificial</p>
            <ul className="mt-3 space-y-2 text-sm text-foreground/75">
              {IA_HACE.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-brand-teal/10 bg-white p-7 shadow-sm">
            <p className="font-semibold text-brand-teal">Lo que hacen manos cusqueñas</p>
            <ul className="mt-3 space-y-2 text-sm text-foreground/75">
              {PERSONAS_HACEN.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-semibold">
          {ARTICULOS.map((a) => (
            <Link key={a.href} href={a.href} className="rounded-full border-2 border-brand-teal px-5 py-2.5 text-brand-teal hover:bg-brand-teal hover:text-white">
              {a.title}
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm text-brand-teal">
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="underline">TikTok</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="underline">Instagram</a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="underline">Facebook</a>
          <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="underline">YouTube</a>
        </div>
        <p className="mt-4 text-center text-xs text-foreground/50">
          SofIA y Zoe son personajes creados con inteligencia artificial.
        </p>
      </section>

      <section className="bg-brand-teal text-white">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center">
          <h2 className="font-display text-2xl sm:text-3xl">¿A quién quieres sorprender hoy?</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-brand-coral px-7 py-3.5 font-semibold shadow-lg hover:bg-brand-coral-dark"
            >
              Pedir por WhatsApp
            </a>
            <Link
              href="/"
              className="rounded-full border-2 border-white px-7 py-3.5 font-semibold hover:bg-white hover:text-brand-teal"
            >
              Ver catálogo
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
