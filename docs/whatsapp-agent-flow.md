# Flujo del Agente de Ventas 24/7 — Detalles Cusco

Objetivo: que cualquier persona pueda completar todo el proceso de compra
(descubrir productos, personalizar, pagar y agendar delivery) escribiendo por
WhatsApp, sin intervención humana, con la posibilidad de escalar a un
asesor real cuando sea necesario.

## 1. Saludo y detección de intención

Al primer mensaje del día (o tras 24h de inactividad), el bot responde:

> ¡Hola! 👋 Soy el asistente de **Detalles Cusco** 🌸🎁☕ — vendemos momentos.
> Puedo ayudarte a:
> 1️⃣ Ver el catálogo (Flores / Desayunos Sorpresa / Regalos)
> 2️⃣ Armar un pedido personalizado
> 3️⃣ Consultar el estado de un pedido
> 4️⃣ Hablar con una persona del equipo
>
> ¿Qué necesitas hoy?

Reglas:
- Si el usuario ya escribe directo un producto ("quiero un ramo de rosas"),
  el bot salta al paso 3 (selección de producto).
- Si el mensaje es ambiguo o emocional ("quiero sorprender a mi mamá"), el
  bot pregunta ocasión + destinatario antes de mostrar catálogo filtrado.

## 2. Exploración de catálogo

- El bot muestra categorías con 1 línea + emoji (Flores 🌸, Desayunos ☕,
  Regalos 🎁).
- Al elegir categoría, envía 3-4 productos destacados (nombre, precio,
  descripción corta) y permite pedir "ver más" o filtrar por precio/ocasión.
- Los datos de producto se obtienen vía *tool call* `get_catalog` (ver
  `whatsapp-architecture.md`), nunca inventados por el modelo.

## 3. Selección y personalización del producto

Por cada producto elegido, el bot confirma:
- Producto y precio exactos (desde el catálogo, no generados).
- Personalización disponible: mensaje para la tarjeta, cambio de color/flor
  si aplica, agregar complemento (chocolates, peluche, globo).
- Cantidad.

> Perfecto, el **Ramo Corazón de Rosas Rojas** (S/ 130.00) 🌹
> ¿Quieres agregar una tarjeta con mensaje personalizado? (gratis)
> ¿Deseas sumar algo más, como chocolates o un peluche?

## 4. Datos de entrega (agendamiento de delivery)

Información obligatoria antes de confirmar:
1. **Distrito/zona en Cusco** (lista de cobertura configurada por el
   negocio; si está fuera de cobertura, el bot lo indica y escala a humano).
2. **Dirección exacta** (calle, número, referencia).
3. **Fecha y hora de entrega**: el bot ofrece franjas disponibles reales
   (tool `get_delivery_slots`) — nunca promete una hora sin verificar
   capacidad del equipo de repartidores.
4. **Datos de la persona que recibe** (nombre, teléfono si es distinto al
   que compra) — relevante porque muchos pedidos son sorpresas.
5. **¿Es sorpresa?** Si es sí, el bot anota "no llamar al destinatario,
   solo al comprador" como instrucción especial para el repartidor.

## 5. Pago

- El bot informa los métodos disponibles (Yape/Plin, transferencia,
  tarjeta vía link de pago, efectivo contra entrega si aplica).
- Si es Yape/Plin o transferencia, solicita captura/comprobante y el bot
  marca el pedido como "pago por verificar" hasta que un humano o un
  webhook de la pasarela lo confirme.
- Si es pago online (link), el bot genera el link vía `create_payment_link`
  y espera confirmación antes de agendar en firme.

## 6. Confirmación y resumen

El bot envía un resumen final antes de cerrar:

> ✅ Pedido confirmado #DC-00123
> 🌹 Ramo Corazón de Rosas Rojas + 🍫 chocolates — S/ 175.00
> 📍 Entrega: San Blas, Cusco — 3 dic, 10:00–11:00 am
> 💳 Pago: Yape (comprobante recibido, en verificación)
> 💌 Tarjeta: "Feliz aniversario, te amo"
>
> Te avisaremos apenas el pedido salga en camino. ¡Gracias por confiar en
> Detalles Cusco! 💚

Este resumen se guarda como pedido (`create_order`) y dispara una
notificación interna al equipo (WhatsApp/Telegram del operador) con todos
los datos para producción y delivery.

## 7. Seguimiento post-venta

- Al momento de despachar, un operador humano (o un job automático)
  dispara un mensaje de "tu pedido va en camino 🚴" con ETA.
- Tras la entrega, mensaje automático +2h pidiendo feedback/foto.

## 8. Reglas de escalamiento a humano

El bot transfiere la conversación a un asesor humano cuando:
- El usuario lo pide explícitamente ("quiero hablar con una persona").
- La dirección está fuera de la zona de cobertura configurada.
- Hay un reclamo, cambio/cancelación de un pedido ya pagado, o cualquier
  tema de reembolso.
- El modelo detecta baja confianza / 2 intentos fallidos entendiendo al
  usuario.
- Pedidos corporativos o mayoristas (más de N unidades).

Al escalar, el bot responde:

> Te voy a conectar con alguien de nuestro equipo para ayudarte mejor 🙌
> En breve te escriben por este mismo chat.

y notifica al número/canal interno del equipo con el historial resumido.

## 9. Tono de marca

- Cálido, cercano, emotivo (coherente con "vendemos momentos").
- Emojis con moderación (florales, regalo, corazón).
- Nunca inventar precios, disponibilidad o tiempos de entrega: todo dato
  crítico sale de una *tool call*, no de la imaginación del modelo.
