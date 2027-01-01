"use client";

import Image from "next/image";
import { useState } from "react";
import { FLORES } from "@/lib/flores";

export default function FormularioGracias({ id, gracias, flor }: { id: string; gracias: string; flor: string }) {
  const [texto, setTexto] = useState(gracias);
  const [elegida, setElegida] = useState(flor);
  const [estado, setEstado] = useState<"" | "enviando" | "lista">("");
  const [error, setError] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    setError("");
    try {
      const res = await fetch(`/api/gracias/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gracias: texto, flor: elegida }),
      });
      if (res.ok) {
        setEstado("lista");
        window.scrollTo(0, 0);
        return;
      }
      setError(((await res.json()) as { error?: string }).error ?? "No se pudo enviar. Intenta otra vez.");
    } catch {
      setError("Sin conexión. Intenta otra vez.");
    }
    setEstado("");
  }

  if (estado === "lista") {
    return (
      <div className="mt-8 text-center">
        <p className="text-5xl" aria-hidden>🌸</p>
        <h1 className="mt-3 font-display text-2xl text-brand-teal">¡Gracias a ti!</h1>
        <p className="mt-2 text-foreground/70">Se lo haremos llegar a quien te mandó este detalle.</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-5 grid gap-6">
      <div className="text-center">
        <h1 className="font-display text-2xl text-brand-teal">Alguien pensó en ti 💐</h1>
        <p className="mt-1.5 text-foreground/70">Dale las gracias. Nosotros se lo hacemos llegar.</p>
      </div>
      <textarea
        aria-label="Tu mensaje de agradecimiento"
        rows={4}
        maxLength={300}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Escribe tus gracias"
        className="w-full rounded-2xl border border-[#b9c8c5] bg-white px-4 py-3 text-base"
      />
      <fieldset>
        <legend className="mb-3 w-full text-center font-display text-xl text-brand-teal">¿Cuál es tu flor favorita?</legend>
        <div className="grid grid-cols-2 gap-3">
          {FLORES.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={elegida === f.id}
              onClick={() => setElegida(elegida === f.id ? "" : f.id)}
              className={`overflow-hidden rounded-2xl border-[3px] bg-white text-center ${elegida === f.id ? "border-brand-teal" : "border-transparent shadow-[0_1px_6px_rgba(28,43,40,0.09)]"}`}
            >
              <span className="relative block aspect-[4/3]">
                <Image src={f.foto} alt="" fill sizes="200px" className="object-cover" />
              </span>
              <span className="flex min-h-[44px] items-center justify-center px-2 font-medium">
                {elegida === f.id && "✓ "}
                {f.nombre}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-sm text-foreground/65">
          Solo se la contamos a quien te mandó este detalle. No te enviaremos publicidad.
        </p>
      </fieldset>
      {error && <p role="alert" className="text-center font-medium text-brand-coral-dark">{error}</p>}
      <button disabled={estado === "enviando"} className="min-h-[54px] rounded-[14px] bg-brand-teal text-lg font-semibold text-white disabled:opacity-60">
        {estado === "enviando" ? "Enviando..." : "Enviar"}
      </button>
    </form>
  );
}
