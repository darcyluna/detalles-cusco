"use client";

import { useState } from "react";
import type { MiTarjeta } from "@/lib/tarjeta-pedido";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const MAX = 300;
const campo = "min-h-[50px] w-full rounded-xl border border-[#b9c8c5] bg-white px-3.5 text-base";
const caja = "grid gap-3 rounded-2xl bg-white p-4 shadow-[0_1px_6px_rgba(28,43,40,0.07)]";

export default function FormularioTarjeta({ tarjeta: t }: { tarjeta: MiTarjeta }) {
  const [mensaje, setMensaje] = useState(t.mensaje);
  const [avisar, setAvisar] = useState(Boolean(t.cumple));
  const [nombre, setNombre] = useState(t.cumple?.nombre ?? t.para);
  const [mes, setMes] = useState(t.cumple?.dia.slice(0, 2) ?? "");
  const [dia, setDia] = useState(t.cumple?.dia.slice(3) ?? "");
  const [estado, setEstado] = useState<"" | "revisar" | "enviando" | "lista">(t.enviada ? "lista" : "");
  const [error, setError] = useState("");

  function revisar(e: React.FormEvent) {
    e.preventDefault();
    if (!mensaje.trim()) return setError("Escribe tu mensaje.");
    if (avisar && (!nombre.trim() || !dia || !mes)) return setError("Completa el nombre, el día y el mes del cumpleaños.");
    setError("");
    setEstado("revisar");
    window.scrollTo(0, 0);
  }

  async function guardar() {
    setEstado("enviando");
    setError("");
    try {
      const res = await fetch(`/api/mi-tarjeta/${t.code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mensaje,
          cumple: avisar ? { nombre, dia: `${mes}-${dia}`, acepta: true } : null,
        }),
      });
      if (res.ok) {
        setEstado("lista");
        window.scrollTo(0, 0);
        return;
      }
      setError(((await res.json()) as { error?: string }).error ?? "No se pudo guardar. Intenta otra vez.");
    } catch {
      setError("Sin conexión. Intenta otra vez.");
    }
    setEstado("revisar");
  }

  if (t.cerrada || estado === "lista") {
    const archivos = `Hola${t.cliente ? `, soy ${t.cliente}` : ""}. Aquí les mando mi video, audio, fotos o enlace para la tarjeta del pedido ${t.pedido}.`;
    return (
      <div className="mt-5 grid gap-5 text-center">
        <div>
          <h1 className="font-display text-2xl text-brand-teal">{t.cerrada ? "Tu tarjeta ya está impresa" : "¡Ya tenemos tu mensaje!"}</h1>
          <p className="mt-1.5 text-foreground/70">
            {t.cerrada ? "Si necesitas un cambio, escríbenos por WhatsApp." : "Nosotros preparamos la tarjeta y va con tu regalo."}
          </p>
        </div>
        {!t.cerrada && (
          <>
            <div className={caja}>
              <p className="font-semibold">¿Quieres sumar un video, tu voz o fotos?</p>
              <a
                href={buildWhatsAppLink(archivos)}
                target="_blank"
                rel="noopener noreferrer"
                className="grid min-h-[50px] place-content-center rounded-[14px] bg-brand-teal px-4 font-semibold text-white"
              >
                Mandarlo por WhatsApp
              </a>
            </div>
            <button onClick={() => setEstado("")} className="min-h-[50px] rounded-[14px] bg-brand-teal-light font-semibold text-brand-teal">
              Cambiar mi mensaje
            </button>
          </>
        )}
      </div>
    );
  }

  if (estado === "revisar" || estado === "enviando") {
    return (
      <div className="mt-5 grid gap-5">
        <div className="text-center">
          <h1 className="font-display text-2xl text-brand-teal">Revisa tu mensaje</h1>
          <p className="mt-1.5 text-foreground/70">Mira bien los nombres. Así lo vamos a imprimir.</p>
        </div>
        <p className={`${caja} whitespace-pre-wrap break-words text-lg`}>{mensaje.trim()}</p>
        {error && <p role="alert" className="text-center font-medium text-brand-coral-dark">{error}</p>}
        <div className="grid gap-3">
          <button
            onClick={guardar}
            disabled={estado === "enviando"}
            className="min-h-[54px] rounded-[14px] bg-brand-teal text-lg font-semibold text-white disabled:opacity-60"
          >
            {estado === "enviando" ? "Guardando..." : "Está bien, guardar"}
          </button>
          <button
            onClick={() => setEstado("")}
            disabled={estado === "enviando"}
            className="min-h-[50px] rounded-[14px] bg-brand-teal-light font-semibold text-brand-teal"
          >
            Corregir
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={revisar} className="mt-5 grid gap-5">
      <h1 className="text-center font-display text-2xl text-brand-teal">
        {t.cliente ? `${t.cliente}, deja tu mensaje` : "Deja tu mensaje"}
        {t.para && ` para ${t.para}`}
      </h1>

      <div className={caja}>
        <label className="grid gap-1.5 font-semibold">
          Tu mensaje para la tarjeta
          <textarea
            rows={4}
            maxLength={MAX}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Escribe lo que sientes"
            className={`${campo} py-3 font-normal`}
          />
        </label>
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

      {error && <p role="alert" className="text-center font-medium text-brand-coral-dark">{error}</p>}
      <button className="min-h-[54px] rounded-[14px] bg-brand-teal text-lg font-semibold text-white">Revisar mi mensaje</button>
    </form>
  );
}
