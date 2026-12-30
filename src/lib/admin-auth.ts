import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/db";

/**
 * Acceso al panel /admin con una sola contraseña (ADMIN_PASSWORD).
 *
 * La cookie guarda una sesión firmada con HMAC-SHA256 y con vencimiento:
 * "<vence_en_ms>.<firma>". Sin el secreto del servidor no se puede fabricar.
 * El secreto es ADMIN_SESSION_SECRET si existe; si no, se deriva de
 * ADMIN_PASSWORD, así que cambiar la contraseña cierra todas las sesiones.
 */
export const ADMIN_COOKIE = "detalles-cusco-admin";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8; // 8 horas

function sessionKey(): Buffer | null {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  return createHash("sha256").update(`detalles-cusco-admin-session:${secret}`).digest();
}

function sign(payload: string, key: Buffer) {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb) && a.length === b.length;
}

/**
 * Clave derivada del secreto del panel para un uso concreto (p. ej. el generador de tarjetas).
 * No se guarda en ningún lado: se ve en /admin y cambia si cambia ADMIN_PASSWORD.
 */
export function derivedAdminKey(purpose: string): string | null {
  const key = sessionKey();
  return key ? sign(`purpose:${purpose}`, key) : null;
}

export function checkDerivedAdminKey(purpose: string, value: string | null | undefined): boolean {
  const expected = derivedAdminKey(purpose);
  return Boolean(expected && value && safeEqual(value, expected));
}

export function isAdminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function checkAdminPassword(password: unknown) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== "string") return false;
  return safeEqual(password, expected);
}

/** Crea el valor de la cookie de sesión (o null si no hay contraseña configurada). */
export function createAdminSession(now = Date.now()) {
  const key = sessionKey();
  if (!key) return null;
  const expires = String(now + ADMIN_SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, key)}`;
}

export function verifyAdminSession(value: string | undefined, now = Date.now()) {
  const key = sessionKey();
  if (!key || !value) return false;
  const dot = value.indexOf(".");
  if (dot <= 0) return false;
  const expires = value.slice(0, dot);
  const signature = value.slice(dot + 1);
  if (!/^\d+$/.test(expires) || Number(expires) <= now) return false;
  return safeEqual(signature, sign(expires, key));
}

export async function isAdminAuthenticated() {
  const store = await cookies();
  return verifyAdminSession(store.get(ADMIN_COOKIE)?.value);
}

/* ---------- Límite de intentos de contraseña ---------- */

const MAX_FAILURES = 5;
const WINDOW_MINUTES = 15;
let tableReady: Promise<unknown> | null = null;

function ensureTable() {
  tableReady ??= query(
    `CREATE TABLE IF NOT EXISTS admin_login_failures (
       ip TEXT NOT NULL,
       at TIMESTAMPTZ NOT NULL DEFAULT now()
     )`
  ).catch((err) => {
    tableReady = null;
    throw err;
  });
  return tableReady;
}

/** true si esa IP ya falló demasiadas veces en los últimos minutos. */
export async function isLoginBlocked(ip: string) {
  await ensureTable();
  const rows = await query<{ n: string }>(
    `SELECT count(*)::text AS n FROM admin_login_failures
      WHERE ip = $1 AND at > now() - ($2 || ' minutes')::interval`,
    [ip, String(WINDOW_MINUTES)]
  );
  return Number(rows[0]?.n ?? 0) >= MAX_FAILURES;
}

export async function recordLoginFailure(ip: string) {
  await ensureTable();
  await query(`INSERT INTO admin_login_failures (ip) VALUES ($1)`, [ip]);
  await query(`DELETE FROM admin_login_failures WHERE at < now() - interval '1 day'`);
}

export async function clearLoginFailures(ip: string) {
  await ensureTable();
  await query(`DELETE FROM admin_login_failures WHERE ip = $1`, [ip]);
}
