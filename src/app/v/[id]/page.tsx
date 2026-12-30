import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { estadoTarjeta } from "@/lib/tarjeta-video";
import CodigoVideo from "./CodigoVideo";

export const metadata: Metadata = {
  title: "Un video para ti",
  robots: { index: false, follow: false },
};

/** La tarjeta es un regalo: sin cabecera, pie ni botones de la tienda, solo el logo y el video. */
const ocultarTienda = `
  body:has([data-tarjeta-video]) > header,
  body:has([data-tarjeta-video]) > footer,
  body:has([data-tarjeta-video]) > a,
  body:has([data-tarjeta-video]) > div,
  body:has([data-tarjeta-video]) > aside,
  body:has([data-tarjeta-video]) > button { display: none !important; }
`;

export default function TarjetaVideoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div data-tarjeta-video className="mx-auto flex min-h-[85vh] max-w-md flex-col items-center px-4 py-8 text-center">
      <style>{ocultarTienda}</style>
      <Image src="/logo-detalles-cusco.png" alt="Detalles Cusco" width={96} height={96} className="h-auto w-24" priority />
      <Suspense fallback={<p className="mt-6 text-foreground/60">Cargando...</p>}>
        <Contenido params={params} />
      </Suspense>
    </div>
  );
}

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { estado, pista } = await estadoTarjeta(id);
  if (estado !== "activa") {
    return (
      <div className="mt-6">
        <h1 className="font-display text-2xl text-brand-teal">
          {estado === "vencida" ? "Este video ya no está disponible" : "No encontramos esta tarjeta"}
        </h1>
        <p className="mt-2 text-foreground/60">Los videos de nuestras tarjetas se guardan por 30 días. Gracias por elegirnos 🌸</p>
      </div>
    );
  }
  return <CodigoVideo id={id} pista={pista} />;
}
