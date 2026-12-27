"use client";

import { useCart } from "@/lib/cart-context";
import { trackEvent } from "./Analytics";

export default function AddToCartButton({
  slug,
  className,
  children = "Agregar al carrito",
}: {
  slug: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const { addItem } = useCart();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addItem(slug);
        trackEvent("add_to_cart", { item_id: slug });
      }}
      className={className}
    >
      {children}
    </button>
  );
}
