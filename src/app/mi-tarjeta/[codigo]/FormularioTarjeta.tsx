"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { MiTarjeta } from "@/lib/tarjeta-pedido";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const MAX = 300;
const campo = "min-h-[50px] w-full rounded-xl border border-[#b9c8c5] bg-white px-3.5 text-base";
const caja = "grid gap-3 rounded-2xl bg-white p-4 shadow-[0_1px_6px_rgba(28,43,40,0.07)]";

/** Cómo va a quedar impresa: mismo fondo y misma letra que el generador del taller. */
function VistaPrevia({ mensaje, color }: { mensaje: string; color: "rosado" | "azul" }) {
  const hueco = useRef<HTMLDivElement>(null);
  const texto = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const h = hueco.current!;
    const t = texto.current!;
    for (let s = 5.3; s >= 2; s -= 0.2) {
      t.style.fontSize = `${s}cqw`;
      if (t.scrollHeight <= h.clientHeight && t.scrollWidth <= h.clientWidth) break;
    }
  }, [mensaje]);
  return (
    <div className="relative aspect-[10/7] w-full overflow-hidden rounded-2xl shadow-[0_3px_14px_rgba(60,30,30,0.18)]" style={{ containerType: "inline-size" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/tarjeta/${color}.webp`} alt="" className="absolute inset-0 h-full w-full" />
      <div ref={hueco} className="absolute left-[15%] top-[10.5%] flex h-[60%] w-[70%] items-center justify-center overflow-hidden">
        <p
          ref={texto}
          className="w-full whitespace-pre-wrap text-center italic leading-[1.17]"
          style={{ fontFamily: '"Times New Roman", serif', color: color === "azul" ? "#123f7a" : "#a00932", opacity: mensaje ? 1 : 0.45 }}
        >
          {mensaje || "Aquí va tu dedicatoria"}
        </p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-detalles-cusco.png" alt="" className="absolute bottom-[6%] left-[22%] w-[15%] mix-blend-multiply" />
    </div>
  );
}

export default function FormularioTarjeta({ tarjeta: t }: { tarjeta: MiTarjeta }) {
  const [mensaje, setMensaje] = useState(t.mensaje);
  const [color, setColor] = useState(t.color);
  const [avisar, setAvisar] = useState(Boolean(t.cumple));
  const [nombre, setNombre] = useState(t.cumple?.nombre ?? t.para);
  const [mes, setMes] = useState(t.cumple?.dia.slice(0, 2) ?? "");
  const [dia, setDia] = useState(t.cumple?.dia.slice(3) ?? "");
  const [conVideo, setConVideo] = useState(false);
  const [videoGuardado, setVideoGuardado] = useState(t.video);
  const [quitar, setQuitar] = useState(false);
  const [enlace, setEnlace] = useState("");
  const [clave, setClave] = useState("");
  const [pista, setPista] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "lista">("");
  const [error, setError] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    setError("");
    try {
      const res = await fetch(`/api/mi-tarjeta/${t.code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mensaje,
          color,
          cumple: avisar ? { nombre, dia: `${mes}-${dia}`, acepta: true } : null,
          video: conVideo ? { enlace, clave, pista } : null,
          quitarVideo: quitar,
        }),
      });
      if (res.ok) {
        if (conVideo) setVideoGuardado(true);
        else if (quitar) setVideoGuardado(false);
        setConVideo(false);
        setQuitar(false);
        setEstado("lista");
        window.scrollTo(0, 0);
        return;
      }
      setError(((await res.json()) as { error?: string }).error ?? "No se pudo guardar. Intenta otra vez.");
    } catch {
      setError("Sin conexión. Intenta otra vez.");
    }
    setEstado("");
  }

  if (t.cerrada || estado === "lista") {
    return (
      <div className="mt-5 grid gap-5 text-center">
        <div>
          <h1 className="font-display text-2xl text-brand-teal">{t.cerrada ? "Tu tarjeta ya está impresa" : "¡Tu tarjeta está lista!"}</h1>
          <p className="mt-1.5 text-foreground/70">
            {t.cerrada ? "Si necesitas un cambio, escríbenos por WhatsApp." : "La imprimimos y va con tu regalo."}
          </p>
        </div>
        <VistaPrevia mensaje={mensaje} color={color} />
        {!t.cerrada && (
          <button onClick={() => setEstado("")} className="min-h-[50px] rounded-[14px] bg-brand-teal-light font-semibold text-brand-teal">
            Cambiar algo
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-5 grid gap-5">
      <h1 className="text-center font-display text-2xl text-brand-teal">
        {t.cliente ? `${t.cliente}, escribe tu tarjeta` : "Escribe tu tarjeta"}
        {t.para && ` para ${t.para}`}
      </h1>

      <VistaPrevia mensaje={mensaje} color={color} />

      <div className={caja}>
        <label className="grid gap-1.5 font-semibold">
          Tu dedicatoria
          <textarea
            rows={4}
            maxLength={MAX}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Escribe lo que sientes"
            className={`${campo} py-3 font-normal`}
          />
        </label>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Color de la tarjeta">
          {(["rosado", "azul"] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 font-medium ${color === c ? "border-brand-teal" : "border-[#d9e2e0]"}`}
            >
              <span className="h-4 w-4 rounded-full" style={{ background: c === "azul" ? "#4a8fd8" : "#f58fb0" }} />
              {c === "azul" ? "Azul" : "Rosado"}
            </button>
          ))}
        </div>
      </div>

      <div className={caja}>
        <label className="flex min-h-[44px] items-center gap-3 font-semibold">
          <input type="checkbox" checked={avisar} onChange={(e) => setAvisar(e.target.checked)} className="h-6 w-6 flex-none accent-[#015758]" />
          Avísenme por WhatsApp 2 días antes de su cumpleaños
        </label>
        {avisar && (
          <>
            <input aria-label="Nombre de quien cumple años" placeholder="¿Quién cumple años?" maxLength={60} value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} />
            <div className="grid grid-cols-[1fr_2fr] gap-2">
              <select aria-label="Día" value={dia} onChange={(e) => setDia(e.target.value)} className={campo}>
                <option value="">Día</option>
                {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map((d) => (
                  <option key={d} value={d}>{Number(d)}</option>
                ))}
              </select>
              <select aria-label="Mes" value={mes} onChange={(e) => setMes(e.target.value)} className={campo}>
                <option value="">Mes</option>
                {MESES.map((m, i) => (
                  <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>
                ))}
              </select>
            </div>
            <p className="text-sm text-foreground/65">Lo usamos solo para este aviso. Puedes pedir que lo borremos cuando quieras.</p>
          </>
        )}
      </div>

      <div className={caja}>
        {videoGuardado && !conVideo ? (
          <>
            <p className="font-semibold">{quitar ? "El video se quitará al guardar." : "🎬 Tu tarjeta lleva un video."}</p>
            <div className="flex flex-wrap gap-x-5">
              <button type="button" className="min-h-[44px] font-semibold text-brand-teal underline" onClick={() => { setConVideo(true); setQuitar(false); }}>Cambiarlo</button>
              <button type="button" className="min-h-[44px] font-semibold text-brand-teal underline" onClick={() => setQuitar(!quitar)}>{quitar ? "Dejarlo" : "Quitarlo"}</button>
            </div>
          </>
        ) : (
          <label className="flex min-h-[44px] items-center gap-3 font-semibold">
            <input type="checkbox" checked={conVideo} onChange={(e) => setConVideo(e.target.checked)} className="h-6 w-6 flex-none accent-[#015758]" />
            Agregar un video con QR
          </label>
        )}
        {conVideo && (
          <>
            <input aria-label="Enlace del video de YouTube" type="url" inputMode="url" placeholder="Enlace de YouTube («No listado»)" value={enlace} onChange={(e) => setEnlace(e.target.value)} className={campo} />
            <input aria-label="Contraseña de 6 números" inputMode="numeric" placeholder="Contraseña: 6 números" value={clave} onChange={(e) => setClave(e.target.value.replace(/\D/g, "").slice(0, 6))} className={campo} />
            <input aria-label="Pista para adivinar la contraseña" placeholder="Pista, por ejemplo: tu cumpleaños" maxLength={60} value={pista} onChange={(e) => setPista(e.target.value)} className={campo} />
            <p className="text-sm text-foreground/65">La pista sale en la tarjeta. La contraseña, no. ¿No sabes subirlo? Mándanos tu video por WhatsApp.</p>
          </>
        )}
      </div>

      {error && <p role="alert" className="text-center font-medium text-brand-coral-dark">{error}</p>}
      <button disabled={estado === "enviando"} className="min-h-[54px] rounded-[14px] bg-brand-teal text-lg font-semibold text-white disabled:opacity-60">
        {estado === "enviando" ? "Guardando..." : "Guardar mi tarjeta"}
      </button>
    </form>
  );
}
