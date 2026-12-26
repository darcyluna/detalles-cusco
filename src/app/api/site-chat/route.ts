import { after, NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { runSiteChatTurn } from "@/lib/site-agent";
import { isValidChatId, logChatTurn } from "@/lib/chat-log";

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_MESSAGES = 16;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE_LENGTH) : "";

  if (!message) {
    return NextResponse.json({ error: "Mensaje vacío." }, { status: 400 });
  }

  const rawHistory: unknown[] = Array.isArray(body?.history) ? body.history : [];
  const history: Anthropic.MessageParam[] = rawHistory
    .filter((m): m is { role: string; content: unknown } => typeof m === "object" && m !== null && "role" in m && "content" in m)
    .filter(
      (m): m is Anthropic.MessageParam =>
        (m.role === "user" || m.role === "assistant") && typeof m.content === "string"
    )
    .slice(-MAX_HISTORY_MESSAGES);

  const result = await runSiteChatTurn(message, history);
  // Se guarda para la revisión diaria de las 9 p. m. (darcy, 26 dic), sin demorar la respuesta.
  const chatId = body?.chatId;
  if (isValidChatId(chatId)) {
    after(() => logChatTurn(chatId, message, result).catch((e) => console.error("chat-log", e)));
  }
  return NextResponse.json(result);
}
