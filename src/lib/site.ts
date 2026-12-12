// URL pública del sitio. En producción siempre es el dominio propio, aunque
// NEXT_PUBLIC_SITE_URL apunte a otro host, para que canonical, sitemap y
// Open Graph no usen el dominio de Vercel.
const PRODUCTION_URL = "https://detallescusco.com";

export const SITE_URL =
  process.env.VERCEL_ENV === "production"
    ? PRODUCTION_URL
    : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100");

export const INSTAGRAM_URL = "https://www.instagram.com/info.detallescusco/";
export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61597108231328";
