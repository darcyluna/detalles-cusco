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
  /**
   * Desde cuándo se muestra en la web (hora de Lima, ISO con -05:00). Sirve para que una entrega
   * salga en la web a la misma hora que en redes (darcy, 29 dic: graduación, una por día).
   */
  desde?: string;
};

export const ENTREGAS: Entrega[] = [
  {
    id: "semana-gris-02ene",
    kind: "video",
    date: "2027-01-02",
    desde: "2027-01-14T19:30:00-05:00",
    title: "Para quien tuvo una semana gris",
    caption: "Girasoles, un pingüino de peluche y chocolates, con su dedicatoria",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "a-el-tambien-31dic",
    kind: "video",
    date: "2026-12-31",
    desde: "2027-01-13T19:30:00-05:00",
    title: "A él también se le sorprende",
    caption: "Rosas amarillas, un girasol, astromelias blancas y un gatito gris",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "rosa-te-quiero-31dic",
    kind: "video",
    date: "2026-12-31",
    desde: "2027-01-12T19:30:00-05:00",
    title: "Una rosa dice te quiero",
    caption: "Rosas rojas con un girasol y astromelias rosadas",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "fragil-31dic",
    kind: "video",
    date: "2026-12-31",
    desde: "2027-01-11T19:30:00-05:00",
    title: "Lleva algo muy frágil",
    caption: "Rosas rojas, girasoles, astromelias y un conejito rosado",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "globo-elefantito-31dic",
    kind: "video",
    date: "2026-12-31",
    desde: "2027-01-10T19:30:00-05:00",
    title: "Un globo que lo dice todo",
    caption: "Canasta con elefantito azul, peluche y piqueos, entregada en Santiago",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "acercate-31dic",
    kind: "video",
    date: "2026-12-31",
    desde: "2027-01-09T19:30:00-05:00",
    title: "Cusco, acércate",
    caption: "Rosas rojas, girasoles y astromelias, entregados el 31 de diciembre",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion-29dic-titulo-y-stitch",
    kind: "video",
    date: "2026-12-29",
    desde: "2027-01-05T19:30:00-05:00",
    title: "¿Cuánto pesa un título?",
    caption: "Pareja de Stitch con birrete para una graduada",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion-29dic-un-titulo-no-se-logra-solo",
    kind: "video",
    date: "2026-12-29",
    desde: "2027-01-04T19:30:00-05:00",
    title: "Un título no se logra solo",
    caption: "Graduación en familia con ramos de Detalles Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion-29dic-tus-madrugadas",
    kind: "video",
    date: "2026-12-29",
    desde: "2027-01-03T13:00:00-05:00",
    title: "Nadie vio tus madrugadas",
    caption: "Girasoles y rosas para una graduación",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion-29dic-levanta-ese-birrete",
    kind: "video",
    date: "2026-12-29",
    desde: "2027-01-02T13:00:00-05:00",
    title: "Levanta ese birrete",
    caption: "Ramos de graduación entregados en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion-29dic-gracias-por-confiar",
    kind: "video",
    date: "2026-12-29",
    desde: "2027-01-01T17:00:00-05:00",
    title: "Gracias por confiar",
    caption: "Ramos y detalles en una graduación en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion-29dic-mision-cumplida",
    kind: "video",
    date: "2026-12-29",
    desde: "2026-12-30T20:00:00-05:00",
    title: "¡Misión cumplida!",
    caption: "Detalles de graduación para toda la familia",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "graduacion-29dic-sacrificio-de-tus-padres",
    kind: "video",
    date: "2026-12-29",
    desde: "2026-12-29T19:15:00-05:00",
    title: "El sacrificio de tus padres",
    caption: "Ramos de graduación entregados en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "perrito-blanquito-30dic",
    kind: "video",
    date: "2026-12-30",
    title: "Misión cumplida",
    caption: "Perrito blanquito enamorado, entregado en San Sebastián",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "sol-de-cusco-30dic",
    kind: "video",
    date: "2026-12-30",
    title: "El sol también se regala",
    caption: "Ramo Sol de Cusco entregado en San Sebastián",
    aiLabel: "Voz de Zoe, generada con IA",
    desde: "2026-12-30T19:00:00-05:00",
  },
  {
    id: "pinguino-noche-29dic",
    kind: "video",
    date: "2026-12-29",
    title: "No importa la hora",
    caption: "Pingüino Enamorado entregado de noche en Wanchaq, coordinando la entrega",
    aiLabel: "Voz de Zoe, generada con IA",
  },
  {
    id: "pinguino-graduado-29dic",
    kind: "video",
    date: "2026-12-29",
    title: "Detrás de tu logro",
    caption: "Pingüino graduado con girasoles entregado bajo la lluvia en Cusco",
    aiLabel: "Voz de Zoe, generada con IA",
  },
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

/** ¿Ya se puede mostrar? Las que tienen "desde" esperan a esa hora (la misma de redes). */
export function entregaPublicada(e: Entrega, ahora = Date.now()) {
  return !e.desde || Date.parse(e.desde) <= ahora;
}
const ID_NO_PUBLICADO = new Set(ENTREGAS.filter((e) => e.desde).map((e) => e.id));
/** Para listas de ids (collage de la portada): oculta los que aún no salen en redes. */
export function idPublicado(id: string, ahora = Date.now()) {
  if (!ID_NO_PUBLICADO.has(id)) return true;
  const e = ENTREGAS.find((x) => x.id === id);
  return !e || entregaPublicada(e, ahora);
}

/** Entregas para el collage: las más recientes primero (regla de darcy: se suben el mismo día). */
export const ENTREGAS_RECIENTES = [...ENTREGAS].sort((a, b) =>
  (b.desde ?? b.date ?? "").localeCompare(a.desde ?? a.date ?? ""),
);

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export function fechaCorta(date?: string) {
  if (!date) return undefined;
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MESES[m - 1]}`;
}
