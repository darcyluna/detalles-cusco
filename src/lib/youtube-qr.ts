/** Enlaces de YouTube para el QR de la tarjeta: solo YouTube, en su forma corta. */

const HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtu.be"]);
const ID = /^[A-Za-z0-9_-]{11}$/;

/** Devuelve https://youtu.be/<id> o null si no es un video de YouTube. */
export function enlaceYoutubeCorto(texto: string): string | null {
  const id = idVideoYoutube(texto);
  return id ? `https://youtu.be/${id}` : null;
}

/** Devuelve el id de 11 caracteres del video, o null si no es un video de YouTube. */
export function idVideoYoutube(texto: string): string | null {
  let url: URL;
  try {
    url = new URL(texto.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (!HOSTS.has(host)) return null;

  let id: string | null = null;
  if (host.endsWith("youtu.be")) {
    id = url.pathname.split("/")[1] ?? null;
  } else if (url.pathname === "/watch") {
    id = url.searchParams.get("v");
  } else {
    const [, tipo, valor] = url.pathname.split("/");
    if (tipo === "shorts" || tipo === "live" || tipo === "embed") id = valor ?? null;
  }
  return id && ID.test(id) ? id : null;
}

/** Fecha (hora de Lima) en que toca borrar el video: 30 días después de hoy. */
export function fechaParaBorrar(desde = new Date()): string {
  const d = new Date(desde.getTime() + 30 * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString("es-PE", { timeZone: "America/Lima", weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
