import type { Metadata } from "next";
import type { ReactNode } from "react";
import PanelBar from "@/components/PanelBar";

export const metadata: Metadata = {
  title: "Panel interno",
  robots: { index: false, follow: false },
};

/**
 * El panel interno no muestra la cabecera, el pie ni los botones flotantes de la tienda:
 * así todo el espacio de la pantalla queda para los datos del negocio.
 */
const hideStorefrontChrome = `
  body:has([data-admin-shell]) > header,
  body:has([data-admin-shell]) > footer,
  body:has([data-admin-shell]) > a,
  body:has([data-admin-shell]) > div,
  body:has([data-admin-shell]) > aside,
  body:has([data-admin-shell]) > button { display: none !important; }
`;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div data-admin-shell className="min-h-screen bg-brand-neutral/60 pb-24">
      <style>{hideStorefrontChrome}</style>
      {children}
      <PanelBar role="darcy" />
    </div>
  );
}
