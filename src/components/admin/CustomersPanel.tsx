"use client";

import { useMemo, useState } from "react";
import type { Customer, CustomerSource } from "@/lib/customers";

const SOURCE_LABEL: Record<CustomerSource, string> = {
  pedido: "🛍️ Pedido",
  fecha_especial: "🎂 Fecha especial",
  whatsapp_agent: "💬 WhatsApp",
  promocion: "🎁 Promoción",
  manual: "✍️ Manual",
};

type Status = "compro" | "consulto" | "otro";

const STATUS_LABEL: Record<Status, string> = {
  compro: "✅ Compró",
  consulto: "👀 Consultó",
  otro: "Otros",
};

// Ocasiones detectadas en la nota del cliente (historial de WhatsApp, pedidos, etc.).
const TAGS: { key: string; label: string; rx: RegExp }[] = [
  { key: "cumple", label: "🎂 Cumpleaños", rx: /cumplea|vuelta al sol/i },
  { key: "pareja", label: "❤️ Pareja / aniversario", rx: /novi[oa]|enamorad|pareja|esposa|esposo|aniversario|te amo|declara/i },
  { key: "gradua", label: "🎓 Graduación / titulación", rx: /gradua|colegiatura|titula|sustenta|tesis/i },
  { key: "varon", label: "🧔 Para varón", rx: /var[oó]n|hombre/i },
  { key: "policia", label: "👮 Policía", rx: /polic[ií]a|depincri/i },
  { key: "funebre", label: "🕊️ Fúnebre", rx: /f[uú]nebre|velorio|velatorio|sepelio|corona/i },
  { key: "extranjero", label: "✈️ Desde fuera de Cusco", rx: /EE\.UU|Argentina|Brasil|Piura|Chiclayo|extranjero/i },
];

function customerStatus(c: Customer): Status {
  if (c.totalOrders > 0 || /^\s*COMPR[ÓO]/i.test(c.notes ?? "") || c.source === "pedido") return "compro";
  if (/^\s*CONSULT[ÓO]/i.test(c.notes ?? "")) return "consulto";
  return "otro";
}

function customerTags(c: Customer): string[] {
  const text = c.notes ?? "";
  return TAGS.filter((t) => t.rx.test(text)).map((t) => t.key);
}

function waLink(phone: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}`;
}

export default function CustomersPanel({ initialCustomers }: { initialCustomers: Customer[] }) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", source: "promocion" as CustomerSource, notes: "" });
  const [saving, setSaving] = useState(false);

  const [statusFilter, setStatusFilter] = useState<Status | "todos">("todos");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const enriched = useMemo(
    () => customers.map((c) => ({ c, status: customerStatus(c), tags: customerTags(c) })),
    [customers]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<Status | "todos", number> = { todos: enriched.length, compro: 0, consulto: 0, otro: 0 };
    for (const e of enriched) counts[e.status]++;
    return counts;
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((e) => {
      if (statusFilter !== "todos" && e.status !== statusFilter) return false;
      if (tagFilter && !e.tags.includes(tagFilter)) return false;
      if (!q) return true;
      return (
        e.c.name.toLowerCase().includes(q) ||
        e.c.phone.includes(q) ||
        (e.c.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [enriched, search, statusFilter, tagFilter]);

  // Conteo de etiquetas dentro del filtro de estado elegido.
  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of enriched) {
      if (statusFilter !== "todos" && e.status !== statusFilter) continue;
      for (const t of e.tags) counts[t] = (counts[t] ?? 0) + 1;
    }
    return counts;
  }, [enriched, statusFilter]);

  async function copyPhones() {
    const list = filtered.map((e) => "+" + e.c.phone.replace(/[^0-9]/g, "")).join("\n");
    try {
      await navigator.clipboard.writeText(list);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copia los números:", list);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    setSaving(true);
    try {
      await fetch("/api/admin/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setCustomers((prev) => [
        {
          phone: form.phone,
          name: form.name,
          source: form.source,
          notes: form.notes || undefined,
          totalOrders: 0,
          totalSpent: 0,
          lastOrderAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        ...prev.filter((c) => c.phone !== form.phone),
      ]);
      setForm({ name: "", phone: "", source: "promocion", notes: "" });
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(phone: string) {
    if (!confirm("¿Eliminar este cliente del CRM? Esto no se puede deshacer.")) return;
    setCustomers((prev) => prev.filter((c) => c.phone !== phone));
    await fetch(`/api/admin/customers/${encodeURIComponent(phone)}`, { method: "DELETE" });
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, teléfono o nota (ej. San Sebastián, tulipanes)..."
          className="min-w-[200px] flex-1 rounded-full border border-brand-violet/30 bg-white px-4 py-2 text-sm"
        />
        <button
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full bg-brand-violet px-4 py-2 text-sm font-semibold text-white hover:brightness-110 transition"
        >
          + Cliente
        </button>
      </div>

      <div className="mb-2 flex flex-wrap gap-2 text-xs">
        {(["todos", "compro", "consulto", "otro"] as const).map((s) =>
          s === "otro" && statusCounts.otro === 0 ? null : (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3 py-1 font-semibold transition ${
                statusFilter === s
                  ? "bg-brand-teal text-white"
                  : "bg-white text-brand-teal border border-brand-teal/30 hover:bg-brand-teal/10"
              }`}
            >
              {s === "todos" ? "Todos" : STATUS_LABEL[s]} ({statusCounts[s]})
            </button>
          )
        )}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        {TAGS.filter((t) => (tagCounts[t.key] ?? 0) > 0).map((t) => (
          <button
            key={t.key}
            onClick={() => setTagFilter((cur) => (cur === t.key ? null : t.key))}
            className={`rounded-full px-3 py-1 transition ${
              tagFilter === t.key
                ? "bg-brand-violet text-white"
                : "bg-brand-violet-light text-brand-violet hover:brightness-95"
            }`}
          >
            {t.label} ({tagCounts[t.key]})
          </button>
        ))}
        <span className="ml-auto text-foreground/60">{filtered.length} en la lista</span>
        <button
          onClick={copyPhones}
          disabled={filtered.length === 0}
          className="rounded-full border border-brand-leaf/40 bg-brand-leaf-light px-3 py-1 font-semibold text-brand-leaf hover:brightness-95 disabled:opacity-50"
          title="Copia los números de la lista filtrada, uno por línea"
        >
          {copied ? "¡Copiados!" : "📋 Copiar números"}
        </button>
        <a
          href="/api/admin/export"
          download
          className="rounded-full border border-brand-violet/30 bg-white px-3 py-1 font-semibold text-brand-violet hover:brightness-95"
          title="Descarga todo el CRM (Cliente, Teléfono, Producto, Monto, Fecha) en CSV"
        >
          ⬇ Exportar CSV
        </a>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-brand-violet/20 bg-brand-violet-light p-3 sm:grid-cols-2"
        >
          <input
            placeholder="Nombre *"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="rounded-md border border-brand-violet/30 px-3 py-2 text-sm"
          />
          <input
            placeholder="Teléfono (ej. 51987654321) *"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="rounded-md border border-brand-violet/30 px-3 py-2 text-sm"
          />
          <select
            value={form.source}
            onChange={(e) => setForm((f) => ({ ...f, source: e.target.value as CustomerSource }))}
            className="rounded-md border border-brand-violet/30 px-3 py-2 text-sm"
          >
            <option value="promocion">🎁 Captado en promoción</option>
            <option value="whatsapp_agent">💬 WhatsApp</option>
            <option value="manual">✍️ Manual</option>
          </select>
          <input
            placeholder="Nota (opcional)"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="rounded-md border border-brand-violet/30 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 rounded-md bg-brand-violet px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Guardando..." : "Guardar cliente"}
          </button>
        </form>
      )}

      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
        {filtered.map(({ c, status, tags }) => (
          <div key={c.phone} className="rounded-xl bg-white p-3 text-xs shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-sm text-brand-teal">{c.name}</p>
              <div className="flex flex-wrap gap-1">
                {status !== "otro" && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      status === "compro" ? "bg-brand-leaf-light text-brand-leaf" : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {STATUS_LABEL[status]}
                  </span>
                )}
                <span className="rounded-full bg-brand-violet-light px-2 py-0.5 font-semibold text-brand-violet">
                  {SOURCE_LABEL[c.source]}
                </span>
              </div>
            </div>
            <p className="mt-1 text-foreground/60">📞 {c.phone}</p>
            <p className="mt-1 text-foreground/60">
              🛍️ {c.totalOrders} pedido{c.totalOrders === 1 ? "" : "s"} · S/ {c.totalSpent.toFixed(2)} gastado
              {c.lastOrderAt && ` · último: ${new Date(c.lastOrderAt).toLocaleDateString("es-PE")}`}
            </p>
            {tags.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {tags.map((k) => (
                  <span key={k} className="rounded-full bg-brand-violet-light/60 px-2 py-0.5 text-brand-violet">
                    {TAGS.find((t) => t.key === k)?.label}
                  </span>
                ))}
              </div>
            )}
            {c.notes && <p className="mt-1 italic text-foreground/50">📝 {c.notes}</p>}
            <div className="mt-2 flex gap-2">
              <a
                href={waLink(c.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-brand-leaf-light px-2 py-1 font-semibold text-brand-leaf hover:brightness-95"
              >
                💬 WhatsApp
              </a>
              <button
                onClick={() => handleDelete(c.phone)}
                className="rounded-full bg-brand-coral-light px-2 py-1 font-semibold text-brand-coral-dark hover:brightness-95"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="py-6 text-center text-sm text-foreground/50">No hay clientes que coincidan.</p>
        )}
      </div>
    </div>
  );
}
