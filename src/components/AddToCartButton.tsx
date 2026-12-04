"use client";

import { useCart } from "@/lib/cart-context";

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
      }}
      className={className}
    >
      {children}
    </button>
  );
}
