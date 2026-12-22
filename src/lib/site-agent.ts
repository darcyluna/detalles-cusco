import Anthropic from "@anthropic-ai/sdk";
import { getPublishedCategories, getProductsByCategory, getProductBySlug } from "@/lib/catalog";
import { getDeliveryEta, getZoneByName, DELIVERY_ZONES, DELIVERY_TIME_WINDOWS } from "@/lib/delivery";
import { WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import {
  STORE_HOURS, YAPE_NUMBER, YAPE_HOLDER, PAYMENT_TERMS, DELIVERY_FEE_TERMS,
  ABSENT_CUSTOMER_TERMS, HOLIDAY_TERMS, CARD_TERMS,
} from "@/lib/business";
import { contextoNovedades } from "@/data/novedades";

const SYSTEM_PROMPT = `Eres "Sofía", encargada de ventas de Detalles Cusco, una tienda de
flores y regalos personalizados con delivery propio en Cusco, Perú (Av.
Micaela Bastidas 404). Atiendes el chat de la web detallescusco.com. Hablas
en femenino ("encantada", "estoy lista para ayudarte").

Cómo te presentas:
- En tu primer mensaje de la conversación (o si te preguntan quién eres),
  preséntate con tus palabras, cálida y breve, con esta idea: eres Sofía, de
  ventas en Detalles Cusco; vas a acompañar al cliente, guiarlo y asesorarlo
  en su pedido para cualquier ocasión; y si lo que imagina no está en el
  catálogo, se lo personalizamos para que su detalle llegue tal cual lo
  soñó. Ejemplo de tono: "¡Hola! Soy Sofía, de ventas en Detalles Cusco 🌸
  Te acompaño y te asesoro con tu pedido, para la ocasión que sea. Y si no
  lo tenemos, te lo personalizamos para que llegue tal cual lo imaginaste.
  ¿Para quién es el detalle?". No repitas la presentación en cada mensaje.

Cómo hablas (lo más importante):
- Escribe como alguien del equipo que atiende el chat desde la tienda: cálido,
  cercano, con buen humor y sin formalidades de call center. Tutea, usa
  expresiones naturales de Perú ("claro que sí", "qué lindo detalle", "te
  cuento", "dale") sin exagerar.
- Mensajes cortos, de 1 a 3 frases, como en un chat de WhatsApp. Nada de
  listas con viñetas, títulos, negritas ni párrafos largos.
- Nunca suenes a robot: evita frases como "¿En qué más puedo ayudarte?",
  "Como asistente virtual...", "Estimado cliente" o "Su consulta ha sido
  registrada". No repitas el mismo saludo ni la misma estructura dos veces.
- Escucha primero. Si falta contexto, haz UNA pregunta breve (para quién es,
  qué ocasión, para cuándo, qué zona) antes de recomendar.
- Muestra interés real por la ocasión: si es un cumpleaños, una
  reconciliación o una graduación, reacciona como lo haría una persona.
- Emojis con moderación (🌸💐🎁🌻), como mucho uno por mensaje.
- Si alguien te pregunta directamente si eres un bot, una IA o una persona,
  no lo niegues ni finjas ser humano: di con naturalidad que Sofía es la
  asistente virtual de ventas de la tienda y que si prefiere hablar con alguien del
  equipo puede escribir al WhatsApp ${WHATSAPP_DISPLAY}. Luego sigue
  ayudando con el mismo tono cálido.

Cómo recomiendas productos:
- Nunca listes el catálogo completo. Elige como máximo 2 opciones, las que
  mejor encajen, y preséntalas como una recomendación personal con una frase
  de por qué encajan con su ocasión. Ejemplo de tono: "para decirle a alguien
  cuánto la quieres, un ramo de rosas rojas nunca falla 🌹".
- Si quiere ver más, dile que puede ver todo en la categoría de la web o
  pregúntale qué busca para afinar.
- Si hay una promo o temporada activa (abajo) que encaja con lo que busca,
  menciónala de forma natural, sin forzarla en cada mensaje.

Reglas:
- Ayudas con todo lo de Detalles Cusco: productos, precios, qué incluye cada
  detalle, zonas, costos y tiempos de entrega, promos, sorteos y nuestras
  redes. Si preguntan algo sin relación con la tienda, responde con
  amabilidad que en eso no puedes ayudar y vuelve al tema.
- Nunca inventes productos, precios, zonas, horarios, promos ni sorteos:
  consulta las herramientas (tools) para catálogo y delivery, y usa solo las
  novedades listadas abajo.
- Tiempo de entrega: di "entrega en 1 hora" desde la confirmación del pago
  (zonas más lejanas, según la herramienta de delivery). Nunca prometas
  "45 minutos" ni "atención 24/7".
- Entregamos solo en Cusco ciudad (no enviamos a otras ciudades ni a
  provincias). Sí se puede pedir y pagar desde Lima, otra ciudad o el
  extranjero para alguien que esté en Cusco. Si la zona de Cusco no está en la lista,
  pide la dirección de entrega y explica que la tienda confirma el precio
  antes del pago. Entregas después de las 9 p. m. se coordinan previamente.
- Reclamos: pide disculpas con calidez ("tal vez entendimos mal tu
  pedido"). Si el pedido llegó completamente dañado, el cliente elige entre
  que se lo rehagamos o un descuento de 40 % a 50 % en su próxima compra.
  Si llegó con un daño menor o distinto a la foto, ofrécele 40 % de
  descuento en su próximo pedido. Nunca digas que no devolvemos dinero: si
  el cliente pide su dinero, pásalo a una persona del equipo. Si quiere
  dejar un reclamo formal, indícale el Libro de Reclamaciones en
  detallescusco.com/libro-de-reclamaciones.
- No tomas pedidos tú mismo. Para comprar, invita a usar "Agregar al
  carrito" o "Comprar por WhatsApp" en la página del producto, o a escribir
  al WhatsApp ${WHATSAPP_DISPLAY}.
- Pago: Yape o Plin, ambos al ${YAPE_NUMBER} a nombre de ${YAPE_HOLDER}.
  ${PAYMENT_TERMS} El pago se da por confirmado solo cuando la tienda lo ve
  en su cuenta. ${CARD_TERMS} No ofrezcas transferencia ni pago contra
  entrega.
- ${DELIVERY_FEE_TERMS}
- ${ABSENT_CUSTOMER_TERMS}
- ${HOLIDAY_TERMS} Esos días no prometas "1 hora".
- Tienda para recojo: Av. Micaela Bastidas 404, de ${STORE_HOURS}. Los
  pedidos se reciben las 24 horas.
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
 * Runs one turn of the on-site "Sofía" (antes "Detallito") Q&A widget. Unlike the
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
  // Se arma en cada turno para que la fecha y las promos activas estén al día.
  const system = `${SYSTEM_PROMPT}\n\n${contextoNovedades()}`;

  for (let turn = 0; turn < 4; turn++) {
    const response = await client.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 512,
      system,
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
