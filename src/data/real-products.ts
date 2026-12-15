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
    name: "Ramo Sol de Cusco", occasion: "Cumpleaños y aniversario",
    description: "Gran ramo de girasoles frescos con toques de gypsophila, envuelto a mano en papel rosado. Pura alegría para celebrar a alguien especial.",
    includes: ["Girasoles frescos", "Gypsophila (nube)", "Envoltura en papel premium y lazo", DELIVERY],
    image: "/real/v04.jpg", video: "/videos/real/v04.mp4",
  }),
  real({
    id: "real-v15", slug: "ramo-rosas-rojas-gala", categorySlug: "flores",
    name: "Ramo Rosas Rojas Gala", occasion: "Amor y aniversario",
    description: "Rosas rojas frescas rodeadas de gypsophila y envueltas en papel negro de lujo. El clásico que nunca falla para decir te amo.",
    includes: ["Rosas rojas frescas", "Corona de gypsophila", "Envoltura negra de lujo", DELIVERY],
    image: "/real/v15.jpg", video: "/videos/real/v15.mp4",
  }),
  real({
    id: "real-v12", slug: "ramo-pinguino-enamorado", categorySlug: "ramo-con-peluche",
    name: "Ramo Pingüino Enamorado", occasion: "Cumpleaños y amistad",
    description: "Tierno pingüino de peluche entre rosas rojas, margaritas y flores lilas, en envoltura lila. Un detalle que saca sonrisas.",
    includes: ["Peluche de pingüino", "Rosas rojas y margaritas", "Flores de relleno lilas", "Envoltura lila con lazo", DELIVERY],
    image: "/real/v12.jpg", video: "/videos/real/v12.mp4",
  }),
  real({
    id: "real-v03", slug: "ramo-eterno-cumpleanos-rojo", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Cumpleaños Rojo", occasion: "Cumpleaños",
    description: "Ramo de rosas eternas rojas con corona dorada, mariposas y cinta personalizada de cumpleaños. No se marchita: un recuerdo para siempre.",
    includes: ["Rosas eternas de satín", "Cinta personalizada", "Corona y mariposas decorativas", DELIVERY],
    image: "/real/v03.jpg", video: "/videos/real/v03.mp4",
  }),
  real({
    id: "real-v09", slug: "caja-girasoles-del-graduado", categorySlug: "graduaciones",
    name: "Caja Girasoles del Graduado", occasion: "Graduación",
    description: "Caja de girasoles frescos con osito graduado de birrete y lazo rosado. Ideal para celebrar su logro.",
    includes: ["Girasoles frescos", "Osito graduado", "Caja y lazo", DELIVERY],
    image: "/real/v09.jpg", video: "/videos/real/v09.mp4",
  }),
  real({
    id: "real-img5428", slug: "ramo-graduacion-pinguino-feliz", categorySlug: "graduaciones",
    name: "Ramo Graduación Pingüino Feliz", occasion: "Graduación",
    description: "Ramo de girasoles, lirios amarillos y astromelias con un pingüino graduado de peluche, envuelto en papel amarillo.",
    includes: ["Pingüino graduado de peluche", "Girasoles y lirios", "Astromelias", "Envoltura amarilla", DELIVERY],
    image: "/real/img5428.jpg",
  }),
  real({
    id: "real-v10", slug: "ramo-dulce-encanto", categorySlug: "flores",
    name: "Ramo Dulce Encanto", occasion: "Cumpleaños y te quiero",
    description: "Rosas rosadas y blancas con gypsophila, en envoltura blanca con borde dorado. Delicado y elegante.",
    includes: ["Rosas rosadas y blancas", "Gypsophila", "Envoltura blanca y dorada", DELIVERY],
    image: "/real/v10.jpg", video: "/videos/real/v10.mp4",
  }),
  real({
    id: "real-v14", slug: "ramo-eterno-quieres-ser-mi-novia", categorySlug: "rosas-eternas",
    name: "Ramo Eterno ¿Quieres ser mi novia?", occasion: "Declaración de amor",
    description: "Rosas eternas en tonos rosados y fucsia con tiara, mariposas y la cinta «¿Quieres ser mi novia?». Para una pregunta inolvidable.",
    includes: ["Rosas eternas de satín", "Cinta personalizada", "Tiara y mariposas", DELIVERY],
    image: "/real/v14.jpg", video: "/videos/real/v14.mp4",
  }),
  real({
    id: "real-v08", slug: "caja-sol-radiante", categorySlug: "flores",
    name: "Caja Sol Radiante", occasion: "Amistad y gracias",
    description: "Caja con girasoles frescos y lazo rosado. Un detalle luminoso para agradecer o alegrar el día.",
    includes: ["Girasoles frescos", "Caja y lazo", DELIVERY],
    image: "/real/v08.jpg", video: "/videos/real/v08.mp4",
  }),
  real({
    id: "real-v07", slug: "ramo-primavera-rosa", categorySlug: "flores",
    name: "Ramo Primavera Rosa", occasion: "Cumpleaños y Día de la Madre",
    description: "Rosas color durazno, margaritas blancas y flores fucsia en envoltura rosada. Fresco y romántico.",
    includes: ["Rosas durazno", "Margaritas", "Flores de acompañamiento", "Envoltura rosada", DELIVERY],
    image: "/real/v07.jpg", video: "/videos/real/v07.mp4",
  }),
  real({
    id: "real-v06", slug: "ramo-eterno-reina", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Reina", occasion: "Aniversario",
    description: "Ramo de rosas eternas rojas con tiara, mariposas doradas y cinta personalizada. Para tratarla como una reina.",
    includes: ["Rosas eternas de satín", "Cinta personalizada", "Tiara y mariposas", DELIVERY],
    image: "/real/v06.jpg", video: "/videos/real/v06.mp4",
  }),
  real({
    id: "real-v16", slug: "canasta-aniversario-globo-dulces", categorySlug: "ramo-con-peluche",
    name: "Canasta Aniversario con Globo y Dulces", occasion: "Aniversario",
    description: "Canasta con peluche, chocolates y dulces, flores y globo burbuja «Feliz Aniversario».",
    includes: ["Globo burbuja personalizado", "Peluche", "Chocolates y dulces", "Flores", DELIVERY],
    image: "/real/v16.jpg", video: "/videos/real/v16.mp4",
  }),
  real({
    id: "real-v17", slug: "ramo-amor-clasico", categorySlug: "flores",
    name: "Ramo Amor Clásico", occasion: "Amor",
    description: "Rosas rojas frescas con claveles rosados en envoltura roja con borde dorado.",
    includes: ["Rosas rojas frescas", "Claveles rosados", "Envoltura roja", DELIVERY],
    image: "/real/v17.jpg", video: "/videos/real/v17.mp4",
  }),
  real({
    id: "real-v13", slug: "ramo-eterno-azul-campeon", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Azul Campeón", occasion: "Para él",
    description: "Rosas eternas azules con mariposas doradas y autitos de colección. Un regalo diferente para él.",
    includes: ["Rosas eternas azules", "Autitos de colección", "Mariposas decorativas", DELIVERY],
    image: "/real/v13.jpg", video: "/videos/real/v13.mp4",
  }),
  real({
    id: "real-v11", slug: "ramo-eterno-heroe", categorySlug: "rosas-eternas",
    name: "Ramo Eterno Héroe", occasion: "Para él",
    description: "Rosas eternas rojas y azules con peluche de superhéroe, mariposa dorada y cinta personalizada.",
    includes: ["Rosas eternas rojas y azules", "Peluche de superhéroe", "Cinta personalizada", DELIVERY],
    image: "/real/v11.jpg", video: "/videos/real/v11.mp4",
  }),
];

export const realProductsWithVideo = realProducts.filter((p) => p.video);
