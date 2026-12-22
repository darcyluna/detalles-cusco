import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { answerReclamo } from "@/lib/reclamos";

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const form = await request.formData();
  const numero = Number(form.get("numero"));
  const respuesta = String(form.get("respuesta") ?? "").trim();
  if (!numero || !respuesta) {
    return NextResponse.json({ error: "Falta la respuesta." }, { status: 400 });
  }
  await answerReclamo(numero, respuesta.slice(0, 5000));
  return NextResponse.redirect(new URL("/admin/reclamos", request.url), 303);
}
