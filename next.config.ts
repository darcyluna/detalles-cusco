import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
