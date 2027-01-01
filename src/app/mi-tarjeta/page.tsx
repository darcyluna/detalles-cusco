import type { Metadata } from "next";
import PaginaRegalo from "@/components/PaginaRegalo";
import EntrarConCodigo from "./EntrarConCodigo";

export const metadata: Metadata = { title: "Tu tarjeta", robots: { index: false, follow: false } };

export default function MiTarjetaEntrada() {
  return (
    <PaginaRegalo>
      <h1 className="mt-5 text-center font-display text-2xl text-brand-teal">Escribe tu tarjeta</h1>
      <p className="mt-2 text-center text-foreground/70">Pon el código de compra que te mandamos por WhatsApp.</p>
      <EntrarConCodigo />
    </PaginaRegalo>
  );
}
