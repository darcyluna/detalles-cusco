import type { Decisiones, PedidoResumen } from "@/lib/pedidos-notion";
import { DetalleCard } from "@/components/admin/DetalleCard";
import { CajaKpi } from "@/components/admin/CajaKpi";
import { masVendidos } from "@/lib/caja-productos";
import { VentasPorDia } from "@/components/admin/VentasPorDia";
import type { CajaVentas } from "@/lib/caja-ventas";

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dia = (key: string) =>
  key ? new Date(`${key}T12:00:00Z`).toLocaleDateString("es-PE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : "Sin fecha";

function Lista({ items, vacio, conEntrega }: { items: PedidoResumen[]; vacio: string; conEntrega?: boolean }) {
  if (!items.length) return <p className="text-foreground/60">{vacio}</p>;
  return (
    <ul className="divide-y divide-black/5">
      {items.map((p) => (
        <li key={p.codigo} className="flex items-start justify-between gap-3 py-2">
          <div>
            <p className="font-medium">
              {p.codigo} · {p.producto}
            </p>
            <p className="text-xs capitalize text-foreground/55">
              {conEntrega ? [dia(p.fecha), p.hora, p.distrito].filter(Boolean).join(" · ") : [dia(p.fecha), p.canal].join(" · ")}
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap tabular-nums">{soles(p.monto)}</span>
        </li>
      ))}
    </ul>
  );
}

const entero = (n: number) => `S/ ${n.toLocaleString("es-PE", { maximumFractionDigits: 0 })}`;

/**
 * Lo primero del panel (darcy, 29 dic): los indicadores para decidir, todos con detalle al tocarlos.
 * Ventas = Caja (pagado, sin delivery). Meta, pagos, entregas y canal = Pedidos (lo que anota Sofía).
 */
export function DecisionesRow({ d, caja, esHoy = true }: { d: Decisiones | null; caja: CajaVentas | null; esHoy?: boolean }) {
  const diaTxt = caja && !esHoy ? new Date(`${caja.todayKey}T12:00:00Z`).toLocaleDateString("es-PE", { day: "numeric", month: "short", timeZone: "UTC" }) : "";
  if (!d && !caja) return null;
  const change =
    caja?.monthChange == null
      ? null
      : `${caja.monthChange >= 0 ? "▲" : "▼"} ${Math.abs(caja.monthChange * 100).toFixed(0)}% vs. mismo tramo del mes pasado`;
  const top = caja ? masVendidos(caja.rows) : [];
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-brand-coral-dark">{esHoy ? "Para decidir hoy" : `Así estaba el ${diaTxt}`} · toca cada tarjeta para ver su detalle</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 [&>*]:min-w-0">
        {caja && (
          <>
            <CajaKpi label={esHoy ? "Ventas hoy" : `Ventas del ${diaTxt}`} value={entero(caja.today)} sub={`${caja.todayCount} venta${caja.todayCount === 1 ? "" : "s"} · pagado, sin delivery`} titulo={esHoy ? "Ventas de hoy" : `Ventas del ${diaTxt}`} rows={caja.rows.filter((r) => r.day === caja.todayKey)} detalle="hoy" tone="brand" />
            <CajaKpi label={esHoy ? "Ventas del mes" : `Mes hasta el ${diaTxt}`} value={entero(caja.month)} sub={change ?? "Pagado, sin delivery (Caja)"} titulo="Productos vendidos este mes" rows={caja.rows} detalle="productos" tone="brand" />
            <VentasPorDia rows={caja.rows} />
            <CajaKpi label="Ticket promedio" value={entero(caja.avgTicket)} sub={`${caja.sales} ventas este mes`} titulo="Ventas del mes, de mayor a menor" rows={caja.rows} detalle="ventas" />
            <CajaKpi
              label="Producto que más se vende"
              value={top.length === 0 ? "Sin ventas" : top.length === 1 ? top[0].product : `Empate de ${top.length}`}
              sub={
                top.length === 0
                  ? undefined
                  : `${top[0].count} venta${top[0].count === 1 ? "" : "s"}${top.length > 1 ? " cada uno" : ""} este mes${top.length > 1 ? ` · ${top.slice(0, 2).map((t) => t.product).join(", ")}…` : ""}`
              }
              titulo="Productos de más a menos vendidos este mes"
              rows={caja.rows}
              detalle="productos"
            />
          </>
        )}
        {d && <DecisionesCards d={d} esHoy={esHoy} />}
      </div>
    </section>
  );
}

function DecisionesCards({ d, esHoy }: { d: Decisiones; esHoy: boolean }) {
  const actual = esHoy ? "" : " (hoy)";
  const avance = Math.min(100, Math.round((d.pagadas / d.meta) * 100));
  const porVerificarTotal = d.porVerificar.reduce((s, p) => s + p.monto, 0);
  const canalTop = d.canalesMes[0];
  return (
    <>
      <DetalleCard label="Meta de 100 ventas" value={`${d.pagadas} / ${d.meta}`} sub={`${avance} % · ventas pagadas del 944`} titulo="Avance hacia las 100 ventas" tone="brand">
        <div className="h-3 w-full overflow-hidden rounded-full bg-black/5">
          <div className="h-full rounded-full bg-brand-teal" style={{ width: `${avance}%` }} />
        </div>
        <p className="mt-3 text-foreground/70">
          Van {d.pagadas} ventas pagadas por el WhatsApp 944. Faltan {Math.max(0, d.meta - d.pagadas)} para encender el piso 2.
        </p>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-foreground/50">Ventas que suman</p>
        <Lista items={d.ventas} vacio="Todavía no hay ventas pagadas." />
      </DetalleCard>
      <DetalleCard
        label={`Pagos por confirmar${actual}`}
        value={d.porVerificar.length}
        sub={d.porVerificar.length ? `${soles(porVerificarTotal)} por revisar en Yape` : "Todo confirmado"}
        titulo="Pagos por confirmar en Yape o Plin"
        tone={d.porVerificar.length ? "alert" : undefined}
      >
        <Lista items={d.porVerificar} vacio="No hay pagos por confirmar." />
      </DetalleCard>
      <DetalleCard
        label={`Entregas pendientes${actual}`}
        value={d.pendientes.length}
        sub={d.pendientes[0] ? `Próxima: ${dia(d.pendientes[0].fecha)}` : "Nada pendiente"}
        titulo="Entregas por hacer"
        tone={d.pendientes.length ? "alert" : undefined}
      >
        <Lista items={d.pendientes} vacio="No hay entregas pendientes." conEntrega />
      </DetalleCard>
      <DetalleCard
        label="Canal que más vende"
        value={canalTop ? canalTop.canal : "Sin datos"}
        sub={canalTop ? `${canalTop.ventas} ventas · ${soles(canalTop.monto)} este mes` : "Aún sin ventas pagadas este mes"}
        titulo="Ventas pagadas del mes por canal"
      >
        {d.canalesMes.length ? (
          <table className="w-full">
            <tbody>
              {d.canalesMes.map((c) => (
                <tr key={c.canal} className="border-t border-black/5 first:border-0">
                  <td className="py-1.5">{c.canal}</td>
                  <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{c.ventas}</td>
                  <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums">{soles(c.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-foreground/60">Aún no hay ventas pagadas este mes.</p>
        )}
        <p className="mt-3 text-xs text-foreground/50">Según la columna «Canal de origen» de Pedidos, que anota Sofía.</p>
        {d.canalesMes.map((c) => (
          <div key={c.canal} className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/50">{c.canal}</p>
            <Lista items={d.ventas.filter((v) => v.canal === c.canal && v.fecha.startsWith(d.mes))} vacio="Sin ventas." />
          </div>
        ))}
      </DetalleCard>
    </>
  );
}
