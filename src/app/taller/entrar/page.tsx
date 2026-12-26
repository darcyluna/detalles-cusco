"use client";

import { useState } from "react";
import TeamShell from "@/components/taller/TeamShell";
import { primary, sendJson } from "@/components/taller/ui";

export default function EntrarPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function enter() {
    setBusy(true);
    const res = await sendJson("/api/taller/entrar", "POST", { token: window.location.hash.slice(1) });
    if (res.ok) window.location.replace("/taller");
    else {
      setError(String(res.data.error ?? "No se pudo entrar. Intenta otra vez."));
      setBusy(false);
    }
  }

  return (
    <TeamShell title="Taller">
      <h2 className="font-display text-2xl font-semibold text-brand-teal">Hola, Yuliana</h2>
      <p className="mb-5 mt-2">Aquí verás los pedidos del día, qué armar y a qué hora sale cada uno.</p>
      <button className={primary} disabled={busy} onClick={enter}>{busy ? "Entrando..." : "Entrar al taller"}</button>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-brand-coral-dark">{error}</p>}
    </TeamShell>
  );
}
