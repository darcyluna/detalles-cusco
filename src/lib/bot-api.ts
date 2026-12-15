import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

/** Comprueba la cabecera `Authorization: Bearer <BOT_API_TOKEN>`. */
export function isBotAuthorized(request: NextRequest) {
  const expected = process.env.BOT_API_TOKEN;
  if (!expected) return false;
  const header = request.headers.get("authorization") ?? "";
  const given = header.replace(/^Bearer\s+/i, "").trim();
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Texto limpio; ignora variables de SendPulse sin reemplazar ({{x}}). */
export function cleanText(value: unknown, max = 500): string | undefined {
  if (value === undefined || value === null) return undefined;
  const s = String(value).trim();
  if (!s || /^\{\{.*\}\}$/.test(s)) return undefined;
  return s.slice(0, max);
}

/**
 * Normaliza un celular peruano a solo dígitos con código de país:
 * "974 268 968" → "51974268968". Devuelve undefined si no parece un número.
 */
export function normalizePhone(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.length === 9 && digits.startsWith("9")) return `51${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return undefined;
}

const MONTHS: Record<string, number> = {
  ene: 1, enero: 1, feb: 2, febrero: 2, mar: 3, marzo: 3, abr: 4, abril: 4,
  may: 5, mayo: 5, jun: 6, junio: 6, jul: 7, julio: 7, ago: 8, agosto: 8,
  set: 9, sep: 9, sept: 9, septiembre: 9, setiembre: 9, oct: 10, octubre: 10,
  nov: 11, noviembre: 11, dic: 12, diciembre: 12,
};

/**
 * Convierte una fecha escrita por una persona en "MM-DD".
 * Acepta "2026-12-20", "20/12", "20-12-2026", "20 de diciembre", "20 dic".
 */
export function parseMonthDay(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const text = raw
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  let month: number | undefined;
  let day: number | undefined;

  const iso = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  const dmy = text.match(/\b(\d{1,2})\s*[/.-]\s*(\d{1,2})\b/);
  const named = text.match(/\b(\d{1,2})\s*(?:de\s+)?([a-z]{3,10})/);
  if (iso) {
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else if (dmy) {
    day = Number(dmy[1]);
    month = Number(dmy[2]);
  } else if (named && MONTHS[named[2]]) {
    day = Number(named[1]);
    month = MONTHS[named[2]];
  }
  if (!month || !day || month > 12 || day > 31) return undefined;
  return `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
