import { query } from "@/lib/db";
import { BUSINESS_ADDRESS } from "@/lib/business";
import { sendWhatsAppMessage } from "@/lib/whatsapp-client";

/**
 * Libro de Reclamaciones virtual (Código de Protección y Defensa del Consumidor,
 * art. 150, y su Reglamento DS 011-2011-PCM). Cada hoja tiene número correlativo,
 * se guarda solo en la base de datos (se ve en /admin/reclamos, nunca en público)
 * y se responde en un plazo máximo de 15 días hábiles.
 *
 * RUC del negocio de darcy (persona natural con negocio, alta en SUNAT el 29 dic 2026). Razón social = nombre completo del titular, por confirmar.
 */
export const PROVIDER = {
  razonSocial: "",
  ruc: "10455654021",
  nombreComercial: "Detalles Cusco",
  domicilio: BUSINESS_ADDRESS,
};

export const RESPONSE_DAYS = 15;

export type ReclamoTipo = "reclamo" | "queja";

export type ReclamoInput = {
  nombre: string;
  docTipo: string;
  docNumero: string;
  domicilio: string;
  telefono: string;
  email: string;
  menorDeEdad: boolean;
  apoderado: string;
  bienTipo: "producto" | "servicio";
  montoReclamado: string;
  pedidoRef: string;
  descripcionBien: string;
  tipo: ReclamoTipo;
  detalle: string;
  pedidoConsumidor: string;
  aceptaDatos: boolean;
};

export type Reclamo = ReclamoInput & {
  numero: number;
  codigo: string;
  createdAt: string;
  estado: "pendiente" | "respondido";
  respuesta: string | null;
  respondidoAt: string | null;
};

let tablePromise: Promise<void> | null = null;

function ensureTable() {
  tablePromise ??= query(`
    CREATE TABLE IF NOT EXISTS reclamos (
      numero SERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      data JSONB NOT NULL,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      respuesta TEXT,
      respondido_at TIMESTAMPTZ
    )
  `).then(() => undefined);
  return tablePromise;
}

export function codigoReclamo(numero: number, createdAt: Date | string) {
  const year = new Date(createdAt).getFullYear();
  return `${String(numero).padStart(6, "0")}-${year}`;
}

type Row = {
  numero: number;
  created_at: Date;
  data: ReclamoInput;
  estado: Reclamo["estado"];
  respuesta: string | null;
  respondido_at: Date | null;
};

function fromRow(r: Row): Reclamo {
  return {
    ...r.data,
    numero: r.numero,
    codigo: codigoReclamo(r.numero, r.created_at),
    createdAt: new Date(r.created_at).toISOString(),
    estado: r.estado,
    respuesta: r.respuesta,
    respondidoAt: r.respondido_at ? new Date(r.respondido_at).toISOString() : null,
  };
}

export async function createReclamo(input: ReclamoInput): Promise<Reclamo> {
  await ensureTable();
  const [row] = await query<Row>(
    `INSERT INTO reclamos (data) VALUES ($1) RETURNING *`,
    [JSON.stringify(input)]
  );
  return fromRow(row);
}

export async function listReclamos(): Promise<Reclamo[]> {
  await ensureTable();
  const rows = await query<Row>(`SELECT * FROM reclamos ORDER BY numero DESC`);
  return rows.map(fromRow);
}

export async function answerReclamo(numero: number, respuesta: string) {
  await ensureTable();
  await query(
    `UPDATE reclamos SET respuesta = $2, estado = 'respondido', respondido_at = now() WHERE numero = $1`,
    [numero, respuesta]
  );
}

/** Fecha límite de respuesta: 15 días hábiles (lunes a viernes) desde la presentación. */
export function fechaLimite(createdAt: string | Date, days = RESPONSE_DAYS) {
  const d = new Date(createdAt);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) added++;
  }
  return d;
}

/** Aviso al WhatsApp interno, sin datos personales del consumidor. */
export async function notifyNewReclamo(r: Reclamo) {
  const internalNumber = process.env.INTERNAL_ALERT_WHATSAPP;
  if (!internalNumber) return;
  const limite = fechaLimite(r.createdAt).toLocaleDateString("es-PE", { timeZone: "America/Lima" });
  await sendWhatsAppMessage(
    internalNumber,
    [
      `📕 *Nuevo ${r.tipo} N.° ${r.codigo}* en el Libro de Reclamaciones.`,
      `Responder hasta el ${limite} (15 días hábiles).`,
      "Ver detalle en /admin/reclamos",
    ].join("\n")
  );
}
