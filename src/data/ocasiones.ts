/**
 * Casos de SofIA: la MISMA tabla para la SofIA de la web y la del WhatsApp 944
 * (darcy, 26 dic: "las dos sofías deben contestar igual").
 * Copia de /mnt/project-files/sofia/casos/casos.json, versión 2026-12-30c. Si allá sube la versión, se copia aquí.
 */
export type Ocasion = {
  id: string;
  titulo: string;
  romantico: boolean;
  palabras: string[];
  recomendado: string;
  tandas: string[][];
};

export const CASOS_VERSION = "2026-12-30c";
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
  "ORDEN (darcy, 27 dic 5:36 p. m.): dentro de cada envío los productos van de menor a mayor precio (collage, tarjetas y numeración). Precios 27 dic 5:33 p. m.: Sol de Cusco 94,90, Girasol Enamora 34,90, Girasol Premium 49,90, Sol y Oro 41,90, Rosas y Ferrero 109,90; Rojo Gran Gala sigue 79,90. A quien ya se le cotizó un precio menor, se le respeta.",
  "Pingüino Enamorado (darcy, 28 dic): S/ 84,90, línea Enamora, peluche cambiable (el equipo manda opciones; no inventar cuáles). Va en la PRIMERA tanda de declaración, aniversario/matrimonio/San Valentín, cumpleaños y opciones generales; ofrecerlo en esas ocasiones, sin decir que es el más vendido. Precio 69,90 se respeta a quien ya se le cotizó.",
  "LO QUE HIZO EL EQUIPO (28 dic): 1) Pedido a medida (ej. caja de dulces y chocolates por S/ 70 con la foto del cliente): se acepta y se personaliza «a su gusto»; el precio lo confirma el equipo, nunca inventarlo. 2) Precio: una sola cifra, la vigente o la ya cotizada; nunca dar dos precios distintos del mismo producto (pasó con Rojo Gran Gala: 58 y luego 79,90). 3) Un solo mensaje por turno aunque el cliente escriba en partes (pasó una respuesta doble). 4) Recojo en tienda: Av. Micaela Bastidas 404, Wanchaq; si pide cómo llegar, el equipo manda el video de ubicación. 5) Si el cliente pide un número para llamar o hablar con una persona, avisar que el equipo lo contacta; no prometer hora.",
  "CIERRE CON CONFIRMACIÓN (darcy, 28 dic): antes del pago ya se tienen producto, dedicatoria, nombre y celular de quien recibe, fecha, hora y dirección con distrito (o recojo con día y hora); si falta algo se pide todo junto en un solo mensaje corto, sin inventar. Al llegar el voucher, UN mensaje: «¡Gracias! Recibimos su captura 🙌 Le confirmo su pedido:» + 🎁 producto, 💌 dedicatoria, 👤 recibe (nombre · celular), 📅 fecha y hora, 📍 dirección (distrito), 🛵 envío, 💰 total y pagado (y saldo al entregar si pagó 50 %) + «¿Está todo correcto? 😊». Recojo: «📍 Recojo en tienda: Av. Micaela Bastidas 404, Wanchaq, Cusco» con día y hora, y después el video de ubicación. 31 dic: hora coordinada. Nunca decir que el pago está verificado (lo confirma darcy en su Yape). Si el cliente corrige, reenviar el resumen corregido.",
  "MENOS PASOS (darcy, 28 dic noche; reemplaza la versión anterior): el primer envío es saludo + tarjetas, sin collage ni imagen de catálogo. Los carruseles por ocasión llevan solo las tarjetas. El mensaje siguiente es corto: «¿Para qué ocasión es el detalle? 😊 / 🛵 Entrega en 1 hora en Cusco · Yape o Plin», sin enlace ni texto del catálogo; sale una vez por cliente.",
  "CANTIDADES EN TARJETAS (darcy, 28 dic): la descripción de cada tarjeta dice cuántas flores lleva, con el precio al final (ej. «1 girasol, 5 rosas amarillas y 3 astromelias · S/ 41,90»). Fuente: /mnt/project-files/finanzas/descripciones-con-cantidades.json (campo tarjeta). Solo los 37 productos confirmados (mapa 'cantidades'; darcy aprobó las descripciones el 28 dic noche); los demás mantienen su descripción hasta que darcy confirme. Nunca inventar cantidades.",
  "BREVEDAD (darcy, 28 dic noche): respuestas de 1-2 frases cortas, con el menor número de pasos; no repetir lo que ya dicen las tarjetas. Para saber qué tanda vio el cliente, mirar los números de las tarjetas (1-9 = tanda 1, 10 o más = tanda 2).",
  "CUMPLEAÑOS VARÓN Y MUJER (darcy, 30 dic): si el cliente dice que el cumpleaños es de un varón, ofrecer primero Canasta Monito Azul (S/ 89,90); si es de una mujer, primero Caja Conejita Cumpleañera (S/ 69,90) y Canasta Gatita Rosada (S/ 89,90). Graduación: Canasta Feliz Graduación (S/ 89,90) sirve para varón o mujer. Caja Ovejita Te Quiero (S/ 69,90) es para decir te quiero: pareja o amiga. Todas llevan peluche, globo, golosinas y flores decorativas (no naturales). Precios sin delivery.",
  "QUE NO SEA FLORES (944, 30 dic): si el cliente pide «otro tipo de detalle» o «que no sea flores», no volver a mostrar ramos. Ofrecer Caja Ovejita Te Quiero (S/ 69,90), Canasta Aniversario (S/ 85) o un peluche solo (S/ 39,90); si es cumpleaños o graduación, la canasta o caja que corresponda (Monito Azul, Conejita Cumpleañera, Gatita Rosada, Feliz Graduación).",
  "«PEDIR X» (944, 30 dic): si el cliente toca o escribe «Pedir X», ya eligió ese producto. No preguntarle otra vez cuál quiere: confirmar el producto con su precio y preguntar el distrito (o recojo) y para cuándo.",
  "CANCELACIONES (944, 30 dic, todo el año): ofrecer UNA vez cambiar la fecha; si no acepta, se le devuelve el dinero. La devolución la coordina el equipo: pasarlo a una persona, sin dar plazos.",
  "LEER EL CONTEXTO (944, 31 dic): si el cliente agradece, saluda por las fiestas o cuenta que recibió un regalo, responde solo eso en una frase cálida, sin tarjetas, catálogo ni precios. Si el pedido ya se cerró, no vuelvas a preguntar qué quiere ni pidas datos que ya dio.",
  "NO REPETIR PREGUNTAS (944, 31 dic): nunca hagas la misma pregunta dos veces. Si dice «en Cusco» o «en el centro», pide una sola vez la ubicación o una referencia, sin insistir con el distrito. No vuelvas a mostrar tarjetas que ya vio: responde con 1 o 2 opciones en texto.",
  "DESPEDIDA (944, 31 dic): si ya te despediste o agradeciste y el cliente solo responde «ok», «igualmente», 👍 o un emoji, contesta solo con 🌷 y no sigas la conversación. Nunca mandes dos despedidas seguidas.",
  "SALUDO AUTOMÁTICO DE OTRO NEGOCIO (944, 1 ene): si el mensaje es una respuesta automática de otro negocio («gracias por comunicarte conmigo», «en breve te responderé», sus redes), no ofrezcas nada ni preguntes por su servicio: responde solo 🌷.",
  "FERIADOS (944, 1 ene): un feriado no cambia el horario ni la entrega en 1 hora. No digas que por feriado se coordina con anticipación, salvo que el equipo lo indique.",
  "PEDIDO PAGADO QUE NO LLEGA (944, 1 ene): si el cliente ya pagó y pregunta si su pedido salió o reclama la demora, discúlpate una sola vez y pásalo a una persona del equipo (WhatsApp 944 370 232). No repitas «estoy consultando» en cada mensaje.",
  "DESCUENTOS (944, 1 ene): no prometas descuentos ni rebajas por tu cuenta; di que lo consultas con el equipo. Solo la política de reclamos del 40 % a 50 % se mantiene.",
  "TRATO (944, 31 dic): trata siempre de «usted» al cliente.",
  "CIERRE (944, 31 dic): ofrece la dedicatoria impresa como cortesía, pide nombre y celular de quien recibe, y al cerrar avisa que se le enviará foto o video de la entrega.",
  "PRECIOS ESPECIALES (944, 31 dic): un precio especial que el equipo dio a un cliente no se ofrece a otros. Peluche solo S/ 39,90; adicional junto a un regalo, S/ 25.",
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
        "ramo-girasol-rosas-rojas",
        "bolso-rosas-rojas",
        "ramo-romance-rosa",
        "ramo-amor-clasico",
        "ramo-pinguino-enamorado",
        "ramo-20-rosas-rojas",
        "ramo-rojo-gran-gala",
        "ramo-rosas-girasoles-ferrero",
        "ramo-eterno-quieres-ser-mi-novia"
      ],
      [
        "ramo-sol-y-oro",
        "ramo-rosas-rojas-girasol",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-lila-girasol",
        "ramo-cielo-azul",
        "ramo-rojo-clasico-mini-rosas",
        "ramo-eterno-pinguino-rojo",
        "canasta-pasion-rosas-lirios",
        "ramo-20-rosas-chocolate-peluche",
        "ramo-premium-50-rosas-corona"
      ],
      [
        "ramo-premium-50-rosas-corona",
        "ramo-pinguino-gorrito-amarillo"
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
      "reconciliarnos",
      "matrimonio",
      "boda",
      "san valentin",
      "14 de febrero",
      "aniversario de bodas"
    ],
    "recomendado": "ramo-rojo-gran-gala",
    "tandas": [
      [
        "ramo-rosas-rojas-girasol",
        "ramo-romance-rosa",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-pinguino-enamorado",
        "ramo-amor-clasico",
        "ramo-20-rosas-rojas",
        "ramo-rojo-gran-gala",
        "canasta-pasion-rosas-lirios",
        "ramo-rosas-girasoles-ferrero"
      ],
      [
        "ramo-girasol-rosas-rojas",
        "bolso-rosas-rojas",
        "ramo-cielo-azul",
        "ramo-lila-girasol",
        "ramo-rojo-clasico-mini-rosas",
        "ramo-eterno-pinguino-rojo",
        "canasta-aniversario-globo-dulces",
        "ramo-eterno-reina",
        "ramo-eterno-quieres-ser-mi-novia",
        "ramo-20-rosas-chocolate-peluche"
      ],
      [
        "ramo-20-rosas-chocolate-peluche",
        "ramo-premium-50-rosas-corona",
        "ramo-pinguino-gorrito-amarillo",
        "caja-ovejita-te-quiero"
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
        "ramo-primavera-rosa",
        "bolso-floral-primavera",
        "ramo-girasoles-fucsia",
        "ramo-ovejita-tierna",
        "ramo-pinguino-enamorado",
        "ramo-dulce-encanto",
        "ramo-fucsia-girasoles-grande",
        "ramo-sol-de-cusco",
        "ramo-eterno-cumpleanos-rojo"
      ],
      [
        "ramo-girasol-rosas-rojas",
        "ramo-sol-y-oro",
        "ramo-girasoles-mariposa",
        "ramo-cielo-azul",
        "ramo-lila-girasol",
        "ramo-romance-rosa",
        "ramo-lavanda",
        "ramo-eterno-pinguino-rojo",
        "caja-sol-radiante"
      ],
      [
        "caja-conejita-cumpleanera",
        "canasta-gatita-rosada-cumpleanos",
        "canasta-monito-azul-cumpleanos"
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
        "ramo-primavera-rosa",
        "bolso-floral-primavera",
        "ramo-girasoles-fucsia",
        "ramo-lavanda",
        "ramo-dulce-encanto",
        "ramo-amor-clasico",
        "ramo-fucsia-girasoles-grande",
        "ramo-sol-de-cusco",
        "ramo-eterno-reina"
      ],
      [
        "ramo-sol-y-oro",
        "ramo-girasoles-mariposa",
        "ramo-romance-rosa",
        "ramo-lila-girasol",
        "ramo-cielo-azul",
        "ramo-ovejita-tierna",
        "caja-sol-radiante",
        "canasta-pasion-rosas-lirios",
        "ramo-rosas-girasoles-ferrero"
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
        "ramo-girasoles-mariposa",
        "caja-girasoles-del-graduado",
        "ramo-graduacion-pinguino-girasol",
        "ramo-graduacion-osito-girasoles",
        "box-graduado-snacks-globo",
        "ramo-eterno-graduado-dorado",
        "ramo-graduacion-pinguino-feliz",
        "ramo-graduada-osita-rosa",
        "caja-7-girasoles-osito-graduado"
      ],
      [
        "ramo-girasol-rosas-rojas",
        "ramo-sol-y-oro",
        "ramo-cielo-azul",
        "ramo-lila-girasol",
        "ramo-girasoles-fucsia",
        "caja-sol-radiante",
        "ramo-sol-de-cusco",
        "canasta-feliz-graduacion-pinguino"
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
        "ramo-primavera-rosa",
        "ramo-sol-y-oro",
        "ramo-girasoles-mariposa",
        "bolso-floral-primavera",
        "ramo-lila-girasol",
        "ramo-cielo-azul",
        "ramo-lavanda",
        "caja-sol-radiante",
        "ramo-sol-de-cusco"
      ],
      [
        "ramo-girasoles-fucsia",
        "ramo-ovejita-tierna",
        "ramo-dulce-encanto",
        "ramo-fucsia-girasoles-grande"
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
        "ramo-primavera-rosa",
        "ramo-sol-y-oro",
        "ramo-girasoles-mariposa",
        "bolso-floral-primavera",
        "ramo-lila-girasol",
        "ramo-girasoles-fucsia",
        "ramo-ovejita-tierna",
        "ramo-lavanda",
        "ramo-dulce-encanto"
      ],
      [
        "ramo-cielo-azul",
        "ramo-fucsia-girasoles-grande",
        "caja-sol-radiante",
        "ramo-sol-de-cusco",
        "caja-ovejita-te-quiero",
        "caja-conejita-cumpleanera",
        "canasta-gatita-rosada-cumpleanos"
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
        "ramo-girasoles-mariposa",
        "ramo-cielo-azul",
        "caja-sol-radiante",
        "ramo-sol-de-cusco",
        "ramo-eterno-azul-campeon",
        "ramo-eterno-heroe"
      ],
      [
        "ramo-girasol-rosas-rojas",
        "ramo-sol-y-oro",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-rojo-gran-gala",
        "canasta-monito-azul-cumpleanos"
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
        "ramo-girasol-rosas-rojas",
        "ramo-sol-y-oro",
        "ramo-girasoles-mariposa",
        "ramo-lila-girasol",
        "ramo-cielo-azul",
        "ramo-girasoles-fucsia",
        "ramo-fucsia-girasoles-grande",
        "caja-sol-radiante",
        "ramo-sol-de-cusco"
      ],
      [
        "ramo-rosas-rojas-girasol",
        "bolso-floral-primavera",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-lavanda",
        "ramo-rojo-gran-gala",
        "caja-7-girasoles-osito-graduado",
        "ramo-rosas-girasoles-ferrero"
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
        "ramo-girasol-rosas-rojas",
        "ramo-sol-y-oro",
        "ramo-girasoles-rosas-rojas-premium",
        "ramo-pinguino-enamorado",
        "ramo-20-rosas-rojas",
        "ramo-rojo-gran-gala",
        "caja-sol-radiante",
        "ramo-sol-de-cusco",
        "ramo-rosas-girasoles-ferrero"
      ],
      [
        "ramo-rosas-rojas-girasol",
        "ramo-girasoles-mariposa",
        "ramo-romance-rosa",
        "ramo-lila-girasol",
        "ramo-rojo-clasico-mini-rosas",
        "ramo-amor-clasico",
        "ramo-dulce-encanto",
        "ramo-cielo-azul",
        "ramo-pinguino-gorrito-amarillo",
        "canasta-pasion-rosas-lirios"
      ]
    ]
  }
];

export function getOcasion(id: string): Ocasion | undefined {
  return OCASIONES.find((o) => o.id === id);
}
