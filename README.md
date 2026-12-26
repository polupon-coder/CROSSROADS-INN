# Crossroads Inn · Posada del Cruce

**Dirección del portal: https://crossroads-inn.polupon.workers.dev**

Portal con todos los juegos, publicado en Cloudflare (plan gratuito, sin límite de ancho de banda).
Cada juego está en su carpeta de este repositorio y se juega en `/<carpeta>/` del portal.
Es una página en español e inglés: sale en el idioma del navegador y se cambia con el botón ES | EN.

| Juego | Carpeta | Servidor |
|---|---|---|
| FANTASY ARMIES | [`fantasy-armies/`](fantasy-armies/README.md) | salas en línea en `cloudflare/worker.js` |
| BLACK CITY | [`black-city/`](black-city/) | no (estático) |
| BLIZZARD | [`blizzard/`](blizzard/) | no (estático) |
| ELFOS OSCUROS (en pruebas, sin tarjeta en la portada) | [`elfos-oscuros/`](elfos-oscuros/) | no (estático) |
| PIRATAS | [`piratas/`](piratas/README.md) | `piratas/src/server.js` (Socket.IO) |
| MANA | [`mana/`](mana/README.md) (inglés: `/mana/en/`) | `mana/servidor/servidor.js` |
| REGIUM | [`regium/`](regium/README.md) | `regium/src/server` (Socket.IO); la web es `regium/dist/client` |
| BOSQUE ENCANTADO | [`bosque-encantado/`](bosque-encantado/README.md) | `bosque-encantado/servidor.js` |
| IMPERIO | [`imperio/`](imperio/README.md) | `imperio/src/server` (Socket.IO); la web es `imperio/dist/client` |
| HÉROES | [`heroes/`](heroes/README.md) | `heroes/src/server.js` (Socket.IO) |
| ESCUELA DE MAGIA | [`escuela-de-magia/`](escuela-de-magia/README.md) | `escuela-de-magia/src/server.js` (Socket.IO) |

## Cloudflare

Todo se publica como un Worker de Cloudflare: `wrangler.jsonc` en la raíz y `cloudflare/worker.js`.
Cada push a `main` se publica solo (Cloudflare → Workers & Pages → crossroads-inn).

- Los archivos estáticos los sirve Cloudflare directamente. `.assetsignore` deja fuera el código de servidor.
- Los servidores de los juegos corren **sin cambios**, cada uno en su Durable Object. Las piezas de
  `cloudflare/compat/` imitan lo que usan de Node: Socket.IO (solo WebSocket), express, `http` (con
  Server-Sent Events) y `fs` (lo que guardan va a la base de datos del Durable Object).
- `cloudflare/preparar.js` se ejecuta en cada despliegue: listados de imágenes de HÉROES y ESCUELA DE
  MAGIA y la página de MANA (`mana/sitio/`, a partir de `mana/jugar.html`).
- REGIUM e IMPERIO: tras cambiar su cliente hay que volver a compilarlo
  (`cd regium && npm ci && npx vite build`) y subir `dist/client`.
- Los clientes usan rutas relativas (la página vive en `/<carpeta>/`) y Socket.IO con
  `path: <carpeta>/socket.io` y `transports: ['websocket']`.

## Añadir o cambiar un juego

Todo está en la lista `JUEGOS` al principio del código de `index.html`:
nombre, dirección, imagen y descripción (en `es` y `en`).
Si la dirección se deja vacía, la tarjeta sale como «Próximamente».

Las portadas (`img/*.webp`) ya llevan el marco de madera puesto.

## Publicar

Cada push a `main` se publica solo en Cloudflare (ver arriba). `render.yaml` queda de la etapa en Render.

## Probar en tu ordenador

Abre una terminal en esta carpeta y ejecuta `npx wrangler dev`: arranca el portal con todos los juegos y
sus servidores tal como en Cloudflare, en http://localhost:8787.
