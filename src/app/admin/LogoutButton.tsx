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
      className="rounded-md border border-brand-teal px-4 py-2 text-sm font-semibold text-brand-teal hover:bg-brand-teal hover:text-white transition-colors"
    >
      Cerrar sesión
    </button>
  );
}
