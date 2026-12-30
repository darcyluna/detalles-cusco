import type { MetadataRoute } from "next";
import { getPublishedCategories, getAllPublishedProducts } from "@/lib/catalog";
import { blogPosts } from "@/data/blog";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/flores-para-hoy`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/presupuesto/hasta-50`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/regalos-para-empresas`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/flores-a-cusco-desde-lima`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/nuestras-entregas`, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE_URL}/nosotros`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/contacto`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/envios-y-garantia`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacidad`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terminos-y-condiciones`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/libro-de-reclamaciones`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.6 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const categories = await getPublishedCategories();
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const products = await getAllPublishedProducts();
  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/producto/${p.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...blogRoutes, ...categoryRoutes, ...productRoutes];
}
