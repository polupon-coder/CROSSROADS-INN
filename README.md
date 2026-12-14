# Crossroads Inn · Posada del Cruce

**Dirección del portal: https://crossroads-inn.polupon.workers.dev**

Portal con todos los juegos: cada tarjeta lleva a su juego publicado en Render.
Es una página estática (sin servidor), en español e inglés: sale en el idioma
del navegador y se cambia con el botón ES | EN.

| Juego | Dirección |
|---|---|
| BLACK CITY | `/black-city/` del portal (juego estático en la carpeta [`black-city/`](black-city/)) |
| FANTASY ARMIES | `/fantasy-armies/` del portal (en línea: servicio `fantasy-armies` de Render, ver [`fantasy-armies/`](fantasy-armies/README.md)) |
| IMPERIO | https://imperio-re8d.onrender.com |
| BOSQUE ENCANTADO | https://bosque-encantado.onrender.com |
| REGIUM | https://regium-bcii.onrender.com |
| MANA | https://mana-qupu.onrender.com (inglés: `/en`) |
| HÉROES | https://heroes-q423.onrender.com |
| ESCUELA DE MAGIA | https://magic-school-wsiz.onrender.com |
| PIRATAS | https://piratas-az7b.onrender.com |

BOSQUE ENCANTADO está en la carpeta [`bosque-encantado/`](bosque-encantado/README.md),
con su propio servidor (servicio web de Render con «Root Directory» = `bosque-encantado`).

## Cloudflare (plan gratuito, sin límite de ancho de banda)

El portal, BLACK CITY y FANTASY ARMIES (con sus partidas en línea) se publican también como un Worker
de Cloudflare: `wrangler.jsonc` en la raíz y `cloudflare/worker.js` (enlace de salas con un Durable Object).
Cloudflare → Workers & Pages → Crear → Importar un repositorio → este repositorio, rama `main`,
comando de despliegue `npx wrangler deploy`. Cada push a `main` se publica solo.

## Añadir o cambiar un juego

Todo está en la lista `JUEGOS` al principio del código de `index.html`:
nombre, dirección, imagen y descripción (en `es` y `en`).
Si la dirección se deja vacía, la tarjeta sale como «Próximamente».

Las portadas (`img/*.webp`) ya llevan el marco de madera puesto.

## Publicar

En Render: **New → Static Site** → este repositorio → rama `main`,
*Publish Directory* `.` y sin comando de compilación (o **New → Blueprint**,
que lee `render.yaml`). Cada cambio que se sube a `main` se publica solo.

## Probar en tu ordenador

Abre una terminal en esta carpeta y ejecuta `python3 -m http.server`;
luego abre http://localhost:8000.
