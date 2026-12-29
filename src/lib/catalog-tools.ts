import { getAllCategories, getAllPublishedProducts, type Product } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { ENTREGAS_RECIENTES, archivoEntrega, entregaPublicada } from "@/data/entregas";
import { realProducts, realProductsDic16, realProductsDic22, realProductsDic23, realProductsDic24, realProductsDic26, realProductsDic27, realProductsDic27b } from "@/data/real-products";

/** Ocasiones de cada ramo real (las mismas que usa Sofía en WhatsApp), por slug. */
const OCCASIONS = new Map([...realProducts, ...realProductsDic16, ...realProductsDic22, ...realProductsDic23, ...realProductsDic24, ...realProductsDic26, ...realProductsDic27, ...realProductsDic27b].map((p) => [p.slug, p.occasion]));

/**
 * Ramos con girasoles que se ofrecen para Navidad (darcy, 22 dic), en orden de
 * prioridad: si la búsqueda dice "navidad", salen primero y en este orden.
 */
const NAVIDAD_PRIORIDAD = [
  "ramo-20-rosas-rojas",
  "ramo-rojo-gran-gala", "ramo-girasoles-rosas-rojas-premium", "ramo-girasoles-mariposa",
  "ramo-rosas-rojas-girasol", "ramo-girasol-rosas-rojas", "ramo-sol-de-cusco",
  "ramo-sol-y-oro", "caja-sol-radiante", "ramo-girasoles-fucsia",
  "ramo-fucsia-girasoles-grande", "ramo-cielo-azul", "ramo-lila-girasol",
];

/**
 * Herramientas de solo lectura sobre el catálogo publicado, pensadas para
 * el agente de WhatsApp (Sofía en SendPulse) vía MCP. Así Sofía siempre ve los
 * mismos productos, precios y fotos que la web, sin copiarlos a mano.
 */

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function absoluteImage(image?: string) {
  if (!image) return undefined;
  return /^https?:\/\//.test(image) ? image : `${SITE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

function formatProduct(p: Product, categoryName: string) {
  const price = p.price > 0 ? `S/ ${p.price}` : "precio por confirmar";
  const before = p.price > 0 && p.compareAtPrice ? ` (antes S/ ${p.compareAtPrice})` : "";
  const occasion = OCCASIONS.get(p.slug);
  const badge = p.badge ? ` [${p.badge}]` : "";
  const stock =
    p.stock === undefined ? "" : p.stock > 0 ? ` (quedan ${p.stock})` : " (AGOTADO: no ofrecer)";
  const includes = p.includes?.length ? ` Incluye: ${p.includes.join(", ")}.` : "";
  return [
    `- ${p.name}, ${price}${before}${badge}${stock}`,
    `  Categoría: ${categoryName}. ${p.description}${includes}`.trim(),
    ...(occasion ? [`  Ideal para: ${occasion}`] : []),
    `  Foto: ${absoluteImage(p.image) ?? "sin foto"}`,
    ...(p.video ? [`  Video: ${absoluteImage(p.video)}`] : []),
  ].join("\n");
}

export type CatalogSearch = {
  consulta?: string;
  categoria?: string;
  precio_max?: number;
};

export async function searchCatalog(input: CatalogSearch): Promise<string> {
  const [products, categories] = await Promise.all([getAllPublishedProducts(), getAllCategories()]);
  const categoryName = new Map(categories.map((c) => [c.slug, c.name]));

  let list = products;
  if (input.categoria) {
    const wanted = normalize(input.categoria);
    list = list.filter(
      (p) =>
        normalize(p.categorySlug).includes(wanted) ||
        normalize(categoryName.get(p.categorySlug) ?? "").includes(wanted)
    );
  }
  if (input.precio_max && Number.isFinite(input.precio_max)) {
    list = list.filter((p) => p.price <= Number(input.precio_max));
  }
  if (input.consulta) {
    const words = normalize(input.consulta).split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    if (words.length) {
      const scored = list
        .map((p) => {
          const hay = normalize(
            [p.name, p.description, p.includes?.join(" "), categoryName.get(p.categorySlug), p.badge, OCCASIONS.get(p.slug)]
              .filter(Boolean)
              .join(" ")
          );
          return { p, score: words.filter((w) => hay.includes(w)).length };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score);
      if (words.some((w) => w.startsWith("navid"))) {
        const rank = (slug: string) => {
          const i = NAVIDAD_PRIORIDAD.indexOf(slug);
          return i === -1 ? Infinity : i;
        };
        scored.sort((a, b) => rank(a.p.slug) - rank(b.p.slug) || b.score - a.score);
      }
      list = scored.map((x) => x.p);
    }
  }

  if (list.length === 0) {
    return "No encontré productos con ese filtro. Prueba sin filtros para ver todo el catálogo.";
  }
  const header = `Catálogo actual de detallescusco.com (${list.length} productos, precios en soles; "precio por confirmar" = aún sin precio):`;
  return [
    header,
    ...list.slice(0, 40).map((p) => formatProduct(p, categoryName.get(p.categorySlug) ?? p.categorySlug)),
    entregasReales(),
  ].join("\n");
}

/**
 * Videos de entregas reales a clientes (los mismos de la portada), para que
 * Sofía muestre cómo llegan los pedidos. Todos pesan menos de 16 MB (límite
 * de WhatsApp).
 */
function entregasReales(): string {
  const items = ENTREGAS_RECIENTES.filter((e) => e.kind === "video" && entregaPublicada(e)).map(
    (e) => `- ${e.title}: ${SITE_URL}/videos/entregas/${archivoEntrega(e.id)}.mp4${e.aiLabel ? ` (${e.aiLabel})` : e.aiVoice ? " (voz generada con IA)" : ""}`
  );
  return ["", "Videos de entregas reales (para mostrar cómo llegan los pedidos):", ...items].join("\n");
}
