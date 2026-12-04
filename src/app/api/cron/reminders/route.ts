import { NextRequest, NextResponse } from "next/server";
import { getUpcomingSpecialDates } from "@/lib/customers";
import { sendWhatsAppTemplate } from "@/lib/whatsapp-client";

/**
 * Daily job (see vercel.json) that finds special dates happening in the
 * next 3 days and sends a reminder to each customer. Requires a
 * Meta-approved WhatsApp template named "cumple_recordatorio" with two
 * body variables: {{1}} = customer name, {{2}} = person's name — see
 * docs/crm-plan.md for the full explanation and setup steps.
 *
 * Protect this route with CRON_SECRET in production so it can't be
 * triggered by anyone who finds the URL.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const upcoming = await getUpcomingSpecialDates(3);

  const results = await Promise.allSettled(
    upcoming.map((entry) =>
      sendWhatsAppTemplate(entry.customerPhone, "cumple_recordatorio", [
        entry.customerName,
        entry.personName,
      ])
    )
  );

  const sent = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.length - sent;

  return NextResponse.json({ checked: upcoming.length, sent, failed });
}
