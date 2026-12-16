"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/catalog";

type GalleryItem = Product & { occasion?: string };
import { buildWhatsAppLink } from "@/lib/whatsapp";

export default function GalleryItemsGallery({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<GalleryItem | null>(null);
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? items : items.slice(0, 12);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((p) => (
          <li key={p.id} className="group">
            <button
              type="button"
              onClick={() => setOpen(p)}
              className="relative block aspect-[4/5] w-full overflow-hidden rounded-xl bg-brand-neutral shadow-sm transition-shadow duration-300 group-hover:shadow-xl"
              aria-label={`Ver video del ${p.name}`}
            >
              <Image
                src={p.image ?? ""}
                alt={`${p.name} armado en Detalles Cusco`}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-brand-teal shadow-md backdrop-blur-sm">
                <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
            {p.occasion && (
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-coral-dark">{p.occasion}</p>
            )}
            <h3 className="font-display text-lg leading-snug text-brand-teal">
              <Link href={`/producto/${p.slug}`} className="hover:text-brand-coral">{p.name}</Link>
            </h3>
            {p.priceOnRequest ? (
              <a
                href={buildWhatsAppLink(`Hola, me interesa el ${p.name} que vi en la web. ¿Precio y disponibilidad?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex text-sm font-semibold text-brand-coral hover:text-brand-coral-dark"
              >
                Consultar precio por WhatsApp →
              </a>
            ) : (
              <Link
                href={`/producto/${p.slug}`}
                className="mt-1 inline-flex text-sm font-semibold text-brand-coral hover:text-brand-coral-dark"
              >
                S/ {p.price.toFixed(2)} · Ver y pedir →
              </Link>
            )}
          </li>
        ))}
      </ul>
      {!showAll && items.length > visible.length && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-full border-2 border-brand-teal bg-white px-7 py-3 font-semibold text-brand-teal transition-all hover:bg-brand-teal hover:text-white"
          >
            Ver los {items.length} ramos reales
          </button>
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.name}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
          onClick={() => setOpen(null)}
        >
          <div className="relative w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <video
              key={open.id}
              src={open.video ?? undefined}
              poster={open.image}
              autoPlay
              muted
              loop
              playsInline
              className="aspect-[9/16] w-full rounded-2xl bg-black shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="absolute -top-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-teal shadow-lg"
              aria-label="Cerrar video"
            >
              ✕
            </button>
            <a
              href={buildWhatsAppLink(`Hola, me interesa el ${open.name} que vi en la web. ¿Precio y disponibilidad?`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-full justify-center rounded-full bg-brand-coral px-6 py-3 font-semibold text-white shadow-lg hover:bg-brand-coral-dark"
            >
              Pedir este ramo por WhatsApp
            </a>
          </div>
        </div>
      )}
    </>
  );
}
