/**
 * «Arma tu ramo» (darcy, 31 dic): piezas, precios de venta y código del diseño.
 * El diseño viaja como un texto corto dentro del slug del carrito, así el precio
 * se vuelve a calcular en el servidor y el taller puede abrir el mismo ramo en 3D.
 */
import type { Product } from "@/lib/catalog";

export type Forma = "rosa" | "eterna" | "girasol" | "lirio" | "astromelia" | "clavel" | "margarita" | "minirosa" | "nube" | "statice";
export type Flor = { id: string; forma: Forma; nombre: string; plural: string; color: string; precio: number; grupo: string; max: number; relleno?: boolean };

const rosa = (id: string, tono: string, tonos: string, color: string, precio = 3.5): Flor => ({
  id, forma: "rosa", nombre: `rosa ${tono}`, plural: `rosas ${tonos}`, color, precio, grupo: "Rosas", max: 50,
});
const eterna = (id: string, tono: string, tonos: string, color: string): Flor => ({
  id, forma: "eterna", nombre: `rosa eterna ${tono}`, plural: `rosas eternas ${tonos}`, color, precio: 4, grupo: "Rosas eternas", max: 50,
});

export const FLORES: Flor[] = [
  rosa("rr", "roja", "rojas", "#a80a1c"),
  rosa("rs", "rosada", "rosadas", "#ee9db0"),
  rosa("rf", "fucsia", "fucsia", "#c9146f"),
  rosa("rb", "blanca", "blancas", "#f0ead6"),
  rosa("ra", "amarilla", "amarillas", "#f5c211"),
  rosa("rd", "durazno", "durazno", "#f6b797"),
  rosa("rl", "lila", "lilas", "#ab84d4"),
  rosa("rz", "azul", "azules", "#2d72d2", 4),
  { id: "gi", forma: "girasol", nombre: "girasol", plural: "girasoles", color: "#ffb000", precio: 4.5, grupo: "Girasoles y más flores", max: 30 },
  { id: "ls", forma: "lirio", nombre: "lirio rosado", plural: "lirios rosados", color: "#ec6fa3", precio: 14, grupo: "Girasoles y más flores", max: 8 },
  { id: "lb", forma: "lirio", nombre: "lirio blanco", plural: "lirios blancos", color: "#fbf8ee", precio: 14, grupo: "Girasoles y más flores", max: 8 },
  { id: "la", forma: "lirio", nombre: "lirio amarillo", plural: "lirios amarillos", color: "#fbc72a", precio: 14, grupo: "Girasoles y más flores", max: 8 },
  { id: "mg", forma: "margarita", nombre: "margarita", plural: "margaritas", color: "#fdfdf8", precio: 3, grupo: "Girasoles y más flores", max: 15 },
  { id: "cr", forma: "clavel", nombre: "clavel rosado", plural: "claveles rosados", color: "#f39ac0", precio: 2, grupo: "Girasoles y más flores", max: 20 },
  { id: "cg", forma: "clavel", nombre: "clavel guinda", plural: "claveles guinda", color: "#8c1446", precio: 2, grupo: "Girasoles y más flores", max: 20 },
  { id: "mr", forma: "minirosa", nombre: "mini rosa", plural: "mini rosas", color: "#f0709b", precio: 4.5, grupo: "Girasoles y más flores", max: 12 },
  eterna("er", "roja", "rojas", "#b00d22"),
  eterna("es", "rosada", "rosadas", "#f2a0b9"),
  eterna("eb", "blanca", "blancas", "#f8f5ee"),
  eterna("ez", "azul", "azules", "#1f57bd"),
  eterna("ea", "amarilla", "amarillas", "#f4bd17"),
  { id: "ab", forma: "astromelia", nombre: "astromelia blanca", plural: "astromelias blancas", color: "#fdfbf6", precio: 2, grupo: "Relleno", max: 12, relleno: true },
  { id: "as", forma: "astromelia", nombre: "astromelia rosada", plural: "astromelias rosadas", color: "#f090b0", precio: 2, grupo: "Relleno", max: 12, relleno: true },
  { id: "nu", forma: "nube", nombre: "porción de flor de nube", plural: "porciones de flor de nube", color: "#ffffff", precio: 4, grupo: "Relleno", max: 4, relleno: true },
  { id: "st", forma: "statice", nombre: "porción de statice", plural: "porciones de statice", color: "#7a4bc4", precio: 4, grupo: "Relleno", max: 4, relleno: true },
];
export const GRUPOS = ["Rosas", "Girasoles y más flores", "Rosas eternas", "Relleno"];

export const PAPELES = [
  { id: "li", nombre: "lila", color: "#b79ae0" },
  { id: "ro", nombre: "rosado", color: "#f5b7cb" },
  { id: "rj", nombre: "rojo", color: "#c3182a" },
  { id: "az", nombre: "azul", color: "#4b97dd" },
  { id: "am", nombre: "amarillo", color: "#f0d243" },
  { id: "ve", nombre: "verde", color: "#a9cbb0" },
  { id: "bl", nombre: "blanco", color: "#f7f3ee" },
  { id: "ne", nombre: "negro", color: "#26242a" },
] as const;

export const LAZOS = [
  { id: "ro", nombre: "rosado", color: "#f08bb0" },
  { id: "rj", nombre: "rojo", color: "#c2142a" },
  { id: "bl", nombre: "blanco", color: "#fbf7f2" },
  { id: "mo", nombre: "morado", color: "#6f3fb5" },
  { id: "do", nombre: "dorado", color: "#d3a63c" },
  { id: "az", nombre: "azul", color: "#2f78cf" },
  { id: "ne", nombre: "negro", color: "#222024" },
] as const;

/** Presentaciones como las de la tienda. `colores` = los que se ofrecen en cada una. */
export const BASES = [
  { id: "ramo", nombre: "Ramo de mano", texto: "ramo de mano", precio: 15, colores: PAPELES.map((p) => p.id) as string[] },
  { id: "caja", nombre: "Caja redonda", texto: "caja redonda", precio: 25, colores: ["ne", "ro"] },
  { id: "cajita", nombre: "Cajita rectangular", texto: "cajita rectangular", precio: 20, colores: ["ne", "ro", "bl"] },
  { id: "bolso", nombre: "Bolso floral", texto: "bolso floral", precio: 20, colores: ["li"] },
  { id: "canasta", nombre: "Canasta", texto: "canasta con asa", precio: 30, colores: ["rj", "ma"] },
];
/** Papeles y además el color madera de la canasta. */
export const COLORES: { id: string; nombre: string; color: string }[] = [...PAPELES, { id: "ma", nombre: "madera", color: "#c79a62" }];

export const ADORNOS = [
  { id: "mar", nombre: "Mariposas doradas (2)", texto: "2 mariposas doradas", precio: 5 },
  { id: "cor", nombre: "Corona dorada", texto: "corona dorada", precio: 10 },
  { id: "per", nombre: "Malla con perlitas", texto: "malla con perlitas", precio: 10, soloRamo: true },
] as const;

/** Chocolates (precios de darcy, 22 y 30 dic). */
export const DULCES = [
  { id: "co", nombre: "Corazón La Ibérica 35 g", texto: "corazón La Ibérica 35 g", precio: 15 },
  { id: "vc", nombre: "Vizzio 63 g", texto: "Vizzio 63 g", precio: 12 },
  { id: "vg", nombre: "Vizzio 122 g", texto: "Vizzio 122 g", precio: 18 },
  { id: "fe", nombre: "Caja de Ferrero Rocher", texto: "caja de Ferrero Rocher", precio: 45 },
  { id: "di", nombre: "Dulce Ilusión La Ibérica", texto: "Dulce Ilusión La Ibérica", precio: 45 },
] as const;
/** Globo burbuja con frase y cinta con frase (darcy, 26 dic). */
export const PRECIO_GLOBO = 12;
export const GLOBOS = [
  { id: "cu", nombre: "Feliz cumpleaños" }, { id: "ta", nombre: "Te amo" }, { id: "an", nombre: "Feliz aniversario" }, { id: "gr", nombre: "Felicidades" }, { id: "mm", nombre: "Gracias mamá" },
] as const;
export const PRECIO_CINTA = 12;
export const MAX_CINTA = 24;
export const limpiaCinta = (t: string) => t.normalize("NFC").replace(/[^\p{L}\p{N} .,!¡?¿'-]/gu, "").replace(/\s+/g, " ").slice(0, MAX_CINTA);

/** Peluche sumado a un regalo (darcy, 31 dic). */
export const PRECIO_PELUCHE = 25;
/** Mínimo para armar un ramo personalizado. */
export const MIN_FLORES = 5;
export const MAX_FLORES = 60;

export type Diseno = {
  flores: Record<string, number>;
  base: string;
  papel: string;
  /** Segundo papel; vacío = un solo color. */
  papel2: string;
  borde: boolean;
  lazo: string;
  /** Número del peluche (el mismo del catálogo) o 0. */
  peluche: number;
  adornos: string[];
  /** Frase de la cinta; vacío = sin cinta. */
  cinta: string;
  /** Frase del globo (id) o vacío. */
  globo: string;
  dulces: string[];
  /** Piezas que el cliente movió: «rr3» = la 4.ª rosa roja, «pe» = peluche. En unidades de 10 cm desde el centro. */
  lugares: Record<string, [number, number]>;
};

export const DISENO_INICIAL: Diseno = {
  flores: { rr: 8, rs: 4, gi: 1, nu: 2 }, base: "ramo", papel: "ro", papel2: "bl", borde: true, lazo: "ro", peluche: 0, adornos: [], cinta: "", globo: "", dulces: [], lugares: {},
};

export const florPorId = (id: string) => FLORES.find((f) => f.id === id);
/** Flores que cuentan para el mínimo (el relleno no). */
export const floresPrincipales = (d: Diseno) => FLORES.reduce((n, f) => n + (f.relleno ? 0 : (d.flores[f.id] ?? 0)), 0);

/** Líneas del pedido con su precio de venta. */
export function detalle(d: Diseno, nombrePeluche?: string): { texto: string; precio: number }[] {
  const base = BASES.find((b) => b.id === d.base) ?? BASES[0];
  const out: { texto: string; precio: number }[] = [];
  for (const f of FLORES) {
    const n = d.flores[f.id] ?? 0;
    if (n > 0) out.push({ texto: `${n} ${n === 1 ? f.nombre : f.plural}`, precio: n * f.precio });
  }
  const papel = COLORES.find((p) => p.id === d.papel)!.nombre;
  const papel2 = PAPELES.find((p) => p.id === d.papel2)?.nombre;
  const lazo = LAZOS.find((l) => l.id === d.lazo)!.nombre;
  const envoltura = base.id === "ramo" ? `papel coreano ${papel}${papel2 ? ` y ${papel2}` : ""}${d.borde ? " con borde dorado" : ""}` : `${base.texto} ${papel === "madera" ? "de" : "color"} ${papel}`;
  out.push({ texto: `${envoltura}, lazo ${lazo}, hojas verdes y dedicatoria`, precio: base.precio });
  if (d.peluche) out.push({ texto: `peluche ${nombrePeluche ?? `n.º ${d.peluche}`}`, precio: PRECIO_PELUCHE });
  for (const a of ADORNOS) if (d.adornos.includes(a.id) && !("soloRamo" in a && base.id !== "ramo")) out.push({ texto: a.texto, precio: a.precio });
  if (d.cinta.trim()) out.push({ texto: `cinta con la frase «${d.cinta.trim()}»`, precio: PRECIO_CINTA });
  const globo = GLOBOS.find((g) => g.id === d.globo);
  if (globo) out.push({ texto: `globo burbuja «${globo.nombre}»`, precio: PRECIO_GLOBO });
  for (const x of DULCES) if (d.dulces.includes(x.id)) out.push({ texto: x.texto, precio: x.precio });
  return out;
}

export const precioDiseno = (d: Diseno) => Math.round(detalle(d).reduce((s, l) => s + l.precio, 0) * 100) / 100;

const PREFIJO = "personalizado";

// La frase viaja en hexadecimal y cada posición en dos pares de letras (centímetros desde el centro).
const aHex = (t: string) => [...new TextEncoder().encode(t)].map((b) => b.toString(16).padStart(2, "0")).join("");
const deHex = (h: string) => { try { return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16))); } catch { return ""; } };
const LIMITE = 6, aB36 = (x: number) => Math.round((Math.max(-LIMITE, Math.min(LIMITE, x)) + LIMITE) * 100).toString(36).padStart(2, "0"), deB36 = (t: string) => parseInt(t, 36) / 100 - LIMITE;
/** Cuántas piezas mueve cada flor en la escena (las porciones de relleno son 4 ramitas). */
export const ramitas = (f: Flor) => (f.forma === "nube" || f.forma === "statice" ? 4 : 1);
const existe = (d: Diseno, clave: string) => { if (clave === "pe") return d.peluche > 0; const f = florPorId(clave.slice(0, 2)); return !!f && +clave.slice(2) < (d.flores[f.id] ?? 0) * ramitas(f); };

/** personalizado_rr8-gi1_ramo_ro-bl_1_ro_0_mar-cor */
export function codificar(d: Diseno): string {
  const fl = FLORES.filter((f) => d.flores[f.id] > 0).map((f) => `${f.id}${d.flores[f.id]}`).join("-");
  return [PREFIJO, fl, d.base, d.papel + (d.papel2 ? `-${d.papel2}` : ""), d.borde ? 1 : 0, d.lazo, d.peluche, d.adornos.join("-"),
    aHex(d.cinta.trim()), d.globo, d.dulces.join("-"), Object.entries(d.lugares).filter(([k]) => existe(d, k)).map(([k, [x, z]]) => `${k}.${aB36(x)}${aB36(z)}`).join("-"),
  ].join("_").replace(/_+$/, "");
}

export const esPersonalizado = (slug: string) => slug.startsWith(`${PREFIJO}_`);

/** Lee un código; devuelve null si trae algo que no vendemos. */
export function decodificar(slug: string): Diseno | null {
  if (!esPersonalizado(slug) || slug.length > 1400) return null;
  const [, fl, base, pap, borde, lazo, pel = "0", ador = "", cin = "", globo = "", dul = "", lug = ""] = slug.split("_");
  const flores: Record<string, number> = {};
  for (const x of (fl ?? "").split("-").filter(Boolean)) {
    const m = /^([a-z]{2})(\d{1,2})$/.exec(x);
    const f = m && florPorId(m[1]);
    if (!m || !f || f.id in flores || +m[2] < 1 || +m[2] > f.max) return null;
    flores[f.id] = +m[2];
  }
  const [papel, papel2 = ""] = (pap ?? "").split("-");
  const esPapel = (id: string) => PAPELES.some((p) => p.id === id);
  const adornos = [...new Set(ador.split("-").filter(Boolean))];
  const dulces = [...new Set(dul.split("-").filter(Boolean))];
  const frase = /^([0-9a-f]{2})*$/.test(cin) ? deHex(cin) : "", cinta = limpiaCinta(frase).trim();
  if (cin && cinta !== frase) return null;
  const d: Diseno = { flores, base, papel, papel2, borde: borde === "1", lazo, peluche: Number(pel), adornos, cinta, globo, dulces, lugares: {} };
  for (const x of lug.split("-").filter(Boolean)) {
    const m = /^(pe|[a-z]{2}\d{1,2})\.([0-9a-z]{2})([0-9a-z]{2})$/.exec(x);
    if (!m || !existe(d, m[1])) return null;
    d.lugares[m[1]] = [Math.min(LIMITE, deB36(m[2])), Math.min(LIMITE, deB36(m[3]))];
  }
  const ok =
    (BASES.find((b) => b.id === base)?.colores.includes(papel) ?? false) && (!papel2 || esPapel(papel2)) && LAZOS.some((l) => l.id === lazo) &&
    Number.isInteger(d.peluche) && d.peluche >= 0 && d.peluche <= 99 && adornos.every((a) => ADORNOS.some((x) => x.id === a)) &&
    (!globo || GLOBOS.some((g) => g.id === globo)) && dulces.every((a) => DULCES.some((x) => x.id === a));
  return ok && Object.values(flores).reduce((a, b) => a + b, 0) <= MAX_FLORES ? d : null;
}

/** El ramo del cliente como producto del carrito. null si el código no es válido. */
export function productoPersonalizado(slug: string, nombrePeluche?: (n: number) => string | undefined): Product | null {
  const d = decodificar(slug);
  if (!d || floresPrincipales(d) < MIN_FLORES) return null;
  const peluche = d.peluche ? nombrePeluche?.(d.peluche) : undefined;
  if (d.peluche && nombrePeluche && !peluche) return null;
  const partes = detalle(d, peluche).map((l) => l.texto);
  return {
    id: slug, slug, categorySlug: PREFIJO, name: `Ramo personalizado: ${partes.join(", ")}`,
    description: "Ramo armado por el cliente en 3D.", includes: partes, price: precioDiseno(d), emoji: "💐",
  };
}

/** Colores que el cliente elige cuando nos pide una propuesta según su presupuesto. */
type Gama = { id: string; nombre: string; color: string; rosas: string[]; con: string[]; relleno: string[]; papel: string; papel2: string; lazo: string };
export const GAMAS: Gama[] = [
  { id: "rojo", nombre: "rojo", color: "#c3182a", rosas: ["rr"], con: ["gi"], relleno: ["nu"], papel: "ne", papel2: "", lazo: "rj" },
  { id: "rosado", nombre: "rosado", color: "#f29bb5", rosas: ["rs", "rb", "rf"], con: ["ls"], relleno: ["nu", "as"], papel: "ro", papel2: "bl", lazo: "ro" },
  { id: "blanco", nombre: "blanco", color: "#f7f3ee", rosas: ["rb"], con: ["lb"], relleno: ["ab", "nu"], papel: "bl", papel2: "", lazo: "do" },
  { id: "amarillo", nombre: "amarillo", color: "#f5c211", rosas: ["ra"], con: ["gi"], relleno: ["ab"], papel: "am", papel2: "bl", lazo: "bl" },
  { id: "lila", nombre: "lila", color: "#ab84d4", rosas: ["rl", "rb"], con: ["lb"], relleno: ["st", "nu"], papel: "li", papel2: "bl", lazo: "mo" },
  { id: "azul", nombre: "azul", color: "#2d72d2", rosas: ["rz", "rb"], con: ["gi"], relleno: ["nu"], papel: "az", papel2: "bl", lazo: "az" },
  { id: "varios", nombre: "de todo", color: "conic-gradient(#c3182a,#f5c211,#a9cbb0,#4b97dd,#ab84d4,#f29bb5,#c3182a)", rosas: ["rf", "ra", "rd", "rl"], con: ["gi"], relleno: ["as", "st"], papel: "ve", papel2: "bl", lazo: "ro" },
];

/** Lo mínimo que cuesta un arreglo con esta base, este color y este peluche. */
export const presupuestoMinimo = (base: string, gama: string, conPeluche: boolean) =>
  Math.ceil(BASES.find((b) => b.id === base)!.precio + (conPeluche ? PRECIO_PELUCHE : 0) + MIN_FLORES * florPorId(GAMAS.find((g) => g.id === gama)!.rosas[0])!.precio);

/** Arma un ramo que nunca pasa del presupuesto. `vez` cambia la propuesta. null si no alcanza. */
export function proponer(presupuesto: number, gama: string, base: string, peluche: number, vez = 0): Diseno | null {
  const g = GAMAS.find((x) => x.id === gama)!, b = BASES.find((x) => x.id === base)!;
  let queda = presupuesto - b.precio - (peluche ? PRECIO_PELUCHE : 0), total = 0;
  if (presupuesto < presupuestoMinimo(base, gama, peluche > 0)) return null;
  const flores: Record<string, number> = {}, adornos: string[] = [];
  const pon = (id: string, n = 1) => {
    const f = florPorId(id)!;
    for (let k = 0; k < n; k++) { if (f.precio > queda + 1e-9 || total >= MAX_FLORES || (flores[id] ?? 0) >= f.max) return false; flores[id] = (flores[id] ?? 0) + 1; queda -= f.precio; total++; }
    return true;
  };
  const rosas = g.rosas.map((_, k) => g.rosas[(k + vez) % g.rosas.length]);
  for (let k = 0; k < MIN_FLORES; k++) pon(g.rosas.length > 1 && k % 2 ? (queda - florPorId(rosas[1])!.precio >= (MIN_FLORES - k - 1) * 4 ? rosas[1] : g.rosas[0]) : g.rosas[0]);
  // cada propuesta reparte distinto entre la flor grande, el relleno y los adornos
  const estilo = vez % 3, grandes = estilo === 1 ? 0.1 : estilo === 2 ? 0.45 : 0.28, rel = g.relleno[vez % g.relleno.length], tope = queda;
  if (queda >= 4 && estilo !== 2) pon(rel, florPorId(rel)!.precio < 3 ? 2 : 1);
  if (presupuesto >= 95 && estilo !== 1 && queda >= 5) { adornos.push("mar"); queda -= 5; }
  if (presupuesto >= 160 && queda >= 10) { adornos.push("cor"); queda -= 10; }
  const flor = g.con[0], cada = florPorId(flor)!.precio;
  for (let n = Math.round((tope * grandes) / cada); n > 0; n--) pon(flor);
  if (presupuesto >= 110) pon(rel, florPorId(rel)!.precio < 3 ? 2 : 1);
  for (let k = 0; k < 90; k++) if (!pon(rosas[k % rosas.length]) && !rosas.some((id) => pon(id))) break;
  if (queda >= 2) g.relleno.some((id) => pon(id));
  const papel = b.colores.includes(g.papel) ? g.papel : b.colores[vez % b.colores.length];
  return { ...DISENO_INICIAL, flores, base, papel, papel2: base === "ramo" ? g.papel2 : "", borde: base === "ramo", lazo: g.lazo, peluche, adornos };
}
