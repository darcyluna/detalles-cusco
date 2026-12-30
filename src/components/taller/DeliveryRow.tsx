import type { TallerDelivery } from "@/lib/taller-notion";
import { dayLabel, hour } from "./ui";

/** Entrega cerrada en Pedidos (Notion): solo se lee, no tiene pasos. */
export default function DeliveryRow({ delivery: d, now }: { delivery: TallerDelivery; now: number }) {
  const at = d.day ? `${d.day}T${d.time || "12:00"}:00-05:00` : "";
  return (
    <article className="grid gap-1 rounded-2xl border border-[#d9e2e0] p-3.5 text-sm" aria-label={`Entrega ${d.id}`} data-delivery={d.id}>
      <p className="font-semibold">
        {at ? dayLabel(at, now) : "Sin fecha"}
        {d.time ? `, ${d.aboutTime ? "cerca de las " : ""}${hour(at)}` : ""}
      </p>
      <p className="text-base font-semibold">{d.customerPhone || d.customerName || "Sin celular"}</p>
      <p className="line-clamp-2 break-words">{d.product}</p>
      <p className="break-words">{[d.zone, d.recipientName && `Recibió ${d.recipientName}`].filter(Boolean).join(". ")}</p>
      <p className="text-[#5b6b68]">Pedido {d.id}</p>
    </article>
  );
}
