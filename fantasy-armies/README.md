# FANTASY ARMIES

Estrategia en tiempo real con **pausa táctica**: siete razas (humanos, elfos, enanos, orcos,
gnomos, bestiales y silvanos), ocho tipos de tropa y tres modos de juego.

- **Destrucción total** (`TOTAL_ANNIHILATION`): elimina al ejército rival.
- **Captura de bandera** (`CAPTURE_THE_FLAG`): lleva la bandera enemiga a tu base.
- **Asesinato del general** (`KILL_THE_GENERAL`): mata al general rival y protege al tuyo.

Se juega contra la IA (4 dificultades), con dos jugadores en el mismo dispositivo (Tab cambia
de jugador) o **en línea** con un código de sala. Incluye un **editor de mapas** (`editor.html`).

## Jugar en tu ordenador

```
node servidor.js
```

y abre http://localhost:8080. (Sin el servidor también funciona abriendo la carpeta con
cualquier servidor estático, pero entonces no hay partidas en línea.)

## Publicar en Render

`render.yaml` (en la raíz del repositorio) crea el servicio web `fantasy-armies`
(**Root Directory** = `fantasy-armies`, arranque `node servidor.js`). Sin dependencias.
Las partidas en línea necesitan abrir el juego desde ese servicio.

## Estructura

| Carpeta | Contenido |
|---|---|
| `js/nucleo` | Simulación común: formaciones, movimiento, combate, rutas |
| `js/modos` | `GameMode`, `GameModeManager`, `VictoryConditionSystem`, banderas, bases, general y liderazgo, y los tres modos |
| `js/ia` | IA con una estrategia por modo |
| `js/red` | Partidas en línea: el anfitrión simula y envía el estado; el invitado envía órdenes |
| `js/render`, `js/ui` | Escena 3D, cámara, interfaz y menús |
| `js/editor` | Editor de mapas |
| `maps` | Escenarios incluidos (se generan con `node herramientas/generar_mapas.mjs`) |
| `assets` | Modelos 3D optimizados (GLB), texturas e interfaz |

Para añadir un modo nuevo: crea una clase que extienda `GameMode` y regístrala en
`js/modos/registro.js`. El núcleo no cambia.

Prueba automática (IA contra IA en todos los modos y mapas): `node test/simular.mjs`.
