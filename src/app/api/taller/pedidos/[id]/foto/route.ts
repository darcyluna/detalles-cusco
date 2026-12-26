import { NextRequest, NextResponse } from "next/server";
import { scheduleOrderSync } from "@/lib/notion-sync";
import { getTallerRole } from "@/lib/taller-auth";
import { addArrangementPhoto, getTallerOrder, TallerError } from "@/lib/taller";

/** Foto del arreglo terminado, antes del visto bueno. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getTallerRole())) return NextResponse.json({ error: "Tu sesión se cerró." }, { status: 401 });

  const { id } = await params;
  const order = await getTallerOrder(id);
  if (!order || order.cancelled) return NextResponse.json({ error: "No encontramos ese pedido." }, { status: 404 });

  try {
    await addArrangementPhoto(order, (await request.formData()).get("file"));
    scheduleOrderSync(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof TallerError) return NextResponse.json({ error: err.message }, { status: 409 });
    throw err;
  }
}
