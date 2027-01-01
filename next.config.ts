import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El generador de tarjetas se lee del disco y solo se entrega con sesión del equipo.
  outputFileTracingIncludes: { "/taller/tarjetas": ["src/generador/**/*"] },
  /* config options here */
  // La etapa de colegios terminó (darcy, 22 dic 2026): la página ya no existe.
  async redirects() {
    return [
      { source: "/colegios-y-promociones", destination: "/", permanent: true },
      // Productos retirados que Google aún tiene guardados (Search Console, 404 al 18 dic 2026):
      // se mandan a su categoría para no perder visitas.
      { source: "/producto/canasta-girasoles-rosas-graduacion", destination: "/graduaciones", permanent: true },
      { source: "/producto/ramo-panda-girasoles", destination: "/ramo-con-peluche", permanent: true },
      { source: "/producto/ramo-eterno-happy-birthday", destination: "/rosas-eternas", permanent: true },
      { source: "/producto/cesta-navidena-de-lujo", destination: "/", permanent: true },
      // Search Console, 404 al 27 dic 2026: productos sin foto real que ya no se muestran.
      { source: "/producto/ramo-osito-rosa", destination: "/ramo-con-peluche", permanent: true },
      { source: "/producto/ramo-cerdito-tierno", destination: "/ramo-con-peluche", permanent: true },
      { source: "/producto/ramo-encanto-premium", destination: "/flores", permanent: true },
      { source: "/producto/caja-6-rosas-premium", destination: "/flores", permanent: true },
      { source: "/producto/ramo-graduacion-osito", destination: "/graduaciones", permanent: true },
      { source: "/producto/ramo-eterno-feliz-aniversario", destination: "/rosas-eternas", permanent: true },
      { source: "/producto/ramo-eterno-te-quiero-mucho", destination: "/rosas-eternas", permanent: true },
      // Videos de entregas rehechos en formato "Ramo protagonista" (28 dic): los enlaces viejos
      // que SofIA ya mandó llevan a la versión nueva.
      ...["caja-peluche-26dic", "dos-ramos-24dic", "dos-ramos", "globo-cumpleanos-18dic", "graduacion",
        "ramo-ferrero-24dic", "ramo-gerbera-26dic", "ramo-rosas-27dic", "rosas-puesto-18dic", "sorpresa"].map((id) => ({
        source: `/videos/entregas/${id}.mp4`,
        destination: `/videos/entregas/${id}-protagonista.mp4`,
        permanent: false,
      })),
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
