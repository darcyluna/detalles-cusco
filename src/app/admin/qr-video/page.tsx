import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { derivedAdminKey, isAdminAuthenticated } from "@/lib/admin-auth";
import { PROPOSITO_CLAVE } from "@/lib/tarjeta-video";
import ClaveGenerador from "./ClaveGenerador";

export default function AdminQrVideoPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <QrVideo />
    </Suspense>
  );
}

async function QrVideo() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const clave = derivedAdminKey(PROPOSITO_CLAVE);
  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <Link href="/admin" className="text-sm text-foreground/50 hover:text-brand-coral">
        ← Panel interno
      </Link>
      <h1 className="mt-1 mb-1 font-display text-2xl text-brand-teal">Clave del generador de tarjetas</h1>
      <p className="mb-5 text-sm text-foreground/60">
        Pégala una sola vez en el generador de tarjetas, en «Tarjeta con video». Con ella el generador crea el QR de cada
        tarjeta con su contraseña y su pista. No la compartas: cambia sola si cambias la contraseña del panel.
      </p>
      {clave ? <ClaveGenerador clave={clave} /> : <p className="text-brand-coral">Falta configurar la contraseña del panel.</p>}
    </div>
  );
}
