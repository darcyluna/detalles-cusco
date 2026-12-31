// URL pública del sitio. En producción siempre es el dominio propio, aunque
// NEXT_PUBLIC_SITE_URL apunte a otro host, para que canonical, sitemap y
// Open Graph no usen el dominio de Vercel.
const PRODUCTION_URL = "https://detallescusco.com";

export const SITE_URL =
  process.env.VERCEL_ENV === "production"
    ? PRODUCTION_URL
    : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100");

export const INSTAGRAM_URL = "https://www.instagram.com/info.detallescusco/";
export const TIKTOK_URL = "https://www.tiktok.com/@detallescusco.oficial";

/**
 * Enlace para dejar reseña en Google (Perfil de Empresa). Vacío mientras el
 * perfil no exista: el botón de reseñas se oculta solo.
 */
export const GOOGLE_REVIEW_URL = "";

// Canal de YouTube (darcy, 31 dic: antes @DetallesCusco1).
export const YOUTUBE_URL = "https://www.youtube.com/@DetallesCusco.oficial";
export const FACEBOOK_URL = "https://www.facebook.com/1375646265641407";
