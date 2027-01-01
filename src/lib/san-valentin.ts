/**
 * Reservas de San Valentín 2027 (reglas aprobadas por darcy, 30 dic 2026 y 1 ene 2027).
 * La ficha /san-valentin se abre sola el lunes 11 ene 2027 y se cierra después del 12 feb.
 */
export const SV_ABRE = "2027-01-11";
export const SV_CIERRA = "2027-02-12"; // último día para reservar
export const SV_PRECIO_HOY_HASTA = "2027-01-31";
// darcy (1 ene, por voz): tres días de San Valentín; el viernes 12 apunta a entregas en el trabajo.
export const SV_DIAS = [
  { fecha: "2027-02-12", nombre: "Viernes 12 de febrero (en su trabajo)" },
  { fecha: "2027-02-13", nombre: "Sábado 13 de febrero" },
  { fecha: "2027-02-14", nombre: "Domingo 14 de febrero" },
] as const;
export const SV_FRANJAS = ["8 a. m. - 12 m.", "12 m. - 4 p. m.", "4 p. m. - 9 p. m."] as const;
export const SV_PRINCIPAL = "ramo-pinguino-enamorado";
/** Categorías que entran en la ficha (sin peluches sueltos ni graduación). */
export const SV_CATEGORIAS = ["enamora", "flores", "ramo-con-peluche", "rosas-eternas"];
/** Marca que deja la ficha para que el checkout arranque en modo reserva. */
export const SV_MARCA = "dc-reserva-san-valentin";

/** Campaña de oficinas (darcy, 1 ene): el viernes 12 se reserva hasta el jueves 11 a las 6 p. m. de Lima. */
export const SV_CIERRE_VIERNES = "2027-02-11T18:00:00-05:00";
export const SV_GARANTIA =
  "Si llegamos después del horario que elegiste por culpa nuestra, te devolvemos el delivery (no aplica si la dirección está mal o la persona no está).";
/** Días que todavía se pueden elegir. */
export function diasDisponibles(now = new Date()) {
  return SV_DIAS.filter((d) => d.fecha !== "2027-02-12" || now.getTime() < new Date(SV_CIERRE_VIERNES).getTime());
}

export const esDiaSanValentin = (fecha: string) => SV_DIAS.some((d) => d.fecha === fecha);

/** Fecha de Lima AAAA-MM-DD. */
export function hoyLima(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(now);
}

/** true si la ficha ya está abierta (o si se pide la vista previa). */
export function reservasAbiertas(now = new Date()) {
  const hoy = hoyLima(now);
  return hoy >= SV_ABRE && hoy <= SV_CIERRA;
}
