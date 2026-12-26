import { NextRequest, NextResponse } from "next/server";
import { scheduleOrderSync } from "@/lib/notion-sync";
import { deliver, depart, getOrderIdByCourierToken, getTallerOrder, savePhoto, setDispatch, TallerError } from "@/lib/taller";

/** Pasos del motorizado. El enlace privado es su único acceso y deja de servir al entregar. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const id = await getOrderIdByCourierToken((await params).token);
  const order = id ? await getTallerOrder(id) : undefined;
  if (!order || order.cancelled) return NextResponse.json({ error: "Este enlace ya no sirve." }, { status: 404 });
  if (order.deliveredAt) return NextResponse.json({ ok: true });

  try {
    const form = await request.formData();
    switch (form.get("action")) {
      case "salir":
        await depart(order);
        break;
      case "ausente":
        if (!order.departedAt) throw new TallerError("Primero marca la salida.");
        if (!order.absentAt) await setDispatch(order.id, { absent_at: new Date() });
        break;
      case "entregar": {
        if (!order.departedAt) throw new TallerError("Primero marca la salida.");
        const file = form.get("file");
        // Si la cámara falla, se puede entregar sin foto y el taller lo ve.
        if (file) await savePhoto(order.id, "entrega", file);
        await deliver(order);
        break;
      }
      default:
        throw new TallerError("Acción no válida.");
    }
    scheduleOrderSync(order.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof TallerError) return NextResponse.json({ error: err.message }, { status: 409 });
    throw err;
  }
}
