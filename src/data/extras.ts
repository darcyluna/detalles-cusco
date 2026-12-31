/**
 * "Añade un detalle": extras para sumar al pedido (precios de venta dictados por
 * darcy el 22 dic). Sin foto hasta que darcy las mande; con foto, poner `image`.
 */
export type ExtraCategory = "chocolates" | "cintas" | "globos" | "peluches";
export type Extra = { id: string; name: string; price: number; category: ExtraCategory; image?: string };

/** Precios de venta dictados por darcy (chocolates 22 dic, Ferrero y Dulce Ilusión S/ 45 el 30 dic; cinta, globo y peluche 26 dic). Sin precio no se muestran. */

const ALL_EXTRAS: Extra[] = [
  { id: "ferrero", name: "Ferrero Rocher", price: 45, category: "chocolates" },
  { id: "dulce-ilusion", name: "Dulce Ilusión", price: 45, category: "chocolates" },
  // La Ibérica 80 g: retirada (darcy, 30 dic).
  { id: "corazon", name: "Corazón de chocolate 35 g", price: 15, category: "chocolates" },
  { id: "vizzio-122", name: "Vizzio 122 g", price: 18, category: "chocolates" },
  { id: "cinta", name: "Cinta", price: 12, category: "cintas" },
  { id: "globo", name: "Globo", price: 12, category: "globos" },
  { id: "peluche", name: "Peluche adicional", price: 25, category: "peluches" }, // darcy, 31 dic: S/ 25 junto a cualquier regalo (solo, S/ 39,90),
  { id: "vizzio-63", name: "Vizzio 63 g", price: 12, category: "chocolates" },
];

/** Solo los que tienen precio dictado. */
export const EXTRAS: Extra[] = ALL_EXTRAS.filter((e) => e.price > 0);

export function findExtras(ids: unknown): Extra[] {
  if (!Array.isArray(ids)) return [];
  return ids
    .map((id) => EXTRAS.find((e) => e.id === id || e.name.toLowerCase() === String(id).toLowerCase()))
    .filter((e): e is Extra => Boolean(e));
}

export const EXTRA_ICON: Record<ExtraCategory, string> = { chocolates: "🍫", cintas: "🎀", globos: "🎈", peluches: "🧸" };
