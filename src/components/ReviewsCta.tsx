import { GOOGLE_REVIEW_URL } from "@/lib/site";

/** Botón para pedir reseñas en Google. Se oculta mientras no exista el Perfil de Empresa. */
export default function ReviewsCta() {
  if (!GOOGLE_REVIEW_URL) return null;
  return (
    <section className="bg-brand-cream py-12">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <h2 className="font-display text-2xl text-brand-teal">¿Ya recibiste tu detalle?</h2>
        <p className="mt-2 text-foreground/70">
          Tu reseña en Google ayuda a que más personas en Cusco nos encuentren. Te toma un minuto.
        </p>
        <a
          href={GOOGLE_REVIEW_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex rounded-full bg-brand-teal px-7 py-3.5 font-semibold text-white shadow hover:bg-brand-teal-dark"
        >
          Déjanos tu reseña en Google
        </a>
      </div>
    </section>
  );
}
