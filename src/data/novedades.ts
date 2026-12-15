/**
 * NOVEDADES PARA DETALLITO
 * ------------------------
 * Este es el único archivo que hay que tocar para que Detallito (el chat
 * de la web) y el asistente de WhatsApp se enteren de lo que estamos
 * haciendo en redes: sorteos, promos, campañas, horarios especiales.
 *
 * Cómo agregar una novedad:
 *   1. Copia uno de los bloques de NOVEDADES de abajo.
 *   2. Cambia `desde` y `hasta` (formato AAAA-MM-DD, hora de Cusco).
 *      Detallito solo la menciona entre esas fechas, así que no hace falta
 *      borrar las viejas: se apagan solas.
 *   3. Escribe en `detalle` lo que el cliente debe saber, como se lo
 *      contarías a alguien en la tienda. No pongas precios aquí si ya están
 *      en el catálogo: Detallito los consulta en vivo.
 *   4. Guarda, haz commit y publica la web (ver docs/actualizar-detallito.md).
 */

export type Novedad = {
  /** Nombre corto para reconocerla. */
  titulo: string;
  /** Primer día en que Detallito la menciona (AAAA-MM-DD). */
  desde: string;
  /** Último día en que Detallito la menciona (AAAA-MM-DD), incluido. */
  hasta: string;
  /** Lo que Detallito sabe y puede contar. */
  detalle: string;
};

export const REDES = {
  whatsapp: "944 370 232 (wa.me/51944370232)",
  instagram: "@info.detallescusco (instagram.com/info.detallescusco)",
  facebook: 'Página "Detalles Cusco" (facebook.com/profile.php?id=61597108231328)',
  web: "detallescusco.com",
};

export const NOVEDADES: Novedad[] = [
  {
    titulo: "Sorteo de Navidad",
    desde: "2026-12-15",
    hasta: "2026-12-23",
    detalle: `Sorteamos un ramo de girasoles en Instagram y Facebook.
El post del sorteo sale el viernes 18 de diciembre a las 7:30 pm.
Para participar: seguir a @info.detallescusco (o la Página de Facebook),
darle me gusta al post del sorteo y etiquetar a 2 amigos en los comentarios.
Se puede participar hasta el martes 22 de diciembre a las 6:00 pm y el
ganador se anuncia ese mismo martes 22 a las 8:00 pm en nuestras redes.
Solo para Cusco ciudad, y el premio se entrega antes del 24 de diciembre.
Si preguntan por sorteos, concursos o promos, cuéntales siempre del sorteo
(antes del 18, que sale este viernes) e invítalos a seguirnos para no perdérselo.`,
  },
  {
    titulo: "Navidad: reservas para el 24 y 25",
    desde: "2026-12-14",
    hasta: "2026-12-25",
    detalle: `Temporada de Navidad. Lo que más se está pidiendo son la
Cesta Navideña de Lujo y la Caja Navideña con Flores y Espumante (consulta
sus precios en la categoría navidad, tienen precio de oferta). Se pueden
reservar ya para entregar el 24 o el 25 a la hora que el cliente elija; los
cupos por zona son limitados, así que conviene reservar con tiempo por
WhatsApp. El 24 y el 25 de diciembre sí atendemos y entregamos.`,
  },
  {
    titulo: "Regalos para empresas",
    desde: "2026-12-14",
    hasta: "2026-12-31",
    detalle: `Armamos pedidos corporativos de Navidad (cestas, flores y
tarjeta personalizada) para clientes o equipos. Que escriban por WhatsApp
con la cantidad y se les cotiza el mismo día.`,
  },
  {
    titulo: "Regalo a distancia",
    desde: "2026-12-14",
    hasta: "2027-01-31",
    detalle: `Si el cliente vive fuera de Cusco y quiere sorprender a su
familia aquí: pide por WhatsApp, paga con Yape o Plin, nosotros entregamos
con su dedicatoria y le mandamos foto de la entrega.`,
  },
  {
    titulo: "Año Nuevo en amarillo",
    desde: "2026-12-26",
    hasta: "2027-01-01",
    detalle: `En Perú se recibe el año de amarillo: recomendamos girasoles
para la buena suerte (Girasoles Ternura Premium y Girasoles Romance
Premium) y la caja con flores y espumante para brindar. Hay delivery el 31
en todo Cusco; el 31 los pedidos se toman hasta la tarde para entregar el
mismo día. El 1 de enero también atendemos y entregamos.`,
  },
  {
    titulo: "Graduaciones de verano",
    desde: "2027-01-02",
    hasta: "2027-02-28",
    detalle: `Temporada de graduaciones: tenemos la categoría
graduaciones (por ejemplo el Panda Graduado con Flores) y lo podemos llevar
directo a la ceremonia si nos pasan hora y lugar por WhatsApp.`,
  },
];

const ZONA_HORARIA = "America/Lima"; // misma hora que Cusco

function hoyEnCusco(now: Date): string {
  // en-CA formatea como AAAA-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA }).format(now);
}

function fechaLegible(now: Date): string {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: ZONA_HORARIA,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
}

export function novedadesActivas(now: Date = new Date()): Novedad[] {
  const hoy = hoyEnCusco(now);
  return NOVEDADES.filter((n) => n.desde <= hoy && hoy <= n.hasta);
}

/** Bloque de texto que se agrega al prompt de los asistentes. */
export function contextoNovedades(now: Date = new Date()): string {
  const activas = novedadesActivas(now);
  const lista =
    activas.length > 0
      ? activas.map((n) => `### ${n.titulo}\n${n.detalle}`).join("\n\n")
      : "Ahora mismo no hay promos ni sorteos especiales.";

  return `## Lo que está pasando en Detalles Cusco
Hoy es ${fechaLegible(now)} (hora de Cusco).

${lista}

## Dónde encontrarnos
- WhatsApp: ${REDES.whatsapp}
- Instagram: ${REDES.instagram}
- Facebook: ${REDES.facebook}
- Web: ${REDES.web}
Si alguien pregunta por nuestras redes, invítalo a seguirnos: ahí salen
las promos y los sorteos primero.
No inventes promos, descuentos ni sorteos que no estén en esta lista.`;
}
