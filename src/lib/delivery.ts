export type DeliveryZone = {
  name: string;
  fee: number;
  /** Estimated minutes from order confirmation to arrival. */
  etaMinutes: number;
};

/**
 * Zonas y tarifas estándar de delivery en Cusco (darcy, 21 dic 2026): Cusco
 * Cercado, Wanchaq y Santiago 10, San Sebastián 12, San Jerónimo 15, Saylla y
 * Poroy 20, Arco Tica Tica 18, Universidad Continental 20 y recojo en tienda
 * gratis. Pueden variar según la ubicación exacta (pin de Google Maps). Otras
 * zonas se cotizan después de revisar la ubicación.
 *
 * El cliente puede elegir entrega inmediata (se despacha apenas se
 * confirma el pago, mínimo 1 hora) o agendar una fecha/hora futura.
 */
export const DELIVERY_ZONES: DeliveryZone[] = [
  { name: "Recojo en tienda", fee: 0, etaMinutes: 60 },
  { name: "Wanchaq", fee: 10, etaMinutes: 60 },
  { name: "Santiago", fee: 10, etaMinutes: 60 },
  { name: "San Sebastián", fee: 12, etaMinutes: 75 },
  { name: "San Jerónimo", fee: 15, etaMinutes: 75 },
  { name: "Arco Tica Tica", fee: 18, etaMinutes: 75 },
  { name: "Universidad Continental", fee: 20, etaMinutes: 90 },
  { name: "Cusco Cercado", fee: 10, etaMinutes: 60 },
  { name: "Saylla", fee: 20, etaMinutes: 90 },
  { name: "Poroy", fee: 20, etaMinutes: 90 },
];

function normalizeZone(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const ZONE_ALIASES: Record<string, string> = {
  continental: "Universidad Continental",
  "u continental": "Universidad Continental",
  ticatica: "Arco Tica Tica",
  "tica tica": "Arco Tica Tica",
  tienda: "Recojo en tienda",
  recojo: "Recojo en tienda",
  cercado: "Cusco Cercado",
  centro: "Cusco Cercado",
  "centro historico": "Cusco Cercado",
  wanchaq: "Wanchaq",
  huanchac: "Wanchaq",
};

/** Busca una zona por nombre exacto o, si no, ignorando tildes, mayúsculas y espacios ("san jeronimo", "arco ticatica"). */
export function findZoneLoose(name: string) {
  const exact = getZoneByName(name);
  if (exact) return exact;
  const n = normalizeZone(name);
  if (!n) return undefined;
  const compact = (t: string) => t.replace(/ /g, "");
  const byName =
    DELIVERY_ZONES.find((z) => compact(normalizeZone(z.name)) === compact(n)) ??
    DELIVERY_ZONES.find(
      (z) =>
        compact(n).includes(compact(normalizeZone(z.name))) ||
        (n.length >= 5 && compact(normalizeZone(z.name)).includes(compact(n)))
    );
  if (byName) return byName;
  const alias = Object.keys(ZONE_ALIASES).find((a) => n === a || n.includes(a) || compact(n).includes(compact(a)));
  return alias ? getZoneByName(ZONE_ALIASES[alias]) : undefined;
}

export function getZoneByName(name: string) {
  return DELIVERY_ZONES.find((z) => z.name === name);
}

export function isZoneCovered(zone: string) {
  return Boolean(getZoneByName(zone));
}

export function formatEta(etaMinutes: number) {
  if (etaMinutes < 60) return `${etaMinutes} min`;
  const hours = Math.floor(etaMinutes / 60);
  const mins = etaMinutes % 60;
  return mins > 0 ? `${hours} h ${mins} min` : `${hours} h`;
}

/** Después de este horario la atención sigue por WhatsApp, pero la entrega se coordina antes. */
export const NIGHT_DELIVERY_NOTE =
  "Las entregas después de las 9:00 p. m. se coordinan previamente por WhatsApp.";

export const DELIVERY_TIME_WINDOWS = [
  "09:00–11:00",
  "11:00–13:00",
  "13:00–15:00",
  "15:00–17:00",
  "17:00–19:00",
  "19:00–21:00",
];

/** Returns coverage, fee and estimated time for an immediate delivery. */
export function getDeliveryEta(zone: string) {
  const match = getZoneByName(zone);
  if (!match) {
    return { covered: false as const };
  }
  return {
    covered: true as const,
    zone: match.name,
    fee: match.fee,
    etaMinutes: match.etaMinutes,
    etaLabel: `Entrega inmediata (~${formatEta(match.etaMinutes)} desde la confirmación)`,
  };
}
