import type { Metadata } from "next";
import CourierApp from "@/components/taller/CourierApp";
import TeamShell from "@/components/taller/TeamShell";
import { getOrderIdByCourierToken, getTallerOrder } from "@/lib/taller";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Entrega",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function EntregaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = await getOrderIdByCourierToken(token);
  const o = id ? await getTallerOrder(id) : undefined;

  // Al terminar, el enlace deja de mostrar los datos del cliente.
  if (!o || o.cancelled || o.deliveredAt) {
    return (
      <TeamShell title="Entrega">
        <h2 className="font-display text-2xl font-semibold text-brand-teal">
          {o?.deliveredAt ? "Entrega guardada" : "Este enlace ya no sirve"}
        </h2>
        <p className="mt-2">{o?.deliveredAt ? "Gracias. Ya puedes cerrar esta página." : "Pide uno nuevo al taller."}</p>
      </TeamShell>
    );
  }

  return (
    <CourierApp
      token={token}
      delivery={{
        id: o.id,
        what: o.items.map((i) => `${i.quantity > 1 ? `${i.quantity} × ` : ""}${i.name}`).join(", "),
        recipientName: o.recipientName,
        recipientPhone: o.recipientPhone,
        zone: o.zone,
        address: o.address,
        coords: o.coords,
        agreedAt: o.agreedAt,
        // Si es sorpresa, el nombre de quien envía no llega a este celular.
        sender: o.isSurprise ? null : o.customerName,
        balance: o.balance,
        departedAt: o.departedAt,
        absentAt: o.absentAt,
        ready: Boolean(o.photoId && o.approvedAt && o.paid && !o.missing.length),
      }}
    />
  );
}
