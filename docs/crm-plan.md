# CRM y recordatorios automáticos — Detalles Cusco

Objetivo del negocio: capturar fechas especiales de las personas que le
importan a cada cliente (cumpleaños de mamá, pareja, etc.) y, 3 días
antes, escribirle por WhatsApp para coordinar el detalle y la entrega.
Esto convierte cada venta puntual en una relación recurrente.

## 1. Qué ya existe hoy (prototipo funcional)

| Pieza | Dónde está | Qué hace |
|---|---|---|
| Captura en checkout | [checkout/page.tsx](../src/app/checkout/page.tsx) | Checkbox opcional "Nunca más olvides una fecha especial" con nombre, relación y fecha |
| Captura por WhatsApp | [agent.ts](../src/lib/agent.ts) — tool `save_special_date` | El agente de IA puede guardar la fecha si surge naturalmente en la conversación |
| Almacenamiento | [customers.ts](../src/lib/customers.ts) | `addSpecialDate`, `listSpecialDates`, `getUpcomingSpecialDates(daysAhead)` |
| Visualización | [/admin](../src/app/admin/page.tsx) | Lista todas las fechas especiales capturadas |
| Notificación de pedidos | [notify.ts](../src/lib/notify.ts) | Avisa al equipo por WhatsApp apenas se crea un pedido (web o chat) |

**Limitación actual, a propósito:** todo vive en un arreglo en memoria del
servidor (`customers.ts`, `orders.ts`). Se pierde cada vez que el servidor
se reinicia o se despliega de nuevo. Es perfecto para probar el flujo,
no para operar el negocio.

## 2. Qué falta para que sea 100% automático

### 2.1 Base de datos real (el bloqueante #1)

Sin esto, nada de lo demás tiene sentido: no hay a quién recordarle nada
si los datos desaparecen al reiniciar.

- **Recomendado:** Supabase (Postgres gratuito hasta cierto volumen,
  fácil de conectar desde Vercel) o Vercel Postgres.
- Tablas mínimas:
  - `customers` (phone, name, created_at)
  - `special_dates` (id, customer_phone, person_name, relationship, month_day, last_reminded_at)
  - `orders` (todo lo que hoy vive en `orders.ts`)
- Cambio de código: reemplazar los arrays en memoria de `customers.ts` y
  `orders.ts` por queries a la base de datos (mismo shape de funciones,
  para no tener que tocar el resto de la app).

### 2.2 Job programado (cron) que revisa fechas próximas

Una vez hay base de datos, se necesita algo que se ejecute **una vez al
día** y pregunte "¿quién cumple años en 3 días?".

- **Recomendado:** [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs)
  — ya estamos desplegados ahí, se configura con un archivo `vercel.json`:
  ```json
  {
    "crons": [{ "path": "/api/cron/reminders", "schedule": "0 14 * * *" }]
  }
  ```
  Esto llama a `/api/cron/reminders` todos los días a las 14:00 UTC
  (~9am Perú). Esa ruta ya está creada en este proyecto
  ([src/app/api/cron/reminders/route.ts](../src/app/api/cron/reminders/route.ts))
  y usa `getUpcomingSpecialDates(3)` + `sendWhatsAppMessage` — funciona
  en cuanto haya base de datos y credenciales de WhatsApp reales.

### 2.3 Plantilla de WhatsApp aprobada por Meta (el bloqueante #2, el que más se olvida)

Esto es una regla de la plataforma, no algo que yo pueda saltarme con
código: **WhatsApp solo deja iniciar una conversación con alguien que no
te ha escrito en las últimas 24 horas usando un "message template"
pre-aprobado por Meta.** Un recordatorio de cumpleaños es exactamente
ese caso: el negocio inicia el contacto, no responde dentro de una
sesión activa.

Pasos para conseguirlo (se hace una sola vez, dentro de Meta Business
Manager → WhatsApp Manager):
1. Crear una plantilla, categoría **Utility** (no Marketing, para evitar
   restricciones y costos más altos), por ejemplo:
   > "Hola {{1}}, en 3 días es el cumpleaños de {{2}}. ¿Quieres que te
   > ayudemos a sorprenderlo con flores o un detalle? Responde este
   > mensaje y coordinamos todo 🎉"
2. Enviarla a revisión (Meta tarda entre minutos y ~1 día hábil).
3. Una vez aprobada, el código le pasa las variables `{{1}}` y `{{2}}`
   en vez de mandar texto libre.

Sin esto, `sendWhatsAppMessage` con texto libre simplemente **fallará o
será bloqueado** si han pasado más de 24h desde el último mensaje del
cliente — no es opcional.

### 2.4 Consideraciones de buenas prácticas (no bloqueantes, pero importantes)

- **Consentimiento:** el checkbox en checkout ya funciona como opt-in
  explícito — mantenerlo, no capturar fechas sin que el cliente lo pida.
- **Evitar duplicados:** guardar `last_reminded_at` en la fecha especial
  para no mandar el recordatorio dos años seguidos el mismo día si el
  cron corre más de una vez, o para no reenviar si ya se envió este año.
- **Zona horaria:** Perú es UTC-5 todo el año (sin horario de verano),
  así que el cron a las 14:00 UTC siempre cae ~9am hora local.
- **Horario de envío:** no mandar mensajes de madrugada; con el cron fijo
  a media mañana esto ya queda resuelto.

## 3. Arquitectura objetivo (resumen visual)

```
Vercel Cron (diario, 9am Perú)
        │
        ▼
/api/cron/reminders  ──►  Base de datos (Supabase/Postgres)
        │                  "¿quién cumple en 3 días?"
        ▼
Meta WhatsApp Cloud API  ──►  Cliente recibe plantilla aprobada
        │
        ▼
Cliente responde  ──►  Webhook existente (/api/whatsapp/webhook)
        │
        ▼
Agente de IA (ya construido) toma el pedido, agenda delivery,
notifica al equipo de despacho (ya construido en notify.ts)
```

La parte de abajo del diagrama (agente, pedidos, notificación al
despacho) **ya está construida y funcionando** desde las fases
anteriores de este proyecto. Lo que falta es exclusivamente la mitad de
arriba: base de datos real, el cron, y la plantilla aprobada.

## 4. Plan de acción concreto, en orden

1. Crear cuenta en Supabase (o Vercel Postgres) y la tabla `special_dates`.
2. Migrar `customers.ts` y `orders.ts` de arrays en memoria a queries SQL
   (mismo nombre de funciones, para no romper nada que ya las usa).
3. Agregar `DATABASE_URL` a las variables de entorno de Vercel.
4. Crear la plantilla de WhatsApp en Meta Business Manager y esperar
   aprobación.
5. Agregar el archivo `vercel.json` con el cron (ya documentado arriba).
6. Probar el flujo completo con una fecha especial "de prueba" a 3 días.

## 5. Sobre el panel /admin

Hoy es un prototipo de un solo usuario con una contraseña compartida
(`ADMIN_PASSWORD`). Sirve para validar el concepto y ver pedidos/fechas
en tiempo real. Antes de que varias personas del equipo lo usen a
diario, conviene:

- Reemplazar la contraseña única por cuentas individuales (ej. NextAuth
  o Supabase Auth), para saber quién hizo qué cambio.
- Agregar acciones reales: marcar pedido como "despachado"/"entregado",
  editar/eliminar una fecha especial, buscar por cliente.

Esto no bloquea nada de lo anterior — el panel actual ya es útil tal
como está, esto es una mejora de comodidad para cuando el equipo crezca.
