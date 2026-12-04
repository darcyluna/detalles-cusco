import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { runAgentTurn } from "@/lib/agent";
import { sendWhatsAppMessage } from "@/lib/whatsapp-client";
import { logMessage } from "@/lib/conversations";

/**
 * In-memory per-phone-number conversation history, for local development
 * only. Replace with a real store (Redis/Postgres) before production —
 * this resets on restart and does not work across multiple server
 * instances.
 */
const conversations = new Map<string, Anthropic.MessageParam[]>();

// Meta calls this once to verify the webhook URL when you configure it
// in the Meta for Developers dashboard.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

type WhatsAppWebhookPayload = {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: Array<{
          from: string;
          text?: { body: string };
          type: string;
        }>;
      };
    }>;
  }>;
};

export async function POST(request: NextRequest) {
  const payload = (await request.json()) as WhatsAppWebhookPayload;

  const message = payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

  // Not a text message (e.g. delivery receipt) — acknowledge and ignore.
  if (!message || message.type !== "text" || !message.text) {
    return NextResponse.json({ ok: true });
  }

  const from = message.from;
  const text = message.text.body;

  const history = conversations.get(from) ?? [];

  await logMessage(from, "inbound", text);

  const { reply, escalated } = await runAgentTurn(text, from, history);

  history.push({ role: "user", content: text });
  history.push({ role: "assistant", content: reply });
  conversations.set(from, history);

  await logMessage(from, "outbound", reply);
  await sendWhatsAppMessage(from, reply);

  if (escalated) {
    const internalAlertNumber = process.env.INTERNAL_ALERT_WHATSAPP;
    if (internalAlertNumber) {
      await sendWhatsAppMessage(
        internalAlertNumber,
        `⚠️ Conversación escalada a humano.\nCliente: ${from}\nÚltimo mensaje: "${text}"`
      );
    }
  }

  return NextResponse.json({ ok: true });
}
