"use client";

import { useCart } from "@/lib/cart-context";
import { buildWhatsAppLink, GENERIC_WHATSAPP_MESSAGE } from "@/lib/whatsapp";

/** Barra fija abajo en celular: carrito y WhatsApp siempre a un toque. */
export default function MobileOrderBar() {
  const { itemCount, openCart } = useCart();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2.5 border-t border-black/5 bg-white/95 px-3 py-2.5 backdrop-blur md:hidden">
      <button
        type="button"
        onClick={openCart}
        className="relative flex-1 rounded-full border-2 border-brand-teal py-2.5 text-sm font-bold text-brand-teal"
      >
        Carrito
        {itemCount > 0 && (
          <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-coral px-1 text-[11px] text-white">
            {itemCount}
          </span>
        )}
      </button>
      <a
        href={buildWhatsAppLink(GENERIC_WHATSAPP_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-[1.4] rounded-full bg-[#25D366] py-2.5 text-center text-sm font-bold text-white"
      >
        Pedir por WhatsApp
      </a>
    </div>
  );
}
