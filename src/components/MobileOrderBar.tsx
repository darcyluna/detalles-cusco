"use client";

import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { SofiaName } from "@/components/SofiaName";
import { OPEN_SOFIA_EVENT } from "@/components/SiteChatWidget";

/** Barra fija abajo en celular: carrito y un solo botón de Sofía (logo de WhatsApp) que abre el chat. */
export default function MobileOrderBar() {
  const { itemCount, openCart } = useCart();
  // «Arma tu ramo» tiene su propia barra con el total.
  if (usePathname() === "/personalizado") return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-[#d9e2e0] bg-white px-4 pb-4 pt-3 md:hidden">
      <button
        type="button"
        onClick={openCart}
        className="relative h-[50px] flex-1 rounded-[14px] bg-brand-teal-light text-sm font-semibold text-brand-teal"
      >
        Carrito
        {itemCount > 0 && (
          <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-coral px-1 text-[11px] text-white">
            {itemCount}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(OPEN_SOFIA_EVENT))}
        aria-label="Chatear con SofIA"
        className="flex h-[50px] flex-[2] items-center justify-center gap-2 rounded-[14px] bg-gradient-to-br from-[#32E076] to-[#1DA851] text-[15px] font-semibold text-white"
      >
        <WhatsAppIcon className="h-6 w-6" />
        <SofiaName iaClassName="text-brand-teal" />
      </button>
    </div>
  );
}
