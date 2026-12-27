import type { Product } from "@/lib/catalog";

// Ramos REALES armados en nuestra tienda de Av. Micaela Bastidas 404.
// Foto mejorada en calidad (sin alterar el ramo) y video grabado por el equipo.
// Para fijar un precio, pon `price` (en soles) en el ramo.
// Mientras no tenga precio, la web lo muestra como "Precio por WhatsApp"
// y no se puede agregar al carrito.
export type RealProduct = Product & { occasion: string };

type RealInput = Omit<RealProduct, "emoji" | "price" | "priceOnRequest"> & { price?: number };

function real(p: RealInput): RealProduct {
  return { emoji: "💐", ...p, price: p.price ?? 0, priceOnRequest: p.price == null };
}

const DELIVERY = "Entrega en Cusco el mismo día, con tarjeta de dedicatoria";

export const realProducts: RealProduct[] = [
  real({
    id: "real-v04", slug: "ramo-sol-de-cusco", categorySlug: "flores",
    name: "Ramo Sol de Cusco", occasion: "Cumpleaños, amistad, gracias, aniversario, Navidad",
    description: "Gran ramo de girasoles frescos con toques de gypsophila, envuelto a mano en papel rosado. Pura alegría para celebrar a alguien especial.",
    includes: ["Girasoles frescos", "Gypsophila (nube)", "Envoltura en papel premium y lazo", DELIVERY],
    image: "/real/v04.jpg", video: "/videos/real/v04.mp4",
  }),
  real({
    id: "real-v15", slug: "ramo-rosas-rojas-gala", categorySlug: "flores",
    name: "Ramo Rosas Rojas Gala", occasion: "Amor, aniversario, reconciliación",
    description: "Rosas rojas frescas rodeadas de gypsophila y envueltas en papel negro de lujo. El clásico que nunca falla para decir te amo.",
    includes: ["Rosas rojas frescas", "Corona de gypsophila", "Envoltura negra de lujo", DELIVERY],
    image: "/real/v15.jpg", video: "/videos/real/v15.mp4",
  }),
  real({
    id: "real-v12", slug: "ramo-pinguino-enamorado", categorySlug: "ramo-con-peluche",
    name: "Ramo Pingüino Enamorado", occasion: "Cumpleaños, amistad, ternura, novios",
    description: "Tierno pingüino de peluche entre rosas rojas, margaritas y flores lilas, en envoltura lila. Un detalle que saca sonrisas.",
    includes: ["Peluche de pingüino", "Rosas rojas y margaritas", "Flores de relleno lilas", "Envoltura lila con lazo", DELIVERY],
    image: "/real/v12.jpg", video: "/videos/real/v12.mp4",
  }),
  real({
    id: "real-v03", slug: "ramo-eterno-cumpleanos-rojo", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Cumpleaños Rojo", occasion: "Cumpleaños",
    description: "Ramo de rosas eternas rojas con corona dorada, mariposas y cinta personalizada de cumpleaños. No se marchita: un recuerdo para siempre.",
    includes: ["40 rosas eternas de satín", "Cinta personalizada", "Corona y mariposas decorativas", DELIVERY],
    image: "/real/v03.jpg", video: "/videos/real/v03.mp4",
  }),
  real({
    id: "real-v09", slug: "caja-girasoles-del-graduado", categorySlug: "graduaciones",
    name: "Caja Girasoles del Graduado", occasion: "Graduación, promoción",
    description: "Caja de girasoles frescos con osito graduado de birrete y lazo rosado. Ideal para celebrar su logro.",
    includes: ["Girasoles frescos", "Osito graduado", "Caja y lazo", DELIVERY],
    image: "/real/v09.jpg", video: "/videos/real/v09.mp4",
  }),
  real({
    id: "real-img5428", slug: "ramo-graduacion-pinguino-feliz", categorySlug: "graduaciones",
    name: "Ramo Graduación Pingüino Feliz", occasion: "Graduación, promoción",
    description: "Ramo de girasoles, lirios amarillos y astromelias con un pingüino graduado de peluche, envuelto en papel amarillo.",
    includes: ["Pingüino graduado de peluche", "Girasoles y lirios", "Astromelias", "Envoltura amarilla", DELIVERY],
    image: "/real/img5428.jpg",
  }),
  real({
    id: "real-v10", slug: "ramo-dulce-encanto", categorySlug: "flores",
    name: "Ramo Dulce Encanto", occasion: "Cumpleaños, mamá, amiga, “te quiero”",
    description: "Rosas rosadas y blancas con gypsophila, en envoltura blanca con borde dorado. Delicado y elegante.",
    includes: ["Rosas rosadas y blancas", "Gypsophila", "Envoltura blanca y dorada", DELIVERY],
    image: "/real/v10.jpg", video: "/videos/real/v10.mp4",
  }),
  real({
    id: "real-v14", slug: "ramo-eterno-quieres-ser-mi-novia", categorySlug: "rosas-eternas",
    name: "Ramo Eterno ¿Quieres ser mi novia?", occasion: "Declaración, pedida de enamorada",
    description: "Rosas eternas en tonos rosados y fucsia con tiara, mariposas y la cinta «¿Quieres ser mi novia?». Para una pregunta inolvidable.",
    includes: ["30 rosas eternas de satín", "Cinta personalizada", "Tiara y mariposas", DELIVERY],
    image: "/real/v14.jpg", video: "/videos/real/v14.mp4",
  }),
  real({
    id: "real-v08", slug: "caja-sol-radiante", categorySlug: "flores",
    name: "Caja Sol Radiante", occasion: "Gracias, amistad, profesor, recuperación, Navidad",
    description: "Caja con girasoles frescos y lazo rosado. Un detalle luminoso para agradecer o alegrar el día.",
    includes: ["Girasoles frescos", "Caja y lazo", DELIVERY],
    image: "/real/v08.jpg", video: "/videos/real/v08.mp4",
  }),
  real({
    id: "real-v07", slug: "ramo-primavera-rosa", categorySlug: "flores",
    name: "Ramo Primavera Rosa", occasion: "Cumpleaños, mamá, abuela",
    description: "Rosas color durazno, margaritas blancas y flores fucsia en envoltura rosada. Fresco y romántico.",
    includes: ["Rosas durazno", "Margaritas", "Flores de acompañamiento", "Envoltura rosada", DELIVERY],
    image: "/real/v07.jpg", video: "/videos/real/v07.mp4",
  }),
  real({
    id: "real-v06", slug: "ramo-eterno-reina", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Reina", occasion: "Aniversario, cumpleaños de pareja, mamá",
    description: "Ramo de rosas eternas rojas con tiara, mariposas doradas y cinta personalizada. Para tratarla como una reina.",
    includes: ["Rosas eternas de satín", "Cinta personalizada", "Tiara y mariposas", DELIVERY],
    image: "/real/v06.jpg", video: "/videos/real/v06.mp4",
  }),
  real({
    id: "real-v16", slug: "canasta-aniversario-globo-dulces", categorySlug: "ramo-con-peluche",
    name: "Canasta Aniversario con Globo y Dulces", occasion: "Aniversario, sorpresa completa",
    description: "Canasta con peluche, dulces, flores y globo burbuja «Feliz Aniversario».",
    includes: ["Globo burbuja personalizado", "Peluche", "Dulces", "Flores", DELIVERY],
    image: "/real/v16.jpg", video: "/videos/real/v16.mp4",
  }),
  real({
    id: "real-v17", slug: "ramo-amor-clasico", categorySlug: "flores",
    name: "Ramo Amor Clásico", occasion: "Amor, aniversario, disculpas",
    description: "Rosas rojas frescas con claveles rosados en envoltura roja con borde dorado.",
    includes: ["Rosas rojas frescas", "Claveles rosados", "Envoltura roja", DELIVERY],
    image: "/real/v17.jpg", video: "/videos/real/v17.mp4",
  }),
  real({
    id: "real-v13", slug: "ramo-eterno-azul-campeon", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Azul Campeón", occasion: "Para él, cumpleaños de él, graduación de él",
    description: "Rosas eternas azules con mariposas doradas y autitos de colección. Un regalo diferente para él.",
    includes: ["Rosas eternas azules", "Autitos de colección", "Mariposas decorativas", DELIVERY],
    image: "/real/v13.jpg", video: "/videos/real/v13.mp4",
  }),
  real({
    id: "real-v11", slug: "ramo-eterno-heroe", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Héroe", occasion: "Para él, cumpleaños de él, papá",
    description: "Rosas eternas rojas y azules con peluche de superhéroe, mariposa dorada y cinta personalizada.",
    includes: ["Rosas eternas rojas y azules", "Peluche de superhéroe", "Cinta personalizada", DELIVERY],
    image: "/real/v11.jpg", video: "/videos/real/v11.mp4",
  }),
];


// Ramos reales nuevos (videos IMG_5422 a IMG_5483 del Drive, 16-12-2026).
// Se cargan en la base con su propia marca de carga, sin tocar los anteriores.
export const realProductsDic16: RealProduct[] = [
  real({
    id: "real-i5422", slug: "ramo-lirios-rosados", categorySlug: "flores",
    name: "Ramo Lirios Rosados", occasion: "Amor, cumpleaños, mamá",
    description: "Lirios rosados y rosas fucsia en envoltura rosada con lazo. Un ramo elegante y perfumado.",
    includes: ["Lirios rosados y rosas fucsia", "Envoltura rosada con lazo", "Aroma suave y elegante", DELIVERY],
    image: "/real/i5422.jpg", video: "/videos/real/i5422.mp4",
  }),
  real({
    id: "real-i5423", slug: "canasta-pasion-rosas-lirios", categorySlug: "flores",
    name: "Canasta Pasión", occasion: "Aniversario, amor, ocasión especial",
    description: "Canasta con asa llena de rosas rojas, lirios y astromelias, con un gran lazo rojo. Ideal para aniversarios.",
    includes: ["Rosas rojas, lirios y astromelias", "Canasta con asa y gran lazo rojo", "Ideal para aniversarios", DELIVERY],
    image: "/real/i5423.jpg", video: "/videos/real/i5423.mp4",
  }),
  real({
    id: "real-i5424", slug: "ramo-eterno-graduado-dorado", categorySlug: "graduaciones",
    name: "Ramo Eterno Graduado Dorado", occasion: "Graduación, promoción",
    description: "Rosas eternas amarillas de satén con un osito graduado de toga y birrete. Un recuerdo que no se marchita.",
    includes: ["Rosas eternas amarillas de satén", "Osito graduado con toga y birrete", "Un recuerdo que no se marchita", DELIVERY],
    image: "/real/i5424.jpg", video: "/videos/real/i5424.mp4",
  }),
  real({
    id: "real-i5426", slug: "ramo-eterno-pinguino-rojo", categorySlug: "ramo-con-peluche",
    name: "Ramo Eterno Pingüino Rojo", occasion: "Ternura, novios, cumpleaños",
    description: "Rosas eternas rojas de satén con un pingüino de peluche. Dulce y duradero.",
    includes: ["Rosas eternas rojas de satén", "Pingüino de peluche con gorrito", DELIVERY],
    image: "/real/i5426.jpg", video: "/videos/real/i5426.mp4",
  }),
  real({
    id: "real-i5427", slug: "ramo-ovejita-tierna", categorySlug: "ramo-con-peluche",
    name: "Ramo Ovejita Tierna", occasion: "Ternura, cumpleaños, amiga, recién nacido",
    description: "Una ovejita de peluche muy suave rodeada de rosas rosadas, en envoltura roja y rosada.",
    includes: ["Ovejita de peluche suave", "Rosas rosadas a su alrededor", "Envoltura roja y rosada", DELIVERY],
    image: "/real/i5427.jpg", video: "/videos/real/i5427.mp4",
  }),
  real({
    id: "real-i5464", slug: "ramo-graduacion-pinguino-girasol", categorySlug: "graduaciones",
    name: "Ramo Graduación Pingüino", occasion: "Graduación, promoción",
    description: "Pingüino graduado de peluche con girasol, rosas amarillas y astromelias en envoltura blanca.",
    includes: ["Pingüino graduado de peluche", "Girasol y rosas amarillas", "Astromelias y envoltura blanca", DELIVERY],
    image: "/real/i5464.jpg", video: "/videos/real/i5464.mp4",
  }),
  real({
    id: "real-i5465", slug: "ramo-graduada-osita-rosa", categorySlug: "graduaciones",
    name: "Ramo Graduada Osita Rosa", occasion: "Graduación de ella",
    description: "Osita graduada de vestido rosa con girasol, rosas amarillas y astromelias rosadas.",
    includes: ["Osita graduada de vestido rosa", "Girasol y rosas amarillas", "Astromelias rosadas", DELIVERY],
    image: "/real/i5465.jpg", video: "/videos/real/i5465.mp4",
  }),
  real({
    id: "real-i5466", slug: "ramo-rojo-clasico-mini-rosas", categorySlug: "flores",
    name: "Ramo Rojo Clásico", occasion: "Amor, aniversario",
    description: "Rosas rojas y mini rosas con gypsophila y flores de temporada, en envoltura roja con lazo.",
    includes: ["Rosas rojas y mini rosas", "Gypsophila y flores de temporada", "Envoltura roja con lazo", DELIVERY],
    image: "/real/i5466.jpg", video: "/videos/real/i5466.mp4",
  }),
  real({
    id: "real-i5467", slug: "ramo-graduacion-osito-girasoles", categorySlug: "graduaciones",
    name: "Ramo Graduación Osito y Girasoles", occasion: "Graduación, promoción",
    description: "Osito graduado con lentes, tres girasoles y lirios amarillos en envoltura amarilla.",
    includes: ["Osito graduado con lentes", "Tres girasoles y lirios amarillos", "Envoltura amarilla", DELIVERY],
    image: "/real/i5467.jpg", video: "/videos/real/i5467.mp4",
  }),
  real({
    id: "real-i5468", slug: "ramo-cielo-azul", categorySlug: "flores",
    name: "Ramo Cielo Azul", occasion: "Amor, cumpleaños, para él, Navidad",
    description: "Rosas azules en conos alrededor de un girasol, con astromelias blancas. Diferente y llamativo.",
    includes: ["Rosas azules en conos", "Girasol al centro", "Astromelias blancas", DELIVERY],
    image: "/real/i5468.jpg", video: "/videos/real/i5468.mp4",
  }),
  real({
    id: "real-i5469", slug: "ramo-lila-girasol", categorySlug: "flores",
    name: "Ramo Lila y Girasol", occasion: "Amor, cumpleaños, amiga, Navidad",
    description: "Rosas rosadas en conos lila con un girasol al centro y astromelias blancas.",
    includes: ["Rosas rosadas en conos lila", "Girasol al centro", "Astromelias blancas", DELIVERY],
    image: "/real/i5469.jpg", video: "/videos/real/i5469.mp4",
  }),
  real({
    id: "real-i5470", slug: "ramo-girasol-rosas-rojas", categorySlug: "flores",
    name: "Ramo Girasol y Rosas Rojas", occasion: "Amor, cumpleaños, aniversario, Navidad",
    description: "Rosas rojas en conos con un girasol al centro y astromelias rosadas.",
    includes: ["Rosas rojas en conos", "Girasol al centro", "Astromelias rosadas", DELIVERY],
    image: "/real/i5470.jpg", video: "/videos/real/i5470.mp4",
  }),
  real({
    id: "real-i5471", slug: "ramo-sol-y-oro", categorySlug: "flores",
    name: "Ramo Sol y Oro", occasion: "Amistad, gracias, cumpleaños, recuperación, Navidad",
    description: "Rosas amarillas en conos con un girasol al centro y astromelias blancas. Pura alegría.",
    includes: ["Rosas amarillas en conos", "Girasol al centro", "Astromelias blancas", DELIVERY],
    image: "/real/i5471.jpg", video: "/videos/real/i5471.mp4",
  }),
  real({
    id: "real-i5472", slug: "ramo-girasoles-mariposa", categorySlug: "flores",
    name: "Ramo Girasoles Mariposa", occasion: "Cumpleaños, gracias, graduación, Navidad",
    description: "Un gran ramo de girasoles frescos con mariposas doradas, en envoltura roja elegante.",
    includes: ["Muchos girasoles frescos", "Mariposas doradas decorativas", "Envoltura roja elegante", DELIVERY],
    image: "/real/i5472.jpg", video: "/videos/real/i5472.mp4",
  }),
  real({
    id: "real-i5473", slug: "ramo-girasoles-rosas-rojas-premium", categorySlug: "flores",
    name: "Ramo Girasoles y Rosas Premium", occasion: "Amor, aniversario, cumpleaños, Navidad",
    description: "Girasoles y rosas rojas con astromelias y flores de temporada, en envoltura roja con lazo.",
    includes: ["Girasoles y rosas rojas", "Astromelias y flores de temporada", "Envoltura roja con lazo", DELIVERY],
    image: "/real/i5473.jpg", video: "/videos/real/i5473.mp4",
  }),
  real({
    id: "real-i5474", slug: "ramo-girasoles-fucsia", categorySlug: "flores",
    name: "Ramo Girasoles Fucsia", occasion: "Cumpleaños, amiga, mamá, Navidad",
    description: "Girasoles y rosas fucsia con flores moradas de temporada, en envoltura rosada.",
    includes: ["Girasoles y rosas fucsia", "Flores moradas de temporada", "Envoltura rosada", DELIVERY],
    image: "/real/i5474.jpg", video: "/videos/real/i5474.mp4",
  }),
  real({
    id: "real-i5475", slug: "ramo-rosas-rojas-girasol", categorySlug: "flores",
    name: "Ramo Rosas Rojas y Girasol", occasion: "Amor, aniversario, Navidad",
    description: "Rosas rojas abundantes con un girasol y astromelias, en envoltura roja.",
    includes: ["Rosas rojas abundantes", "Girasol y astromelias", "Envoltura roja", DELIVERY],
    image: "/real/i5475.jpg", video: "/videos/real/i5475.mp4",
  }),
  real({
    id: "real-i5476", slug: "ramo-romance-rosa", categorySlug: "flores",
    name: "Ramo Romance Rosa", occasion: "Amor, aniversario, cumpleaños de pareja",
    description: "Rosas rojas y rosadas con lirio rosado y gypsophila, en envoltura rosada con lazo.",
    includes: ["Rosas rojas y rosadas", "Lirio rosado y gypsophila", "Envoltura rosada con lazo", DELIVERY],
    image: "/real/i5476.jpg", video: "/videos/real/i5476.mp4",
  }),
  real({
    id: "real-i5477", slug: "bolso-floral-primavera", categorySlug: "flores",
    name: "Bolso Floral Primavera", occasion: "Cumpleaños, mamá, ocasión especial",
    description: "Bolso lila con asas lleno de lirios blancos y amarillos, girasoles y rosas rosadas.",
    includes: ["Lirios blancos y amarillos", "Girasoles y rosas rosadas", "Bolso lila con asas", DELIVERY],
    image: "/real/i5477.jpg", video: "/videos/real/i5477.mp4",
  }),
  real({
    id: "real-i5478", slug: "bolso-rosas-rojas", categorySlug: "flores",
    name: "Bolso de Rosas Rojas", occasion: "Amor, aniversario",
    description: "Bolso lila con asas lleno de rosas rojas frescas y flores de temporada.",
    includes: ["Rosas rojas frescas", "Flores de temporada", "Bolso lila con asas", DELIVERY],
    image: "/real/i5478.jpg", video: "/videos/real/i5478.mp4",
  }),
  real({
    id: "real-i5479", slug: "box-graduado-snacks-globo", categorySlug: "graduaciones",
    name: "Box Graduado con Snacks", occasion: "Graduación, promoción",
    description: "Box de graduación con globo de Graduado, osito graduado, snacks y rosas eternas amarillas.",
    includes: ["Globo de Graduado", "Osito graduado y snacks", "Rosas eternas amarillas", DELIVERY],
    image: "/real/i5479.jpg", video: "/videos/real/i5479.mp4",
  }),
  real({
    id: "real-i5480", slug: "ramo-fucsia-girasoles-grande", categorySlug: "flores",
    name: "Ramo Fucsia y Girasoles", occasion: "Cumpleaños, amor, mamá, Navidad",
    description: "Ramo grande de rosas fucsia en conos, girasoles y lirio rosado.",
    includes: ["Rosas fucsia en conos", "Girasoles y lirio rosado", "Tamaño grande", DELIVERY],
    image: "/real/i5480.jpg", video: "/videos/real/i5480.mp4",
  }),
  real({
    id: "real-i5481", slug: "ramo-lirios-amarillos-rosas", categorySlug: "flores",
    name: "Ramo Lirios Amarillos", occasion: "Cumpleaños, gracias, mamá",
    description: "Lirios amarillos, rosas rojas y astromelias en envoltura roja.",
    includes: ["Lirios amarillos y rosas rojas", "Astromelias", "Envoltura roja", DELIVERY],
    image: "/real/i5481.jpg", video: "/videos/real/i5481.mp4",
  }),
  real({
    id: "real-i5482", slug: "ramo-rojo-gran-gala", categorySlug: "flores",
    name: "Ramo Rojo Gran Gala", occasion: "Aniversario, pedida, gran sorpresa, Navidad",
    description: "Rosas rojas en conos sobre una fila de girasoles, con astromelias. Nuestro ramo más impactante.",
    includes: ["Rosas rojas en conos", "Fila de girasoles", "Astromelias y envoltura roja", DELIVERY],
    image: "/real/i5482.jpg", video: "/videos/real/i5482.mp4",
  }),
  real({
    id: "real-i5483", slug: "ramo-lavanda", categorySlug: "flores",
    name: "Ramo Lavanda", occasion: "Amor, cumpleaños, amiga",
    description: "Rosas lilas y blancas en conos con girasoles y lirio rosado, en envoltura lila.",
    includes: ["Rosas lilas y blancas en conos", "Girasoles y lirio rosado", "Envoltura lila", DELIVERY],
    image: "/real/i5483.jpg", video: "/videos/real/i5483.mp4",
  }),
];

// 22 dic (darcy): ramo de lanzamiento, solo 20 unidades.
export const realProductsDic22: RealProduct[] = [
  real({
    id: "real-r20", slug: "ramo-20-rosas-rojas", categorySlug: "flores",
    name: "Ramo 20 Rosas Rojas", occasion: "Amor, aniversario, Navidad, pedida, reconciliación",
    description: "20 rosas rojas naturales y totalmente frescas, con gypsophila y envoltura roja con borde dorado. Lleva su dedicatoria impresa. Edición de lanzamiento: solo 20 ramos.",
    includes: ["20 rosas rojas naturales y frescas", "Gypsophila (velo de novia)", "Envoltura roja con borde dorado", "Dedicatoria impresa", "Entrega en Cusco el mismo día"],
    image: "/real/ramo-20-rosas-rojas.jpg",
    badge: "Edición limitada",
    price: 79.9,
    stock: 20,
  }),
];

export const realProductsDic23: RealProduct[] = [
  real({
    id: "real-g7", slug: "caja-7-girasoles-osito-graduado", categorySlug: "graduaciones",
    name: "Caja 7 Girasoles con Osito Graduado", occasion: "Graduación, logro, felicitación",
    description: "Caja con 7 girasoles frescos y un osito graduado con birrete, lentes y diploma. Sin el osito cuesta S/ 79,90: pídelo por WhatsApp.",
    includes: ["7 girasoles frescos", "Osito graduado de peluche", "Caja negra", "Entrega en Cusco el mismo día, con tarjeta de dedicatoria"],
    image: "/real/caja-7-girasoles-osito-graduado.jpg",
    badge: "Nuevo",
    price: 99.9,
  }),
];

export const realProductsDic24: RealProduct[] = [
  real({
    id: "real-f24", slug: "ramo-rosas-girasoles-ferrero", categorySlug: "flores",
    name: "Ramo Rosas, Girasoles y Ferrero", occasion: "Amor, cumpleaños, aniversario, sorpresa",
    description: "Rosas rojas en conos dorados, girasoles y astromelias, con una caja de Ferrero Rocher. Flores y chocolate en un solo regalo.",
    includes: ["Rosas rojas", "3 girasoles", "Astromelias", "Caja de Ferrero Rocher", "Entrega en Cusco, con tarjeta de dedicatoria"],
    image: "/real/ramo-rosas-girasoles-ferrero.jpg",
    badge: "Nuevo",
    price: 109, // darcy, 26 dic
  }),
];

export const realProductsDic26: RealProduct[] = [
  real({
    id: "real-g26", slug: "ramo-girasol-radiante", categorySlug: "flores",
    name: "Ramo Girasol Radiante", occasion: "Amor, cumpleaños, aniversario, sorpresa",
    description: "Un girasol al centro, rodeado de astromelias y florecitas moradas, en papel coreano rojo con borde dorado.",
    includes: ["1 girasol", "Astromelias", "Florecitas moradas", "Entrega en Cusco, con tarjeta de dedicatoria"],
    image: "/real/ramo-girasol-radiante.jpg",
    badge: "Nuevo",
    price: 29.9, // darcy, 26 dic
  }),
];

export const realProductsDic27: RealProduct[] = [
  real({
    id: "real-f27", slug: "ramo-20-rosas-chocolate-peluche", categorySlug: "flores",
    name: "Ramo 20 Rosas con Chocolate y Peluche", occasion: "Amor, aniversario, declaración, sorpresa",
    description: "20 rosas rojas naturales con gypsophila, chocolate y un peluche con corazón «Te Amo». Un regalo premium para la persona especial en tu vida.",
    includes: ["20 rosas rojas naturales", "Gypsophila (nube)", "Chocolate", "Peluche con corazón «Te Amo»", "Papel coreano y cinta", "Entrega en Cusco, con tarjeta de dedicatoria"],
    image: "/real/ramo-20-rosas-chocolate-peluche.jpg",
    badge: "Nuevo",
    price: 149.9, // darcy, 27 dic
  }),
];

// Segunda carga del 27 dic (la clave de la primera ya se aplicó en la base).
export const realProductsDic27b: RealProduct[] = [
  real({
    id: "real-p27", slug: "ramo-premium-50-rosas-corona", categorySlug: "flores",
    name: "Corona de Princesa", occasion: "Declaración, aniversario, pedir perdón, matrimonio",
    description: "50 rosas en dos tonos, rosa palo y blanco, con corona de princesa dorada, mariposas doradas, cinta rosada con escarcha y gypsophila alrededor. Decorado con amor: ideal para declarar tu amor, un aniversario, pedir perdón o pedir matrimonio.",
    includes: ["50 rosas naturales en dos tonos (rosa palo y blanco)", "Corona de princesa dorada", "2 mariposas doradas", "Cinta rosada con escarcha", "Gypsophila (nube) alrededor", "Papel coreano y lazo", "Entrega en Cusco, con tarjeta de dedicatoria"],
    image: "/real/ramo-premium-50-rosas-corona.jpg",
    badge: "Nuevo",
    price: 249.9, // darcy, 27 dic
  }),
];

export const realProductsWithVideo = [...realProductsDic27b, ...realProductsDic27, ...realProductsDic26, ...realProductsDic24, ...realProductsDic23, ...realProductsDic22, ...realProductsDic16, ...realProducts].filter((p) => p.video);
