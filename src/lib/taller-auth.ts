import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { query } from "@/lib/db";

/**
 * Acceso a /taller.
 *
 * darcy entra con la sesión del panel (/admin) y puede hacer todo. Yuliana no
 * usa contraseña: darcy le manda un enlace que vence en 24 horas y que, al
 * abrirlo, deja su celular con sesión. "Cerrar accesos" sube la versión y
 * anula todos los enlaces y sesiones del taller.
 */
export type TallerRole = "darcy" | "taller";

export const TALLER_COOKIE = "detalles-cusco-taller";
export const TALLER_SESSION_SECONDS = 60 * 60 * 24 * 60;
const LINK_SECONDS = 60 * 60 * 24;

type Purpose = "enlace" | "sesion";

function sign(purpose: Purpose, payload: string): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  const key = createHash("sha256").update(`detalles-cusco-taller:${secret}`).digest();
  return createHmac("sha256", key).update(`${purpose}.${payload}`).digest("base64url");
}

let tableReady: Promise<unknown> | null = null;

async function accessVersion(): Promise<number> {
  tableReady ??= query(
    `CREATE TABLE IF NOT EXISTS taller_access (id INT PRIMARY KEY, version INT NOT NULL DEFAULT 1)`
  )
    .then(() => query(`INSERT INTO taller_access (id) VALUES (1) ON CONFLICT DO NOTHING`))
    .catch((err) => {
      tableReady = null;
      throw err;
    });
  await tableReady;
  const [row] = await query<{ version: number }>("SELECT version FROM taller_access WHERE id = 1");
  return row.version;
}

async function createToken(purpose: Purpose, seconds: number): Promise<string | null> {
  const payload = `${Date.now() + seconds * 1000}.${await accessVersion()}`;
  const signature = sign(purpose, payload);
  return signature && `${payload}.${signature}`;
}

async function verifyToken(purpose: Purpose, token: string | undefined): Promise<boolean> {
  const match = /^(\d+)\.(\d+)\.([\w-]+)$/.exec(token ?? "");
  if (!match) return false;
  const [, expires, version, given] = match;
  const expected = sign(purpose, `${expires}.${version}`);
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return Number(expires) > Date.now() && Number(version) === (await accessVersion());
}

export const createAccessLinkToken = () => createToken("enlace", LINK_SECONDS);

/** Cambia un enlace vigente por la sesión del celular, o null si el enlace ya no sirve. */
export async function exchangeAccessLink(token: unknown): Promise<string | null> {
  if (typeof token !== "string" || !(await verifyToken("enlace", token))) return null;
  return createToken("sesion", TALLER_SESSION_SECONDS);
}

export async function revokeTallerAccess() {
  await accessVersion();
  await query("UPDATE taller_access SET version = version + 1 WHERE id = 1");
}

export async function getTallerRole(): Promise<TallerRole | null> {
  if (await isAdminAuthenticated()) return "darcy";
  const store = await cookies();
  return (await verifyToken("sesion", store.get(TALLER_COOKIE)?.value)) ? "taller" : null;
}
