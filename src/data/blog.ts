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
    slug: "motivos-para-regalar-flores-en-cusco",
    title: "Tres motivos para regalar flores en la ciudad del Cusco",
    metaDescription:
      "Tres motivos para regalar flores en Cusco: decir lo que cuesta decir, estar presente cuando no llegas y alegrar un día cualquiera. Entrega en 1 hora.",
    excerpt:
      "No hace falta esperar un aniversario. Estos son tres buenos motivos para regalar flores en Cusco esta misma semana.",
    coverImage: "/real/ramo-jardin-rosado-logo.jpg",
    category: "Ideas de regalo",
    publishedAt: "2026-12-30",
    readingMinutes: 2,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "En Cusco sobran fechas para celebrar, y aun así muchas veces dejamos pasar el momento de decirle a alguien que lo queremos. Un ramo ayuda a no dejarlo pasar. Aquí van tres motivos para mandar uno.",
      },
      { type: "h2", text: "1. Dicen lo que a veces cuesta decir" },
      {
        type: "p",
        text: "Un \"perdóname\", un \"gracias, mamá\" o un \"me gustas\" no siempre salen fácil. Con las flores va una tarjeta de dedicatoria sin costo: escribes dos líneas con tus palabras y el ramo las entrega por ti.",
      },
      { type: "h2", text: "2. Llegan aunque tú no puedas" },
      {
        type: "p",
        text: "El turno en el trabajo, las clases, el tráfico de la Av. de la Cultura o un viaje a Lima: hay días en que no alcanzas a pasar por su casa. Pides desde tu celular y nosotros llevamos el ramo a su puerta en 1 hora, en horario de tienda y dentro de la ciudad.",
      },
      { type: "h2", text: "3. Alegran un día que no tenía nada de especial" },
      {
        type: "p",
        text: "En un cumpleaños, un regalo se espera. Un martes, no. Por eso unas flores sin fecha ni motivo se recuerdan tanto: la otra persona entiende que pensaste en ella porque sí.",
      },
      { type: "h2", text: "¿Qué ramo elegir?" },
      {
        type: "list",
        items: [
          "Para tu pareja: rosas rojas, el clásico que se entiende sin explicación.",
          "Para tu mamá o una amiga: rosas rosadas, gerberas o lirios, en tonos suaves.",
          "Para animar a alguien: girasoles, que llenan de color cualquier mesa.",
        ],
      },
      {
        type: "p",
        text: "En el catálogo ves la foto real y el precio de cada ramo. El envío va aparte y cuesta desde S/ 10, según el distrito.",
      },
    ],
  },
  {
    slug: "flores-para-tu-persona-favorita-que-llego-a-cusco",
    title: "Cinco razones para darle flores a tu persona favorita que llegó a Cusco",
    metaDescription:
      "¿Tu persona favorita vino de otra ciudad a Cusco? Cinco razones para recibirla con flores y cómo enviarlas a su hotel, su casa o su trabajo en 1 hora.",
    excerpt:
      "Vino de visita, a estudiar o a quedarse. Cinco razones para recibirla con flores, y cómo hacer que le lleguen a donde esté.",
    coverImage: "/real/i5471.jpg",
    category: "Ideas de regalo",
    publishedAt: "2026-12-30",
    readingMinutes: 3,
    relatedCategorySlug: "enamora",
    blocks: [
      {
        type: "p",
        text: "Quizá vino a verte unos días. Quizá llegó por trabajo o por la universidad y se quedó. Si tu persona favorita viene de otra parte y hoy está en Cusco, tienes al menos cinco razones para mandarle flores.",
      },
      { type: "h2", text: "1. Es la mejor bienvenida" },
      {
        type: "p",
        text: "Viajó horas para llegar. Encontrar un ramo con su nombre en la habitación o en la puerta le dice, antes que nadie, que la estaban esperando.",
      },
      { type: "h2", text: "2. El primer día toca descansar" },
      {
        type: "p",
        text: "Cusco está a más de 3 300 metros de altura, y quien llega de la costa suele tomarse las primeras horas con calma. Si todavía no puede salir a pasear, la sorpresa va hasta donde está.",
      },
      { type: "h2", text: "3. Extraña su casa" },
      {
        type: "p",
        text: "Las primeras semanas en una ciudad nueva pesan, sobre todo los domingos y los cumpleaños lejos de la familia. Unas flores no reemplazan a nadie, pero le recuerdan que aquí también tiene quien la quiera.",
      },
      { type: "h2", text: "4. Se lleva un recuerdo distinto de Cusco" },
      {
        type: "p",
        text: "Fotos de la Plaza de Armas tiene todo el mundo. La del día en que le llegó un ramo tuyo es solo suya. Si le queda poco tiempo aquí, piensa en un ramo con peluche: las flores se disfrutan en Cusco y el peluche viaja en la maleta.",
      },
      { type: "h2", text: "5. Puedes hacerlo aunque tú estés lejos" },
      {
        type: "p",
        text: "Si la que viajó es ella y tú te quedaste en Lima, en Arequipa o en otro país, igual puedes sorprenderla. Eliges el ramo desde donde estés, nos dictas la dedicatoria y lo entregamos en Cusco.",
      },
      { type: "h2", text: "Si se aloja en un hotel, ten esto a la mano" },
      {
        type: "list",
        items: [
          "El nombre del hotel y la dirección.",
          "El nombre con el que se registró, para que recepción la ubique.",
          "Un celular de contacto y la hora en que suele estar.",
          "Hasta qué día se queda, por si hay que coordinar otra hora.",
        ],
      },
      {
        type: "p",
        text: "Con esos datos entregamos en 1 hora en horario de tienda, o el día y a la hora que elijas.",
      },
    ],
  },
  {
    slug: "como-sorprender-a-tu-persona-favorita-en-cusco",
    title: "¿Cómo sorprender a tu persona favorita en Cusco?",
    metaDescription:
      "Cómo preparar una sorpresa en Cusco paso a paso: elegir el momento, el lugar, el detalle y la dedicatoria, sin que se entere antes de tiempo.",
    excerpt:
      "El momento, el lugar, el detalle y la dedicatoria: una guía corta para que la sorpresa salga bien y no se entere antes.",
    coverImage: "/real/ramo-20-rosas-chocolate-peluche-logo.jpg",
    category: "Ideas de regalo",
    publishedAt: "2026-12-30",
    readingMinutes: 3,
    relatedCategorySlug: "ramo-con-peluche",
    blocks: [
      {
        type: "p",
        text: "Una buena sorpresa no depende de gastar más. Depende de que llegue en el momento correcto y de que se note que la pensaste para esa persona. Así puedes prepararla.",
      },
      { type: "h2", text: "1. Elige una hora en la que sí esté" },
      {
        type: "p",
        text: "Es lo que más se olvida. Averigua con disimulo su horario: a qué hora sale a almorzar, si hoy trabaja desde casa, cuándo termina su última clase. Si nadie recibe el ramo, se pierde la sorpresa y hay que pagar otro envío.",
      },
      { type: "h2", text: "2. Decide dónde la sorprendes" },
      {
        type: "list",
        items: [
          "En su casa, si prefiere las cosas tranquilas y sin público.",
          "En su trabajo, si le gusta que todos pregunten quién las mandó.",
          "En el restaurante donde van a cenar, si coordinas antes con el local.",
        ],
      },
      { type: "h2", text: "3. Piensa en sus gustos, no en los tuyos" },
      {
        type: "p",
        text: "Las rosas rojas casi nunca fallan, pero si su color favorito es el lila o siempre se detiene a mirar girasoles, ese dato vale más. Puedes sumar un peluche, un globo o chocolates para que el regalo dure más que el ramo.",
      },
      { type: "h2", text: "4. Escribe una dedicatoria que solo ustedes entiendan" },
      {
        type: "p",
        text: "Cambia el \"te quiero mucho\" por algo de los dos: el apodo, la primera salida, la broma de siempre. Por ejemplo: \"Por el café en San Blas que se convirtió en tres horas\". La tarjeta no tiene costo.",
      },
      { type: "h2", text: "5. Guarda el secreto" },
      {
        type: "p",
        text: "Al pedir, cuéntanos que es sorpresa. Déjanos el celular de quien recibe y también el tuyo, y dinos si prefieres que te llamemos a ti ante cualquier duda.",
      },
      { type: "h2", text: "¿Y si se te ocurrió recién?" },
      {
        type: "p",
        text: "También se puede. En horario de tienda entregamos en 1 hora en Cusco ciudad. Para San Valentín, el Día de la Madre o fin de año, resérvalo con unos días de anticipación.",
      },
    ],
  },
  {
    slug: "flores-graduacion-san-antonio-abad-cusco",
    title: "Tu logro en la San Antonio Abad merece flores, y que lleguen a la hora",
    metaDescription:
      "Flores de graduación para egresados de la Universidad San Antonio Abad del Cusco: ideas de arreglos y cómo coordinar la entrega a la hora de tu ceremonia.",
    excerpt:
      "Bachiller, título o sustentación: ideas de arreglos de graduación y qué coordinar para que lleguen a la hora de la ceremonia.",
    coverImage: "/real/caja-7-girasoles-osito-graduado-logo.jpg",
    category: "Graduaciones",
    publishedAt: "2026-12-30",
    readingMinutes: 3,
    relatedCategorySlug: "graduaciones",
    blocks: [
      {
        type: "p",
        text: "Fueron años de madrugadas, prácticas, exámenes y pasajes contados. Si lograste tu grado o tu título en la Universidad Nacional de San Antonio Abad del Cusco, en Detalles Cusco queremos celebrar ese esfuerzo contigo. Y si quien se gradúa es tu hija, tu hermano o tu pareja, aquí te contamos cómo sorprenderle.",
      },
      { type: "h2", text: "Un logro profesional se celebra más de una vez" },
      {
        type: "list",
        items: [
          "El día de la sustentación, cuando por fin sale del salón y puede respirar.",
          "La ceremonia de grado o de título, con toda la familia presente.",
          "La colegiatura o el primer trabajo en su carrera.",
        ],
      },
      { type: "h2", text: "Arreglos que van con el birrete" },
      {
        type: "list",
        items: [
          "Osito Graduado: siete girasoles en caja con un osito de toga y birrete.",
          "Pingüino Graduado: un pingüino con su girasol y rosas amarillas, fácil de cargar en las fotos.",
          "Canasta Feliz Graduación: con globo y peluche, para que se vea desde lejos.",
          "Un ramo de girasoles o de rosas, si prefieres algo clásico.",
        ],
      },
      { type: "h2", text: "Cómo hacemos para llegar a la hora" },
      {
        type: "p",
        text: "Unas flores que llegan cuando ya se tomaron las fotos no sirven de mucho. Por eso, para una graduación, acordamos contigo una hora de entrega y organizamos el armado y la salida a partir de ella. Solo necesitamos:",
      },
      {
        type: "list",
        items: [
          "El día, la hora de inicio y la hora aproximada en que termina la ceremonia.",
          "El local exacto y la puerta por la que van a entrar o salir.",
          "El celular de alguien de la familia que pueda recibir el arreglo.",
          "La dedicatoria y el nombre como quieres que aparezca.",
        ],
      },
      {
        type: "p",
        text: "Un consejo: pide que llegue unos 30 minutos antes de las fotos y reserva con dos o tres días de anticipación. Si hay varios graduados en la familia, avísanos: varios arreglos a una misma dirección pagan un solo envío.",
      },
      {
        type: "p",
        text: "Felicitaciones, profesional. Lo que viene ahora también se celebra con flores.",
      },
      {
        type: "p",
        text: "Detalles Cusco es una tienda independiente y no tiene vínculo con la universidad. Entregamos igual para graduaciones de otras universidades e institutos de la ciudad.",
      },
    ],
  },
  {
    slug: "que-es-una-floreria-digital-en-cusco",
    title: "Una florería digital hecha en Cusco: qué cambia para ti",
    metaDescription:
      "Qué significa comprar en una florería digital en Cusco: pides a cualquier hora, ves fotos y precios reales, y manos cusqueñas arman y entregan tu ramo.",
    excerpt:
      "Pides a cualquier hora, ves el precio antes de preguntar y recibes flores armadas a mano. Eso es para nosotros ser una florería digital.",
    coverImage: "/real/i5480.jpg",
    category: "Florería digital",
    publishedAt: "2026-12-30",
    readingMinutes: 3,
    relatedCategorySlug: "flores",
    blocks: [
      {
        type: "p",
        text: "Somos una florería digital hecha en Cusco. Suena moderno, pero la idea es sencilla: todo lo que puedes resolver desde tu celular lo resuelves ahí, y lo que necesita manos lo hacen personas en nuestro taller.",
      },
      { type: "h2", text: "¿Qué ganas tú?" },
      {
        type: "list",
        items: [
          "Haces tu pedido a cualquier hora, incluso a medianoche, y eliges cuándo se entrega.",
          "Ves la foto real y el precio de cada arreglo antes de escribirnos.",
          "Sabes cuánto cuesta el envío a tu distrito antes de pagar.",
          "Pagas con Yape o Plin, sin salir de casa.",
        ],
      },
      { type: "h2", text: "¿Con quién hablo cuando escribo?" },
      {
        type: "p",
        text: "Primero con SofIA, nuestra asesora con inteligencia artificial. Te muestra opciones según la ocasión y tu presupuesto, y anota la dedicatoria y la dirección. Si prefieres hablar con una persona, lo pides y alguien del equipo sigue contigo.",
      },
      { type: "h2", text: "¿Entonces las flores también son digitales?" },
      {
        type: "p",
        text: "No, y esa es la parte que más cuidamos. Las flores se eligen y se arman a mano en Cusco, cada arreglo se revisa con foto antes de salir, y son personas del equipo quienes confirman tu pago y llevan el ramo hasta la puerta.",
      },
      { type: "h2", text: "¿Tienen tienda?" },
      {
        type: "p",
        text: "Sí. Estamos en Av. Micaela Bastidas 404, de 8:30 a. m. a 8:30 p. m. Puedes recoger ahí tu pedido o pedir que lo llevemos: en horario de tienda, la entrega en Cusco ciudad es en 1 hora.",
      },
      {
        type: "p",
        text: "La tecnología nos ahorra tiempo, y ese tiempo lo ponemos en tu ramo. Del corazón a sus manos.",
      },
    ],
  },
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
