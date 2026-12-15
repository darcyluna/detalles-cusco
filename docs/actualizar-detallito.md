# Cómo mantener a Detallito al día

Detallito (el chat de la web) y el asistente de WhatsApp leen las promos,
sorteos y campañas desde **un solo archivo**: `src/data/novedades.ts`.

## Agregar o cambiar una novedad

1. Abre `src/data/novedades.ts` (en GitHub puedes usar el lápiz ✏️ "Edit this file").
2. Copia un bloque `{ titulo, desde, hasta, detalle }` de la lista `NOVEDADES`.
3. Pon las fechas `desde` y `hasta` (AAAA-MM-DD). Detallito solo la menciona
   entre esas fechas; las vencidas se apagan solas, no hace falta borrarlas.
4. En `detalle`, escribe lo que el cliente debe saber, como se lo contarías
   en la tienda. Los precios del catálogo no van aquí: Detallito los consulta
   en vivo.
5. Guarda (commit) en `main` y publica la web (ver abajo).

Los enlaces de redes (WhatsApp, Instagram, Facebook) están en `REDES`, en el
mismo archivo.

El tono de Detallito (cálido, como alguien del equipo, mensajes cortos) está en
`src/lib/site-agent.ts`, en `SYSTEM_PROMPT`. Si alguien le pregunta directamente
si es un bot, lo reconoce y ofrece el WhatsApp para hablar con una persona.

## Publicar los cambios en detallescusco.com

Hoy el proyecto de Vercel **no está conectado** a este repositorio, así que un
cambio en GitHub no llega solo a la web. Dos formas:

**Opción recomendada (una sola vez):** conectar el repo a Vercel.
1. Entra a vercel.com → tu proyecto de detallescusco.com → **Settings → Git**.
2. **Connect Git Repository** → GitHub → `darcyluna/detalles-cusco`.
3. Production Branch: `main`.

Desde entonces, cada cambio que se guarde en `main` se publica solo en 1–2
minutos. Revisa que en **Settings → Environment Variables** sigan
`ANTHROPIC_API_KEY` y las demás variables de `.env.example`.

**Opción manual (cada vez):** desde una copia del repo en tu computadora,
con `main` actualizado:

```bash
git pull
npx vercel --prod
```
