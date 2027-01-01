import { NextRequest, NextResponse } from "next/server";
import { scheduleOrderSync } from "@/lib/notion-sync";
import { getTallerRole } from "@/lib/taller-auth";
import { PASOS_MENSAJE } from "@/lib/mensajes-pedido";
import { marcarMensaje } from "@/lib/tarjeta-pedido";
import { editDetails, getTallerOrder, parseDetails, runAction, TallerError, type TallerAction } from "@/lib/taller";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const role = await getTallerRole();
  if (!role) return NextResponse.json({ error: "Tu sesión se cerró." }, { status: 401 });

  const { id } = await params;
  const order = await getTallerOrder(id);
  if (!order) return NextResponse.json({ error: "No encontramos ese pedido." }, { status: 404 });

  try {
    const body = await request.json();
    if (body.action === "editar") {
      await editDetails(order, parseDetails(body));
      scheduleOrderSync(id);
      return NextResponse.json({ ok: true });
    }
    if (body.action === "mensaje") {
      const paso = PASOS_MENSAJE.find((p) => p === body.paso);
      if (!paso) throw new TallerError("Ese mensaje no existe.");
      await marcarMensaje(id, paso, body.enviado !== false);
      return NextResponse.json({ ok: true });
    }
    const { courierToken } = await runAction(order, body as TallerAction, role);
    scheduleOrderSync(id);
    return NextResponse.json({
      ok: true,
      url: courierToken && `${request.nextUrl.origin}/entrega/${courierToken}`,
    });
  } catch (err) {
    if (err instanceof TallerError) return NextResponse.json({ error: err.message }, { status: 409 });
    throw err;
  }
}
