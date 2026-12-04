import { NextResponse } from "next/server";
import { getAllPublishedProducts } from "@/lib/catalog";

/** Lightweight catalog feed for client components (cart, checkout) that
 * can't query Postgres directly from the browser. */
export async function GET() {
  const products = await getAllPublishedProducts();
  return NextResponse.json({ products });
}
