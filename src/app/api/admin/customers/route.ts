import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listCustomers, createManualCustomer } from "@/lib/customers";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const customers = await listCustomers();
  return NextResponse.json({ customers });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const body = await request.json();
  if (!body.phone || !body.name) {
    return NextResponse.json({ error: "Falta teléfono o nombre." }, { status: 400 });
  }

  await createManualCustomer({
    phone: String(body.phone).trim(),
    name: String(body.name).trim(),
    source: body.source ?? "promocion",
    notes: body.notes ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
