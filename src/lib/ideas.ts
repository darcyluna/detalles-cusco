import { query } from "@/lib/db";
import { isNotionSyncConfigured, notion } from "@/lib/notion-sync";

/**
 * Las ideas de darcy (PDF y video) dentro del panel, para sacarlas adelante una por una.
 *
 * Este repositorio es público, así que el plan no se escribe aquí: la primera vez se copia de una
 * página privada de Notion a la base de la web, y desde entonces manda la base.
 */
const PAGINA_IDEAS = "448f2d7786a8817aa423d094a4c459b5";

export const ESTADOS = ["por_empezar", "en_marcha", "hecha", "descartada"] as const;
export type EstadoIdea = (typeof ESTADOS)[number];

export type Idea = {
  codigo: string;
  titulo: string;
  inicio: string;
  fin: string;
  porque: string;
  pasos: string[];
  costo: string;
  quien: string;
  meta: string;
  mensaje: string;
  cuidado: string;
  /** Paso del camino del cliente al que pertenece (1 a 7). */
  etapa: number;
  estado: EstadoIdea;
  hechos: number[];
  resultado: string;
};

type Row = {
  codigo: string;
  datos: Omit<Idea, "codigo" | "inicio" | "fin" | "estado" | "hechos" | "resultado">;
  inicio: string;
  fin: string;
  estado: EstadoIdea;
  hechos: number[];
  resultado: string;
};

let tabla: Promise<unknown> | null = null;
function ensureTabla() {
  tabla ??= query(
    `CREATE TABLE IF NOT EXISTS ideas (
       codigo TEXT PRIMARY KEY,
       orden INT NOT NULL,
       datos JSONB NOT NULL,
       inicio TEXT NOT NULL,
       fin TEXT NOT NULL,
       estado TEXT NOT NULL DEFAULT 'por_empezar',
       hechos JSONB NOT NULL DEFAULT '[]',
       resultado TEXT NOT NULL DEFAULT '',
       updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
     )`
  ).catch((err) => {
    tabla = null;
    throw err;
  });
  return tabla;
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

type Bloque = { type: string; code?: { rich_text: { plain_text: string }[] } };

/** Cada línea de los bloques de código es una idea en JSON. Una línea dañada no frena a las demás. */
export function leerIdeas(bloques: Bloque[]): Record<string, unknown>[] {
  return bloques
    .filter((b) => b.type === "code")
    .flatMap((b) => (b.code?.rich_text ?? []).map((t) => t.plain_text).join("").split("\n"))
    .filter((linea) => linea.trim())
    .flatMap((linea) => {
      try {
        return [JSON.parse(linea) as Record<string, unknown>];
      } catch {
        console.error("[ideas] línea que no se pudo leer:", linea.slice(0, 60));
        return [];
      }
    });
}

async function copiarDeNotion() {
  if (!isNotionSyncConfigured()) return;
  const { results } = await notion<{ results: Bloque[] }>(`blocks/${PAGINA_IDEAS}/children?page_size=100`, "GET");
  await guardarIdeas(leerIdeas(results));
}

export async function guardarIdeas(ideas: Record<string, unknown>[]) {
  await ensureTabla();
  for (const [orden, { codigo, inicio, fin, ...datos }] of ideas.entries()) {
    if (!FECHA.test(String(inicio)) || !FECHA.test(String(fin))) throw new Error(`Idea ${codigo}: revisa sus fechas`);
    await query(
      `INSERT INTO ideas (codigo, orden, datos, inicio, fin) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (codigo) DO NOTHING`,
      [String(codigo), orden, JSON.stringify(datos), inicio, fin]
    );
  }
}

export async function listarIdeas(): Promise<Idea[]> {
  await ensureTabla();
  const leer = () => query<Row>("SELECT * FROM ideas ORDER BY inicio, orden");
  let rows = await leer();
  if (!rows.length) {
    try {
      await copiarDeNotion();
      rows = await leer();
    } catch (err) {
      console.error("[ideas]", err);
    }
  }
  return rows.map(({ codigo, datos, inicio, fin, estado, hechos, resultado }) => ({ ...datos, mensaje: datos.mensaje ?? "", cuidado: datos.cuidado ?? "", codigo, inicio, fin, estado, hechos, resultado }));
}

export async function actualizarIdea(codigo: string, b: Record<string, unknown>): Promise<boolean> {
  await ensureTabla();
  const estado = ESTADOS.find((e) => e === b.estado) ?? null;
  const hechos = Array.isArray(b.hechos) ? [...new Set(b.hechos.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 50))] : null;
  const fecha = (v: unknown) => (FECHA.test(String(v ?? "")) ? String(v) : null);
  const rows = await query(
    `UPDATE ideas SET estado = COALESCE($2, estado), hechos = COALESCE($3::jsonb, hechos), resultado = COALESCE($4, resultado),
            inicio = COALESCE($5, inicio), fin = COALESCE($6, fin), updated_at = now()
      WHERE codigo = $1 RETURNING codigo`,
    [
      codigo,
      estado,
      hechos && JSON.stringify(hechos),
      typeof b.resultado === "string" ? b.resultado.trim().slice(0, 600) : null,
      fecha(b.inicio),
      fecha(b.fin),
    ]
  );
  return rows.length > 0;
}
