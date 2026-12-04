import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { runSiteChatTurn } from "@/lib/site-agent";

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
  return NextResponse.json(result);
}
