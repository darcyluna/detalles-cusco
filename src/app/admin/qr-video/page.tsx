import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import QrVideoForm from "./QrVideoForm";

export default function AdminQrVideoPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <QrVideo />
    </Suspense>
  );
}

async function QrVideo() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <Link href="/admin" className="text-sm text-foreground/50 hover:text-brand-coral">
        ← Panel interno
      </Link>
      <h1 className="mt-1 mb-1 font-display text-2xl text-brand-teal">QR del video para la tarjeta</h1>
      <p className="mb-5 text-sm text-foreground/60">
        Sube el video a YouTube como <b>No listado</b>, copia el enlace y pégalo aquí.
      </p>
      <QrVideoForm />
    </div>
  );
}
