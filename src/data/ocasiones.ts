/**
 * Casos de SofIA: la MISMA tabla para la SofIA de la web y la del WhatsApp 944
 * (darcy, 26 dic: "las dos sofías deben contestar igual").
 * Copia de /mnt/project-files/sofia/casos/casos.json, versión 2026-12-27c. Si allá sube la versión, se copia aquí.
 */
export type Ocasion = {
  id: string;
  titulo: string;
  romantico: boolean;
  palabras: string[];
  recomendado: string;
  tandas: string[][];
};

export const CASOS_VERSION = "2026-12-27c";
export const LINEA_ENVIO = "Entrega en 1 hora en Cusco · Yape o Plin";
export const LINEA_ENVIO_31DIC = "Entrega coordinada en Cusco · Yape o Plin";
export const REGLAS_CASOS: string[] = [
  "Detecta el caso por las palabras del cliente (minúsculas, sin tildes, admite errores). Si no hay caso: una sola pregunta corta \"¿Para qué ocasión es?\"; si pide ver todo, mas_pedidos.",
  "Dos casos en un mensaje: manda la PERSONA sobre la ocasión genérica: mamá > cumpleaños (\"cumpleaños de mi mamá\" = mama); amiga/agradecimiento > cumpleaños; aniversario > cumpleaños si es su pareja (\"cumple de mi enamorada\" = aniversario); declaración > aniversario; graduación > cualquiera salvo pareja explícita (graduación de mi enamorada = graduacion). Pareja explícita (mi novio, mi esposo, mi enamorado) > para_el.",
  "Casos no románticos (mama, agradecimiento, amiga, para_el): nunca ofrecer Sé mi Novia, Pingüino Enamorado ni productos de pareja.",
  "Tanda 1 = primeros 9 (números 1-9), tanda 2 = siguientes (10-18), mismo formato: collage + texto + carrusel con «Pedir». Sin repetir. Acabadas las tandas, decirlo y preguntar qué tiene en mente; nunca inventar productos.",
  "El texto del envío nombra caso y rango (\"Cumpleaños, del 10 al 18\") para saber qué tanda ya se mandó.",
  "Un solo RECOMENDADO por caso (tanda 1).",
  "OTRAS OPCIONES (darcy, 27 dic): si el cliente pide otras opciones o dice que no le gustó, nunca repetir un detalle ya enviado ni el mismo tipo de flor que rechazó (ej. ya vio girasoles y pide «aparte de girasoles» = solo rosas, bolsos/carteritas, canastas, eternos). Respetar lo que pide: «rosas» y «carteritas» = Bolso de Rosas S/ 35, Bolso Primavera S/ 45.",
];

export const OCASIONES: Ocasion[] = [
  {
    "id": "declaracion",
    "titulo": "Declaración de amor",
    "romantico": true,
    "palabras": [
      "declarar",
      "me le voy a declarar",
      "declaración",
      "declaracion",
      "quieres ser mi novia",
      "kieres ser mi novia",
      "pedirle que sea mi novia",
      "pedir enamorar",
      "pedirle ser enamorados",
      "me gusta una chica",
      "me gusta un chico",
      "conquistar",
      "impresionar a una chica",
      "sorprender a la chica que me gusta",
      "primera cita"
    ],
    "recomendado": "ramo-eterno-quieres-ser-mi-novia",
    "tandas": [
      [
        "ramo-eterno-quieres-ser-mi-novia",
        "ramo-20-rosas-rojas",
        "ramo-rojo-gran-gala",
        "ramo-pinguino-enamorado",
        "ramo-rosas-girasoles-ferrero",
        "ramo-amor-clasico",
        "ramo-romance-rosa",
        "bolso-rosas-rojas",
        "ramo-girasol-rosas-rojas"
      ],
      [
        "ramo-rojo-clasico-mini-rosas",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-rosas-rojas-girasol",
        "canasta-pasion-rosas-lirios",
        "ramo-eterno-pinguino-rojo",
        "ramo-lila-girasol",
        "ramo-cielo-azul",
        "ramo-sol-y-oro",
        "ramo-20-rosas-chocolate-peluche"
      ],
      [
        "ramo-premium-50-rosas-corona"
      ]
    ]
  },
  {
    "id": "aniversario",
    "titulo": "Amor y aniversario",
    "romantico": true,
    "palabras": [
      "aniversario",
      "aniversari",
      "cumplimos",
      "meses juntos",
      "años juntos",
      "mes de novios",
      "mi enamorada",
      "mi enamorado",
      "mi novia",
      "mi novio",
      "mi esposa",
      "mi esposo",
      "mi amor",
      "mi flaca",
      "mi gordita",
      "mi bebé",
      "mi reina",
      "pareja",
      "san valentín",
      "romántico",
      "reconciliar",
      "pedir perdón",
      "reconciliarnos"
    ],
    "recomendado": "ramo-rojo-gran-gala",
    "tandas": [
      [
        "ramo-20-rosas-rojas",
        "ramo-rojo-gran-gala",
        "ramo-rosas-girasoles-ferrero",
        "canasta-pasion-rosas-lirios",
        "ramo-amor-clasico",
        "ramo-rojo-clasico-mini-rosas",
        "ramo-romance-rosa",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-rosas-rojas-girasol"
      ],
      [
        "ramo-girasol-rosas-rojas",
        "bolso-rosas-rojas",
        "canasta-aniversario-globo-dulces",
        "ramo-eterno-reina",
        "ramo-cielo-azul",
        "ramo-lila-girasol",
        "ramo-eterno-pinguino-rojo",
        "ramo-pinguino-enamorado",
        "ramo-eterno-quieres-ser-mi-novia"
      ],
      [
        "ramo-20-rosas-chocolate-peluche",
        "ramo-premium-50-rosas-corona"
      ]
    ]
  },
  {
    "id": "cumpleanos",
    "titulo": "Cumpleaños",
    "romantico": false,
    "palabras": [
      "cumpleaños",
      "cumpleanos",
      "cumple",
      "cumplea",
      "happy birthday",
      "hbd",
      "onomástico",
      "onomastico",
      "sus años",
      "sus 15",
      "quinceañero"
    ],
    "recomendado": "ramo-sol-de-cusco",
    "tandas": [
      [
        "ramo-sol-de-cusco",
        "ramo-dulce-encanto",
        "ramo-primavera-rosa",
        "ramo-girasoles-fucsia",
        "ramo-fucsia-girasoles-grande",
        "ramo-lavanda",
        "bolso-floral-primavera",
        "ramo-ovejita-tierna",
        "ramo-eterno-cumpleanos-rojo"
      ],
      [
        "ramo-pinguino-enamorado",
        "ramo-girasol-rosas-rojas",
        "ramo-sol-y-oro",
        "ramo-girasoles-mariposa",
        "ramo-cielo-azul",
        "ramo-lila-girasol",
        "caja-sol-radiante",
        "ramo-romance-rosa",
        "ramo-eterno-pinguino-rojo"
      ]
    ]
  },
  {
    "id": "mama",
    "titulo": "Para mamá",
    "romantico": false,
    "palabras": [
      "mamá",
      "mama",
      "mami",
      "mamita",
      "madre",
      "mi viejita",
      "viejita",
      "suegra",
      "abuela",
      "abuelita",
      "tía",
      "tia",
      "madrina"
    ],
    "recomendado": "ramo-dulce-encanto",
    "tandas": [
      [
        "ramo-dulce-encanto",
        "ramo-primavera-rosa",
        "ramo-girasoles-fucsia",
        "ramo-fucsia-girasoles-grande",
        "bolso-floral-primavera",
        "ramo-eterno-reina",
        "ramo-lavanda",
        "ramo-sol-de-cusco",
        "ramo-amor-clasico"
      ],
      [
        "ramo-romance-rosa",
        "ramo-lila-girasol",
        "caja-sol-radiante",
        "ramo-sol-y-oro",
        "canasta-pasion-rosas-lirios",
        "ramo-rosas-girasoles-ferrero",
        "ramo-ovejita-tierna",
        "ramo-girasoles-mariposa",
        "ramo-cielo-azul"
      ]
    ]
  },
  {
    "id": "graduacion",
    "titulo": "Graduación",
    "romantico": false,
    "palabras": [
      "graduación",
      "graduacion",
      "gradua",
      "se gradúa",
      "se recibe",
      "recibe su título",
      "sustentó",
      "sustenta",
      "sustentación",
      "bachiller",
      "licenciado",
      "promo",
      "promoción",
      "egresa",
      "termina la carrera",
      "colación",
      "toga",
      "su grado",
      "obtiene su grado",
      "su título",
      "su titulo"
    ],
    "recomendado": "caja-7-girasoles-osito-graduado",
    "tandas": [
      [
        "caja-7-girasoles-osito-graduado",
        "ramo-graduacion-pinguino-feliz",
        "ramo-graduacion-pinguino-girasol",
        "ramo-graduada-osita-rosa",
        "ramo-graduacion-osito-girasoles",
        "box-graduado-snacks-globo",
        "caja-girasoles-del-graduado",
        "ramo-eterno-graduado-dorado",
        "ramo-girasoles-mariposa"
      ],
      [
        "ramo-sol-de-cusco",
        "caja-sol-radiante",
        "ramo-sol-y-oro",
        "ramo-girasol-rosas-rojas",
        "ramo-cielo-azul",
        "ramo-lila-girasol",
        "ramo-girasoles-fucsia"
      ]
    ]
  },
  {
    "id": "agradecimiento",
    "titulo": "Agradecimiento",
    "romantico": false,
    "palabras": [
      "gracias",
      "agradecer",
      "agradecimiento",
      "agradecida",
      "agradecido",
      "profe",
      "profesora",
      "profesor",
      "maestra",
      "docente",
      "doctora",
      "doctor",
      "enfermera",
      "colega",
      "compañera de trabajo",
      "secretaria",
      "asesora",
      "tutora",
      "mi jefa",
      "compañera de oficina"
    ],
    "recomendado": "ramo-girasoles-mariposa",
    "tandas": [
      [
        "ramo-girasoles-mariposa",
        "ramo-sol-de-cusco",
        "caja-sol-radiante",
        "ramo-sol-y-oro",
        "ramo-lila-girasol",
        "ramo-cielo-azul",
        "ramo-lavanda",
        "ramo-primavera-rosa",
        "bolso-floral-primavera"
      ],
      [
        "ramo-dulce-encanto",
        "ramo-girasoles-fucsia",
        "ramo-fucsia-girasoles-grande",
        "ramo-ovejita-tierna"
      ]
    ]
  },
  {
    "id": "amiga",
    "titulo": "Para una amiga",
    "romantico": false,
    "palabras": [
      "amiga",
      "amigui",
      "mejor amiga",
      "bff",
      "mi pata",
      "patita",
      "prima",
      "hermana",
      "hermanita",
      "sobrina",
      "cuñada"
    ],
    "recomendado": "ramo-ovejita-tierna",
    "tandas": [
      [
        "ramo-ovejita-tierna",
        "ramo-primavera-rosa",
        "ramo-girasoles-fucsia",
        "ramo-sol-y-oro",
        "ramo-lila-girasol",
        "ramo-girasoles-mariposa",
        "bolso-floral-primavera",
        "ramo-dulce-encanto",
        "ramo-lavanda"
      ],
      [
        "ramo-cielo-azul",
        "caja-sol-radiante",
        "ramo-sol-de-cusco",
        "ramo-fucsia-girasoles-grande"
      ]
    ]
  },
  {
    "id": "para_el",
    "titulo": "Para él",
    "romantico": false,
    "palabras": [
      "para un hombre",
      "para un chico",
      "mi papá",
      "mi papa",
      "papi",
      "papito",
      "mi hermano",
      "caballero",
      "varón",
      "día del padre",
      "dia del padre",
      "mi jefe hombre",
      "es para él",
      "regalo para él",
      "detalle para él"
    ],
    "recomendado": "ramo-eterno-azul-campeon",
    "tandas": [
      [
        "ramo-eterno-azul-campeon",
        "ramo-eterno-heroe",
        "ramo-cielo-azul",
        "ramo-sol-de-cusco",
        "caja-sol-radiante",
        "ramo-girasoles-mariposa"
      ],
      [
        "ramo-sol-y-oro",
        "ramo-girasol-rosas-rojas",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-rojo-gran-gala"
      ]
    ]
  },
  {
    "id": "girasoles",
    "titulo": "Girasoles y Año Nuevo",
    "romantico": false,
    "palabras": [
      "girasol",
      "girasoles",
      "amarillo",
      "amarillas",
      "flores amarillas",
      "año nuevo",
      "ano nuevo",
      "fin de año",
      "31 de diciembre",
      "buena suerte",
      "prosperidad"
    ],
    "recomendado": "caja-sol-radiante",
    "tandas": [
      [
        "ramo-sol-de-cusco",
        "caja-sol-radiante",
        "ramo-sol-y-oro",
        "ramo-girasoles-mariposa",
        "ramo-girasol-rosas-rojas",
        "ramo-girasoles-fucsia",
        "ramo-fucsia-girasoles-grande",
        "ramo-lila-girasol",
        "ramo-cielo-azul"
      ],
      [
        "ramo-rojo-gran-gala",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-rosas-rojas-girasol",
        "ramo-rosas-girasoles-ferrero",
        "bolso-floral-primavera",
        "ramo-lavanda",
        "caja-7-girasoles-osito-graduado"
      ]
    ]
  },
  {
    "id": "mas_pedidos",
    "titulo": "Los más pedidos",
    "romantico": false,
    "palabras": [
      "catálogo",
      "catalogo",
      "qué tienen",
      "que tienen",
      "precios",
      "qué venden",
      "ver todo",
      "modelos",
      "opciones",
      "lo más vendido",
      "más pedidos",
      "recomiéndame",
      "recomiendame",
      "no sé qué regalar"
    ],
    "recomendado": "ramo-girasol-rosas-rojas",
    "tandas": [
      [
        "ramo-20-rosas-rojas",
        "ramo-sol-de-cusco",
        "ramo-girasol-rosas-rojas",
        "ramo-rojo-gran-gala",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-sol-y-oro",
        "caja-sol-radiante",
        "ramo-cielo-azul",
        "ramo-rosas-girasoles-ferrero"
      ],
      [
        "canasta-pasion-rosas-lirios",
        "ramo-amor-clasico",
        "ramo-rojo-clasico-mini-rosas",
        "ramo-romance-rosa",
        "ramo-dulce-encanto",
        "ramo-pinguino-enamorado",
        "ramo-rosas-rojas-girasol",
        "ramo-girasoles-mariposa",
        "ramo-lila-girasol"
      ]
    ]
  }
];

export function getOcasion(id: string): Ocasion | undefined {
  return OCASIONES.find((o) => o.id === id);
}
