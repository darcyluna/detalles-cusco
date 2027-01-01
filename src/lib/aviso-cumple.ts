import { florPorId, ramoSugerido } from "@/lib/flores";
import type { SpecialDate } from "@/lib/customers";
import type { Product } from "@/lib/catalog";

/** Regla de darcy: se avisa 2 días antes. */
export const DIAS_AVISO = 2;

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** "hoy", "mañana" o "el sábado", contando desde hoy en Cusco. */
export function cuandoEs(dias: number, hoy: Date = new Date()): string {
  if (dias === 0) return "hoy";
  if (dias === 1) return "mañana";
  const lima = new Date(hoy.getTime() - 5 * 3600_000);
  return `el ${DIAS[(lima.getUTCDay() + dias) % 7]}`;
}

/** El mensaje que darcy manda con un toque: fecha, flor favorita y un ramo concreto. */
export function mensajeAviso(d: SpecialDate, dias: number, ramo?: { name: string; slug: string }, hoy: Date = new Date()): string {
  const cliente = d.customerName.trim().split(/\s+/)[0] ?? "";
  // Muchos pedidos de WhatsApp tienen el número en lugar del nombre: ahí se saluda sin nombre.
  const saludo = /\p{L}{2,}/u.test(cliente) ? `Hola, ${cliente}` : "Hola";
  const aniversario = /anivers/i.test(d.relationship);
  const fecha = aniversario ? `es su aniversario con ${d.personName}` : `cumple años ${d.personName}`;
  const gusto = florPorId(d.flower)?.gusto;
  const partes = [`${saludo} 🌸 Somos Detalles Cusco. ${cuandoEs(dias, hoy).replace(/^./, (c) => c.toUpperCase())} ${fecha}.`];
  if (gusto) partes.push(`Le gustan ${gusto}.`);
  partes.push(
    ramo
      ? `¿Le armo su ramo ${ramo.name.replace(/^ramo\s+/i, "")}? https://detallescusco.com/producto/${ramo.slug}`
      : "¿Le armo un ramo?"
  );
  return partes.join(" ");
}

export type Aviso = SpecialDate & { mensaje: string; ramo?: string; days: number };

export function prepararAvisos(fechas: (SpecialDate & { days: number })[], productos: Product[], hoy: Date = new Date()): Aviso[] {
  return fechas.map((d) => {
    const ramo = ramoSugerido(d.flower, productos);
    return { ...d, ramo: ramo?.name, mensaje: mensajeAviso(d, d.days, ramo, hoy) };
  });
}
