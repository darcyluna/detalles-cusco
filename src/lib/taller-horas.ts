/**
 * Horas de reparto, siempre en hora de Lima (UTC-5, sin horario de verano).
 *
 * Regla de darcy (22 dic 2026): manda la hora que pide el cliente. "A tiempo"
 * es llegar a esa hora, con 15 minutos de tolerancia al medir. Si lo quiere cuanto antes, el límite es una
 * hora desde que entró el pedido.
 */
const LIMA_OFFSET = "-05:00";

export function limaDate(at: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(at);
}

export function limaTime(at: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Lima",
    hour: "2-digit",
    minute: "2-digit",
  }).format(at);
}

/** Une fecha "2026-12-27" y hora "15:00" de Lima. Devuelve null si no son válidas. */
export function limaInstant(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const at = new Date(`${date}T${time}:00${LIMA_OFFSET}`);
  return Number.isNaN(at.getTime()) || limaDate(at) !== date ? null : at;
}

/**
 * Última hora escrita en un texto, como "15:00". En un rango manda el final:
 * "11:00–13:00" es 13:00 y "8:45-9:00 p. m." es 21:00. Con "first" manda la primera.
 */
export function parseHour(text: string, which: "last" | "first" = "last"): string | null {
  const matches = [...text.matchAll(/(?<!\d)(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?\s*m\b|(?<!\d)(\d{1,2}):(\d{2})(?!\d)/gi)];
  const last = matches.at(which === "first" ? 0 : -1);
  if (!last) return null;
  let hour = Number(last[1] ?? last[4]);
  const minute = Number(last[2] ?? last[5] ?? 0);
  const half = last[3]?.toLowerCase();
  if (half) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (half === "p" ? 12 : 0);
  }
  if (hour > 23 || minute > 59) return null;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** 24, 25 y 31 de diciembre, y de noche, la hora se coordina antes: no hay promesa de una hora. */
export function needsCoordination(at: Date): boolean {
  const hour = Number(limaTime(at).slice(0, 2));
  return hour >= 20 || hour < 8 || /-12-(24|25|31)$/.test(limaDate(at));
}

/** Hora acordada según lo que dejó el pedido, o null si hay que preguntarla. */
export function agreedFromOrder(order: {
  deliveryTiming: "now" | "scheduled";
  deliveryDate: string;
  deliverySlot: string;
  createdAt: string;
}): Date | null {
  const time = parseHour(order.deliverySlot);
  // "Hoy a las 6 p. m." puede llegar como inmediato: la hora escrita manda.
  if (order.deliveryTiming === "now" && !time) {
    const created = new Date(order.createdAt);
    return needsCoordination(created) ? null : new Date(created.getTime() + 60 * 60 * 1000);
  }
  return time ? limaInstant(order.deliveryDate, time) : null;
}
