import type { ReactNode } from "react";
import { STATUS_META, type DashboardMetrics } from "@/lib/admin-metrics";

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
  children,
  className = "",
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-black/5 bg-white p-4 shadow-sm ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground/50">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Kpi({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: string | number;
  sub?: ReactNode;
  tone?: "default" | "alert" | "brand";
}) {
  const valueColor =
    tone === "alert" ? "text-brand-coral-dark" : tone === "brand" ? "text-brand-teal" : "text-foreground";
  return (
    <div
      className={`rounded-2xl border bg-white p-4 shadow-sm ${
        tone === "alert" ? "border-brand-coral/30" : "border-black/5"
      }`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${valueColor}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-foreground/55">{sub}</p>}
    </div>
  );
}

export function KpiRow({ m }: { m: DashboardMetrics }) {
  const change =
    m.monthChange === null ? (
      "Sin datos del mes anterior"
    ) : (
      <span className={m.monthChange >= 0 ? "font-semibold text-emerald-700" : "font-semibold text-brand-coral-dark"}>
        {m.monthChange >= 0 ? "▲" : "▼"} {Math.abs(m.monthChange * 100).toFixed(0)}% vs. mismo tramo del mes pasado
      </span>
    );
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      <Kpi label="Ventas del mes" value={soles(m.monthRevenue)} sub={change} tone="brand" />
      <Kpi label="Ventas hoy" value={soles(m.todayRevenue)} sub={`${m.todayCount} pedido${m.todayCount === 1 ? "" : "s"}`} />
      <Kpi label="Ticket promedio" value={soles(m.avgTicket)} sub={`${m.monthCount} pedidos este mes`} />
      <Kpi
        label="Pedidos en curso"
        value={m.activeCount}
        sub={`${m.newOrders.length} nuevo${m.newOrders.length === 1 ? "" : "s"} sin empezar`}
        tone={m.newOrders.length > 0 ? "alert" : "default"}
      />
      <Kpi
        label="Pagos por verificar"
        value={m.paymentsToVerify.length}
        sub={m.paymentsToVerify.length ? `${soles(m.paymentsToVerifyAmount)} en total` : "Todo confirmado"}
        tone={m.paymentsToVerify.length > 0 ? "alert" : "default"}
      />
      <Kpi
        label="Clientes"
        value={m.customersTotal}
        sub={`+${m.newCustomersMonth} este mes · ${m.repeatCustomers} recurrentes`}
      />
    </div>
  );
}

export function SalesChart({ m }: { m: DashboardMetrics }) {
  const max = Math.max(1, ...m.last14.map((d) => d.revenue));
  const total = m.last14.reduce((s, d) => s + d.revenue, 0);
  return (
    <Card title="Ventas últimos 14 días" action={<span className="text-sm font-semibold text-brand-teal">{soles(total)}</span>}>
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

export function StatusPipeline({ m }: { m: DashboardMetrics }) {
  const total = m.statusCounts.reduce((s, x) => s + x.count, 0);
  return (
    <Card title={`Estado de pedidos (${total})`}>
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

export function TopProducts({ m }: { m: DashboardMetrics }) {
  return (
    <Card title="Más vendidos del mes">
      <RankList
        rows={m.topProducts.map((p) => ({ label: p.name, value: p.qty, extra: `· ${soles(p.revenue)}` }))}
        empty="Aún no hay ventas este mes."
      />
    </Card>
  );
}

export function ZonesAndChannels({ m }: { m: DashboardMetrics }) {
  const totalCh = m.channels.web + m.channels.whatsapp;
  const webPct = totalCh ? Math.round((m.channels.web / totalCh) * 100) : 0;
  return (
    <Card title="Zonas y canales del mes">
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
