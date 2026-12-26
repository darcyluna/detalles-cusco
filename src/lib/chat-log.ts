import { query } from "@/lib/db";
import { isNotionSyncConfigured, notion } from "@/lib/notion-sync";
import type { SiteChatResult } from "@/lib/site-agent";

/**
 * Guarda cada conversación del chat de la web en Notion, base "Chats Sofía web"
 * (darcy, 26 dic): se revisan cada día a las 9 p. m. para que Sofía aprenda.
 * Una página por conversación; cada turno se agrega al final. Privado del equipo.
 */
const CHATS_DB = (process.env.NOTION_CHATS_DB || "442f2d7786a881f8ad8ffa605e50070c").replace(/-/g, "");

let ready: Promise<unknown> | null = null;
function ensureTable() {
  ready ??= query(`
    CREATE TABLE IF NOT EXISTS site_chats (
      chat_id TEXT PRIMARY KEY,
      notion_page_id TEXT,
      turns INTEGER NOT NULL DEFAULT 0,
      order_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `).catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

const cut = (s: string, n = 1900) => (s.length > n ? `${s.slice(0, n)}…` : s);

function para(text: string, bold?: string) {
  const rich: { type: "text"; text: { content: string }; annotations?: { bold: boolean } }[] = [];
  if (bold) rich.push({ type: "text", text: { content: bold }, annotations: { bold: true } });
  rich.push({ type: "text", text: { content: cut(text) } });
  return { object: "block", type: "paragraph", paragraph: { rich_text: rich } };
}

function limaStamp(d = new Date()) {
  const lima = new Date(d.getTime() - 5 * 3600_000);
  const iso = lima.toISOString();
  return { date: `${iso.slice(0, 19)}-05:00`, label: `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 16)}` };
}

export function isValidChatId(id: unknown): id is string {
  return typeof id === "string" && /^[a-zA-Z0-9-]{8,64}$/.test(id);
}

export async function logChatTurn(chatId: string, message: string, result: SiteChatResult) {
  if (!isNotionSyncConfigured()) return;
  await ensureTable();

  const blocks = [para(message, "👤 Cliente: ")];
  const extra: string[] = [];
  if (result.products?.length) extra.push(`[Mostró: ${result.products.map((p) => `${p.name} S/ ${p.price}`).join("; ")}]`);
  if (result.extras?.length) extra.push(`[Ofreció extras]`);
  if (result.summary) extra.push(`[Resumen: ${result.summary.rows.join(" | ")} | Total S/ ${result.summary.total}]`);
  if (result.order) extra.push(`[Pedido registrado ${result.order.id}, total S/ ${result.order.total}]`);
  blocks.push(para([result.reply, ...extra].join("\n"), "🌸 Sofía: "));

  const claimed = await query<{ chat_id: string }>(
    `INSERT INTO site_chats (chat_id) VALUES ($1) ON CONFLICT (chat_id) DO NOTHING RETURNING chat_id`,
    [chatId]
  );
  let pageId: string | null = null;
  if (claimed.length) {
    const stamp = limaStamp();
    const page = await notion<{ id: string }>("pages", "POST", {
      parent: { database_id: CHATS_DB },
      properties: {
        Chat: { title: [{ text: { content: `Chat web ${stamp.label}` } }] },
        Fecha: { date: { start: stamp.date } },
      },
    });
    pageId = page.id;
    await query(`UPDATE site_chats SET notion_page_id = $2 WHERE chat_id = $1`, [chatId, pageId]);
  } else {
    // Otro turno llegó primero y aún crea la página: espera un poco.
    for (let i = 0; i < 5 && !pageId; i++) {
      const r = await query<{ notion_page_id: string | null }>(`SELECT notion_page_id FROM site_chats WHERE chat_id = $1`, [chatId]);
      pageId = r[0]?.notion_page_id ?? null;
      if (!pageId) await new Promise((res) => setTimeout(res, 1500));
    }
    if (!pageId) return;
  }

  await notion(`blocks/${pageId}/children`, "PATCH", { children: blocks });
  const r = await query<{ turns: number; order_id: string | null }>(
    `UPDATE site_chats SET turns = turns + 1, order_id = COALESCE($2, order_id) WHERE chat_id = $1 RETURNING turns, order_id`,
    [chatId, result.order?.id ?? null]
  );
  const row = r[0];
  await notion(`pages/${pageId}`, "PATCH", {
    properties: {
      Mensajes: { number: (row?.turns ?? 1) * 2 },
      ...(row?.order_id ? { Pedido: { rich_text: [{ text: { content: row.order_id } }] } } : {}),
    },
  });
}
