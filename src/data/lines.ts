// Líneas de producto (decisión de darcy, 15 dic 2026):
// ENAMORA desde S/ 29,90 · ROMANCE desde S/ 99,90 · PREMIUM ELEGANCE desde S/ 149,90.
//
// Orden del Gerente (17 dic): publicar al menos 2 productos ENAMORA y el
// producto de entrada (S/ 69, aprobado por darcy el 16 dic). El precio final
// de cada ramo lo confirma Finanzas: mientras no llegue, el ramo queda en
// 0 en /admin y la web muestra "Precio por WhatsApp". Para fijarlo, darcy
// pone el precio del ramo en /admin > Productos.
//
// Solo ramos REALES armados en la tienda (nunca fotos hechas con IA).

export const ENAMORA_CATEGORY = {
  slug: "enamora",
  name: "Línea ENAMORA",
  tagline: "Detalles accesibles desde S/ 29,90, con foto real",
  emoji: "💌",
};

/** Ramos reales que pasan a la línea ENAMORA (los de 1 girasol, los más sencillos). */
export const ENAMORA_SLUGS = ["ramo-lila-girasol", "ramo-cielo-azul"];

/** Producto de entrada: S/ 69 aprobado por darcy; Finanzas confirma el margen. */
export const ENTRY_PRODUCT = {
  slug: "ramo-girasol-rosas-rojas",
  targetPrice: 69,
};

export const LINES = [
  { name: "ENAMORA", from: "S/ 29,90", text: "Detalles accesibles para todo momento" },
  { name: "ROMANCE", from: "S/ 99,90", text: "Aniversario, cumpleaños y te quiero" },
  { name: "PREMIUM ELEGANCE", from: "S/ 149,90", text: "Ocasiones especiales y regalos de lujo" },
];
