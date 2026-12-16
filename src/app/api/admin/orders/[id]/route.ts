import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { ORDER_STATUSES, updateOrderStatus } from "@/lib/orders";
import { scheduleOrderSync } from "@/lib/notion-sync";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const status = body.status;

  if (!ORDER_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
  }

  await updateOrderStatus(id, status);
  scheduleOrderSync(id);
  return NextResponse.json({ ok: true });
}
