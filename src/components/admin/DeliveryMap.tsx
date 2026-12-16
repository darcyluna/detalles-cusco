"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import type { MapPoint, ZoneStat } from "@/lib/admin-geo";

const CUSCO_CENTER: [number, number] = [-13.526, -71.96];
const PERIODS = [
  { id: "30", label: "30 días", days: 30 },
  { id: "90", label: "90 días", days: 90 },
  { id: "all", label: "Todo", days: Infinity },
] as const;

const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { maximumFractionDigits: 0 })}`;

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function gmaps(lat: number, lng: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export default function DeliveryMap({
  points,
  zones,
  todayKey,
}: {
  points: MapPoint[];
  zones: ZoneStat[];
  todayKey: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const [ready, setReady] = useState(false);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["id"]>("90");
  const [mode, setMode] = useState<"puntos" | "zonas">("puntos");

  const visible = useMemo(() => {
    const days = PERIODS.find((p) => p.id === period)!.days;
    if (days === Infinity) return points;
    const today = Date.parse(`${todayKey}T00:00:00Z`);
    return points.filter((p) => (today - Date.parse(`${p.day}T00:00:00Z`)) / 86_400_000 < days);
  }, [points, period, todayKey]);

  const visibleZones = useMemo(() => {
    const m = new Map<string, { count: number; revenue: number; lat: number; lng: number }>();
    for (const p of visible) {
      const z = zones.find((x) => x.zone === p.zone);
      const [lat, lng] = z?.center ?? [p.lat, p.lng];
      const cur = m.get(p.zone) ?? { count: 0, revenue: 0, lat, lng };
      cur.count++;
      cur.revenue += p.total;
      m.set(p.zone, cur);
    }
    return [...m.entries()].map(([zone, v]) => ({ zone, ...v }));
  }, [visible, zones]);

  // Crear el mapa una sola vez (Leaflet solo funciona en el navegador).
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return;
      const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(CUSCO_CENTER, 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);
      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);
      setReady(true);
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Redibujar los puntos o las zonas cuando cambian los filtros.
  useEffect(() => {
    if (!ready) return;
    import("leaflet").then((L) => {
      const layer = layerRef.current;
      const map = mapRef.current;
      if (!layer || !map) return;
      layer.clearLayers();
      if (mode === "puntos") {
        for (const p of visible) {
          L.circleMarker([p.lat, p.lng], {
            radius: 6,
            color: "#ffffff",
            weight: 1.5,
            fillColor: p.exact ? "#015758" : "#f0525c",
            fillOpacity: 0.85,
          })
            .bindPopup(
              `<b>#${escapeHtml(p.id)} · ${escapeHtml(p.customerName)}</b><br/>${escapeHtml(p.products)}<br/>${escapeHtml(
                p.zone
              )} · ${soles(p.total)} · ${escapeHtml(p.day)}<br/>${
                p.exact ? "Ubicación exacta" : "Ubicación aproximada (centro de la zona)"
              }<br/><a href="${gmaps(p.lat, p.lng)}" target="_blank" rel="noopener noreferrer">Abrir en Google Maps</a>`
            )
            .addTo(layer);
        }
      } else {
        const max = Math.max(1, ...visibleZones.map((z) => z.revenue));
        for (const z of visibleZones) {
          L.circle([z.lat, z.lng], {
            radius: 250 + 900 * Math.sqrt(z.revenue / max),
            color: "#015758",
            weight: 1,
            fillColor: "#015758",
            fillOpacity: 0.15 + 0.4 * (z.revenue / max),
          })
            .bindTooltip(`<b>${escapeHtml(z.zone)}</b><br/>${z.count} pedidos · ${soles(z.revenue)}`, {
              permanent: true,
              direction: "center",
              className: "!bg-white/90 !text-[11px] !shadow-sm",
            })
            .addTo(layer);
        }
      }
      if (visible.length) {
        const bounds = L.latLngBounds(visible.map((p) => [p.lat, p.lng] as [number, number]));
        map.fitBounds(bounds.pad(0.2), { maxZoom: 15 });
      }
    });
  }, [ready, visible, visibleZones, mode]);

  const btn = (active: boolean) =>
    `rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
      active ? "bg-brand-teal text-white" : "text-foreground/60 hover:bg-brand-teal-light"
    }`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-lg bg-brand-neutral p-1">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" className={btn(period === p.id)} onClick={() => setPeriod(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-lg bg-brand-neutral p-1">
          <button type="button" className={btn(mode === "puntos")} onClick={() => setMode("puntos")}>
            Puntos de entrega
          </button>
          <button type="button" className={btn(mode === "zonas")} onClick={() => setMode("zonas")}>
            Calor por zona
          </button>
        </div>
      </div>
      <div ref={containerRef} className="h-[380px] w-full overflow-hidden rounded-xl bg-brand-neutral" />
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-foreground/55">
        <span>{visible.length} entregas en el mapa</span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-teal" /> Ubicación exacta (marcada en el checkout)
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-coral" /> Aproximada por zona (p. ej. pedidos por WhatsApp)
        </span>
      </div>
    </div>
  );
}
