"use client";

import type { Aviso } from "@/lib/aviso-cumple";
import type { GraciasRecibidas } from "@/lib/tarjeta-pedido";

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS_AVISO = 2;

function waLink(phone: string, text: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits.length === 9 ? `51${digits}` : digits}?text=${encodeURIComponent(text)}`;
}

function formatMonthDay(monthDay: string) {
  const [month, day] = monthDay.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

const enviar = "mt-2 inline-flex min-h-[44px] items-center rounded-[14px] bg-brand-teal px-4 text-sm font-semibold text-white";

export default function RemindersPanel({ avisos, gracias }: { avisos: Aviso[]; gracias: GraciasRecibidas[] }) {
  const urgent = avisos.filter((d) => d.days <= DIAS_AVISO);
  const upcoming = avisos.filter((d) => d.days > DIAS_AVISO && d.days <= 30);

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-semibold text-brand-coral-dark">Mandar hoy ({urgent.length})</p>
        {urgent.length === 0 && <p className="text-sm text-foreground/60">Nadie cumple años en los próximos 2 días.</p>}
        <div className="space-y-2">
          {urgent.map((d) => (
            <div key={d.id} className="rounded-xl bg-white p-3 text-sm shadow-sm ring-2 ring-brand-coral/20" data-aviso={d.id}>
              <p className="font-semibold text-brand-teal">
                {d.personName}, {formatMonthDay(d.monthDay)} ({d.days === 0 ? "hoy" : d.days === 1 ? "mañana" : `en ${d.days} días`})
              </p>
              <p className="mt-1.5 rounded-lg bg-brand-neutral px-3 py-2">{d.mensaje}</p>
              <a href={waLink(d.customerPhone, d.mensaje)} target="_blank" rel="noopener noreferrer" className={enviar}>
                Mandar a {d.customerName}
              </a>
            </div>
          ))}
        </div>
      </div>

      {gracias.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold text-brand-teal">Gracias recibidas ({gracias.length})</p>
          <div className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
            {gracias.map((g) => (
              <div key={g.orderId} className="rounded-xl bg-white p-3 text-sm shadow-sm">
                <p className="font-semibold text-brand-teal">{g.de || "Quien recibió"}</p>
                {g.texto && <p className="mt-1 whitespace-pre-line break-words">“{g.texto}”</p>}
                {g.flor && <p className="mt-1 text-foreground/65">Flor favorita: {g.flor}</p>}
                {g.texto && (
                  <a
                    href={waLink(g.celular, `🌸 ${g.de || "Quien recibió su detalle"} le dejó un mensaje: “${g.texto}”`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={enviar}
                  >
                    Reenviar a {g.cliente}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-semibold text-brand-teal">Próximos 30 días ({upcoming.length})</p>
        <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1">
          {upcoming.map((d) => (
            <div key={d.id} className="rounded-xl bg-white p-2.5 text-sm shadow-sm">
              <p className="text-brand-teal">
                {d.personName}, {formatMonthDay(d.monthDay)} <span className="text-foreground/60">en {d.days} días</span>
              </p>
              <p className="text-foreground/60">
                Cliente: {d.customerName}
                {d.ramo && `. Sugerencia: ${d.ramo}`}
              </p>
            </div>
          ))}
          {upcoming.length === 0 && <p className="text-sm text-foreground/60">Nada en el próximo mes.</p>}
        </div>
      </div>
    </div>
  );
}
