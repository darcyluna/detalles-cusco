"use client";

import { useState } from "react";
import type { TallerOrder } from "@/lib/taller";
import { link, phoneDigits, primary, sendJson, soft } from "./ui";

/** La tarjeta del pedido: dar el código al cliente, ver si ya escribió e imprimirla. */
export default function CardSection({ order: o, onChanged }: { order: TallerOrder; onChanged: (message: string) => Promise<void> }) {
  const [access, setAccess] = useState<{ code: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const api = `/api/taller/pedidos/${o.id}/tarjeta`;
  const c = o.card;

  async function getCode() {
    setBusy(true);
    setError("");
    const res = await sendJson(api, "POST");
    if (res.ok) setAccess({ code: String(res.data.code), url: String(res.data.url) });
    else setError(String(res.data.error ?? "No se pudo crear el código."));
    setBusy(false);
  }

  async function reopen() {
    setBusy(true);
    const res = await sendJson(api, "PATCH", { impresa: false });
    if (res.ok) await onChanged("Tarjeta abierta para corregir.");
    else setError("No se pudo abrir la tarjeta.");
    setBusy(false);
  }

  const estado = !c ? "sin código" : c.printed ? "impresa" : c.submitted ? "el cliente ya la escribió" : "falta que el cliente escriba";
  const phone = phoneDigits(o.customerPhone);

  return (
    <details className="rounded-xl bg-[#f3f7f6] px-3">
      <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold text-brand-teal">
        Tarjeta: {estado}
        {c?.video && " · con QR de video"}
      </summary>
      <div className="grid gap-2 pb-3">
        {c?.thanks && <p className="whitespace-pre-line break-words">Dio las gracias: “{c.thanks}”</p>}
        {c?.flower && <p>Flor favorita: {c.flower}</p>}
        {!o.deliveredAt && (
          <>
            <a className={c?.submitted && !c.printed ? primary : soft} href={`/taller/tarjetas?pedido=${encodeURIComponent(o.id)}`}>
              Abrir e imprimir la tarjeta
            </a>
            {c?.printed ? (
              <button className={`${link} justify-self-start`} disabled={busy} onClick={reopen}>Dejar que el cliente la corrija</button>
            ) : access ? (
              <>
                <p>Código de compra: <b className="tracking-wider">{access.code}</b></p>
                <a
                  className={primary}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://wa.me/${phone}?text=${encodeURIComponent(`🌸 Aquí puede dejar el mensaje de su tarjeta: ${access.url}\nSu código de compra es ${access.code}.`)}`}
                >
                  Mandarlo por WhatsApp
                </a>
                <button
                  className={soft}
                  onClick={() => navigator.clipboard.writeText(access.url).then(() => setCopied(true), () => setError("No se pudo copiar."))}
                >
                  {copied ? "Enlace copiado" : "Copiar el enlace"}
                </button>
              </>
            ) : (
              <button className={soft} disabled={busy} onClick={getCode}>{c ? "Ver el código del cliente" : "Dar código al cliente"}</button>
            )}
          </>
        )}
        {error && <p role="alert" className="font-medium text-brand-coral-dark">{error}</p>}
      </div>
    </details>
  );
}
