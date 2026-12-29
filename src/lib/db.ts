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
    // Neon cierra las conexiones que quedan quietas; en Vercel la instancia se
    // reutiliza y una conexión muerta hacía fallar la página (29 dic, /taller).
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
  });

// Sin este manejador, una conexión cortada por el servidor tumba el proceso.
if (!pool.listenerCount("error")) {
  pool.on("error", (err) => console.error("[db] conexión cerrada", err.message));
}

if (process.env.NODE_ENV !== "production") {
  global.__pgPool = pool;
}

export async function query<T extends Record<string, unknown> = Record<string, unknown>>(
  text: string,
  params?: unknown[]
) {
  try {
    const result = await pool.query(text, params);
    return result.rows as T[];
  } catch (err) {
    // Un solo reintento si la conexión se cortó (no si la consulta está mal).
    if (!esCorte(err)) throw err;
    console.error("[db] reintento tras corte:", (err as Error).message);
    const result = await pool.query(text, params);
    return result.rows as T[];
  }
}

function esCorte(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  const code = (err as { code?: string })?.code ?? "";
  return (
    /Connection terminated|ECONNRESET|EPIPE|timeout exceeded when trying to connect|terminating connection|Client has encountered a connection error|socket hang up/i.test(msg) ||
    ["ECONNRESET", "EPIPE", "ETIMEDOUT", "57P01", "08006", "08003", "08001"].includes(code)
  );
}
