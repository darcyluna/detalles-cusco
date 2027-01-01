"use client";

import { usePathname } from "next/navigation";
import { pestanas } from "@/lib/panel";
import type { TallerRole } from "@/lib/taller-auth";

/** Todo el panel privado en una sola barra fija: no hay que abrir otros enlaces. */
export default function PanelBar({ role }: { role: TallerRole }) {
  const path = usePathname();
  if (path === "/admin/login") return null;
  return (
    <nav aria-label="Panel privado" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d9e2e0] bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-[560px]">
        {pestanas(role).map((p) => {
          const aqui = p.href === path;
          return (
            // Enlace normal: «Tarjetas» no es una página de React y «Clientes» baja a su bloque.
            <a
              key={p.href}
              href={p.href}
              aria-current={aqui ? "page" : undefined}
              className={`flex min-h-[60px] flex-1 flex-col items-center justify-center gap-0.5 text-xs ${aqui ? "font-bold text-brand-teal shadow-[inset_0_3px_#015758]" : "font-medium"}`}
            >
              <span aria-hidden className="text-xl leading-none">{p.icono}</span>
              {p.nombre}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
