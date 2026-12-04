import { query } from "@/lib/db";

export type MessageDirection = "inbound" | "outbound";

export type WhatsAppMessage = {
  id: number;
  phone: string;
  direction: MessageDirection;
  body: string;
  createdAt: string;
};

export type ConversationSummary = {
  phone: string;
  lastMessage: string;
  lastDirection: MessageDirection;
  lastMessageAt: string;
  messageCount: number;
};

type MessageRow = {
  id: number;
  phone: string;
  direction: MessageDirection;
  body: string;
  created_at: string;
};

function mapMessage(row: MessageRow): WhatsAppMessage {
  return {
    id: row.id,
    phone: row.phone,
    direction: row.direction,
    body: row.body,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

/**
 * Logs one WhatsApp message (inbound from the customer, or outbound from
 * the agent) for admin visibility. This is purely a read log for the
 * dashboard — it does NOT replace the in-memory per-phone history the
 * agent uses for its own context (see webhook route.ts).
 */
export async function logMessage(phone: string, direction: MessageDirection, body: string): Promise<void> {
  await query(
    `INSERT INTO whatsapp_messages (phone, direction, body) VALUES ($1, $2, $3)`,
    [phone, direction, body]
  );
}

export async function listConversations(): Promise<ConversationSummary[]> {
  const rows = await query<{
    phone: string;
    last_message: string;
    last_direction: MessageDirection;
    last_message_at: string;
    message_count: string;
  }>(`
    SELECT DISTINCT ON (phone)
      phone,
      body AS last_message,
      direction AS last_direction,
      created_at AS last_message_at,
      COUNT(*) OVER (PARTITION BY phone) AS message_count
    FROM whatsapp_messages
    ORDER BY phone, created_at DESC
  `);

  return rows
    .map((r) => ({
      phone: r.phone,
      lastMessage: r.last_message,
      lastDirection: r.last_direction,
      lastMessageAt: new Date(r.last_message_at).toISOString(),
      messageCount: Number(r.message_count),
    }))
    .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
}

export async function getConversationMessages(phone: string): Promise<WhatsAppMessage[]> {
  const rows = await query<MessageRow>(
    `SELECT * FROM whatsapp_messages WHERE phone = $1 ORDER BY created_at ASC`,
    [phone]
  );
  return rows.map(mapMessage);
}
