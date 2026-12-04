"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`¿Eliminar "${name}" del catálogo? Esto no se puede deshacer.`)) return;
    setDeleting(true);
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="rounded-md border border-brand-coral-dark/30 px-3 py-1.5 text-sm font-semibold text-brand-coral-dark hover:bg-brand-coral-light transition-colors disabled:opacity-50"
    >
      {deleting ? "..." : "Eliminar"}
    </button>
  );
}
