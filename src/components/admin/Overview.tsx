import type { ReactNode } from "react";
import type { CajaVentas } from "@/lib/caja-ventas";
import { STATUS_META, type DashboardMetrics } from "@/lib/admin-metrics";
import type { GeoInsights } from "@/lib/admin-geo";
import { cuscoDateKey } from "@/lib/admin-metrics";
import type { Order } from "@/lib/orders";
import type { Customer } from "@/lib/customers";
import { DetalleCard, DetalleModal } from "@/components/admin/DetalleCard";

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { maximumFractionDigits: 0 })}`;

const WEEKDAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function shortDay(key: string) {
  const d = new Date(`${key}T12:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()}`;
}

export function formatMonthDay(monthDay: string) {
  const [m, d] = monthDay.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

function waLink(phone: string, text?: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function Card({
  title,
  action,
  detalle,
  children,
  className = "",
}: {
  title: string;
  action?: ReactNode;
  /** Detalle que se abre con "Ver detalle ›" junto al título (darcy, 29 dic: todo indicador abre su detalle). */
  detalle?: { titulo: string; contenido: ReactNode };
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 rounded-2xl border border-black/5 bg-white p-4 shadow-sm ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground/50">{title}</h2>
        <div className="flex items-center gap-3">
          {action}
          {detalle && <DetalleModal titulo={detalle.titulo}>{detalle.contenido}</DetalleModal>}
        </div>
      </div>
      {children}
    </section>
  );
}

const ESTADO_PAGO: Record<Order["paymentStatus"], string> = { pendiente: "Pago pendiente", por_verificar: "Pago por verificar", confirmado: "Pago confirmado" };

/** Lista de pedidos web para los detalles: código, productos, zona, estado y total (sin nombres ni teléfonos). */
export function PedidosLista({ orders, vacio = "No hay pedidos." }: { orders: Order[]; vacio?: string }) {
  if (!orders.length) return <p className="text-foreground/60">{vacio}</p>;
  return (
    <ul className="divide-y divide-black/5">
      {orders.map((o) => (
        <li key={o.id} className="flex items-start justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="font-medium">
              #{o.id} · {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(", ") || "Sin productos"}
            </p>
            <p className="text-xs text-foreground/55">
              {shortDay(cuscoDateKey(o.createdAt))} · {o.zone || "Sin zona"} · {STATUS_META[o.status].label} · {ESTADO_PAGO[o.paymentStatus]}
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap tabular-nums">{soles(o.total)}</span>
        </li>
      ))}
    </ul>
  );
}

function KpiDetalle({
  label,
  value,
  sub,
  tone,
  titulo,
  children,
}: {
  label: string;
  value: string | number;
  sub?: ReactNode;
  tone?: "alert" | "brand";
  titulo: string;
  children: ReactNode;
}) {
  return (
    <DetalleCard label={label} value={value} sub={sub} tone={tone} titulo={titulo}>
      {children}
    </DetalleCard>
  );
}

function ClienteLista({ list, vacio }: { list: Customer[]; vacio: string }) {
  return list.length ? (
      <ul className="divide-y divide-black/5">
        {list.map((c) => (
          <li key={c.phone} className="flex justify-between gap-3 py-1.5">
            <span>{c.name || "Sin nombre"}</span>
            <span className="shrink-0 tabular-nums text-foreground/70">
              {c.totalOrders} pedido{c.totalOrders === 1 ? "" : "s"} · {soles(c.totalSpent)}
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-foreground/60">{vacio}</p>
    );
}

/** Indicadores de la web y la operación (pedidos de la base de la web). Todos abren su detalle. */
export function KpiRow({
  m,
  caja,
  orders,
  customers,
}: {
  m: DashboardMetrics;
  caja?: CajaVentas | null;
  orders: Order[];
  customers: Customer[];
}) {
  const monthKey = m.todayKey.slice(0, 7);
  const valid = orders.filter((o) => o.status !== "cancelado");
  const monthOrders = valid.filter((o) => cuscoDateKey(o.createdAt).startsWith(monthKey));
  const todayOrders = valid.filter((o) => cuscoDateKey(o.createdAt) === m.todayKey);
  const active = orders.filter((o) => ["nuevo", "en_preparacion", "en_camino"].includes(o.status));
  const newCustomers = customers.filter((c) => cuscoDateKey(c.createdAt).startsWith(monthKey));
  const repeat = customers.filter((c) => c.totalOrders > 1).sort((a, b) => b.totalOrders - a.totalOrders);
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground/50">Web y operación · pedidos de la tienda en línea</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6 [&>*]:min-w-0">
        {!caja && (
          <>
            <KpiDetalle label="Pedidos web del mes" value={soles(m.monthRevenue)} sub="Con delivery, sin confirmar pago" tone="brand" titulo="Pedidos web de este mes">
              <PedidosLista orders={[...monthOrders].reverse()} vacio="Sin pedidos web este mes." />
            </KpiDetalle>
            <KpiDetalle label="Pedidos web hoy" value={soles(m.todayRevenue)} sub={`${m.todayCount} pedido${m.todayCount === 1 ? "" : "s"}`} titulo="Pedidos web de hoy">
              <PedidosLista orders={[...todayOrders].reverse()} vacio="Sin pedidos web hoy." />
            </KpiDetalle>
            <KpiDetalle label="Ticket promedio web" value={soles(m.avgTicket)} sub={`${m.monthCount} pedidos este mes`} titulo="Pedidos web del mes, de mayor a menor">
              <PedidosLista orders={[...monthOrders].sort((a, b) => b.total - a.total)} vacio="Sin pedidos web este mes." />
            </KpiDetalle>
          </>
        )}
        <KpiDetalle
          label="Pedidos web en curso"
          value={m.activeCount}
          sub={`${m.newOrders.length} nuevo${m.newOrders.length === 1 ? "" : "s"} sin empezar`}
          tone={m.newOrders.length > 0 ? "alert" : undefined}
          titulo="Pedidos web en curso"
        >
          <PedidosLista orders={[...active].reverse()} vacio="No hay pedidos web en curso." />
        </KpiDetalle>
        <KpiDetalle
          label="Pagos web por verificar"
          value={m.paymentsToVerify.length}
          sub={m.paymentsToVerify.length ? `${soles(m.paymentsToVerifyAmount)} en total` : "Todo confirmado"}
          tone={m.paymentsToVerify.length > 0 ? "alert" : undefined}
          titulo="Pedidos web sin pago confirmado"
        >
          <PedidosLista orders={[...m.paymentsToVerify].reverse()} vacio="Todos los pagos web están confirmados." />
        </KpiDetalle>
        <KpiDetalle
          label="Clientes"
          value={m.customersTotal}
          sub={`+${m.newCustomersMonth} este mes · ${m.repeatCustomers} recurrentes`}
          titulo="Clientes del CRM"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">Nuevos este mes ({newCustomers.length})</p>
          <ClienteLista list={newCustomers} vacio="Ningún cliente nuevo este mes." />
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-foreground/50">Recurrentes ({repeat.length})</p>
          <ClienteLista list={repeat} vacio="Todavía nadie repitió." />
        </KpiDetalle>
      </div>
    </section>
  );
}

export function SalesChart({ m, orders }: { m: DashboardMetrics; orders: Order[] }) {
  const max = Math.max(1, ...m.last14.map((d) => d.revenue));
  const total = m.last14.reduce((s, d) => s + d.revenue, 0);
  const valid = orders.filter((o) => o.status !== "cancelado");
  const dias = [...m.last14].reverse().filter((d) => d.orders > 0);
  return (
    <Card
      title="Pedidos web últimos 14 días"
      action={<span className="text-sm font-semibold text-brand-teal">{soles(total)}</span>}
      detalle={{
        titulo: "Pedidos web de los últimos 14 días",
        contenido: dias.length ? (
          dias.map((d) => (
            <div key={d.day} className="mb-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">
                {shortDay(d.day)} · {d.orders} pedido{d.orders === 1 ? "" : "s"} · {soles(d.revenue)}
              </p>
              <PedidosLista orders={valid.filter((o) => cuscoDateKey(o.createdAt) === d.day)} />
            </div>
          ))
        ) : (
          <p className="text-foreground/60">Sin pedidos web en estos 14 días.</p>
        ),
      }}
    >
      <div className="flex h-36 items-end gap-1.5">
        {m.last14.map((d) => {
          const h = Math.max(2, Math.round((d.revenue / max) * 100));
          const isToday = d.day === m.todayKey;
          return (
            <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
              <div
                className={`rounded-t ${isToday ? "bg-brand-coral" : "bg-brand-teal/80 group-hover:bg-brand-teal"}`}
                style={{ height: `${h}%` }}
                title={`${shortDay(d.day)}: ${soles(d.revenue)} · ${d.orders} pedido(s)`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex gap-1.5 text-[10px] text-foreground/45">
        {m.last14.map((d, i) => (
          <span key={d.day} className="flex-1 text-center">
            {i % 2 === 1 || d.day === m.todayKey ? shortDay(d.day).split(" ")[1] : ""}
          </span>
        ))}
      </div>
    </Card>
  );
}

export function StatusPipeline({ m, orders }: { m: DashboardMetrics; orders: Order[] }) {
  const total = m.statusCounts.reduce((s, x) => s + x.count, 0);
  return (
    <Card
      title={`Estado de pedidos web (${total})`}
      detalle={{
        titulo: "Pedidos web por estado",
        contenido: m.statusCounts.map((st) => (
          <div key={st.status} className="mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: STATUS_META[st.status].color }}>
              {STATUS_META[st.status].label} ({st.count})
            </p>
            <PedidosLista orders={orders.filter((o) => o.status === st.status).reverse()} vacio="Ninguno." />
          </div>
        )),
      }}
    >
      <div className="flex h-3 overflow-hidden rounded-full bg-brand-neutral">
        {total > 0 &&
          m.statusCounts.map((s) =>
            s.count ? (
              <div
                key={s.status}
                style={{ width: `${(s.count / total) * 100}%`, background: STATUS_META[s.status].color }}
                title={`${STATUS_META[s.status].label}: ${s.count}`}
              />
            ) : null
          )}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {m.statusCounts.map((s) => (
          <li key={s.status} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-foreground/70">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_META[s.status].color }} />
              {STATUS_META[s.status].label}
            </span>
            <span className="font-semibold tabular-nums">{s.count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function RankList({ rows, empty }: { rows: { label: string; value: number; extra?: string }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-sm text-foreground/45">{empty}</p>;
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label} className="text-sm">
          <div className="flex justify-between gap-2">
            <span className="truncate text-foreground/80">{r.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {r.value}
              {r.extra && <span className="ml-1 font-normal text-foreground/45">{r.extra}</span>}
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-brand-neutral">
            <div className="h-1.5 rounded-full bg-brand-teal/70" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TopProducts({ m, orders }: { m: DashboardMetrics; orders: Order[] }) {
  const monthKey = m.todayKey.slice(0, 7);
  const monthOrders = orders.filter((o) => o.status !== "cancelado" && cuscoDateKey(o.createdAt).startsWith(monthKey));
  const all = new Map<string, { name: string; qty: number; revenue: number; orders: Order[] }>();
  for (const o of monthOrders)
    for (const i of o.items) {
      const e = all.get(i.productSlug) ?? { name: i.productName, qty: 0, revenue: 0, orders: [] };
      e.qty += i.quantity;
      e.revenue += i.price * i.quantity;
      if (!e.orders.includes(o)) e.orders.push(o);
      all.set(i.productSlug, e);
    }
  const lista = [...all.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
  return (
    <Card
      title="Productos con más pedidos web del mes"
      detalle={{
        titulo: "Todos los productos pedidos por la web este mes",
        contenido: lista.length ? (
          lista.map((p) => (
            <div key={p.name} className="mb-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">
                {p.name} · {p.qty} unid. · {soles(p.revenue)}
              </p>
              <PedidosLista orders={p.orders} />
            </div>
          ))
        ) : (
          <p className="text-foreground/60">Aún no hay pedidos web este mes.</p>
        ),
      }}
    >
      <RankList
        rows={m.topProducts.map((p) => ({ label: p.name, value: p.qty, extra: `· ${soles(p.revenue)}` }))}
        empty="Aún no hay ventas este mes."
      />
    </Card>
  );
}

export function ZonesAndChannels({ m, orders }: { m: DashboardMetrics; orders: Order[] }) {
  const totalCh = m.channels.web + m.channels.whatsapp;
  const webPct = totalCh ? Math.round((m.channels.web / totalCh) * 100) : 0;
  const monthKey = m.todayKey.slice(0, 7);
  const monthOrders = orders.filter((o) => o.status !== "cancelado" && cuscoDateKey(o.createdAt).startsWith(monthKey));
  const zonas = [...new Set(monthOrders.map((o) => o.zone || "Sin zona"))];
  return (
    <Card
      title="Zonas y canales del mes (web)"
      detalle={{
        titulo: "Pedidos web del mes por zona",
        contenido: zonas.length ? (
          zonas
            .map((z) => ({ z, list: monthOrders.filter((o) => (o.zone || "Sin zona") === z) }))
            .sort((a, b) => b.list.length - a.list.length)
            .map(({ z, list }) => (
              <div key={z} className="mb-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">
                  {z} · {list.length} pedido{list.length === 1 ? "" : "s"}
                </p>
                <PedidosLista orders={list} />
              </div>
            ))
        ) : (
          <p className="text-foreground/60">Sin pedidos web este mes.</p>
        ),
      }}
    >
      <RankList rows={m.topZones.map((z) => ({ label: z.zone, value: z.count }))} empty="Sin pedidos este mes." />
      <div className="mt-4 border-t border-black/5 pt-3">
        <div className="flex justify-between text-xs text-foreground/60">
          <span>Web {m.channels.web}</span>
          <span>WhatsApp (bot) {m.channels.whatsapp}</span>
        </div>
        <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-brand-neutral">
          {totalCh > 0 && (
            <>
              <div className="bg-brand-teal" style={{ width: `${webPct}%` }} />
              <div className="bg-brand-coral" style={{ width: `${100 - webPct}%` }} />
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

export function DeliveriesCard({ m }: { m: DashboardMetrics }) {
  return (
    <Card
      title="Entregas de hoy y mañana"
      action={<span className="rounded-full bg-brand-teal-light px-2 py-0.5 text-xs font-semibold text-brand-teal">{m.deliveries.length}</span>}
      className="lg:row-span-2"
    >
      {m.deliveries.length === 0 && <p className="text-sm text-foreground/45">No hay entregas pendientes para hoy ni mañana.</p>}
      <ul className="divide-y divide-black/5">
        {m.deliveries.map(({ order: o, overdue, isToday }) => (
          <li key={o.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">
                #{o.id} · {o.recipientName || o.customerName}
              </p>
              <p className="truncate text-xs text-foreground/55">
                {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(", ")}
              </p>
              <p className="truncate text-xs text-foreground/55">📍 {o.zone}{o.address ? ` · ${o.address}` : ""}</p>
            </div>
            <div className="shrink-0 text-right">
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  overdue
                    ? "bg-brand-coral-light text-brand-coral-dark"
                    : isToday
                      ? "bg-brand-sun-light text-amber-700"
                      : "bg-brand-neutral text-foreground/60"
                }`}
              >
                {overdue ? "Atrasado" : isToday ? "Hoy" : "Mañana"}
              </span>
              <p className="mt-1 text-xs text-foreground/55">{o.deliveryTiming === "now" ? "Lo antes posible" : o.deliverySlot}</p>
              <p className="text-[11px] font-medium" style={{ color: STATUS_META[o.status].color }}>
                {STATUS_META[o.status].label}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function AttentionCard({ m }: { m: DashboardMetrics }) {
  const items: { key: string; label: ReactNode; href?: string; tone: "coral" | "sun" | "sky" }[] = [
    ...m.paymentsToVerify.slice(0, 4).map((o) => ({
      key: `p-${o.id}`,
      tone: "coral" as const,
      label: (
        <>
          Verificar pago <b>#{o.id}</b> de {o.customerName} · {soles(o.total)}
          {o.paymentProof?.operationNumber ? ` · op. ${o.paymentProof.operationNumber}` : ""}
        </>
      ),
    })),
    ...m.newOrders.slice(0, 4).map((o) => ({
      key: `n-${o.id}`,
      tone: "sky" as const,
      label: (
        <>
          Pedido nuevo <b>#{o.id}</b> de {o.customerName} sin pasar a preparación
        </>
      ),
      href: waLink(o.customerPhone, `Hola ${o.customerName}, te escribimos de Detalles Cusco sobre tu pedido #${o.id} 🌸`),
    })),
    ...m.reminders.slice(0, 4).map((d) => ({
      key: `r-${d.id}`,
      tone: "sun" as const,
      label: (
        <>
          {d.days === 0 ? "Hoy" : d.days === 1 ? "Mañana" : `En ${d.days} días`}: {d.relationship} de <b>{d.personName}</b>{" "}
          ({formatMonthDay(d.monthDay)}) · cliente {d.customerName}
        </>
      ),
      href: waLink(
        d.customerPhone,
        `Hola ${d.customerName} 🌸 Te escribimos de Detalles Cusco para recordarte que ${
          d.days === 0 ? "¡hoy es" : "se acerca"
        } el ${d.relationship === "cumpleaños" ? "cumpleaños" : "día especial"} de ${d.personName}. ¿Quieres que te ayudemos a sorprender con flores o un detalle? 🎁`
      ),
    })),
  ];
  const dot = { coral: "bg-brand-coral", sun: "bg-brand-sun", sky: "bg-brand-sky" };
  return (
    <Card
      title="Requiere tu atención"
      action={
        items.length > 0 && (
          <span className="rounded-full bg-brand-coral-light px-2 py-0.5 text-xs font-semibold text-brand-coral-dark">{items.length}</span>
        )
      }
      className="lg:row-span-2"
    >
      {items.length === 0 && <p className="text-sm text-foreground/45">Todo al día. 🎉</p>}
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.key} className="flex items-start gap-2 text-sm">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot[it.tone]}`} />
            <span className="flex-1 text-foreground/80">{it.label}</span>
            {it.href && (
              <a
                href={it.href}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full border border-brand-teal/20 px-2 py-0.5 text-xs font-semibold text-brand-teal hover:bg-brand-teal-light"
              >
                WhatsApp
              </a>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------- Mapa y estrategia por zonas ---------- */


const pct = (n: number) => `${Math.round(n * 100)}%`;

export function ZonesTable({ g }: { g: GeoInsights }) {
  return (
    <Card title="Ventas por zona (histórico)">
      {g.zones.length === 0 ? (
        <p className="text-sm text-foreground/45">Aún no hay pedidos.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground/45">
                <th className="pb-2 font-semibold">Zona</th>
                <th className="pb-2 text-right font-semibold">Pedidos</th>
                <th className="pb-2 text-right font-semibold">Ventas</th>
                <th className="pb-2 text-right font-semibold">% ventas</th>
                <th className="pb-2 text-right font-semibold">Ticket</th>
                <th className="pb-2 text-right font-semibold">Clientes</th>
                <th className="pb-2 text-right font-semibold" title="Pedidos de los últimos 30 días vs. los 30 anteriores">
                  30 días
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {g.zones.map((z) => {
                const diff = z.last30 - z.prev30;
                return (
                  <tr key={z.zone}>
                    <td className="py-1.5 pr-2 font-medium text-foreground/85">{z.zone}</td>
                    <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{z.orders}</td>
                    <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{soles(z.revenue)}</td>
                    <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="hidden h-1.5 w-12 rounded-full bg-brand-neutral sm:inline-block">
                          <span className="block h-1.5 rounded-full bg-brand-teal" style={{ width: pct(z.share) }} />
                        </span>
                        {pct(z.share)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{soles(z.avgTicket)}</td>
                    <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{z.customers}</td>
                    <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">
                      {z.last30}{" "}
                      <span
                        className={`text-xs ${
                          diff > 0 ? "text-emerald-700" : diff < 0 ? "text-brand-coral-dark" : "text-foreground/40"
                        }`}
                      >
                        {diff > 0 ? `▲${diff}` : diff < 0 ? `▼${-diff}` : "="}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export function WhenTheyBuy({ g }: { g: GeoInsights }) {
  const maxW = Math.max(1, ...g.weekday.map((d) => d.orders));
  const maxH = Math.max(1, ...g.hours.map((d) => d.orders));
  return (
    <Card title="Cuándo compran">
      <div className="flex h-24 items-end gap-2">
        {g.weekday.map((d) => (
          <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[10px] tabular-nums text-foreground/50">{d.orders}</span>
            <div className="w-full rounded-t bg-brand-teal/80" style={{ height: `${Math.max(3, (d.orders / maxW) * 100)}%` }} />
            <span className="text-[10px] text-foreground/55">{d.label}</span>
          </div>
        ))}
      </div>
      <ul className="mt-4 space-y-1.5 text-sm">
        {g.hours.map((h) => (
          <li key={h.label} className="flex items-center gap-2">
            <span className="w-28 shrink-0 text-xs text-foreground/65">{h.label}</span>
            <span className="h-1.5 flex-1 rounded-full bg-brand-neutral">
              <span className="block h-1.5 rounded-full bg-brand-coral" style={{ width: `${(h.orders / maxH) * 100}%` }} />
            </span>
            <span className="w-6 text-right text-xs tabular-nums">{h.orders}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-black/5 pt-3 text-center">
        <div>
          <p className="text-lg font-bold text-brand-teal">{pct(g.repeatRate)}</p>
          <p className="text-[11px] text-foreground/55">clientes que repiten</p>
        </div>
        <div>
          <p className="text-lg font-bold text-brand-teal">{pct(g.scheduledShare)}</p>
          <p className="text-[11px] text-foreground/55">pedidos agendados</p>
        </div>
        <div>
          <p className="text-lg font-bold text-brand-teal">{pct(g.surpriseShare)}</p>
          <p className="text-[11px] text-foreground/55">son sorpresa</p>
        </div>
      </div>
    </Card>
  );
}

/** Lecturas automáticas para decidir dónde y cuándo invertir en publicidad o promociones. */
export function StrategyInsights({ g }: { g: GeoInsights }) {
  const tips: string[] = [];
  const [top, second] = g.zones;
  if (top) {
    tips.push(
      `${top.zone} es tu zona fuerte: ${pct(top.share)} de las ventas${second ? `, seguida de ${second.zone} (${pct(second.share)})` : ""}. Conviene reforzar ahí la publicidad local y la entrega rápida.`
    );
  }
  const growing = [...g.zones].filter((z) => z.last30 > z.prev30).sort((a, b) => b.last30 - b.prev30 - (a.last30 - a.prev30))[0];
  if (growing) tips.push(`${growing.zone} está creciendo (${growing.prev30} → ${growing.last30} pedidos en 30 días).`);
  const falling = [...g.zones].filter((z) => z.last30 < z.prev30).sort((a, b) => a.last30 - a.prev30 - (b.last30 - b.prev30))[0];
  if (falling) tips.push(`${falling.zone} bajó (${falling.prev30} → ${falling.last30}). Revisa si la competencia está entrando ahí o lanza una promo de envío.`);
  const avgAll = g.zones.length ? g.zones.reduce((s, z) => s + z.revenue, 0) / Math.max(1, g.zones.reduce((s, z) => s + z.orders, 0)) : 0;
  const premium = g.zones.filter((z) => z.orders >= 2 && z.avgTicket > avgAll * 1.15).sort((a, b) => b.avgTicket - a.avgTicket)[0];
  if (premium) tips.push(`En ${premium.zone} el ticket promedio es más alto (${soles(premium.avgTicket)}): buena zona para ofrecer productos premium.`);
  const bestDay = [...g.weekday].sort((a, b) => b.orders - a.orders)[0];
  const bestHour = [...g.hours].sort((a, b) => b.orders - a.orders)[0];
  if (bestDay?.orders) tips.push(`El día con más pedidos es ${bestDay.label} y la franja más fuerte es ${bestHour.label.toLowerCase()}: programa ahí tus anuncios y publicaciones.`);
  if (g.buyers >= 5) tips.push(`${pct(g.repeatRate)} de tus clientes ya repitió. Usa los recordatorios de fechas especiales para subir la recompra.`);
  if (g.points.length && g.exactCount / g.points.length < 0.5)
    tips.push("Menos de la mitad de los pedidos tienen ubicación exacta. Pide la ubicación de WhatsApp para que el mapa sea más preciso.");

  return (
    <Card title="Lectura para tu estrategia">
      {tips.length === 0 ? (
        <p className="text-sm text-foreground/45">Cuando haya más pedidos aparecerán aquí recomendaciones por zona y horario.</p>
      ) : (
        <ul className="space-y-2 text-sm text-foreground/80">
          {tips.map((t) => (
            <li key={t} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-coral" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
