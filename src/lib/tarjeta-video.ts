import { createHash, randomBytes } from "node:crypto";
import { query } from "@/lib/db";

/**
 * Tarjetas con video: el QR abre /v/<id>, que muestra una pista y pide la contraseña
 * de 6 números que eligió quien compra (por ejemplo una fecha: 150398).
 * El enlace de YouTube solo se entrega después de la contraseña correcta.
 * No vencen (darcy, 30 dic: son un recuerdo). Cada 5 intentos fallidos se bloquean un rato,
 * y el bloqueo se duplica cada vez (15 min, 30, 60...) hasta un máximo de 24 horas.
 */
const FALLOS_POR_TANDA = 5;
const BLOQUEO_MIN = 15;
const BLOQUEO_MAX_MIN = 24 * 60;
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
      expires_at TIMESTAMPTZ,
      fallos INT NOT NULL DEFAULT 0,
      fallos_tanda INT NOT NULL DEFAULT 0,
      bloqueada_hasta TIMESTAMPTZ
    )
  `)
    // Las tarjetas creadas antes del 30 dic tenían vencimiento: ya no vencen.
    .then(() => query("ALTER TABLE tarjetas_video ALTER COLUMN expires_at DROP NOT NULL"))
    .then(() => undefined);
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
  await query("INSERT INTO tarjetas_video (id, video_id, codigo_hash, pista) VALUES ($1, $2, $3, $4)", [
    id,
    videoId,
    hashCodigo(id, clave),
    pista,
  ]);
  return { id };
}

type Row = {
  video_id: string;
  codigo_hash: string;
  fallos: number;
  fallos_tanda: number;
  bloqueada_hasta: Date | null;
};

export type EstadoTarjeta = "activa" | "no_existe";

export async function estadoTarjeta(id: string): Promise<{ estado: EstadoTarjeta; pista: string }> {
  if (!ID_VALIDO.test(id)) return { estado: "no_existe", pista: "" };
  await ensureTable();
  const [row] = await query<{ pista: string }>("SELECT pista FROM tarjetas_video WHERE id = $1", [id]);
  return row ? { estado: "activa", pista: row.pista } : { estado: "no_existe", pista: "" };
}

export type ResultadoCodigo =
  | { ok: true; videoId: string }
  | { ok: false; motivo: "incorrecto" | "bloqueada" | "no_existe"; minutos?: number };

export async function probarCodigo(id: string, codigo: string): Promise<ResultadoCodigo> {
  if (!ID_VALIDO.test(id)) return { ok: false, motivo: "no_existe" };
  await ensureTable();
  const [row] = await query<Row>(
    "SELECT video_id, codigo_hash, fallos, fallos_tanda, bloqueada_hasta FROM tarjetas_video WHERE id = $1",
    [id],
  );
  if (!row) return { ok: false, motivo: "no_existe" };
  const ahora = new Date();
  if (row.bloqueada_hasta && new Date(row.bloqueada_hasta) > ahora) {
    return { ok: false, motivo: "bloqueada", minutos: Math.ceil((new Date(row.bloqueada_hasta).getTime() - ahora.getTime()) / 60000) };
  }

  if (normalizarClave(codigo) && hashCodigo(id, codigo) === row.codigo_hash) {
    await query("UPDATE tarjetas_video SET fallos_tanda = 0, bloqueada_hasta = NULL WHERE id = $1", [id]);
    return { ok: true, videoId: row.video_id };
  }

  const tanda = row.fallos_tanda + 1;
  const bloquear = tanda >= FALLOS_POR_TANDA;
  const vez = Math.floor((row.fallos + 1) / FALLOS_POR_TANDA); // 1.er bloqueo, 2.º...
  const minutos = Math.min(BLOQUEO_MIN * 2 ** Math.max(vez - 1, 0), BLOQUEO_MAX_MIN);
  await query(
    `UPDATE tarjetas_video SET fallos = fallos + 1, fallos_tanda = $2,
       bloqueada_hasta = CASE WHEN $3 THEN now() + make_interval(mins => $4) ELSE bloqueada_hasta END
     WHERE id = $1`,
    [id, bloquear ? 0 : tanda, bloquear, minutos],
  );
  if (bloquear) return { ok: false, motivo: "bloqueada", minutos };
  return { ok: false, motivo: "incorrecto" };
}
