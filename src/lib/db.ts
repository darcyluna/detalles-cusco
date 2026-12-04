import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

/**
 * Single shared connection pool, reused across hot-reloads in dev and
 * across invocations in the same serverless instance. Requires
 * DATABASE_URL (provisioned via Vercel's Neon Postgres integration).
 */
export const pool =
  global.__pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== "production") {
  global.__pgPool = pool;
}

export async function query<T extends Record<string, unknown> = Record<string, unknown>>(
  text: string,
  params?: unknown[]
) {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
