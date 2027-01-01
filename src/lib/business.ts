// Datos del negocio. Fuente única: página "Ficha del negocio" en Notion
// (la mantiene el Agente Administrador; datos dados por darcy, 16-17 dic 2026).
// Si algo cambia allá, se cambia aquí y se refleja en la web, el checkout y
// en los dos asistentes (Detallito / Sofía web y el agente de WhatsApp).

export const BUSINESS_NAME = "Detalles Cusco";
export const BUSINESS_ADDRESS = "Av. Micaela Bastidas 404, Cusco, Perú";

/** Horario de atención de la tienda (recojo). Los pedidos se reciben las 24 horas. */
export const STORE_HOURS = "8:30 a. m. a 8:30 p. m.";

/** Yape y Plin al mismo número (darcy, 17 dic). Tarjeta: solo si el cliente la pide; el equipo le pasa el dato por WhatsApp. */
export const YAPE_NUMBER = "974 268 968";
export const YAPE_HOLDER = "Darcy Luna Tito";

export const CARD_TERMS =
  "Si prefieres pagar con tarjeta, pídelo por WhatsApp y te pasamos los datos.";

/** darcy, 1 ene 2027: en la web solo se muestra el pago completo. */
export const PAYMENT_TERMS = "Pagas el 100 % para que tu pedido salga de tienda.";

/** Solo para los agentes: el adelanto se menciona únicamente si el cliente pregunta (darcy, 1 ene 2027). */
export const ADVANCE_TERMS =
  "De preferencia se cobra el 100 %. Solo si el cliente pregunta si puede dar un adelanto, dile que sí: 50 % al pedir y 50 % al recibir. Nunca lo ofrezcas por tu cuenta.";

export const DELIVERY_FEE_TERMS =
  "El precio del producto no incluye el delivery: el envío se suma según el distrito y puede variar según la ubicación exacta. Si pides varios productos para una sola dirección, pagas un solo delivery.";

export const ABSENT_CUSTOMER_TERMS =
  "Si nadie recibe el pedido o la dirección está errada, reprogramar la entrega tiene un costo adicional (un nuevo envío según el distrito).";


/**
 * Política de reclamos (darcy, 17 y 22 dic). No decir que no se devuelve dinero:
 * el Código del Consumidor (art. 97) da ese derecho; si alguien lo pide, no se le niega y la devolución la aprueba darcy (22 dic).
 */
export const COMPLAINT_POLICY =
  "Si tu pedido llega completamente dañado, te pedimos disculpas y tú eliges: te lo rehacemos o te damos de 40 % a 50 % de descuento en tu próxima compra. Si llega con un daño menor o distinto a la foto, te pedimos disculpas y te damos 40 % de descuento en tu próximo pedido.";
