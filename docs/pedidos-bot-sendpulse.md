# Pedidos de Detallito (SendPulse) → CRM con voucher de Yape

Cuando un cliente manda por WhatsApp la captura de su Yape/Plin, Detallito
(agente de IA en SendPulse) lee el voucher y el flujo envía el pedido al
CRM de la web. El pedido aparece en `/admin` en la columna **Nuevo**, con
la etiqueta **⏳ Pago por verificar** y los datos del voucher.

> Una captura puede ser falsa o editada. Antes de despachar, revisa en la
> app de Yape que el abono exista con ese **número de operación** y monto.

## Endpoint

`POST https://detallescusco.com/api/bot/orders`

Cabeceras:

- `Authorization: Bearer <BOT_API_TOKEN>` (variable de entorno en Vercel)
- `Content-Type: application/json`

Cuerpo (todo texto, se aceptan variables vacías de SendPulse):

```json
{
  "customerName": "{{nombre_cliente}}",
  "customerPhone": "{{phone}}",
  "product": "{{producto}}",
  "quantity": "1",
  "zone": "{{distrito}}",
  "address": "{{direccion}}",
  "recipientName": "{{destinatario}}",
  "deliveryDate": "{{fecha_entrega}}",
  "deliverySlot": "{{hora_entrega}}",
  "giftMessage": "{{tarjeta}}",
  "note": "{{nota}}",
  "payment": {
    "amount": "{{yape_monto}}",
    "payerName": "{{yape_nombre}}",
    "date": "{{yape_fecha}}",
    "time": "{{yape_hora}}",
    "securityCode": "{{yape_codigo}}",
    "operationNumber": "{{yape_operacion}}",
    "imageUrl": "{{yape_imagen}}"
  }
}
```

Obligatorios: `customerPhone` y `product`. El producto se busca por slug o
por nombre en el catálogo; la zona se reconoce aunque venga sin tildes
("san jeronimo", "arco ticatica", "continental") y suma su tarifa.

Respuesta:

```json
{ "duplicated": false, "order": { "id": "DC-00012", "total": 186, "deliveryFee": 17, "paymentStatus": "por_verificar" }, "warnings": [] }
```

- Si el número de operación ya existe, no crea otro pedido y responde
  `duplicated: true` con el pedido existente.
- `warnings` avisa si el monto del voucher no coincide con el total, si la
  zona no tiene tarifa o si el producto no está en el catálogo. Esos avisos
  también quedan en la nota del pedido.

## Configuración

1. Vercel → Settings → Environment Variables: crear `BOT_API_TOKEN` con un
   valor largo y aleatorio, y volver a desplegar.
2. SendPulse → flujo de WhatsApp: tras la salida "pago enviado" del bloque
   Agente de IA, añadir un bloque **Solicitud API** con la URL, cabeceras y
   cuerpo de arriba, guardando `order.id` en una variable para responder al
   cliente "Tu pedido #DC-… quedó registrado; en minutos confirmamos tu pago".

## Modo dueño: agendar contactos y recordatorios

Cuando el número del dueño (51974268968) le escribe a Sofía, el flujo de SendPulse
usa un bloque de IA "modo dueño" que extrae los datos y llama a:

`POST https://detallescusco.com/api/bot/contacts` (mismo `Authorization: Bearer <BOT_API_TOKEN>`)

```json
{"requestedBy": "{{phone}}", "phone": "974 268 968", "name": "Rosa", "person": "Lucía", "relationship": "hija",
 "occasion": "graduación", "date": "20 de diciembre", "note": "enviarle 2 opciones"}
```

- Solo acepta si `requestedBy` es el número del dueño (`OWNER_PHONE`, por defecto 51974268968); si no, 403.
- Guarda/actualiza el número en **Clientes** del CRM y añade la nota con fecha.
- Si `date` se entiende (20/12, 2026-12-20, 20 de diciembre, 20 dic), crea un
  recordatorio que aparece en **Recordatorios** de `/admin` con su botón de WhatsApp.
- Respuesta: `{ok, phone, reminder: {id, monthDay} | null, dateUnderstood}`.

## Copia a Notion (base Pedidos)

El CRM de la web es la base principal. Cada pedido se copia solo a la base
**Pedidos** de Notion (página "Áreas de la empresa"), que queda para consulta:
los cambios se hacen siempre en /admin.

- Al instante: cuando entra un pedido (web, WhatsApp o SendPulse) o cambia su estado.
- Repaso diario: `/api/cron/notion-sync` a las 6:00 (hora de Lima). Con la sesión
  de /admin abierta, entrar a esa URL fuerza un repaso al momento.
- Columnas que llena la web: Pedido, Cliente, Teléfono, Canal de origen, Ocasión,
  Producto, Estado, Estado de pago (la crea sola), Monto S/, Medio de pago,
  Distrito, Fecha, Hora pedido. Las demás se llenan en Notion y nunca se pisan.
- Canal de origen: el campo opcional `origin` del POST a `/api/bot/orders`
  ("Instagram", "TikTok", "me recomendó una amiga"…). Sin él: "Web" o "WhatsApp directo".
- Requiere `NOTION_TOKEN` en Vercel (integración interna de Notion conectada a
  la página "Áreas de la empresa").

## Pago con Yape por enlace (Culqi)

Cuando están `CULQI_PUBLIC_KEY` y `CULQI_SECRET_KEY` en Vercel, la respuesta de
`POST /api/bot/orders` trae `payUrl`: un enlace firmado
`https://detallescusco.com/pagar/<pedido>?t=<firma>` que el bot le envía al cliente.

- Para registrar el pedido ANTES del pago, enviar `"paymentMethod": "link_pago"`:
  el pedido entra con pago `pendiente` (sin voucher).
- El cliente escribe su celular y el código de aprobación de Yape. El servidor cobra
  el monto guardado del pedido (no el del navegador) y solo si Culqi responde
  `venta_exitosa` con el mismo monto, el pedido pasa a pago `confirmado` y llega un
  aviso al WhatsApp interno.
- Con llaves `sk_test_`/`pk_test_` la página muestra "Modo de prueba".
