import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listOrders } from "@/lib/orders";
import { getCajaVentas } from "@/lib/caja-ventas";
import { getDecisiones } from "@/lib/pedidos-notion";
import { DecisionesRow } from "@/components/admin/DecisionesRow";
import { listSpecialDates, listCustomers } from "@/lib/customers";
import LogoutButton from "./LogoutButton";
import OrdersKanban from "@/components/admin/OrdersKanban";
import CustomersPanel from "@/components/admin/CustomersPanel";
import RemindersPanel from "@/components/admin/RemindersPanel";
import DraggableDashboard from "@/components/admin/DraggableDashboard";
import { computeDashboardMetrics, cuscoDateKey, daysUntilMonthDay } from "@/lib/admin-metrics";
import { DIAS_AVISO, prepararAvisos } from "@/lib/aviso-cumple";
import { getAllPublishedProducts } from "@/lib/catalog";
import { listarIdeas } from "@/lib/ideas";
import { ultimasGracias } from "@/lib/tarjeta-pedido";
import IdeasDeHoy from "@/components/admin/IdeasDeHoy";
import { FechaPanel } from "@/components/admin/FechaPanel";
import {
  KpiRow,
  SalesChart,
  StatusPipeline,
  TopProducts,
  ZonesAndChannels,
  DeliveriesCard,
  AttentionCard,
  Card,
  ZonesTable,
  WhenTheyBuy,
  StrategyInsights,
} from "@/components/admin/Overview";
import { computeGeoInsights } from "@/lib/admin-geo";
import DeliveryMap from "@/components/admin/DeliveryMap";

export default function AdminPage({ searchParams }: { searchParams: Promise<{ fecha?: string }> }) {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminContent({ searchParams }: { searchParams: Promise<{ fecha?: string }> }) {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  // darcy (29 dic): una fecha para todo el panel. Sin fecha = hoy (hora de Lima).
  const hoyKey = cuscoDateKey(new Date());
  const pedida = (await searchParams).fecha ?? "";
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(pedida) && pedida < hoyKey ? pedida : hoyKey;
  const esHoy = fecha === hoyKey;
  // Mediodía de Lima de ese día (o ahora mismo si es hoy).
  const now = esHoy ? new Date() : new Date(`${fecha}T17:00:00Z`);

  const [orders, specialDates, customers, caja, decisiones, productos, gracias, ideas] = await Promise.all([
    listOrders(),
    listSpecialDates(),
    listCustomers(),
    getCajaVentas(now),
    getDecisiones(now),
    getAllPublishedProducts(),
    ultimasGracias(),
    listarIdeas(),
  ]);
  // Los avisos siempre cuentan desde hoy, aunque el panel muestre otra fecha.
  const avisos = prepararAvisos(
    specialDates
      .map((d) => ({ ...d, days: daysUntilMonthDay(d.monthDay, hoyKey) }))
      .filter((d) => d.days <= 30)
      .sort((a, b) => a.days - b.days),
    productos
  );

  const sortedOrders = [...orders].reverse();
  const m = computeDashboardMetrics(orders, customers, specialDates, now);
  const g = computeGeoInsights(orders);
  const todayLabel = now.toLocaleDateString("es-PE", {
    timeZone: "America/Lima",
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const navLink =
    "rounded-lg px-3 py-1.5 text-sm font-medium text-foreground/70 hover:bg-brand-teal-light hover:text-brand-teal transition-colors";

  return (
    <div>
      <div className="border-b border-black/5 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-coral-dark">Panel interno · CRM</p>
            <h1 className="text-lg font-semibold text-brand-teal">
              Detalles Cusco <span className="font-normal text-foreground/45">· {todayLabel}</span>
            </h1>
          </div>
          <nav className="flex flex-wrap items-center gap-1">
            <a href="#mapa" className={navLink}>Mapa</a>
            <a href="#pedidos" className={navLink}>Pedidos</a>
            <Link href="/admin/conversations" className={navLink}>Conversaciones</Link>
            <Link href="/admin/products" className={navLink}>Catálogo</Link>
            <Link href="/admin/reclamos" className={navLink}>Reclamos</Link>
            <LogoutButton />
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] min-w-0 space-y-4 overflow-x-hidden px-4 py-5">
        <FechaPanel fecha={fecha} hoy={hoyKey} />
        {esHoy && <IdeasDeHoy ideas={ideas} hoy={hoyKey} avisos={avisos.filter((d) => d.days <= DIAS_AVISO).length} />}
        <DecisionesRow d={decisiones} caja={caja} esHoy={esHoy} />
        <KpiRow m={m} caja={caja} orders={orders} customers={customers} />

        <div className="grid gap-4 lg:grid-cols-3 [&>*]:min-w-0">
          <DeliveriesCard m={m} />
          <AttentionCard m={m} />
          <SalesChart m={m} orders={orders} />
          <StatusPipeline m={m} orders={orders} />
        </div>

        <div className="grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
          <TopProducts m={m} orders={orders} />
          <ZonesAndChannels m={m} orders={orders} />
        </div>

        <div id="mapa" className="grid scroll-mt-4 gap-4 lg:grid-cols-3 [&>*]:min-w-0">
          <Card title="Mapa de entregas" className="lg:col-span-2">
            <DeliveryMap points={g.points} zones={g.zones} todayKey={m.todayKey} />
          </Card>
          <StrategyInsights g={g} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3 [&>*]:min-w-0">
          <div className="lg:col-span-2">
            <ZonesTable g={g} />
          </div>
          <WhenTheyBuy g={g} />
        </div>

        <p className="pt-2 text-xs text-foreground/45">
          Detalle: arrastra el ⠿ de cada bloque para reordenarlo y las tarjetas de pedidos entre columnas para cambiar su
          estado.
        </p>

        <DraggableDashboard
          panels={[
            {
              id: "pedidos",
              title: `Pedidos (${orders.length})`,
              emoji: "📦",
              accent: "sky",
              node: <OrdersKanban initialOrders={sortedOrders} />,
            },
            {
              id: "clientes",
              title: `CRM de clientes (${customers.length})`,
              emoji: "👥",
              accent: "violet",
              node: <CustomersPanel initialCustomers={customers} />,
            },
            {
              id: "recordatorios",
              title: "Cumpleaños y gracias",
              emoji: "🎂",
              accent: "coral",
              node: <RemindersPanel avisos={avisos} gracias={gracias} />,
            },
          ]}
        />
      </div>
    </div>
  );
}
