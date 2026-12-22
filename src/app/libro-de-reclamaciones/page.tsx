import type { Metadata } from "next";
import { PROVIDER, RESPONSE_DAYS } from "@/lib/reclamos";
import ReclamoForm from "./ReclamoForm";

export const metadata: Metadata = {
  title: "Libro de Reclamaciones",
  description: "Libro de Reclamaciones virtual de Detalles Cusco, conforme al Código de Protección y Defensa del Consumidor.",
  alternates: { canonical: "/libro-de-reclamaciones" },
};

export default function LibroDeReclamacionesPage() {
  const providerLine = [
    PROVIDER.razonSocial || PROVIDER.nombreComercial,
    PROVIDER.ruc ? `RUC ${PROVIDER.ruc}` : "",
    PROVIDER.domicilio,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-3xl text-brand-teal">📕 Libro de Reclamaciones</h1>
      <p className="mt-2 text-sm text-foreground/70">
        Conforme a lo establecido en el Código de Protección y Defensa del Consumidor, esta institución cuenta con un
        Libro de Reclamaciones a tu disposición.
      </p>
      <div className="mt-4 rounded-lg bg-brand-neutral p-4 text-sm">
        <p>
          <strong>Proveedor:</strong> {providerLine}
          {PROVIDER.razonSocial && ` (nombre comercial: ${PROVIDER.nombreComercial})`}
        </p>
        <p className="mt-1">
          <strong>Fecha:</strong> se registra al enviar. Cada hoja recibe un número correlativo.
        </p>
      </div>

      <div className="mt-8 print:mt-0">
        <ReclamoForm provider={providerLine} />
      </div>

      <div className="mt-10 space-y-2 text-xs text-foreground/60 print:hidden">
        <p>
          * La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito
          previo para interponer una denuncia ante el Indecopi.
        </p>
        <p>
          * El proveedor deberá dar respuesta al reclamo o queja en un plazo no mayor a {RESPONSE_DAYS} días hábiles.
        </p>
        <p>
          * Tus datos se usan solo para atender este reclamo o queja, no se publican y se conservan el tiempo que exige
          la ley.
        </p>
      </div>
    </div>
  );
}
