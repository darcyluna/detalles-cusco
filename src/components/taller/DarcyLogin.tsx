"use client";

import { useState } from "react";
import { input, label, primary, sendJson, soft } from "./ui";

/** Entrada de darcy dentro de la app: /admin queda fuera de ella y en iPhone se abriría aparte. */
export default function DarcyLogin({ onDone }: { onDone: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) return <button className={soft} onClick={() => setOpen(true)}>Entrar como darcy</button>;

  return (
    <form
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const password = String(new FormData(e.currentTarget).get("password") ?? "");
        setBusy(true);
        setError("");
        const res = await sendJson("/api/admin/login", "POST", { password });
        if (res.ok) await onDone();
        else setError(String(res.data.error ?? "No se pudo entrar. Intenta otra vez."));
        setBusy(false);
      }}
    >
      {/* Con un usuario fijo, el celular puede guardar la contraseña y llenarla con Face ID. */}
      <input type="text" name="username" autoComplete="username" value="darcy" readOnly hidden />
      <label className={label}>
        Tu contraseña de /admin
        <input name="password" type="password" autoComplete="current-password" required autoFocus className={input} />
      </label>
      {error && <p role="alert" className="text-sm font-medium text-brand-coral-dark">{error}</p>}
      <button className={primary} disabled={busy}>{busy ? "Entrando..." : "Entrar"}</button>
    </form>
  );
}
