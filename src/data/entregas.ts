// "Nuestras entregas": videos y fotos REALES de entregas a clientes (pedido de
// darcy, 17 dic 2026). Solo material con autorización de la persona que sale.
// Para sumar una entrega: subir el video a public/videos/entregas/ (o la foto a
// public/entregas/) y agregar una fila aquí. Nunca poner nombre, teléfono ni el
// texto de la tarjeta: la dedicatoria se difumina antes de subir.

export type Entrega = {
  id: string;
  kind: "video" | "foto";
  /** Video: /videos/entregas/<archivo>.mp4. Foto o póster: /entregas/<archivo>.jpg (ver archivoEntrega). */
  title: string;
  caption: string;
  /** La voz del video es generada con IA (se indica en pantalla). */
  aiVoice?: boolean;
  /** Etiqueta de IA más específica (p. ej. presentadora Zoe). Reemplaza a "Voz generada con IA". */
  aiLabel?: string;
  /** Día de la entrega (AAAA-MM-DD). Las más nuevas salen primero. */
  date?: string;
};

export const ENTREGAS: Entrega[] = [
  {
    id: "pareja-stitch-andina-29dic",
    kind: "video",
    date: "2026-12-29",
    title: "Entregado en menos de una hora",
    caption: "Pareja de Stitch con rosas amarillas entregada en la Universidad Andina",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "san-sebastian-28dic",
    kind: "video",
    date: "2026-12-28",
    title: "Entregado en 36 minutos",
    caption: "Ramo Jardín Rosado entregado en San Sebastián",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "pinguino-28dic",
    kind: "video",
    date: "2026-12-28",
    title: "¡Misión cumplida! El pingüino ya llegó",
    caption: "Pingüino Enamorado entregado en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "ramo-rosas-27dic",
    kind: "video",
    date: "2026-12-27",
    title: "Ramo de rosas",
    caption: "Ramo de rosas entregado en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "caja-peluche-26dic",
    kind: "video",
    date: "2026-12-26",
    title: "Caja sorpresa con peluche",
    caption: "Caja con peluche, globo y golosinas entregada en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "ramo-gerbera-26dic",
    kind: "video",
    date: "2026-12-26",
    title: "Gerbera, rosas y claveles",
    caption: "Ramo con gerbera, rosas y claveles entregado en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "dos-ramos-24dic",
    kind: "video",
    date: "2026-12-24",
    title: "Dos detalles, una sola sonrisa",
    caption: "Un ramo amarillo y uno rosado con globo, entregados en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "ramo-ferrero-24dic",
    kind: "video",
    date: "2026-12-24",
    title: "Rosas, girasoles y Ferrero",
    caption: "Ramo con chocolates Ferrero entregado en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "rosas-puesto-18dic",
    kind: "video",
    date: "2026-12-18",
    title: "Rosas rosadas en su trabajo",
    caption: "Llevamos el ramo hasta su puesto, a la hora acordada",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "globo-cumpleanos-18dic",
    kind: "video",
    date: "2026-12-18",
    title: "Cumpleaños con globo y peluche",
    caption: "Rosas, peluche y globo de cumpleaños en la puerta indicada",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion",
    date: "2026-12-17",
    kind: "video",
    title: "Graduación · 2:00 p. m.",
    caption: "Girasoles, lirios y peluche graduado, a la hora exacta",
    aiVoice: true,
  },
  {
    id: "sorpresa",
    date: "2026-12-17",
    kind: "video",
    title: "Sorpresa en el salón",
    caption: "Ramo, peluche gigante y chocolates, directo a su sitio",
  },
  {
    id: "dos-ramos",
    date: "2026-12-17",
    kind: "video",
    title: "Dos ramos, una visita",
    caption: "Girasoles y rosas rosadas, en la puerta indicada",
  },
];

/**
 * Nombre del archivo de cada entrega. Las 10 se rehicieron en el formato "Ramo protagonista"
 * (darcy, 28 dic) con nombre nuevo para que no quede la versión vieja en caché.
 */
const PROTAGONISTA = new Set([
  "caja-peluche-26dic", "dos-ramos-24dic", "dos-ramos", "globo-cumpleanos-18dic", "graduacion",
  "ramo-ferrero-24dic", "ramo-gerbera-26dic", "ramo-rosas-27dic", "rosas-puesto-18dic", "sorpresa",
]);
export function archivoEntrega(id: string) {
  return PROTAGONISTA.has(id) ? `${id}-protagonista` : id;
}

/** Video de la portada (con voz en off). */
export const HERO_ENTREGA = ENTREGAS.find((e) => e.id === "graduacion") ?? ENTREGAS[0];

/** Entregas para el collage: las más recientes primero (regla de darcy: se suben el mismo día). */
export const ENTREGAS_RECIENTES = [...ENTREGAS].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export function fechaCorta(date?: string) {
  if (!date) return undefined;
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MESES[m - 1]}`;
}
