import { PELUCHES_CATEGORY } from "@/data/peluches";

/**
 * Precio del peluche (darcy, 31 dic): solo cuesta S/ 39,90; si va junto con
 * cualquier otro regalo del mismo pedido, cada peluche cuesta S/ 25.
 */
export const PELUCHE_SOLO = 39.9;
export const PELUCHE_ADICIONAL = 25;

type ConCategoria = { categorySlug: string; price: number };

export const esPeluche = (p: { categorySlug: string }) => p.categorySlug === PELUCHES_CATEGORY.slug;

/** ¿El pedido lleva algún regalo que no sea peluche? */
export const llevaOtroRegalo = (productos: { categorySlug: string }[]) => productos.some((p) => !esPeluche(p));

/** Precio unitario de un producto dentro de un pedido. */
export function precioEnPedido(producto: ConCategoria, otroRegalo: boolean): number {
  return esPeluche(producto) && otroRegalo ? PELUCHE_ADICIONAL : producto.price;
}
