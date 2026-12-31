"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export default function CartDrawer() {
  const { lines, isOpen, closeCart, setQuantity, removeItem, subtotal, getProduct, unitPrice } = useCart();

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={closeCart}
      />
      <aside
        className={`fixed right-0 top-0 z-50 h-full w-full max-w-md transform bg-white shadow-xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-brand-teal-light px-5 py-4">
            <h2 className="font-display text-xl text-brand-teal">
              Tu carrito ({lines.length})
            </h2>
            <button
              onClick={closeCart}
              aria-label="Cerrar carrito"
              className="flex h-11 w-11 items-center justify-center text-2xl leading-none text-foreground/50 hover:text-foreground"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {lines.length === 0 && (
              <p className="mt-10 text-center text-sm text-foreground/60">
                Tu carrito está vacío todavía.
              </p>
            )}

            <div className="flex flex-col gap-4">
              {lines.map((line) => {
                const product = getProduct(line.slug);
                if (!product) return null;
                return (
                  <div key={line.slug} className="flex gap-3">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-brand-neutral">
                      {product.image && (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-sm text-brand-teal">{product.name}</p>
                      <p className="text-sm font-semibold text-brand-coral">
                        S/ {(unitPrice(product) * line.quantity).toFixed(2)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={() => setQuantity(line.slug, line.quantity - 1)}
                          className="h-7 w-7 rounded border border-brand-teal-light text-sm hover:bg-brand-teal-light"
                          aria-label="Reducir cantidad"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm">{line.quantity}</span>
                        <button
                          onClick={() => setQuantity(line.slug, line.quantity + 1)}
                          className="h-7 w-7 rounded border border-brand-teal-light text-sm hover:bg-brand-teal-light"
                          aria-label="Aumentar cantidad"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeItem(line.slug)}
                          className="ml-auto text-xs text-foreground/50 hover:text-brand-coral-dark"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {lines.length > 0 && (
            <div className="border-t border-brand-teal-light px-5 py-4">
              <div className="flex items-center justify-between font-display text-lg text-brand-teal">
                <span>Subtotal</span>
                <span>S/ {subtotal.toFixed(2)}</span>
              </div>
              <p className="mt-1 text-xs text-foreground/50">
                El costo de delivery se calcula en el siguiente paso.
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 flex w-full items-center justify-center rounded-md bg-brand-coral px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors"
              >
                Ir a pagar
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
