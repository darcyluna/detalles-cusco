import { query } from "@/lib/db";
import { realProducts } from "@/data/real-products";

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
  badge?: "Nuevo" | "Más pedido" | "Edición limitada";
  /** Video vertical del producto real (opcional). */
  video?: string;
  /** Sin precio fijo todavía: se consulta por WhatsApp y no va al carrito. */
  priceOnRequest?: boolean;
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
};

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    categorySlug: row.category_slug,
    name: row.name,
    description: row.description,
    includes: typeof row.includes === "string" ? JSON.parse(row.includes) : row.includes,
    price: Number(row.price),
    compareAtPrice: row.compare_at_price != null ? Number(row.compare_at_price) : undefined,
    emoji: row.emoji,
    image: row.image ?? undefined,
    badge: row.badge ?? undefined,
  };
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
// ramos reales de src/data/real-products.ts más cualquier producto que se
// suba desde /admin con foto propia.
function isAiCatalogImage(image: string | null | undefined): boolean {
  return !!image && image.startsWith("/products/");
}

async function publishedDbProducts(): Promise<Product[]> {
  const rows = await query<ProductRow>(
    `SELECT * FROM products WHERE image IS NOT NULL ORDER BY sort_order`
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
  const real = realProducts.find((p) => p.slug === slug);
  if (real) return real;
  const rows = await query<ProductRow>(
    `SELECT * FROM products WHERE slug = $1 AND image IS NOT NULL`,
    [slug]
  );
  const product = rows[0] ? mapProduct(rows[0]) : undefined;
  return product && !isAiCatalogImage(product.image) ? product : undefined;
}

export async function getAllPublishedProducts(): Promise<Product[]> {
  const db = await publishedDbProducts();
  const realSlugs = new Set(realProducts.map((p) => p.slug));
  return [...realProducts, ...db.filter((p) => !realSlugs.has(p.slug))];
}

// --- Admin-only: includes unpublished (no-photo) products too ---

export async function adminListProducts(): Promise<Product[]> {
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
};

export async function adminUpdateProduct(id: string, input: ProductInput): Promise<void> {
  await query(
    `UPDATE products SET
       slug = $2, category_slug = $3, name = $4, description = $5, includes = $6,
       price = $7, compare_at_price = $8, emoji = $9, image = $10, badge = $11,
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
    ]
  );
}

export async function adminCreateProduct(input: ProductInput): Promise<string> {
  const id = `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await query(
    `INSERT INTO products
       (id, slug, category_slug, name, description, includes, price, compare_at_price, emoji, image, badge, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,
       (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM products))`,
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
    ]
  );
  return id;
}

export async function adminDeleteProduct(id: string): Promise<void> {
  await query(`DELETE FROM products WHERE id = $1`, [id]);
}
