import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { query } from "@/lib/db";
import { adminCreateProduct, ensureRealProducts } from "@/lib/catalog";
import { cleanText, normalizePhone } from "@/lib/bot-api";

/**
 * Fotos del equipo → productos nuevos.
 *
 * SendPulse (Configuración del bot → Webhooks → "Mensajes entrantes") manda
 * aquí cada mensaje que llega al WhatsApp de la tienda. Si es una imagen y
 * la envía alguien del equipo (por defecto Yuliana, 51984875131), se copia la
 * foto a Vercel Blob y se crea un producto nuevo en la categoría "Novedades".
 * Si la foto trae texto ("Ramo Lila 85"), se usa como nombre y precio.
 * Darcy después lo completa o lo mueve desde /admin.
 *
 * Autenticación: SendPulse no envía cabeceras propias, así que la URL lleva
 * `?key=<BOT_API_TOKEN>`.
 */

const TEAM_PHONES = new Set(
  (process.env.TEAM_PHONES ?? "51984875131")
    .split(",")
    .map((p) => normalizePhone(p.trim()))
    .filter((p): p is string => Boolean(p))
);

const NEW_CATEGORY = { slug: "novedades", name: "Novedades", tagline: "Lo último que preparamos", emoji: "✨" };

type Json = unknown;

function keyMatches(request: NextRequest) {
  const expected = process.env.BOT_API_TOKEN;
  const given = new URL(request.url).searchParams.get("key");
  return Boolean(expected) && given === expected;
}

/** Busca la primera URL http(s) de imagen dentro de un objeto. */
function findImageUrl(value: Json, depth = 0): string | undefined {
  if (depth > 8 || value == null) return undefined;
  if (typeof value === "string") {
    if (/^https?:\/\//i.test(value) && !/wa\.me|pulse\.is\/?$/i.test(value)) return value;
    return undefined;
  }
  if (Array.isArray(value)) {
    for (const v of value) {
      const found = findImageUrl(v, depth + 1);
      if (found) return found;
    }
    return undefined;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, Json>;
    // Prioriza campos con nombre de enlace.
    for (const k of ["url", "link", "file_url", "media_url", "src"]) {
      const v = obj[k];
      if (typeof v === "string" && /^https?:\/\//i.test(v)) return v;
    }
    for (const [k, v] of Object.entries(obj)) {
      if (k === "bot" || k === "photo") continue;
      const found = findImageUrl(v, depth + 1);
      if (found) return found;
    }
  }
  return undefined;
}

function get(obj: Json, path: string[]): Json {
  let cur = obj;
  for (const p of path) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, Json>)[p];
  }
  return cur;
}

/** "Ramo Lila y Girasol 85" → { name: "Ramo Lila y Girasol", price: 85 } */
function parseCaption(caption: string | undefined): { name?: string; price?: number } {
  if (!caption) return {};
  const text = caption.replace(/\s+/g, " ").trim();
  const m = text.match(/(?:s\/\.?\s*)?(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:soles|sol|s\/)?\s*$/i);
  if (m && m.index !== undefined && Number(m[1].replace(",", ".")) >= 10) {
    const name = text.slice(0, m.index).replace(/[-–:,]\s*$/, "").trim();
    return { name: name || undefined, price: Number(m[1].replace(",", ".")) };
  }
  return { name: text };
}

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

async function handleEvent(event: Json) {
  if (get(event, ["title"]) !== "incoming_message") return { skipped: "no es mensaje entrante" };
  const msg = get(event, ["info", "message", "channel_data", "message"]);
  const type = get(msg, ["type"]);
  const from = normalizePhone(
    String(get(msg, ["from"]) ?? get(event, ["contact", "phone"]) ?? "")
  );
  if (!from || !TEAM_PHONES.has(from)) return { skipped: "no es del equipo" };
  if (type !== "image") return { skipped: `tipo ${String(type)}` };

  const image = get(msg, ["image"]);
  const sourceUrl = findImageUrl(image) ?? findImageUrl(get(event, ["info"]));
  if (!sourceUrl) {
    console.warn("team-photos: imagen sin URL", JSON.stringify(event).slice(0, 2000));
    return { skipped: "imagen sin URL" };
  }

  const res = await fetch(sourceUrl);
  if (!res.ok) {
    console.warn("team-photos: no se pudo descargar", res.status, sourceUrl);
    return { skipped: `descarga ${res.status}` };
  }
  const contentType = res.headers.get("content-type") ?? "image/jpeg";
  const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
  const blob = await put(`products/equipo-${Date.now()}.${ext}`, await res.arrayBuffer(), {
    access: "public",
    addRandomSuffix: false,
    contentType,
  });

  const caption = cleanText(get(image, ["caption"]) as string | undefined, 200);
  const parsed = parseCaption(caption);
  const dateLabel = new Date().toLocaleDateString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "short" });
  const name = parsed.name ?? `Detalle nuevo ${dateLabel}`;

  await ensureRealProducts();
  await query(
    `INSERT INTO categories (slug, name, tagline, emoji, sort_order)
     VALUES ($1, $2, $3, $4, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM categories))
     ON CONFLICT (slug) DO NOTHING`,
    [NEW_CATEGORY.slug, NEW_CATEGORY.name, NEW_CATEGORY.tagline, NEW_CATEGORY.emoji]
  );

  const id = await adminCreateProduct({
    slug: `${slugify(name) || "detalle"}-${Date.now().toString(36)}`,
    categorySlug: NEW_CATEGORY.slug,
    name,
    description: caption ?? "Foto enviada por el equipo. Completar descripción en /admin.",
    includes: [],
    price: parsed.price ?? 0,
    emoji: "✨",
    image: blob.url,
  });
  return { created: id, name, price: parsed.price ?? 0 };
}

export async function POST(request: NextRequest) {
  if (!keyMatches(request)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  let body: Json;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }
  const events = Array.isArray(body) ? body : [body];
  const results = [];
  for (const event of events) {
    try {
      results.push(await handleEvent(event));
    } catch (err) {
      console.error("team-photos: error", err);
      results.push({ error: "falló" });
    }
  }
  // Siempre 200 para que SendPulse no reintente en bucle.
  return NextResponse.json({ ok: true, results });
}
