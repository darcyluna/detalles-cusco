"use client";

import { useEffect, useRef, useState } from "react";
import DetallitoAvatar from "./DetallitoAvatar";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";

type ChatMessage = { role: "user" | "assistant"; content: string };

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "¡Hola! Soy Sofía, de ventas en Detalles Cusco 🌸 Te acompaño y te asesoro con tu pedido, para la ocasión que sea. Y si no lo tenemos, te lo personalizamos para que llegue tal cual lo imaginaste. ¿Para quién es el detalle?",
};

const STORAGE_KEY = "detalles-cusco-zoe-chat";

export default function SiteChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reading localStorage must happen after mount (it's unavailable
    // during SSR) to avoid a hydration mismatch with the server markup.
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setMessages(JSON.parse(raw));
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages, hydrated]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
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
          history: nextMessages.slice(0, -1),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply ?? "No pude responder eso, intenta de nuevo 🌸" },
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

  return (
    <>
      <div
        className={`fixed bottom-44 right-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 transition-all duration-300 sm:w-96 ${
          open ? "opacity-100 translate-y-0" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        style={{ height: "min(70vh, 520px)" }}
      >
        <div className="flex items-center gap-3 bg-brand-teal px-4 py-3 text-white">
          <DetallitoAvatar className="h-9 w-9" />
          <div className="flex-1">
            <p className="font-display text-base leading-tight">Sofía</p>
            <p className="text-[11px] text-white/70">Ventas · Detalles Cusco</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Cerrar chat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-xl leading-none text-white/80 hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-brand-teal-light/40 px-4 py-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-brand-coral text-white rounded-br-sm"
                    : "bg-white text-foreground/85 shadow-sm rounded-bl-sm"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm text-foreground/50 shadow-sm">
                Sofía está escribiendo…
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-brand-teal-light bg-white px-3 py-2">
          <p className="mb-1.5 text-center text-[11px] text-foreground/40">
            ¿Prefieres hablar con una persona?{" "}
            <a
              href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-coral hover:underline"
            >
              Escríbenos por WhatsApp
            </a>
          </p>
          <form onSubmit={sendMessage} className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta..."
              maxLength={500}
              className="flex-1 rounded-full border border-brand-teal-light px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal/30"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-coral text-white disabled:opacity-40"
            >
              ➤
            </button>
          </form>
        </div>
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Cerrar el chat con Sofía" : "Abrir el chat con Sofía"}
        className="fixed bottom-24 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-transform hover:scale-105"
      >
        {open ? (
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-teal to-brand-teal-dark text-2xl text-white ring-2 ring-white">
            ×
          </span>
        ) : (
          <span className="relative flex h-14 w-14 items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-brand-coral/40 animate-wa-ring" />
            <DetallitoAvatar className="relative h-14 w-14" />
          </span>
        )}
      </button>
    </>
  );
}
