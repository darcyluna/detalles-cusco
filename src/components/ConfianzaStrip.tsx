import Link from "next/link";
import { CONFIANZA } from "@/lib/confianza";

/** Íconos de confianza en 2 columnas (celular) o 4 (computadora). */
export default function ConfianzaStrip({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-2 text-[12px] leading-tight sm:grid-cols-4 sm:text-[13px] [&>*]:min-w-0 ${className}`}>
      {CONFIANZA.map((c) => {
        const inner = (
          <>
            <span aria-hidden>{c.icono}</span>
            <span>{c.texto}</span>
          </>
        );
        return (
          <li key={c.texto}>
            {"href" in c ? (
              <Link href={c.href} className="flex h-full items-center gap-2 rounded-xl bg-brand-neutral px-3 py-2.5 underline-offset-2 hover:underline">
                {inner}
              </Link>
            ) : (
              <span className="flex h-full items-center gap-2 rounded-xl bg-brand-neutral px-3 py-2.5">{inner}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
