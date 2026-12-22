"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Category, Product } from "@/lib/catalog";

const BADGE_OPTIONS = ["", "Nuevo", "Más pedido", "Edición limitada"] as const;

export default function ProductForm({
  categories,
  productId,
  initialProduct,
}: {
  categories: Category[];
  productId?: string;
  initialProduct?: Product;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [categorySlug, setCategorySlug] = useState(initialProduct?.categorySlug ?? categories[0]?.slug ?? "");
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [includesText, setIncludesText] = useState(initialProduct?.includes.join("\n") ?? "");
  const [price, setPrice] = useState(initialProduct?.price?.toString() ?? "");
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialProduct?.compareAtPrice?.toString() ?? ""
  );
  const [emoji, setEmoji] = useState(initialProduct?.emoji ?? "🌸");
  const [image, setImage] = useState(initialProduct?.image ?? "");
  const [badge, setBadge] = useState(initialProduct?.badge ?? "");
  const [video, setVideo] = useState(initialProduct?.video ?? "");
  const [stock, setStock] = useState(initialProduct?.stock?.toString() ?? "");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo subir la imagen.");
      setImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir la imagen.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!slug || !categorySlug || !name || !price) {
      setError("Completa slug, categoría, nombre y precio.");
      return;
    }

    setSubmitting(true);
    const payload = {
      slug,
      categorySlug,
      name,
      description,
      includes: includesText.split("\n").map((l) => l.trim()).filter(Boolean),
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
      emoji,
      image: image || null,
      badge: badge || null,
      video: video.trim() || null,
      stock: stock.trim() === "" ? null : Number(stock),
    };

    const res = await fetch(
      productId ? `/api/admin/products/${productId}` : "/api/admin/products",
      {
        method: productId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar.");
      setSubmitting(false);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
          Foto del producto
        </label>
        <div className="flex items-center gap-4">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-brand-neutral">
            {image ? (
              <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl">{emoji}</div>
            )}
          </div>
          <div>
            <input type="file" accept="image/*" onChange={handleFileChange} disabled={uploading} />
            {uploading && <p className="mt-1 text-xs text-foreground/50">Subiendo...</p>}
            {image && (
              <button
                type="button"
                onClick={() => setImage("")}
                className="mt-2 block text-xs text-brand-coral-dark hover:underline"
              >
                Quitar foto (el producto quedará oculto en la web)
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Nombre *
          </label>
          <input
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Slug (URL) *
          </label>
          <input
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Categoría *
          </label>
          <select
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Emoji (respaldo sin foto)
          </label>
          <input
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Precio (S/) *
          </label>
          <input
            type="number"
            step="0.01"
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <p className="mt-1 text-[11px] text-foreground/50">0 = precio a consultar por WhatsApp</p>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Precio tachado (opcional)
          </label>
          <input
            type="number"
            step="0.01"
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Etiqueta (opcional)
          </label>
          <select
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
          >
            {BADGE_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b || "Sin etiqueta"}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
            Stock disponible (opcional)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            placeholder="Vacío = sin límite"
            className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
          <p className="mt-1 text-xs text-foreground/50">Réstale 1 en cada venta confirmada. En 0 la web dice &quot;Agotado&quot;.</p>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
          Video real (opcional)
        </label>
        <input
          type="text"
          placeholder="/videos/ramo.mp4 o https://..."
          className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
          value={video}
          onChange={(e) => setVideo(e.target.value)}
        />
        <p className="mt-1 text-[11px] text-foreground/50">
          Se muestra en la ficha del producto. Déjalo vacío si no hay video.
        </p>
        {video.trim() && (
          <video src={video.trim()} controls muted playsInline className="mt-2 max-h-56 rounded-lg bg-black" />
        )}
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
          Descripción
        </label>
        <textarea
          className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground/60">
          Qué incluye (una línea por ítem)
        </label>
        <textarea
          className="w-full rounded-md border border-brand-teal-light px-3 py-2.5 text-sm"
          rows={5}
          value={includesText}
          onChange={(e) => setIncludesText(e.target.value)}
        />
      </div>

      {error && <p className="text-sm text-brand-coral-dark">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting || uploading}
          className="rounded-md bg-brand-coral px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-coral-dark transition-colors disabled:opacity-60"
        >
          {submitting ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}
