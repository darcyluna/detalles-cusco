import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BUSINESS_NAME, BUSINESS_ADDRESS } from "@/lib/business";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Nosotros: florería cusqueña de detalles hechos a mano",
  description:
    "Conoce a Detalles Cusco: flores y regalos armados a mano y entregados en Cusco en 1 hora. Nuestra misión, visión y valores.",
  alternates: { canonical: "/nosotros" },
};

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
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <Image
            src="/logo-detalles-cusco.png"
            alt={BUSINESS_NAME}
            width={120}
            height={120}
            className="mx-auto"
          />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">Nosotros</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl text-brand-teal">
            Tú pones el sentimiento, nosotros el detalle
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-foreground/70 leading-relaxed">
            Somos {BUSINESS_NAME}, una tienda cusqueña de flores y regalos. Armamos cada detalle a
            mano en nuestra tienda de {BUSINESS_ADDRESS} y lo entregamos con nuestro propio equipo.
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
