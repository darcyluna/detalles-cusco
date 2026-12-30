"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { enlaceYoutubeCorto, fechaParaBorrar } from "@/lib/youtube-qr";

const W = 1200;
const H = 1500;
const TEAL = "#015758";

function cargarLogo(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = "/logo-detalles-cusco.png";
  });
}

async function dibujarTarjeta(canvas: HTMLCanvasElement, enlace: string, pedido: string) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  const logo = await cargarLogo();
  if (logo) {
    const lh = 220;
    const lw = (logo.width / logo.height) * lh;
    ctx.drawImage(logo, (W - lw) / 2, 60, lw, lh);
  }

  ctx.fillStyle = TEAL;
  ctx.textAlign = "center";
  ctx.font = "bold 64px Georgia, serif";
  ctx.fillText("Escanea y mira", W / 2, 370);
  ctx.fillText("un video para ti", W / 2, 445);

  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, enlace, { width: 820, margin: 2, errorCorrectionLevel: "M", color: { dark: TEAL, light: "#ffffff" } });
  ctx.drawImage(qr, (W - 820) / 2, 500);

  ctx.fillStyle = "#555555";
  ctx.font = "40px Arial, sans-serif";
  ctx.fillText("Del corazón a sus manos", W / 2, 1400);
  if (pedido) {
    ctx.fillStyle = "#999999";
    ctx.font = "28px Arial, sans-serif";
    ctx.fillText(pedido, W / 2, 1460);
  }
}

export default function QrVideoForm() {
  const [link, setLink] = useState("");
  const [pedido, setPedido] = useState("");
  const [png, setPng] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const enlace = enlaceYoutubeCorto(link);
  const pedidoLimpio = pedido.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
  const error = link.trim() && !enlace ? "Ese enlace no es de un video de YouTube. Copia el enlace desde el botón «Compartir» de YouTube." : "";

  useEffect(() => {
    let vivo = true;
    if (!enlace || !canvasRef.current) {
      setPng(null);
      return;
    }
    dibujarTarjeta(canvasRef.current, enlace, pedidoLimpio).then(() => {
      if (vivo && canvasRef.current) setPng(canvasRef.current.toDataURL("image/png"));
    });
    return () => {
      vivo = false;
    };
  }, [enlace, pedidoLimpio]);

  const campo = "mt-1 w-full rounded-xl border border-foreground/15 bg-white px-3 py-3 text-base outline-none focus:border-brand-teal";

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-foreground/80">
        Enlace de YouTube
        <input type="url" inputMode="url" autoComplete="off" placeholder="https://youtu.be/..." value={link} onChange={(e) => setLink(e.target.value)} className={campo} />
      </label>
      {error && <p className="text-sm text-brand-coral">{error}</p>}
      <label className="block text-sm font-medium text-foreground/80">
        N.º de pedido
        <input type="text" autoCapitalize="characters" placeholder="WA-026" value={pedido} onChange={(e) => setPedido(e.target.value)} className={campo} />
      </label>

      <canvas ref={canvasRef} className="hidden" />

      {png && enlace && (
        <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={png} alt="Tarjeta con el QR del video" className="mx-auto w-full max-w-xs rounded-lg border border-foreground/10" />
          <p className="text-center text-xs text-foreground/50 break-all">{enlace}</p>
          <a
            href={png}
            download={`qr-video-${pedidoLimpio || "pedido"}.png`}
            className="block w-full rounded-[14px] bg-brand-teal px-4 py-3 text-center font-semibold text-white"
          >
            Descargar QR (PNG)
          </a>
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
            🗓️ Borra este video de YouTube el <b>{fechaParaBorrar()}</b> (30 días).
          </p>
          <p className="text-xs text-foreground/50">En iPhone, si no se descarga, mantén presionada la imagen y elige «Guardar en Fotos».</p>
        </div>
      )}
    </div>
  );
}
