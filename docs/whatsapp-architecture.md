# Arquitectura técnica del Agente de WhatsApp — Detalles Cusco

## 1. Comparación de opciones para conectar el número +51 926 827 355

| Opción | Cómo funciona | Costo aprox. | Pros | Contras |
|---|---|---|---|---|
| **Meta WhatsApp Cloud API** (recomendada) | API oficial de Meta, directa, sin intermediario | Gratis las primeras conversaciones de servicio/mes; luego se paga por conversación (más barato que BSPs) | Oficial, sin intermediarios, mejor soporte a futuro, control total | Requiere verificar negocio en Meta Business Manager, algo de configuración inicial |
| Twilio / 360dialog (BSP) | Intermediario que envuelve la Cloud API | Igual que Meta + fee del proveedor (~USD 0.005–0.02/msg extra) | Onboarding más guiado, dashboards propios | Costo extra, una capa más de dependencia |
| WhatsApp Business App + herramienta no-code (ej. Chatwoot, Manychat) | Conectan al número vía API no oficial o integraciones limitadas | Variable | Rápido de probar | No apto para automatización 24/7 robusta ni para "agendar delivery" con lógica real; riesgo de baneo por usar API no oficial |

**Recomendación:** usar la **Meta WhatsApp Cloud API** directamente. Es la
opción oficial, más económica a mediano plazo, y la que da control total
para construir el flujo de ventas y agendamiento descrito en
`whatsapp-agent-flow.md`.

### ⚠️ Importante sobre el número 926 827 355

Si ese número ya tiene WhatsApp (personal o Business App) instalado en un
celular, **no se puede usar al mismo tiempo** en la Cloud API y en la app
del teléfono. Hay dos caminos:

1. **Migrar ese número a la Cloud API**: se desactiva en la app del
   celular y pasa a ser gestionado 100% por la API (recomendado si es el
   número "oficial" del negocio).
2. **Usar un número nuevo** para la Cloud API y dejar el actual como está,
   si todavía lo necesitas en la app normal.

### Pasos para activarlo (una sola vez)

1. Crear cuenta en [Meta for Developers](https://developers.facebook.com/)
   y un **Meta Business Account**.
2. Crear una app tipo "Business" → agregar el producto **WhatsApp**.
3. Verificar el negocio (razón social, documento, etc. — puede tomar 1-3
   días hábiles).
4. Agregar el número +51 926 827 355 como número de WhatsApp Business de
   la app (o comprar un número de prueba primero para desarrollar).
5. Generar un **token permanente** (vía un System User) y copiar el
   **Phone Number ID**.
6. Configurar el **webhook** (URL de nuestro backend) con un
   *verify token* propio.

## 2. Arquitectura propuesta

```
WhatsApp (usuario)
      │
      ▼
Meta Cloud API  ──── webhook POST ───►  Backend (Next.js API route)
      ▲                                        │
      │ respuesta (Send Message API)           ▼
      └───────────────────────────────  Motor del agente
                                         (Claude API + tools)
                                                │
                                ┌───────────────┼───────────────┐
                                ▼               ▼               ▼
                         Catálogo (data/     Base de datos    Notificación
                         products.ts /       de pedidos       interna al
                         futura tabla)       (Postgres/        equipo
                                              Supabase)        (WhatsApp/
                                                                Telegram)
```

### Componentes

- **Backend**: ruta `src/app/api/whatsapp/webhook/route.ts` en el mismo
  proyecto Next.js (ver scaffold ya creado). `GET` para la verificación
  inicial de Meta, `POST` para recibir mensajes entrantes.
- **Motor del agente**: Claude API (Anthropic) con *tool use* — el modelo
  nunca inventa catálogo, precios ni horarios: todo pasa por funciones:
  - `get_catalog(categoria?)`
  - `get_product(slug)`
  - `get_delivery_slots(zona, fecha)`
  - `create_order(payload)`
  - `escalate_to_human(motivo)`
- **Estado de conversación**: por ahora en memoria/KV simple por número de
  teléfono (TTL de inactividad); a futuro, tabla `conversations` en la
  base de datos para persistencia real y multi-instancia.
- **Base de datos de pedidos**: recomendado Supabase (Postgres gratuito,
  fácil de integrar) o cualquier Postgres. Tablas mínimas:
  `orders`, `order_items`, `delivery_zones`, `delivery_slots`.
- **Notificación interna**: cuando se confirma un pedido o se escala a
  humano, el backend envía un mensaje (vía la misma Cloud API) a un
  número interno del equipo, o a un canal de Telegram/Slack si se
  prefiere separar tráfico de clientes y de equipo.

### Variables de entorno necesarias (ver `.env.example`)

```
WHATSAPP_VERIFY_TOKEN=     # token que tú inventas, para la verificación del webhook
WHATSAPP_ACCESS_TOKEN=     # token permanente generado en Meta
WHATSAPP_PHONE_NUMBER_ID=  # ID del número en Meta
ANTHROPIC_API_KEY=         # para el motor conversacional (Claude API)
INTERNAL_ALERT_WHATSAPP=   # número interno del equipo para notificaciones
DATABASE_URL=              # Postgres/Supabase, cuando se conecte almacenamiento real
```

## 3. Qué ya está listo vs. qué falta

**Ya está (en este proyecto):**
- Catálogo tipado (`src/data/products.ts`) reusable como fuente de verdad
  para la tool `get_catalog`.
- Scaffold del webhook (`src/app/api/whatsapp/webhook/route.ts`) con
  verificación GET, recepción POST, y definición de tools lista para
  conectar al modelo — actualmente responde con un mensaje de eco/plantilla
  porque no hay credenciales reales todavía.
- Flujo conversacional documentado (`whatsapp-agent-flow.md`) como guion
  base para los prompts del sistema del agente.

**Falta para producción real:**
- Verificar el negocio en Meta y obtener credenciales reales.
- Definir zonas y franjas de delivery reales en Cusco (para
  `get_delivery_slots`).
- Conectar una base de datos real de pedidos (hoy es un store en memoria
  de ejemplo).
- Definir método(s) de pago reales (Yape/Plin, pasarela online) e
  integrarlos o al menos el flujo de verificación manual.
- Desplegar el proyecto a un hosting (Vercel es lo más simple para
  Next.js) con HTTPS para que Meta pueda llamar al webhook.
