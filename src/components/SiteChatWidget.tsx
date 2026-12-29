"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SofiaAvatar from "./SofiaAvatar";
import { SofiaName } from "./SofiaName";
import WhatsAppIcon from "./WhatsAppIcon";
import { trackEvent } from "./Analytics";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { LINEA_ENVIO, LINEA_ENVIO_31DIC } from "@/data/ocasiones";

type ProductCard = { slug: string; name: string; price: number; image?: string; summary: string; numero?: number; recomendado?: boolean };
type ExtraCard = { id: string; name: string; price: number; category?: string; image?: string };
const EXTRA_EMOJI: Record<string, string> = { chocolates: "🍫", cintas: "🎀", globos: "🎈", peluches: "🧸" };
type SummaryCard = { rows: string[]; total: number };
type OrderCard = {
  id: string;
  token: string;
  rows: string[];
  total: number;
  yapeNumber: string;
  yapeHolder: string;
  whatsappLink: string;
};
type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  grid?: boolean;
  /** Caso de SofIA de las tarjetas mostradas (mas_pedidos = aún no se sabe la ocasión). */
  caso?: string;
  products?: ProductCard[];
  quickReplies?: string[];
  extras?: ExtraCard[];
  summary?: SummaryCard;
  order?: OrderCard;
};

/** Abre el chat desde cualquier botón de la web (por ejemplo, la barra del celular). */
export const OPEN_SOFIA_EVENT = "sofia:open";

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "¡Hola! Soy SofIA, de Detalles Cusco 🌸 Escríbeme o toca una opción y te muestro de frente nuestras opciones.",
  quickReplies: ["Es un cumpleaños", "Para mi pareja", "Lo necesito para hoy", "Ver opciones"],
};

const STORAGE_KEY = "detalles-cusco-sofia-v2";
// darcy, 27 dic (igual que el 944): tras las 9 tarjetas del saludo, si pasa 1 minuto
// sin respuesta, SofIA pregunta UNA vez la ocasión; si sigue sin responder, a los
// 5 minutos ofrece UNA vez la dedicatoria gratis. Si la ocasión ya se sabe, solo
// va la línea del catálogo al minuto y la dedicatoria a los 5.
// darcy, 28 dic noche (MENOS PASOS, igual que el 944): sin línea de catálogo. Si la
// ocasión no se sabe, al minuto va un mensaje corto con la pregunta y la línea de
// entrega (una sola vez). Si ya se sabe, solo la dedicatoria a los 5 minutos.
const ES_31DIC =
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", month: "2-digit", day: "2-digit" }).format(new Date()) === "12-31";
const OCASION_NUDGE = `¿Para qué ocasión es el detalle? 😊\n🛵 ${ES_31DIC ? LINEA_ENVIO_31DIC : LINEA_ENVIO}`;
const DATOS_TRAS_CAPTURA =
  "¡Recibimos tu captura! 🙌 Para programar tu pedido, pásame en un solo mensaje: nombre y celular de quien recibe, dirección con referencia (o recojo en tienda), día y hora, la dedicatoria, de parte de quién (o anónimo) y si es sorpresa.";
const OCASION_BOTONES = [
  "Amor y aniversario", "Declaración de amor", "Cumpleaños", "Para mamá", "Graduación",
  "Agradecimiento", "Para una amiga", "Para él", "Girasoles", "Ver más opciones",
];
const DEDICATORIA_NUDGE =
  "Y también acompañamos su regalo con una dedicatoria impresa, totalmente gratis 💌 ¿Qué le gustaría dedicarle?";
const MINUTO = 60_000;
const CHAT_ID_KEY = "detalles-cusco-sofia-chat-id";

function getChatId() {
  try {
    let id = window.localStorage.getItem(CHAT_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(CHAT_ID_KEY, id);
    }
    return id;
  } catch {
    return undefined;
  }
}

const soles = (n: number) => `S/ ${n.toFixed(2).replace(".", ",")}`;

/** Lo que el modelo necesita recordar de cada mensaje (las tarjetas no viajan como imagen). */
function historyText(m: ChatMessage) {
  const extra: string[] = [];
  if (m.products?.length) {
    extra.push(`[Mostré: ${m.products.map((p) => `${p.numero ? `${p.numero}. ` : ""}${p.name} (${p.slug}) ${soles(p.price)}`).join("; ")}]`);
  }
  if (m.extras?.length) extra.push(`[Ofrecí extras: ${m.extras.map((e) => `${e.name} (${e.id}) ${soles(e.price)}`).join("; ")}]`);
  if (m.summary) extra.push(`[Resumen mostrado: ${m.summary.rows.join(" | ")} | Total ${soles(m.summary.total)}]`);
  if (m.order) extra.push(`[Pedido registrado: ${m.order.id} · clave ${m.order.token}, total ${soles(m.order.total)}]`);
  return [m.content, ...extra].filter(Boolean).join("\n");
}

export default function SiteChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [uploads, setUploads] = useState<Record<string, "subiendo" | "ok" | string>>({});
  const [payStatus, setPayStatus] = useState<Record<string, string>>({});

  // Al abrir el chat, revisa si la tienda ya confirmó el pago de los pedidos de esta conversación.
  useEffect(() => {
    if (!open) return;
    for (const m of messages) {
      const o = m.order;
      if (!o || payStatus[o.id] === "confirmado" || payStatus[o.id] === "cancelado") continue;
      fetch(`/api/site-chat/estado?id=${encodeURIComponent(o.id)}&token=${encodeURIComponent(o.token)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setPayStatus((p) => ({ ...p, [o.id]: d.cancelled ? "cancelado" : d.paymentStatus }));
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, messages.length]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Recordatorio único de la dedicatoria gratis (igual que la SofIA del WhatsApp).
  useEffect(() => {
    if (!open || loading || !hydrated) return;
    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant" || input.trim()) return;
    if (messages.some((m) => m.content === DEDICATORIA_NUDGE || m.order)) return;
    const yaPregunto = messages.some((m) => m.content === OCASION_NUDGE);
    let next: ChatMessage | null = null;
    let wait = MINUTO;
    if (last.content === OCASION_NUDGE) {
      next = { role: "assistant", content: DEDICATORIA_NUDGE };
      wait = 5 * MINUTO;
    } else if (last.products?.length) {
      if (!yaPregunto && last.caso === "mas_pedidos") {
        next = { role: "assistant", content: OCASION_NUDGE, quickReplies: OCASION_BOTONES };
      } else {
        next = { role: "assistant", content: DEDICATORIA_NUDGE };
        if (!yaPregunto) wait = 5 * MINUTO;
      }
    }
    if (!next) return;
    const msg = next;
    const t = window.setTimeout(() => {
      setMessages((prev) => (prev[prev.length - 1] === last ? [...prev, msg] : prev));
    }, wait);
    return () => window.clearTimeout(t);
  }, [open, loading, hydrated, messages, input]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setMessages(JSON.parse(raw));
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
    const onOpen = () => {
      setOpen(true);
      trackEvent("sofia_open", { from: "boton_portada" });
    };
    window.addEventListener(OPEN_SOFIA_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SOFIA_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
  }, [messages, hydrated]);

  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const all = box.querySelectorAll<HTMLElement>("[data-msg]");
    const lastEl = all[all.length - 1];
    const lastMsg = messages[messages.length - 1];
    // Si Sofía mostró tarjetas o un pedido, que se vea desde el inicio del mensaje.
    if (!loading && lastEl && lastMsg?.role === "assistant" && (lastMsg.products?.length || lastMsg.order || lastMsg.summary)) {
      box.scrollTo({ top: lastEl.offsetTop - 8, behavior: "smooth" });
    } else {
      box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
    }
  }, [messages, loading]);

  async function send(text: string) {
    text = text.trim();
    if (!text || loading) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/site-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          chatId: getChatId(),
          history: nextMessages.slice(0, -1).map((m) => ({ role: m.role, content: historyText(m) })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply ?? "No pude responder eso, intenta de nuevo 🌸",
          products: data.products,
          grid: data.grid,
          caso: data.caso,
          quickReplies: data.quickReplies,
          extras: data.extras,
          summary: data.summary,
          order: data.order,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Se me cruzaron los cables 😅 Intenta de nuevo en un momento." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function uploadVoucher(order: OrderCard, file: File) {
    setUploads((u) => ({ ...u, [order.id]: "subiendo" }));
    const form = new FormData();
    form.set("orderId", order.id);
    form.set("token", order.token);
    form.set("file", file);
    try {
      const res = await fetch("/api/site-chat/voucher", { method: "POST", body: form });
      const data = await res.json();
      setUploads((u) => ({ ...u, [order.id]: res.ok ? "ok" : data.error ?? "No se pudo subir, intenta otra vez." }));
      // darcy, 28 dic noche (igual que el 944): los datos de entrega se piden recién tras la captura.
      if (res.ok) setMessages((prev) => [...prev, { role: "assistant", content: DATOS_TRAS_CAPTURA }]);
    } catch {
      setUploads((u) => ({ ...u, [order.id]: "No se pudo subir, intenta otra vez." }));
    }
  }

  const last = messages[messages.length - 1];

  return (
    <>
      <div
        className={`fixed inset-x-2 bottom-[84px] z-50 flex flex-col overflow-hidden rounded-[18px] bg-white shadow-2xl ring-1 ring-black/5 transition-all duration-300 md:inset-x-auto md:bottom-24 md:right-5 md:w-[400px] ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        style={{ height: "min(75vh, 600px)" }}
        role="dialog"
        aria-label="Chat con SofIA"
      >
        <div className="flex items-center gap-3 bg-brand-teal px-4 py-3 text-white">
          <SofiaAvatar className="h-10 w-10" />
          <div className="flex-1">
            <p className="font-display text-base leading-tight"><SofiaName iaClassName="text-brand-sun" /></p>
            <p className="text-[11px] text-white/70">Te ayuda a elegir y pedir · Detalles Cusco</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Cerrar chat"
            className="flex h-9 w-9 items-center justify-center rounded-full text-xl leading-none text-white/80 hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f5f8f8] px-3 py-4">
          {messages.map((m, i) => (
            <div key={i} data-msg className="space-y-2">
              {m.content && (
                <div className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role === "assistant" && <SofiaAvatar className="h-7 w-7" />}
                  <div
                    className={`max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-sm bg-brand-coral text-white"
                        : "rounded-bl-sm bg-white text-[#1c2b28] shadow-sm"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              )}

              {m.grid && m.products && m.products.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5">
                  {m.products.map((p) => (
                    <div key={p.slug} className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm">
                      <Link href={`/producto/${p.slug}`} className="relative block aspect-[4/5] bg-[#f1ebe1]">
                        {p.image && (
                          <div className="absolute inset-x-[5%] top-1/2 aspect-[15/17] -translate-y-1/2 overflow-hidden rounded-lg">
                            <Image src={p.image} alt={p.name} fill sizes="120px" className="object-contain" />
                          </div>
                        )}
                        <span className="absolute left-1 top-1 rounded-full bg-white/90 px-1.5 text-[10px] font-bold text-brand-teal">{p.numero}</span>
                        {p.recomendado && (
                          <span className="absolute inset-x-1 bottom-1 rounded-full bg-brand-teal py-0.5 text-center text-[9px] font-semibold uppercase text-white">
                            Recomendado
                          </span>
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col p-1.5">
                        <p className="line-clamp-2 text-[11px] font-medium leading-tight">{p.name}</p>
                        <p className="mt-auto pt-0.5 text-[12px] font-semibold text-brand-coral">{soles(p.price)}</p>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => send(`Elijo: ${p.name}`)}
                          className="mt-1 h-7 w-full rounded-[10px] bg-brand-coral text-[11px] font-semibold text-white disabled:opacity-50"
                        >
                          Pedir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!m.grid && m.products && m.products.length > 0 && (
                <div className="-mx-3 flex snap-x gap-2.5 overflow-x-auto px-3 pb-1">
                  {m.products.map((p, j) => (
                    <div key={p.slug} className="w-[150px] shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-sm">
                      <div className="relative aspect-[4/5] bg-[#e6f0f0]">
                        {p.image && (
                          <div className="absolute inset-x-[5%] top-1/2 aspect-[15/17] -translate-y-1/2 overflow-hidden rounded-xl"><Image src={p.image} alt={p.name} fill sizes="150px" className="object-contain" /></div>
                        )}
                        {(p.recomendado ?? j === 0) && (
                          <span className="absolute left-2 top-2 rounded-full bg-brand-teal px-2 py-0.5 text-[10px] font-semibold text-white">
                            Mejor opción
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="line-clamp-2 text-[13px] font-medium leading-snug">{p.name}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-[#1c2b28]/60">{p.summary}</p>
                        <p className="mt-1 text-sm font-semibold text-brand-coral">{soles(p.price)}</p>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => send(`Elijo: ${p.name}`)}
                          className="mt-2 h-9 w-full rounded-[12px] bg-brand-coral text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Elegir
                        </button>
                        <Link href={`/producto/${p.slug}`} className="mt-1 block text-center text-[11px] text-brand-teal underline">
                          Ver detalle
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {m.extras && m.extras.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand-teal">Añade un detalle</p>
                  <div className="-mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-1">
                    {m.extras.map((e) => (
                      <div key={e.id} className="w-[128px] shrink-0 snap-start rounded-2xl bg-white p-2.5 shadow-sm">
                        {e.image ? (
                          <div className="relative mb-2 aspect-square overflow-hidden rounded-xl bg-[#e6f0f0]">
                            <Image src={e.image} alt={e.name} fill sizes="128px" className="object-cover" />
                          </div>
                        ) : (
                          <div className="mb-2 flex aspect-[2/1] items-center justify-center rounded-xl bg-[#e6f0f0] text-2xl">{EXTRA_EMOJI[e.category ?? ""] ?? "🎁"}</div>
                        )}
                        <p className="line-clamp-2 text-[12px] font-medium leading-snug">{e.name}</p>
                        <p className="mt-0.5 text-[13px] font-semibold text-brand-coral">{soles(e.price)}</p>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => send(`Agrego: ${e.name}`)}
                          className="mt-1.5 h-8 w-full rounded-[10px] border border-brand-coral text-[12px] font-semibold text-brand-coral disabled:opacity-50"
                        >
                          Agregar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {m.summary && (
                <div className="rounded-2xl border border-[#d9e2e0] bg-white p-3.5 text-[13px] leading-relaxed shadow-sm">
                  <p className="mb-1.5 font-semibold">Confirmemos tu pedido:</p>
                  {m.summary.rows.map((r) => (
                    <p key={r}>{r}</p>
                  ))}
                  <p className="mt-2 text-base font-semibold text-brand-coral">Total: {soles(m.summary.total)}</p>
                </div>
              )}

              {m.order && (
                <div className="rounded-2xl border border-[#d9e2e0] bg-white p-3.5 text-sm shadow-sm">
                  <p className="font-semibold">¡Listo! Tu pedido queda anotado 💛</p>
                  <p className="text-[12px] text-[#1c2b28]/60">Pedido {m.order.id}</p>
                  <div className="mt-1.5 space-y-0.5 text-[13px] leading-relaxed text-[#1c2b28]/80">
                    {m.order.rows.map((r) => (
                      <p key={r}>{r}</p>
                    ))}
                  </div>
                  <p className="mt-2 text-base font-semibold text-brand-coral">Total: {soles(m.order.total)}</p>
                  <div className="mt-2.5 rounded-xl bg-[#e6f0f0] p-2.5 text-[13px]">
                    <p>
                      Yapea o plinea al <span className="font-semibold">{m.order.yapeNumber}</span>
                    </p>
                    <p className="text-[12px] text-[#1c2b28]/60">a nombre de {m.order.yapeHolder}</p>
                  </div>
                  {payStatus[m.order.id] === "confirmado" ? (
                    <p className="mt-2.5 rounded-xl bg-brand-teal/10 p-2.5 text-[13px] font-medium text-brand-teal">
                      ✅ Pago confirmado. Ya estamos preparando tu pedido y te escribimos por WhatsApp con el resumen final.
                    </p>
                  ) : payStatus[m.order.id] === "cancelado" ? (
                    <p className="mt-2.5 rounded-xl bg-[#f3f3f3] p-2.5 text-[13px]">Este pedido fue cancelado. Escríbenos por WhatsApp si tienes dudas.</p>
                  ) : uploads[m.order.id] === "ok" || payStatus[m.order.id] === "por_verificar" ? (
                    <p className="mt-2.5 rounded-xl bg-brand-teal/10 p-2.5 text-[13px] text-brand-teal">
                      ¡Recibimos tu captura! 🙌
                    </p>
                  ) : (
                    <label className="mt-2.5 flex h-[46px] cursor-pointer items-center justify-center rounded-[14px] bg-brand-coral text-sm font-semibold text-white">
                      {uploads[m.order.id] === "subiendo" ? "Subiendo…" : "Completar mi compra · subir captura"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploads[m.order.id] === "subiendo"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadVoucher(m.order!, file);
                        }}
                      />
                    </label>
                  )}
                  {uploads[m.order.id] && !["ok", "subiendo"].includes(uploads[m.order.id]) && (
                    <p className="mt-1.5 text-[12px] text-brand-coral">{uploads[m.order.id]}</p>
                  )}
                  {!payStatus[m.order.id] && uploads[m.order.id] !== "ok" && (
                    <p className="mt-2 text-[12px] leading-snug text-[#1c2b28]/60">
                      Cuando confirmemos tu pago te escribimos por WhatsApp con el resumen final ✨ Al confirmar tu pedido aceptas
                      nuestras{" "}
                      <a href="/terminos-y-condiciones" target="_blank" className="underline">
                        términos y condiciones
                      </a>
                      .
                    </p>
                  )}
                  <a
                    href={m.order.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block text-center text-[12px] text-brand-teal underline"
                  >
                    ¿Dudas? Escríbenos por WhatsApp
                  </a>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-end justify-start gap-2">
              <SofiaAvatar className="h-7 w-7" />
              <div className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm text-[#1c2b28]/50 shadow-sm">
                SofIA está escribiendo…
              </div>
            </div>
          )}

          {!loading && last?.role === "assistant" && last.quickReplies && last.quickReplies.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {last.quickReplies.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="min-h-[40px] rounded-full border border-brand-teal/40 bg-white px-3.5 text-[13px] text-brand-teal"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#d9e2e0] bg-white px-3 py-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu mensaje..."
              maxLength={500}
              className="h-11 flex-1 rounded-full border border-[#d9e2e0] px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal/30"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-coral text-white disabled:opacity-40"
            >
              ➤
            </button>
          </form>
          <a
            href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#25D366] text-[12px] font-semibold text-[#128C7E]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Seguir por WhatsApp con una persona
          </a>
          <p className="mt-1 text-center text-[10.5px] text-[#1c2b28]/45">
            SofIA es una asistente virtual y guardamos el chat para atenderte mejor.
          </p>
        </div>
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Cerrar el chat con SofIA" : "Abrir el chat con SofIA"}
        className="fixed bottom-5 right-5 z-50 hidden h-14 items-center gap-2 rounded-full bg-gradient-to-br from-[#32E076] to-[#1DA851] pl-4 pr-5 text-white shadow-xl ring-2 ring-white transition-transform hover:scale-105 md:flex"
      >
        {!open && <span className="absolute inset-0 animate-wa-ring rounded-full bg-[#25D366]" />}
        {open ? <span className="relative text-2xl leading-none">×</span> : <WhatsAppIcon className="relative h-7 w-7" />}
        <span className="relative text-base font-semibold">{open ? "Cerrar" : <SofiaName iaClassName="text-brand-teal" />}</span>
      </button>
    </>
  );
}
