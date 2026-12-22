"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type Item = {
  slug: string;
  name: string;
  image?: string | null;
  price: number;
  priceOnRequest?: boolean;
};

/** Minúsculas y sin tildes: "Girasól" → "girasol". */
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Coincide si cada palabra buscada aparece en el nombre (en cualquier orden). */
function matches(name: string, query: string) {
  const n = normalize(name);
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => n.includes(word));
}

export default function ProductSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState(false);
  const [top, setTop] = useState(80);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // Carga el catálogo la primera vez que se abre el buscador.
  useEffect(() => {
    if (!open || items) return;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d: { products: Item[] }) => setItems(d.products))
      .catch(() => setError(true));
  }, [open, items]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const results = useMemo(() => {
    if (!items || normalize(query).length < 2) return [];
    return items.filter((p) => matches(p.name, query)).slice(0, 15);
  }, [items, query]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const rect = boxRef.current?.getBoundingClientRect();
          if (rect) setTop(rect.bottom + 8);
          setOpen((v) => !v);
        }}
        aria-label="Buscar producto"
        aria-expanded={open}
        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-brand-teal transition-colors hover:bg-brand-teal-light"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div
          style={{ top }}
          className="fixed inset-x-3 z-[70] rounded-xl border border-black/5 bg-white p-3 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:!top-12 sm:w-96"
        >
          <input
            ref={inputRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca un ramo: girasol, eterno, lirios…"
            aria-label="Nombre del producto"
            className="w-full rounded-lg border border-black/10 px-3 py-2.5 text-base outline-none focus:border-brand-teal"
          />

          {normalize(query).length >= 2 && (
            <ul className="mt-2 max-h-[60vh] overflow-y-auto">
              {error && <li className="px-2 py-3 text-sm text-foreground/60">No se pudo cargar el catálogo.</li>}
              {!error && !items && <li className="px-2 py-3 text-sm text-foreground/60">Buscando…</li>}
              {items && results.length === 0 && (
                <li className="px-2 py-3 text-sm text-foreground/60">
                  No encontramos «{query}». Prueba con otra palabra o escríbenos por WhatsApp.
                </li>
              )}
              {results.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/producto/${p.slug}`}
                    onClick={close}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-brand-teal-light"
                  >
                    {p.image ? (
                      <Image src={p.image} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-md object-cover" />
                    ) : (
                      <span className="h-11 w-11 shrink-0 rounded-md bg-brand-teal-light" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{p.name}</span>
                      <span className="block text-xs text-foreground/60">
                        {p.priceOnRequest || !p.price ? "Precio por WhatsApp" : `S/ ${p.price.toFixed(2)}`}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
