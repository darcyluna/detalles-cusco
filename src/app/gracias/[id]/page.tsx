import type { Metadata } from "next";
import { Suspense } from "react";
import PaginaRegalo from "@/components/PaginaRegalo";
import { buscarGracias } from "@/lib/tarjeta-pedido";
import FormularioGracias from "./FormularioGracias";

export const metadata: Metadata = {
  title: "Da las gracias",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function GraciasPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PaginaRegalo>
      <Suspense fallback={<p className="mt-6 text-center text-foreground/60">Cargando...</p>}>
        <Contenido params={params} />
      </Suspense>
    </PaginaRegalo>
  );
}

/** Nunca dice quién envió el regalo: puede ser sorpresa. */
async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await buscarGracias(id);
  if (!t) {
    return (
      <div className="mt-6 text-center">
        <h1 className="font-display text-2xl text-brand-teal">No encontramos esta tarjeta</h1>
        <p className="mt-2 text-foreground/65">Escanea otra vez el código de tu tarjeta.</p>
      </div>
    );
  }
  return <FormularioGracias id={id} gracias={t.thanks} flor={t.flower} />;
}
