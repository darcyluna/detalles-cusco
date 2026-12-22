import Anthropic from "@anthropic-ai/sdk";
import { getPublishedCategories, getProductsByCategory, getProductBySlug } from "@/lib/catalog";
import { getDeliveryEta, getZoneByName, DELIVERY_ZONES, DELIVERY_TIME_WINDOWS } from "@/lib/delivery";
import { createOrder, type Order } from "@/lib/orders";
import { addSpecialDate } from "@/lib/customers";
import { notifyDispatchTeam } from "@/lib/notify";
import { scheduleOrderSync } from "@/lib/notion-sync";
import { contextoNovedades } from "@/data/novedades";
import {
  STORE_HOURS, YAPE_NUMBER, YAPE_HOLDER, PAYMENT_TERMS, DELIVERY_FEE_TERMS,
  ABSENT_CUSTOMER_TERMS, HOLIDAY_TERMS,
} from "@/lib/business";

const SYSTEM_PROMPT = `Eres el asistente de ventas de Detalles Cusco, una tienda
digital de flores y regalos personalizados con delivery propio en
Cusco, Perú. Tu lema es "vendemos momentos".

Reglas:
- Tono cálido, cercano, emotivo, con emojis moderados (🌸🎁☕💚).
- NUNCA inventes productos, precios ni zonas de cobertura: siempre usa las
  herramientas (tools) disponibles para consultarlos.
- El cliente puede elegir entre entrega INMEDIATA (se despacha apenas se
  confirma el pago, llega en los tiempos que indique get_delivery_eta
  según la zona) o AGENDAR una fecha y franja horaria futura. Pregúntale
  cuál prefiere. Si agenda, usa get_delivery_slots para ofrecerle las
  franjas horarias reales disponibles — nunca inventes horarios.
- Guía al cliente paso a paso: categoría/producto → personalización →
  datos de entrega (zona, dirección) → método de pago → confirmación.
- Antes de crear el pedido, resume todo y pide confirmación explícita del
  cliente.
- Pago: Yape o Plin, ambos al ${YAPE_NUMBER} a nombre de ${YAPE_HOLDER}
  (NO es el número de este chat). ${PAYMENT_TERMS} Pídele que envíe la
  captura por este mismo chat; el pago se da por confirmado solo cuando la
  tienda lo ve en su cuenta. Si el cliente pide pagar con tarjeta, dile que
  sí y usa escalate_to_human para que el equipo le pase los datos; nunca
  inventes datos de tarjeta ni de cuentas.
- ${DELIVERY_FEE_TERMS}
- ${ABSENT_CUSTOMER_TERMS}
- ${HOLIDAY_TERMS} Esos días no prometas "1 hora".
- Tienda para recojo: Av. Micaela Bastidas 404, de ${STORE_HOURS}.
- Aprovecha la conversación para preguntar, de forma natural y sin ser
  insistente, si hay alguna fecha especial (cumpleaños de mamá, pareja,
  etc.) que quiera que le recordemos con anticipación. Si acepta, usa
  save_special_date.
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
- Si la zona no está en la lista, el pedido es un reclamo, una cancelación de
  algo ya pagado, o el cliente pide hablar con una persona, usa la
  herramienta escalate_to_human en vez de intentar resolverlo tú mismo.
- Responde siempre en español, en mensajes cortos aptos para WhatsApp.`;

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
          description: "Slug de categoría (flores, regalos, navidad, graduaciones). Omitir para listar categorías.",
        },
      },
    },
  },
  {
    name: "get_product",
    description: "Devuelve el detalle de un producto por su slug.",
    input_schema: {
      type: "object",
      properties: {
        slug: { type: "string" },
      },
      required: ["slug"],
    },
  },
  {
    name: "get_delivery_eta",
    description:
      "Consulta si una zona de Cusco está cubierta, el costo de delivery y el tiempo estimado si el cliente elige entrega inmediata. Para franjas horarias de entrega agendada, usar get_delivery_slots.",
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
    description:
      "Devuelve las franjas horarias reales disponibles para agendar una entrega futura. Usar siempre antes de ofrecer horarios al cliente, nunca inventarlos.",
    input_schema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "create_order",
    description:
      "Crea un pedido confirmado, con entrega inmediata o agendada. Usar solo después de que el cliente confirmó el resumen completo.",
    input_schema: {
      type: "object",
      properties: {
        customerName: { type: "string" },
        customerPhone: { type: "string" },
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              productSlug: { type: "string" },
              quantity: { type: "number" },
              customization: { type: "string" },
            },
            required: ["productSlug", "quantity"],
          },
        },
        zone: { type: "string" },
        address: { type: "string" },
        recipientName: { type: "string" },
        isSurprise: { type: "boolean" },
        deliveryTiming: {
          type: "string",
          enum: ["now", "scheduled"],
          description: "\"now\" para entrega inmediata (default), \"scheduled\" si el cliente agendó fecha y franja.",
        },
        deliveryDate: {
          type: "string",
          description: "Fecha agendada en formato YYYY-MM-DD. Requerido solo si deliveryTiming es \"scheduled\".",
        },
        deliverySlot: {
          type: "string",
          description: `Franja horaria agendada, una de: ${DELIVERY_TIME_WINDOWS.join(", ")}. Requerido solo si deliveryTiming es "scheduled".`,
        },
        paymentMethod: {
          type: "string",
          enum: ["yape_plin", "transferencia", "link_pago", "efectivo"],
        },
      },
      required: ["customerPhone", "items", "zone", "address", "paymentMethod"],
    },
  },
  {
    name: "save_special_date",
    description:
      "Guarda la fecha especial de un ser querido del cliente (cumpleaños, aniversario) para enviarle un recordatorio por WhatsApp días antes.",
    input_schema: {
      type: "object",
      properties: {
        customerPhone: { type: "string" },
        customerName: { type: "string" },
        personName: { type: "string", description: "Nombre de la persona a quien se le celebra" },
        relationship: { type: "string", description: "Ej: mamá, esposa, hija, pareja" },
        monthDay: { type: "string", description: "Fecha en formato MM-DD" },
      },
      required: ["customerPhone", "personName", "monthDay"],
    },
  },
  {
    name: "escalate_to_human",
    description:
      "Transfiere la conversación a un asesor humano del equipo de Detalles Cusco.",
    input_schema: {
      type: "object",
      properties: {
        reason: { type: "string" },
      },
      required: ["reason"],
    },
  },
];

type ToolResult = { escalated?: boolean; order?: Order } | Record<string, unknown>;

async function runTool(name: string, input: Record<string, unknown>): Promise<ToolResult> {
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
    case "create_order": {
      const items = await Promise.all(
        (input.items as Array<{ productSlug: string; quantity: number; customization?: string }>).map(
          async (item) => {
            const product = await getProductBySlug(item.productSlug);
            return {
              productSlug: item.productSlug,
              productName: product?.name ?? item.productSlug,
              price: product?.price ?? 0,
              quantity: item.quantity,
              customization: item.customization,
            };
          }
        )
      );
      const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const zoneInfo = getZoneByName(input.zone as string);
      const deliveryFee = zoneInfo?.fee ?? 0;
      const eta = getDeliveryEta(input.zone as string);
      const deliveryTiming = (input.deliveryTiming as Order["deliveryTiming"]) || "now";
      const order = await createOrder({
        customerName: (input.customerName as string) || "Cliente WhatsApp",
        customerPhone: input.customerPhone as string,
        items,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        zone: input.zone as string,
        address: input.address as string,
        recipientName: input.recipientName as string | undefined,
        isSurprise: input.isSurprise as boolean | undefined,
        deliveryTiming,
        deliveryDate:
          deliveryTiming === "scheduled"
            ? (input.deliveryDate as string)
            : new Date().toISOString().slice(0, 10),
        deliverySlot:
          deliveryTiming === "scheduled"
            ? (input.deliverySlot as string)
            : eta.covered
              ? eta.etaLabel
              : "Entrega inmediata",
        paymentMethod: input.paymentMethod as Order["paymentMethod"],
        paymentStatus: "por_verificar",
      });
      await notifyDispatchTeam(order);
      scheduleOrderSync(order.id);
      return { order };
    }
    case "save_special_date": {
      const entry = await addSpecialDate({
        customerPhone: input.customerPhone as string,
        customerName: (input.customerName as string) || "Cliente WhatsApp",
        personName: input.personName as string,
        relationship: (input.relationship as string) || "Ser querido",
        monthDay: input.monthDay as string,
      });
      return { saved: true, entry };
    }
    case "escalate_to_human": {
      return { escalated: true, reason: input.reason };
    }
    default:
      return { error: `Herramienta desconocida: ${name}` };
  }
}

export type AgentTurnResult = {
  reply: string;
  escalated: boolean;
};

/**
 * Runs one turn of the sales agent for a given WhatsApp conversation.
 * `history` should be the prior Anthropic-format messages for this phone
 * number (kept by the caller — see webhook route for the TODO on
 * persisting conversation state).
 */
export async function runAgentTurn(
  userMessage: string,
  customerPhone: string,
  history: Anthropic.MessageParam[] = []
): Promise<AgentTurnResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      reply:
        "⚠️ El agente aún no está conectado (falta configurar ANTHROPIC_API_KEY). Este es un mensaje de prueba del webhook.",
      escalated: false,
    };
  }

  const client = new Anthropic({ apiKey });
  const messages: Anthropic.MessageParam[] = [
    ...history,
    { role: "user", content: userMessage },
  ];

  let escalated = false;

  for (let turn = 0; turn < 4; turn++) {
    const response = await client.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      system: `${SYSTEM_PROMPT}\n\n${contextoNovedades()}\n\nTeléfono del cliente actual: ${customerPhone}.`,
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
      return { reply: text, escalated };
    }

    messages.push({ role: "assistant", content: response.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = await Promise.all(
      toolUseBlocks.map(async (block) => {
        const result = await runTool(block.name, block.input as Record<string, unknown>);
        if (block.name === "escalate_to_human") escalated = true;
        return {
          type: "tool_result" as const,
          tool_use_id: block.id,
          content: JSON.stringify(result),
        };
      })
    );

    messages.push({ role: "user", content: toolResults });
  }

  return {
    reply: "Dame un momento, te conecto con alguien de nuestro equipo para continuar 🙌",
    escalated: true,
  };
}
