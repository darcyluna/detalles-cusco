import TallerApp from "@/components/taller/TallerApp";
import { getAllPublishedProducts } from "@/lib/catalog";
import { DELIVERY_ZONES } from "@/lib/delivery";

export const dynamic = "force-dynamic";

/** Los pedidos se piden aparte, con sesión: esta página solo lleva el catálogo público. */
export default async function TallerPage() {
  const products = await getAllPublishedProducts();
  return (
    <TallerApp
      products={products.map((p) => ({ slug: p.slug, name: p.name, price: p.price }))}
      zones={DELIVERY_ZONES.map((z) => ({ name: z.name, fee: z.fee }))}
    />
  );
}
