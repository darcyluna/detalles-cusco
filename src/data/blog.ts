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
    slug: "flores-a-domicilio-cusco-guia",
    title: "Flores a domicilio en Cusco: guía rápida antes de comprar",
    metaDescription:
      "Cómo elegir una florería con delivery en Cusco, qué zonas cubren, cuánto demora la entrega y qué revisar antes de pagar.",
    excerpt:
      "Qué revisar antes de pedir flores a domicilio en Cusco: zonas de cobertura, tiempos de entrega y cómo evitar sorpresas.",
    coverImage: "/products/girasoles-romance-premium.png",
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
        text: "Para pedidos dentro de Cusco con entrega inmediata, el tiempo promedio es de alrededor de 45 minutos desde que se confirma el pago. También puedes agendar fecha y hora exacta si la sorpresa es para un momento específico, como un cumpleaños o una graduación.",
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
    coverImage: "/products/ramo-pasion-premium.png",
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
    coverImage: "/products/canasta-girasoles-rosas-graduacion.png",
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
    coverImage: "/products/ramo-eterno-princesa.png",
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
