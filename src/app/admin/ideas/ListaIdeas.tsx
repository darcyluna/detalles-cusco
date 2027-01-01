"use client";

import { useState } from "react";
import type { EstadoIdea, Idea } from "@/lib/ideas";

const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const corta = (f: string) => `${Number(f.slice(8))} ${MES[Number(f.slice(5, 7)) - 1]}`;

type Grupo = "ahora" | "atrasada" | "luego" | "cerrada";

function grupo(i: Idea, hoy: string): Grupo {
  if (i.estado === "hecha" || i.estado === "descartada") return "cerrada";
  if (i.fin < hoy) return "atrasada";
  return i.inicio <= hoy || i.estado === "en_marcha" ? "ahora" : "luego";
}

/** Un paso lleva al otro: así recorre el cliente todo el negocio. */
const CAMINO = ["Nos conocen", "Nos compran", "Escriben su tarjeta", "El pedido sale", "El regalo llega", "Dan las gracias y opinan", "Vuelven a comprar"];

type Vista = "ahora" | "camino";

const boton = "min-h-[46px] rounded-[14px] px-4 font-semibold disabled:opacity-60";

export default function ListaIdeas({ ideas: iniciales, hoy }: { ideas: Idea[]; hoy: string }) {
  const [ideas, setIdeas] = useState(iniciales);
  const [error, setError] = useState("");
  const [vista, setVista] = useState<Vista>("ahora");

  async function cambiar(codigo: string, cambio: Partial<Idea>) {
    const antes = ideas;
    setError("");
    setIdeas(ideas.map((i) => (i.codigo === codigo ? { ...i, ...cambio } : i)));
    const res = await fetch(`/api/admin/ideas/${codigo}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cambio),
    }).catch(() => null);
    if (!res?.ok) {
      setIdeas(antes);
      setError(res?.status === 401 ? "Tu sesión se cerró. Entra otra vez al panel." : "No se guardó. Revisa tu internet e intenta otra vez.");
    }
  }

  const visibles = vista === "camino" ? ideas : ideas.filter((i) => ["ahora", "atrasada"].includes(grupo(i, hoy)));
  return (
    <div className="grid gap-7">
      {error && <p role="alert" className="sticky top-2 z-10 rounded-xl bg-brand-coral px-4 py-3 font-medium text-white">{error}</p>}
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Qué ideas ver">
        {([["ahora", "Toca ahora"], ["camino", "Todo el camino"]] as [Vista, string][]).map(([v, t]) => (
          <button
            key={v}
            aria-pressed={vista === v}
            onClick={() => setVista(v)}
            className={`min-h-[46px] rounded-full border font-medium ${vista === v ? "border-brand-teal bg-brand-teal text-white" : "border-[#d9e2e0] bg-white"}`}
          >
            {t}
          </button>
        ))}
      </div>
      {!visibles.length && <p className="text-center">No hay ideas para hoy. Mira todo el camino.</p>}
      {CAMINO.map((titulo, n) => {
        const lista = visibles.filter((i) => i.etapa === n + 1);
        if (!lista.length) return null;
        return (
          <section key={titulo} aria-label={titulo}>
            <h2 className="mb-3 flex items-center gap-2.5 text-lg font-semibold text-brand-teal">
              <span className="grid h-8 w-8 flex-none place-content-center rounded-full bg-brand-teal text-base text-white">{n + 1}</span>
              {titulo}
            </h2>
            <div className="grid gap-3">
              {lista.map((i) => (
                <Tarjeta key={i.codigo} idea={i} atrasada={grupo(i, hoy) === "atrasada"} cambiar={(c) => cambiar(i.codigo, c)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Tarjeta({ idea: i, atrasada, cambiar }: { idea: Idea; atrasada: boolean; cambiar: (c: Partial<Idea>) => void }) {
  const [resultado, setResultado] = useState(i.resultado);
  const cerrada = i.estado === "hecha" || i.estado === "descartada";
  const poner = (estado: EstadoIdea) => cambiar({ estado });
  return (
    <details className="rounded-2xl bg-white p-4 shadow-[0_1px_5px_rgba(28,43,40,0.07)]" data-idea={i.codigo}>
      <summary className="cursor-pointer list-none">
        <span className="flex items-baseline justify-between gap-3 text-sm text-foreground/65">
          <span className={atrasada ? "font-semibold text-brand-coral-dark" : ""}>{atrasada ? "Pasó su fecha: " : ""}{corta(i.inicio)} al {corta(i.fin)}</span>
          <span>{i.estado === "descartada" ? "No va" : i.estado === "hecha" ? "Hecha" : `${i.hechos.length} de ${i.pasos.length} pasos`}</span>
        </span>
        <span className="mt-1 block text-base font-semibold">{i.titulo}</span>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#e6eceb]" aria-hidden>
          <span className="block h-full bg-brand-teal" style={{ width: `${i.estado === "hecha" ? 100 : (i.hechos.length / i.pasos.length) * 100}%` }} />
        </span>
      </summary>

      <div className="mt-4 grid gap-4 text-[15px]">
        <ul className="grid">
          {i.pasos.map((p, n) => {
            const hecho = i.hechos.includes(n);
            return (
              <li key={n}>
                <label className="flex min-h-[44px] items-center gap-3 py-1">
                  <input
                    type="checkbox"
                    className="h-6 w-6 flex-none accent-[#015758]"
                    checked={hecho}
                    onChange={() => {
                      const hechos = hecho ? i.hechos.filter((x) => x !== n) : [...i.hechos, n];
                      cambiar(i.estado === "por_empezar" && hechos.length ? { hechos, estado: "en_marcha" } : { hechos });
                    }}
                  />
                  <span className={hecho ? "text-foreground/55 line-through" : ""}>{p}</span>
                </label>
              </li>
            );
          })}
        </ul>
        <dl className="grid gap-1.5">
          <div><dt className="inline font-semibold">Meta: </dt><dd className="inline">{i.meta}</dd></div>
          <div><dt className="inline font-semibold">Quién: </dt><dd className="inline">{i.quien}</dd></div>
          <div><dt className="inline font-semibold">Costo: </dt><dd className="inline">{i.costo}</dd></div>
          {i.cuidado && <div><dt className="inline font-semibold">Cuidado: </dt><dd className="inline">{i.cuidado}</dd></div>}
          {i.mensaje && <div><dt className="inline font-semibold">Mensaje: </dt><dd className="inline">«{i.mensaje}»</dd></div>}
          <div><dt className="inline font-semibold">Por qué: </dt><dd className="inline">{i.porque}</dd></div>
        </dl>
        <div className="grid grid-cols-2 gap-2">
          {[["inicio", "Empieza"], ["fin", "Termina"]].map(([k, t]) => (
            <label key={k} className="text-sm font-medium">
              {t}
              <input
                type="date"
                value={i[k as "inicio" | "fin"]}
                onChange={(e) => e.target.value && cambiar({ [k]: e.target.value })}
                className="mt-1 block min-h-[46px] w-full min-w-0 rounded-xl border border-[#b9c8c5] bg-white px-3 text-base"
              />
            </label>
          ))}
        </div>
        <label className="text-sm font-medium">
          Resultado
          <textarea
            rows={2}
            maxLength={600}
            value={resultado}
            onChange={(e) => setResultado(e.target.value)}
            onBlur={() => resultado.trim() !== i.resultado && cambiar({ resultado: resultado.trim() })}
            placeholder="¿Cuántos pedidos trajo?"
            className="mt-1 block w-full rounded-xl border border-[#b9c8c5] bg-white px-3 py-2 text-base"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {i.estado === "por_empezar" && <button className={`${boton} bg-brand-teal text-white`} onClick={() => poner("en_marcha")}>Empezar</button>}
          {i.estado === "en_marcha" && <button className={`${boton} bg-brand-teal text-white`} onClick={() => poner("hecha")}>Terminada</button>}
          {!cerrada && <button className={`${boton} bg-brand-teal-light text-brand-teal`} onClick={() => poner("descartada")}>No va</button>}
          {cerrada && <button className={`${boton} bg-brand-teal-light text-brand-teal`} onClick={() => poner("en_marcha")}>Volver a abrir</button>}
        </div>
      </div>
    </details>
  );
}
