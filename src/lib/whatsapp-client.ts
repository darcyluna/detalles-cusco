/**
 * Thin client for the Meta WhatsApp Cloud API. Requires
 * WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID to be set — until
 * then, sendWhatsAppMessage logs instead of calling the real API so the
 * webhook can be exercised locally without credentials.
 */
export async function sendWhatsAppMessage(to: string, text: string) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    console.log(`[whatsapp:mock] -> ${to}: ${text}`);
    return { mocked: true };
  }

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: text },
      }),
    }
  );

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`WhatsApp send failed (${res.status}): ${errorBody}`);
  }

  return res.json();
}

/**
 * Sends an approved WhatsApp message template. Required for any message
 * that starts a conversation outside the 24h customer-service window
 * (e.g. a proactive birthday reminder) — Meta blocks free-form text in
 * that case. The template must already be approved in Meta Business
 * Manager; `templateName` and `languageCode` must match it exactly, and
 * `bodyParams` must match its {{1}}, {{2}}... placeholders in order.
 */
export async function sendWhatsAppTemplate(
  to: string,
  templateName: string,
  bodyParams: string[],
  languageCode = "es"
) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    console.log(
      `[whatsapp:mock-template] -> ${to}: ${templateName}(${bodyParams.join(", ")})`
    );
    return { mocked: true };
  }

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: languageCode },
          components: [
            {
              type: "body",
              parameters: bodyParams.map((text) => ({ type: "text", text })),
            },
          ],
        },
      }),
    }
  );

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`WhatsApp template send failed (${res.status}): ${errorBody}`);
  }

  return res.json();
}
