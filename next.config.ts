import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // La etapa de colegios terminó (darcy, 22 dic 2026): la página ya no existe.
  async redirects() {
    return [{ source: "/colegios-y-promociones", destination: "/", permanent: true }];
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
