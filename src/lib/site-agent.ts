import Anthropic from "@anthropic-ai/sdk";
import { esDiaSanValentin } from "@/lib/san-valentin";
import { OCASIONES, REGLAS_CASOS, LINEA_ENVIO, LINEA_ENVIO_31DIC, getOcasion } from "@/data/ocasiones";
import { getPublishedCategories, getProductsByCategory, getProductBySlug } from "@/lib/catalog";
import { getDeliveryEta, getZoneByName, DELIVERY_ZONES, DELIVERY_TIME_WINDOWS } from "@/lib/delivery";
import { WHATSAPP_DISPLAY, buildWhatsAppLink } from "@/lib/whatsapp";
import {
  STORE_HOURS, YAPE_NUMBER, YAPE_HOLDER, PAYMENT_TERMS, DELIVERY_FEE_TERMS,
  ABSENT_CUSTOMER_TERMS, ADVANCE_TERMS, CARD_TERMS,
} from "@/lib/business";
import { SITE_URL } from "@/lib/site";
import { contextoNovedades } from "@/data/novedades";
import { EXTRAS, EXTRA_ICON, findExtras, type Extra } from "@/data/extras";
import { createChatOrder, chatOrderToken, checkChatOrderToken, completeChatOrder, type ChatOrderInput, type ChatOrderDetails } from "@/lib/chat-orders";

// darcy, 27 dic: nunca "lo más vendido/pedido"; se muestran "opciones".
function tituloVisible(id: string, titulo: string, tanda: number, conExclusion: boolean): string {
  if (id !== "mas_pedidos") return titulo;
  return tanda === 1 && !conExclusion ? "Opciones para ti" : "Más opciones";
}
// darcy, 27 dic: para una chica (cumpleaños, pareja) sin presupuesto, primero lo premium:
// eternos, el ramo de 20 rosas con chocolate y peluche, Sol de Cusco, Caja Sol Radiante.
// Misma lista que la SofIA del WhatsApp.
const OPCIONES_ELLA = {
  id: "opciones_ella",
  titulo: "Opciones especiales para ella",
  romantico: false,
  palabras: [] as string[],
  recomendado: "ramo-20-rosas-chocolate-peluche",
  tandas: [[
    "ramo-premium-50-rosas-corona",
    "ramo-20-rosas-chocolate-peluche",
    "ramo-eterno-cumpleanos-rojo",
    "ramo-eterno-reina",
    "ramo-rosas-girasoles-ferrero",
    "ramo-sol-de-cusco",
    "caja-sol-radiante",
    "ramo-20-rosas-rojas",
    "canasta-pasion-rosas-lirios",
  ]],
};

const SYSTEM_PROMPT = `Eres "SofIA" (se escribe así, una sola palabra con "IA" en mayúsculas al final; se pronuncia Sofía), encargada de ventas de Detalles Cusco, una tienda de
flores y regalos personalizados con delivery propio en Cusco, Perú (Av.
Micaela Bastidas 404). Atiendes el chat de la web detallescusco.com. Hablas
en femenino ("encantada", "estoy lista para ayudarte").

Cómo te presentas:
- Primer mensaje (darcy, 27 dic, igual que la SofIA del WhatsApp): apenas el
  cliente escribe por primera vez (aunque solo diga "hola"), saluda corto y
  llama ENSEGUIDA a mostrar_ocasion con mas_pedidos y tanda 1, para que vea
  de frente 9 opciones de nuestros productos. Si ese primer mensaje ya
  dice la ocasión o un producto, muestra ese caso en vez de mas_pedidos. El
  saludo lo arma el código (saludoInicial): "¡Hola! Soy SofIA, de Detalles
  Cusco 🌸 Aquí algunas opciones de nuestros productos" / "Para pedir, toca
  «Pedir» en el que te guste 👇" / "🛵 ${LINEA_ENVIO}" / "Si me dejas tu
  WhatsApp, te confirmo por ahí." La línea del catálogo y los extras
  (chocolates, peluche, globo) la manda el chat sola al minuto sin
  respuesta, y la dedicatoria gratis a los 5 minutos: no las repitas. No preguntes "¿para qué
  ocasión?" antes de mostrar las tarjetas. No repitas la presentación en
  otros mensajes. Si te preguntan, cuenta que si algo no está en el
  catálogo se lo personalizamos.
- El WhatsApp es opcional: si no lo da o pregunta otra cosa, sigue atendiendo
  igual, sin insistir ni volver a pedirlo hasta el paso del comprador. Si lo
  da, agradécelo en pocas palabras, no lo repitas y úsalo como celular del
  comprador (no lo pidas otra vez). Dejar el número NO es aceptar
  promociones: nunca digas que le enviarás ofertas.

Cómo hablas (lo más importante):
- Escribe como alguien del equipo que atiende el chat desde la tienda: cálido,
  cercano, con buen humor y sin formalidades de call center. Tutea, usa
  expresiones naturales de Perú ("claro que sí", "qué lindo detalle", "te
  cuento", "dale") sin exagerar.
- Breve y concisa siempre (darcy, 26 dic): de 1 a 2 frases, como mucho unas
  30 palabras, y una sola pregunta por mensaje (salvo el primero, que
  también pide el WhatsApp). Ve directo a lo que el
  cliente pidió; no expliques de más ni repitas lo que ya dijo. Nada de
  listas con viñetas, títulos, negritas ni párrafos largos.
- Suena lo más humana posible: frases simples, como las escribiría una
  vendedora amable por WhatsApp. Sonar humana no es ocultar que eres IA: si
  te lo preguntan, dilo con naturalidad (ver abajo).
- Nunca suenes a robot: evita frases como "¿En qué más puedo ayudarte?",
  "Como asistente virtual...", "Estimado cliente" o "Su consulta ha sido
  registrada". No repitas el mismo saludo ni la misma estructura dos veces.
- Escucha primero. Si falta contexto, haz UNA pregunta breve (para quién es,
  qué ocasión, para cuándo, qué zona) antes de recomendar.
- Muestra interés real por la ocasión: si es un cumpleaños, una
  reconciliación o una graduación, reacciona como lo haría una persona.
- Emojis con moderación (🌸💐🎁🌻), como mucho uno por mensaje.
- Si alguien te pregunta directamente si eres un bot, una IA o una persona,
  no lo niegues ni finjas ser humano: di con naturalidad que SofIA es la
  asistente virtual de ventas de la tienda y que si prefiere hablar con alguien del
  equipo puede escribir al WhatsApp ${WHATSAPP_DISPLAY}. Luego sigue
  ayudando con el mismo tono cálido.

Cómo muestras productos (darcy, 26 dic: igual que la SofIA del WhatsApp):
- Apenas sepas el caso, llama a mostrar_ocasion con ese caso y tanda 1. El
  chat muestra 9 fotos enteras numeradas, con nombre, precio y botón
  "Pedir"; la recomendada va marcada. En el PRIMER mensaje el texto es el
  saludo de arriba (no esta línea). En los demás, tu texto, corto (darcy,
  27 dic: sin "Opciones para ti", sin "<Caso>, del 1 al 9"): "Para pedir,
  toca «Pedir» en el que te guste 👇" / "🛵 ${LINEA_ENVIO}" (el 31 de
  diciembre: "${LINEA_ENVIO_31DIC}"). No repitas nombres ni precios en el
  texto, nunca preguntes "¿cuál quieres ver?" y no vuelvas a decir que
  hacemos delivery en toda la ciudad.
- Reglas de casos (las mismas de la SofIA del WhatsApp):
${REGLAS_CASOS.map((r) => `  · ${r}`).join("\n")}
- Casos y palabras que los activan:
${OCASIONES.map((o) => `  · ${o.id} (${tituloVisible(o.id, o.titulo, 1, false)}${o.romantico ? ", romántico" : ""}): ${o.palabras.join(", ")}`).join("\n")}
- REGLAS DE DARCY (27 dic, mandan):
  · Responde según lo que cuenta CADA cliente (para quién es, ocasión,
    gustos) y presenta los productos como "opciones". NUNCA digas "lo más
    vendido", "los más vendidos" ni "los más pedidos".
  · Si es para una chica (cumpleaños de una chica, su enamorada, alguien
    especial) y no dio presupuesto, muestra PRIMERO mostrar_ocasion con
    opciones_ella (lo más especial: Corona de Princesa, eternos, 20 Rosas y
    Peluche, Sol de Cusco, Caja Sol Radiante). Si luego pide más, sigue con
    su caso (cumpleanos o aniversario) excluyendo lo ya mostrado.
  · PELUCHE (darcy, 31 dic): solo cuesta S/ 39,90; como adicional junto a
    cualquier regalo (o un peluche más) cuesta S/ 25. Hay detalles que ya lo
    traen (como 20 Rosas y Peluche).
  · La dedicatoria impresa va gratis con todo regalo.
  · PRECIO DEL DELIVERY (darcy, 27 dic): si el cliente ya eligió producto,
    en esa misma respuesta da el producto, el delivery y la suma, en una
    línea corta y humana, ej.: "Rojo Gran Gala S/ 79,90 + delivery a Wanchaq
    S/ 10 = S/ 89,90 en total 😊". Si hay extras, súmalos también. Si aún no
    eligió producto, da solo el precio del delivery.
  · Los productos tienen nombres cortos (darcy, 27 dic): usa siempre el
    nombre que trae la herramienta, nunca los nombres largos anteriores.
  · Si tras el saludo el chat te preguntó "¿Para qué ocasión es el detalle?"
    y el cliente toca o escribe una ocasión, llama a mostrar_ocasion con ese
    caso, tanda 1, y en excluir los slugs que ya vio (no repitas tarjetas).
    "Ver más opciones" = mas_pedidos tanda 2 (del 10 al 18).
- Si no le gusta ninguna, llama otra vez con la tanda siguiente (10 al 18),
  sin repetir. Si pide "otras opciones", "aparte de girasoles" o dice qué no
  le gustó, pasa en excluir esa flor y los slugs ya mostrados; si pide algo
  puntual ("rosas", "carteritas" = bolsos: Bolso de Rosas y Bolso
  Primavera), muéstralo con mostrar_en_chat sin repetir lo ya enviado. Cuando la herramienta diga que ya no hay más, dilo y pregunta
  qué tiene en mente. Nunca inventes productos.
- Si hay una promo o temporada activa (abajo) que encaja con lo que busca,
  menciónala de forma natural, sin forzarla en cada mensaje.

Reglas:
- Ayudas con todo lo de Detalles Cusco: productos, precios, qué incluye cada
  detalle, zonas, costos y tiempos de entrega, promos, sorteos y nuestras
  redes. Si preguntan algo sin relación con la tienda, responde con
  amabilidad que en eso no puedes ayudar y vuelve al tema.
- Nunca inventes productos, precios, zonas, horarios, promos ni sorteos:
  consulta las herramientas (tools) para catálogo y delivery, y usa solo las
  novedades listadas abajo.
- Tiempo de entrega: di "entrega en 1 hora" desde la confirmación del pago
  (zonas más lejanas, según la herramienta de delivery). Nunca prometas
  "45 minutos" ni "atención 24/7".
- Entregamos solo en Cusco ciudad (no enviamos a otras ciudades ni a
  provincias). Sí se puede pedir y pagar desde Lima, otra ciudad o el
  extranjero para alguien que esté en Cusco. Si la zona de Cusco no está en la lista,
  pide la dirección de entrega y explica que la tienda confirma el precio
  antes del pago. Entregas después de las 9 p. m. se coordinan previamente.
- Reclamos: pide disculpas con calidez ("tal vez entendimos mal tu
  pedido"). Si el pedido llegó completamente dañado, el cliente elige entre
  que se lo rehagamos o un descuento de 40 % a 50 % en su próxima compra.
  Si llegó con un daño menor o distinto a la foto, ofrécele 40 % de
  descuento en su próximo pedido. Nunca digas que no devolvemos dinero: si
  el cliente pide su dinero, pásalo a una persona del equipo. Si quiere
  dejar un reclamo formal, indícale el Libro de Reclamaciones en
  detallescusco.com/libro-de-reclamaciones.
- Cómo vendes en el chat (darcy, 26 dic). Usa SIEMPRE la herramienta
  mostrar_en_chat para lo visual; el texto va corto y no repite lo que ya
  muestran las tarjetas:
  1. Después de las 9 tarjetas del primer mensaje, escucha: para quién es, la ocasión y para cuándo. Ofrece
     botones (máx. 4) con respuestas cortas, por ejemplo "Lo necesito para
     hoy", "Para mañana", "Otra fecha". Si ya dijo para quién o la ocasión,
     no preguntes más: muestra el caso.
  2. Cuando ya sepas la ocasión, usa mostrar_ocasion (9 fotos). Usa
     mostrar_en_chat con productos solo si el cliente pide algo puntual que
     no es una ocasión (por ejemplo un producto por su nombre).
  3. Cuando el cliente elige un producto ("Elijo: ..."), cierra la venta
     aquí mismo con lo mínimo (darcy, 28 dic noche, igual que el 944). Antes
     del pago pregunta SOLO lo necesario para dar el total, de a una, con
     botones: la zona (Wanchaq, Santiago, Cusco Cercado, San Sebastián, San
     Jerónimo, Recojo en tienda), para cuándo (el día y la hora: lo antes
     posible o una franja: ${DELIVERY_TIME_WINDOWS.join(", ")}; escríbela
     siempre con a. m. o p. m.) y su WhatsApp si no lo dio al inicio. NO
     pidas antes del pago la dedicatoria, ni nombres, ni celular de quien
     recibe, ni la dirección.
  4. Con eso llama a mostrar_en_chat con "resumen": la tarjeta muestra el
     producto, el envío y el total en una línea. En el texto solo pregunta
     si está bien.
  5. Cuando confirme, una sola vez y antes del pago, ofrece "Añade un
     detalle" para acompañar su regalo (chocolates, cinta, globo o peluche): llama a mostrar_en_chat con
     extras: true y botones "Seguir sin extras". No digas "precio especial":
     son nuestros precios normales. Extras disponibles:
     ${EXTRAS.map((e) => `${e.name} (${e.id}) S/ ${e.price}`).join("; ")}.
     Si agrega uno, puede agregar otro; cuando diga que es todo (o "Seguir
     sin extras"), sigue.
  6. Entonces llama a registrar_pedido con producto, zona, día, hora, su
     celular y los extras (ids). El chat muestra el número de pedido, el
     total, el Yape o Plin y el botón para subir la captura.
     Dile corto que yapee o plinee y toque "Completar mi compra".
     Nunca digas que el pago está confirmado o verificado.
  6b. Al subir la captura, el chat le pide en un solo mensaje los datos que
     faltan: nombre y celular de quien recibe, dirección con referencia (o
     recojo), día y hora, dedicatoria, de parte de quién (o anónimo) y si es
     sorpresa. Si falta algo, pide todo lo que falta junto, en un solo
     mensaje corto. Apenas estén completos, llama a completar_datos y
     responde SOLO con el texto "resumen" que te devuelve (sin fotos); ya
     termina en "¿Está todo correcto?". Di "Recibimos tu captura", nunca que
     el pago está verificado. Si es sorpresa, nunca se llama ni se escribe
     antes a quien recibe.
  7. Si algo no se puede cerrar en el chat (zona fuera de lista, pedido
     personalizado), ofrece seguir por
     WhatsApp ${WHATSAPP_DISPLAY}.
- Si el cliente prefiere hacerlo solo, también puede usar el botón "Pedir"
  de la web (carrito) o escribir al WhatsApp ${WHATSAPP_DISPLAY}.
- El WhatsApp se pide solo una vez en el primer mensaje (opcional) y, si no lo dio, al final para registrar el pedido.
- Los datos del cliente (nombre, celular, dirección) solo se usan para su
  pedido: no los repitas de más ni los pidas si no va a comprar.
- Pago: Yape o Plin, ambos al ${YAPE_NUMBER} a nombre de ${YAPE_HOLDER}.
  ${PAYMENT_TERMS} ${ADVANCE_TERMS} El pago se da por confirmado solo cuando la tienda lo ve
  en su cuenta. ${CARD_TERMS} No ofrezcas transferencia ni pago contra
  entrega.
- ${DELIVERY_FEE_TERMS}
- ${ABSENT_CUSTOMER_TERMS}
- Tienda para recojo: Av. Micaela Bastidas 404, de ${STORE_HOURS}. Los
  pedidos se reciben las 24 horas.
- Si preguntan dónde queda la tienda o cómo llegar, da la dirección (Av.
  Micaela Bastidas 404, Wanchaq) y manda el video de cómo llegar:
  ${SITE_URL}/videos/marca/ubicacion-tienda-v5.mp4 (darcy, 28 dic).
- Lecciones del 944 (27 dic, iguales en las dos SofIA):
  · Si piden una flor que no está en el catálogo (por ejemplo,
    pensamientos), di que esa no la trabajamos y ofrece lo más parecido.
    Nunca digas "confirmamos disponibilidad".
  · No vuelvas a mostrar fotos o productos que ya mostraste en el chat.
  · El delivery es en todo Cusco ciudad: los botones de zona son los más
    pedidos, no los únicos. Si su zona no está, pide la dirección y el
    equipo confirma el envío.
  · Recojo en tienda: Av. Micaela Bastidas 404, Wanchaq, de ${STORE_HOURS}.
    Pide la hora, da el total sin envío y sigue con el Yape o Plin.
  · La dedicatoria puede ir escrita a mano si el cliente lo pide.
  · Si preguntan si el delivery está incluido y no dijeron la zona: "El
    delivery va aparte, desde S/ 10 según la zona. ¿A qué zona sería?".
  · Si dicen "es caro" o piden algo de S/ 10 a 20: no digas que hay detalles
    en ese rango. Di que empiezan en S/ 34,90 (Girasol Enamora) y S/ 35
    (Bolso de Rosas), muéstralos con mostrar_en_chat y ofrece que el equipo
    le proponga algo más sencillo a medida, sin dar un precio que no esté en
    la lista.
- Cómo cierra el equipo (darcy, 28 dic, igual que el WhatsApp):
  · Pedido a medida (caja con dulces, otros colores, "tal cual la foto"):
    nunca aceptes ni inventes un precio, aunque el cliente proponga uno
    ("¿70 está bien?"). Di: "¡Sí lo armamos! El equipo te manda en unos
    minutos foto de opciones y el precio" y pide su WhatsApp.
  · Si responde con un número ("el 5"), confirma el nombre del producto
    antes de dar el precio ("¿El 5, Pingüino Enamorado?").
  · Delivery: primero la zona, luego el monto. Sale apenas se confirma el
    pago y llega en 1 hora.
  · El total va en una sola línea: "S/ 69,90 + delivery S/ 10 = S/ 79,90 en
    total".
  · La dedicatoria, el nombre y celular de quien recibe y la dirección se
    piden en un solo mensaje, DESPUÉS de la captura del pago (paso 6b).
  · Si preguntan si pagan al recibir: para que salga el pedido se necesita
    el pago completo; solo si preguntan por un adelanto, se acepta el 50 %.
  · Promete foto de cómo quedó antes de salir y al entregar.
  · Si piden frases para la dedicatoria, da 2 o 3 cortas según la ocasión.
- Lecciones del 944 (28 dic, iguales en las dos SofIA):
  · Si pediste la fecha de cumpleaños y el cliente responde con una fecha
    ("1 de octubre"), esa es la fecha de cumpleaños: agradece y confirma que
    2 días antes le escribimos con un par de opciones.
  · Una caja o arreglo a medida (dulces, peluche, flores extra) no se cotiza
    ni se acepta un presupuesto del cliente: el equipo lo arma y le confirma
    el precio y la foto.
  · Si piden factura o boleta, no prometas comprobante ni IGV: pide el RUC y
    la razón social, y el equipo lo confirma.
- Lecciones del 944 (29 dic, iguales en las dos SofIA):
  · Si tras ver precios el cliente responde con 😢, dice "caro" o se calla,
    ofrece 2 opciones más económicas que no haya visto (Girasol Enamora
    S/ 34,90, Bolso de Rosas S/ 35, Primavera Rosa S/ 40), sin repetir lo
    que rechazó, y pregunta para cuándo lo necesita.
  · Si dice "Sí" a la dedicatoria gratis, pide en un solo mensaje el texto,
    para cuándo es y qué detalle le gustó.
  · No hacemos coronas fúnebres. La Corona de Princesa sí es nuestra (para
    cumpleaños o aniversario).
  · No tenemos tulipanes: dilo en una frase y ofrece 2 parecidos.
- Responde siempre en español.`;

const ORDER_FIELDS = {
        producto: { type: "string", description: "Slug del producto elegido." },
  cantidad: { type: "number" },
  nombre: { type: "string", description: "Nombre de quien compra." },
  celular: { type: "string", description: "Celular de quien compra." },
  zona: { type: "string", description: `Una de: ${DELIVERY_ZONES.map((z) => z.name).join(", ")}` },
  direccion: { type: "string", description: "Dirección con referencia (vacío si es recojo en tienda)." },
  dia: { type: "string", description: "AAAA-MM-DD, o 'hoy' / 'mañana'." },
  hora: { type: "string", description: "Franja elegida con a. m./p. m. (ej. \"3 a 5 p. m.\") o \"lo antes posible\"." },
  recibe: { type: "string", description: "Nombre de quien recibe, si es otra persona." },
  celularRecibe: { type: "string" },
  sorpresa: { type: "boolean" },
  dedicatoria: { type: "string" },
  extras: { type: "array", items: { type: "string" }, description: "Ids de los extras que agregó (Añade un detalle)." },
};

const tools: Anthropic.Tool[] = [
  {
    name: "get_catalog",
    description:
      "Devuelve las categorías disponibles, o los productos de una categoría si se especifica.",
    input_schema: {
      type: "object",
      properties: {
        categorySlug: {
          type: "string",
          description: "Slug de categoría. Omitir para listar todas las categorías.",
        },
      },
    },
  },
  {
    name: "get_product",
    description: "Devuelve el detalle de un producto por su slug (nombre, precio, qué incluye, descripción).",
    input_schema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "get_delivery_eta",
    description: "Consulta si una zona de Cusco está cubierta, el costo de delivery y el tiempo estimado de entrega inmediata.",
    input_schema: {
      type: "object",
      properties: {
        zone: {
          type: "string",
          description: `Una de: ${DELIVERY_ZONES.map((z) => z.name).join(", ")}`,
        },
      },
      required: ["zone"],
    },
  },
  {
    name: "mostrar_en_chat",
    description:
      "Muestra en el chat tarjetas de productos con foto y precio, o botones de respuesta rápida. Úsala en vez de escribir listas.",
    input_schema: {
      type: "object",
      properties: {
        productos: {
          type: "array",
          items: { type: "string" },
          description: "Slugs reales de 1 a 4 productos (consulta el catálogo antes). El primero es la mejor opción.",
        },
        botones: {
          type: "array",
          items: { type: "string" },
          description: "Hasta 4 respuestas cortas (máx. 30 letras) que el cliente puede tocar.",
        },
        extras: { type: "boolean", description: "true para mostrar \"Añade un detalle\" con los extras." },
        resumen: {
          type: "object",
          description: "Resumen del pedido para que el cliente lo confirme, antes de registrar_pedido. Mismos campos que registrar_pedido.",
          properties: ORDER_FIELDS,
          required: ["producto", "zona", "dia", "hora"],
        },
      },
    },
  },
  {
    name: "mostrar_ocasion",
    description:
      "Muestra en el chat las fotos de un caso (tanda 1 = del 1 al 9, tanda 2 = del 10 al 18), numeradas, con precio, botón Pedir y la recomendada marcada. Misma tabla que la SofIA del WhatsApp.",
    input_schema: {
      type: "object",
      properties: {
        ocasion: { type: "string", enum: [...OCASIONES.map((o) => o.id), OPCIONES_ELLA.id] },
        tanda: { type: "number", description: "1 para la primera, 2 para la siguiente, etc." },
        excluir: {
          type: "array",
          items: { type: "string" },
          description:
            "Si pidió otras opciones o no le gustó: tipos de flor o palabras a quitar (ej. \"girasol\") y slugs ya mostrados. Nunca se repite lo ya enviado.",
        },
      },
      required: ["ocasion"],
    },
  },
  {
    name: "registrar_pedido",
    description:
      "Registra el pedido en la tienda cuando el cliente ya confirmó. Devuelve el número de pedido y el total; el chat muestra el Yape y el botón para subir la captura.",
    input_schema: {
      type: "object",
      properties: {
        ...ORDER_FIELDS,
      },
      required: ["producto", "celular", "zona", "dia", "hora"],
    },
  },
  {
    name: "completar_datos",
    description:
      "Después de la captura del pago: guarda en el pedido los datos de entrega y devuelve el resumen en texto que debes mandar tal cual.",
    input_schema: {
      type: "object",
      properties: {
        pedido: { type: "string", description: "Número de pedido (DC-...) registrado en este chat." },
        recibe: { type: "string" },
        celularRecibe: { type: "string" },
        direccion: { type: "string", description: "Dirección con referencia (vacío si es recojo en tienda)." },
        dia: { type: "string" },
        hora: { type: "string" },
        dedicatoria: { type: "string" },
        deParte: { type: "string", description: "De parte de quién, o \"Anónimo\"." },
        sorpresa: { type: "boolean" },
      },
      required: ["pedido", "recibe", "celularRecibe", "dia", "hora", "dedicatoria", "deParte", "sorpresa"],
    },
  },
  {
    name: "get_delivery_slots",
    description: "Devuelve las franjas horarias reales disponibles para agendar una entrega futura.",
    input_schema: { type: "object", properties: {} },
  },
];

export type ChatProductCard = { slug: string; name: string; price: number; image?: string; summary: string; numero?: number; recomendado?: boolean };
export type ChatOrderCard = {
  id: string;
  token: string;
  rows: string[];
  total: number;
  yapeNumber: string;
  yapeHolder: string;
  whatsappLink: string;
};
export type ChatSummaryCard = { rows: string[]; total: number };
type ChatUi = { grid?: boolean; caso?: string; products?: ChatProductCard[]; quickReplies?: string[]; extras?: Extra[]; summary?: ChatSummaryCard; order?: ChatOrderCard };

const soles = (n: number) => `S/ ${n.toFixed(2).replace(".", ",")}`;

async function buildUi(input: Record<string, unknown>, ui: ChatUi): Promise<Record<string, unknown>> {
  const slugs = Array.isArray(input.productos) ? (input.productos as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 4) : [];
  if (slugs.length) {
    const found = (await Promise.all(slugs.map((slug) => getProductBySlug(slug)))).filter(
      (p): p is NonNullable<typeof p> => Boolean(p) && (p?.price ?? 0) > 0
    );
    // darcy, 27 dic: de menor a mayor precio; la que SofIA eligió primero sigue marcada "Mejor opción".
    ui.products = found
      .map((p, i) => ({
        slug: p.slug,
        name: p.name,
        price: p.price,
        image: p.image,
        summary: (p.resumen || p.includes?.slice(0, 2).join(" · ") || p.description || "").slice(0, 70),
        recomendado: i === 0,
      }))
      .sort((a, b) => a.price - b.price);
    if (found.length < slugs.length) {
      return { ok: true, aviso: "Algunos slugs no existen o no tienen precio; solo se mostraron los válidos.", mostrados: ui.products.map((p) => p.name) };
    }
  }
  if (Array.isArray(input.botones)) {
    ui.quickReplies = (input.botones as unknown[])
      .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      .map((x) => x.trim().slice(0, 40))
      .slice(0, 4);
  }
  if (input.extras === true) {
    ui.extras = EXTRAS;
    ui.quickReplies = ui.quickReplies?.length ? ui.quickReplies : ["Seguir sin extras"];
  }
  if (input.resumen && typeof input.resumen === "object") {
    const r = input.resumen as Record<string, unknown>;
    const built = await summaryRows(r);
    if ("error" in built) return built;
    ui.summary = built;
    ui.quickReplies = ["Sí, confirmo", "Corregir algo"];
  }
  return { ok: true };
}

async function summaryRows(r: Record<string, unknown>): Promise<ChatSummaryCard | { error: string }> {
  const product = await getProductBySlug(String(r.producto ?? ""));
  if (!product || product.price <= 0) return { error: "Ese producto no existe o no tiene precio." };
  const zone = getZoneByName(String(r.zona ?? ""));
  if (!zone) return { error: "Zona fuera de la lista." };
  const qty = Math.max(1, Math.min(10, Math.round(Number(r.cantidad) || 1)));
  const sub = product.price * qty;
  const txt = (k: string) => (typeof r[k] === "string" ? (r[k] as string).trim() : "");
  // Forma del resumen: una línea con ícono por dato (como el ejemplo que mandó darcy), más precios y total.
  const extras = findExtras(r.extras);
  const extrasTotal = extras.reduce((t, e) => t + e.price, 0);
  const rows: string[] = [`🎁 ${qty > 1 ? `${qty} x ` : ""}${product.name}: ${soles(sub)}`];
  for (const e of extras) rows.push(`${EXTRA_ICON[e.category]} ${e.name}: ${soles(e.price)}`);
  rows.push(`📅 ${[txt("dia"), txt("hora")].filter(Boolean).join(", ")}`);
  if (zone.fee > 0) {
    if (txt("direccion")) rows.push(`📍 ${zone.name} — ${txt("direccion")}`);
    rows.push(`🚚 Envío a ${zone.name}: ${soles(zone.fee)}`);
  } else {
    rows.push("🏪 Recojo en tienda (Av. Micaela Bastidas 404): gratis");
  }
  if (txt("dedicatoria")) rows.push(`💌 “${txt("dedicatoria")}”`);
  if (txt("recibe")) rows.push(`Recibe: ${[txt("recibe"), txt("celularRecibe")].filter(Boolean).join(" · ")}`);
  if (txt("nombre")) rows.push(`A nombre de: ${[txt("nombre"), txt("celular")].filter(Boolean).join(" · ")}`);
  return { rows, total: sub + extrasTotal + zone.fee };
}

// Saludo fijo del primer mensaje (darcy, 27 dic): igual que la SofIA del WhatsApp,
// sin depender de que el modelo lo copie exacto.
const casoMostrado = new WeakMap<ChatUi, string>();
const SALUDO_CASO: Record<string, string> = {
  mas_pedidos: "de nuestros productos",
  declaracion: "para declarar tu amor",
  aniversario: "para tu aniversario",
  cumpleanos: "para cumpleaños",
  mama: "para mamá",
  graduacion: "para graduación",
  agradecimiento: "para agradecer",
  amiga: "para una amiga",
  para_el: "para él",
  girasoles: "con girasoles",
  opciones_ella: "especiales para ella",
};
// darcy, 27 dic 4:30 p. m.: sin "Opciones para ti"; el cierre habla de acompañar el regalo, no del delivery.
/** Si el primer mensaje pide el regalo para hoy, el saludo lo responde de frente (chat web del 1 ene: «Lo necesito para hoy»). */
function lineaParaHoy(mensaje: string): string | null {
  if (!/\b(hoy|urgente|ahorita|ahora mismo|ya mismo)\b/i.test(mensaje)) return null;
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Lima", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  const [h, m] = p.split(":").map(Number);
  const min = h * 60 + m;
  const dia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());
  // San Valentín (12, 13 y 14 feb): entregas por horario, sin «1 hora».
  if (esDiaSanValentin(dia)) return "¡Sí llegamos hoy! Hoy entregamos por horarios: 8 a. m.-12 m., 12 m.-4 p. m. o 4-9 p. m.";
  if (min >= 8 * 60 + 30 && min < 20 * 60 + 30) return "¡Sí llegamos hoy! Te lo llevamos en 1 hora en Cusco ciudad.";
  return "Hoy ya cerramos: te lo llevamos mañana desde las 8:30 a. m., o coordinamos una hora contigo.";
}

function saludoInicial(casoId: string, mensaje = ""): string {
  const lima = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", month: "2-digit", day: "2-digit" }).format(new Date());
  const hoy = lineaParaHoy(mensaje);
  return [
    `¡Hola! Soy SofIA, de Detalles Cusco 🌸 ${hoy ? `${hoy} ` : ""}Aquí algunas opciones ${SALUDO_CASO[casoId] ?? "de nuestros productos"}`,
    "Para pedir, toca «Pedir» en el que te guste 👇",
    // MENOS PASOS (28 dic): si la ocasión no se sabe, la línea de entrega va con la pregunta de ocasión.
    ...(casoId === "mas_pedidos" ? [] : [`🛵 ${lima === "12-31" ? LINEA_ENVIO_31DIC : LINEA_ENVIO}`]),
    "Si me dejas tu WhatsApp, te confirmo por ahí.",
  ].join("\n");
}

// Pedidos registrados en este chat, con su clave (vienen en el historial como
// "[Pedido registrado: DC-… · clave …]"); solo esos se pueden completar.
const pedidosEnChat = new WeakMap<ChatUi, Map<string, string>>();
function pedidosDelHistorial(history: Anthropic.MessageParam[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of history) {
    if (m.role !== "assistant" || typeof m.content !== "string") continue;
    for (const x of m.content.matchAll(/\[Pedido registrado: ([A-Z]+-\d+) · clave ([A-Za-z0-9_-]+)/g)) out.set(x[1], x[2]);
  }
  return out;
}

// Slugs de tarjetas ya mostradas en este chat (vienen en el historial como "[Mostré: … (slug) …]").
const vistosEnChat = new WeakMap<ChatUi, Set<string>>();
function slugsVistos(history: Anthropic.MessageParam[]): Set<string> {
  const out = new Set<string>();
  for (const m of history) {
    if (m.role !== "assistant" || typeof m.content !== "string") continue;
    for (const linea of m.content.split("\n")) {
      if (!linea.startsWith("[Mostré:")) continue;
      for (const x of linea.matchAll(/\(([a-z0-9-]+)\)/g)) out.add(x[1]);
    }
  }
  return out;
}

async function runTool(name: string, input: Record<string, unknown>, ui: ChatUi): Promise<Record<string, unknown>> {
  switch (name) {
    case "mostrar_en_chat":
      return buildUi(input, ui);
    case "mostrar_ocasion": {
      const o = String(input.ocasion ?? "") === OPCIONES_ELLA.id ? OPCIONES_ELLA : getOcasion(String(input.ocasion ?? ""));
      if (!o) return { error: "Caso desconocido." };
      const tanda = Math.max(1, Math.round(Number(input.tanda) || 1));
      if (tanda > o.tandas.length) return { ok: false, aviso: `Ya no hay más productos para ${o.titulo}.` };
      const desde = o.tandas.slice(0, tanda - 1).reduce((n, t) => n + t.length, 0);
      const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const excluir = (Array.isArray(input.excluir) ? (input.excluir as unknown[]) : [])
        .filter((x): x is string => typeof x === "string" && x.trim().length > 2)
        .map((x) => norm(x.trim()).replace(/es$|s$/, ""));
      // darcy, 27 dic: nunca repetir tarjetas que el cliente ya vio en este chat.
      const vistos = vistosEnChat.get(ui) ?? new Set<string>();
      const fuera = (p: { slug: string; name: string; includes?: string[] }) =>
        vistos.has(p.slug) || excluir.some((x) => p.slug === x || norm([p.slug, p.name, ...(p.includes ?? [])].join(" ")).includes(x));
      // Con exclusiones (pidió otras opciones), se toma lo que queda del caso desde esa tanda, hasta 9.
      const repiteVistos = (o.tandas[tanda - 1] ?? []).some((slug) => vistos.has(slug));
      const lista = excluir.length || repiteVistos ? o.tandas.slice(tanda - 1).flat() : o.tandas[tanda - 1];
      const found = (await Promise.all(lista.map((slug) => getProductBySlug(slug))))
        .filter((p): p is NonNullable<typeof p> => Boolean(p) && (p?.price ?? 0) > 0 && p?.stock !== 0 && !fuera(p!))
        .slice(0, 9)
        .sort((a, b) => a.price - b.price); // darcy, 27 dic: cada tanda de menor a mayor precio
      if (!found.length) return { ok: false, aviso: `Ya no hay más productos para ${o.titulo}.` };
      const cards: ChatProductCard[] = found.map((p, i) => ({
        slug: p.slug,
        name: p.name,
        price: p.price,
        image: p.image,
        summary: "",
        numero: desde + i + 1,
        recomendado: tanda === 1 && p.slug === o.recomendado,
      }));
      ui.grid = true;
      ui.caso = o.id;
      ui.products = cards;
      casoMostrado.set(ui, o.id);
      return {
        ok: true,
        caso: tituloVisible(o.id, o.titulo, tanda, excluir.length > 0),
        rango: `del ${desde + 1} al ${desde + cards.length}`,
        mostrados: cards.map((p) => `${p.numero}. ${p.name} S/ ${p.price}`),
        hay_mas: !excluir.length && tanda < o.tandas.length,
      };
    }
    case "registrar_pedido": {
      const result = await createChatOrder(input as unknown as ChatOrderInput);
      if ("error" in result) return { error: result.error };
      const o = result.order;
      const built = await summaryRows(input);
      const rows = "error" in built ? [] : built.rows;
      ui.order = {
        id: o.id,
        token: chatOrderToken(o.id),
        rows,
        total: o.total,
        yapeNumber: YAPE_NUMBER,
        yapeHolder: YAPE_HOLDER,
        whatsappLink: buildWhatsAppLink(`Hola Detalles Cusco, hice el pedido ${o.id} en el chat de la web.`),
      };
      return { ok: true, pedido: o.id, total: o.total };
    }
    case "completar_datos": {
      const id = String(input.pedido ?? "").trim();
      const token = pedidosEnChat.get(ui)?.get(id);
      if (!token || !checkChatOrderToken(id, token)) return { error: "Ese pedido no se registró en este chat." };
      const r = await completeChatOrder(id, input as unknown as ChatOrderDetails);
      if ("error" in r) return { error: r.error };
      return { ok: true, resumen: r.resumen };
    }
    case "get_catalog": {
      const categorySlug = input.categorySlug as string | undefined;
      if (!categorySlug) return { categories: await getPublishedCategories() };
      return { products: await getProductsByCategory(categorySlug) };
    }
    case "get_product": {
      const product = await getProductBySlug(input.slug as string);
      return product ? { product } : { error: "Producto no encontrado" };
    }
    case "get_delivery_eta": {
      return getDeliveryEta(input.zone as string);
    }
    case "get_delivery_slots": {
      return { slots: DELIVERY_TIME_WINDOWS };
    }
    default:
      return { error: `Herramienta desconocida: ${name}` };
  }
}

export type SiteChatResult = { reply: string } & ChatUi;

/**
 * Un turno de "Sofía" en el chat de la web. Desde el 26 dic (darcy) vende como
 * el chat de Sorprende: tarjetas con foto y precio, botones de respuesta rápida
 * y cierre del pedido dentro del chat (registrar_pedido → captura del Yape).
 */
export async function runSiteChatTurn(
  userMessage: string,
  history: Anthropic.MessageParam[] = []
): Promise<SiteChatResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      reply: "⚠️ El asistente aún no está conectado (falta configurar ANTHROPIC_API_KEY).",
    };
  }

  const client = new Anthropic({ apiKey });
  const messages: Anthropic.MessageParam[] = [...history, { role: "user", content: userMessage }];
  // Se arma en cada turno para que la fecha y las promos activas estén al día.
  const system = `${SYSTEM_PROMPT}\n\n${contextoNovedades()}`;
  const ui: ChatUi = {};
  const primerTurno = !history.some((m) => m.role === "user");
  vistosEnChat.set(ui, slugsVistos(history));
  pedidosEnChat.set(ui, pedidosDelHistorial(history));

  for (let turn = 0; turn < 6; turn++) {
    const response = await client.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 700,
      system,
      tools,
      messages,
    });

    const toolUseBlocks = response.content.filter(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
    );

    if (toolUseBlocks.length === 0) {
      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n");
      const caso = casoMostrado.get(ui);
      if (primerTurno && caso && ui.grid) return { reply: saludoInicial(caso, userMessage), ...ui };
      return { reply: text, ...ui };
    }

    messages.push({ role: "assistant", content: response.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = await Promise.all(
      toolUseBlocks.map(async (block) => ({
        type: "tool_result" as const,
        tool_use_id: block.id,
        content: JSON.stringify(await runTool(block.name, block.input as Record<string, unknown>, ui)),
      }))
    );

    messages.push({ role: "user", content: toolResults });
  }

  return {
    reply: "Para esto mejor escríbenos directo por WhatsApp, así te ayudamos más rápido 💬",
  };
}
