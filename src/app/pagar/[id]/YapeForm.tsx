"use client";

import { useState } from "react";

const input =
  "mt-1 w-full rounded-md border border-brand-teal-light bg-white px-3 py-3 text-lg tracking-wider focus:border-brand-teal focus:outline-none";

export default function YapeForm({ orderId, t, total }: { orderId: string; t: string; total: number }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [paid, setPaid] = useState(false);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/pagar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, t, phone, otp }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "No se pudo completar el pago.");
      setPaid(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar el pago.");
      setOtp("");
    } finally {
      setSending(false);
    }
  }

  if (paid) {
    return (
      <div className="rounded-lg bg-green-50 p-4 text-green-800">
        <p className="font-semibold">¡Pago recibido! 🌷</p>
        <p className="mt-1 text-sm">Ya estamos preparando tu pedido. Te escribimos por WhatsApp para coordinar la entrega.</p>
      </div>
    );
  }

  return (
    <form onSubmit={pay} className="space-y-4">
      <ol className="list-decimal space-y-1 pl-5 text-sm text-foreground/70">
        <li>Abre tu app de Yape.</li>
        <li>En el menú, entra a &quot;Código de aprobación&quot; y copia el código de 6 dígitos.</li>
        <li>Escríbelo aquí con el celular de tu Yape.</li>
      </ol>
      <div>
        <label htmlFor="phone" className="text-sm font-medium">Celular de tu Yape</label>
        <input id="phone" inputMode="numeric" autoComplete="tel" maxLength={12} value={phone}
          onChange={(e) => setPhone(e.target.value)} className={input} placeholder="9XX XXX XXX" required />
      </div>
      <div>
        <label htmlFor="otp" className="text-sm font-medium">Código de aprobación</label>
        <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp}
          onChange={(e) => setOtp(e.target.value)} className={input} placeholder="123456" required />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={sending}
        className="w-full rounded-md bg-[#742284] px-6 py-3 text-lg font-semibold text-white disabled:opacity-60">
        {sending ? "Procesando..." : `Pagar S/ ${total.toFixed(2)} con Yape`}
      </button>
      <p className="text-center text-xs text-foreground/50">Pago seguro procesado por Culqi. No guardamos tu código.</p>
    </form>
  );
}
