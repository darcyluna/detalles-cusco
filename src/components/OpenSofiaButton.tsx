"use client";

import { OPEN_SOFIA_EVENT } from "./SiteChatWidget";
import { SofiaName } from "./SofiaName";

/** Abre el chat de SofIA desde cualquier parte de la página. */
export default function OpenSofiaButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SOFIA_EVENT))} className={className}>
      <span>
        Elegir con <SofiaName iaClassName="text-brand-sun" />
      </span>
    </button>
  );
}
