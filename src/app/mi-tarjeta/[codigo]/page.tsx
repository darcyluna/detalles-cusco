import type { Metadata } from "next";
import { Suspense } from "react";
import PaginaRegalo from "@/components/PaginaRegalo";
import { miTarjeta } from "@/lib/tarjeta-pedido";
import EntrarConCodigo from "../EntrarConCodigo";
import FormularioTarjeta from "./FormularioTarjeta";

export const metadata: Metadata = {
  title: "Tu tarjeta",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function MiTarjetaPage({ params }: { params: Promise<{ codigo: string }> }) {
  return (
    <PaginaRegalo>
      <Suspense fallback={<p className="mt-6 text-center text-foreground/60">Cargando...</p>}>
        <Contenido params={params} />
      </Suspense>
    </PaginaRegalo>
  );
}

async function Contenido({ params }: { params: Promise<{ codigo: string }> }) {
  const tarjeta = await miTarjeta((await params).codigo);
  if (!tarjeta) {
    return (
      <>
        <h1 className="mt-5 text-center font-display text-2xl text-brand-teal">Escribe tu tarjeta</h1>
        <EntrarConCodigo falla />
      </>
    );
  }
  return <FormularioTarjeta tarjeta={tarjeta} />;
}
