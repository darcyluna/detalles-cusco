/**
 * One-off schema setup + seed script. Run with:
 *   npx tsx --env-file=.env.local scripts/migrate.ts
 *
 * Creates all tables if they don't exist yet, and seeds categories +
 * products from the static src/data/products.ts catalog — but only if
 * the products table is currently empty, so re-running this later
 * (e.g. after a redeploy) never overwrites edits made from /admin.
 */
import { Pool } from "pg";
import { categories, products } from "../src/data/products";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  console.log("Creating tables...");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      emoji TEXT NOT NULL,
      sort_order INT NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      category_slug TEXT NOT NULL REFERENCES categories(slug),
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      includes JSONB NOT NULL DEFAULT '[]',
      price NUMERIC NOT NULL,
      compare_at_price NUMERIC,
      emoji TEXT NOT NULL DEFAULT '',
      image TEXT,
      badge TEXT,
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      subtotal NUMERIC NOT NULL,
      delivery_fee NUMERIC NOT NULL,
      total NUMERIC NOT NULL,
      zone TEXT NOT NULL,
      address TEXT NOT NULL,
      coords_lat DOUBLE PRECISION,
      coords_lng DOUBLE PRECISION,
      recipient_name TEXT,
      recipient_phone TEXT,
      is_surprise BOOLEAN DEFAULT false,
      delivery_timing TEXT NOT NULL DEFAULT 'now',
      delivery_date TEXT NOT NULL,
      delivery_slot TEXT NOT NULL,
      note TEXT,
      gift_message TEXT,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pendiente',
      status TEXT NOT NULL DEFAULT 'nuevo',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    ALTER TABLE orders ADD COLUMN IF NOT EXISTS source TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_proof JSONB;

    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_slug TEXT NOT NULL,
      product_name TEXT NOT NULL,
      price NUMERIC NOT NULL,
      quantity INT NOT NULL,
      customization TEXT
    );

    CREATE TABLE IF NOT EXISTS special_dates (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      person_name TEXT NOT NULL,
      relationship TEXT NOT NULL,
      month_day TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS customers (
      phone TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'manual',
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS whatsapp_messages (
      id SERIAL PRIMARY KEY,
      phone TEXT NOT NULL,
      direction TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS whatsapp_messages_phone_idx ON whatsapp_messages (phone, created_at);
  `);

  console.log("Backfilling customers table from existing orders/special dates...");
  await pool.query(`
    INSERT INTO customers (phone, name, source)
    SELECT DISTINCT ON (customer_phone) customer_phone, customer_name, 'pedido'
    FROM orders
    ORDER BY customer_phone, created_at DESC
    ON CONFLICT (phone) DO NOTHING;
  `);
  await pool.query(`
    INSERT INTO customers (phone, name, source)
    SELECT DISTINCT ON (customer_phone) customer_phone, customer_name, 'fecha_especial'
    FROM special_dates
    ORDER BY customer_phone, created_at DESC
    ON CONFLICT (phone) DO NOTHING;
  `);

  console.log("Seeding categories...");
  for (const [i, c] of categories.entries()) {
    await pool.query(
      `INSERT INTO categories (slug, name, tagline, emoji, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.name, c.tagline, c.emoji, i]
    );
  }

  console.log("Seeding products (skips any id that already exists, so re-running is safe)...");
  for (const [i, p] of products.entries()) {
    await pool.query(
      `INSERT INTO products
         (id, slug, category_slug, name, description, includes, price, compare_at_price, emoji, image, badge, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (id) DO NOTHING`,
      [
        p.id,
        p.slug,
        p.categorySlug,
        p.name,
        p.description,
        JSON.stringify(p.includes),
        p.price,
        p.compareAtPrice ?? null,
        p.emoji,
        p.image ?? null,
        p.badge ?? null,
        i,
      ]
    );
  }

  console.log("Done.");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
