import { createHash, randomBytes } from "node:crypto";
import { query } from "@/lib/db";

/**
 * Tarjetas con video: el QR abre /v/<id>, que muestra una pista y pide la contraseña
 * de 6 números que eligió quien compra (por ejemplo una fecha: 150398).
 * El enlace de YouTube solo se entrega después de la contraseña correcta.
 * Vencen a los 30 días. Tras 5 intentos fallidos se bloquean 15 minutos,
 * y tras 20 fallidos quedan cerradas (hay que generar otra tarjeta).
 */
export const DIAS_VIGENCIA = 30;
const FALLOS_POR_TANDA = 5;
const BLOQUEO_MIN = 15;
const FALLOS_MAX = 20;
export const PROPOSITO_CLAVE = "tarjetas-video-v1";

const ALFABETO = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

let tablePromise: Promise<void> | null = null;
function ensureTable() {
  tablePromise ??= query(`
    CREATE TABLE IF NOT EXISTS tarjetas_video (
      id TEXT PRIMARY KEY,
      video_id TEXT NOT NULL,
      codigo_hash TEXT NOT NULL,
      pista TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      expires_at TIMESTAMPTZ NOT NULL,
      fallos INT NOT NULL DEFAULT 0,
      fallos_tanda INT NOT NULL DEFAULT 0,
      bloqueada_hasta TIMESTAMPTZ
    )
  `).then(() => undefined);
  return tablePromise;
}

function nuevoId(): string {
  const bytes = randomBytes(12);
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join("");
}

/** La contraseña son siempre 6 números (p. ej. una fecha: 150398). Se ignoran espacios y signos. */
export function normalizarClave(texto: string): string {
  const d = texto.replace(/\D/g, "");
  return d.length === 6 ? d : "";
}

const hashCodigo = (id: string, clave: string) => createHash("sha256").update(`${id}:${normalizarClave(clave)}`).digest("hex");

export const ID_VALIDO = /^[A-Za-z0-9]{12}$/;

export async function crearTarjeta(videoId: string, clave: string, pista: string) {
  await ensureTable();
  const id = nuevoId();
  const vence = new Date(Date.now() + DIAS_VIGENCIA * 24 * 60 * 60 * 1000);
  await query("INSERT INTO tarjetas_video (id, video_id, codigo_hash, pista, expires_at) VALUES ($1, $2, $3, $4, $5)", [
    id,
    videoId,
    hashCodigo(id, clave),
    pista,
    vence,
  ]);
  return { id, vence };
}

type Row = {
  video_id: string;
  codigo_hash: string;
  expires_at: Date;
  fallos: number;
  fallos_tanda: number;
  bloqueada_hasta: Date | null;
};

export type EstadoTarjeta = "activa" | "vencida" | "no_existe";

export async function estadoTarjeta(id: string): Promise<{ estado: EstadoTarjeta; pista: string }> {
  if (!ID_VALIDO.test(id)) return { estado: "no_existe", pista: "" };
  await ensureTable();
  const [row] = await query<{ expires_at: Date; pista: string }>("SELECT expires_at, pista FROM tarjetas_video WHERE id = $1", [id]);
  if (!row) return { estado: "no_existe", pista: "" };
  return new Date(row.expires_at) < new Date() ? { estado: "vencida", pista: "" } : { estado: "activa", pista: row.pista };
}

export type ResultadoCodigo =
  | { ok: true; videoId: string }
  | { ok: false; motivo: "incorrecto" | "bloqueada" | "cerrada" | "vencida" | "no_existe"; minutos?: number };

export async function probarCodigo(id: string, codigo: string): Promise<ResultadoCodigo> {
  if (!ID_VALIDO.test(id)) return { ok: false, motivo: "no_existe" };
  await ensureTable();
  const [row] = await query<Row>(
    "SELECT video_id, codigo_hash, expires_at, fallos, fallos_tanda, bloqueada_hasta FROM tarjetas_video WHERE id = $1",
    [id],
  );
  if (!row) return { ok: false, motivo: "no_existe" };
  const ahora = new Date();
  if (new Date(row.expires_at) < ahora) return { ok: false, motivo: "vencida" };
  if (row.fallos >= FALLOS_MAX) return { ok: false, motivo: "cerrada" };
  if (row.bloqueada_hasta && new Date(row.bloqueada_hasta) > ahora) {
    return { ok: false, motivo: "bloqueada", minutos: Math.ceil((new Date(row.bloqueada_hasta).getTime() - ahora.getTime()) / 60000) };
  }

  if (normalizarClave(codigo) && hashCodigo(id, codigo) === row.codigo_hash) {
    await query("UPDATE tarjetas_video SET fallos_tanda = 0, bloqueada_hasta = NULL WHERE id = $1", [id]);
    return { ok: true, videoId: row.video_id };
  }

  const tanda = row.fallos_tanda + 1;
  const bloquear = tanda >= FALLOS_POR_TANDA;
  await query(
    `UPDATE tarjetas_video SET fallos = fallos + 1, fallos_tanda = $2,
       bloqueada_hasta = CASE WHEN $3 THEN now() + interval '${BLOQUEO_MIN} minutes' ELSE bloqueada_hasta END
     WHERE id = $1`,
    [id, bloquear ? 0 : tanda, bloquear],
  );
  if (row.fallos + 1 >= FALLOS_MAX) return { ok: false, motivo: "cerrada" };
  if (bloquear) return { ok: false, motivo: "bloqueada", minutos: BLOQUEO_MIN };
  return { ok: false, motivo: "incorrecto" };
}
