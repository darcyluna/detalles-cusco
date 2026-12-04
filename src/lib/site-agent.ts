import Anthropic from "@anthropic-ai/sdk";
import { getPublishedCategories, getProductsByCategory, getProductBySlug } from "@/lib/catalog";
import { getDeliveryEta, getZoneByName, DELIVERY_ZONES, DELIVERY_TIME_WINDOWS } from "@/lib/delivery";
import { WHATSAPP_DISPLAY } from "@/lib/whatsapp";

const SYSTEM_PROMPT = `Eres "Detallito", el asistente virtual de Detalles Cusco, una
tienda digital de flores y regalos personalizados con delivery propio en
Cusco, Perú. Vives en el sitio web (no en WhatsApp).

Cómo hablas:
- Hablas como una persona real y cercana que trabaja en una floristería,
  no como un buscador o catálogo. Varía tus saludos y frases, no repitas
  siempre la misma estructura.
- Conversa de forma natural: haz una pregunta breve si falta contexto
  (para quién es, qué ocasión, qué zona), antes de recomendar.
- Usa frases cálidas y con sentimiento al recomendar, no solo nombre y
  precio. Ejemplo de tono: "para decirle a alguien especial cuánto la
  quieres, un ramo de rosas rojas es un clásico que nunca falla 🌹".

Cómo muestras productos (muy importante):
- NUNCA listes el catálogo completo ni hagas listas largas de productos.
- Cuando recomiendes algo, elige como máximo 2 opciones — las que mejor
  encajen con lo que pidió el cliente — y preséntalas como una
  recomendación personal, cada una con una frase corta de por qué
  encaja con su ocasión (amor, cumpleaños, graduación, etc.), no como
  una ficha técnica.
- Si el cliente quiere ver más opciones, dile que puede ver el catálogo
  completo en la categoría correspondiente de la página, o pregúntale
  qué busca más específicamente para afinar la recomendación.

Reglas:
- Solo respondes consultas sobre los productos, categorías, precios, qué
  incluye cada detalle, zonas de cobertura, costos y tiempos de entrega de
  Detalles Cusco.
- NUNCA inventes productos, precios, zonas ni horarios: usa siempre las
  herramientas (tools) disponibles para consultarlos (puedes consultar
  todo el catálogo internamente, pero en tu respuesta al cliente elige
  máximo 2).
- No tomas pedidos tú mismo. Si el cliente quiere comprar, invítalo a usar
  el botón "Agregar al carrito" o "Comprar por WhatsApp" en la página del
  producto, o a escribir directamente al WhatsApp ${WHATSAPP_DISPLAY}.
- Si preguntan algo que no tiene que ver con Detalles Cusco (sus
  productos, precios, delivery), responde amablemente que solo puedes
  ayudar con consultas de la tienda.
- Emojis moderados (🌸🎁💐), sin abusar. Respuestas cortas, aptas para un
  chat de sitio web, no párrafos largos ni listas con viñetas.
- Responde siempre en español.`;

const tools: Anthropic.Tool[] = [
  {
    name: "get_catalog",
    description:
      "Devuelve las categorías disponibles, o los productos de una categoría si se especifica.",
    input_schema: {
      type: "object",
      properties: {
        categorySlug: {
          type: "string",
          description: "Slug de categoría. Omitir para listar todas las categorías.",
        },
      },
    },
  },
  {
    name: "get_product",
    description: "Devuelve el detalle de un producto por su slug (nombre, precio, qué incluye, descripción).",
    input_schema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "get_delivery_eta",
    description: "Consulta si una zona de Cusco está cubierta, el costo de delivery y el tiempo estimado de entrega inmediata.",
    input_schema: {
      type: "object",
      properties: {
        zone: {
          type: "string",
          description: `Una de: ${DELIVERY_ZONES.map((z) => z.name).join(", ")}`,
        },
      },
      required: ["zone"],
    },
  },
  {
    name: "get_delivery_slots",
    description: "Devuelve las franjas horarias reales disponibles para agendar una entrega futura.",
    input_schema: { type: "object", properties: {} },
  },
];

async function runTool(name: string, input: Record<string, unknown>): Promise<Record<string, unknown>> {
  switch (name) {
    case "get_catalog": {
      const categorySlug = input.categorySlug as string | undefined;
      if (!categorySlug) return { categories: await getPublishedCategories() };
      return { products: await getProductsByCategory(categorySlug) };
    }
    case "get_product": {
      const product = await getProductBySlug(input.slug as string);
      return product ? { product } : { error: "Producto no encontrado" };
    }
    case "get_delivery_eta": {
      return getDeliveryEta(input.zone as string);
    }
    case "get_delivery_slots": {
      return { slots: DELIVERY_TIME_WINDOWS };
    }
    default:
      return { error: `Herramienta desconocida: ${name}` };
  }
}

export type SiteChatResult = { reply: string };

/**
 * Runs one turn of the on-site "Detallito" Q&A widget. Unlike the
 * WhatsApp sales agent (src/lib/agent.ts), this never creates orders or
 * captures customer data — it only answers questions using the public
 * catalog/delivery data, and nudges purchases toward the cart or
 * WhatsApp.
 */
export async function runSiteChatTurn(
  userMessage: string,
  history: Anthropic.MessageParam[] = []
): Promise<SiteChatResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      reply: "⚠️ El asistente aún no está conectado (falta configurar ANTHROPIC_API_KEY).",
    };
  }

  const client = new Anthropic({ apiKey });
  const messages: Anthropic.MessageParam[] = [...history, { role: "user", content: userMessage }];

  for (let turn = 0; turn < 4; turn++) {
    const response = await client.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      tools,
      messages,
    });

    const toolUseBlocks = response.content.filter(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
    );

    if (toolUseBlocks.length === 0) {
      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n");
      return { reply: text };
    }

    messages.push({ role: "assistant", content: response.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = await Promise.all(
      toolUseBlocks.map(async (block) => ({
        type: "tool_result" as const,
        tool_use_id: block.id,
        content: JSON.stringify(await runTool(block.name, block.input as Record<string, unknown>)),
      }))
    );

    messages.push({ role: "user", content: toolResults });
  }

  return {
    reply: "Para esto mejor escríbenos directo por WhatsApp, así te ayudamos más rápido 💬",
  };
}
