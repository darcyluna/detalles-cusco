import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { adminListProducts } from "@/lib/catalog";
import DeleteProductButton from "./DeleteProductButton";

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <ProductsList />
    </Suspense>
  );
}

async function ProductsList() {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  const products = await adminListProducts();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <Link href="/admin" className="text-sm text-foreground/50 hover:text-brand-coral">
            ← Panel interno
          </Link>
          <h1 className="font-display text-2xl text-brand-teal">Catálogo ({products.length})</h1>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-md bg-brand-coral px-4 py-2 text-sm font-semibold text-white hover:bg-brand-coral-dark transition-colors"
        >
          + Nuevo producto
        </Link>
      </div>

      <div className="space-y-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-4 rounded-xl border border-brand-teal-light bg-white p-3"
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-brand-neutral">
              {p.image ? (
                <Image src={p.image} alt={p.name} fill sizes="64px" className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl">{p.emoji}</div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate font-display text-brand-teal">{p.name}</p>
              <p className="text-xs text-foreground/50">
                {p.categorySlug} · S/ {p.price.toFixed(2)}
                {!p.image && " · oculto (sin foto)"}
              </p>
            </div>
            <Link
              href={`/admin/products/${p.id}`}
              className="rounded-md border border-brand-teal px-3 py-1.5 text-sm font-semibold text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
            >
              Editar
            </Link>
            <DeleteProductButton id={p.id} name={p.name} />
          </div>
        ))}
      </div>
    </div>
  );
}
