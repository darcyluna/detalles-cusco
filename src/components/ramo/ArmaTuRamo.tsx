"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { trackEvent } from "@/components/Analytics";
import {
  ADORNOS, BASES, codificar, COLORES, decodificar, detalle, DISENO_INICIAL, DULCES, FLORES, floresPrincipales, GAMAS, GLOBOS, GRUPOS, LAZOS, limpiaCinta, MAX_CINTA, MAX_FLORES, MIN_FLORES, PAPELES, PRECIO_CINTA, PRECIO_GLOBO, PRECIO_PELUCHE,
  precioDiseno, presupuestoMinimo, proponer, type Diseno,
} from "@/lib/ramo";
import { guardarDedicatoria, guardarFoto, leerDedicatoria, MAX_DEDICATORIA } from "@/lib/ramo-foto";
import type { Camara } from "./ar";
import type { EscenaRamo, Vista } from "./escena";

export type PelucheOpcion = { n: number; slug: string; name: string };

const VISTAS: { id: Vista; nombre: string }[] = [
  { id: "frente", nombre: "Frente" }, { id: "arriba", nombre: "Arriba" }, { id: "abajo", nombre: "Abajo" }, { id: "lado", nombre: "Lado" }, { id: "atras", nombre: "Atrás" }, { id: "cerca", nombre: "De cerca" },
];
const PASOS = ["Tipo", "Flores", "Colores", "Peluche", "Extras", "Tarjeta"] as const;

const IDEAS: { nombre: string; d: Partial<Diseno> }[] = [
  { nombre: "Rosas rojas", d: { flores: { rr: 20, nu: 2 }, base: "ramo", papel: "rj", papel2: "", lazo: "rj", borde: true } },
  { nombre: "Girasoles", d: { flores: { gi: 7, ab: 3 }, base: "caja", papel: "ne", papel2: "", lazo: "bl", borde: false } },
  { nombre: "Tonos pastel", d: { flores: { rs: 7, rb: 6, nu: 3 }, base: "ramo", papel: "ro", papel2: "bl", lazo: "ro", borde: true } },
  { nombre: "Primavera", d: { flores: { rf: 4, gi: 2, ls: 1, st: 2, as: 2 }, base: "bolso", papel: "li", papel2: "", lazo: "mo", borde: false } },
];

const LIMPIO: Partial<Diseno> = { adornos: [], peluche: 0, cinta: "", globo: "", dulces: [], lugares: {} };
const FRASES = ["Feliz cumpleaños", "Te amo", "¿Quieres ser mi novia?", "Feliz aniversario"];
const MENSAJES = ["Feliz cumpleaños, que tu día sea tan bonito como tú.", "Te amo hoy y todos los días.", "Gracias por todo, mamá.", "Perdóname. Eres lo más importante para mí."];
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
function Opcion({ nombre, precio, si, onClick }: { nombre: string; precio: number; si: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={si} onClick={onClick} className={`flex min-h-[52px] items-center justify-between gap-3 rounded-[14px] border px-4 text-left text-sm ${si ? "border-brand-teal bg-brand-teal-light" : "border-[#d9e2e0]"}`}>
      <span className="font-medium">{si ? "✓ " : ""}{nombre}</span><span className="shrink-0 text-foreground/70">{soles(precio)}</span>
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
  const [dedicatoria, setDedicatoria] = useState("");
  const [presupuesto, setPresupuesto] = useState("");
  const [gama, setGama] = useState("rosado");
  const [vez, setVez] = useState(-1);
  const [moviendo, setMoviendo] = useState(false);
  const [mesa, setMesa] = useState(false);
  const [conFoto, setConFoto] = useState(false);
  const [camara, setCamara] = useState<Camara>(null);
  const [archivo, setArchivo] = useState<"" | "armando" | string>("");
  const [enCamara, setEnCamara] = useState<"" | "buscando" | "lista">("");
  const capa = useRef<HTMLDivElement>(null);
  const salir = useRef<(() => void) | null>(null);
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
      e.alMover = (clave, x, z) => setD((a) => ({ ...a, lugares: { ...a.lugares, [clave]: [x, z] } }));
      e.armar(inicial.current.d, inicial.current.slug, true);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) e.girar(true);
      escena.current = e;
      const guardada = leerDedicatoria(); e.dedicatoria(guardada); setDedicatoria(guardada);
      setEstado("listo");
      import("./ar").then((m) => m.tipoDeCamara()).then((c) => { if (vivo) setCamara(c); }).catch(() => {});
    }).catch((err) => { console.error("ramo 3D", err); if (vivo) setEstado("sin3d"); });
    return () => { vivo = false; escena.current?.destruir(); escena.current = null; };
  }, []);
  useEffect(() => {
    if (estado !== "listo") return;
    const t = setTimeout(() => escena.current?.armar(d, peluche?.slug), 60);
    return () => clearTimeout(t);
  }, [d, peluche, estado]);

  // si el ramo cambia, el archivo para el iPhone se vuelve a preparar
  useEffect(() => () => { if (archivo.startsWith("blob:")) URL.revokeObjectURL(archivo); }, [archivo]);
  const cambia = useCallback((x: Partial<Diseno>) => { setAviso(""); setArchivo(""); setD((a) => ({ ...a, ...x })); }, []);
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
    if (p === "Tarjeta") escena.current?.vista("tarjeta"); else if (paso === "Tarjeta") escena.current?.vista("frente");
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
  function escribe(t: string) { setDedicatoria(t); setArchivo(""); guardarDedicatoria(t); escena.current?.dedicatoria(t); }
  function propone() {
    const monto = Number(presupuesto.replace(",", ".")), minimo = presupuestoMinimo(d.base, gama, d.peluche > 0);
    if (!(monto > 0)) return setAviso("Escribe cuánto quieres gastar.");
    const nuevo = proponer(monto, gama, d.base, d.peluche, vez + 1);
    if (!nuevo) return setAviso(`Con ${BASES.find((b) => b.id === d.base)!.texto}${d.peluche ? " y peluche" : ""}, el mínimo es ${soles(minimo)}.`);
    setVez(vez + 1); cambia(nuevo); escena.current?.vista("frente");
    setAviso(`Te armamos uno de ${soles(precioDiseno(nuevo))}. Cambia lo que quieras.`);
  }
  function alternaMover() { const si = !moviendo; setMoviendo(si); escena.current?.mover(si); }
  async function ponFoto(f?: File) {
    if (!f) return;
    const url = URL.createObjectURL(f);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
      escena.current?.vista("lado", true); escena.current?.vista("frente", true); escena.current?.fondo(c); setConFoto(true); setMesa(false);
    } catch { setAviso("No pudimos abrir esa foto. Prueba con otra."); } finally { URL.revokeObjectURL(url); }
  }
  function quitaFoto() { escena.current?.fondo(null); setConFoto(false); }
  async function camaraAndroid() {
    if (!escena.current || !capa.current) return;
    setMesa(false); setEnCamara("buscando");
    try { salir.current = await (await import("./ar")).abrirCamara(escena.current, capa.current, () => { setEnCamara(""); setD((a) => ({ ...a })); }, (ve) => setEnCamara(ve ? "lista" : "buscando")); }
    catch (err) { console.error("cámara", err); setEnCamara(""); setAviso("No se pudo abrir la cámara. Puedes probar con una foto de tu mesa."); }
  }
  async function preparaIphone() {
    if (!escena.current) return; setArchivo("armando");
    try { setArchivo(await (await import("./ar")).archivoIphone(escena.current)); } catch (err) { console.error("iphone", err); setArchivo(""); setAviso("No se pudo abrir la cámara. Puedes probar con una foto de tu mesa."); }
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
        <div className="relative h-[43svh] min-h-[270px] overflow-hidden bg-[#f1e9de] md:rounded-[18px] md:h-[48svh] lg:h-[calc(100svh-160px)] lg:min-h-[460px]">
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
              <div className="absolute left-2 right-14 top-2 flex flex-wrap items-start gap-1.5">
                <button type="button" aria-pressed={moviendo} onClick={alternaMover} className={`h-9 rounded-full px-3 text-[13px] font-semibold shadow-sm ${moviendo ? "bg-brand-teal text-white" : "bg-[#faf7f2]/90 text-brand-teal"}`}>{moviendo ? "Listo" : "Mover piezas"}</button>
                {!moviendo && <button type="button" onClick={() => (conFoto ? quitaFoto() : setMesa(true))} className="h-9 rounded-full bg-[#faf7f2]/90 px-3 text-[13px] font-semibold text-brand-teal shadow-sm">{conFoto ? "Quitar foto" : "Ver en mi mesa"}</button>}
                {moviendo && Object.keys(d.lugares).length > 0 && <button type="button" onClick={() => cambia({ lugares: {} })} className="h-9 rounded-full bg-[#faf7f2]/90 px-3 text-[13px] font-medium text-brand-teal shadow-sm">Acomodar solo</button>}
                {(moviendo || conFoto) && <p className="pointer-events-none w-full text-[12px] leading-tight"><span className="rounded-md bg-[#faf7f2]/85 px-1.5 py-0.5">{moviendo ? "Arrastra una flor o el peluche." : "Con dos dedos lo mueves y cambias su tamaño."}</span></p>}
              </div>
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
              <div className="mt-4 rounded-[14px] bg-brand-teal-light p-3">
                <label htmlFor="presupuesto" className="text-sm font-semibold text-brand-teal">¿Cuánto quieres gastar?</label>
                <div className="mt-2 flex gap-2">
                  <span className="flex h-12 min-w-0 flex-1 items-center rounded-[12px] border border-[#c9d6d3] bg-[#faf7f2] pl-3"><span className="text-foreground/70">S/</span><input id="presupuesto" inputMode="decimal" autoComplete="off" value={presupuesto} onChange={(e) => { setPresupuesto(e.target.value.replace(/[^\d.,]/g, "").slice(0, 6)); setVez(-1); }} placeholder="60" onKeyDown={(e) => { if (e.key === "Enter") propone(); }} className="h-full w-full min-w-0 bg-transparent px-2 text-base outline-none" /></span>
                  <button type="button" onClick={propone} className="h-12 shrink-0 rounded-[12px] bg-brand-teal px-4 text-sm font-semibold text-white">{vez < 0 ? "Proponme un ramo" : "Otra propuesta"}</button>
                </div>
                <p className="mt-3 text-[13px]">Tu color favorito</p>
                <div className="mt-1.5 flex flex-wrap gap-y-2">{GAMAS.map((g) => <Color key={g.id} {...g} activo={gama === g.id} onClick={() => { setGama(g.id); setVez(-1); }} />)}</div>
              </div>
              <h2 className="mt-5 text-sm font-semibold text-brand-teal">O empieza con una idea</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {IDEAS.map((i) => <button key={i.nombre} type="button" onClick={() => { cambia({ ...LIMPIO, ...i.d }); escena.current?.vista("frente"); }} className={chip(false)}>{i.nombre}</button>)}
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

          {paso === "Extras" && (
            <div className="grid gap-5">
              <section>
                <label htmlFor="cinta" className="flex justify-between text-sm font-semibold text-brand-teal"><span>Cinta con frase</span><span className="font-normal text-foreground/70">{soles(PRECIO_CINTA)}</span></label>
                <input id="cinta" value={d.cinta} maxLength={MAX_CINTA} autoComplete="off" onChange={(e) => cambia({ cinta: limpiaCinta(e.target.value) })} placeholder="Escribe tu frase" className="mt-2 h-12 w-full rounded-[12px] border border-[#c9d6d3] bg-transparent px-3 text-base" />
                <p className="mt-1 text-[12px] text-foreground/65">Hasta {MAX_CINTA} letras. Van en dorado sobre cinta blanca.</p>
                <div className="mt-2 flex flex-wrap gap-2">{FRASES.map((f) => <button key={f} type="button" aria-pressed={d.cinta === f} onClick={() => cambia({ cinta: d.cinta === f ? "" : f })} className={chip(d.cinta === f)}>{f}</button>)}</div>
              </section>
              <section>
                <h2 className="flex justify-between text-sm font-semibold text-brand-teal"><span>Globo burbuja</span><span className="font-normal text-foreground/70">{soles(PRECIO_GLOBO)}</span></h2>
                <div className="mt-2 flex flex-wrap gap-2">{GLOBOS.map((g) => <button key={g.id} type="button" aria-pressed={d.globo === g.id} onClick={() => cambia({ globo: d.globo === g.id ? "" : g.id })} className={chip(d.globo === g.id)}>{g.nombre}</button>)}</div>
              </section>
              <section>
                <h2 className="text-sm font-semibold text-brand-teal">Chocolates</h2>
                <div className="mt-2 grid gap-2">{DULCES.map((x) => <Opcion key={x.id} nombre={x.nombre} precio={x.precio} si={d.dulces.includes(x.id)} onClick={() => cambia({ dulces: d.dulces.includes(x.id) ? d.dulces.filter((y) => y !== x.id) : [...d.dulces, x.id] })} />)}</div>
              </section>
              <section>
                <h2 className="text-sm font-semibold text-brand-teal">Adornos</h2>
                <div className="mt-2 grid gap-2">{ADORNOS.filter((a) => !("soloRamo" in a) || d.base === "ramo").map((a) => <Opcion key={a.id} nombre={a.nombre} precio={a.precio} si={d.adornos.includes(a.id)} onClick={() => cambia({ adornos: d.adornos.includes(a.id) ? d.adornos.filter((x) => x !== a.id) : [...d.adornos, a.id] })} />)}</div>
              </section>
            </div>
          )}

          {paso === "Tarjeta" && (
            <div>
              <label htmlFor="dedicatoria" className="flex justify-between text-sm font-semibold text-brand-teal"><span>Tu dedicatoria</span><span className="font-normal text-foreground/70">Gratis</span></label>
              <textarea id="dedicatoria" rows={4} maxLength={MAX_DEDICATORIA} value={dedicatoria} onFocus={() => escena.current?.vista("tarjeta")} onChange={(e) => escribe(e.target.value)} placeholder="Escribe aquí y mírala en la tarjeta" className="mt-2 w-full rounded-[12px] border border-[#c9d6d3] bg-transparent p-3 text-base" />
              <p className="text-right text-[12px] tabular-nums text-foreground/65">{dedicatoria.length} de {MAX_DEDICATORIA}</p>
              <h2 className="mt-2 text-sm font-semibold text-brand-teal">¿No sabes qué poner?</h2>
              <div className="mt-2 grid gap-2">{MENSAJES.map((m) => <button key={m} type="button" onClick={() => { escribe(m); escena.current?.vista("tarjeta"); }} className="min-h-12 rounded-[14px] border border-[#d9e2e0] px-4 py-2 text-left text-sm">{m}</button>)}</div>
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

      {mesa && (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-black/50 sm:place-items-center" onClick={(e) => { if (e.target === e.currentTarget) setMesa(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="mesa-titulo" className="w-full max-w-md rounded-t-[22px] bg-[#faf7f2] p-5 pb-8 sm:rounded-[22px]" onKeyDown={(e) => { if (e.key === "Escape") setMesa(false); }}>
            <h2 id="mesa-titulo" className="font-display text-xl font-bold text-brand-teal">Mira el ramo en tu mesa</h2>
            {camara === "android" && <button type="button" onClick={camaraAndroid} className="mt-4 h-[52px] w-full rounded-[14px] bg-brand-teal font-semibold text-white">Abrir la cámara (tamaño real)</button>}
            {camara === "iphone" && (archivo.startsWith("blob:")
              // eslint-disable-next-line @next/next/no-img-element
              ? <a rel="ar" href={archivo} download="ramo.usdz" className="relative mt-4 grid h-[52px] w-full place-content-center rounded-[14px] bg-brand-teal font-semibold text-white"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Abrir la cámara (tamaño real)" className="absolute inset-0 h-full w-full opacity-0" /><span aria-hidden>Abrir la cámara (tamaño real)</span></a>
              : <button type="button" disabled={archivo === "armando"} onClick={preparaIphone} className="mt-4 h-[52px] w-full rounded-[14px] bg-brand-teal font-semibold text-white">{archivo === "armando" ? "Preparando tu ramo…" : "Preparar para la cámara"}</button>)}
            <label className="mt-3 grid h-[52px] w-full cursor-pointer place-content-center rounded-[14px] border border-brand-teal font-semibold text-brand-teal focus-within:ring-2">Usar una foto de mi mesa<input type="file" accept="image/*" className="sr-only" onChange={(e) => { void ponFoto(e.target.files?.[0]); e.target.value = ""; }} /></label>
            <p className="mt-2 text-[13px] text-foreground/70">La foto no sale de tu celular. Aquí el tamaño lo ajustas tú.</p>
            {!camara && <p className="mt-1 text-[13px] text-foreground/70">Este equipo no permite verlo con la cámara en tamaño real.</p>}
            <button type="button" autoFocus onClick={() => setMesa(false)} className="mt-3 h-11 w-full text-sm font-semibold text-brand-teal">Cerrar</button>
          </div>
        </div>
      )}
      <div ref={capa} className={enCamara ? "pointer-events-none fixed inset-0 z-[80]" : "hidden"}>
        <p className="absolute inset-x-6 top-10 rounded-xl bg-black/60 p-3 text-center text-sm text-white">{enCamara === "lista" ? "Toca la mesa para poner tu ramo." : "Mueve el celular despacio, apuntando a la mesa."}</p>
        <button type="button" onClick={() => salir.current?.()} className="pointer-events-auto absolute bottom-10 left-1/2 h-12 -translate-x-1/2 rounded-full bg-white px-8 font-semibold text-brand-teal">Salir</button>
      </div>
    </div>
  );

  function pestanas() {
    return PASOS.map((p) => (
      <button key={p} role="tab" type="button" aria-selected={paso === p} onClick={() => irA(p)} className={`min-h-11 flex-1 border-b-2 text-[12px] sm:text-sm ${paso === p ? "border-brand-coral font-semibold text-brand-teal" : "border-transparent text-foreground/70"}`}>{p}</button>
    ));
  }
}
