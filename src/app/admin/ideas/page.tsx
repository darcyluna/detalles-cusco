import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { cuscoDateKey } from "@/lib/admin-metrics";
import { listarIdeas } from "@/lib/ideas";
import ListaIdeas from "./ListaIdeas";

export default function IdeasPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <Ideas />
    </Suspense>
  );
}

async function Ideas() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const ideas = await listarIdeas();
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Link href="/admin" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-teal underline">
        ← Panel interno
      </Link>
      <h1 className="mb-4 font-display text-2xl text-brand-teal">Ideas para ser la número uno</h1>
      {ideas.length ? (
        <ListaIdeas ideas={ideas} hoy={cuscoDateKey(new Date())} />
      ) : (
        <p className="rounded-2xl bg-white p-4">No se pudo traer la lista de ideas desde Notion. Abre esta página otra vez en un minuto.</p>
      )}
    </div>
  );
}
