export type Category = {
  slug: string;
  name: string;
  tagline: string;
  emoji: string;
};

export type Product = {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  description: string;
  includes: string[];
  price: number;
  compareAtPrice?: number;
  emoji: string;
  image?: string;
  badge?: "Nuevo" | "Más pedido" | "Edición limitada";
};

export const categories: Category[] = [
  {
    slug: "flores",
    name: "Flores",
    tagline: "Ramos y arreglos para decir lo que sientes",
    emoji: "🌸",
  },
  {
    slug: "graduaciones",
    name: "Graduaciones",
    tagline: "Detalles para celebrar cada logro",
    emoji: "🎓",
  },
  {
    slug: "navidad",
    name: "Navidad",
    tagline: "Cestas y detalles para celebrar en familia",
    emoji: "🎄",
  },
  {
    slug: "ramo-con-peluche",
    name: "Ramo con Peluche",
    tagline: "Flores acompañadas de un tierno peluche",
    emoji: "🧸",
  },
  {
    slug: "rosas-eternas",
    name: "Rosas Eternas",
    tagline: "Rosas que no se marchitan, para siempre",
    emoji: "👑",
  },
];

export const products: Product[] = [
  // Flores
  {
    id: "f1",
    slug: "ramo-corazon-de-rosas-rojas",
    categorySlug: "flores",
    name: "Ramo Corazón de Rosas Rojas",
    description:
      "Rosas rojas frescas en un arreglo clásico para expresar amor y gratitud, envueltas a mano con papel premium.",
    includes: [
      "12 rosas rojas frescas",
      "Follaje verde de acompañamiento",
      "Envoltura en papel premium",
      "Lazo decorativo",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 130,
    emoji: "🌹",
    badge: "Más pedido",
  },
  {
    id: "f2",
    slug: "box-floral-luna-rosa",
    categorySlug: "flores",
    name: "Box Floral Luna Rosa",
    description:
      "Caja redonda con rosas y flores de temporada en tonos rosados, lista para decorar cualquier espacio.",
    includes: [
      "Caja floral redonda",
      "Rosas y flores de temporada en tonos rosados",
      "Espuma floral para mayor duración",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 115,
    emoji: "🌷",
  },
  {
    id: "f3",
    slug: "bolso-floral-girasol-alegre",
    categorySlug: "flores",
    name: "Bolso Floral Girasol Alegre",
    description:
      "Girasoles vibrantes presentados en un bolso floral, ideal para alegrar el día de alguien especial.",
    includes: [
      "Bolso floral decorativo",
      "6 girasoles frescos",
      "Follaje y flores de relleno",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 140,
    emoji: "🌻",
  },
  {
    id: "f4",
    slug: "ramo-campo-andino",
    categorySlug: "flores",
    name: "Ramo Campo Andino",
    description:
      "Lirios y flores de campo combinados en un arreglo cálido y natural, inspirado en los paisajes de Cusco.",
    includes: [
      "Lirios y flores de campo de temporada",
      "Follaje natural",
      "Envoltura en papel kraft",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 125,
    emoji: "💮",
  },
  {
    id: "f5",
    slug: "canasta-primavera-cusquena",
    categorySlug: "flores",
    name: "Canasta Primavera Cusqueña",
    description:
      "Canasta tejida con flores variadas de la estación, fresca y abundante, ideal para un regalo con presencia.",
    includes: [
      "Canasta tejida reutilizable",
      "Flores variadas de temporada",
      "Follaje de acompañamiento",
      "Lazo decorativo y tarjeta de dedicatoria",
    ],
    price: 165,
    emoji: "🧺",
  },
  {
    id: "f6",
    slug: "ramo-buchon-de-margaritas-xl",
    categorySlug: "flores",
    name: "Ramo Buchón de Margaritas XL",
    description:
      "Un ramo grande y lleno de margaritas blancas, perfecto para causar impacto en cualquier celebración.",
    includes: [
      "20 margaritas blancas frescas",
      "Follaje abundante",
      "Envoltura buchón en papel premium",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 155,
    emoji: "🌼",
  },
  {
    id: "f7",
    slug: "orquidea-elegante-en-maceta",
    categorySlug: "flores",
    name: "Orquídea Elegante en Maceta",
    description:
      "Orquídea Phalaenopsis en maceta decorativa, un regalo elegante que dura semanas y embellece cualquier ambiente.",
    includes: [
      "1 orquídea Phalaenopsis",
      "Maceta decorativa",
      "Guía breve de cuidados",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 145,
    emoji: "🪴",
  },
  {
    id: "f8",
    slug: "pack-flores-y-chocolates",
    categorySlug: "flores",
    name: "Pack Flores y Chocolates",
    description:
      "Ramo de temporada acompañado de una selección de chocolates finos, para endulzar el momento.",
    includes: [
      "Ramo de flores de temporada",
      "Caja de chocolates finos surtidos",
      "Lazo decorativo",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 175,
    emoji: "🍫",
    badge: "Nuevo",
  },
  {
    id: "f9",
    slug: "caja-6-rosas-premium",
    categorySlug: "flores",
    name: "Caja 6 Rosas Premium",
    description:
      "Perfecto para recordar por siempre un momento especial. Nuestra caja ha sido diseñada exclusivamente para decirle lo mucho que te importa y que ella/él es tu flor favorita.",
    includes: [
      "Caja rectangular Detalles Cusco",
      "6 rosas rojas frescas",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 89.99,
    emoji: "🌹",
    image: "/products/caja-6-rosas-premium.png",
  },
  {
    id: "f10",
    slug: "girasoles-romance-premium",
    categorySlug: "flores",
    name: "Girasoles Romance Premium",
    description:
      "12 girasoles seleccionados y cuidados perfectamente para sorprender a la persona que más amas. Se convertirá en un detalle que jamás olvidará.",
    includes: [
      "12 girasoles frescos",
      "Follaje verde",
      "Papel coreano para flores",
      "Tarjeta de cuidado de flores",
      "Sachet de preservante de flores",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 150,
    emoji: "🌻",
    image: "/products/girasoles-romance-premium.png",
    badge: "Más pedido",
  },
  {
    id: "f11",
    slug: "girasoles-ternura-premium",
    categorySlug: "flores",
    name: "Girasoles Ternura Premium",
    description:
      "Un ramo más compacto de 5 girasoles frescos, ideal para un detalle tierno y cercano en cualquier ocasión.",
    includes: [
      "5 girasoles frescos",
      "Flores blancas de relleno",
      "Follaje verde",
      "Etiqueta Detalles Cusco",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 95,
    emoji: "🌻",
    image: "/products/girasoles-ternura-premium.png",
  },
  {
    id: "f12",
    slug: "ramo-encanto-premium",
    categorySlug: "flores",
    name: "Ramo Encanto Premium",
    description:
      "Ramo premium de 16 rosas rojas en técnica espiral, acompañado de follaje verde formando un elegante arreglo. Ideal para sorprender a esa persona especial.",
    includes: [
      "16 rosas rojas",
      "Follaje verde",
      "Papel decorativo para flores",
      "Lazo decorativo",
      "Tarjeta de cuidados",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 99.99,
    emoji: "🌹",
    image: "/products/ramo-encanto-premium.png",
  },
  {
    id: "f13",
    slug: "ramo-pasion-premium",
    categorySlug: "flores",
    name: "Ramo Pasión Premium",
    description:
      "20 rosas rojas muy especiales para regalar a esa persona especial, en un arreglo abundante y elegante.",
    includes: [
      "20 rosas rojas",
      "Follaje verde",
      "Papel decorativo para flores",
      "Preservante de flores",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 119.99,
    emoji: "🌹",
    image: "/products/ramo-pasion-premium.png",
  },
  {
    id: "f14",
    slug: "ramo-suspiro-premium",
    categorySlug: "flores",
    name: "Ramo Suspiro Premium",
    description:
      "Ramo premium de 20 rosas fucsia, ideal para quien ama el color rosado. Diseño romántico para sorprender a esa persona especial.",
    includes: [
      "20 rosas fucsia",
      "Claveles rosado y fucsia",
      "Statice",
      "Follaje verde",
      "Papel decorativo para flores",
      "Lazo decorativo",
      "Tarjeta de cuidados",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 119.99,
    emoji: "🌸",
    image: "/products/ramo-suspiro-premium.png",
    badge: "Edición limitada",
  },
  {
    id: "f15",
    slug: "ramo-eterno-princesa",
    categorySlug: "rosas-eternas",
    name: "Ramo Eterno Princesa",
    description:
      "Rosas eternas rojas (no se marchitan) con corona dorada, lazo negro y detalle de mariposas, para hacerla sentir una princesa.",
    includes: [
      "Rosas eternas rojas (material satinado, no se marchitan)",
      "Corona decorativa dorada",
      "Mariposas decorativas doradas",
      "Cinta con dedicatoria personalizable",
      "Envoltura premium con lazo",
    ],
    price: 169,
    emoji: "👑",
    image: "/products/ramo-eterno-princesa.png",
    badge: "Edición limitada",
  },
  {
    id: "f16",
    slug: "ramo-eterno-happy-birthday",
    categorySlug: "rosas-eternas",
    name: "Ramo Eterno Happy Birthday",
    description:
      "Rosas eternas en tonos rosa y blanco con corona dorada y cinta 'Happy Birthday', un regalo que dura para siempre.",
    includes: [
      "Rosas eternas rosa y blanco (no se marchitan)",
      "Corona decorativa dorada",
      "Mariposas decorativas doradas",
      "Cinta 'Happy Birthday'",
      "Envoltura premium con lazo",
    ],
    price: 169,
    emoji: "🎂",
    image: "/products/ramo-eterno-happy-birthday.png",
  },
  {
    id: "f17",
    slug: "ramo-eterno-feliz-aniversario",
    categorySlug: "rosas-eternas",
    name: "Ramo Eterno Feliz Aniversario",
    description:
      "Rosas eternas rosadas con corona dorada y cinta 'Feliz Aniversario', para celebrar el amor que perdura.",
    includes: [
      "Rosas eternas rosadas (no se marchitan)",
      "Corona decorativa dorada",
      "Mariposa decorativa dorada",
      "Cinta 'Feliz Aniversario'",
      "Envoltura premium con lazo",
    ],
    price: 169,
    emoji: "💞",
    image: "/products/ramo-eterno-feliz-aniversario.png",
  },
  {
    id: "f18",
    slug: "ramo-eterno-te-quiero-mucho",
    categorySlug: "rosas-eternas",
    name: "Ramo Eterno Te Quiero Mucho",
    description:
      "Rosas eternas amarillas con corona dorada y cinta 'Te Quiero Mucho', un gesto vibrante que no se marchita.",
    includes: [
      "Rosas eternas amarillas (no se marchitan)",
      "Corona decorativa dorada",
      "Cinta 'Te Quiero Mucho'",
      "Envoltura premium con lazo",
    ],
    price: 169,
    emoji: "💛",
    image: "/products/ramo-eterno-te-quiero-mucho.png",
    badge: "Nuevo",
  },
  {
    id: "f19",
    slug: "triptico-floral-girasoles",
    categorySlug: "flores",
    name: "Tríptico Floral de Girasoles",
    description:
      "Ramo de 3 girasoles frescos con flor de nube y follaje verde, en una presentación compacta y luminosa.",
    includes: [
      "3 girasoles frescos",
      "Flor de nube (baby's breath)",
      "Follaje verde y hojas de té",
      "Envoltura con lazo",
      "Etiqueta Detalles Cusco",
    ],
    price: 85,
    emoji: "🌻",
    image: "/products/triptico-floral-girasoles.png",
  },

  {
    id: "r8",
    slug: "caja-floral-6-rosas-rosadas",
    categorySlug: "flores",
    name: "Caja Floral 6 Rosas Rosadas",
    description:
      "Caja floral con 6 rosas rosadas frescas, un clásico delicado para decir algo especial sin necesidad de palabras.",
    includes: [
      "Caja rectangular Detalles Cusco",
      "6 rosas rosadas frescas",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 89.99,
    emoji: "🌷",
    image: "/products/caja-floral-6-rosas-rosadas.png",
  },
  {
    id: "r9",
    slug: "caja-floral-6-rosas-multicolor",
    categorySlug: "flores",
    name: "Caja Floral 6 Rosas Multicolor",
    description:
      "Caja floral con 6 rosas de colores variados, perfecta para quien quiere alegrar el día con un toque vibrante y distinto.",
    includes: [
      "Caja rectangular Detalles Cusco",
      "6 rosas de colores surtidos",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 89.99,
    emoji: "🌈",
    image: "/products/caja-floral-6-rosas-multicolor.png",
    badge: "Nuevo",
  },
  {
    id: "r10",
    slug: "caja-floral-6-rosas-blancas",
    categorySlug: "flores",
    name: "Caja Floral 6 Rosas Blancas",
    description:
      "Caja floral con 6 rosas blancas frescas, elegantes y atemporales, ideales para cualquier ocasión especial.",
    includes: [
      "Caja rectangular Detalles Cusco",
      "6 rosas blancas frescas",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 89.99,
    emoji: "🤍",
    image: "/products/caja-floral-6-rosas-blancas.png",
  },
  {
    id: "r11",
    slug: "ramo-panda-girasoles",
    categorySlug: "ramo-con-peluche",
    name: "Ramo Panda y Girasoles",
    description:
      "Un peluche de panda abrazado por rosas rojas, girasoles y astromelias: tierno y alegre a la vez.",
    includes: [
      "Peluche de panda con suéter",
      "Rosas rojas y girasoles frescos",
      "Astromelias de temporada",
      "Canasta de madera",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 175,
    emoji: "🐼",
    image: "/products/ramo-panda-girasoles.png",
    badge: "Más pedido",
  },
  {
    id: "r12",
    slug: "cesta-panda-globo",
    categorySlug: "ramo-con-peluche",
    name: "Cesta Panda con Globo",
    description:
      "Canasta tejida con un peluche de panda, rosas y astromelias en tonos rosados, coronada con un globo corazón.",
    includes: [
      "Peluche de panda",
      "Globo metálico en forma de corazón",
      "Rosas y astromelias en tonos rosados",
      "Canasta tejida con asa decorativa",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 165,
    emoji: "🎈",
    image: "/products/cesta-panda-globo.png",
  },
  {
    id: "r13",
    slug: "ramo-osito-rosa",
    categorySlug: "ramo-con-peluche",
    name: "Ramo Osito Rosa",
    description:
      "Rosas rosadas y flor de nube envolviendo a un tierno osito de peluche, perfecto para cualquier ocasión especial.",
    includes: [
      "Peluche de oso mediano",
      "Rosas rosadas frescas",
      "Flor de nube (baby's breath)",
      "Envoltura con lazo",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 139,
    emoji: "🧸",
    image: "/products/ramo-osito-rosa.png",
  },
  {
    id: "r14",
    slug: "ramo-cerdito-tierno",
    categorySlug: "ramo-con-peluche",
    name: "Ramo Cerdito Tierno",
    description:
      "Un adorable peluche de cerdito entre rosas y margaritas de colores, para un regalo dulce y divertido.",
    includes: [
      "Peluche de cerdito con moño",
      "Rosas y margaritas de colores",
      "Astromelias de temporada",
      "Envoltura con lazo",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 149,
    emoji: "🐷",
    image: "/products/ramo-cerdito-tierno.png",
    badge: "Nuevo",
  },

  // Navidad
  {
    id: "n1",
    slug: "cesta-navidena-de-lujo",
    categorySlug: "navidad",
    name: "Cesta Navideña de Lujo",
    description:
      "Una cesta navideña completa para regalar o compartir en familia: vino, galletas, frutos secos y detalles festivos, todo envuelto con lazo rojo.",
    includes: [
      "Caja redonda decorativa con lazo",
      "1 botella de vino tinto",
      "Galletas navideñas",
      "Frasco de frutos secos surtidos",
      "Detalles decorativos de temporada",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 189,
    compareAtPrice: 219,
    emoji: "🎄",
    image: "/products/cesta-navidena-de-lujo.png",
    badge: "Edición limitada",
  },
  {
    id: "n2",
    slug: "caja-navidena-flores-espumante",
    categorySlug: "navidad",
    name: "Caja Navideña con Flores y Espumante",
    description:
      "Una caja navideña elegante con rosas y claveles frescos rodeando una botella de espumante, lista para brindar en familia estas fiestas.",
    includes: [
      "Caja navideña decorativa con lazo de terciopelo",
      "1 botella de vino espumante",
      "Rosas y claveles frescos",
      "Frutos rojos decorativos",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 195,
    compareAtPrice: 225,
    emoji: "🥂",
    image: "/products/caja-navidena-flores-espumante.png",
    badge: "Nuevo",
  },

  // Graduaciones
  {
    id: "g1",
    slug: "canasta-girasoles-rosas-graduacion",
    categorySlug: "graduaciones",
    name: "Canasta Girasoles y Rosas de Graduación",
    description:
      "Canasta rústica con girasoles y rosas rojas frescas, un detalle alegre y memorable para celebrar su logro.",
    includes: [
      "Canasta rústica con asas de soga",
      "Girasoles y rosas rojas frescas",
      "Flores blancas y follaje de relleno",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 135,
    emoji: "🎓",
    image: "/products/canasta-girasoles-rosas-graduacion.png",
    badge: "Más pedido",
  },
  {
    id: "g2",
    slug: "oso-peluche-elegante",
    categorySlug: "graduaciones",
    name: "Oso de Peluche Elegante",
    description:
      "Peluche de oso vestido de gala, presentado en caja de regalo con ventana transparente: un detalle tierno para acompañar cualquier celebración.",
    includes: [
      "Oso de peluche vestido de gala",
      "Caja de regalo con ventana",
      "Tarjeta de dedicatoria colgante",
    ],
    price: 95,
    emoji: "🧸",
    image: "/products/oso-peluche-elegante.png",
  },
  {
    id: "g3",
    slug: "panda-graduado-flores",
    categorySlug: "graduaciones",
    name: "Panda Graduado con Flores",
    description:
      "Peluche de panda con birrete de graduación, rodeado de rosas rojas y girasoles frescos, para celebrar su logro.",
    includes: [
      "Peluche de panda con birrete de graduación",
      "Rosas rojas y girasoles frescos",
      "Flor de nube y follaje",
      "Envoltura con lazo",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 159,
    emoji: "🎓",
    image: "/products/panda-graduado-flores.png",
    badge: "Más pedido",
  },
  {
    id: "g4",
    slug: "ramo-graduacion-osito",
    categorySlug: "graduaciones",
    name: "Ramo de Graduación con Osito",
    description:
      "Osito de peluche con birrete entre un ramo de girasoles y rosas amarillas, ideal para sorprender al graduado.",
    includes: [
      "Peluche de oso con birrete de graduación",
      "Girasoles y rosas amarillas frescas",
      "Follaje de acompañamiento",
      "Tarjeta de dedicatoria en sobre",
    ],
    price: 149,
    emoji: "🎓",
    image: "/products/ramo-graduacion-osito.png",
    badge: "Nuevo",
  },
];

/** A product only appears on the storefront once it has a real photo. */
function isPublished(product: Product) {
  return Boolean(product.image);
}

export function getProductsByCategory(categorySlug: string) {
  return products.filter((p) => p.categorySlug === categorySlug && isPublished(p));
}

export function getPublishedCategories() {
  return categories.filter((c) => products.some((p) => p.categorySlug === c.slug && isPublished(p)));
}

export function getProductBySlug(slug: string) {
  return products.find((p) => p.slug === slug && isPublished(p));
}

export function getCategoryBySlug(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getAllPublishedProducts() {
  return products.filter(isPublished);
}
