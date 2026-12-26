"use client";

import { useCart } from "@/lib/cart-context";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { OPEN_SOFIA_EVENT } from "@/components/SiteChatWidget";

/** Barra fija abajo en celular: carrito, chat con Sofía y WhatsApp a un toque. */
export default function MobileOrderBar() {
  const { itemCount, openCart } = useCart();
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
        className="h-[50px] flex-[1.3] rounded-[14px] bg-brand-coral text-sm font-semibold text-white"
      >
        Chat con Sofía
      </button>
      <a
        href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Pedir por WhatsApp"
        className="flex h-[50px] flex-1 items-center justify-center rounded-[14px] bg-brand-teal text-sm font-semibold text-white"
      >
        WhatsApp
      </a>
    </div>
  );
}
