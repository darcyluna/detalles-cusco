"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.push("/admin/login");
        router.refresh();
      }}
      className="rounded-lg border border-brand-teal px-3 py-1.5 text-sm font-semibold text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
    >
      Cerrar sesión
    </button>
  );
}
