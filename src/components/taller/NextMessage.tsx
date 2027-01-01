"use client";

import { useEffect, useState } from "react";
import { siguienteMensaje } from "@/lib/mensajes-pedido";
import type { TallerOrder } from "@/lib/taller";
import { link, phoneDigits, sendJson, soft, teal } from "./ui";

/** El mensaje que le toca ahora al cliente, ya escrito. Al marcarlo aparece el que sigue. */
export default function NextMessage({ order: o, onChanged }: { order: TallerOrder; onChanged: (message: string) => Promise<void> }) {
  const m = siguienteMensaje(o);
  const [photo, setPhoto] = useState<File | null>(null);
  const [opened, setOpened] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const src = m?.foto;

  // La foto se baja antes: el celular solo deja compartir justo después del toque.
  useEffect(() => {
    if (!src || !navigator.canShare) return;
    let alive = true;
    fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => {
        const file = new File([b], "detalles-cusco.jpg", { type: b.type });
        if (alive && navigator.canShare({ files: [file] })) setPhoto(file);
      })
      .catch(() => {});
    return () => {
      alive = false;
      setPhoto(null);
    };
  }, [src]);

  if (!m) return null;

  async function done() {
    setBusy(true);
    setError("");
    const res = await sendJson(`/api/taller/pedidos/${o.id}`, "PATCH", { action: "mensaje", paso: m!.paso });
    if (res.ok) await onChanged("Mensaje anotado.");
    else setError(String(res.data.error ?? "No se pudo anotar."));
    setBusy(false);
  }

  return (
    <div className="grid gap-2 rounded-xl bg-brand-teal-light p-3 text-sm" data-mensaje={m.paso}>
      <p className="font-semibold text-brand-teal">Siguiente mensaje: {m.titulo.toLowerCase()}</p>
      <p className="whitespace-pre-line break-words rounded-lg bg-white px-3 py-2">{m.texto}</p>
      {photo && (
        <button
          className={teal}
          onClick={() => navigator.share({ files: [photo], text: m.texto }).then(() => setOpened(m.paso), () => {})}
        >
          Mandar con la foto
        </button>
      )}
      <a
        className={photo ? soft : teal}
        target="_blank"
        rel="noopener noreferrer"
        href={`https://wa.me/${phoneDigits(o.customerPhone)}?text=${encodeURIComponent(m.texto)}`}
        onClick={() => setOpened(m.paso)}
      >
        {photo ? "Mandar solo el texto" : "Mandar por WhatsApp"}
      </a>
      <button className={opened === m.paso ? soft : `${link} justify-self-start`} disabled={busy} onClick={done}>
        Ya lo mandé
      </button>
      {error && <p role="alert" className="font-medium text-brand-coral-dark">{error}</p>}
    </div>
  );
}
