"use client";

import { useCallback, useEffect, useState } from "react";
import type { TallerOrder } from "@/lib/taller";
import type { TallerRole } from "@/lib/taller-auth";
import type { TallerDelivery } from "@/lib/taller-notion";
import DarcyLogin from "./DarcyLogin";
import DeliveryRow from "./DeliveryRow";
import InstallApp from "./InstallApp";
import OrderCard from "./OrderCard";
import OrderForm, { type FormProduct, type FormZone } from "./OrderForm";
import PanelBar from "@/components/PanelBar";
import TeamShell from "./TeamShell";
import { dayKey, link, primary, send, sendJson, soft } from "./ui";

type Data = { role: TallerRole; whatsappOk: boolean; orders: TallerOrder[]; deliveries: TallerDelivery[] };
type Tab = "hoy" | "despues" | "entregados";

const REFRESH_MS = 30_000;

export default function TallerApp({ products, zones }: { products: FormProduct[]; zones: FormZone[] }) {
  const [data, setData] = useState<Data | null>(null);
  const [problem, setProblem] = useState("");
  const [closed, setClosed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [tab, setTab] = useState<Tab>("hoy");
  const [form, setForm] = useState<{ order?: TallerOrder } | null>(null);
  const [toast, setToast] = useState("");
  const [accessUrl, setAccessUrl] = useState("");

  const load = useCallback(async () => {
    const res = await send("/api/taller/pedidos", { cache: "no-store" });
    setNow(Date.now());
    if (res.status === 401) setClosed(true);
    else if (res.ok) {
      setData(res.data as unknown as Data);
      setProblem("");
      setClosed(false);
    } else setProblem("No se pudo actualizar la lista. Revisa tu internet.");
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(() => document.visibilityState === "visible" && load(), REFRESH_MS);
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const changed = async (message: string) => {
    setToast(message);
    await load();
  };

  async function shareAccess() {
    const res = await sendJson("/api/taller/acceso", "POST");
    if (res.ok) setAccessUrl(String(res.data.url));
    else setProblem(String(res.data.error ?? "No se pudo crear el enlace."));
  }

  if (closed) {
    return (
      <TeamShell title="Taller">
        <p className="mb-4">Tu sesión se cerró. Yuliana: pídele a darcy un enlace nuevo para entrar.</p>
        <DarcyLogin onDone={load} />
      </TeamShell>
    );
  }

  if (form) {
    return (
      <TeamShell
        title={form.order ? `Datos de ${form.order.id}` : "Agregar pedido"}
        action={<button className={link} onClick={() => setForm(null)}>Volver</button>}
      >
        <OrderForm
          order={form.order}
          products={products}
          zones={zones}
          onDone={(message) => {
            setForm(null);
            window.scrollTo(0, 0);
            changed(message);
          }}
        />
      </TeamShell>
    );
  }

  const today = dayKey(now);
  const groups: Record<Tab, TallerOrder[]> = { hoy: [], despues: [], entregados: [] };
  // Pasó su día y nadie marcó la entrega: van aparte para no confundirlos con lo de hoy.
  const old: TallerOrder[] = [];
  for (const o of data?.orders ?? []) {
    if (o.deliveredAt) groups.entregados.unshift(o);
    else if (o.day > today) groups.despues.push(o);
    else if (o.day < today) old.push(o);
    else groups.hoy.push(o);
  }
  const deliveries = data?.deliveries ?? [];
  const count = (key: Tab) => groups[key].length + (key === "entregados" ? deliveries.length : 0);
  const card = (o: TallerOrder) => (
    <OrderCard key={o.id} order={o} role={data!.role} now={now} onEdit={() => { setForm({ order: o }); window.scrollTo(0, 0); }} onChanged={changed} />
  );
  const tabs: [Tab, string][] = [["hoy", "Para hoy"], ["despues", "Próximos días"], ["entregados", "Entregados"]];

  return (
    <TeamShell
      title="Taller"
      action={<button className={link} onClick={() => setForm({})}>Agregar pedido</button>}
    >
      <InstallApp />
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Qué pedidos ver">
        {tabs.map(([key, name]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={`min-h-[44px] flex-none rounded-full border px-4 text-sm font-medium ${
              tab === key ? "border-brand-teal bg-brand-teal text-white" : "border-[#d9e2e0] bg-white"
            }`}
          >
            {name} {data && count(key)}
          </button>
        ))}
      </div>

      {problem && <p role="alert" className="mb-4 text-sm font-medium text-brand-coral-dark">{problem}</p>}
      {data && !data.whatsappOk && (
        <p className="mb-4 rounded-xl bg-[#fdf1d6] p-3 text-sm">
          Los pedidos de WhatsApp anotados en Notion no están llegando. Agrégalos a mano mientras tanto.
        </p>
      )}

      {!data && !problem && <p>Cargando pedidos...</p>}
      {data && count(tab) === 0 && (
        <p className="py-6 text-center">
          {tab === "hoy" ? "No hay pedidos para hoy." : tab === "despues" ? "No hay pedidos para otros días." : "Aún no hay entregas."}
        </p>
      )}
      {data && (
        <div className="grid gap-3.5">
          {groups[tab].map(card)}
          {tab === "entregados" && deliveries.map((d) => <DeliveryRow key={d.id} delivery={d} now={now} />)}
        </div>
      )}
      {data && tab === "hoy" && old.length > 0 && (
        <section className="mt-8 grid gap-3.5" aria-label="De días anteriores">
          <div>
            <h2 className="text-lg font-semibold">De días anteriores, sin cerrar {old.length}</h2>
            <p className="text-sm">Ya pasó su día y nadie marcó la entrega.</p>
          </div>
          {old.map(card)}
        </section>
      )}

      {data?.role === "darcy" && (
        <details className="mt-8 border-t border-[#d9e2e0] pt-2 text-sm">
          <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold text-brand-teal">Acceso de Yuliana</summary>
          <div className="grid gap-3 pb-4">
            <p>Mándale un enlace para que entre desde su celular, sin contraseña. Vence en 24 horas; cuando entra, su celular queda conectado 60 días y le sale la opción de instalar el taller como app.</p>
            {accessUrl ? (
              <a
                className={primary}
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(`Yuliana, este es tu acceso al taller de Detalles Cusco. Ábrelo en tu celular, toca «Entrar al taller» y luego «Instalar» para tenerlo como app. No lo reenvíes: ${accessUrl}`)}`}
              >
                Enviar por WhatsApp
              </a>
            ) : (
              <button className={soft} onClick={shareAccess}>Crear enlace</button>
            )}
            <button
              className={`${link} justify-self-start`}
              onClick={async () => {
                const res = await sendJson("/api/taller/acceso", "DELETE");
                setAccessUrl("");
                setToast(res.ok ? "Accesos cerrados." : "No se pudo cerrar los accesos.");
              }}
            >
              Cerrar todos los accesos
            </button>
          </div>
        </details>
      )}

      {data && <PanelBar role={data.role} />}
      <div role="status" className="pointer-events-none fixed inset-x-4 top-20 z-50 text-center">
        {toast && <span className="inline-block rounded-xl bg-[#1c2b28] px-4 py-2.5 text-sm text-white">{toast}</span>}
      </div>
    </TeamShell>
  );
}
