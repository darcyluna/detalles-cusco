import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { updateCustomerNotes, deleteCustomer } from "@/lib/customers";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ phone: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const { phone } = await params;
  const body = await request.json();
  await updateCustomerNotes(decodeURIComponent(phone), String(body.notes ?? ""));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ phone: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const { phone } = await params;
  await deleteCustomer(decodeURIComponent(phone));
  return NextResponse.json({ ok: true });
}
