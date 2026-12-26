import type { ReactNode } from "react";

/** Las pantallas del equipo no muestran la cabecera, el pie ni las barras de la tienda. */
const hideStorefront = `
  body:has([data-team-shell]) > header,
  body:has([data-team-shell]) > footer,
  body:has([data-team-shell]) > a,
  body:has([data-team-shell]) > div,
  body:has([data-team-shell]) > aside,
  body:has([data-team-shell]) > button { display: none !important; }
  body:has([data-team-shell]) > main { padding-bottom: 0; }
`;

export default function TeamShell({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div data-team-shell className="min-h-dvh bg-white">
      <style>{hideStorefront}</style>
      <div className="sticky top-0 z-30 border-b border-[#d9e2e0] bg-white">
        <div className="mx-auto flex min-h-[64px] max-w-[560px] items-center gap-3 px-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-detalles-cusco.png" alt="Detalles Cusco" className="h-11 w-11 object-contain" />
          <h1 className="flex-1 text-lg font-semibold">{title}</h1>
          {action}
        </div>
      </div>
      <div className="mx-auto max-w-[560px] px-4 pb-12 pt-4">{children}</div>
    </div>
  );
}
