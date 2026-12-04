"use client";

import type { SpecialDate } from "@/lib/customers";

const MONTHS = [
  "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic",
];

function waLink(phone: string, text: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function daysUntil(monthDay: string) {
  const [month, day] = monthDay.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(today.getFullYear(), month - 1, day);
  if (target < today) target.setFullYear(target.getFullYear() + 1);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function formatMonthDay(monthDay: string) {
  const [month, day] = monthDay.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

export default function RemindersPanel({ specialDates }: { specialDates: SpecialDate[] }) {
  const withDays = specialDates
    .map((d) => ({ ...d, days: daysUntil(d.monthDay) }))
    .sort((a, b) => a.days - b.days);

  const urgent = withDays.filter((d) => d.days <= 3);
  const upcoming = withDays.filter((d) => d.days > 3 && d.days <= 30);

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 flex items-center gap-1.5 font-display text-sm font-semibold text-brand-coral-dark">
          🚨 Enviar recordatorio ya ({urgent.length})
        </p>
        {urgent.length === 0 && (
          <p className="text-xs text-foreground/50">Nada urgente en los próximos 3 días.</p>
        )}
        <div className="space-y-2">
          {urgent.map((d) => (
            <div key={d.id} className="rounded-xl bg-white p-3 text-xs shadow-sm ring-2 ring-brand-coral/20">
              <p className="font-display text-sm text-brand-teal">
                {d.personName} ({d.relationship}) — {formatMonthDay(d.monthDay)}
              </p>
              <p className="mt-1 text-foreground/60">
                {d.days === 0 ? "🎉 ¡Es hoy!" : d.days === 1 ? "Mañana" : `En ${d.days} días`} · Cliente:{" "}
                {d.customerName}
              </p>
              <a
                href={waLink(
                  d.customerPhone,
                  `Hola ${d.customerName} 🌸 Te escribimos de Detalles Cusco para recordarte que ${
                    d.days === 0 ? "¡hoy es" : "se acerca"
                  } el ${d.relationship === "cumpleaños" ? "cumpleaños" : "día especial"} de ${d.personName}. ¿Quieres que te ayudemos a sorprender con flores o un detalle? 🎁`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block rounded-full bg-brand-coral px-3 py-1 font-semibold text-white hover:brightness-110"
              >
                💬 Enviar recordatorio por WhatsApp
              </a>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 font-display text-sm font-semibold text-brand-sun">
          📅 Próximos 30 días ({upcoming.length})
        </p>
        <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1">
          {upcoming.map((d) => (
            <div key={d.id} className="rounded-xl bg-white p-2.5 text-xs shadow-sm">
              <p className="font-display text-brand-teal">
                {d.personName} ({d.relationship}) — {formatMonthDay(d.monthDay)}{" "}
                <span className="text-foreground/50">· en {d.days} días</span>
              </p>
              <p className="text-foreground/50">Cliente: {d.customerName}</p>
            </div>
          ))}
          {upcoming.length === 0 && (
            <p className="text-xs text-foreground/50">Nada en el próximo mes.</p>
          )}
        </div>
      </div>
    </div>
  );
}
