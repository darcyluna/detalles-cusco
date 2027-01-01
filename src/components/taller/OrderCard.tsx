"use client";

import { useState } from "react";
import type { TallerOrder } from "@/lib/taller";
import type { TallerRole } from "@/lib/taller-auth";
import CardSection from "./CardSection";
import NextMessage from "./NextMessage";
import PhotoButton from "./PhotoButton";
import { dayKey, dayLabel, hour, input, label, link, mapsUrl, primary, send, sendJson, soft, soles, teal } from "./ui";

export function orderStage(o: TallerOrder) {
  if (o.deliveredAt) return "Entregado";
  if (o.absentAt) return "Nadie en casa";
  if (o.departedAt) return "En camino";
  if (!o.armedAt) return o.awaitingVoucher ? "Espera el voucher" : "Por armar";
  if (!o.photoId) return "Armando";
  if (!o.approvedAt) return "Falta visto bueno";
  if (!o.paid) return "Espera el pago";
  if (o.missing.length) return "Faltan datos";
  return o.isPickup ? "Listo para recoger" : "Listo para salir";
}

function Deadline({ order: o, now }: { order: TallerOrder; now: number }) {
  if (!o.agreedAt) return <p className="font-semibold text-brand-coral-dark">Falta la hora de entrega</p>;
  const minutes = Math.floor((new Date(o.agreedAt).getTime() - now) / 60000);
  const late = !o.deliveredAt && minutes < 0;
  const soon = !o.deliveredAt && minutes >= 0 && minutes <= 60;
  return (
    <p className="font-semibold">
      {dayLabel(o.agreedAt, now)}, {hour(o.agreedAt)}
      {late && <span className="ml-2 text-brand-coral-dark">Pasó la hora</span>}
      {soon && <span className="ml-2 text-[#8a5a00]">En {minutes} min</span>}
    </p>
  );
}

export default function OrderCard({
  order: o,
  role,
  now,
  onEdit,
  onChanged,
}: {
  order: TallerOrder;
  role: TallerRole;
  now: number;
  onEdit: () => void;
  onChanged: (message: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [courierUrl, setCourierUrl] = useState("");
  const [amount, setAmount] = useState(String(o.voucher?.amount ?? o.total));
  const [confirmCancel, setConfirmCancel] = useState(false);
  const url = `/api/taller/pedidos/${o.id}`;

  async function finish(res: Awaited<ReturnType<typeof send>>, message: string) {
    if (res.ok) await onChanged(message);
    else setError(String(res.data.error ?? "No se pudo guardar. Intenta otra vez."));
    setBusy(false);
    return res;
  }

  async function run(action: string, message: string, extra?: object) {
    setBusy(true);
    setError("");
    return finish(await sendJson(url, "PATCH", { action, ...extra }), message);
  }

  async function upload(file: File) {
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("file", file);
    await finish(await send(`${url}/foto`, { method: "POST", body }), "Foto guardada.");
  }

  async function getCourierLink() {
    const res = await run("enlace", "Enlace listo.");
    if (res.ok) setCourierUrl(String(res.data.url));
  }

  const stage = orderStage(o);
  const photo = o.photoId ? `/api/taller/fotos/${o.photoId}` : o.items[0]?.image;
  const started = Boolean(o.armedAt);
  const canLeave = Boolean(o.photoId && o.approvedAt && o.paid && !o.missing.length);

  return (
    <article className="grid gap-3 rounded-2xl border border-[#d9e2e0] p-3.5" aria-label={`Pedido ${o.id}`} data-order={o.id}>
      <div className="flex gap-3">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={o.photoId ? "Foto del arreglo" : "Foto de referencia"} className="h-24 w-24 flex-none rounded-xl object-cover" />
        ) : (
          <div className="flex h-24 w-24 flex-none items-center justify-center rounded-xl bg-brand-teal-light p-2 text-center text-xs text-brand-teal">
            Sin foto de referencia
          </div>
        )}
        <div className="min-w-0 flex-1 text-sm">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
              canLeave || o.departedAt ? "bg-brand-teal-light text-brand-teal" : "bg-[#fdf1d6] text-[#7a4f00]"
            }`}
          >
            {stage}
          </span>
          <p className="mt-1 text-base font-semibold">{o.customerPhone || "Sin celular"}</p>
          <p className="break-words">{o.items.map((i) => `${i.quantity > 1 ? `${i.quantity} × ` : ""}${i.name}`).join(", ")}</p>
        </div>
      </div>

      <div className="grid gap-1 text-sm">
        <Deadline order={o} now={now} />
        <p className="break-words">
          {o.isPickup ? "Recoge en tienda: " : `${o.zone}. Recibe `}
          {o.recipientName}
        </p>
        <p className="whitespace-pre-line break-words">
          Dedicatoria: {o.giftMessage ? `“${o.giftMessage}”` : <span className="font-medium text-[#7a4f00]">sin anotar</span>}
        </p>
        <CardSection order={o} onChanged={onChanged} />
        {o.note && <p className="whitespace-pre-line break-words">Nota: {o.note}</p>}
        <details>
          <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold text-brand-teal">Ver más datos</summary>
          <div className="grid gap-1 pb-2">
            <p>Pedido {o.id}, de {o.customerName}</p>
            {!o.isPickup && (
              <p className="break-words">
                {o.address}{" "}
                <a className="font-semibold text-brand-teal underline" href={mapsUrl(o)} target="_blank" rel="noopener noreferrer">
                  Ver mapa
                </a>
              </p>
            )}
            {o.recipientPhone && <p>Celular de quien recibe: {o.recipientPhone}</p>}
            {o.isSurprise && <p>Es sorpresa.</p>}
            <p>
              Total {soles(o.total)}. {o.paid ? "Pago confirmado" : "Pago sin confirmar"}
              {o.balance > 0 && `, faltan ${soles(o.balance)}`}.
            </p>
            {!o.deliveredAt && (
              <div className="flex flex-wrap gap-x-5">
                <button className={link} disabled={busy} onClick={onEdit}>Corregir datos</button>
                {started && <button className={link} disabled={busy} onClick={() => run("deshacer", "Último paso deshecho.")}>Deshacer último paso</button>}
                {role === "darcy" && !o.departedAt && o.paid && (
                  <button className={link} disabled={busy} onClick={() => run("pago_no", "Pago marcado sin confirmar.")}>El pago no entró</button>
                )}
                {role === "darcy" && !o.departedAt && (
                  <button
                    className={link}
                    disabled={busy}
                    onClick={() => (confirmCancel ? run("cancelar", "Pedido cancelado.") : setConfirmCancel(true))}
                  >
                    {confirmCancel ? "Toca otra vez para cancelar" : "Cancelar pedido"}
                  </button>
                )}
              </div>
            )}
            {o.deliveredAt && <button className={`${link} justify-self-start`} disabled={busy} onClick={() => run("deshacer", "Entrega deshecha.")}>Deshacer la entrega</button>}
          </div>
        </details>
      </div>

      {!o.deliveredAt && o.missing.length > 0 && (
        <button className={soft} disabled={busy} onClick={onEdit}>Completar {o.missing.join(", ")}</button>
      )}

      {!started && o.awaitingVoucher && (
        <button className={soft} disabled={busy} onClick={() => run("voucher", "Voucher anotado.")}>Ya mandó el voucher</button>
      )}
      {!started && !o.awaitingVoucher && <button className={primary} disabled={busy} onClick={() => run("armar", "Armado iniciado.")}>Empezar a armar</button>}
      {started && !o.photoId && (
        <PhotoButton className={primary} disabled={busy} onPhoto={upload}>{busy ? "Subiendo foto..." : "Tomar foto del arreglo"}</PhotoButton>
      )}
      {o.photoId && !o.approvedAt && (
        <div className="grid grid-cols-2 gap-2">
          <PhotoButton className={soft} disabled={busy} onPhoto={upload}>Otra foto</PhotoButton>
          <button className={primary} disabled={busy} onClick={() => run("visto_bueno", "Visto bueno dado.")}>Dar visto bueno</button>
        </div>
      )}

      {role === "darcy" && !o.paid && !o.deliveredAt && (
        <div className="grid gap-3 rounded-xl bg-brand-teal-light p-3">
          <label className={label}>
            ¿Cuánto entró a tu Yape o Plin? (total {soles(o.total)})
            <input type="number" inputMode="decimal" min="0" step="0.01" className={input} value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          {o.voucher?.payerName && <p className="text-sm">Voucher de {o.voucher.payerName}{o.voucher.securityCode && `, código ${o.voucher.securityCode}`}</p>}
          {o.voucher?.imageUrl && (
            <a className="flex min-h-[44px] items-center gap-3 text-sm font-semibold text-brand-teal underline" href={o.voucher.imageUrl} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={o.voucher.imageUrl} alt="" className="h-20 w-14 flex-none rounded-lg object-cover" />
              Ver la captura del pago
            </a>
          )}
          <button className={teal} disabled={busy} onClick={() => run("pago", "Pago confirmado.", { amount: Number(amount) })}>El pago entró</button>
        </div>
      )}
      {role === "darcy" && !o.deliveredAt && o.day < dayKey(now) && (
        <button className={soft} disabled={busy} onClick={() => run("cerrar", "Pedido cerrado como entregado.")}>Ya se entregó</button>
      )}
      {role === "taller" && !o.paid && o.approvedAt && <p className="text-sm">Espera a que darcy confirme el pago.</p>}

      {canLeave && !o.deliveredAt && o.isPickup && (
        <button className={primary} disabled={busy} onClick={() => run("entregado_tienda", "Entregado en tienda.")}>Entregado en tienda</button>
      )}
      {canLeave && !o.deliveredAt && !o.isPickup && !courierUrl && (
        <button className={o.departedAt ? soft : primary} disabled={busy} onClick={getCourierLink}>
          {o.departedAt ? "Ver enlace del motorizado" : "Mandar al motorizado"}
        </button>
      )}
      {courierUrl && !o.deliveredAt && (
        <div className="grid gap-2">
          <a
            className={primary}
            target="_blank"
            rel="noopener noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`Entrega ${o.agreedAt ? hour(o.agreedAt) : ""} en ${o.zone}. Abre este enlace para ver la dirección y marcar la salida: ${courierUrl}`)}`}
          >
            Enviar por WhatsApp
          </a>
          <a className={soft} href={courierUrl} target="_blank" rel="noopener noreferrer">Lo llevo yo</a>
        </div>
      )}

      {o.departedAt && (
        <div className="text-sm">
          <p>Salió: {hour(o.departedAt)}</p>
          {o.absentAt && <p>Nadie en casa: {hour(o.absentAt)}</p>}
          {o.deliveredAt && <p>Entregado: {hour(o.deliveredAt)}</p>}
        </div>
      )}
      {o.deliveredAt && !o.isPickup && (
        o.deliveryPhotoId ? (
          <a className={soft} href={`/api/taller/fotos/${o.deliveryPhotoId}`} target="_blank" rel="noopener noreferrer">Ver foto de la entrega</a>
        ) : (
          <p className="text-sm">Se entregó sin foto.</p>
        )
      )}
      <NextMessage order={o} onChanged={onChanged} />
      {error && <p role="alert" className="text-sm font-medium text-brand-coral-dark">{error}</p>}
    </article>
  );
}
