import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/catalog-tools";

/**
 * Servidor MCP mínimo (transporte HTTP, respuestas JSON) con el catálogo de
 * la web, para el agente de IA de SendPulse (Sofía). Solo lectura y solo
 * datos públicos: los mismos productos, precios y fotos que ve cualquier
 * visitante. Se registra en SendPulse → Agentes de IA → Servidores MCP con
 * la URL https://detallescusco.com/api/mcp.
 */

export const dynamic = "force-dynamic";

const PROTOCOL_VERSION = "2025-06-18";

type RpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

const TOOLS = [
  {
    name: "buscar_catalogo",
    description:
      "Devuelve los productos publicados en detallescusco.com con nombre, precio en soles, descripción y URL de la foto. " +
      "Úsala antes de recomendar productos o dar precios. Sin argumentos devuelve todo el catálogo.",
    inputSchema: {
      type: "object",
      properties: {
        consulta: { type: "string", description: "Palabras clave: ocasión, tipo de producto, color, para quién (ej: 'girasoles', 'graduación', 'peluche')." },
        categoria: { type: "string", description: "Categoría (ej: flores, rosas eternas, graduaciones, navidad)." },
        precio_max: { type: "number", description: "Precio máximo en soles." },
      },
    },
    annotations: { readOnlyHint: true },
  },
];

async function handle(req: RpcRequest) {
  switch (req.method) {
    case "initialize": {
      const asked = typeof req.params?.protocolVersion === "string" ? req.params.protocolVersion : PROTOCOL_VERSION;
      return {
        protocolVersion: asked,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "detalles-cusco-catalogo", version: "1.0.0" },
        instructions: "Catálogo en vivo de Detalles Cusco. Usa buscar_catalogo para productos, precios y fotos.",
      };
    }
    case "ping":
      return {};
    case "tools/list":
      return { tools: TOOLS };
    case "tools/call": {
      const name = req.params?.name;
      const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
      if (name !== "buscar_catalogo") {
        throw Object.assign(new Error(`Herramienta desconocida: ${String(name)}`), { code: -32602 });
      }
      const text = await searchCatalog({
        consulta: typeof args.consulta === "string" ? args.consulta : undefined,
        categoria: typeof args.categoria === "string" ? args.categoria : undefined,
        precio_max: args.precio_max != null ? Number(args.precio_max) : undefined,
      });
      return { content: [{ type: "text", text }], isError: false };
    }
    default:
      throw Object.assign(new Error(`Método no soportado: ${req.method}`), { code: -32601 });
  }
}

async function respond(req: RpcRequest) {
  // Las notificaciones (sin id) no llevan respuesta.
  if (req.id === undefined || req.id === null) {
    if (req.method !== "initialize") return null;
  }
  try {
    return { jsonrpc: "2.0", id: req.id ?? null, result: await handle(req) };
  } catch (err) {
    const e = err as Error & { code?: number };
    return { jsonrpc: "2.0", id: req.id ?? null, error: { code: typeof e.code === "number" ? e.code : -32603, message: e.message } };
  }
}

export async function POST(request: NextRequest) {
  let body: RpcRequest | RpcRequest[];
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }, { status: 400 });
  }

  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map(respond))).filter(Boolean);
    return out.length ? NextResponse.json(out) : new NextResponse(null, { status: 202 });
  }
  const out = await respond(body);
  return out ? NextResponse.json(out) : new NextResponse(null, { status: 202 });
}

export async function GET() {
  return new NextResponse("Usa POST (MCP sobre HTTP).", { status: 405, headers: { Allow: "POST, DELETE" } });
}

export async function DELETE() {
  return new NextResponse(null, { status: 204 });
}
