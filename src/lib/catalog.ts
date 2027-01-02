import { CANTIDADES } from "@/data/cantidades";
import { query } from "@/lib/db";
import { realProducts, realProductsDic16, realProductsDic22, realProductsDic23, realProductsDic24, realProductsDic27, realProductsDic27b, realProductsDic28, realProductsDic29, realProductsDic30, realProductsDic30b, realProductsEne02 } from "@/data/real-products";
import { ENAMORA_CATEGORY, ENAMORA_SLUGS } from "@/data/lines";
import { PELUCHES_CATEGORY, realProductsPeluches } from "@/data/peluches";

export type Category = {
  slug: string;
  name: string;
  tagline: string;
  emoji: string;
};

export type Product = {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  description: string;
  includes: string[];
  price: number;
  compareAtPrice?: number;
  emoji: string;
  image?: string;
  badge?: "Nuevo" | "Más pedido" | "Edición limitada" | "Recomendado";
  /** Video vertical del producto real (opcional). */
  video?: string;
  /** Sin precio fijo todavía: se consulta por WhatsApp y no va al carrito. */
  priceOnRequest?: boolean;
  /** Unidades disponibles. undefined = sin límite; 0 = agotado. */
  stock?: number;
  /** Qué lleva, con cantidades (fuente única de Finanzas, darcy 28 dic). */
  resumen?: string;
};

type ProductRow = {
  id: string;
  slug: string;
  category_slug: string;
  name: string;
  description: string;
  includes: string[] | string;
  price: string;
  compare_at_price: string | null;
  emoji: string;
  image: string | null;
  badge: Product["badge"] | null;
  video?: string | null;
  stock?: number | null;
};

function mapProduct(row: ProductRow): Product {
  const cantidades = CANTIDADES[row.slug];
  return {
    id: row.id,
    slug: row.slug,
    categorySlug: row.category_slug,
    name: row.name,
    description: cantidades?.descripcion ?? row.description,
    resumen: cantidades?.resumen,
    includes: typeof row.includes === "string" ? JSON.parse(row.includes) : row.includes,
    price: Number(row.price),
    compareAtPrice: row.compare_at_price != null ? Number(row.compare_at_price) : undefined,
    emoji: row.emoji,
    image: row.image ?? undefined,
    badge: row.badge ?? undefined,
    video: row.video ?? undefined,
    // Precio 0 = "a consultar": darcy lo fija luego desde /admin.
    priceOnRequest: Number(row.price) <= 0,
    stock: row.stock == null ? undefined : Number(row.stock),
  };
}

// --- Ramos reales: se cargan UNA vez en la base de datos para que darcy
// edite precio, nombre y descripción desde /admin. Si luego borra uno desde
// /admin, no vuelve a aparecer (la carga queda registrada en catalog_seeds).
const REAL_SEEDS = [
  { key: "real-products-2026-12-15", items: realProducts, base: -100 },
  { key: "real-products-2026-12-16", items: realProductsDic16, base: -200 },
  { key: "real-products-2026-12-22", items: realProductsDic22, base: -300 },
  { key: "real-products-2026-12-23", items: realProductsDic23, base: -310 },
  { key: "real-products-2026-12-24", items: realProductsDic24, base: -320 },
  { key: "real-products-2026-12-27", items: realProductsDic27, base: -330 },
  { key: "real-products-2026-12-27b", items: realProductsDic27b, base: -340 },
  { key: "real-products-2026-12-28", items: realProductsDic28, base: -350 },
  { key: "real-products-2026-12-29", items: realProductsDic29, base: -360 },
  { key: "real-products-2026-12-30", items: realProductsDic30, base: -370 },
  { key: "real-products-2026-12-30b", items: realProductsDic30b, base: -380 },
  { key: "real-products-2027-01-02", items: realProductsEne02, base: -390 },
  { key: "peluches-2026-12-30", items: realProductsPeluches, base: 500 },
];
let seedPromise: Promise<void> | null = null;

async function seedRealProducts(): Promise<void> {
  await query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS video TEXT`);
  // Ocultar sin borrar: el producto queda en la base y en /admin, pero no en la tienda.
  await query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS hidden BOOLEAN NOT NULL DEFAULT false`);
  // Stock limitado (NULL = sin límite). Se ajusta en /admin; en 0 la web dice "Agotado".
  await query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS stock INTEGER`);
  await query(`CREATE TABLE IF NOT EXISTS catalog_seeds (key TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  // darcy, 30 dic: categoría Peluches (debe existir antes de sembrar los peluches).
  await query(
    `INSERT INTO categories (slug, name, tagline, emoji, sort_order) VALUES ($1, $2, $3, $4, 99)
     ON CONFLICT (slug) DO NOTHING`,
    [PELUCHES_CATEGORY.slug, PELUCHES_CATEGORY.name, PELUCHES_CATEGORY.tagline, PELUCHES_CATEGORY.emoji]
  );
  for (const seed of REAL_SEEDS) {
    const claimed = await query(
      `INSERT INTO catalog_seeds (key) VALUES ($1) ON CONFLICT DO NOTHING RETURNING key`,
      [seed.key]
    );
    if (claimed.length === 0) continue;
    for (const [i, p] of seed.items.entries()) {
      await query(
        `INSERT INTO products
           (id, slug, category_slug, name, description, includes, price, compare_at_price, emoji, image, badge, video, sort_order, stock)
         VALUES ($1,$2,$3,$4,$5,$6,$7,NULL,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (slug) DO NOTHING`,
        [
          p.id, p.slug, p.categorySlug, p.name, p.description, JSON.stringify(p.includes),
          p.price, p.emoji, p.image ?? null, p.badge ?? null, p.video ?? null, seed.base + i,
          p.stock ?? null,
        ]
      );
    }
  }

  // 17 dic: línea ENAMORA. Crea la categoría y pasa a ella los ramos reales
  // de ENAMORA_SLUGS, solo si siguen en su categoría original (si darcy ya
  // los movió o editó desde /admin, se respeta su cambio). Corre una sola vez.
  const enamora = await query(
    `INSERT INTO catalog_seeds (key) VALUES ($1) ON CONFLICT DO NOTHING RETURNING key`,
    ["linea-enamora-2026-12-17"]
  );
  if (enamora.length > 0) {
    await query(
      `INSERT INTO categories (slug, name, tagline, emoji, sort_order)
       VALUES ($1, $2, $3, $4, -1)
       ON CONFLICT (slug) DO NOTHING`,
      [ENAMORA_CATEGORY.slug, ENAMORA_CATEGORY.name, ENAMORA_CATEGORY.tagline, ENAMORA_CATEGORY.emoji]
    );
    await query(
      `UPDATE products SET category_slug = $1, updated_at = now()
       WHERE slug = ANY($2::text[]) AND category_slug = 'flores'`,
      [ENAMORA_CATEGORY.slug, ENAMORA_SLUGS]
    );
  }

  // 22 dic: ajustes dictados por darcy. Corren una sola vez; después manda /admin.
  for (const fix of CATALOG_FIXES) {
    const claimed = await query(
      `INSERT INTO catalog_seeds (key) VALUES ($1) ON CONFLICT DO NOTHING RETURNING key`,
      [fix.key]
    );
    if (claimed.length > 0) await fix.run();
  }
}

/** Precios de venta de Navidad (darcy, 22 dic), sin delivery. */
const PRECIOS_NAVIDAD_22DIC: Record<string, number> = {
  "ramo-sol-de-cusco": 95,
  "ramo-rojo-gran-gala": 58,
  "ramo-rosas-rojas-girasol": 45,
  "ramo-girasoles-rosas-rojas-premium": 48,
  "ramo-girasol-rosas-rojas": 32,
  "ramo-girasoles-mariposa": 45,
};

/** Ramos reales cuyo texto cambió porque ya no se usan esos insumos (darcy, 22 dic). */
const INSUMOS_ACTUALES_SLUGS = [
  "ramo-eterno-pinguino-rojo",
  "ramo-lirios-amarillos-rosas",
  "canasta-aniversario-globo-dulces",
];

/**
 * Precios dictados por darcy en tandas (sin delivery). Cada tanda se aplica
 * una sola vez con su propia clave; después, /admin manda.
 */
const PRECIOS_DICTADOS: { key: string; precios: Record<string, number> }[] = [
  {
    // darcy, 30 dic: las dos cajas con peluche pasan de 74,90 a 69,90.
    key: "precio-cajas-peluche-2026-12-30",
    precios: { "caja-conejita-cumpleanera": 69.9, "caja-ovejita-te-quiero": 69.9 },
  },
  {
    // darcy, 30 dic (catálogo único web = Rappi): Bolso Primavera S/ 55.
    key: "precio-bolso-primavera-2026-12-30",
    precios: { "bolso-floral-primavera": 55 },
  },
  {
    key: "precios-tanda-2-2026-12-22",
    precios: { "ramo-sol-y-oro": 49.9, "ramo-cielo-azul": 49.9, "ramo-lila-girasol": 49.9 },
  },
  {
    key: "precios-tanda-3-2026-12-22",
    precios: { "caja-sol-radiante": 79.9, "ramo-fucsia-girasoles-grande": 74.99, "ramo-girasoles-fucsia": 49.99 },
  },
  {
    // darcy corrigió: Caja Sol Radiante es S/ 79,90 (no 54,99).
    key: "precio-caja-sol-radiante-2026-12-22",
    precios: { "caja-sol-radiante": 79.9 },
  },
  {
    key: "precios-tanda-4-2026-12-22",
    precios: {
      "ramo-amor-clasico": 68,
      "ramo-dulce-encanto": 68,
      "ramo-lavanda": 65,
      "ramo-primavera-rosa": 40,
      "ramo-rojo-clasico-mini-rosas": 65,
      "ramo-romance-rosa": 49.9,
    },
  },
  {
    // darcy corrigió: Rojo Clásico (n.º 37) es S/ 65.
    key: "precio-rojo-clasico-2026-12-22",
    precios: { "ramo-rojo-clasico-mini-rosas": 65 },
  },
  {
    key: "precios-tanda-5-2026-12-22",
    precios: {
      "bolso-floral-primavera": 45,
      "bolso-rosas-rojas": 35,
      "canasta-aniversario-globo-dulces": 85,
      "canasta-pasion-rosas-lirios": 89.9,
    },
  },
  {
    // Dictados: Osita Rosa, Box Graduado y Caja Girasoles del Graduado. El resto,
    // precio sugerido que darcy no cambió al dictar (22 dic, noche).
    key: "precios-tanda-6-2026-12-22",
    precios: {
      "ramo-graduada-osita-rosa": 89.9,
      "box-graduado-snacks-globo": 99.9,
      "caja-girasoles-del-graduado": 99.9,
      "ramo-ovejita-tierna": 59.9,
      "ramo-pinguino-enamorado": 69.9,
      "ramo-graduacion-osito-girasoles": 69.9,
      "ramo-graduacion-pinguino-girasol": 64.9,
      "ramo-graduacion-pinguino-feliz": 74.9,
    },
  },
  {
    key: "precios-eternos-2026-12-22",
    precios: {
      "ramo-eterno-pinguino-rojo": 89.9,
      "ramo-eterno-graduado-dorado": 99.9,
      "ramo-eterno-azul-campeon": 99.9,
      "ramo-eterno-heroe": 119.9,
      "ramo-eterno-reina": 149.9,
      "ramo-eterno-cumpleanos-rojo": 249.9,
      "ramo-eterno-quieres-ser-mi-novia": 299.9,
    },
  },
  {
    // darcy aprobó subirlos para ganar ~40 %.
    key: "precios-eternos-ajuste-2026-12-22",
    precios: {
      "ramo-eterno-azul-campeon": 149.9,
      "ramo-eterno-cumpleanos-rojo": 349.9,
      "ramo-eterno-quieres-ser-mi-novia": 429.9,
    },
  },
  {
    // La rosa eterna cuesta S/ 3 (darcy): se ajustan los precios propuestos.
    key: "precios-eternos-ajuste-2-2026-12-22",
    precios: {
      "ramo-eterno-azul-campeon": 119.9,
      "ramo-eterno-cumpleanos-rojo": 279.9,
      "ramo-eterno-quieres-ser-mi-novia": 349.9,
    },
  },
  {
    // La rosa eterna con palito cuesta S/ 2 (darcy): nuevo ajuste.
    key: "precios-eternos-ajuste-3-2026-12-23",
    precios: {
      "ramo-eterno-cumpleanos-rojo": 249.9,
      "ramo-eterno-quieres-ser-mi-novia": 299.9,
    },
  },
  {
    // darcy (23 dic): eternos a S/ 75 y baja de los tres grandes.
    key: "precios-eternos-ajuste-4-2026-12-23",
    precios: {
      "ramo-eterno-pinguino-rojo": 75,
      "ramo-eterno-graduado-dorado": 75,
      "ramo-eterno-azul-campeon": 75,
      "ramo-eterno-heroe": 75,
      "ramo-eterno-reina": 119.9,
      "ramo-eterno-cumpleanos-rojo": 219.9,
      "ramo-eterno-quieres-ser-mi-novia": 199.9,
    },
  },
  {
    // darcy (23 dic): confirmó bajar los dos grandes.
    key: "precios-eternos-ajuste-5-2026-12-23",
    precios: {
      "ramo-eterno-cumpleanos-rojo": 169.9,
      "ramo-eterno-quieres-ser-mi-novia": 139.9,
    },
  },
  {
    // darcy (23 dic): graduación.
    key: "precios-graduacion-2026-12-23",
    precios: {
      "box-graduado-snacks-globo": 69.9,
      "caja-girasoles-del-graduado": 59.9,
      "ramo-eterno-graduado-dorado": 69.9,
    },
  },
  {
    // darcy (23 dic).
    key: "precio-girasol-rosas-2026-12-23",
    precios: { "ramo-girasol-rosas-rojas": 29.9 },
  },
  {
    // darcy (23 dic).
    key: "precios-heroe-azul-2026-12-23",
    precios: { "ramo-eterno-heroe": 149.9, "ramo-eterno-azul-campeon": 129.9 },
  },
  {
    // darcy (23 dic): el Ramo Girasol y Rosas Rojas sube a S/ 35.
    key: "precio-girasol-rosas-35-2026-12-23",
    precios: { "ramo-girasol-rosas-rojas": 35 },
  },
  {
    // darcy, 27 dic 4:43 p. m.: Rojo Gran Gala sube de S/ 58 a S/ 79,90.
    key: "precio-rojo-gran-gala-2026-12-27",
    precios: { "ramo-rojo-gran-gala": 79.9 },
  },
  {
    // darcy, 27 dic 5:32 p. m.: corrección de precios.
    key: "precios-correccion-2026-12-27",
    precios: {
      "ramo-sol-de-cusco": 94.9,
      "ramo-girasol-rosas-rojas": 34.9,
      "ramo-girasoles-rosas-rojas-premium": 49.9,
      "ramo-sol-y-oro": 41.9,
      "ramo-rosas-girasoles-ferrero": 109.9,
    },
  },  {
    // darcy, 28 dic: Pingüino Enamorado pasa a la línea Enamora a S/ 84,90.
    key: "precio-pinguino-enamorado-2026-12-28",
    precios: { "ramo-pinguino-enamorado": 84.9 },
  },
];

const CATALOG_FIXES: { key: string; run: () => Promise<unknown> }[] = [
  {
    // darcy, 31 dic: el peluche n.º 14 (Conejita Rosada) ya se entregó. Agotado, sin quitarlo.
    key: "peluche-14-agotado-2026-12-31",
    run: () => query(`UPDATE products SET stock = 0, updated_at = now() WHERE slug = $1`, ["peluche-conejita-rosada"]),
  },
  {
    // darcy, 31 dic: peluche solo S/ 39,90; junto a otro regalo, S/ 25.
    key: "peluche-adicional-25-2026-12-31",
    run: () =>
      query(`UPDATE categories SET tagline = $1 WHERE slug = $2`, [PELUCHES_CATEGORY.tagline, PELUCHES_CATEGORY.slug]),
  },
  {
    // darcy, 30 dic: video del Pingüino Enamorado Gorrito Amarillo, publicado tras la entrega del ramo.
    key: "pinguino-gorrito-amarillo-video-2026-12-30",
    run: () =>
      query(`UPDATE products SET video = $2, updated_at = now() WHERE slug = $1`, [
        "ramo-pinguino-gorrito-amarillo",
        "/videos/real/ramo-pinguino-gorrito-amarillo.mp4",
      ]),
  },
  {
    // 29 dic: el video nuevo del Pingüino quedó vacío porque el ajuste de la foto (que lo borraba) corrió después.
    key: "pinguino-enamorado-video-nuevo-2026-12-29",
    run: () =>
      query(`UPDATE products SET video = $2, updated_at = now() WHERE slug = $1`, [
        "ramo-pinguino-enamorado",
        "/videos/real/pinguino-enamorado-28dic.mp4",
      ]),
  },
  {
    // darcy, 28 dic: todas las fotos de producto llevan el logo. Estas 5 no lo tenían
    // (las originales se quedan porque el catálogo de Meta las usa).
    key: "fotos-con-logo-2026-12-28",
    run: () =>
      query(
        `UPDATE products SET image = replace(image, '.jpg', '-logo.jpg'), updated_at = now()
         WHERE image = ANY($1::text[])`,
        [[
          "/real/caja-7-girasoles-osito-graduado.jpg",
          "/real/ramo-20-rosas-chocolate-peluche.jpg",
          "/real/ramo-20-rosas-rojas.jpg",
          "/real/ramo-premium-50-rosas-corona.jpg",
          "/real/ramo-rosas-girasoles-ferrero.jpg",
        ]],
      ),
  },
  {
    // darcy, 28 dic: video nuevo del Pingüino Enamorado (formato "Ramo protagonista").
    key: "pinguino-enamorado-video-nuevo-2026-12-28",
    run: () =>
      query(`UPDATE products SET video = $2, updated_at = now() WHERE slug = $1`, [
        "ramo-pinguino-enamorado",
        "/videos/real/pinguino-enamorado-28dic.mp4",
      ]),
  },
  {
    // darcy, 28 dic: foto nueva del Pingüino Enamorado (sin margaritas); se retira la foto y el video v12.
    key: "pinguino-enamorado-foto-nueva-2026-12-28",
    run: () =>
      query(
        `UPDATE products SET image = $2, video = NULL, description = $3, includes = $4::jsonb, updated_at = now() WHERE slug = $1`,
        [
          "ramo-pinguino-enamorado",
          "/real/pinguino-enamorado-28dic.jpg",
          "Tierno pingüino de peluche entre rosas rojas, flores lilas y moradas y florecitas blancas, en envoltura lila. Un detalle que saca sonrisas.",
          JSON.stringify([
            "Peluche de pingüino (puedes cambiarlo por otro peluche)",
            "Rosas rojas",
            "Flores lilas y moradas con florecitas blancas",
            "Envoltura lila con lazo",
            "Entrega en Cusco el mismo día, con tarjeta de dedicatoria",
          ]),
        ],
      ),
  },
  {
    // darcy, 28 dic: Pingüino Enamorado pasa a la línea Enamora; el peluche se puede cambiar.
    key: "pinguino-enamorado-linea-enamora-2026-12-28",
    run: () =>
      query(
        `UPDATE products SET category_slug = 'enamora',
           includes = replace(includes::text, '"Peluche de pingüino"', '"Peluche de pingüino (puedes cambiarlo por otro peluche)"')::jsonb,
           updated_at = now()
         WHERE slug = 'ramo-pinguino-enamorado'`,
      ),
  },
  {
    // darcy, 28 dic: versión nueva (v5) del video "Flores con cinturón".
    key: "video-corona-cinturon-v5-2026-12-28",
    run: () =>
      query(`UPDATE products SET video = $2, updated_at = now() WHERE slug = $1 AND video = $3`, [
        "ramo-premium-50-rosas-corona",
        "/videos/marca/corona-cinturon-v5.mp4",
        "/videos/marca/corona-cinturon.mp4",
      ]),
  },
  {
    // darcy, 27 dic: video de marca "Flores con cinturón" en la ficha de Corona de Princesa.
    key: "video-corona-cinturon-2026-12-27",
    run: () =>
      query(`UPDATE products SET video = $2, updated_at = now() WHERE slug = $1 AND video IS NULL`, [
        "ramo-premium-50-rosas-corona",
        "/videos/marca/corona-cinturon.mp4",
      ]),
  },
  {
    // 23 dic: el precio más bajo ya no es S/ 29,90; los ramos ENAMORA están a S/ 49,90.
    key: "enamora-desde-49-2026-12-23",
    run: () =>
      query(`UPDATE categories SET tagline = $1 WHERE slug = 'enamora'`, [
        "Detalles accesibles desde S/ 49,90, con foto real",
      ]),
  },
  {
    // darcy (23 dic): el Cumpleaños Rojo lleva 40 rosas eternas.
    key: "cumpleanos-40-rosas-2026-12-23",
    run: () =>
      query(
        `UPDATE products SET includes = replace(includes::text, '"Rosas eternas de satín"', '"40 rosas eternas de satín"')::jsonb, updated_at = now()
          WHERE slug = 'ramo-eterno-cumpleanos-rojo'`
      ),
  },
  {
    // darcy (23 dic): el ramo lleva 30 rosas eternas.
    key: "novia-30-rosas-2026-12-23",
    run: () =>
      query(
        `UPDATE products SET includes = replace(includes::text, '"Rosas eternas de satín"', '"30 rosas eternas de satín"')::jsonb, updated_at = now()
          WHERE slug = 'ramo-eterno-quieres-ser-mi-novia'`
      ),
  },
  {
    // darcy (22 dic): ya no se ofrecen. Se ocultan, no se borran (hidden = false los devuelve).
    key: "ocultar-lirios-gala-2026-12-22",
    run: () =>
      query(`UPDATE products SET hidden = true, updated_at = now() WHERE slug = ANY($1)`, [
        ["ramo-lirios-amarillos-rosas", "ramo-lirios-rosados", "ramo-rosas-rojas-gala"],
      ]),
  },
  ...PRECIOS_DICTADOS.map(({ key, precios }) => ({
    key,
    run: async () => {
      for (const [slug, price] of Object.entries(precios)) {
        await query(`UPDATE products SET price = $2, updated_at = now() WHERE slug = $1`, [slug, price]);
      }
    },
  })),
  {
    key: "insumos-actuales-2026-12-22",
    run: async () => {
      for (const p of [...realProducts, ...realProductsDic16]) {
        if (!INSUMOS_ACTUALES_SLUGS.includes(p.slug)) continue;
        await query(
          `UPDATE products SET description = $2, includes = $3, updated_at = now() WHERE slug = $1`,
          [p.slug, p.description, JSON.stringify(p.includes)]
        );
      }
      // Ya no se da tarjeta de cuidados ni se usa papel kraft.
      await query(
        `UPDATE products
            SET includes = (SELECT COALESCE(jsonb_agg(x), '[]'::jsonb)
                              FROM jsonb_array_elements(includes) x
                             WHERE x #>> '{}' <> 'Tarjeta de cuidados'),
                updated_at = now()
          WHERE includes ? 'Tarjeta de cuidados'`
      );
      await query(
        `UPDATE products
            SET includes = replace(includes::text, 'papel kraft', 'papel coreano')::jsonb, updated_at = now()
          WHERE includes::text LIKE '%papel kraft%'`
      );
    },
  },
  {
    key: "precios-navidad-2026-12-22",
    run: async () => {
      for (const [slug, price] of Object.entries(PRECIOS_NAVIDAD_22DIC)) {
        await query(`UPDATE products SET price = $2, updated_at = now() WHERE slug = $1`, [slug, price]);
      }
    },
  },
  {
    // darcy: no usamos eucalipto, el follaje es de hojas de té.
    key: "f19-hojas-de-te-2026-12-22",
    run: () =>
      query(
        `UPDATE products
            SET includes = replace(includes::text, 'Follaje verde y eucalipto', 'Follaje verde y hojas de té')::jsonb,
                updated_at = now()
          WHERE includes::text LIKE '%eucalipto%'`
      ),
  },
  {
    // WA-011 (24 dic, pedido por WhatsApp): se vendió 1 ramo de 20 rosas. Solo resta si sigue en 20.
    key: "stock-20-rosas-wa011-2026-12-26",
    run: () =>
      query(`UPDATE products SET stock = 19, updated_at = now() WHERE slug = 'ramo-20-rosas-rojas' AND stock = 20`),
  },
  {
    // darcy, 27 dic: nombres cortos. El ramo de 50 rosas pasa a "Corona de Princesa" (la dirección no cambia).
    key: "nombre-corona-princesa-2026-12-27",
    run: () =>
      query(`UPDATE products SET name = 'Corona de Princesa', updated_at = now() WHERE slug = 'ramo-premium-50-rosas-corona' AND name = 'Ramo Premium 50 Rosas con Corona de Princesa'`),
  },  {
    // darcy, 27 dic ("Apruebo"): nombres cortos para todos los productos. Las direcciones (slugs) no cambian.
    // Solo cambia el nombre si sigue igual al anterior (si darcy lo editó en /admin, se respeta).
    key: "nombres-cortos-2026-12-27",
    run: () =>
      query(`UPDATE products AS p SET name = v.nuevo, updated_at = now()
        FROM (VALUES
          ('ramo-20-rosas-chocolate-peluche', 'Ramo 20 Rosas con Chocolate y Peluche', '20 Rosas y Peluche'),
          ('ramo-rosas-girasoles-ferrero', 'Ramo Rosas, Girasoles y Ferrero', 'Rosas y Ferrero'),
          ('ramo-eterno-cumpleanos-rojo', 'Ramo Eterno Cumpleaños Rojo', 'Eterno Cumpleaños'),
          ('ramo-eterno-heroe', 'Ramo Eterno Héroe', 'Héroe Eterno'),
          ('ramo-eterno-quieres-ser-mi-novia', 'Ramo Eterno ¿Quieres ser mi novia?', 'Sé mi Novia'),
          ('ramo-eterno-azul-campeon', 'Ramo Eterno Azul Campeón', 'Azul Campeón'),
          ('ramo-eterno-reina', 'Ramo Eterno Reina', 'Reina Eterna'),
          ('ramo-eterno-pinguino-rojo', 'Ramo Eterno Pingüino Rojo', 'Pingüino Rojo'),
          ('ramo-eterno-graduado-dorado', 'Ramo Eterno Graduado Dorado', 'Graduado Dorado'),
          ('caja-7-girasoles-osito-graduado', 'Caja 7 Girasoles con Osito Graduado', 'Osito Graduado'),
          ('caja-girasoles-del-graduado', 'Caja Girasoles del Graduado', 'Caja Graduado'),
          ('box-graduado-snacks-globo', 'Box Graduado con Snacks', 'Box Graduado'),
          ('ramo-graduacion-pinguino-girasol', 'Ramo Graduación Pingüino', 'Pingüino Graduado'),
          ('ramo-graduacion-pinguino-feliz', 'Ramo Graduación Pingüino Feliz', 'Pingüino Feliz'),
          ('ramo-graduacion-osito-girasoles', 'Ramo Graduación Osito y Girasoles', 'Osito y Girasoles'),
          ('ramo-graduada-osita-rosa', 'Ramo Graduada Osita Rosa', 'Osita Graduada'),
          ('ramo-20-rosas-rojas', 'Ramo 20 Rosas Rojas', '20 Rosas Rojas'),
          ('ramo-sol-de-cusco', 'Ramo Sol de Cusco', 'Sol de Cusco'),
          ('ramo-rojo-gran-gala', 'Ramo Rojo Gran Gala', 'Rojo Gran Gala'),
          ('ramo-rojo-clasico-mini-rosas', 'Ramo Rojo Clásico', 'Rojo Clásico'),
          ('ramo-amor-clasico', 'Ramo Amor Clásico', 'Amor Clásico'),
          ('ramo-dulce-encanto', 'Ramo Dulce Encanto', 'Dulce Encanto'),
          ('ramo-romance-rosa', 'Ramo Romance Rosa', 'Romance Rosa'),
          ('ramo-primavera-rosa', 'Ramo Primavera Rosa', 'Primavera Rosa'),
          ('ramo-lavanda', 'Ramo Lavanda', 'Lavanda'),
          ('ramo-pinguino-enamorado', 'Ramo Pingüino Enamorado', 'Pingüino Enamorado'),
          ('ramo-ovejita-tierna', 'Ramo Ovejita Tierna', 'Ovejita Tierna'),
          ('ramo-cielo-azul', 'Ramo Cielo Azul', 'Cielo Azul'),
          ('ramo-lila-girasol', 'Ramo Lila y Girasol', 'Lila y Girasol'),
          ('ramo-sol-y-oro', 'Ramo Sol y Oro', 'Sol y Oro'),
          ('ramo-girasol-rosas-rojas', 'Ramo Girasol y Rosas Rojas', 'Girasol Enamora'),
          ('ramo-rosas-rojas-girasol', 'Ramo Rosas Rojas y Girasol', 'Rosas y Girasol'),
          ('ramo-girasoles-rosas-rojas-premium', 'Ramo Girasoles y Rosas Premium', 'Girasol Premium'),
          ('ramo-girasoles-mariposa', 'Ramo Girasoles Mariposa', 'Girasol Mariposa'),
          ('ramo-girasoles-fucsia', 'Ramo Girasoles Fucsia', 'Girasol Fucsia'),
          ('ramo-fucsia-girasoles-grande', 'Ramo Fucsia y Girasoles', 'Fucsia Grande'),
          ('canasta-aniversario-globo-dulces', 'Canasta Aniversario con Globo y Dulces', 'Canasta Aniversario'),
          ('bolso-floral-primavera', 'Bolso Floral Primavera', 'Bolso Primavera'),
          ('bolso-rosas-rojas', 'Bolso de Rosas Rojas', 'Bolso de Rosas')
        ) AS v(slug, anterior, nuevo)
        WHERE p.slug = v.slug AND p.name = v.anterior`),
  },  {
    // darcy, 30 dic: Snoopy (ramo y peluche n.º 11) en el catálogo como agotado. No se borra la ficha.
    key: "snoopy-agotado-2026-12-30",
    run: () =>
      query(`UPDATE products SET stock = 0, updated_at = now() WHERE slug IN ('ramo-snoopy-enamorado', 'peluche-perrito-orejas-negras')`),
  },
];

/** Garantiza que los ramos reales existan en la base de datos (una sola vez por instancia). */
export function ensureRealProducts(): Promise<void> {
  seedPromise ??= seedRealProducts().catch((err) => {
    seedPromise = null;
    console.error("No se pudieron cargar los ramos reales", err);
  });
  return seedPromise;
}

export async function getAllCategories(): Promise<Category[]> {
  const rows = await query<Category>(
    "SELECT slug, name, tagline, emoji FROM categories ORDER BY sort_order"
  );
  return rows;
}

// Las fotos del catálogo inicial (public/products/*) fueron hechas con IA.
// darcy decidió (15-12-2026) mostrar solo productos REALES: se ocultan en la
// tienda pública (siguen en /admin y en la base de datos) y se muestran los
// ramos reales (cargados una vez desde src/data/real-products.ts) más
// cualquier producto que se suba desde /admin con foto propia.
function isAiCatalogImage(image: string | null | undefined): boolean {
  return !!image && image.startsWith("/products/");
}

async function publishedDbProducts(): Promise<Product[]> {
  await ensureRealProducts();
  const rows = await query<ProductRow>(
    // darcy, 27 dic: en la web todo va de menor a mayor precio.
    `SELECT * FROM products WHERE image IS NOT NULL AND hidden IS NOT TRUE ORDER BY price ASC NULLS LAST, sort_order`
  );
  return rows.map(mapProduct).filter((p) => !isAiCatalogImage(p.image));
}

/** Categories that have at least one published product. */
export async function getPublishedCategories(): Promise<Category[]> {
  const [categories, products] = await Promise.all([
    getAllCategories(),
    getAllPublishedProducts(),
  ]);
  const used = new Set(products.map((p) => p.categorySlug));
  return categories.filter((c) => used.has(c.slug));
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const rows = await query<Category>(
    "SELECT slug, name, tagline, emoji FROM categories WHERE slug = $1",
    [slug]
  );
  return rows[0];
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const products = await getAllPublishedProducts();
  return products.filter((p) => p.categorySlug === categorySlug);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  await ensureRealProducts();
  const rows = await query<ProductRow>(
    `SELECT * FROM products WHERE slug = $1 AND image IS NOT NULL AND hidden IS NOT TRUE`,
    [slug]
  );
  const product = rows[0] ? mapProduct(rows[0]) : undefined;
  return product && !isAiCatalogImage(product.image) ? product : undefined;
}

export async function getAllPublishedProducts(): Promise<Product[]> {
  return publishedDbProducts();
}

// --- Admin-only: includes unpublished (no-photo) products too ---

export async function adminListProducts(): Promise<Product[]> {
  await ensureRealProducts();
  const rows = await query<ProductRow>(`SELECT * FROM products ORDER BY sort_order`);
  return rows.map(mapProduct);
}

export async function adminGetProduct(id: string): Promise<Product | undefined> {
  const rows = await query<ProductRow>(`SELECT * FROM products WHERE id = $1`, [id]);
  return rows[0] ? mapProduct(rows[0]) : undefined;
}

export type ProductInput = {
  slug: string;
  categorySlug: string;
  name: string;
  description: string;
  includes: string[];
  price: number;
  compareAtPrice?: number | null;
  emoji: string;
  image?: string | null;
  badge?: Product["badge"] | null;
  /** URL o ruta del video real (p. ej. /videos/ramo.mp4). Si no se envía, se conserva el actual. */
  video?: string | null;
  /** Unidades disponibles; null o vacío = sin límite. Si no se envía, se conserva el actual. */
  stock?: number | null;
};

export async function adminUpdateProduct(id: string, input: ProductInput): Promise<void> {
  await ensureRealProducts();
  await query(
    `UPDATE products SET
       slug = $2, category_slug = $3, name = $4, description = $5, includes = $6,
       price = $7, compare_at_price = $8, emoji = $9, image = $10, badge = $11,
       video = CASE WHEN $12::boolean THEN $13 ELSE video END,
       stock = CASE WHEN $14::boolean THEN $15 ELSE stock END,
       updated_at = now()
     WHERE id = $1`,
    [
      id,
      input.slug,
      input.categorySlug,
      input.name,
      input.description,
      JSON.stringify(input.includes),
      input.price,
      input.compareAtPrice ?? null,
      input.emoji,
      input.image ?? null,
      input.badge ?? null,
      input.video !== undefined,
      input.video || null,
      input.stock !== undefined,
      input.stock == null || Number.isNaN(Number(input.stock)) ? null : Math.max(0, Math.floor(Number(input.stock))),
    ]
  );
}

export async function adminCreateProduct(input: ProductInput): Promise<string> {
  await ensureRealProducts();
  const id = `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await query(
    `INSERT INTO products
       (id, slug, category_slug, name, description, includes, price, compare_at_price, emoji, image, badge, video, sort_order, stock)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,
       (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM products), $13)`,
    [
      id,
      input.slug,
      input.categorySlug,
      input.name,
      input.description,
      JSON.stringify(input.includes),
      input.price,
      input.compareAtPrice ?? null,
      input.emoji,
      input.image ?? null,
      input.badge ?? null,
      input.video || null,
      input.stock == null || Number.isNaN(Number(input.stock)) ? null : Math.max(0, Math.floor(Number(input.stock))),
    ]
  );
  return id;
}

export async function adminDeleteProduct(id: string): Promise<void> {
  await query(`DELETE FROM products WHERE id = $1`, [id]);
}
