import { NextRequest, NextResponse } from "next/server";
import { createReclamo, notifyNewReclamo, type ReclamoInput } from "@/lib/reclamos";

const MAX = 3000;

function clean(v: unknown, max = 300) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const input: ReclamoInput = {
    nombre: clean(body.nombre),
    docTipo: clean(body.docTipo, 20) || "DNI",
    docNumero: clean(body.docNumero, 20),
    domicilio: clean(body.domicilio),
    telefono: clean(body.telefono, 30),
    email: clean(body.email, 120),
    menorDeEdad: body.menorDeEdad === true,
    apoderado: clean(body.apoderado),
    bienTipo: body.bienTipo === "servicio" ? "servicio" : "producto",
    montoReclamado: clean(body.montoReclamado, 20),
    pedidoRef: clean(body.pedidoRef, 60),
    descripcionBien: clean(body.descripcionBien, 500),
    tipo: body.tipo === "queja" ? "queja" : "reclamo",
    detalle: clean(body.detalle, MAX),
    pedidoConsumidor: clean(body.pedidoConsumidor, MAX),
    aceptaDatos: body.aceptaDatos === true,
  };

  const missing =
    !input.nombre ||
    !input.docNumero ||
    !input.domicilio ||
    (!input.telefono && !input.email) ||
    !input.descripcionBien ||
    !input.detalle ||
    !input.pedidoConsumidor ||
    (input.menorDeEdad && !input.apoderado);
  if (missing) {
    return NextResponse.json({ error: "Faltan datos obligatorios." }, { status: 400 });
  }
  if (!input.aceptaDatos) {
    return NextResponse.json(
      { error: "Necesitamos tu autorización para usar tus datos solo para atender este reclamo." },
      { status: 400 }
    );
  }

  const reclamo = await createReclamo(input);
  await notifyNewReclamo(reclamo).catch(() => undefined);

  return NextResponse.json({ codigo: reclamo.codigo, createdAt: reclamo.createdAt });
}
