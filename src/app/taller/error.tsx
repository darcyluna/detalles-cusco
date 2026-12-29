"use client";

import { useEffect } from "react";
import TeamShell from "@/components/taller/TeamShell";
import { primary } from "@/components/taller/ui";

/** Si algo falla al abrir el taller, se muestra un botón para reintentar en vez del error. */
export default function TallerError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[taller]", error.digest ?? error.message);
  }, [error]);

  return (
    <TeamShell title="Taller">
      <p className="mb-4">No se pudo abrir el taller. Suele ser un corte de un momento.</p>
      <button className={primary} onClick={() => (reset(), window.location.reload())}>
        Volver a intentar
      </button>
    </TeamShell>
  );
}
