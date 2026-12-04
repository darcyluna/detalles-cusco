import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getConversationMessages } from "@/lib/conversations";

export default function ConversationDetailPage({
  params,
}: {
  params: Promise<{ phone: string }>;
}) {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <ConversationDetail params={params} />
    </Suspense>
  );
}

async function ConversationDetail({ params }: { params: Promise<{ phone: string }> }) {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  const { phone: rawPhone } = await params;
  const phone = decodeURIComponent(rawPhone);
  const messages = await getConversationMessages(phone);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/admin/conversations" className="text-sm text-foreground/50 hover:text-brand-coral">
        ← Conversaciones
      </Link>
      <h1 className="mt-1 mb-6 font-display text-2xl text-brand-teal">{phone}</h1>

      <div className="space-y-3 rounded-2xl bg-brand-sky-light/30 p-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.direction === "outbound" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                m.direction === "outbound"
                  ? "bg-brand-teal text-white rounded-br-sm"
                  : "bg-white text-foreground/85 shadow-sm rounded-bl-sm"
              }`}
            >
              <p>{m.body}</p>
              <p className={`mt-1 text-[10px] ${m.direction === "outbound" ? "text-white/60" : "text-foreground/40"}`}>
                {new Date(m.createdAt).toLocaleString("es-PE", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="py-6 text-center text-sm text-foreground/50">No hay mensajes de este número todavía.</p>
        )}
      </div>
    </div>
  );
}
