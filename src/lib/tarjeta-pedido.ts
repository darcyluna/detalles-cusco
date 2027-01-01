import { randomInt } from "node:crypto";
import { ensureSpecialDateColumns, upsertCustomer } from "@/lib/customers";
import { query } from "@/lib/db";
import { florPorId } from "@/lib/flores";
import { crearTarjeta, normalizarClave } from "@/lib/tarjeta-video";
import { idVideoYoutube } from "@/lib/youtube-qr";

/**
 * La tarjeta de cada pedido (darcy, 31 dic 2026: fecha, gusto y aviso).
 *
 * El equipo autoriza a un cliente dándole el código de su pedido, que abre /mi-tarjeta/<código>:
 * ahí escribe su dedicatoria, puede sumar un video y anota el cumpleaños. El QR impreso abre
 * /gracias/<id>, otra dirección distinta, para que quien recibe agradezca y elija su flor.
 */
export class TarjetaError extends Error {}

const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin O, 0, I, 1 ni L
const aleatorio = (n: number) => Array.from({ length: n }, () => LETRAS[randomInt(LETRAS.length)]).join("");

export const MAX_MENSAJE = 300;
export const MAX_GRACIAS = 300;

type Row = {
  order_id: string;
  code: string;
  gracias_id: string;
  color: "rosado" | "azul";
  video_ref: string | null;
  video_pista: string | null;
  submitted_at: Date | null;
  printed_at: Date | null;
  thanks: string | null;
  thanks_at: Date | null;
  flower: string | null;
};

let tabla: Promise<unknown> | null = null;
export function ensureTarjetas() {
  tabla ??= ensureSpecialDateColumns()
    .then(() =>
      query(`
        CREATE TABLE IF NOT EXISTS order_cards (
          order_id TEXT PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
          code TEXT NOT NULL UNIQUE,
          gracias_id TEXT NOT NULL UNIQUE,
          color TEXT NOT NULL DEFAULT 'rosado',
          video_ref TEXT,
          video_pista TEXT,
          submitted_at TIMESTAMPTZ,
          printed_at TIMESTAMPTZ,
          thanks TEXT,
          thanks_at TIMESTAMPTZ,
          flower TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS order_messages (
          order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
          paso TEXT NOT NULL,
          sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          PRIMARY KEY (order_id, paso)
        )`)
    )
    .catch((err) => {
      tabla = null;
      throw err;
    });
  return tabla;
}

export type TarjetaResumen = {
  code: string;
  submitted: boolean;
  printed: boolean;
  video: boolean;
  thanks: string;
  flower: string;
};

const resumen = (r: Row): TarjetaResumen => ({
  code: r.code,
  submitted: Boolean(r.submitted_at),
  printed: Boolean(r.printed_at),
  video: Boolean(r.video_ref),
  thanks: r.thanks ?? "",
  flower: florPorId(r.flower)?.nombre ?? "",
});

export async function tarjetasPorPedido(ids?: string[]): Promise<Map<string, TarjetaResumen>> {
  await ensureTarjetas();
  const rows = ids
    ? await query<Row>("SELECT * FROM order_cards WHERE order_id = ANY($1::text[])", [ids])
    : await query<Row>("SELECT * FROM order_cards");
  return new Map(rows.map((r) => [r.order_id, resumen(r)]));
}

/** Da (o devuelve) el código de compra de un pedido. */
export async function abrirTarjeta(orderId: string): Promise<Row> {
  await ensureTarjetas();
  await query("INSERT INTO order_cards (order_id, code, gracias_id) VALUES ($1, $2, $3) ON CONFLICT (order_id) DO NOTHING", [
    orderId,
    aleatorio(8),
    aleatorio(12),
  ]);
  const [row] = await query<Row>("SELECT * FROM order_cards WHERE order_id = $1", [orderId]);
  return row;
}

export const codigoLegible = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
export const limpiarCodigo = (texto: string) => texto.toUpperCase().replace(/[^A-Z0-9]/g, "");

/* ---------- Cliente: /mi-tarjeta/<código> ---------- */

type PedidoRow = Row & {
  customer_name: string;
  customer_phone: string;
  recipient_name: string | null;
  gift_message: string | null;
  status: string;
  person_name: string | null;
  month_day: string | null;
};

async function porCodigo(texto: string): Promise<PedidoRow | undefined> {
  const code = limpiarCodigo(texto);
  if (code.length !== 8) return undefined;
  await ensureTarjetas();
  const [row] = await query<PedidoRow>(
    `SELECT c.*, o.customer_name, o.customer_phone, o.recipient_name, o.gift_message, o.status,
            s.person_name, s.month_day
       FROM order_cards c
       JOIN orders o ON o.id = c.order_id
       LEFT JOIN special_dates s ON s.id = 'FE-' || c.order_id
      WHERE c.code = $1 AND o.status <> 'cancelado'`,
    [code]
  );
  return row;
}

const cerrada = (r: PedidoRow) => Boolean(r.printed_at) || r.status === "en_camino" || r.status === "entregado";
const primerNombre = (n: string | null) => {
  const nombre = (n ?? "").trim().split(/\s+/)[0] ?? "";
  return /\p{L}{2,}/u.test(nombre) ? nombre : "";
};

export type MiTarjeta = {
  code: string;
  cliente: string;
  para: string;
  mensaje: string;
  color: "rosado" | "azul";
  video: boolean;
  pista: string;
  cumple: { nombre: string; dia: string } | null;
  enviada: boolean;
  cerrada: boolean;
};

/** Solo nombres de pila y lo que el mismo cliente escribió: nada de celulares, direcciones ni montos. */
export async function miTarjeta(codigo: string): Promise<MiTarjeta | null> {
  const r = await porCodigo(codigo);
  if (!r) return null;
  return {
    code: r.code,
    cliente: primerNombre(r.customer_name),
    para: primerNombre(r.recipient_name),
    mensaje: r.gift_message ?? "",
    color: r.color,
    video: Boolean(r.video_ref),
    pista: r.video_pista ?? "",
    cumple: r.month_day ? { nombre: r.person_name ?? "", dia: r.month_day } : null,
    enviada: Boolean(r.submitted_at),
    cerrada: cerrada(r),
  };
}

const DIAS_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const linea = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function guardarMiTarjeta(codigo: string, b: Record<string, unknown>): Promise<void> {
  const r = await porCodigo(codigo);
  if (!r) throw new TarjetaError("No encontramos ese código.");
  if (cerrada(r)) throw new TarjetaError("Tu tarjeta ya se imprimió. Si necesitas un cambio, escríbenos por WhatsApp.");

  const mensaje = String(b.mensaje ?? "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
  if (!mensaje) throw new TarjetaError("Escribe tu dedicatoria.");
  if (mensaje.length > MAX_MENSAJE) throw new TarjetaError(`Tu dedicatoria es muy larga. El máximo es ${MAX_MENSAJE} letras.`);
  const color = b.color === "azul" ? "azul" : "rosado";

  // Todo se revisa antes de guardar, para no dejar la tarjeta a medias.
  const v = (b.video ?? null) as Record<string, unknown> | null;
  let video: { id: string; clave: string; pista: string } | null = null;
  if (v) {
    const id = idVideoYoutube(String(v.enlace ?? ""));
    if (!id) throw new TarjetaError("Ese enlace no es de un video de YouTube.");
    const clave = String(v.clave ?? "");
    if (!normalizarClave(clave)) throw new TarjetaError("La contraseña del video son 6 números, por ejemplo 150398.");
    const pista = linea(v.pista, 60);
    if (!pista) throw new TarjetaError("Escribe una pista para que adivine la contraseña.");
    if (pista.replace(/\D/g, "").includes(normalizarClave(clave))) throw new TarjetaError("La pista tiene la contraseña. Cámbiala.");
    video = { id, clave, pista };
  }

  const c = (b.cumple ?? null) as Record<string, unknown> | null;
  let cumple: { nombre: string; dia: string } | null = null;
  if (c) {
    const nombre = linea(c.nombre, 60);
    const [, mes, dia] = /^(\d{2})-(\d{2})$/.exec(String(c.dia ?? "")) ?? [];
    if (!nombre) throw new TarjetaError("Escribe el nombre de quien cumple años.");
    if (!mes || Number(mes) < 1 || Number(mes) > 12 || Number(dia) < 1 || Number(dia) > DIAS_MES[Number(mes) - 1]) {
      throw new TarjetaError("Elige el día y el mes del cumpleaños.");
    }
    if (c.acepta !== true) throw new TarjetaError("Marca que quieres que te avisemos.");
    cumple = { nombre, dia: `${mes}-${dia}` };
  }

  if (video) {
    const { id } = await crearTarjeta(video.id, video.clave, video.pista);
    await query("UPDATE order_cards SET video_ref = $2, video_pista = $3 WHERE order_id = $1", [r.order_id, id, video.pista]);
  } else if (b.quitarVideo === true) {
    await query("UPDATE order_cards SET video_ref = NULL, video_pista = NULL WHERE order_id = $1", [r.order_id]);
  }
  await query("UPDATE orders SET gift_message = $2 WHERE id = $1", [r.order_id, mensaje]);
  await query("UPDATE order_cards SET color = $2, submitted_at = now() WHERE order_id = $1", [r.order_id, color]);

  const fechaId = `FE-${r.order_id}`;
  if (!cumple) {
    // Sin su sí no se guarda la fecha; si la quitó, se borra.
    await query("DELETE FROM special_dates WHERE id = $1", [fechaId]);
    return;
  }
  await query(
    `INSERT INTO special_dates (id, customer_name, customer_phone, person_name, relationship, month_day, order_id, flower, consent_at)
     VALUES ($1, $2, $3, $4, 'cumpleaños', $5, $6, $7, now())
     ON CONFLICT (id) DO UPDATE SET person_name = EXCLUDED.person_name, month_day = EXCLUDED.month_day, consent_at = now()`,
    [fechaId, r.customer_name, r.customer_phone, cumple.nombre, cumple.dia, r.order_id, r.flower]
  );
  await upsertCustomer(r.customer_phone, r.customer_name, "fecha_especial");
}

/* ---------- Quien recibe: /gracias/<id> ---------- */

export async function buscarGracias(id: string): Promise<{ thanks: string; flower: string } | null> {
  if (!/^[A-Z0-9]{12}$/.test(id)) return null;
  await ensureTarjetas();
  const [row] = await query<Row>("SELECT thanks, flower FROM order_cards WHERE gracias_id = $1", [id]);
  return row ? { thanks: row.thanks ?? "", flower: row.flower ?? "" } : null;
}

export async function guardarGracias(id: string, b: Record<string, unknown>): Promise<void> {
  if (!(await buscarGracias(id))) throw new TarjetaError("No encontramos esta tarjeta.");
  const gracias = String(b.gracias ?? "").replace(/\r/g, "").trim().slice(0, MAX_GRACIAS);
  const flor = florPorId(b.flor)?.id ?? null;
  if (!gracias && !flor) throw new TarjetaError("Escribe tus gracias o elige una flor.");
  const [row] = await query<{ order_id: string }>(
    `UPDATE order_cards SET thanks = COALESCE($2, thanks), flower = COALESCE($3, flower), thanks_at = now()
      WHERE gracias_id = $1 RETURNING order_id`,
    [id, gracias || null, flor]
  );
  if (!flor) return;
  // La flor queda en la fecha de este pedido y en otras del mismo cliente para la misma persona.
  await query(
    `UPDATE special_dates s SET flower = $2
       FROM orders o
      WHERE o.id = $1
        AND (s.order_id = o.id
             OR (s.customer_phone = o.customer_phone AND o.recipient_name IS NOT NULL
                 AND lower(trim(s.person_name)) = lower(trim(o.recipient_name))))`,
    [row.order_id, flor]
  );
}

export type GraciasRecibidas = { orderId: string; cliente: string; celular: string; de: string; texto: string; flor: string };

export async function ultimasGracias(): Promise<GraciasRecibidas[]> {
  await ensureTarjetas();
  const rows = await query<Row & { customer_name: string; customer_phone: string; recipient_name: string | null }>(
    `SELECT c.*, o.customer_name, o.customer_phone, o.recipient_name
       FROM order_cards c JOIN orders o ON o.id = c.order_id
      WHERE c.thanks_at > now() - interval '30 days' ORDER BY c.thanks_at DESC LIMIT 20`
  );
  return rows.map((r) => ({
    orderId: r.order_id,
    cliente: r.customer_name,
    celular: r.customer_phone,
    de: r.recipient_name ?? "",
    texto: r.thanks ?? "",
    flor: florPorId(r.flower)?.nombre ?? "",
  }));
}

/* ---------- Equipo ---------- */

export type Recorrido = { sent: string[]; hasDate: boolean };

/** Qué mensajes ya se le mandaron al cliente de cada pedido y si ya dejó una fecha. */
export async function recorridos(ids?: string[]): Promise<Map<string, Recorrido>> {
  await ensureTarjetas();
  const rows = await query<{ id: string; sent: string[] | null; has_date: boolean }>(
    `SELECT o.id,
            (SELECT array_agg(m.paso) FROM order_messages m WHERE m.order_id = o.id) AS sent,
            EXISTS (SELECT 1 FROM special_dates s WHERE s.order_id = o.id OR s.customer_phone = o.customer_phone) AS has_date
       FROM orders o WHERE $1::text[] IS NULL OR o.id = ANY($1::text[])`,
    [ids ?? null]
  );
  return new Map(rows.map((r) => [r.id, { sent: r.sent ?? [], hasDate: r.has_date }]));
}

export async function marcarMensaje(orderId: string, paso: string, enviado: boolean) {
  await ensureTarjetas();
  await query(
    enviado
      ? "INSERT INTO order_messages (order_id, paso) VALUES ($1, $2) ON CONFLICT DO NOTHING"
      : "DELETE FROM order_messages WHERE order_id = $1 AND paso = $2",
    [orderId, paso]
  );
}

export async function marcarImpresa(orderId: string, mensaje: unknown) {
  await abrirTarjeta(orderId);
  const texto = String(mensaje ?? "").trim().slice(0, 500);
  if (texto) await query("UPDATE orders SET gift_message = $2 WHERE id = $1", [orderId, texto]);
  await query("UPDATE order_cards SET printed_at = now() WHERE order_id = $1", [orderId]);
}

/** Deja que el cliente corrija una tarjeta ya impresa. */
export async function reabrirTarjeta(orderId: string) {
  await ensureTarjetas();
  await query("UPDATE order_cards SET printed_at = NULL WHERE order_id = $1", [orderId]);
}
