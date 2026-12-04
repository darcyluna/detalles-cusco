import { Suspense } from "react";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllCategories, adminGetProduct } from "@/lib/catalog";
import ProductForm from "@/components/admin/ProductForm";

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <EditProductContent params={params} />
    </Suspense>
  );
}

async function EditProductContent({ params }: { params: Promise<{ id: string }> }) {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  const { id } = await params;
  const [categories, product] = await Promise.all([getAllCategories(), adminGetProduct(id)]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/admin/products" className="text-sm text-foreground/50 hover:text-brand-coral">
        ← Catálogo
      </Link>
      <h1 className="mt-1 mb-6 font-display text-2xl text-brand-teal">Editar: {product.name}</h1>
      <ProductForm categories={categories} productId={id} initialProduct={product} />
    </div>
  );
}
