export type DeliveryZone = {
  name: string;
  fee: number;
  /** Estimated minutes from order confirmation to arrival. */
  etaMinutes: number;
};

/**
 * Placeholder delivery zones, fees and ETAs for Cusco. Ajusta nombres,
 * tarifas y tiempos reales de cobertura antes de lanzar — estos valores
 * son un punto de partida razonable, no datos confirmados del negocio.
 *
 * El cliente puede elegir entrega inmediata (se despacha apenas se
 * confirma el pago) o agendar una fecha/hora futura desde el checkout.
 */
export const DELIVERY_ZONES: DeliveryZone[] = [
  { name: "Wanchaq", fee: 10, etaMinutes: 45 },
  { name: "Centro Histórico", fee: 12, etaMinutes: 45 },
  { name: "San Blas", fee: 12, etaMinutes: 45 },
  { name: "Santiago", fee: 12, etaMinutes: 60 },
  { name: "San Sebastián", fee: 15, etaMinutes: 75 },
  { name: "San Jerónimo", fee: 15, etaMinutes: 75 },
  { name: "Saylla", fee: 20, etaMinutes: 90 },
];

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
