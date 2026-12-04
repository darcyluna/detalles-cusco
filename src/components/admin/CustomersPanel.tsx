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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }, [customers, search]);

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
          placeholder="Buscar por nombre o teléfono..."
          className="min-w-[200px] flex-1 rounded-full border border-brand-violet/30 bg-white px-4 py-2 text-sm"
        />
        <button
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full bg-brand-violet px-4 py-2 text-sm font-semibold text-white hover:brightness-110 transition"
        >
          + Cliente
        </button>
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
        {filtered.map((c) => (
          <div key={c.phone} className="rounded-xl bg-white p-3 text-xs shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-sm text-brand-teal">{c.name}</p>
              <span className="rounded-full bg-brand-violet-light px-2 py-0.5 font-semibold text-brand-violet">
                {SOURCE_LABEL[c.source]}
              </span>
            </div>
            <p className="mt-1 text-foreground/60">📞 {c.phone}</p>
            <p className="mt-1 text-foreground/60">
              🛍️ {c.totalOrders} pedido{c.totalOrders === 1 ? "" : "s"} · S/ {c.totalSpent.toFixed(2)} gastado
              {c.lastOrderAt && ` · último: ${new Date(c.lastOrderAt).toLocaleDateString("es-PE")}`}
            </p>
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
