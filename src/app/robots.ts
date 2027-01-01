import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/taller", "/entrega", "/v/", "/mi-tarjeta/", "/gracias/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
