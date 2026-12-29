"use client";

import { useSyncExternalStore, useState } from "react";
import { link, teal } from "./ui";

type InstallPrompt = Event & { prompt: () => Promise<unknown> };
declare global {
  interface Window {
    tallerInstall?: InstallPrompt;
  }
}

type Way = "none" | "boton" | "android" | "iphone";
const HIDDEN_KEY = "taller-instalar-oculto";

function detect(): Way {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "none";
  try {
    if (localStorage.getItem(HIDDEN_KEY)) return "none";
  } catch {
    // Sin almacenamiento: el aviso solo vuelve a salir.
  }
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return "iphone";
  if (!/Android/.test(navigator.userAgent)) return "none";
  return window.tallerInstall ? "boton" : "android";
}

function subscribe(onChange: () => void) {
  const events = ["taller-install", "appinstalled"];
  events.forEach((name) => window.addEventListener(name, onChange));
  return () => events.forEach((name) => window.removeEventListener(name, onChange));
}

/** Ofrece dejar el taller como app en la pantalla de inicio (Android y iPhone). */
export default function InstallApp() {
  const way = useSyncExternalStore(subscribe, detect, () => "none" as Way);
  const [hidden, setHidden] = useState(false);
  if (way === "none" || hidden) return null;

  function hide() {
    try {
      localStorage.setItem(HIDDEN_KEY, "1");
    } catch {
      // Se oculta igual por ahora.
    }
    setHidden(true);
  }

  async function install() {
    const event = window.tallerInstall;
    if (!event) return;
    await event.prompt();
    // El navegador deja usar cada aviso una sola vez.
    window.tallerInstall = undefined;
    setHidden(true);
  }

  return (
    <section aria-label="Instalar el taller" className="mb-4 grid gap-2 rounded-2xl bg-brand-teal-light p-3.5 text-sm">
      <p className="text-base font-semibold text-brand-teal">Pon el taller en tu pantalla de inicio</p>
      {way === "boton" && (
        <>
          <p>Se abre como una app, sin buscar la página.</p>
          <button className={teal} onClick={install}>Instalar</button>
        </>
      )}
      {way === "android" && (
        <ol className="grid list-decimal gap-1 pl-5">
          <li>Abre esta página en Chrome y toca los tres puntos de arriba.</li>
          <li>Toca «Agregar a la pantalla principal» o «Instalar app».</li>
          <li>Confirma con «Instalar».</li>
        </ol>
      )}
      {way === "iphone" && (
        <ol className="grid list-decimal gap-1 pl-5">
          <li>En Safari, toca Compartir (el cuadrado con la flecha). Si no lo ves, toca primero los tres puntos.</li>
          <li>Baja y toca «Agregar a Inicio».</li>
          <li>Deja activado «Abrir como app web» y toca «Agregar».</li>
        </ol>
      )}
      <button className={`${link} justify-self-start`} onClick={hide}>Ahora no</button>
    </section>
  );
}
