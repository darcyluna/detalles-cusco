import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { addSpecialDate, upsertCustomer } from "@/lib/customers";
import { cleanText, isBotAuthorized, normalizePhone, parseMonthDay } from "@/lib/bot-api";

/**
 * "Modo dueño" de Sofía (agente de WhatsApp en SendPulse).
 *
 * Cuando el dueño de la tienda le escribe a Sofía algo como
 * "agenda el 974 268 968, quiere 2 opciones para la graduación de su hija
 * el 20 de diciembre", SendPulse llama a este endpoint y:
 *  1. guarda o actualiza el número en Clientes del CRM, con la nota;
 *  2. si hay fecha, crea un recordatorio (aparece en el panel de
 *     Recordatorios de /admin con su botón de WhatsApp).
 *
 * Autenticación: cabecera `Authorization: Bearer <BOT_API_TOKEN>`.
 */

/** Solo el dueño puede agendar. Configurable con OWNER_PHONE. */
const OWNER_PHONE = normalizePhone(process.env.OWNER_PHONE) ?? "51974268968";

type ContactBody = {
  /** Número de quien escribe a Sofía ({{phone}} en SendPulse). */
  requestedBy?: string;
  phone?: string;
  name?: string;
  person?: string;
  relationship?: string;
  occasion?: string;
  date?: string;
  note?: string;
};

export async function POST(request: NextRequest) {
  if (!isBotAuthorized(request)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (normalizePhone(cleanText(body.requestedBy, 40)) !== OWNER_PHONE) {
    return NextResponse.json({ error: "Solo el dueño puede agendar contactos." }, { status: 403 });
  }

  const phone = normalizePhone(cleanText(body.phone, 40));
  if (!phone) {
    return NextResponse.json({ error: "Falta un número de celular válido." }, { status: 400 });
  }

  const name = cleanText(body.name, 120) ?? "Cliente";
  const person = cleanText(body.person, 120);
  const relationship = cleanText(body.relationship, 60);
  const occasion = cleanText(body.occasion, 80);
  const dateText = cleanText(body.date, 60);
  const note = cleanText(body.note, 600);
  const monthDay = parseMonthDay(dateText);

  await upsertCustomer(phone, name, "manual");

  const today = new Date().toLocaleDateString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "short" });
  const noteLine = [
    `[${today}] Dueño:`,
    occasion,
    person || relationship ? `para ${[person, relationship && `(${relationship})`].filter(Boolean).join(" ")}` : undefined,
    dateText ? `fecha: ${dateText}` : undefined,
    note,
  ]
    .filter(Boolean)
    .join(" ");
  await query(
    `UPDATE customers
        SET notes = CASE WHEN notes IS NULL OR notes = '' THEN $2 ELSE notes || E'\\n' || $2 END,
            updated_at = now()
      WHERE phone = $1`,
    [phone, noteLine]
  );

  let reminder: { id: string; monthDay: string } | null = null;
  if (monthDay) {
    const created = await addSpecialDate({
      customerName: name,
      customerPhone: phone,
      personName: person || relationship || "su ser querido",
      relationship: [relationship, occasion].filter(Boolean).join(" · ") || "fecha especial",
      monthDay,
    });
    reminder = { id: created.id, monthDay };
  }

  return NextResponse.json({
    ok: true,
    phone,
    reminder,
    dateUnderstood: dateText ? Boolean(monthDay) : null,
  });
}
