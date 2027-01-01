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
