import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/orders";
import { culqiEnabled, culqiTestMode, verifyPayLink } from "@/lib/culqi";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import YapeForm from "./YapeForm";

export const metadata: Metadata = {
  title: "Pagar pedido con Yape",
  robots: { index: false, follow: false },
};

export default async function PagarPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t } = await searchParams;
  if (!verifyPayLink(id, t)) notFound();
  const order = await getOrder(id);
  if (!order) notFound();

  const paid = order.paymentStatus === "confirmado";

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-2xl text-brand-teal">Pagar pedido #{order.id}</h1>
      {culqiTestMode() && (
        <p className="mt-2 rounded bg-amber-100 px-3 py-1 text-xs text-amber-900">Modo de prueba: no se cobra dinero real.</p>
      )}
      <ul className="mt-4 space-y-1 text-sm text-foreground/80">
        {order.items.map((i, n) => (
          <li key={n}>
            {i.quantity} × {i.productName}
          </li>
        ))}
        {order.deliveryFee > 0 && <li>Delivery ({order.zone})</li>}
      </ul>
      <p className="mt-3 font-display text-3xl text-brand-coral">S/ {order.total.toFixed(2)}</p>

      <div className="mt-6">
        {paid ? (
          <p className="rounded-lg bg-green-50 p-4 text-green-800">Este pedido ya está pagado. ¡Gracias! 🌷</p>
        ) : !culqiEnabled() || order.total <= 0 ? (
          <p className="text-sm text-foreground/70">
            El pago en línea no está disponible para este pedido.{" "}
            <a href={buildWhatsAppLink(`Hola, quiero pagar mi pedido #${order.id}`)} className="text-brand-coral underline">
              Escríbenos por WhatsApp
            </a>
            .
          </p>
        ) : (
          <YapeForm orderId={order.id} t={t ?? ""} total={order.total} />
        )}
      </div>
    </div>
  );
}
