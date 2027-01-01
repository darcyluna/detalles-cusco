"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/catalog";
import { llevaOtroRegalo, precioEnPedido } from "@/lib/precio-peluche";
import { esPersonalizado, productoPersonalizado } from "@/lib/ramo";
import { leerFoto } from "@/lib/ramo-foto";
import { PELUCHES } from "@/data/peluches";

type CartLine = {
  slug: string;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (slug: string, quantity?: number) => void;
  removeItem: (slug: string) => void;
  setQuantity: (slug: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  /** Precio unitario en este carrito (el peluche baja a S/ 25 junto a otro regalo). */
  unitPrice: (product: Product) => number;
  getProduct: (slug: string) => Product | undefined;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "detalles-cusco-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [catalog, setCatalog] = useState<Product[]>([]);

  useEffect(() => {
    // Reading localStorage must happen after mount (it's unavailable
    // during SSR) to avoid a hydration mismatch with the server markup.
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setLines(JSON.parse(raw));
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);

    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setCatalog(data.products ?? []))
      .catch(() => {
        // Cart keeps working with slugs/quantities even if this fails;
        // price/name just won't resolve until it's retried.
      });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const getProduct = useCallback(
    (slug: string): Product | undefined => {
      // «Arma tu ramo»: el diseño y su precio salen del propio código.
      if (esPersonalizado(slug)) {
        const ramo = productoPersonalizado(slug, (n) => PELUCHES.find((p) => p.n === n)?.name);
        return ramo ? { ...ramo, image: leerFoto(slug) } : undefined;
      }
      return catalog.find((p) => p.slug === slug);
    },
    [catalog]
  );

  const addItem = useCallback((slug: string, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.slug === slug);
      if (existing) {
        return prev.map((l) =>
          l.slug === slug ? { ...l, quantity: l.quantity + quantity } : l
        );
      }
      return [...prev, { slug, quantity }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((slug: string) => {
    setLines((prev) => prev.filter((l) => l.slug !== slug));
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) return prev.filter((l) => l.slug !== slug);
      return prev.map((l) => (l.slug === slug ? { ...l, quantity } : l));
    });
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const otroRegalo = useMemo(
    () => llevaOtroRegalo(lines.map((l) => getProduct(l.slug)).filter((p): p is Product => Boolean(p))),
    [lines, getProduct]
  );
  const unitPrice = useCallback((product: Product) => precioEnPedido(product, otroRegalo), [otroRegalo]);

  const { itemCount, subtotal } = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const line of lines) {
      const product = getProduct(line.slug);
      if (!product) continue;
      count += line.quantity;
      total += unitPrice(product) * line.quantity;
    }
    return { itemCount: count, subtotal: total };
  }, [lines, getProduct, unitPrice]);

  const value: CartContextValue = {
    lines,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem,
    removeItem,
    setQuantity,
    clearCart,
    itemCount,
    subtotal,
    unitPrice,
    getProduct,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
