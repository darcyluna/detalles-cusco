import TallerApp from "@/components/taller/TallerApp";
import { getAllPublishedProducts } from "@/lib/catalog";
import { DELIVERY_ZONES } from "@/lib/delivery";

export const dynamic = "force-dynamic";

/** Los pedidos se piden aparte, con sesión: esta página solo lleva el catálogo público. */
export default async function TallerPage() {
  // El catálogo solo sirve para el formulario: si la base tarda, la lista de pedidos igual abre.
  const products = await getAllPublishedProducts().catch((err) => {
    console.error("[taller] catálogo", err);
    return [];
  });
  return (
    <TallerApp
      products={products.map((p) => ({ slug: p.slug, name: p.name, price: p.price }))}
      zones={DELIVERY_ZONES.map((z) => ({ name: z.name, fee: z.fee }))}
    />
  );
}
