/** Foto del ramo armado en 3D, guardada en el navegador del cliente para mostrarla en el carrito. */
const CLAVE = "detalles-cusco-ramo-foto:";

export function guardarFoto(slug: string, url: string) {
  try {
    // solo se guardan las últimas: cada foto pesa unos 30 KB
    const viejas = Object.keys(localStorage).filter((k) => k.startsWith(CLAVE));
    if (viejas.length >= 6) localStorage.removeItem(viejas[0]);
    localStorage.setItem(CLAVE + slug, url);
  } catch {}
}
export function leerFoto(slug: string): string | undefined {
  try { return localStorage.getItem(CLAVE + slug) ?? undefined; } catch { return undefined; }
}

/** Dedicatoria escrita en el simulador: pasa sola a la página de pago. No viaja en el enlace del ramo. */
const DEDICATORIA = "detalles-cusco-dedicatoria";
export const MAX_DEDICATORIA = 160;
export function guardarDedicatoria(t: string) { try { if (t.trim()) localStorage.setItem(DEDICATORIA, t); else localStorage.removeItem(DEDICATORIA); } catch {} }
export function leerDedicatoria(): string { try { return (localStorage.getItem(DEDICATORIA) ?? "").slice(0, MAX_DEDICATORIA); } catch { return ""; } }
