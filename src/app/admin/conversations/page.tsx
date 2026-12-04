import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listConversations } from "@/lib/conversations";

export default function AdminConversationsPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <ConversationsList />
    </Suspense>
  );
}

async function ConversationsList() {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  const conversations = await listConversations();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin" className="text-sm text-foreground/50 hover:text-brand-coral">
        ← Panel interno
      </Link>
      <h1 className="mt-1 mb-6 font-display text-2xl text-brand-teal">
        Conversaciones de WhatsApp ({conversations.length})
      </h1>

      {conversations.length === 0 && (
        <p className="text-sm text-foreground/60">
          Todavía no hay mensajes registrados. Aparecerán aquí en cuanto alguien le escriba a Detalles Cusco por
          WhatsApp.
        </p>
      )}

      <div className="space-y-2">
        {conversations.map((c) => (
          <Link
            key={c.phone}
            href={`/admin/conversations/${encodeURIComponent(c.phone)}`}
            className="block rounded-xl border border-brand-teal-light bg-white p-4 hover:border-brand-teal transition-colors"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-brand-teal">{c.phone}</p>
              <span className="shrink-0 text-xs text-foreground/50">
                {new Date(c.lastMessageAt).toLocaleString("es-PE", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-foreground/70">
              {c.lastDirection === "outbound" ? "Nosotros: " : ""}
              {c.lastMessage}
            </p>
            <p className="mt-1 text-xs text-foreground/40">{c.messageCount} mensajes</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
