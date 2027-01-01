"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { trackEvent } from "@/components/Analytics";
import {
  ADORNOS, BASES, codificar, COLORES, decodificar, detalle, DISENO_INICIAL, FLORES, floresPrincipales, GRUPOS, LAZOS, MAX_FLORES, MIN_FLORES, PAPELES, PRECIO_PELUCHE,
  precioDiseno, type Diseno,
} from "@/lib/ramo";
import { guardarFoto } from "@/lib/ramo-foto";
import type { EscenaRamo, Vista } from "./escena";

export type PelucheOpcion = { n: number; slug: string; name: string };

const VISTAS: { id: Vista; nombre: string }[] = [
  { id: "frente", nombre: "Frente" }, { id: "arriba", nombre: "Arriba" }, { id: "abajo", nombre: "Abajo" }, { id: "lado", nombre: "Lado" }, { id: "atras", nombre: "Atrás" }, { id: "cerca", nombre: "De cerca" },
];
const PASOS = ["Tipo", "Flores", "Colores", "Peluche", "Adornos"] as const;

const IDEAS: { nombre: string; d: Partial<Diseno> }[] = [
  { nombre: "Rosas rojas", d: { flores: { rr: 20, nu: 2 }, base: "ramo", papel: "rj", papel2: "", lazo: "rj", borde: true } },
  { nombre: "Girasoles", d: { flores: { gi: 7, ab: 3 }, base: "caja", papel: "ne", papel2: "", lazo: "bl", borde: false } },
  { nombre: "Tonos pastel", d: { flores: { rs: 7, rb: 6, nu: 3 }, base: "ramo", papel: "ro", papel2: "bl", lazo: "ro", borde: true } },
  { nombre: "Primavera", d: { flores: { rf: 4, gi: 2, ls: 1, st: 2, as: 2 }, base: "bolso", papel: "li", papel2: "", lazo: "mo", borde: false } },
];

const soles = (n: number) => `S/ ${n.toFixed(2)}`;
const mayus = (s: string) => s[0].toUpperCase() + s.slice(1);

function Color({ nombre, color, activo, onClick }: { nombre: string; color: string; activo: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={activo} onClick={onClick} className="flex w-16 flex-col items-center gap-1 text-[12px]">
      <span className={`h-11 w-11 rounded-full border border-black/15 ${activo ? "ring-2 ring-brand-teal ring-offset-2 ring-offset-[#faf7f2]" : ""}`} style={{ background: color }} />
      <span className={activo ? "font-semibold text-brand-teal" : ""}>{mayus(nombre)}</span>
    </button>
  );
}
const REDONDO = "grid h-11 w-11 place-content-center rounded-full bg-[#faf7f2]/90 font-semibold text-brand-teal shadow";
const chip = (activo: boolean) =>
  `min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${activo ? "border-brand-teal bg-brand-teal text-white" : "border-[#d9e2e0] bg-white"}`;

export default function ArmaTuRamo({ peluches, codigo }: { peluches: PelucheOpcion[]; codigo?: string }) {
  const { addItem } = useCart();
  const [d, setD] = useState<Diseno>(() => {
    const leido = codigo ? decodificar(codigo) : null;
    return leido ? { ...leido, peluche: peluches.some((p) => p.n === leido.peluche) ? leido.peluche : 0 } : DISENO_INICIAL;
  });
  const [paso, setPaso] = useState<(typeof PASOS)[number]>("Tipo");
  const [grupo, setGrupo] = useState(GRUPOS[0]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "sin3d">("cargando");
  const [girando, setGirando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [verDetalle, setVerDetalle] = useState(false);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const vista3d = useRef<HTMLDivElement>(null);
  const escena = useRef<EscenaRamo | null>(null);

  const peluche = peluches.find((p) => p.n === d.peluche);
  const total = precioDiseno(d);
  const lineas = useMemo(() => detalle(d, peluche?.name), [d, peluche]);
  const cuantas = Object.values(d.flores).reduce((a, b) => a + b, 0);
  const faltan = MIN_FLORES - floresPrincipales(d);

  // La parte 3D pesa: se descarga sola después de que la página ya se ve.
  const inicial = useRef({ d, slug: peluche?.slug });
  useEffect(() => {
    let vivo = true;
    import("./escena").then(({ EscenaRamo }) => {
      if (!vivo || !lienzo.current) return;
      const e = new EscenaRamo(lienzo.current);
      e.alGirar = setGirando;
      e.armar(inicial.current.d, inicial.current.slug, true);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) e.girar(true);
      escena.current = e;
      setEstado("listo");
    }).catch((err) => { console.error("ramo 3D", err); if (vivo) setEstado("sin3d"); });
    return () => { vivo = false; escena.current?.destruir(); escena.current = null; };
  }, []);
  useEffect(() => {
    if (estado !== "listo") return;
    const t = setTimeout(() => escena.current?.armar(d, peluche?.slug), 60);
    return () => clearTimeout(t);
  }, [d, peluche, estado]);

  const cambia = useCallback((x: Partial<Diseno>) => { setAviso(""); setD((a) => ({ ...a, ...x })); }, []);
  function suma(id: string, n: number) {
    const f = FLORES.find((x) => x.id === id)!, hay = d.flores[id] ?? 0, nuevo = Math.max(0, Math.min(f.max, hay + n));
    if (n > 0 && cuantas + 1 > MAX_FLORES) return setAviso(`Hasta ${MAX_FLORES} flores por ramo. Para uno más grande, escríbenos por WhatsApp.`);
    if (n > 0 && nuevo === hay) return setAviso(`Hasta ${f.max} ${f.plural} por ramo.`);
    const flores = { ...d.flores, [id]: nuevo };
    if (!nuevo) delete flores[id];
    cambia({ flores });
  }
  function ponBase(id: string) {
    const b = BASES.find((x) => x.id === id)!;
    cambia({ base: id, papel: b.colores.includes(d.papel) ? d.papel : b.colores[0], papel2: id === "ramo" ? d.papel2 : "", adornos: id === "ramo" ? d.adornos : d.adornos.filter((a) => a !== "per") });
  }

  function irA(p: (typeof PASOS)[number]) {
    setPaso(p); setAviso("");
    // en el celular, cada parte empieza desde arriba, justo debajo del ramo
    const inicio = (vista3d.current?.parentElement?.getBoundingClientRect().top ?? 0) + window.scrollY;
    if (window.innerWidth < 768 && window.scrollY > inicio) window.scrollTo(0, inicio);
  }
  function agregar() {
    if (faltan > 0) { setPaso("Flores"); setAviso(`Agrega ${faltan} ${faltan === 1 ? "flor" : "flores"} más para armar tu ramo.`); return; }
    const slug = codificar(d);
    if (escena.current) guardarFoto(slug, escena.current.foto());
    addItem(slug);
    trackEvent("add_to_cart", { item_id: "ramo-personalizado", value: total, currency: "PEN" });
  }
  async function compartir() {
    const url = `${location.origin}/personalizado?r=${codificar(d)}`;
    try {
      if (navigator.share) await navigator.share({ title: "Mi ramo en Detalles Cusco", url });
      else { await navigator.clipboard.writeText(url); setAviso("Enlace copiado. Quien lo abra verá tu ramo en 3D."); }
    } catch {}
  }

  const base = BASES.find((b) => b.id === d.base)!;
  return (
    <div className="mx-auto max-w-6xl px-0 pb-28 md:px-4 md:pb-10 md:pt-4 lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-6">
      {/* Vista 3D: queda fija mientras se eligen las piezas */}
      <div ref={vista3d} className="sticky top-0 z-[41] bg-[#faf7f2] md:top-[130px] md:z-30 lg:self-start">
        <h1 className="sr-only">Arma tu ramo en 3D</h1>
        <div className="relative h-[40svh] min-h-[250px] overflow-hidden bg-[#f1e9de] md:rounded-[18px] md:h-[48svh] lg:h-[calc(100svh-160px)] lg:min-h-[460px]">
          <canvas ref={lienzo} className="block h-full w-full touch-none" role="img" aria-label="Tu ramo en 3D. Arrastra para girarlo y pellizca para acercarlo." />
          {estado === "cargando" && <p className="absolute inset-0 grid place-content-center text-sm text-brand-teal">Preparando tu ramo en 3D…</p>}
          {estado === "sin3d" && <p className="absolute inset-0 grid place-content-center px-8 text-center text-sm">Tu celular no pudo mostrar el 3D. Igual puedes elegir tus flores y pedirlo.</p>}
          {estado === "listo" && (
            <>
              <div className="absolute right-2 top-2 flex flex-col gap-1.5">
                <button type="button" aria-label="Acercar" onClick={() => escena.current?.zoom(0.72)} className={`${REDONDO} text-xl`}>+</button>
                <button type="button" aria-label="Alejar" onClick={() => escena.current?.zoom(1.38)} className={`${REDONDO} text-xl`}>−</button>
                <button type="button" aria-label={girando ? "Parar el giro" : "Girar solo"} onClick={() => escena.current?.girar(!girando)} className={`${REDONDO} ${girando ? "text-xs" : "text-xl"}`}>{girando ? "❚❚" : "⟳"}</button>
              </div>
              <p className="pointer-events-none absolute left-3 top-2.5 max-w-[130px] text-[12px] leading-tight text-foreground/60">Arrastra para girar, pellizca para acercar</p>
        <div className="absolute inset-x-0 bottom-0 flex gap-1.5 overflow-x-auto px-2 pb-2 [scrollbar-width:none] lg:justify-center [&::-webkit-scrollbar]:hidden">
          {VISTAS.map((v) => (
            <button key={v.id} type="button" onClick={() => escena.current?.vista(v.id)} className="h-9 shrink-0 rounded-full bg-[#faf7f2]/90 px-3 shadow-sm text-[13px] font-medium text-brand-teal">{v.nombre}</button>
          ))}
        </div>
            </>
          )}
        </div>
        <div role="tablist" aria-label="Partes del ramo" className="flex border-b border-[#d9e2e0] lg:hidden">{pestanas()}</div>
      </div>

      <div className="px-4 pt-3 md:px-0 lg:pt-0">
        <div className="hidden lg:block">
          <p className="font-display text-2xl font-bold text-brand-teal">Arma tu ramo</p>
          <div role="tablist" aria-label="Partes del ramo" className="mt-2 flex border-b border-[#d9e2e0]">{pestanas()}</div>
        </div>

        <div className="min-h-[300px] pt-3">
          {paso === "Tipo" && (
            <>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {BASES.map((b) => (
                  <button key={b.id} type="button" aria-pressed={d.base === b.id} onClick={() => ponBase(b.id)} className={`min-h-[60px] rounded-[14px] border px-3 py-2 text-left text-sm ${d.base === b.id ? "border-brand-teal bg-brand-teal-light ring-1 ring-brand-teal" : "border-[#d9e2e0]"}`}>
                    <span className="block font-semibold text-brand-teal">{b.nombre}</span>
                    <span className="text-foreground/70">{soles(b.precio)}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[13px] text-foreground/70">Incluye el armado, lazo, hojas verdes y tarjeta con tu dedicatoria.</p>
              <h2 className="mt-5 text-sm font-semibold text-brand-teal">O empieza con una idea</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {IDEAS.map((i) => <button key={i.nombre} type="button" onClick={() => { cambia({ adornos: [], peluche: 0, ...i.d }); escena.current?.vista("frente"); }} className={chip(false)}>{i.nombre}</button>)}
              </div>
            </>
          )}

          {paso === "Flores" && (
            <>
              <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {GRUPOS.map((g) => <button key={g} type="button" aria-pressed={grupo === g} onClick={() => setGrupo(g)} className={`shrink-0 ${chip(grupo === g)}`}>{g}</button>)}
              </div>
              <ul className="grid gap-x-5 sm:grid-cols-2">
                {FLORES.filter((f) => f.grupo === grupo).map((f) => {
                  const n = d.flores[f.id] ?? 0;
                  return (
                    <li key={f.id} className="flex items-center gap-3 border-b border-[#e7e0d5] py-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/real/ramo/${f.id}.webp`} alt="" width={52} height={52} className="h-[52px] w-[52px] rounded-full object-cover" />
                      <span className="min-w-0 flex-1 text-sm leading-tight"><span className="block font-medium">{mayus(f.nombre)}</span><span className="text-foreground/65">{soles(f.precio)}</span></span>
                      <span className="flex items-center">
                        <button type="button" aria-label={`Quitar ${f.nombre}`} disabled={!n} onClick={() => suma(f.id, -1)} className="h-11 w-11 rounded-full text-2xl text-brand-teal disabled:opacity-25">−</button>
                        <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">{n}</span>
                        <button type="button" aria-label={`Agregar ${f.nombre}`} onClick={() => suma(f.id, 1)} className="h-11 w-11 rounded-full bg-brand-teal-light text-2xl text-brand-teal">+</button>
                      </span>
                    </li>
                  );
                })}
              </ul>
              {cuantas > 0 && <button type="button" onClick={() => cambia({ flores: {} })} className="mt-2 min-h-11 text-sm text-brand-coral underline">Quitar todas las flores</button>}
            </>
          )}

          {paso === "Colores" && (
            <div className="grid gap-5">
              <section>
                <h2 className="text-sm font-semibold text-brand-teal">{d.base === "ramo" ? "Papel coreano" : `Color: ${base.nombre.toLowerCase()}`}</h2>
                <div className="mt-2 flex flex-wrap gap-x-1 gap-y-3">{base.colores.map((id) => { const c = COLORES.find((x) => x.id === id)!; return <Color key={id} {...c} activo={d.papel === id} onClick={() => cambia({ papel: id, papel2: d.papel2 === id ? "" : d.papel2 })} />; })}</div>
              </section>
              {d.base === "ramo" && (
                <section>
                  <h2 className="text-sm font-semibold text-brand-teal">Combinar con otro papel</h2>
                  <div className="mt-2 flex flex-wrap gap-x-1 gap-y-3">
                    <Color nombre="ninguno" color="repeating-linear-gradient(45deg,#fff 0 6px,#e5ddd0 6px 9px)" activo={!d.papel2} onClick={() => cambia({ papel2: "" })} />
                    {PAPELES.filter((p) => p.id !== d.papel).map((c) => <Color key={c.id} {...c} activo={d.papel2 === c.id} onClick={() => cambia({ papel2: c.id })} />)}
                  </div>
                  <button type="button" aria-pressed={d.borde} onClick={() => cambia({ borde: !d.borde })} className={`mt-4 ${chip(d.borde)}`}>{d.borde ? "✓ " : ""}Borde dorado</button>
                </section>
              )}
              <section>
                <h2 className="text-sm font-semibold text-brand-teal">Lazo</h2>
                <div className="mt-2 flex flex-wrap gap-x-1 gap-y-3">{LAZOS.map((c) => <Color key={c.id} {...c} activo={d.lazo === c.id} onClick={() => cambia({ lazo: c.id })} />)}</div>
              </section>
            </div>
          )}

          {paso === "Peluche" && (
            <>
              <p className="text-sm text-foreground/70">Suma uno por {soles(PRECIO_PELUCHE)}.</p>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                <button type="button" aria-pressed={!d.peluche} onClick={() => cambia({ peluche: 0 })} className={`grid aspect-[4/5] place-content-center rounded-[14px] border text-sm ${!d.peluche ? "border-brand-teal bg-brand-teal-light font-semibold text-brand-teal" : "border-[#d9e2e0]"}`}>Sin peluche</button>
                {peluches.map((p) => (
                  <button key={p.n} type="button" aria-pressed={d.peluche === p.n} onClick={() => cambia({ peluche: p.n })} className={`flex aspect-[4/5] flex-col items-center justify-end rounded-[14px] border p-1.5 text-center text-[12px] leading-tight ${d.peluche === p.n ? "border-brand-teal bg-brand-teal-light font-semibold text-brand-teal" : "border-[#d9e2e0]"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/real/peluches/3d/${p.slug}.webp`} alt="" loading="lazy" className="min-h-0 w-full flex-1 object-contain" />
                    <span className="mt-1">{p.name}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {paso === "Adornos" && (
            <div className="grid gap-2">
              {ADORNOS.filter((a) => !("soloRamo" in a) || d.base === "ramo").map((a) => {
                const si = d.adornos.includes(a.id);
                return (
                  <button key={a.id} type="button" aria-pressed={si} onClick={() => cambia({ adornos: si ? d.adornos.filter((x) => x !== a.id) : [...d.adornos, a.id] })} className={`flex min-h-[56px] items-center justify-between rounded-[14px] border px-4 text-left text-sm ${si ? "border-brand-teal bg-brand-teal-light" : "border-[#d9e2e0]"}`}>
                    <span className="font-medium">{si ? "✓ " : ""}{a.nombre}</span><span className="text-foreground/70">{soles(a.precio)}</span>
                  </button>
                );
              })}
              <p className="mt-1 text-[13px] text-foreground/70">La tarjeta va gratis. Tu dedicatoria la escribes al pagar.</p>
            </div>
          )}
        </div>

        {verDetalle && (
          <ul className="mt-3 rounded-[14px] border border-[#d9e2e0] px-4 py-2 text-sm">
            {lineas.map((l) => <li key={l.texto} className="flex justify-between gap-4 py-1"><span>{mayus(l.texto)}</span><span className="shrink-0 tabular-nums">{soles(l.precio)}</span></li>)}
          </ul>
        )}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d9e2e0] bg-[#faf7f2] px-4 pb-4 pt-2 md:static md:mt-3 md:border-0 md:px-0 md:pb-0">
          {aviso && <p role="status" className="pb-1.5 text-[13px] font-medium text-brand-coral">{aviso}</p>}
          <div className="flex items-center gap-3">
            <button type="button" aria-expanded={verDetalle} onClick={() => setVerDetalle(!verDetalle)} className="min-h-[50px] text-left leading-tight">
              <span className="block text-lg font-bold text-brand-coral tabular-nums">{soles(total)}</span>
              <span className="text-[12px] text-foreground/70 underline">{verDetalle ? "Ocultar detalle" : "Ver detalle"}</span>
            </button>
            <button type="button" onClick={agregar} className="h-[50px] flex-1 rounded-[14px] bg-brand-coral px-4 font-semibold text-white">Agregar al carrito</button>
          </div>
        </div>
        <p className="mt-3 text-[13px] text-foreground/65">
          Precio sin envío. Las flores son naturales: el ramo real puede variar un poco en tono y tamaño.{" "}
          <button type="button" onClick={compartir} className="font-semibold text-brand-teal underline">Compartir mi ramo</button>
        </p>
      </div>
    </div>
  );

  function pestanas() {
    return PASOS.map((p) => (
      <button key={p} role="tab" type="button" aria-selected={paso === p} onClick={() => irA(p)} className={`min-h-11 flex-1 border-b-2 text-[13px] sm:text-sm ${paso === p ? "border-brand-coral font-semibold text-brand-teal" : "border-transparent text-foreground/70"}`}>{p}</button>
    ));
  }
}
