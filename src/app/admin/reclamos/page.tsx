import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listReclamos, fechaLimite } from "@/lib/reclamos";

export default function AdminReclamosPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-foreground/60">Cargando...</div>}>
      <ReclamosList />
    </Suspense>
  );
}

const fmt = (d: string | Date) =>
  new Date(d).toLocaleDateString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "short", year: "numeric" });

async function ReclamosList() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const reclamos = await listReclamos();
  const pendientes = reclamos.filter((r) => r.estado === "pendiente").length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin" className="text-sm text-foreground/50 hover:text-brand-coral">
        ← Panel interno
      </Link>
      <h1 className="mt-1 mb-2 font-display text-2xl text-brand-teal">Libro de Reclamaciones ({reclamos.length})</h1>
      <p className="mb-6 text-sm text-foreground/60">
        {pendientes} pendiente(s). Plazo legal: 15 días hábiles desde la presentación. Conservar cada hoja al menos 2
        años. Estos datos son personales: no compartirlos fuera del equipo.
      </p>

      {reclamos.length === 0 && <p className="text-sm text-foreground/60">Todavía no hay reclamos registrados.</p>}

      <div className="space-y-4">
        {reclamos.map((r) => (
          <details key={r.numero} className="rounded-xl border border-brand-teal-light bg-white p-4">
            <summary className="flex cursor-pointer items-center justify-between gap-3">
              <span className="font-display text-brand-teal">
                N.° {r.codigo} · <span className="capitalize">{r.tipo}</span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                  r.estado === "pendiente" ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"
                }`}
              >
                {r.estado === "pendiente" ? `Responder hasta ${fmt(fechaLimite(r.createdAt))}` : "Respondido"}
              </span>
            </summary>
            <dl className="mt-4 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr]">
              <dt className="text-foreground/60">Fecha</dt>
              <dd>{new Date(r.createdAt).toLocaleString("es-PE", { timeZone: "America/Lima" })}</dd>
              <dt className="text-foreground/60">Consumidor</dt>
              <dd>
                {r.nombre} · {r.docTipo} {r.docNumero}
                {r.menorDeEdad && ` (menor; apoderado: ${r.apoderado})`}
              </dd>
              <dt className="text-foreground/60">Domicilio</dt>
              <dd>{r.domicilio}</dd>
              <dt className="text-foreground/60">Contacto</dt>
              <dd>{[r.telefono, r.email].filter(Boolean).join(" · ")}</dd>
              <dt className="text-foreground/60">Bien</dt>
              <dd>
                {r.bienTipo}: {r.descripcionBien}
                {r.montoReclamado && ` · S/ ${r.montoReclamado}`}
                {r.pedidoRef && ` · pedido ${r.pedidoRef}`}
              </dd>
              <dt className="text-foreground/60">Detalle</dt>
              <dd className="whitespace-pre-line">{r.detalle}</dd>
              <dt className="text-foreground/60">Pide</dt>
              <dd className="whitespace-pre-line">{r.pedidoConsumidor}</dd>
              {r.respuesta && (
                <>
                  <dt className="text-foreground/60">Respuesta</dt>
                  <dd className="whitespace-pre-line">
                    {r.respuesta} {r.respondidoAt && <span className="text-foreground/50">({fmt(r.respondidoAt)})</span>}
                  </dd>
                </>
              )}
            </dl>
            {r.estado === "pendiente" && (
              <form action="/api/admin/reclamos" method="post" className="mt-4 space-y-2">
                <input type="hidden" name="numero" value={r.numero} />
                <textarea
                  name="respuesta"
                  required
                  rows={3}
                  placeholder="Acciones adoptadas y respuesta enviada al consumidor"
                  className="w-full rounded-md border border-brand-teal-light px-3 py-2 text-sm"
                />
                <button className="rounded-md bg-brand-teal px-4 py-2 text-sm font-semibold text-white">
                  Guardar respuesta
                </button>
              </form>
            )}
          </details>
        ))}
      </div>
    </div>
  );
}
