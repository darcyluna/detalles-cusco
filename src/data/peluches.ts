import type { RealProduct } from "@/data/real-products";

// Peluches en stock (darcy, 30 dic): categoría «Peluches», se ofrecen como complemento.
// Cada uno cuesta S/ 39,90 solo; junto a cualquier otro regalo, S/ 25 (darcy, 31 dic). Va en cualquier arreglo en lugar del peluche que trae.
// El número (n.º) es el mismo del catálogo numerado de peluches que manda SofIA por WhatsApp.
// Fuente: /mnt/project-files/web/peluches/peluches.json (fotos y videos salen de los videos de darcy).
export const PELUCHES_CATEGORY = { slug: "peluches", name: "Peluches", tagline: "Solo S/ 39,90 · S/ 25 si lo sumas a otro regalo", emoji: "🧸" };

export const PELUCHES: { n: number; slug: string; name: string; desc: string }[] = [
  { n: 1, slug: "peluche-osito-overol", name: "Osito con Overol", desc: "Osito color miel con overol de pana y polo a rayas." },
  { n: 2, slug: "peluche-angelita-rosa", name: "Angelita Rosa", desc: "Personaje rosado de orejas grandes, pancita crema y ojitos tiernos." },
  { n: 3, slug: "peluche-chanchito-hincha-blanco", name: "Chanchito Hincha Blanco", desc: "Chanchito con gorra y polo blanco con azul, para el hincha merengue." },
  { n: 4, slug: "peluche-chanchito-hincha-crema", name: "Chanchito Hincha Crema", desc: "Chanchito con gorra y polo crema con guinda, para el hincha crema." },
  { n: 5, slug: "peluche-travieso-azul", name: "Travieso Azul", desc: "Personaje azul de orejas largas, pancita celeste y brazos abiertos." },
  { n: 6, slug: "peluche-gatita-te-amo", name: "Gatita Te Amo", desc: "Gatita blanca que abraza un corazón rojo que dice «Te amo»." },
  { n: 7, slug: "peluche-pinguino-gorro-rosado", name: "Pingüino Gorro Rosado", desc: "Pingüino con gorrito de lana rosado y patitas naranjas." },
  { n: 8, slug: "peluche-gatita-lazo-rosado", name: "Gatita Lazo Rosado", desc: "Gatita blanca con lazo y vestido rosado de vuelos." },
  { n: 9, slug: "peluche-elefantita-amarilla", name: "Elefantita Amarilla", desc: "Elefantita gris con lazo y overol amarillo." },
  { n: 10, slug: "peluche-chanchito-rosado", name: "Chanchito Rosado", desc: "Chanchito rosado y suavecito con baberos de colores." },
  { n: 11, slug: "peluche-perrito-orejas-negras", name: "Perrito Orejas Negras", desc: "Perrito blanco de orejas negras con chaleco marrón." },
  { n: 12, slug: "peluche-gatita-lazo-rojo", name: "Gatita Lazo Rojo", desc: "Gatita blanca con lazo rojo y faldita de tul con corazones." },
  { n: 13, slug: "peluche-osita-corazon-rosado", name: "Osita Corazón Rosado", desc: "Osita blanca con orejitas rosadas que abraza un corazón rosado." },
  { n: 14, slug: "peluche-conejita-rosada", name: "Conejita Rosada", desc: "Conejita rosada de cachetes rojos y una oreja doblada." },
  { n: 15, slug: "peluche-gato-futbolista", name: "Gato Futbolista", desc: "Gatito blanco y negro de nariz roja con camiseta celeste." },
  { n: 16, slug: "peluche-burrito-hincha-rojo", name: "Burrito Hincha Rojo", desc: "Burrito gris de orejas largas con camiseta roja." },
  { n: 17, slug: "peluche-gato-grunon", name: "Gato Gruñón", desc: "Gato gris peludito de ojos verdes y cara de pocos amigos." },
  { n: 18, slug: "peluche-panda-bambu", name: "Panda con Bambú", desc: "Osito panda que abraza una rama de bambú." },
  { n: 19, slug: "peluche-chanchita-lazo", name: "Chanchita con Lazo", desc: "Chanchita rosada con lazo satinado y faldita." },
  { n: 20, slug: "peluche-elefantito-overol", name: "Elefantito Overol", desc: "Elefantito marrón con overol de pana y polo a rayas." },
  { n: 21, slug: "peluche-perrito-orejon", name: "Perrito Orejón", desc: "Perrito blanco y café de orejas largas con collar y medalla." },
  { n: 22, slug: "peluche-gatito-disfraz-panda", name: "Gatito Disfraz de Panda", desc: "Gatito gris dormilón con capucha y polo de panda." },
];

/** Foto de costado de cada peluche (la de frente es la principal). */
export const pelucheCostado = (slug: string) =>
  PELUCHES.some((p) => p.slug === slug) ? `/real/peluches/${slug}-costado-logo.jpg` : undefined;

export const pelucheNumero = (slug: string) => PELUCHES.find((p) => p.slug === slug)?.n;

export const realProductsPeluches: RealProduct[] = PELUCHES.map((p) => ({
  id: `peluche-${p.n}`,
  slug: p.slug,
  categorySlug: PELUCHES_CATEGORY.slug,
  name: p.name,
  occasion: "Complemento para cualquier arreglo, cumpleaños, aniversario, amor",
  description: `${p.desc} Va solo o en cualquier arreglo, en lugar del peluche que trae.`,
  includes: [`Peluche n.º ${p.n} de nuestro catálogo`, "Intercambiable en los arreglos que llevan peluche", "Entrega en Cusco el mismo día"],
  image: `/real/peluches/${p.slug}-logo.jpg`,
  video: `/videos/peluches/${p.slug}.mp4`,
  emoji: "🧸",
  price: 39.9, // darcy, 30 dic
  priceOnRequest: false,
}));
