import Link from "next/link";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type Props = {
  kicker: string;
  title: string;
  intro: string;
  steps: { title: string; text: string }[];
  stepsTitle: string;
  points: string[];
  pointsTitle: string;
  whatsappMessage: string;
  ctaLabel: string;
};

/** Plantilla de landing para búsquedas en Google (empresas, envíos desde otra ciudad). */
export default function LandingPage(p: Props) {
  const wa = buildWhatsAppLink(p.whatsappMessage);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-coral-light via-brand-cream to-brand-teal-light">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral">{p.kicker}</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl text-brand-teal">{p.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-foreground/70 leading-relaxed">{p.intro}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full bg-brand-coral px-7 py-3.5 font-semibold text-white shadow-lg hover:bg-brand-coral-dark">
              {p.ctaLabel}
            </a>
            <Link href="/" className="rounded-full border-2 border-brand-teal bg-white/70 px-7 py-3.5 font-semibold text-brand-teal hover:bg-brand-teal hover:text-white">
              Ver catálogo
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-center font-display text-3xl text-brand-teal">{p.stepsTitle}</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {p.steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-brand-teal/10 bg-white p-5 shadow-sm">
              <p className="font-display text-3xl font-bold text-brand-coral">{i + 1}</p>
              <p className="mt-2 font-semibold text-brand-teal">{s.title}</p>
              <p className="mt-1 text-sm text-foreground/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-brand-teal-light/60 py-14">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="font-display text-2xl text-brand-teal">{p.pointsTitle}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-foreground/80">
            {p.points.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-foreground/70">
            Revisa tarifas y cobertura en{" "}
            <Link href="/envios-y-garantia" className="font-semibold text-brand-coral hover:underline">
              Envíos, pagos y reclamos
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
