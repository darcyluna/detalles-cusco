export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] };

export type BlogPost = {
  slug: string;
  title: string;
  metaDescription: string;
  excerpt: string;
  coverImage: string;
  category: string;
  publishedAt: string;
  readingMinutes: number;
  blocks: BlogBlock[];
  relatedCategorySlug?: string;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "floreria-digital-cusco",
    title: "La primera florería digital de Cusco: así trabajamos",
    metaDescription:
      "Detalles Cusco es la primera florería digital de Cusco: la inteligencia artificial atiende y organiza, y manos cusqueñas arman y entregan tu detalle en 1 hora.",
    excerpt:
      "La inteligencia artificial se encarga de todo lo que no son flores. Las personas, de lo que importa: elegir, armar y entregar tu detalle.",
    coverImage: "/real/ramo-20-rosas-rojas-logo.jpg",
    category: "Florería digital",
    publishedAt: "2026-12-26",
    readingMinutes: 3,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "En Detalles Cusco usamos inteligencia artificial para atenderte más rápido y organizar mejor cada pedido. Por eso nos presentamos como la primera florería digital de Cusco: armado y entregado por manos cusqueñas.",
      },
      { type: "h2", text: "Lo que hace la inteligencia artificial" },
      {
        type: "list",
        items: [
          "SofIA, nuestra asesora virtual, te atiende en la web y en WhatsApp, te muestra fotos y precios reales y toma tu pedido.",
          "Zoe, un personaje creado con IA, te cuenta nuestras novedades en TikTok, Instagram y Facebook. Sus videos llevan siempre la etiqueta de contenido generado por IA.",
          "Otros agentes nos ayudan a planear los videos y los anuncios, y a seguir cada pedido hasta que llega.",
        ],
      },
      { type: "h2", text: "Lo que hacen las personas" },
      {
        type: "list",
        items: [
          "Elegimos las flores una por una en nuestra tienda de Av. Micaela Bastidas 404.",
          "Armamos cada detalle a mano, y ninguno sale sin revisarlo con foto.",
          "Una persona del equipo confirma tu pago antes de la entrega.",
          "Nuestro equipo de reparto lo lleva a la puerta, en 1 hora en horario de tienda.",
        ],
      },
      {
        type: "p",
        text: "La IA organiza; el cariño lo ponen personas. Del corazón a sus manos.",
      },
    ],
  },
  {
    slug: "sofia-asesora-virtual-flores-cusco",
    title: "Conoce a SofIA: la asesora con IA que te ayuda a elegir tu detalle",
    metaDescription:
      "SofIA es la asesora virtual de Detalles Cusco: te recomienda flores según la ocasión, tu presupuesto y la persona, toma tu dedicatoria y cierra tu pedido en el chat.",
    excerpt:
      "Cuéntale la ocasión y tu presupuesto: SofIA te muestra opciones reales con foto y precio, y deja tu pedido listo en el mismo chat.",
    coverImage: "/real/ramo-rosas-girasoles-ferrero-logo.jpg",
    category: "Florería digital",
    publishedAt: "2026-12-26",
    readingMinutes: 3,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "SofIA es la asesora virtual de Detalles Cusco. Está hecha con inteligencia artificial y conoce cada producto de nuestra tienda, con su foto y su precio real.",
      },
      { type: "h2", text: "Cómo te ayuda" },
      {
        type: "list",
        items: [
          "Te pregunta para quién es y para qué ocasión, y te recomienda de 3 a 4 opciones.",
          "Se ajusta a tu presupuesto: si buscas algo más económico o más romántico, te muestra otras opciones.",
          "Te pide la dedicatoria, el día, la hora y la dirección, una pregunta a la vez.",
          "Te muestra un resumen con el envío y el total antes de que confirmes.",
          "Puedes sumar un extra, como chocolates, una cinta, un globo o un peluche.",
        ],
      },
      { type: "h2", text: "Y si prefieres hablar con una persona" },
      {
        type: "p",
        text: "En el chat tienes el botón \"Seguir por WhatsApp con una persona\". SofIA nunca da por confirmado un pago: eso lo revisa alguien del equipo antes de que tu detalle salga.",
      },
      {
        type: "p",
        text: "Para hablar con SofIA, toca el botón verde \"SofIA\" en detallescusco.com.",
      },
    ],
  },
  {
    slug: "inteligencia-artificial-delivery-flores-1-hora-cusco",
    title: "Cómo la inteligencia artificial nos ayuda a entregar flores en 1 hora en Cusco",
    metaDescription:
      "Por qué en Detalles Cusco tu ramo llega en 1 hora: el pedido pasa al taller al instante, sin copiar datos a mano. Entregas en Centro, Wanchaq, Santiago y más.",
    excerpt:
      "Tu pedido pasa al taller apenas lo confirmas. Así ganamos el tiempo que antes se perdía copiando datos y respondiendo mensajes.",
    coverImage: "/real/v10.jpg",
    category: "Florería digital",
    publishedAt: "2026-12-26",
    readingMinutes: 3,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "En una florería tradicional, buena parte del tiempo se va en responder mensajes, mandar fotos una por una y anotar a mano la dirección y la dedicatoria. En Detalles Cusco ese trabajo lo hace la inteligencia artificial, y el taller recibe el pedido completo apenas lo confirmas.",
      },
      { type: "h2", text: "Del chat a tu puerta" },
      {
        type: "list",
        items: [
          "Eliges tu detalle con SofIA, en la web o por WhatsApp.",
          "Pagas con Yape o Plin y una persona del equipo confirma el pago.",
          "El taller arma tu detalle y lo revisa con foto.",
          "Nuestro reparto lo entrega en 1 hora en horario de tienda (8:30 a. m. a 9 p. m.).",
        ],
      },
      { type: "h2", text: "Zonas y envío" },
      {
        type: "p",
        text: "Entregamos en Cusco ciudad: Centro, Wanchaq y Santiago (S/ 10), San Sebastián (S/ 12), San Jerónimo (S/ 15), Saylla y Poroy (S/ 20). Puedes pedir desde Lima o cualquier otra ciudad para alguien que esté en Cusco.",
      },
    ],
  },
  {
    slug: "como-evolucionamos-floreria-digital-cusco",
    title: "Cómo nos convertimos en florería digital, paso a paso",
    metaDescription:
      "Cómo Detalles Cusco pasó a ser una florería digital: fotos reales, videos de entregas, una asesora con IA que cierra pedidos y mejoras cada día.",
    excerpt:
      "Paso a paso fuimos sumando inteligencia artificial donde ayuda al cliente, sin cambiar lo que importa: flores elegidas y armadas a mano.",
    coverImage: "/real/pinguino-enamorado-28dic.jpg",
    category: "Florería digital",
    publishedAt: "2026-12-26",
    readingMinutes: 3,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "No nos volvimos digitales de un día para otro. Fuimos mejorando poco a poco, siempre pensando en que pedir un detalle en Cusco sea más fácil y más confiable.",
      },
      { type: "h2", text: "Lo que fuimos sumando" },
      {
        type: "list",
        items: [
          "Fotos reales de nuestros arreglos, sin precios encima, para que veas lo que de verdad llega.",
          "Precios claros en la web y envío según tu zona.",
          "Videos de entregas reales, publicados con permiso de quien recibe.",
          "Zoe, un personaje creado con IA que cuenta nuestras novedades.",
          "SofIA, una asesora con IA que te atiende y cierra tu pedido en el chat.",
          "Una revisión diaria de las conversaciones para que SofIA responda cada vez mejor.",
        ],
      },
      { type: "h2", text: "Lo que no cambia" },
      {
        type: "p",
        text: "Las flores se eligen, se arman y se entregan a mano en Cusco. La tecnología nos da tiempo; el cariño sigue siendo nuestro. Del corazón a sus manos.",
      },
    ],
  },
  {
    slug: "flores-a-domicilio-cusco-guia",
    title: "Flores a domicilio en Cusco: guía rápida antes de comprar",
    metaDescription:
      "Cómo elegir una florería con delivery en Cusco, qué zonas cubren, cuánto demora la entrega y qué revisar antes de pagar.",
    excerpt:
      "Qué revisar antes de pedir flores a domicilio en Cusco: zonas de cobertura, tiempos de entrega y cómo evitar sorpresas.",
    coverImage: "/real/v04.jpg",
    category: "Guías de compra",
    publishedAt: "2026-11-02",
    readingMinutes: 4,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "Pedir flores a domicilio en Cusco es cada vez más común para sorprender a alguien sin tener que salir de casa, pero no todas las florerías entregan igual de rápido ni cubren las mismas zonas. Antes de pagar, conviene revisar algunos puntos clave.",
      },
      { type: "h2", text: "1. Quién hace la entrega" },
      {
        type: "p",
        text: "Algunas tiendas tercerizan el delivery con apps externas, lo que puede sumar costos extra y menos control sobre el horario real de entrega. En Detalles Cusco el reparto lo hace nuestro propio equipo, así que el tiempo de entrega y el cuidado del arreglo dependen solo de nosotros.",
      },
      { type: "h2", text: "2. Zonas de cobertura" },
      {
        type: "list",
        items: [
          "Wanchaq",
          "San Blas",
          "Centro Histórico",
        ],
      },
      {
        type: "p",
        text: "Si tu dirección está fuera de estas zonas, escríbenos por WhatsApp antes de pagar: coordinamos la entrega igual en la mayoría de casos dentro de la ciudad.",
      },
      { type: "h2", text: "3. Tiempo real de entrega" },
      {
        type: "p",
        text: "Para pedidos dentro de Cusco con entrega inmediata, la entrega es en 1 hora desde que se confirma el pago. También puedes agendar fecha y hora exacta si la sorpresa es para un momento específico, como un cumpleaños o una graduación.",
      },
      { type: "h2", text: "4. Cómo se ve lo que vas a recibir" },
      {
        type: "p",
        text: "Pide siempre fotos reales del arreglo, no solo ilustraciones. En nuestro catálogo cada producto tiene foto real del arreglo tal cual se entrega, y puedes pedir personalizaciones (mensaje, colores, tamaño) directamente por WhatsApp antes de confirmar.",
      },
      {
        type: "p",
        text: "Si ya sabes qué ocasión quieres celebrar, puedes ver el catálogo completo de flores o escribirnos directamente y te ayudamos a elegir en minutos.",
      },
    ],
  },
  {
    slug: "cuanto-cuesta-ramo-rosas-cusco",
    title: "¿Cuánto cuesta un ramo de rosas en Cusco? Rangos de precio reales",
    metaDescription:
      "Rangos de precio de ramos de rosas en Cusco según cantidad de flores, tipo de envoltura y si son rosas naturales o eternas.",
    excerpt:
      "Rangos de precio reales para ramos de rosas en Cusco, y qué factores hacen que un ramo cueste más o menos.",
    coverImage: "/real/v15.jpg",
    category: "Guías de compra",
    publishedAt: "2026-11-09",
    readingMinutes: 3,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "El precio de un ramo de rosas en Cusco varía principalmente según tres factores: la cantidad de rosas, si son naturales o eternas (preservadas), y el tipo de envoltura o detalles adicionales (peluches, chocolates, mensaje personalizado).",
      },
      { type: "h2", text: "Rosas naturales" },
      {
        type: "p",
        text: "Un ramo de rosas naturales frescas, con envoltura premium y lazo decorativo, suele estar en un rango medio accesible y es la opción más elegida para cumpleaños, aniversarios o simplemente para decir gracias. Duran entre 5 y 7 días con los cuidados básicos.",
      },
      { type: "h2", text: "Rosas eternas (preservadas)" },
      {
        type: "p",
        text: "Las rosas eternas pasan por un proceso de preservación que las mantiene con apariencia fresca durante meses o incluso más de un año, sin necesidad de agua ni mantenimiento. Por ese proceso adicional, suelen costar más que un ramo natural equivalente, pero funcionan como un regalo que se conserva como recuerdo.",
      },
      { type: "h2", text: "Qué más puede sumar al precio" },
      {
        type: "list",
        items: [
          "Peluche o detalle adicional incluido en el arreglo",
          "Mensaje personalizado bordado o impreso en cinta",
          "Tamaño del ramo (cantidad de rosas)",
          "Entrega agendada en horario específico vs. entrega inmediata",
        ],
      },
      {
        type: "p",
        text: "Puedes ver los precios exactos y fotos reales de cada arreglo en nuestro catálogo de flores, o escribirnos por WhatsApp contándonos tu presupuesto: te recomendamos la mejor opción sin compromiso.",
      },
    ],
  },
  {
    slug: "regalos-graduacion-cusco-ideas",
    title: "Ideas de regalos de graduación en Cusco que sí sorprenden",
    metaDescription:
      "Ideas de regalos para graduación en Cusco con delivery el mismo día: combinaciones de flores, peluches y globos que funcionan mejor.",
    excerpt:
      "Combinaciones de flores, peluches y detalles que mejor funcionan para sorprender a un graduado en Cusco.",
    coverImage: "/real/v09.jpg",
    category: "Ideas de regalo",
    publishedAt: "2026-11-16",
    readingMinutes: 4,
    relatedCategorySlug: "graduaciones",
    blocks: [
      {
        type: "p",
        text: "La temporada de graduaciones en Cusco suele concentrarse en pocas semanas al año, y encontrar un detalle que realmente se note entre la multitud de regalos es más fácil si combinas elementos en vez de regalar solo flores sueltas.",
      },
      { type: "h2", text: "Girasoles + rosas: la combinación más pedida" },
      {
        type: "p",
        text: "Los girasoles representan éxito y energía, y combinados con rosas rojas o blancas crean un arreglo vistoso que se ve muy bien en fotos — algo que importa mucho el día de la ceremonia.",
      },
      { type: "h2", text: "Peluches con mensaje: el detalle que se queda" },
      {
        type: "p",
        text: "Un peluche con birrete o beca, acompañado de flores, le da al regalo algo que el graduado conserva mucho después de que las flores se marchiten. Funciona especialmente bien para colegio o egresados jóvenes.",
      },
      { type: "h2", text: "Qué evitar" },
      {
        type: "list",
        items: [
          "Arreglos demasiado grandes para transportar el mismo día de la ceremonia",
          "Comprar sin confirmar la hora exacta de entrega (las ceremonias suelen tener horarios ajustados)",
          "Olvidar pedir una tarjeta con dedicatoria — es gratis y se nota",
        ],
      },
      {
        type: "p",
        text: "Si ya tienes fecha y hora de la ceremonia, lo ideal es agendar la entrega con anticipación. Puedes revisar las opciones listas para graduación en nuestro catálogo o coordinar algo personalizado directo por WhatsApp.",
      },
    ],
  },
  {
    slug: "rosas-eternas-vs-naturales",
    title: "Rosas eternas vs. rosas naturales: ¿cuál elegir?",
    metaDescription:
      "Diferencias entre rosas eternas y rosas naturales: duración, cuidado, precio y para qué ocasión conviene cada una.",
    excerpt:
      "Diferencias reales entre rosas eternas y naturales, y en qué ocasión conviene elegir cada una.",
    coverImage: "/real/v06.jpg",
    category: "Guías de compra",
    publishedAt: "2026-11-23",
    readingMinutes: 3,
    relatedCategorySlug: "rosas-eternas",
    blocks: [
      {
        type: "p",
        text: "Ambas son rosas reales — la diferencia está en el proceso que atraviesan después del corte, y eso cambia completamente para qué tipo de regalo conviene cada una.",
      },
      { type: "h2", text: "Rosas naturales" },
      {
        type: "p",
        text: "Se entregan recién cortadas, con su aroma natural, y duran entre 5 y 7 días en un florero con agua limpia. Son la opción clásica para un gesto del momento: un \"te quiero\", un cumpleaños, una disculpa.",
      },
      { type: "h2", text: "Rosas eternas" },
      {
        type: "p",
        text: "Pasan por un proceso de preservación (deshidratación e hidratación con glicerina) que reemplaza la savia natural y las mantiene suaves y con color durante meses o años, sin necesidad de agua ni sol directo. No se marchitan de un día para otro.",
      },
      { type: "h2", text: "¿Cuál elegir?" },
      {
        type: "list",
        items: [
          "Para un gesto espontáneo o una fecha puntual: rosas naturales",
          "Para un regalo que se conserve como recuerdo (aniversario, San Valentín, cumpleaños importante): rosas eternas",
          "Si la persona viaja o no podrá cuidar un florero los próximos días: rosas eternas",
        ],
      },
      {
        type: "p",
        text: "Tenemos ambas opciones en catálogo con fotos reales de cada arreglo. Si no estás seguro cuál conviene para tu ocasión, escríbenos por WhatsApp y te ayudamos a decidir.",
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string) {
  return blogPosts.find((p) => p.slug === slug);
}
