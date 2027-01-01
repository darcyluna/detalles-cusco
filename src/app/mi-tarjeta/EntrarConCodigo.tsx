"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function EntrarConCodigo({ falla = false }: { falla?: boolean }) {
  const router = useRouter();
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState(falla ? "No encontramos ese código. Revísalo y prueba otra vez." : "");

  return (
    <form
      className="mt-6 grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const limpio = codigo.replace(/[^A-Z0-9]/g, "");
        if (limpio.length !== 8) setError("El código tiene 8 letras y números, por ejemplo ABCD-2345.");
        else router.push(`/mi-tarjeta/${limpio}`);
      }}
    >
      <input
        aria-label="Código de compra"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={9}
        placeholder="ABCD-2345"
        value={codigo}
        onChange={(e) => {
          const l = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
          setCodigo(l.length > 4 ? `${l.slice(0, 4)}-${l.slice(4)}` : l);
          setError("");
        }}
        className="min-h-[60px] w-full rounded-2xl border border-[#b9c8c5] bg-white text-center text-2xl tracking-[0.18em]"
      />
      {error && <p role="alert" className="text-center text-sm font-medium text-brand-coral-dark">{error}</p>}
      <button className="min-h-[52px] rounded-[14px] bg-brand-teal font-semibold text-white">Abrir mi tarjeta</button>
    </form>
  );
}
