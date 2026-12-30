import { query } from "@/lib/db";
import { getAllPublishedProducts } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

/**
 * Archivo de productos para el catálogo de WhatsApp Business del 944 (Meta Commerce Manager).
 * darcy (29 dic): todo cambio de precio y todo producto nuevo de la web va también al catálogo.
 * Meta lo lee solo cada día desde https://detallescusco.com/catalogo-meta.csv.
 *
 * - id = slug de la web (los mismos id del CSV que ya se subió: así Meta actualiza, no duplica).
 * - Precio sin delivery. Foto: la misma que ya usa el catálogo (las "-logo.jpg" van con su original; ver META_FOTO).
 * - Producto nuevo cuya foto de la web lleve el logo pegado: sumar su foto sin logo en public/meta y en META_FOTO.
 * - Productos ocultos en la web o agotados = "out of stock" (Meta los esconde sin borrarlos).
 */
export const revalidate = 3600;

const COLUMNAS = ["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand"];

function celda(v: string) {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** Fotos sin logo para Meta cuando la de la web ya lo trae dentro (las mismas que ya están en el catálogo). */
const META_FOTO: Record<string, string> = {
  "ramo-pinguino-enamorado": "/meta/ramo-pinguino-enamorado.jpg",
  "ramo-jardin-rosado": "/meta/ramo-jardin-rosado.jpg",
  "ramo-pinguino-gorrito-amarillo": "/meta/ramo-pinguino-gorrito-amarillo.jpg",
};
/** Fuera del catálogo de WhatsApp por ahora (personajes de marca registrada; lo decide darcy). */
const FUERA_DE_META = new Set(["ramo-snoopy-enamorado", "canasta-gatita-rosada-cumpleanos"]);
/** Siguen a la venta en la web, pero van como "out of stock" para que Meta los esconda (si se quitan del archivo, Meta los deja visibles). */
const OCULTOS_EN_META = new Set(["peluche-gatita-lazo-rojo", "peluche-gatita-lazo-rosado"]);
const fotoMeta = (slug: string, img: string) => META_FOTO[slug] ?? img.replace(/-logo(\.(jpe?g|png|webp))$/i, "$1");
const absoluta = (img: string) => (img.startsWith("http") ? img : `${SITE_URL}${img.startsWith("/") ? "" : "/"}${img}`);

export async function GET() {
  const visibles = await getAllPublishedProducts();
  const ocultos = await query<{ slug: string; name: string; description: string; price: string; image: string }>(
    `SELECT slug, name, description, price, image FROM products WHERE image IS NOT NULL AND hidden IS TRUE AND price > 0`
  ).catch(() => []);
  const lineas = [COLUMNAS.join(",")];
  for (const p of visibles) {
    if (!p.image || p.priceOnRequest || FUERA_DE_META.has(p.slug)) continue;
    const agotado = OCULTOS_EN_META.has(p.slug) || (p.stock !== undefined && p.stock <= 0);
    lineas.push(
      [
        p.slug,
        p.name,
        (p.description || p.name).replace(/\s+/g, " ").trim(),
        agotado ? "out of stock" : "in stock",
        "new",
        `${p.price.toFixed(2)} PEN`,
        `${SITE_URL}/producto/${p.slug}`,
        absoluta(fotoMeta(p.slug, p.image)),
        "Detalles Cusco",
      ]
        .map(celda)
        .join(",")
    );
  }
  // Los que se ocultaron en la web siguen en el archivo como agotados, para que Meta no los muestre.
  const yaPuestos = new Set(visibles.map((p) => p.slug));
  for (const o of ocultos) {
    if (yaPuestos.has(o.slug) || FUERA_DE_META.has(o.slug)) continue;
    lineas.push(
      [
        o.slug,
        o.name,
        (o.description || o.name).replace(/\s+/g, " ").trim(),
        "out of stock",
        "new",
        `${Number(o.price).toFixed(2)} PEN`,
        `${SITE_URL}/producto/${o.slug}`,
        absoluta(fotoMeta(o.slug, o.image)),
        "Detalles Cusco",
      ]
        .map(celda)
        .join(",")
    );
  }
  return new Response(lineas.join("\n") + "\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}
