import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listOrders } from "@/lib/orders";
import { listSpecialDates, listCustomers } from "@/lib/customers";
import LogoutButton from "./LogoutButton";
import OrdersKanban from "@/components/admin/OrdersKanban";
import CustomersPanel from "@/components/admin/CustomersPanel";
import RemindersPanel from "@/components/admin/RemindersPanel";
import DraggableDashboard from "@/components/admin/DraggableDashboard";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <AdminContent />
    </Suspense>
  );
}

function daysUntil(monthDay: string) {
  const [month, day] = monthDay.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(today.getFullYear(), month - 1, day);
  if (target < today) target.setFullYear(target.getFullYear() + 1);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

async function AdminContent() {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  const [orders, specialDates, customers] = await Promise.all([
    listOrders(),
    listSpecialDates(),
    listCustomers(),
  ]);

  const sortedOrders = [...orders].reverse();
  const todayKey = new Date().toISOString().slice(0, 10);
  const ordersToday = orders.filter((o) => o.createdAt.slice(0, 10) === todayKey).length;
  const revenue = orders
    .filter((o) => o.status !== "cancelado")
    .reduce((sum, o) => sum + o.total, 0);
  const urgentReminders = specialDates.filter((d) => daysUntil(d.monthDay) <= 3).length;

  const stats = [
    { label: "Pedidos totales", value: orders.length, emoji: "📦", bg: "bg-brand-sky-light", fg: "text-brand-sky" },
    { label: "Pedidos hoy", value: ordersToday, emoji: "🌞", bg: "bg-brand-sun-light", fg: "text-brand-sun" },
    { label: "Ingresos", value: `S/ ${revenue.toFixed(0)}`, emoji: "💰", bg: "bg-brand-leaf-light", fg: "text-brand-leaf" },
    { label: "Clientes CRM", value: customers.length, emoji: "👥", bg: "bg-brand-violet-light", fg: "text-brand-violet" },
    { label: "Recordatorios urgentes", value: urgentReminders, emoji: "🎂", bg: "bg-brand-coral-light", fg: "text-brand-coral-dark" },
  ];

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "radial-gradient(circle at 10% 0%, var(--color-sky-light) 0%, transparent 45%), radial-gradient(circle at 90% 10%, var(--color-sun-light) 0%, transparent 40%), radial-gradient(circle at 50% 100%, var(--color-violet-light) 0%, transparent 45%), var(--color-cream)",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-coral-dark">Panel interno</p>
            <h1 className="font-display text-3xl text-brand-teal">¡Hola! Así va Detalles Cusco hoy 🌸</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/conversations"
              className="rounded-full bg-brand-violet px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110 transition-all"
            >
              💬 Conversaciones
            </Link>
            <Link
              href="/admin/products"
              className="rounded-full bg-brand-teal px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-teal-dark transition-colors"
            >
              🛠️ Editar catálogo
            </Link>
            <LogoutButton />
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label} className={`rounded-2xl ${s.bg} p-4 shadow-sm`}>
              <p className="text-2xl">{s.emoji}</p>
              <p className={`mt-1 font-display text-2xl font-bold ${s.fg}`}>{s.value}</p>
              <p className="text-xs text-foreground/60">{s.label}</p>
            </div>
          ))}
        </div>

        <p className="mb-4 text-xs text-foreground/40">
          💡 Tip: arrastra el ⠿ de cada panel para reordenarlos a tu gusto, y arrastra las tarjetas de pedidos entre
          columnas para actualizar su estado.
        </p>

        <DraggableDashboard
          panels={[
            {
              id: "pedidos",
              title: `Pedidos (${orders.length}) — arrastra entre columnas`,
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
              title: "Recordatorios de fechas especiales",
              emoji: "🎂",
              accent: "coral",
              node: <RemindersPanel specialDates={specialDates} />,
            },
          ]}
        />
      </div>
    </div>
  );
}
