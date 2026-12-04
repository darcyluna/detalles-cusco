import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllCategories } from "@/lib/catalog";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <NewProductContent />
    </Suspense>
  );
}

async function NewProductContent() {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  const categories = await getAllCategories();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/admin/products" className="text-sm text-foreground/50 hover:text-brand-coral">
        ← Catálogo
      </Link>
      <h1 className="mt-1 mb-6 font-display text-2xl text-brand-teal">Nuevo producto</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
