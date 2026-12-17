import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listCustomers } from "@/lib/customers";
import { listOrders } from "@/lib/orders";

/**
 * Exportación CSV del CRM: una fila por pedido y una fila por cliente que
 * aún no compró (solo consultó). Columnas: Cliente, Teléfono, Producto,
 * Monto, Fecha. Se abre con Excel o Google Sheets y se puede importar a
 * la base Pedidos de Notion (Importar → CSV).
 */
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const [orders, customers] = await Promise.all([listOrders(), listCustomers()]);
  const limaDate = (iso: string) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date(iso));

  const rows: string[][] = [["Cliente", "Teléfono", "Producto", "Monto", "Fecha", "Pedido", "Estado"]];
  const withOrders = new Set<string>();
  for (const o of orders) {
    withOrders.add(o.customerPhone);
    rows.push([
      o.customerName,
      o.customerPhone,
      o.items.map((i) => `${i.quantity > 1 ? `${i.quantity}× ` : ""}${i.productName}`).join(", "),
      o.total.toFixed(2),
      limaDate(o.createdAt),
      o.id,
      o.status,
    ]);
  }
  for (const c of customers) {
    if (withOrders.has(c.phone) || c.totalOrders > 0) continue;
    rows.push([c.name, c.phone, "", "", limaDate(c.createdAt), "", "consulta"]);
  }

  const cell = (v: string) => (/[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  // BOM para que Excel lea bien tildes y ñ.
  const csv = "\uFEFF" + rows.map((r) => r.map((v) => cell(v ?? "")).join(",")).join("\r\n");
  const today = limaDate(new Date().toISOString());
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="crm-detalles-cusco-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
