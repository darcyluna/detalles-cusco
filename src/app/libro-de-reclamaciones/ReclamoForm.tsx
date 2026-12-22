"use client";

import { useState } from "react";
import Link from "next/link";

type Done = { codigo: string; createdAt: string; data: Record<string, string | boolean> };

const input =
  "mt-1 w-full rounded-md border border-brand-teal-light bg-white px-3 py-2 text-sm focus:border-brand-teal focus:outline-none";
const label = "block text-sm font-medium text-foreground/80";

export default function ReclamoForm({ provider }: { provider: string }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [menor, setMenor] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string | boolean> = {};
    fd.forEach((v, k) => (data[k] = String(v)));
    data.menorDeEdad = fd.get("menorDeEdad") === "on";
    data.aceptaDatos = fd.get("aceptaDatos") === "on";
    setSending(true);
    try {
      const res = await fetch("/api/reclamos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "No se pudo enviar.");
      setDone({ codigo: json.codigo, createdAt: json.createdAt, data });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar. Inténtalo otra vez.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    const d = done.data;
    const fecha = new Date(done.createdAt).toLocaleString("es-PE", { timeZone: "America/Lima" });
    return (
      <div className="rounded-xl border border-brand-teal-light bg-white p-6 print:border-0">
        <p className="font-display text-xl text-brand-teal">Hoja de reclamación N.° {done.codigo}</p>
        <p className="mt-1 text-sm text-foreground/70">
          Registrada el {fecha}. Te responderemos en un plazo máximo de 15 días hábiles. Guarda o imprime esta
          constancia.
        </p>
        <dl className="mt-5 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[12rem_1fr]">
          <dt className="text-foreground/60">Proveedor</dt>
          <dd>{provider}</dd>
          <dt className="text-foreground/60">Consumidor</dt>
          <dd>
            {String(d.nombre)} · {String(d.docTipo)} {String(d.docNumero)}
          </dd>
          <dt className="text-foreground/60">Tipo</dt>
          <dd className="capitalize">{String(d.tipo)}</dd>
          <dt className="text-foreground/60">Bien contratado</dt>
          <dd>
            {String(d.bienTipo)}: {String(d.descripcionBien)}
            {d.montoReclamado ? ` · Monto reclamado S/ ${String(d.montoReclamado)}` : ""}
          </dd>
          <dt className="text-foreground/60">Detalle</dt>
          <dd className="whitespace-pre-line">{String(d.detalle)}</dd>
          <dt className="text-foreground/60">Pedido</dt>
          <dd className="whitespace-pre-line">{String(d.pedidoConsumidor)}</dd>
        </dl>
        <button
          type="button"
          onClick={() => window.print()}
          className="mt-6 rounded-md bg-brand-teal px-5 py-2 text-sm font-semibold text-white print:hidden"
        >
          Imprimir o guardar en PDF
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="font-display text-lg text-brand-teal">1. Tus datos</legend>
        <div>
          <label className={label} htmlFor="nombre">Nombre completo *</label>
          <input id="nombre" name="nombre" required className={input} />
        </div>
        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <div>
            <label className={label} htmlFor="docTipo">Documento *</label>
            <select id="docTipo" name="docTipo" className={input}>
              <option>DNI</option>
              <option>CE</option>
              <option>Pasaporte</option>
              <option>RUC</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="docNumero">Número *</label>
            <input id="docNumero" name="docNumero" required className={input} />
          </div>
        </div>
        <div>
          <label className={label} htmlFor="domicilio">Domicilio *</label>
          <input id="domicilio" name="domicilio" required className={input} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="telefono">Teléfono</label>
            <input id="telefono" name="telefono" type="tel" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="email">Correo electrónico</label>
            <input id="email" name="email" type="email" className={input} />
          </div>
        </div>
        <p className="text-xs text-foreground/60">Deja al menos un teléfono o un correo para responderte.</p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="menorDeEdad" checked={menor} onChange={(e) => setMenor(e.target.checked)} />
          Soy menor de edad
        </label>
        {menor && (
          <div>
            <label className={label} htmlFor="apoderado">Nombre del padre, madre o apoderado *</label>
            <input id="apoderado" name="apoderado" required className={input} />
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-lg text-brand-teal">2. Producto o servicio</legend>
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" name="bienTipo" value="producto" defaultChecked /> Producto
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="bienTipo" value="servicio" /> Servicio (delivery, atención)
          </label>
        </div>
        <div>
          <label className={label} htmlFor="descripcionBien">¿Qué compraste o contrataste? *</label>
          <input id="descripcionBien" name="descripcionBien" required className={input} placeholder="Ej.: ramo de 12 rosas, entrega del 20 dic" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="montoReclamado">Monto reclamado (S/)</label>
            <input id="montoReclamado" name="montoReclamado" inputMode="decimal" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="pedidoRef">N.° de pedido (si lo tienes)</label>
            <input id="pedidoRef" name="pedidoRef" className={input} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-lg text-brand-teal">3. Detalle</legend>
        <div className="space-y-2 text-sm">
          <label className="flex items-start gap-2">
            <input type="radio" name="tipo" value="reclamo" defaultChecked className="mt-1" />
            <span>
              <strong>Reclamo:</strong> disconformidad con el producto o servicio.
            </span>
          </label>
          <label className="flex items-start gap-2">
            <input type="radio" name="tipo" value="queja" className="mt-1" />
            <span>
              <strong>Queja:</strong> malestar con la atención, no relacionado con el producto o servicio.
            </span>
          </label>
        </div>
        <div>
          <label className={label} htmlFor="detalle">Cuéntanos qué pasó *</label>
          <textarea id="detalle" name="detalle" required rows={5} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="pedidoConsumidor">¿Qué solución pides? *</label>
          <textarea id="pedidoConsumidor" name="pedidoConsumidor" required rows={3} className={input} />
        </div>
      </fieldset>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="aceptaDatos" required className="mt-1" />
        <span>
          Autorizo el uso de mis datos solo para atender este reclamo o queja, según la{" "}
          <Link href="/privacidad" className="text-brand-coral hover:underline">Política de Privacidad</Link>. *
        </span>
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="rounded-md bg-brand-coral px-8 py-3 font-semibold text-white hover:bg-brand-coral-dark disabled:opacity-60"
      >
        {sending ? "Enviando..." : "Enviar hoja de reclamación"}
      </button>
    </form>
  );
}
