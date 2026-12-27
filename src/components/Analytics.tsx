"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Loads the Google tag only if NEXT_PUBLIC_GTM_ID (or NEXT_PUBLIC_GA_MEASUREMENT_ID)
 * is set in the environment — never hardcode a container/measurement/conversion
 * ID here. Set the env var in Vercel and this activates automatically, no code
 * changes needed. GTM_ID takes the Google Tag Manager install path (what Google
 * Ads' own "install manually" step provides); GA_ID falls back to a plain GA4
 * gtag.js install if no GTM container is used.
 */
export default function Analytics() {
  // Las pantallas del equipo llevan datos de clientes (y el enlace del
  // motorizado es privado): nunca se envían a herramientas de medición.
  const isTeamScreen = /^\/(taller|entrega)(\/|$)/.test(usePathname() ?? "");
  // Never fire real Ads/Analytics hits from local dev or preview testing —
  // only load the tag for actual production traffic.
  const active = !isTeamScreen && process.env.NODE_ENV === "production" && Boolean(GTM_ID || GA_ID);

  useEffect(() => {
    if (!active) return;

    function onClick(e: MouseEvent) {
      const link = (e.target as HTMLElement)?.closest?.("a[href*='wa.me']");
      if (link) trackEvent("whatsapp_click", { link_url: (link as HTMLAnchorElement).href });
    }

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [active]);

  if (!active) return null;

  if (GTM_ID) {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="beforeInteractive" />
        <Script id="gtm-init" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
      </>
    );
  }

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}

/** No-op when GA isn't configured, so call sites never need to check. */
export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", name, params);
  // Con solo GTM no hay gtag: el evento va a la capa de datos para medir clics en Pedir, SofIA, etc.
  else if (window.dataLayer) window.dataLayer.push({ event: name, ...params });
}
