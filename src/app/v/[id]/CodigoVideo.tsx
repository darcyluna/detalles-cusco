"use client";

import { useState } from "react";

export default function CodigoVideo({ id, pista }: { id: string; pista: string }) {
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [video, setVideo] = useState<{ embed: string; video: string } | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (codigo.length !== 6) {
      setError("Son 6 números, por ejemplo 150398.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      const res = await fetch(`/api/v/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo }),
      });
      const data = (await res.json()) as { embed?: string; video?: string; error?: string };
      if (res.ok && data.embed && data.video) setVideo({ embed: data.embed, video: data.video });
      else setError(data.error ?? "No se pudo abrir el video. Intenta de nuevo.");
    } catch {
      setError("Sin conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  if (video) {
    return (
      <div className="mt-6 w-full">
        <h1 className="font-display text-2xl text-brand-teal">Un video para ti 💌</h1>
        <div className="mt-4 aspect-[9/16] w-full overflow-hidden rounded-2xl bg-black">
          <iframe
            src={video.embed}
            title="Video de tu tarjeta"
            className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
        <a href={video.video} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-brand-teal underline">
          ¿No se ve? Ábrelo en YouTube
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-6 w-full">
      <h1 className="font-display text-2xl text-brand-teal">Alguien te dejó un video 💌</h1>
      <p className="mt-2 text-foreground/70">Para verlo, escribe la contraseña de 6 números. Solo tú la sabes.</p>
      {pista && <p className="mt-4 rounded-2xl bg-brand-neutral px-4 py-3 text-lg text-brand-teal">💡 {pista}</p>}
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        maxLength={6}
        value={codigo}
        onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
        aria-label="Contraseña de 6 números"
        placeholder="••••••"
        className="mt-5 w-full rounded-2xl border border-foreground/15 bg-white px-4 py-4 text-center text-3xl tracking-[0.4em] outline-none focus:border-brand-teal"
      />
      <p className="mt-2 text-sm text-foreground/55">Si es una fecha: día, mes y año con 2 números cada uno. Ej.: 15 de marzo de 1998 = 150398</p>
      {error && <p className="mt-3 text-sm text-brand-coral">{error}</p>}
      <button
        type="submit"
        disabled={enviando}
        className="mt-4 w-full rounded-[14px] bg-brand-teal px-4 py-4 text-lg font-semibold text-white disabled:opacity-60"
      >
        {enviando ? "Abriendo..." : "Ver mi video"}
      </button>
    </form>
  );
}
