import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { adminListProducts, adminCreateProduct, type ProductInput } from "@/lib/catalog";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const products = await adminListProducts();
  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = (await request.json()) as ProductInput;

  if (!body.slug || !body.categorySlug || !body.name || body.price == null || Number(body.price) < 0) {
    return NextResponse.json({ error: "Faltan campos obligatorios." }, { status: 400 });
  }

  const id = await adminCreateProduct(body);
  return NextResponse.json({ id });
}
