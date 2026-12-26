"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { YAPE_HOLDER, YAPE_NUMBER } from "@/lib/business";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import PhotoButton from "./PhotoButton";
import TeamShell from "./TeamShell";
import { hour, link, mapsUrl, phoneDigits, primary, send, soft, soles } from "./ui";

export type Delivery = {
  id: string;
  what: string;
  recipientName: string;
  recipientPhone: string;
  zone: string;
  address: string;
  coords?: { lat: number; lng: number };
  agreedAt: string | null;
  sender: string | null;
  balance: number;
  departedAt: string | null;
  absentAt: string | null;
  ready: boolean;
};

export default function CourierApp({ token, delivery: d }: { token: string; delivery: Delivery }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function step(action: string, file?: File) {
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("action", action);
    if (file) body.set("file", file);
    const res = await send(`/api/entrega/${token}`, { method: "POST", body });
    if (res.ok) router.refresh();
    else setError(String(res.data.error ?? "No se pudo guardar. Intenta otra vez."));
    setBusy(false);
  }

  return (
    <TeamShell title={`Entrega ${d.id}`}>
      <div className="grid gap-5">
        <div>
          <p className="text-sm">Entregar antes de las</p>
          <p className="font-display text-3xl font-semibold text-brand-teal">{d.agreedAt ? hour(d.agreedAt) : "Por coordinar"}</p>
        </div>

        <div className="grid gap-2">
          <p className="text-lg font-semibold">{d.recipientName}</p>
          <p className="break-words">{d.address}, {d.zone}</p>
          <p className="break-words text-sm">Lleva: {d.what}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a className={soft} href={mapsUrl(d)} target="_blank" rel="noopener noreferrer">Abrir mapa</a>
          <a className={soft} href={`tel:+${phoneDigits(d.recipientPhone)}`}>Llamar</a>
        </div>

        <p className="rounded-xl bg-brand-teal-light p-3">
          {d.sender === null ? "Es sorpresa: no digas quién lo envía." : `Lo envía ${d.sender}.`}
        </p>
        {d.balance > 0 && (
          <p className="rounded-xl bg-[#fdf1d6] p-3">
            Falta pagar <strong>{soles(d.balance)}</strong> por Yape o Plin al {YAPE_NUMBER}, {YAPE_HOLDER}. No recibas efectivo.
          </p>
        )}

        {!d.ready && <p className="font-semibold">Este pedido todavía no está listo para salir. Espera al taller.</p>}
        {d.ready && !d.departedAt && (
          <button className={primary} disabled={busy} onClick={() => step("salir")}>{busy ? "Guardando..." : "Salí con el pedido"}</button>
        )}
        {d.ready && d.departedAt && (
          <div className="grid gap-2">
            <p className="text-sm">Saliste a las {hour(d.departedAt)}</p>
            {d.absentAt && <p className="text-sm">No había nadie a las {hour(d.absentAt)}</p>}
            <PhotoButton className={primary} disabled={busy} onPhoto={(file) => step("entregar", file)}>
              {busy ? "Guardando..." : "Tomar foto y entregar"}
            </PhotoButton>
            <p className="text-sm">Pide permiso antes de tomar la foto. Si no quiere salir, toma solo el arreglo.</p>
            {!d.absentAt && <button className={soft} disabled={busy} onClick={() => step("ausente")}>No hay nadie en casa</button>}
            {d.absentAt && <p className="text-sm">Avisa al taller antes de irte. Si vuelves más tarde, usa este mismo enlace.</p>}
            <button className={link} disabled={busy} onClick={() => step("entregar")}>Entregué, pero no pude tomar la foto</button>
          </div>
        )}
        {error && <p role="alert" className="font-medium text-brand-coral-dark">{error}</p>}
        <a className={`${link} flex items-center justify-center`} href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
          Escribir a Detalles Cusco
        </a>
      </div>
    </TeamShell>
  );
}
