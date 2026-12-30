"use client";

import { useState } from "react";

export default function ClaveGenerador({ clave }: { clave: string }) {
  const [ver, setVer] = useState(false);
  const [copiada, setCopiada] = useState(false);
  return (
    <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <p className="break-all rounded-xl bg-brand-neutral px-3 py-3 font-mono text-sm">{ver ? clave : "•".repeat(24)}</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => setVer((v) => !v)} className="flex-1 rounded-[14px] border border-brand-teal px-3 py-3 font-semibold text-brand-teal">
          {ver ? "Ocultar" : "Ver"}
        </button>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(clave);
            setCopiada(true);
            setTimeout(() => setCopiada(false), 2000);
          }}
          className="flex-1 rounded-[14px] bg-brand-teal px-3 py-3 font-semibold text-white"
        >
          {copiada ? "¡Copiada!" : "Copiar clave"}
        </button>
      </div>
    </div>
  );
}
