import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BUSINESS_NAME, BUSINESS_ADDRESS } from "@/lib/business";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { TIKTOK_URL, INSTAGRAM_URL, FACEBOOK_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nosotros: florería cusqueña de detalles hechos a mano",
  description:
    "Conoce a Detalles Cusco: flores y regalos armados a mano y entregados en Cusco en 1 hora. Nuestra misión, visión y valores.",
  alternates: { canonical: "/nosotros" },
};

const EPISODES = [
  { day: "18 dic", title: "Nuestra misión" },
  { day: "19 dic", title: "Puntualidad" },
  { day: "20 dic", title: "Cariño en el detalle" },
  { day: "21 dic", title: "Honestidad" },
  { day: "22 dic", title: "Cercanía" },
  { day: "23 dic", title: "Creatividad" },
  { day: "24 dic", title: "Nuestra visión" },
  { day: "25 dic", title: "Detrás de cámaras" },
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

      <section className="mx-auto max-w-5xl px-4 py-14">
        <div className="text-center">
          <h2 className="font-display text-3xl text-brand-teal">Serie &quot;Así somos&quot;</h2>
          <p className="mx-auto mt-3 max-w-2xl text-foreground/70">
            8 videos cortos, uno por día del 18 al 25 de diciembre a las 8:30 p. m., con historias
            reales de nuestro equipo. Míralos en TikTok con #asisomosdetallescusco.
          </p>
        </div>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EPISODES.map((e, i) => (
            <li key={e.title} className="rounded-2xl border border-brand-teal/10 bg-white p-4">
              <p className="text-xs font-semibold text-brand-coral">Episodio {i + 1} · {e.day}</p>
              <p className="mt-1 font-semibold text-brand-teal">{e.title}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-semibold">
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-brand-teal px-6 py-3 text-white hover:bg-brand-teal-dark">
            Ver en TikTok
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-brand-teal px-6 py-3 text-brand-teal hover:bg-brand-teal hover:text-white">
            Instagram
          </a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-brand-teal px-6 py-3 text-brand-teal hover:bg-brand-teal hover:text-white">
            Facebook
          </a>
        </div>
        <p className="mt-4 text-center text-xs text-foreground/50">
          La serie la presenta Zoe, nuestro personaje virtual: contenido generado por IA.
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
