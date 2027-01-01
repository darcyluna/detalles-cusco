import Image from "next/image";
import type { ReactNode } from "react";

/** Páginas privadas de un regalo: sin cabecera, pie ni botones de la tienda, solo el logo. */
const ocultarTienda = ["header", "footer", "a", "div", "aside", "button"]
  .map((t) => `body:has([data-regalo]) > ${t}`)
  .join(",")
  .concat("{display:none!important} body:has([data-regalo]){background:#faf7f2}");

export default function PaginaRegalo({ children }: { children: ReactNode }) {
  return (
    <div data-regalo className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-7">
      <style>{ocultarTienda}</style>
      <Image src="/logo-detalles-cusco.png" alt="Detalles Cusco" width={88} height={88} className="mx-auto h-auto w-[88px] mix-blend-multiply" priority />
      {children}
    </div>
  );
}
