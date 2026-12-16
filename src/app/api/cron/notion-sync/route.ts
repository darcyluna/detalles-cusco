import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isNotionSyncConfigured, syncAllOrdersToNotion } from "@/lib/notion-sync";

export const maxDuration = 300;

/**
 * Repaso completo CRM web → Notion (base Pedidos). Lo llama Vercel Cron
 * una vez al día (vercel.json) con CRON_SECRET, y también se puede abrir
 * desde el navegador con la sesión del panel /admin para forzarlo.
 * Los pedidos nuevos y los cambios de estado ya se copian al instante;
 * este repaso solo recoge lo que haya fallado.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const viaCron = Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
  if (!viaCron && !(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isNotionSyncConfigured()) {
    return NextResponse.json({ error: "Falta NOTION_TOKEN en Vercel." }, { status: 503 });
  }
  const summary = await syncAllOrdersToNotion();
  return NextResponse.json(summary);
}
