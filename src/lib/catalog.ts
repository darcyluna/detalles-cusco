import { query } from "@/lib/db";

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

/** Categories that have at least one published (has-a-photo) product. */
export async function getPublishedCategories(): Promise<Category[]> {
  const rows = await query<Category>(
    `SELECT DISTINCT c.slug, c.name, c.tagline, c.emoji, c.sort_order
     FROM categories c
     JOIN products p ON p.category_slug = c.slug
     WHERE p.image IS NOT NULL
     ORDER BY c.sort_order`
  );
  return rows;
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const rows = await query<Category>(
    "SELECT slug, name, tagline, emoji FROM categories WHERE slug = $1",
    [slug]
  );
  return rows[0];
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const rows = await query<ProductRow>(
    `SELECT * FROM products WHERE category_slug = $1 AND image IS NOT NULL ORDER BY sort_order`,
    [categorySlug]
  );
  return rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const rows = await query<ProductRow>(
    `SELECT * FROM products WHERE slug = $1 AND image IS NOT NULL`,
    [slug]
  );
  return rows[0] ? mapProduct(rows[0]) : undefined;
}

export async function getAllPublishedProducts(): Promise<Product[]> {
  const rows = await query<ProductRow>(
    `SELECT * FROM products WHERE image IS NOT NULL ORDER BY sort_order`
  );
  return rows.map(mapProduct);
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
