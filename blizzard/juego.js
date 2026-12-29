// BLIZZARD · prototipo del capítulo 1 (La llanura nevada).
// three.js (r128) y GLTFLoader llegan como globales. Los modelos están en modelos/:
// el personaje con sus animaciones de Mixamo, la capa, la plataforma y los kits de rocas y ruinas.
// Unidades: 1 B (la altura de Blizzard) = 1,6 unidades del mundo.
(async () => {
"use strict";

// ─── Carga de modelos ──────────────────────────────────────────────────────
if (!document.body) await new Promise(ok => addEventListener("DOMContentLoaded", ok));
// Idioma: español o inglés (se elige en la portada y se recuerda). Los textos se escriben en español y
// se traducen al mostrarlos con tr().
let idioma = "es";
try { idioma = localStorage.getItem("blizzard-idioma") || ((navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en"); } catch { idioma = (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en"; }
const INGLES = {
  "Cargando…": "Loading…",
  "Meditando…": "Meditating…",
  "La paciencia es amarga, pero sus frutos son dulces.": "Patience is bitter, but its fruit is sweet.",
  "Una puerta sellada.\nSube a la plataforma.": "A sealed door.\nClimb onto the platform.",
  "Cruza por la pilastra.": "Cross on the fallen pillar.",
  "E alza las rocas.": "E lifts the rocks.",
  "Falta una chispa. Recógela con magia.": "One spark left. Gather it with magic.",
  "Faltan chispas. Recógelas con magia.": "Sparks missing. Gather them with magic.",
  "Recoge las chispas:\nacércate a una y pulsa ◇.": "Gather the sparks:\nget close to one and press ◇.",
  "Recoge las chispas:\nacércate a una y pulsa E.": "Gather the sparks:\nget close to one and press E.",
  "◇ alza las rocas.": "◇ lifts the rocks.",
  "Muy alta. Salta y usa el viento.": "Too high. Jump and use the wind.",
  "Se rompe. ¡Corre y salta!": "It's breaking. Run and jump!",
  "Más separadas. ¡Salta rápido!": "Further apart. Jump fast!",
  "Las columnas se hunden.": "The columns sink.",
  "Te saliste.": "You went off the line.",
  "Soltaste.": "You let go.",
  "Se borró.": "It faded.",
  "Otra vez.": "Try again.",
  "Pon el dedo en el punto. Resigue la figura.": "Put your finger on the dot. Trace the figure.",
  "Pulsa en el punto. Resigue sin soltar.": "Press on the dot. Trace without letting go.",
  "Santuario del giro": "Sanctuary of the Turn",
  "Santuario de la revelación": "Sanctuary of Revelation",
  "Santuario de la onda": "Sanctuary of the Wave",
  "Santuario del puente": "Sanctuary of the Bridge",
  "Los puentes se tienden al cambiar las cosas.": "Bridges are laid when things change.",
  "El puente está tendido.": "The bridge is laid.",
  "Una pared de hielo. Rómpela con la onda.": "A wall of ice. Break it with the wave.",
  "Una pared de hielo.": "A wall of ice.",
  "Una pared de hielo.\nRómpela con la onda: mantén E.": "A wall of ice.\nBreak it with the wave: hold E.",
  "Un gólem guarda la plataforma.\nEmpújalo al vacío con la onda: mantén E.": "A golem guards the platform.\nPush it into the void with the wave: hold E.",
  "Un gólem guarda la plataforma.\nEmpújalo al vacío con la onda: mantén ◇.": "A golem guards the platform.\nPush it into the void with the wave: hold ◇.",
  "El gólem cae al vacío.": "The golem falls into the void.",
  "Los bloques de hielo cierran el paso.\nRómpelos con otra onda: mantén E.": "The ice blocks close the way.\nBreak them with another wave: hold E.",
  "Los bloques de hielo cierran el paso.\nRómpelos con otra onda: mantén ◇.": "The ice blocks close the way.\nBreak them with another wave: hold ◇.",
  "Una pared de hielo.\nRómpela con la onda: mantén ◇.": "A wall of ice.\nBreak it with the wave: hold ◇.",
  "Junto a una viga, pulsa ◇: gira.\nAlinéalas para tender el puente.": "Next to a beam, press ◇: it turns.\nAlign them to lay the bridge.",
  "Junto a una viga, pulsa E: gira.\nAlinéalas para tender el puente.": "Next to a beam, press E: it turns.\nAlign them to lay the bridge.",
  "Un juego de Pol Lupon": "A game by Pol Lupon",
  "Mantén ◇ unos instantes:\nla magia se carga y estalla en una onda.": "Hold ◇ for a moment:\nthe magic charges and bursts into a wave.",
  "Mantén E unos instantes:\nla magia se carga y estalla en una onda.": "Hold E for a moment:\nthe magic charges and bursts into a wave.",
  "Todo gran viaje comienza con un pequeño paso.": "Every great journey begins with a small step.",
  "Lo importante no es el destino, sino el camino.": "What matters is not the destination, but the path.",
  "Para encontrarse, a veces hay que perderse.": "To find yourself, sometimes you must get lost.",
  "El mayor viaje es hacia uno mismo.": "The greatest journey is the one within.",
  "Lo que buscas cambia mientras caminas.": "What you seek changes as you walk.",
  "Caminante, no hay camino,\nse hace camino al andar.": "Wanderer, there is no road;\nthe road is made by walking.",
  "En desarrollo…": "In development…",
  "Desliza a los lados la bola de salto\npara girar la cámara.": "Swipe the jump ball sideways\nto turn the camera.",
  "V y B giran la cámara.": "V and B turn the camera.",
  "Una columna de runas ante una sima.\nSube a la plataforma.": "A rune column before a chasm.\nClimb onto the platform.",
  "Un monolito cubierto de nieve.\nAprende el barrido en la plataforma.": "A snow-covered monolith.\nLearn the sweep on the platform.",
  "Cada monolito guarda la runa de una piedra de la columna:\nI, la de arriba; IV, la de abajo.": "Each monolith keeps the rune of one stone of the column:\nI, the top one; IV, the bottom one.",
  "Ante un monolito, agáchate y pulsa ◇:\nel viento barre su nieve.": "Facing a monolith, crouch and press ◇:\nthe wind sweeps its snow.",
  "Ante un monolito, agáchate (C) y pulsa E:\nel viento barre su nieve.": "Facing a monolith, crouch (C) and press E:\nthe wind sweeps its snow.",
  "La columna cae sobre la sima.": "The column falls across the chasm.",
  "Nieve que se hunde por todas partes.": "Sinking snow everywhere.",
  "Agáchate y barre: el viento descubre el paso.": "Crouch and sweep: the wind uncovers the path.",
  "E gira la piedra marcada.\nAgachado (C) y E, la marca baja.": "E turns the marked stone.\nCrouch (C) and E moves the mark down.",
  "◇ gira la piedra marcada.\nAgachado, ◇ baja la marca.": "◇ turns the marked stone.\nCrouched, ◇ moves the mark down.",
  "Santuario del bastón": "Sanctuary of the Staff",
  "Santuario de las rocas": "Sanctuary of the Rocks",
  "Santuario de la puerta": "Sanctuary of the Door",
  "El viento te recoge.": "The wind catches you.",
  "El viento te recoge. Necesitas algo más.": "The wind catches you. You need something more.",
  "La llanura nevada": "The Snowy Plain",
  "Bastón encontrado. En el aire, ◇ impulsa.": "Staff found. In the air, ◇ boosts you.",
  "Bastón encontrado. En el aire, E impulsa.": "Staff found. In the air, E boosts you.",
  "◇ gira la piedra marcada por la espiral;\nagachado, la de abajo.": "◇ turns the stone marked by the spiral;\ncrouching, the lower one.",
  "E gira la piedra marcada por la espiral;\nagachado (C), la de abajo.": "E turns the stone marked by the spiral;\ncrouching (C), the lower one.",
  "Desde la plataforma, agáchate\ny ◇ abre la puerta.": "From the platform, crouch\nand ◇ opens the door.",
  "Desde la plataforma, agáchate\ny E abre la puerta.": "From the platform, crouch\nand E opens the door.",
  "◇ alza una roca. ◇ otra vez la suelta.": "◇ lifts a rock. ◇ again drops it.",
  "E alza una roca. E otra vez la suelta.": "E lifts a rock. E again drops it.",
  "Agáchate y pulsa ◇.": "Crouch and press ◇.",
  "Agáchate (C) y pulsa E.": "Crouch (C) and press E.",
  "Demasiado grande.": "Too big.",
  "Pon las runas como las viste\nen el camino, en orden.": "Set the runes as you saw them\non the way, in order.",
  "Columnas de runas.\nVuelve a la plataforma.": "Rune columns.\nGo back to the platform.",
  "Cruza por las pilastras.": "Cross on the pillars.",
  "Desliza arriba para saltar.": "Swipe up to jump.",
  "Salta con Espacio.": "Jump with Space.",
  "Desliza abajo para agacharte.": "Swipe down to crouch.",
  "Agáchate con C.": "Crouch with C.",
  "Algo se alza a lo lejos.": "Something rises in the distance.",
  "Rocas en el paso. Apártalas.": "Rocks block the way. Move them aside.",
  "Rocas en el paso. Vuelve a la plataforma.": "Rocks block the way. Go back to the platform.",
  "Una grieta. Corre, salta y usa el viento.": "A crevasse. Run, jump and use the wind.",
  "Muy alto. Usa el viento.": "Too high. Use the wind.",
  "Continuará…": "To be continued…",
 "Una grieta. Corre y salta.": "A crevasse. Run and jump.",
 "Sáltala.": "Jump over it.",
 "Nieve que se hunde.\n¡Sáltala corriendo!": "Sinking snow.\nRun and jump over it!",
 "Sube de piedra en piedra.": "Climb from stone to stone.",
 "Muy ancha. Salta y usa el viento.": "Too wide. Jump and use the wind.",
 "Otra puerta sellada.\nSube a la plataforma.": "Another sealed door.\nClimb onto the platform.",
  "Viaje": "Journey",
  "Santuarios": "Sanctuaries",
  "Volver": "Back",
  "caminar": "walk",
  "Mayúsculas": "Shift",
  "correr": "run",
  "Espacio": "Space",
  "saltar": "jump",
  "agacharse": "crouch",
  "WASD mover · Mayús correr · Espacio saltar · C agacharse · E viento · V B cámara": "WASD move · Shift run · Space jump · C crouch · E wind · V B camera",
  "Salir a la portada": "Back to the title",
  "Viento": "Wind"
};
const tr = t => idioma === "en" ? INGLES[t] ?? t : t;
document.documentElement.lang = idioma;
const aviso = document.createElement("p");
aviso.innerHTML = `<span class="medita">${tr("Meditando…")}</span><small>${tr("La paciencia es amarga, pero sus frutos son dulces.").replace(/,\s*/, ",<br>")}</small><style>@keyframes medita { 0%, 100% { opacity: 1 } 50% { opacity: .25 } } .medita { animation: medita 2.4s ease-in-out infinite; } #carga, .carga { text-align: center; } #carga small, .carga small { display: block; margin-top: 44px; font-size: 15px; font-style: italic; opacity: .7; }</style>`; aviso.id = "carga";
aviso.style.cssText = "position:fixed;inset:0;margin:0;display:grid;place-content:center;font:20px Georgia,serif;color:#1f2a3d;background:#c9d8ee;z-index:9";
const avisoHTML = aviso.innerHTML, avisoCSS = aviso.style.cssText;   /* (la misma pantalla de meditar, para cuando se empieza en un santuario) */
document.body.appendChild(aviso);
const cargador = new THREE.GLTFLoader();
// (si la página no trae el descompresor de modelos —la app instalada no lo traía—, el juego lo carga él mismo: sin él se quedaba en «Meditando…»)
if (!window.MeshoptDecoder) for (const cdn of ["https://cdn.jsdelivr.net/npm/three@0.128.0", "https://unpkg.com/three@0.128.0"]) {
  await new Promise(ok => { const e = document.createElement("script"); e.src = cdn + "/examples/js/libs/meshopt_decoder.js"; e.onload = e.onerror = ok; document.head.appendChild(e); });
  if (window.MeshoptDecoder) break; }
if (window.MeshoptDecoder) cargador.setMeshoptDecoder(window.MeshoptDecoder);   /* (los modelos van comprimidos: la mitad de descarga) */
// Los modelos comprimidos guardan normales y UV en enteros: al cargar, otra vez en decimales (el resto del juego los lee así).
function desempacar(gl) { if (!(gl.asset && gl.asset.extras && gl.asset.extras.blizzardQ)) return gl;
  gl.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry; for (const k in g.attributes) { const a = g.attributes[k]; if (!a.normalized || a.isInterleavedBufferAttribute) continue;
    const n = a.count * a.itemSize, f = new Float32Array(n), d = a.array instanceof Int8Array ? 127 : a.array instanceof Uint8Array ? 255 : a.array instanceof Int16Array ? 32767 : 65535;
    for (let i = 0; i < n; i++) f[i] = Math.max(-1, a.array[i] / d); g.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize)); } });
  return gl; }
// En el artefacto de claude.ai los GLB van en JSON (base64), porque allí no se sirven archivos .glb.
const cargar = nombre => (window.BLIZZARD_MODELOS_JSON
  ? fetch("modelos/" + nombre + ".json").then(r => r.json()).then(o => fetch("data:application/octet-stream;base64," + o.glb).then(r => r.arrayBuffer()).catch(() => {
      const bin = atob(o.glb), buf = new Uint8Array(bin.length);   /* (si el navegador no deja leer data:, a mano) */
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      return buf.buffer;
    })).then(buf => new Promise((ok, ko) => cargador.parse(buf, "", ok, ko)))
  : new Promise((ok, ko) => cargador.load("modelos/" + nombre + ".glb", ok, undefined, ko))).then(desempacar);
// La capa es de tela simulada hecha aquí (ver «Capa de tela»): el modelo de capa no se carga.
const CON_CAPA = false;
const [gPersonaje, gPlataforma, gRocas, gRuinas, gPilares, gPlatSimple, gMuro, gLadrillos, gEscudo, gAnilloP, gHuella, gPlatAntigua, gAcantilado, gEsfera, gEscalinata, gRuinaAlta, gPuente, gArcoRuina, gCamino, gHieloA, gHieloB, gIceberg, gBloques, gCristal, gRuinaAntigua, gPortalRuina, gPlataformaRuina, gEscaleraPiedra, gGolemPiedra, gGolemRoca, gRuinaPiedra, gPlatFlotante, gRocaBrillante, gArcoRoca, gCapa] = await Promise.all(["personaje", "plataforma", "rocas", "ruinas", "pilares", "plataforma_simple", "muro", "ladrillos", "escudo", "anillo_piedra", "huella", "plataforma_antigua", "acantilado", "esfera", "escalinata", "ruina_alta", "puente", "arco_ruina", "camino", "hielo_bloque", "hielo_azul", "iceberg", "bloques", "cristal", "ruina_antigua", "portal_ruina", "plataforma_ruina", "escalera_piedra", "golem_piedra", "golem_roca", "ruina_piedra", "plataforma_flotante", "roca_brillante", "arco_roca", ...(CON_CAPA ? ["capa"] : [])].map(cargar));
// Los golems (12 MB) solo salen más adelante: se bajan cuando el juego ya ha empezado (en el editor, antes, porque se colocan).
let gGolemAnim = null, gGolemGrande = null, gGolemAnims = null;
const golemsListos = new Promise(ok => setTimeout(ok, window.BLIZZARD_EDITOR ? 0 : 1500)).then(() => Promise.all(["golem_anim", "golem_grande"].map(cargar))).then(([a, b]) => { gGolemAnim = a; gGolemGrande = b; cargar("golem_anims").then(c => { gGolemAnims = c; }).catch(() => {}); });
if (window.BLIZZARD_EDITOR) await golemsListos;
// Modelos añadidos para el editor (estatua, escaleras, esqueletos…): pesan, así que se bajan en segundo plano
// (en el editor, antes de abrir el catálogo); su piedra, al gris azulado del juego.
const EXTRAS = ["estatua_piedra", "escalera_caracol", "brazo_piedra", "esqueleto_ballena", "esqueleto_mamut", "esqueleto_dragon", "escalera_ruina", "arco_ruina_piedra"], gExtras = {};
const extrasListos = new Promise(ok => setTimeout(ok, window.BLIZZARD_EDITOR ? 0 : 2500)).then(() => Promise.all(EXTRAS.map(n => cargar(n).then(g => { prepararExtra(g); gExtras[n] = g; }).catch(e => console.warn("modelo", n, e)))));
function prepararExtra(g) { g.scene.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; if (!Object.keys(o.geometry.morphAttributes || {}).length) o.geometry = facetar(o.geometry); if (o.material && o.material.precision === undefined) o.material.precision = null; const m = o.material, img = m.map && m.map.image;
  if (img && !(m.map.userData && m.map.userData.gris)) { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114; a[i] = l * 0.9; a[i + 1] = l * 0.96; a[i + 2] = Math.min(255, l * 1.1); }
    x.putImageData(d, 0, 0); m.map.image = c; m.map.userData = Object.assign(m.map.userData || {}, { gris: true }); }
  if (m.map) { m.map.encoding = THREE.LinearEncoding; m.map.anisotropy = 8; m.map.needsUpdate = true; } }); }
if (window.BLIZZARD_EDITOR) await extrasListos;
// Piedra facetada (aristas definidas, como talladas): cada cara con su normal propia y las grietas oscurecidas.
// Con «celdas», además se simplifica la pieza (vértices agrupados en una rejilla: menos triángulos). Sin ellas,
// la forma queda exacta (lo que se pisa o choca no cambia). Lo oscuro va en el atributo «oscuroF»: las mallas
// que no lo llevan leen 0 (sin cambio).
{ const L = THREE.ShaderLib; for (const k of ["standard", "physical"]) if (L[k] && !L[k].vertexShader.includes("oscuroF")) {
    L[k].vertexShader = "attribute float oscuroF;\nattribute vec4 normalS;\nattribute vec4 capaN;\nvarying vec4 vCapa;\nvarying float vOscuroF;\nvarying vec4 vNormalSV;\nvarying vec3 vMundoR;\n" + L[k].vertexShader.replace("#include <begin_vertex>", "vNormalSV = vec4(normalMatrix * normalS.xyz, normalS.w); if (normalS.w < 0.5) objectNormal = normalS.xyz;\n#include <begin_vertex>\n vOscuroF = oscuroF; vCapa = vec4(0.0);\n#if defined(USE_FOG) && !defined(USE_SKINNING) && !defined(SIN_CAPA)\n if (dot(capaN.xyz, capaN.xyz) > 0.1) { mat4 mC = MATMUNDO; vec3 eC = vec3(dot(mC[0].xyz, mC[0].xyz), dot(mC[1].xyz, mC[1].xyz), dot(mC[2].xyz, mC[2].xyz)); vCapa = vec4(normalize(mat3(mC) * (capaN.xyz / eC)).y, 1.0, normalize(mat3(mC) * (objectNormal / eC)).y, capaN.w); transformed += vec3(mC[0].y, mC[1].y, mC[2].y) / eC * (0.1 * smoothstep(0.4, 0.9, vCapa.x)); }\n#endif\n vMundoR = (modelMatrix * vec4(transformed, 1.0)).xyz;");   /* (la luz ya va con la normal plana de la cara; lo de después —la nieve— con la suave: sin bordes poligonales) */
    L[k].fragmentShader = "varying vec4 vCapa;\nvarying float vOscuroF;\nvarying vec4 vNormalSV;\nvarying vec3 vMundoR;\n" + L[k].fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n float nevS = vNormalSV.w < 0.5 ? smoothstep(0.38, 0.6, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))) : 0.0; diffuseColor.rgb *= 1.0 - vOscuroF * (1.0 - nevS);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n if (vNormalSV.w < 0.5 && dot(vNormalSV.xyz, vNormalSV.xyz) > 1e-6) { float lumN = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); float kS = max(nevS, smoothstep(0.5, 0.75, lumN)); vec3 nS = normalize(vNormalSV.xyz); normal = normalize(mix(normal, nS, kS)); }"); } }   /* (donde hay nieve —lo claro—, la luz con la normal suave: la nieve, redondeada; la piedra, en caras) */
function facetarModelo(g, celdas = 0) { g.scene.traverse(o => { if (o.isMesh && !Object.keys(o.geometry.morphAttributes || {}).length) o.geometry = facetar(o.geometry, o.geometry.userData.celdasC ? 0 : celdas);   /* (los modelos que ya vienen simplificados de archivo, solo facetados) */ }); }
// Normales por ángulo: las caras vecinas que apenas se doblan se funden (sin triángulos a la vista) y las
// aristas de verdad (más de ~48°: esquinas de sillares, roturas) quedan marcadas.
function suavizarCaras(g, ids) {
  const p = g.attributes.position.array, N = p.length / 3, F = new Float32Array(N), L = new Float32Array(N / 3), sal = new Float32Array(N * 3); let id = ids;
  if (!id) { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 3) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); }
    const e = 16000 / (Math.max(x1 - x0, y1 - y0, z1 - z0) || 1), M = new Map(); id = new Int32Array(N);
    for (let i = 0; i < N; i++) { const k = (Math.round((p[i * 3] - x0) * e) * 16384 + Math.round((p[i * 3 + 1] - y0) * e)) * 16384 + Math.round((p[i * 3 + 2] - z0) * e); let q = M.get(k); if (q === undefined) { q = M.size; M.set(k, q); } id[i] = q; } }
  for (let t = 0; t < N; t += 3) { const a = t * 3, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2];
    F[t] = uy * vz - uz * vy; F[t + 1] = uz * vx - ux * vz; F[t + 2] = ux * vy - uy * vx; L[t / 3] = Math.hypot(F[t], F[t + 1], F[t + 2]); }
  let maxId = 0; for (let i = 0; i < N; i++) maxId = Math.max(maxId, id[i]); const cab = new Int32Array(maxId + 1).fill(-1), sig = new Int32Array(N); for (let i = 0; i < N; i++) { sig[i] = cab[id[i]]; cab[id[i]] = i; }
  for (let i = 0; i < N; i++) { const t = i - i % 3, l = L[t / 3]; let x = 0, y = 0, z = 0;
    for (let q = cab[id[i]]; q >= 0; q = sig[q]) { const u = q - q % 3, m = L[u / 3]; if (l > 0 && m > 0 && F[t] * F[u] + F[t + 1] * F[u + 1] + F[t + 2] * F[u + 2] < 0.67 * l * m) continue; x += F[u]; y += F[u + 1]; z += F[u + 2]; }
    const n = Math.hypot(x, y, z) || 1; sal[i * 3] = x / n; sal[i * 3 + 1] = n === 1 && !x && !y && !z ? 1 : y / n; sal[i * 3 + 2] = z / n; }
  g.setAttribute("normal", new THREE.BufferAttribute(sal, 3));
}
function facetar(geo, celdas = 0, aristas = false) {
  const nO0 = geo.attributes.normal;
  const pa = geo.attributes.position, n0 = geo.index ? geo.index.count : pa.count, ix = geo.index ? geo.index.array : null, iv = i => ix ? ix[i] : i;
  const v = new THREE.Vector3(), bb = new THREE.Box3(); for (let i = 0; i < n0; i++) bb.expandByPoint(v.fromBufferAttribute(pa, iv(i)));
  const t = bb.getSize(new THREE.Vector3()), tam = Math.max(t.x, t.y, t.z) || 1, paso = celdas ? tam / celdas : 1e-4 * tam, pasoC = celdas ? paso : tam / ((geo.userData && geo.userData.celdasC) || 64), clave = new Map(), suma = [];
  const id = !celdas ? k => k : k => { v.fromBufferAttribute(pa, k); const q = Math.round((v.x - bb.min.x) / paso) + "_" + Math.round((v.y - bb.min.y) / paso) + "_" + Math.round((v.z - bb.min.z) / paso);
    let c = clave.get(q); if (c === undefined) { c = suma.length; clave.set(q, c); suma.push([0, 0, 0, 0]); } const s = suma[c]; s[0] += v.x; s[1] += v.y; s[2] += v.z; s[3]++; return c; };
  const tri = [], org = [], visto = celdas ? new Set() : null;
  for (let i = 0; i + 2 < n0; i += 3) { const a = id(iv(i)), b = id(iv(i + 1)), c = id(iv(i + 2));
    if (celdas) { if (a === b || b === c || a === c) continue; const k = a < b ? (b < c ? a + "," + b + "," + c : a < c ? a + "," + c + "," + b : c + "," + a + "," + b) : (a < c ? b + "," + a + "," + c : b < c ? b + "," + c + "," + a : c + "," + b + "," + a); if (visto.has(k)) continue; visto.add(k); }
    tri.push(a, b, c); org.push(iv(i), iv(i + 1), iv(i + 2)); }   /* (sin simplificar no se quita ninguna cara ni se mueve ningún vértice: los grupos de material siguen valiendo) */
  const P3 = celdas ? suma.map(s => new THREE.Vector3(s[0] / s[3], s[1] / s[3], s[2] / s[3])) : Array.from({ length: pa.count }, (_, k) => new THREE.Vector3().fromBufferAttribute(pa, k)), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3();
  const NV = P3.map(() => new THREE.Vector3()), VC = P3.map(() => new THREE.Vector3()), NC = new Float32Array(P3.length);
  for (let i = 0; i < tri.length; i += 3) { const A = P3[tri[i]]; e1.subVectors(P3[tri[i + 1]], A); e2.subVectors(P3[tri[i + 2]], A); n.crossVectors(e1, e2);
    for (let j = 0; j < 3; j++) { const a = tri[i + j]; NV[a].add(n); for (let k = 1; k < 3; k++) { VC[a].add(P3[tri[i + (j + k) % 3]]); NC[a]++; } } }
  const cav = P3.map((p, a) => NC[a] ? VC[a].clone().divideScalar(NC[a]).sub(p).dot(NV[a].normalize()) / pasoC : 0);   /* (cuánto se hunde cada vértice entre sus vecinos: las grietas) */
  const N = tri.length, g = new THREE.BufferGeometry(), arr = new Float32Array(N * 3), osc = new Float32Array(N), extra = {};
  for (const nom in geo.attributes) if (nom !== "position" && nom !== "normal" && nom !== "oscuroF" && nom !== "normalS" && nom !== "capaN") { const a = geo.attributes[nom], T = a.isInterleavedBufferAttribute ? a.data.array.constructor : a.array.constructor; extra[nom] = [a, new T(N * a.itemSize)]; }   /* (mismo tipo: los pesos de los golems van en enteros normalizados) */
  for (let i = 0; i < N; i += 3) {
    for (let j = 0; j < 3; j++) { const grieta = Math.min(1, Math.max(0, (cav[tri[i + j]] - 0.12) / 0.35)), o = 1 - 0.95 * (1 - grieta * 0.55);   /* (lo oscuro, por vértice: se funde entre caras) */
      const p = P3[tri[i + j]]; arr[(i + j) * 3] = p.x; arr[(i + j) * 3 + 1] = p.y; arr[(i + j) * 3 + 2] = p.z; osc[i + j] = o;
      for (const nom in extra) { const [a, out] = extra[nom], s = a.itemSize, q = org[i + j], d = (i + j) * s; out[d] = a.getX(q); if (s > 1) out[d + 1] = a.getY(q); if (s > 2) out[d + 2] = a.getZ(q); if (s > 3) out[d + 3] = a.getW(q); } } }
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); for (const nom in extra) g.setAttribute(nom, new THREE.BufferAttribute(extra[nom][1], extra[nom][0].itemSize, extra[nom][0].normalized));
  g.setAttribute("oscuroF", new THREE.BufferAttribute(osc, 1));
  { const ns = new Float32Array(N * 4), nO = !celdas && geo.attributes.normal;   /* (normal suave de cada esquina, para la nieve: la del modelo, o la media de las caras) */
    for (let i = 0; i < N; i++) { const q = nO ? org[i] : tri[i]; if (nO) { ns[i * 4] = nO.getX(q); ns[i * 4 + 1] = nO.getY(q); ns[i * 4 + 2] = nO.getZ(q); } else { ns[i * 4] = NV[q].x; ns[i * 4 + 1] = NV[q].y; ns[i * 4 + 2] = NV[q].z; } }
    g.setAttribute("normalS", new THREE.BufferAttribute(ns, 4)); } g.setIndex(Array.from({ length: N }, (_, i) => i)); if (nO0 && !celdas && !aristas) { const nn = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const q = org[i]; nn[i * 3] = nO0.getX(q); nn[i * 3 + 1] = nO0.getY(q); nn[i * 3 + 2] = nO0.getZ(q); } g.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); } else suavizarCaras(g, celdas ? tri : null);   /* (la normal del propio modelo: su forma, sin caras a la vista) */
  if (!celdas) for (const gr of geo.groups) g.addGroup(gr.start, gr.count, gr.materialIndex);
  return g;
}
// Nieve con cuerpo encima de rocas y ruinas: la normal media de cada punto (la misma para todas las caras que se juntan
// en él, así al levantar lo que mira hacia arriba no se abren grietas). Lo que no lleva este atributo, sin capa.
function capaNieve(g, bruta = 1) {   // (bruta: 1, roca viva, con estratos; menos, piedra labrada)
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, M = new Map(), id = new Int32Array(N), S = []; if (!n) return g; g.computeBoundingBox(); const b = g.boundingBox, t = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) || 1, q = 60000 / t;
  for (let i = 0; i < N; i++) { const k = (Math.round((p.getX(i) - b.min.x) * q) * 65536 + Math.round((p.getY(i) - b.min.y) * q)) * 65536 + Math.round((p.getZ(i) - b.min.z) * q); let j = M.get(k); if (j === undefined) { j = S.length; M.set(k, j); S.push(0, 0, 0); } id[i] = j; S[j] += n.getX(i); S[j + 1] += n.getY(i); S[j + 2] += n.getZ(i); }
  const a = new Int8Array(N * 4); for (let i = 0; i < N; i++) { const j = id[i], l = 127 / (Math.hypot(S[j], S[j + 1], S[j + 2]) || 1); a[i * 4] = S[j] * l; a[i * 4 + 1] = S[j + 1] * l; a[i * 4 + 2] = S[j + 2] * l; a[i * 4 + 3] = 127 * bruta; }
  g.setAttribute("capaN", new THREE.BufferAttribute(a, 4, true)); return g;
}
// El resto de la escena usa colores sin corrección de gamma: las texturas se toman tal cual.
// Los modelos nuevos traen la piedra tirando a amarillo: su textura de color se pasa a gris azulado, el
// tono de la piedra del juego (se conserva el dibujo y el contraste).
for (const g of [gPlatSimple, gMuro, gLadrillos, gEscudo, gAnilloP, gPlatAntigua, gAcantilado, gEsfera, gEscalinata, gRuinaAlta, gPuente, gArcoRuina, gCamino, gRuinaAntigua, gPortalRuina, gPlataformaRuina, gEscaleraPiedra, gGolemPiedra, gGolemRoca, gRuinaPiedra, gPlatFlotante, gArcoRoca]) g.scene.traverse(o => {
  const m = o.isMesh && o.material, img = m && m.map && m.map.image;
  if (!img || (m.map.userData && m.map.userData.gris)) return;
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114; a[i] = l * 0.9; a[i + 1] = l * 0.96; a[i + 2] = Math.min(255, l * 1.1); }
  x.putImageData(d, 0, 0); m.map.image = c; m.map.needsUpdate = true; m.map.userData = Object.assign(m.map.userData || {}, { gris: true });
});
for (const g of [gPersonaje, gPlataforma, gRocas, gRuinas, gPilares, gPlatSimple, gMuro, gLadrillos, gEscudo, gAnilloP, gHuella, gPlatAntigua, gAcantilado, gEsfera, gEscalinata, gRuinaAlta, gPuente, gArcoRuina, gCamino, gRuinaAntigua, gPortalRuina, gPlataformaRuina, gEscaleraPiedra, gGolemPiedra, gGolemRoca, gRuinaPiedra, gPlatFlotante, gRocaBrillante, gArcoRoca, gCapa]) if (g) g.scene.traverse(o => {
  if (!o.isMesh) return;
  o.castShadow = o.receiveShadow = true;
  if (o.material.map) { o.material.map.encoding = THREE.LinearEncoding; o.material.map.anisotropy = 8; o.material.map.needsUpdate = true; }
});
// Remodelados en caras grandes (simplificados, como los kits de rocas): puentes, plataformas arcanas, hielo y las ruedas grandes.
const REMODELA = new Map([[gPuente, 40], [gPlataforma, 48], [gPlatSimple, 48], [gPlatAntigua, 48], [gPlatFlotante, 48], [gHieloB, 22], [gIceberg, 24], [gMuro, 30], [gLadrillos, 30], [gAnilloP, 30], [gRuinaAlta, 30], [gArcoRuina, 30], [gRuinaAntigua, 30], [gPortalRuina, 30], [gRuinaPiedra, 30], [gArcoRoca, 30], [gAcantilado, 40]]);   // (sin simplificar: esfera y roca brillante —se abren agujeros—, escaleras y caminos —se pisan—; los kits —rocas, ruinas, pilares, bloques, cristal, cubos de hielo— vienen simplificados pieza a pieza de archivo: aquí se juntarían las piezas)
// Todo facetado (forma exacta: lo que se pisa no cambia) menos el personaje, los golems y la huella (es nieve).
for (const g of [gPlataforma, gRocas, gRuinas, gPilares, gPlatSimple, gMuro, gLadrillos, gEscudo, gAnilloP, gPlatAntigua, gAcantilado, gEscalinata, gRuinaAlta, gPuente, gArcoRuina, gCamino, gBloques, gRuinaAntigua, gPortalRuina, gPlataformaRuina, gEscaleraPiedra, gRuinaPiedra, gPlatFlotante, gArcoRoca, gEsfera, gHieloA, gHieloB, gIceberg, gCristal, gRocaBrillante]) if (g) facetarModelo(g, REMODELA.get(g) || 0);
for (const g of [gMuro, gLadrillos, gAcantilado, gRuinaAlta, gArcoRuina, gRuinaAntigua, gPortalRuina, gRuinaPiedra, gArcoRoca]) if (g) g.scene.traverse(o => { if (o.isMesh) capaNieve(o.geometry, g === gAcantilado || g === gArcoRoca ? 1 : 0.45); });
aviso.remove();

// ─── Ajustes de juego ──────────────────────────────────────────────────────
const B = 1.6;
const GRAVEDAD = 22;
const V_SALTO = 8.9;          // salto normal: ≈ 1,1 B
const V_IMPULSO = 7.8;        // impulso de viento en el aire: ≈ +0,9 B
const V_ANDAR = 1.9, V_CORRER = 4.6, V_AGACHADO = 0.9;
const PASO = 0.8;             // escalones de hasta 0,5 B se suben sin saltar
const ANCHO_CAMINO = 13;      // a partir de aquí el viento frena

// Plano por tramos: las medidas de abajo se escribieron para un recorrido más corto. LARGO las
// estira: de la salida a la plataforma (para las zonas de aprender) y entre los acantilados.
// Hueco de 18 m tras las pilastras de salto (z -65 del plano estirado), para la zona de agacharse:
// lo que se escribió ya en el plano estirado más allá de ese punto se corre con TRAS.
const HUECO = { en: -65, largo: 18 };
const TRAS = z => z < HUECO.en ? z - HUECO.largo : z;
const TRAMOS = [[12, 12], [-4, -4], [-4 - 61 * 38 / 126, -65], [-42, -130], [-100, -188], [-110, -210], [-133, -233], [-141, -251], [-400, -510]]
  .map(([a, n], i) => [a, i > 2 ? n - HUECO.largo : n]);
const LARGO = z => {
  for (let i = 0; i < TRAMOS.length - 1; i++) {
    const [a, na] = TRAMOS[i], [b, nb] = TRAMOS[i + 1];
    if (z <= a && z >= b) return na + (z - a) / (b - a) * (nb - na);
  }
  return z;
};
// Recorrido: el viento mantiene a Blizzard cerca de esta línea.
const CAMINO = [[0, 120], [0, 12], [0, -15], [-4, -42], [1, -70], [0, -100], [2, -125], [0, -150], [0, -180], [3, -205], [-2.5, -228], [3, -252], [-2.5, -276], [1.5, -300], [0, -330], [0, -345], [0, -365]].map(([x, z]) => [x, LARGO(z)])
  .concat([[-5, -641], [6, -691], [-3, -736], [0, -800], [6, -818], [-5, -840], [6, -862], [-5, -884], [5, -906], [-4, -928], [1, -946], [0, -965],
    // tras el desfiladero: dunas con un paso serpenteante entre la nieve que se hunde; luego, las columnas de basalto
    [0, -990], [3.5, -1002], [-3.5, -1015], [4, -1028], [-4, -1041], [3.5, -1054], [-3.5, -1067], [3, -1080], [0, -1093], [0, -1100],
    [0, -1185], [-2.5, -1220], [2.5, -1250], [0, -1275], [0, -1380], [0, -1600], [0, -1680], [-5, -1760], [4, -1850], [-3, -1930], [0, -2080],
    [4, -2120], [-4, -2165], [3, -2205], [0, -2245], [0, -2280], [-3, -2300], [-3, -2338], [0, -2358], [0, -2392], [3, -2420], [3, -2472], [0, -2500], [0, -2560], [2, -2600], [0, -2650], [-3, -2672], [-3, -2728], [0, -2752], [0, -2960], [0, -3500]]);   /* (y la cueva de ámbar) */   /* (tras el cementerio de huesos: rocas, montañas y acantilados) */   /* (y por las dunas de la salida, ondulando) */   /* (hasta el final: sin esto, tras la plataforma flotante el viento no dejaba pasar) */   // (la escalera del acantilado, recta)       // dunas: ya en coordenadas finales
const PLATAFORMA = { x: -4, z: LARGO(-42), r: 5.4, alto: 0.7 };
const GRIETA = { z: LARGO(-100), media: 2.45 };
// La grieta serpentea y cambia de anchura; junto al camino conserva el ancho del salto.
const grietaZ = x => GRIETA.z + Math.sin(x * 0.11 + 0.7) * 2.4 + Math.sin(x * 0.37) * 0.7 - Math.sin(0.7) * 2.4;
const grietaMedia = x => GRIETA.media + Math.max(0, Math.abs(x) - 4) * 0.03 * (1 + Math.sin(x * 0.23))
  + suave(1.5, 4, Math.abs(x)) * (Math.sin(x * 0.45) * 0.35 + Math.sin(x * 1.1 + 1) * 0.12);   // roturas anchas, sin dientes
const enGrieta = (x, z) => Math.abs(z - grietaZ(x)) < grietaMedia(x);
const RELLANO = { z: LARGO(-141), alto: 2.8 };
// El borde del rellano no es una línea recta: ondula hacia delante y hacia atrás lejos del camino
// (junto al camino queda casi recto, para que el salto no cambie).
let _xRellano;   /* (x del camino en el rellano: fija, se calcula una vez) */
const rellanoZ = x => RELLANO.z + (Math.sin(x * 0.33) * 0.7 + Math.sin(x * 0.12 + 1) * 1.6) * suave(3, 12, Math.abs(x - (_xRellano ??= caminoX(RELLANO.z))));
// Y su altura también varía lejos del camino: el borde de arriba no es una línea horizontal.
const altoRellano = x => RELLANO.alto + (Math.sin(x * 0.21) * 0.9 + Math.sin(x * 0.07 + 2) * 1.2 + 0.6) * suave(4, 14, Math.abs(x - (_xRellano ??= caminoX(RELLANO.z))));
// Precipicio: un tajo ancho que solo se cruza saltando de pilar en pilar. Si caes, vuelves al inicio.
const PRECIPICIO = { desde: LARGO(-110), hasta: LARGO(-133) };
// [desvío lateral, z, radio, tipo]: anchos, para que sea fácil por ahora, y el primero algo separado del borde. Los normales son pilastras
// apiladas; «rocas», un peñón grande de rocas con piedras encima; «losa», otro grande de ruinas anchas.
// Desplazados a la derecha en zigzag: cada salto pide moverse también a un lado.
const PILARES = [[1.2, -113.4, 2.0], [3.4, -118.0, 1.8], [1.8, -122.9, 2.3, "rocas"], [4.2, -128.6, 2.1, "losa"]].map(([x, z, r, ...resto]) => [x, LARGO(z), r * 1.3, ...resto]);   // más anchas: el salto con viento, más asequible
// Bordes del precipicio irregulares, como los de la grieta.
const bordePrec = (x, base, fase) => base + Math.sin(x * 0.32 + fase) * 0.5 + Math.sin(x * 0.8 + fase * 2) * 0.15 + Math.sin(x * 0.21 + fase) * 1.4 * suave(3, 10, Math.abs(x));
const precDesde = x => bordePrec(x, PRECIPICIO.desde, 0), precHasta = x => bordePrec(x, PRECIPICIO.hasta, 2.1);
// Abismo antes de la primera plataforma: se cruza saltando de peñón en peñón.
const PUENTE = { desde: TRAS(-99), hasta: TRAS(-110.5) };
const puenteDesde = x => bordePrec(x, PUENTE.desde, 1.1), puenteHasta = x => bordePrec(x, PUENTE.hasta, 3.3);
// Grieta del túnel de los arcos: se cruza por una pilastra caída que hace de pasarela.
const ZANJA = { desde: -357.5, hasta: -363.5 };
const zanjaDesde = x => bordePrec(x, ZANJA.desde, 0.6), zanjaHasta = x => bordePrec(x, ZANJA.hasta, 2.7);
// Tras la puerta arcana: grieta ancha con una pasarela de losas que se rompe al pisarla (hay que correr).
// Grietas con piedras que caen: la primera tras una zona intermedia; la segunda, de piedras separadas (saltos rápidos).
const QUIEBRA = { desde: -476, hasta: -490 }, QUIEBRA2 = { desde: -520, hasta: -536 };
const quiebraDesde = x => bordePrec(x, QUIEBRA.desde, 1.9), quiebraHasta = x => bordePrec(x, QUIEBRA.hasta, 0.4);
const quiebra2Desde = x => bordePrec(x, QUIEBRA2.desde, 0.7), quiebra2Hasta = x => bordePrec(x, QUIEBRA2.hasta, 2.6);
// (las del desfiladero final, con un borde menos irregular: el ancho que se salta es el que se ve)
const bordeSuave = (x, base, fase) => base + Math.sin(x * 0.45 + fase) * 0.2 + Math.sin(x * 1.1 + fase * 2) * 0.08;
const gc1Desde = x => bordeSuave(x, GRIETA_C1.desde, 1.3), gc1Hasta = x => bordeSuave(x, GRIETA_C1.hasta, 2.2);
const escDesde = x => bordePrec(x, ESCALERA.desde, 0.9), escHasta = x => bordePrec(x, ESCALERA.hasta, 1.7);
const gc2Desde = x => bordeSuave(x, GRIETA_C2.desde, 2.6), gc2Hasta = x => bordeSuave(x, GRIETA_C2.hasta, 0.5);
const s4Desde = x => bordeSuave(x, SIMA4.desde, 1.9), s4Hasta = x => bordeSuave(x, SIMA4.hasta, 0.8);   // (la sima de la columna que cae)
const tramoG = (G, x) => suave(G.x0, G.x0 + 1.4, x) * suave(G.x1, G.x1 - 1.4, x), entreG = (G, x, b, fa) => { const m = (G.desde + G.hasta) / 2; return m + (bordeSuave(x, b, fa) - m) * tramoG(G, x); };   /* (solo entre los muros laterales: los extremos, redondeados) */
const gdDesde = x => entreG(GRIETA_D, x, GRIETA_D.desde, 1.1), gdHasta = x => entreG(GRIETA_D, x, GRIETA_D.hasta, 2.3), gd2Desde = x => entreG(GRIETA_D2, x, GRIETA_D2.desde, 0.4), gd2Hasta = x => entreG(GRIETA_D2, x, GRIETA_D2.hasta, 1.7);
const enGrietaPuerta = () => false;   /* (quitadas) */   // (la grieta de las dunas tras la cueva: se cruza con el impulso)
const ABISMOS = [[precDesde, precHasta], [puenteDesde, puenteHasta], [zanjaDesde, zanjaHasta], [quiebraDesde, quiebraHasta], [quiebra2Desde, quiebra2Hasta], [gc1Desde, gc1Hasta], [escDesde, escHasta], [gc2Desde, gc2Hasta], [s4Desde, s4Hasta]];   /* (las grietas de la puerta final, quitadas) */   /* (las dos grietas de las dunas tras la cueva, quitadas) */
// Segunda plataforma, ya sobre el rellano: allí el bastón aprende a mover piedras.
const PLATAFORMA2 = { x: 0, z: LARGO(-154), r: 4.6, alto: 0.7 };
// Tercera plataforma, al final del paso de los arcos: allí se aprende a abrir la puerta arcana.
const PLATAFORMA3 = { x: 0, z: -435, r: 6, alto: 0.7 };
// Cuarta, al final de las dunas: allí se aprende a girar los bloques de las columnas de runas.
const PLATAFORMA4 = { x: 0, z: -768, r: 4.6, alto: 0.7 };
// Quinta, al final del desfiladero serpenteante: desde ella se abre la segunda puerta arcana.
const PLATAFORMA5 = { x: 0, z: -946, r: 3.6, alto: 0.7 };
const PLATAFORMAS = [PLATAFORMA, PLATAFORMA2, PLATAFORMA3, PLATAFORMA4, PLATAFORMA5];
// Desfiladero cerrado por peñascos: solo se pasa apartándolos con el viento.
const DESFILADERO = { desde: LARGO(-165), hasta: LARGO(-177), media: 2.8, penascos: LARGO(-171) };
// El desfiladero empieza tras el rellano y se abre en una sala redonda alrededor de la segunda
// plataforma; un anillo de rocas la cierra, salvo la entrada.
const CANON_DESDE = RELLANO.z - 2, CAMARA_R = 8.5, ANILLO_R = 7.3;
const anchoCanon = z => Math.max(DESFILADERO.media, Math.sqrt(Math.max(0, CAMARA_R * CAMARA_R - (z - PLATAFORMA2.z) ** 2)));
// Desfiladero de los arcos (lámina de los arcos en ruinas), tras el desfiladero de los peñascos; al final, el anillo.
const DUNAS = { desde: -558, hasta: -756 };                   // campo de dunas tras la pasarela que cae
const RUEDAS_Z = { desde: -305, hasta: -321.8 };   // (las ruedas que te echan a las grietas)
const ARCOS = { desde: -322, hasta: -456 }, ANILLO_Z = -1565, HEX_FIN = -1323, HIELO = { desde: -1329, hasta: -1403 },   /* (los pilares movedizos, un tercio más largos) */ PUZLE_Z = -786, PUERTA_Z = -376, PUERTA_ARCANA_Z = -446;   // puerta de rocas que hay que apartar
const CUEVA_Z = HIELO.hasta - 100;   // (la cueva de hielo, tras pasar bajo el gran iceberg)
const PLAT_MONT = [{ x: 0, z: -2346, r: 7, runa: "espiral" }, { x: 0, z: -2641, r: 12, runa: "onda" }, { x: 0, z: -3305, r: 14, runa: "aspa" }];   /* (las dos plataformas nuevas: la segunda, grande) */
const CUEVA_A = { desde: -2946, tunel: -2975, puente1: [-2988, -3012], borde1: [-3030, -3080], rocas: [-3100, -3146.5], puente2: [-3168, -3194], borde2: [-3212, -3262], caverna: -3275, fin: -3330 };   /* (la cueva de ámbar, tras la puerta del claro) */
const enZ = (z, [a, b]) => z < a && z > b, anchoCueva = z => z > CUEVA_A.tunel ? 3.5 : z < CUEVA_A.caverna ? 3.5 + 18.5 * suave(CUEVA_A.caverna, CUEVA_A.caverna - 12, z) : 8;
const simaCueva = z => enZ(z, CUEVA_A.puente1) || enZ(z, CUEVA_A.rocas) || enZ(z, CUEVA_A.puente2);
const ZONA_NUEVA = false;   /* (tras el cementerio, el mapa vacío: el camino se modela en el editor) */
const FIN_Z = ZONA_NUEVA ? -3465 : -1988;   /* (mientras se rehace lo de tras el cementerio, el juego acaba al final del cementerio) */   /* (al fondo del valle de la hora azul, tras la cueva) */
const VALLE_AZUL = { desde: -3342, fin: -3490 };   /* (ahora, en la puerta de la cueva del claro, tras los acantilados) */
// Tras el cementerio de huesos: zona de rocas, montañas y grandes acantilados (escaleras y pasos por el borde del precipicio).
const _ojoL = new THREE.Vector3(), _miraL = new THREE.Vector3(), decorMontes = [], nieblasMont = [];
const MONT = { rocas: -2010, mont: -2110, acant: -2150, esc1: [-2104, -2123], esc2: [-2123, -2142], borde1: [1, 1], borde2: [1, 1], borde3: [1, 1], platA: -2346, esferas: [1, 1], platB: -2641, rodantes: [1, 1], golem: [-2664, -2792], claro: [-2885, -2948] };   /* (la zona tras el cementerio, rehecha: desfiladero de islas, planeo, lluvia, arena de gólems) */
// La zona nueva: tramos sobre el vacío (islas de roca unidas por puentes y pasarelas, o separadas para cruzarlas planeando) y la arena de los gólems.
const ZN = { puentes: [-2158, -2322], planeo: [-2366, -2461], lluvia: [-2480, -2628], golems: [-2664, -2792], techo: [-2522, -2562], bajada: [-2572, -2588], subida: [-2602, -2618] };
const ISLAS_ZN = [{ x: -6, z: -2172, r: 5.5, h: 0 }, { x: 7, z: -2196, r: 6, h: 0 }, { x: -3, z: -2222, r: 5, h: 5 }, { x: 8, z: -2250, r: 6.5, h: 5 }, { x: -7, z: -2276, r: 5.5, h: 0 }, { x: 2, z: -2302, r: 6, h: 0 },
  { x: 0, z: -2378, r: 6, h: 0, planeo: true }, { x: -3, z: -2400.5, r: 5.5, h: 0, planeo: true }, { x: 2, z: -2422.5, r: 5.5, h: 0, planeo: true }, { x: -2, z: -2444.5, r: 5.5, h: 0, planeo: true },
  { x: -7, z: -2690, r: 7, h: 0, arena: true }, { x: 8, z: -2722, r: 7.5, h: 0, arena: true }, { x: -4, z: -2758, r: 7, h: 0, arena: true }];
const abismoZN = z => ZONA_NUEVA && (enZ(z, ZN.puentes) || enZ(z, ZN.planeo) || enZ(z, ZN.golems));
const lluviaK = () => window.BLIZZARD_EDITOR || !ZONA_NUEVA ? 0 : suave(ZN.lluvia[0] + 4, ZN.lluvia[0] - 8, pos.z) * (1 - suave(ZN.lluvia[1] + 8, ZN.lluvia[1] - 4, pos.z));
const golemsPozos = [], zonaN = { mp: [] }; let avisoPozos = false;
const CAM_LATERAL = ZONA_NUEVA ? [[-2203, -2213, 1], [-2257, -2268, -1]] : [];   /* (tramo, y lado del vacío) */
const anchoMont = z => enZ(z, [-2150, -2330]) ? 24 : enZ(z, [-2330, -2362]) ? 12 : enZ(z, [-2362, -2478]) ? 24 : enZ(z, [-2478, -2626]) ? 7 : enZ(z, [-2626, -2658]) ? 15 : enZ(z, [-2658, -2798]) ? 26 : z < MONT.claro[0] + 6 ? 8 + 18 * suave(MONT.claro[0] + 6, MONT.claro[0] - 6, z) : 8;   /* (la anchura entre las paredes, por tramos) */
const altoMont = z => 10 * suave(MONT.esc1[0], MONT.esc1[1], z) + 10 * suave(MONT.esc2[0], MONT.esc2[1], z);   /* (al fondo de la zona de dunas y ruinas) */   // (el final, al fondo de las dunas tras la cueva)
// Tras el desfiladero final: otras dunas, sembradas de nieve que se hunde (solo un paso serpenteante es
// firme); luego, un campo de columnas de basalto nevadas; al final, el anillo.
const DUNAS2 = { desde: -990, hasta: -1094 }, ACANT = { pie: -1121, cima: -1176, alto: 20.7 }, PLAT_ANTIGUA_Z = -1106, BASALTO = { desde: -1098, hasta: -1220 };
// Los puentes, vistos de lado: [entra, sale, lado, distancia, altura]. La cámara se abre al pisarlos y vuelve detrás al otro lado.
const CAM_PUENTES = [[-117, -128.5, 1, 5, 2]];
/* (en el puente grande de la escalera, no: las rocas de los lados taparían la vista) */
const ejePuente = z => { let x = caminoX(z), d = 1e9; for (const { A, B } of pasosNevados) { const zc = clamp(z, B.z, A.z), e = Math.abs(z - zc); if (e < d && e < 3) { d = e; x = lerp(lerp(A.x, B.x, (zc - A.z) / (B.z - A.z)), caminoX(z), e / 3); } } return x; };   /* (el centro de lo que se pisa, que no siempre es el del camino) */
let camPuenteK = 0, camPuente = null, mandoPuente = false;
const PLATAFORMA6 = { x: 0, z: ACANT.cima - 14, r: 3.6, alto: 0.7 }; PLATAFORMAS.push(PLATAFORMA6);
const PLATAFORMA7 = { x: -6, z: -1612.5, r: 13, alto: 0.9, base: 27 }; PLATAFORMAS.push(PLATAFORMA7);   /* (la plataforma arcana flotante puesta en el editor: se toma su pieza al cargar la escena) */
const CUEVA7 = { x: 0, z: HIELO.hasta - 100 };   /* (la sala de hielo de antes, con su anillo de icebergs) */
// El puente de la cueva (Santuario del puente): tras la plataforma, una sima; encima, aspas de dos vigas cruzadas que giran sobre un pilar.
let aspas = [];
const SIMA7 = { desde: -1537, hasta: -1653.6 };   /* (desde el umbral tras la segunda pared: se cruza saltando por columnas de piedra) */   /* (la sima de la cueva del editor: bajo las pilastras y la plataforma flotante, y luego las vigas giratorias) */
function dentroAspa(A, x, z) { if (Math.abs(z - A.z) > A.L / 2 + 0.5 || Math.abs(x - A.x) > A.L / 2 + 0.5) return false; const a = A.ang, ux = Math.sin(a), uz = Math.cos(a), dx = x - A.x, dz = z - A.z; return Math.abs(dx * ux + dz * uz) < A.L / 2 && Math.abs(-dx * uz + dz * ux) < A.W / 2; }   // (una sola viga por pivote)
function alturaAspas(x, z) { let h = -Infinity; for (const A of aspas) if (dentroAspa(A, x, z)) h = Math.max(h, A.top); return h; }   // (la gran plataforma arcana de hielo, en la cueva)   // (arriba del acantilado: la runa de la onda)
const enC2Z = z => suave(CANON2.desde, CANON2.desde - 10, z) * (1 - suave(CANON2.hasta + 2, CANON2.hasta - 8, z));   // dentro del desfiladero final
// Desfiladero final, tras el puzle de las columnas: estrecho y serpenteante, con una grieta que se salta,
// una pilastra caída que saltar, un paso bajo, una gran escalera de piedras caídas sobre un precipicio
// (sube a un nivel más alto), rocas que apartar, una grieta ancha (con el viento) y la segunda puerta.
const CANON2 = { desde: -790, hasta: -968 };
const ARENA_P = { cx: -16, cz: -1774, R: 17 };   // (la puerta final: un cerco de acantilados, dos grietas ante y tras el arco y su gólem)
// La zona de pozos: un pozo en anillo alrededor de cada hexágono de piedra puesto en el editor; cabe un gólem,
// y entre pozo y pozo queda paso (no se tocan).
const POZOS_HEX = [[-25.9, -1758.0, 4.93], [16.93, -1722.29, 4.93], [-36.13, -1735.63, 4.74], [5.33, -1690.19, 3.61], [-17.74, -1687.19, 5.37], [-14.74, -1736.69, 5.37]].map(([x, z, r]) => ({ x, z, rh: r, ri: r * 0.86 - 0.15, ro: r + 3.7 })).concat([{ x: 7, z: -2846, rh: 0.3, ri: 0, ro: 4.6 }]);   /* (por dentro, bajo las caras del hexágono: sin nieve entre él y el pozo) */   /* (y el pozo de la arena del gólem, tras los acantilados) */
const enPozoHex = (x, z, m = 0) => { if (z > -1665 || (z < -1770 && z > -2835) || z < -2856) return null; for (const P of POZOS_HEX) { const d = Math.hypot(x - P.x, z - P.z); if (d > P.ri + m && d < P.ro - m) return P; } return null; };
const CON_GOLEM_PUERTA = false;   /* (sin grietas en la puerta final, sin su gólem) */
const CON_GRIETAS_D = false;   // (las dos grietas de las dunas: quitadas desde el editor)
const GRIETA_D = { desde: -1780.9, hasta: -1785.4, x0: -28.5, x1: -3.5 }, GRIETA_D2 = { desde: -1795.4, hasta: -1799.9, x0: -25.5, x1: -2.5 }, ISLA_Z = -1758.25;   /* (ahora, ante la puerta final: una delante del arco y otra detrás, de lado a lado; entre ellas, la franja del gólem) */   // (dos grietas paralelas; entre ellas, una franja con gólems que empujan)   // (en las dunas tras la cueva, de lado a lado: con un salto no llega; con el viento, sí)
const GRIETA_C1 = { desde: -815, hasta: -817.4 }, ESCALERA = { desde: -852, hasta: -872, sube: 4.8 }, GRIETA_C2 = { desde: -903, hasta: -907.4 };
const TUMBADA_C = -829, BAJO_C = -841, PUERTA_FINAL_Z = -958;
// En lugar de la segunda puerta: una columna de cuatro piedras giratorias al borde de una sima de pared a
// pared. Resuelta, se tumba hacia delante y queda sobre la sima como un puente.
const ESCALINATA_GIRO = 0;
const COLUMNA4_Z = -980, SIMA4 = { desde: COLUMNA4_Z - 1.25, hasta: COLUMNA4_Z - 6.5 };
const anchoC2 = z => 4.4 + Math.sin(z * 0.13) * 0.7;
// Nieve que se hunde (como arenas movedizas, en espiral): de pared a pared; hay que saltarla corriendo.
const ARENAS = [{ z: -881, largo: 2.6 }, { z: -929, largo: 2.6 }, { z: -630, largo: 2.6, ancho: 9 }, { z: -685, largo: 2.6, ancho: 9 }, { z: -1838, largo: 3, ancho: 45 }, { z: -1912, largo: 3, ancho: 45 }, { z: -1978, largo: 3, ancho: 45 }];   /* (las tres últimas, en el cementerio de huesos: de lado a lado) */   // (las dos últimas, en el manto de las dunas)
// En las dunas de después del desfiladero, pozos de nieve que se hunde a ambos lados de un paso firme que
// serpentea (el del recorrido): hay que seguirlo. Ordenados por z.
let _pozos = null;
const pozos = () => _pozos || (_pozos = (() => {
  const r = generador(9494), l = [];
  for (let z = DUNAS2.desde - 6, fila = 0; z > DUNAS2.hasta + 4; z -= 1.75 + r() * 0.3, fila++) {
    const cx = caminoX(z);
    for (const lado of [-1, 1]) for (let d = 1.1 + (fila % 2) * 0.7; d < 12;) {   // (filas al tresbolillo: sin huecos entre pozos)
      const rr = 1.1 + r() * 0.5, x = cx + lado * (d + rr * 0.8), zz = z + (r() - 0.5) * 0.5;
      if (Math.abs(x - caminoX(zz)) > rr + 1.05) l.push({ x, z: zz, r: rr });
      else { const x2 = caminoX(zz) + lado * (rr + 1.1); l.push({ x: x2, z: zz, r: rr }); }   // (pegado al borde del paso firme)
      d += rr * 1.5;
    }
  }
  return l.sort((a, b) => b.z - a.z);
})());
const pozoEn = (x, z, margen = 0) => {
  if (z > DUNAS2.desde || z < DUNAS2.hasta) return null;
  for (const p of pozos()) { if (p.z - z > 3) continue; if (z - p.z > 3) break; if (Math.hypot(x - p.x, z - p.z) < p.r * 0.95 + margen) return p; }
  return null;
};
const enArena = (x, z) => ARENAS.find(A => Math.abs(z - A.z) < A.largo / 2 && Math.abs(x - caminoX(z)) < (A.ancho || anchoC2(z) + 0.5)) || pozoEn(x, z);

// ─── Utilidades ────────────────────────────────────────────────────────────
const generador = semilla => { let a = semilla; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const rnd = (() => { let a = 20261023; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const uPies = { value: new THREE.Vector3() };                     // dónde está Blizzard (para la nieve de hombros, brazos y pantorrillas)
// Resplandor mágico: un halo borroso y aditivo (se suma a la luz) para todo lo que brilla.
const texHalo = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, "rgba(255,255,255,0.8)"); d.addColorStop(0.25, "rgba(235,245,255,0.45)"); d.addColorStop(0.6, "rgba(200,225,255,0.14)"); d.addColorStop(1, "rgba(190,215,255,0)");   // (más difuso)
  g.fillStyle = d; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
const halo = (color = 0xdcecff) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, depthTest: false })); h.renderOrder = 4; h.raycast = () => {}; return h; };   // (los rayos lo ignoran)   // (sin probar profundidad: el suelo no lo corta en una línea recta)
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function lerpAngulo(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; }

// Punto del recorrido más cercano: distancia lateral, normal hacia fuera y dirección de avance.
// (sin crear objetos por tramo: se llama miles de veces)
let _zTramo = null;   /* (z mínima y máxima de cada tramo: los que quedan más lejos en z que el mejor ya hallado no pueden ganar) */
function enCamino(x, z) {
  let dm = Infinity, nx = 0, nz = 0, fx = 0, fz = 0;
  const ZT = _zTramo || (_zTramo = CAMINO.slice(1).map((b, i) => [Math.min(CAMINO[i][1], b[1]), Math.max(CAMINO[i][1], b[1])]));
  for (let i = 0; i < CAMINO.length - 1; i++) {
    const zt = ZT[i], lz = z < zt[0] ? zt[0] - z : z > zt[1] ? z - zt[1] : 0;
    if (lz * lz > dm * (1 + 1e-9) + 1e-12) continue;
    const a = CAMINO[i], b = CAMINO[i + 1], ax = a[0], az = a[1];
    const vx = b[0] - ax, vz = b[1] - az, l2 = vx * vx + vz * vz;
    const t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1);
    const dx = x - ax - vx * t, dz = z - az - vz * t, d2 = dx * dx + dz * dz;
    if (d2 < dm) { dm = d2; const d = Math.sqrt(d2), l = Math.sqrt(l2); nx = d ? dx / d : 0; nz = d ? dz / d : 0; fx = vx / l; fz = vz / l; }
  }
  return { d: Math.sqrt(dm), nx, nz, fx, fz };
}

// Tramos añadidos al recorrido solo para el viento (y la cámara): p. ej. de los pilares de la cueva, por su
// puente, a las dunas. Cada uno [ax, az, bx, bz].
const RECORRIDO_EXTRA = [];
for (const P of POZOS_HEX) for (let k = 0; k < 8; k++) { const a0 = k / 8 * Math.PI * 2, a1 = (k + 1) / 8 * Math.PI * 2, R = P.ro + 3; RECORRIDO_EXTRA.push([P.x + Math.sin(a0) * R, P.z + Math.cos(a0) * R, P.x + Math.sin(a1) * R, P.z + Math.cos(a1) * R]); }   /* (en la zona de pozos se pasa por cualquier lado de cada pozo: el viento no empuja) */
const SALIDA_CUEVA_Z = -1655;   // (por aquí se sale de la cueva de la plataforma a las dunas soleadas)
function enRecorrido(x, z) {
  const c = enCamino(x, z);
  for (const [ax, az, bx, bz] of RECORRIDO_EXTRA) {
    const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz, t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1), dx = x - ax - vx * t, dz = z - az - vz * t, d = Math.hypot(dx, dz);
    if (d < c.d) { const l = Math.sqrt(l2); c.d = d; c.nx = d ? dx / d : 0; c.nz = d ? dz / d : 0; c.fx = vx / l; c.fz = vz / l; }
  }
  return c;
}

// x del recorrido a una z dada (el recorrido siempre avanza hacia z negativa): búsqueda binaria del tramo.
function caminoX(z) {
  const n = CAMINO.length;
  if (z > CAMINO[0][1] || z < CAMINO[n - 1][1]) return 0;
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CAMINO[m][1] >= z) lo = m; else hi = m; }
  const [ax, az] = CAMINO[lo], [bx, bz] = CAMINO[hi];
  return az === bz ? ax : lerp(ax, bx, (z - az) / (bz - az));
}

// ─── Terreno ───────────────────────────────────────────────────────────────
function alturaBase(x, z) {
  return 0.5 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.037) + 0.35 * Math.sin(x * 0.11 + z * 0.07) + 0.25 * Math.cos(z * 0.13 - x * 0.05);
}
const ALTURA_PLAT = PLATAFORMA.base = alturaBase(PLATAFORMA.x, PLATAFORMA.z) * 0.3;
PLATAFORMA2.base = alturaBase(PLATAFORMA2.x, PLATAFORMA2.z) * 0.3 + RELLANO.alto;
PLATAFORMA3.x = caminoX(PLATAFORMA3.z);
PLATAFORMA4.x = caminoX(PLATAFORMA4.z);
PLATAFORMA5.x = caminoX(PLATAFORMA5.z);
// La última plataforma, en lo alto de un desnivel: desde ella, todo el recorrido sigue ELEVA metros más arriba.
const ELEVA = 3.6;
PLATAFORMA3.base = alturaBase(PLATAFORMA3.x, PLATAFORMA3.z) * 0.3 + RELLANO.alto + ELEVA;
const RAMPA3 = { desde: PLATAFORMA3.z + PLATAFORMA3.r * 0.8, largo: 13, ancho: 2.4, n: 14, rotos: [4, 10] };   // rotos: escalones que faltan (queda la nieve)   // n escalones
// Dunas de nieve: barjanes con la ladera de barlovento larga y suave, la cresta curva y la de sotavento
// corta y empinada (el viento sopla a lo ancho, hacia +x). Junto al paso, bajas (se cruzan andando); a
// los lados, enormes. Encima, un ondulado suave.
const DUNAS_L = (() => {
  const r = generador(6161), l = [];
  for (let z = DUNAS.desde - 14; z > DUNAS.hasta; z -= 11 + r() * 9) {
    for (const lado of [-1, 1]) if (r() < 0.85) l.push({ x: lado * (18 + r() * 26), z: z + (r() - 0.5) * 8, H: 8 + r() * 16, L: 26 + r() * 22, W: 14 + r() * 14, g: (r() - 0.5) * 0.5 });
    l.push({ x: (r() - 0.5) * 10, z: z + (r() - 0.5) * 6, H: 2.5 + r() * 2.5, L: 16 + r() * 10, W: 9 + r() * 6, g: (r() - 0.5) * 0.6 });
  }
  return l;
})();
// (y las de después del desfiladero, con su propio generador: las de antes no cambian)
{ const r = generador(6262);
  for (let z = DUNAS2.desde - 10; z > DUNAS2.hasta + 4; z -= 11 + r() * 9) {
    for (const lado of [-1, 1]) if (r() < 0.9) DUNAS_L.push({ x: lado * (20 + r() * 24), z: z + (r() - 0.5) * 8, H: 7 + r() * 14, L: 24 + r() * 20, W: 13 + r() * 12, g: (r() - 0.5) * 0.5 });
    DUNAS_L.push({ x: (r() - 0.5) * 8, z: z + (r() - 0.5) * 6, H: 1.6 + r() * 1.6, L: 16 + r() * 10, W: 9 + r() * 6, g: (r() - 0.5) * 0.6 });
  } }
function alturaDunas(x, z, lado) {
  let h = 0;
  const cx = caminoX(z);
  for (const d of DUNAS_L) {
    const dx = x - cx - d.x, dz = z - d.z;
    if (Math.abs(dz) > d.W * 2 || Math.abs(dx) > d.L * 1.7 + 1.4 * d.H) continue;
    const u = dx * Math.cos(d.g) - dz * Math.sin(d.g), v = (dx * Math.sin(d.g) + dz * Math.cos(d.g)) / d.W;
    const u0 = 0.32 * d.L * v * v, ancho = Math.exp(-v * v * 1.3);         // cresta curva: los cuernos, a sotavento
    // El perfil, promediado en un tramo corto: la cresta queda redondeada (si es un filo, la malla la
    // dibuja en dientes de sierra al cruzarla en diagonal).
    const perfil = u => {
      if (u < u0) { const t = 1 - (u0 - u) / d.L; return t > 0 ? t * t * (3 - 2 * t) * Math.pow(t, 0.6) : 0; }
      const t = (u - u0) / Math.max(0.5 * d.L, 1.4 * d.H); return t < 1 ? 1 - t * t * (3 - 2 * t) : 0;   // sotavento: cae redondeado arriba y abajo
    };
    const r = 0.06 * d.L, p = (perfil(u - 2 * r) + 2 * perfil(u - r) + 3 * perfil(u) + 2 * perfil(u + r) + perfil(u + 2 * r)) / 9;
    h = Math.max(h, d.H * ancho * p);
  }
  h *= lerp(0.3, 1, suave(3, 16, lado));                        // en el paso, dunas bajas
  return h + 0.6 * Math.sin(x * 0.13 + z * 0.05) * Math.sin(z * 0.09 + 1.3) + 0.6;
}
// Cada abismo con la franja de z que ocupa (medida una vez): fuera de ella no se calculan sus bordes.
let _franjas = null;
const franjasAbismos = () => _franjas || (_franjas = ABISMOS.map(([d, a]) => { let hi = -Infinity, lo = Infinity; for (let x = -90; x <= 90; x += 0.5) { hi = Math.max(hi, d(x)); lo = Math.min(lo, a(x)); } return [d, a, hi + 0.1, lo - 0.1]; }));
// Huellas inmensas en la nieve, en una zona tranquila del principio: alguien enorme pasó por aquí, paso a
// paso, izquierdo y derecho, en una línea que se curva. Son hoyos del propio suelo, de bordes suaves (sin
// paredes): se puede bajar a ellas andando.
let _huellas = null;
const huellasGigantes = () => _huellas || (_huellas = Array.from({ length: 5 }, (_, i) => {
  // Justo después de los pasos bajos, en diagonal: cruzan el camino de un lado a otro.
  const rumbo = -0.8, ez = -99 - i * 3.6, ex = caminoX(ez) - 6 + i * 3, lado = i % 2 ? 1 : -1;
  return { x: ex + lado * 1.5 * Math.cos(rumbo), z: ez - lado * 1.5 * Math.sin(rumbo), c: Math.cos(rumbo + lado * 0.1), s: Math.sin(rumbo + lado * 0.1) };
}));
const cercaHuella = (x, z) => z > -93 || z < -120 ? 99 : Math.min(...huellasGigantes().map(H => Math.hypot(x - H.x, z - H.z)));
function hoyoHuellas(x, z) {
  if (z > -93 || z < -120) return 0;
  let hondo = 0;
  for (const H of huellasGigantes()) {
    const dx = x - H.x, dz = z - H.z; if (dx * dx + dz * dz > 20) continue;
    const u = (dx * H.c - dz * H.s) / 1.9, v = (dx * H.s + dz * H.c) / 1.9;   // (casi el doble de grandes)          // u: a lo ancho; v: a lo largo (v < 0, la punta)
    const n = 0.05 * Math.sin(x * 3.1 + z * 1.7 + H.x) + 0.04 * Math.sin(z * 4.3 - x * 2.3) + 0.025 * Math.sin(x * 8.1 + z * 6.7);
    const planta = Math.hypot(u / 0.66, (v + 0.36) / 0.86), talon = Math.hypot(u / 0.5, (v - 0.62) / 0.52), k = clamp(0.5 + (talon - planta) / 0.7, 0, 1), d = lerp(talon, planta, k) - 0.35 * k * (1 - k) + n;   // (planta y talón, fundidos)
    const e = 0.5 * (1 - suave(0.5, 1.12, d)) * (0.9 + 0.1 * Math.sin(x * 2.7) * Math.sin(z * 3.3)) - 0.13 * Math.exp(-(d - 1.32) * (d - 1.32) * 16) * (0.55 + 6 * n);   // (se hunde sin escalón y, alrededor, la nieve que apartó)
    if (Math.abs(e) > Math.abs(hondo)) hondo = e;
  }
  return hondo;
}
const _dist = (a, b) => Math.sqrt(a * a + b * b);   /* (más rápido que Math.hypot: el terreno se calcula miles de veces al cargar) */
function alturaTerreno(x, z) {
  let h = alturaBase(x, z) * lerp(0.3, 1, suave(14, 30, Math.abs(x - caminoX(z))));
  const dp = _dist(x - PLATAFORMA.x, z - PLATAFORMA.z);
  h = lerp(ALTURA_PLAT, h, suave(6, 10, dp));               // llano alrededor de la plataforma
  if (z < RELLANO.z + 4) h += altoRellano(x) * (z < RELLANO.z - 4 ? 1 : suave(rellanoZ(x) + 0.12, rellanoZ(x) - 0.12, z));   // (su borde ondula menos de 4 m: lejos, el resultado es fijo)
  h = lerp(PLATAFORMA2.base, h, suave(PLATAFORMA2.r + 0.8, PLATAFORMA2.r + 4.5, _dist(x - PLATAFORMA2.x, z - PLATAFORMA2.z)));
  h += ELEVA * suave(RAMPA3.desde + 0.4, RAMPA3.desde - 0.4, z + Math.sin(x * 0.4) * 0.3);   // el desnivel: pared casi vertical
  h = lerp(PLATAFORMA3.base, h, suave(PLATAFORMA3.r + 0.3, PLATAFORMA3.r + 1.2, _dist(x - PLATAFORMA3.x, z - PLATAFORMA3.z)));
  // Se sube a la última plataforma por una pendiente de nieve, con escalones de piedra (ver RAMPA3).
  { const rz = z - RAMPA3.desde, rx = Math.abs(x - PLATAFORMA3.x);
    // En el centro, en escalones (el suelo es la huella de cada escalón: los pies no se hunden); a los lados, pendiente.
    const k = clamp(Math.floor(rz / RAMPA3.largo * RAMPA3.n), 0, RAMPA3.n - 1), esc = lerp(PLATAFORMA3.base, h, rz < 0 ? 0 : (k + 1) / (RAMPA3.n + 1));
    const lisa = lerp(PLATAFORMA3.base, h, clamp(rz / RAMPA3.largo, 0, 1)), centro = suave(2.1, 1.85, rx);   // todo el ancho de los escalones
    if (rz > -1 && rz < RAMPA3.largo && rx < RAMPA3.ancho + 2) h = lerp(h, Math.max(h, lerp(lisa, esc, centro)), suave(RAMPA3.ancho + 2, RAMPA3.ancho, rx)); }
  // Desfiladero: paredes de roca de 7 m a los lados; el paso queda en el centro.
  const enDesf = suave(CANON_DESDE + 1.5, CANON_DESDE - 0.5, z) * suave(DESFILADERO.hasta - 1.5, DESFILADERO.hasta + 0.5, z);
  if (enDesf > 0) { const w = anchoCanon(z); h += 7 * enDesf * suave(w + 1.4, w + 3, Math.abs(x - caminoX(z))); }   // detrás de las rocas de la pared
  // Desfiladero de los arcos: paredes altas e irregulares a ambos lados (la pendiente las vuelve roca).
  const enArcos = suave(ARCOS.desde + 3, ARCOS.desde - 6, z) * suave(ARCOS.hasta - 10, ARCOS.hasta + 2, z);
  if (enArcos > 0) { const w = 8.6 + Math.sin(z * 0.09) * 0.7 + Math.sin(z * 0.23 + x * 0.1) * 0.4; h += 16 * enArcos * suave(w, w + 5, Math.abs(x - caminoX(z))); }
  const lado = enCamino(x, z).d;
  h += Math.max(0, lado - (z < -1670 ? 46 : 20)) * 0.35 * (1 - suave(DUNAS.desde, DUNAS.desde - 12, z));   // laderas fuera del recorrido (en las dunas, no)
  const enDunas = suave(DUNAS.desde, DUNAS.desde - 14, z);
  if (enDunas > 0) h += enDunas * alturaDunas(x, z, lado);
  // Desfiladero final: paredes altas que siguen el camino; tras la escalera, todo más alto.
  { const enC2 = suave(CANON2.desde + 2, CANON2.desde - 4, z) * suave(CANON2.hasta - 4, CANON2.hasta + 2, z);
    // (altas y siguiendo hacia fuera: no se ve dónde acaban; al pie, forradas de rocas talladas)
    if (enC2 > 0) { const w = anchoC2(z), d = Math.abs(x - caminoX(z)); h += enC2 * (16 * suave(w + 5, w + 9, d) + Math.max(0, d - w - 9) * 0.9); }   // detrás de la fila de pilares (como el primer desfiladero)
    h += ESCALERA.sube * suave(ESCALERA.hasta + 0.6, ESCALERA.hasta - 0.6, z); }
  if (PLATAFORMA5.base !== undefined) h = lerp(PLATAFORMA5.base, h, suave(PLATAFORMA5.r + 0.5, PLATAFORMA5.r + 3, _dist(x - PLATAFORMA5.x, z - PLATAFORMA5.z)));
  if (PLATAFORMA4.base !== undefined) h = lerp(PLATAFORMA4.base, h, suave(PLATAFORMA4.r + 0.5, PLATAFORMA4.r + 4, _dist(x - PLATAFORMA4.x, z - PLATAFORMA4.z)));   // llano alrededor
  if (enGrieta(x, z) && Math.abs(x) < 90) h = -60;
  if (z < RUEDAS_Z.desde && z > RUEDAS_Z.hasta) { const d = Math.abs(x - caminoX(z)); if (d < 11.8) h = 2.8; else if (d < 15) h = -60; }   // (llano para las ruedas; a cada lado, la grieta)
  if (enPozoHex(x, z)) return -60;   /* (los pozos de la zona de pozos) */
  if (Math.abs(x) < 90) { const F = franjasAbismos(); for (let q = 0; q < F.length; q++) { const f = F[q]; if (z < f[2] && z > f[3] && z < f[0](x) && z > f[1](x)) h = -60; } }   // hondo: el fondo no se ve
  // El acantilado de columnas: de lado a lado; solo se sube por la escalera del centro.
  if (z < ACANT.pie + 0.5) h += ACANT.alto * suave(ACANT.cima + 0.4, ACANT.cima - 0.4, z);
  { const z0 = ACANT.cima - 33, z1 = HEX_FIN + 14; if (z < z0 && z > z1) h -= 7 * Math.sin(Math.PI * (z0 - z) / (z0 - z1)); }   // bajada y subida por los hexágonos
  if (z < ACANT.pie + 16.8 && z > ACANT.cima - 0.5 && Math.abs(x) < 90) h = -60;
  { const zD = -1668; if (z < zD) {   /* (después de la cueva del editor, que llega a z −1660) */ const k = suave(zD, zD - 15, z), d = Math.abs(x - caminoX(z)), A = 2.6 * k * (0.4 + 0.6 * suave(3, 14, d));   /* (dunas bajas y anchas por toda la zona) */   // tras la cueva de hielo: dunas suaves y extensas (más bajas junto al camino)
      h += A * (0.6 * Math.sin(x * 0.07 + z * 0.045) * Math.sin(z * 0.06 - x * 0.025 + 1.3) + 0.4 * Math.sin(x * 0.13 - z * 0.085 + 0.7)); } }
  if (z < SIMA7.desde && z > SIMA7.hasta && Math.abs(x) < 90) h = -170;   /* (muy hondo: abajo, solo niebla) */   // (la sima de la cueva: se cruza por el puente de aspas)
  if (z < HIELO.desde && z > HIELO.hasta && Math.abs(x) < 90) h = -60;   // (bajo el hielo: el vacío)   // (tampoco bajo la escalera: debajo, roca)   // (y bajo el muro: ninguna nieve del suelo asoma en la roca)   // (la nieve no llega al pie del muro)   // el abismo delante del muro (se cruza por el puente)   // (el escalón, metido dentro del acantilado; la escalera, aparte)
  { const zH = HIELO.hasta; if (z < zH && z > zH - 12 && Math.abs(x) < 90) h += 0.45 * suave(zH - 12, zH, z); }
  if (z < -1519 && z > -1543) h += 2.15 * suave(-1520, -1533.5, z) * suave(-1542, -1537.5, z) * suave(13, 9, Math.abs(x - 2));   /* (tras la segunda pared de hielo, el suelo de la cueva puesto en el editor empezaba 2 m más alto: una rampa suave para subir) */   /* (al salir del lago, sin escalón: el paso sube suave hasta el hielo) */
  if (z < -1995 && !ZONA_NUEVA) { const k = suave(-1995, -2006, z); h = lerp(h, 31.8 * (1 - suave(-1998, -2095, z)) + 0.9 * Math.sin(x * 0.045 + z * 0.03) * Math.sin(z * 0.021 + 1.3) + 0.5 * Math.sin(x * 0.11 - z * 0.07), k); }   /* (tras el cementerio: una llanura de nieve, vacía y extensa, con ondas suaves) */
  else if (z < -1995) {   /* (la zona nueva) */
    const k = suave(-1995, -2006, z), cx = caminoX(z), dx = x - cx, d = Math.abs(dx), E = altoMont(z);
    let n = E + 31.8 * (1 - suave(-1998, -2095, z)) + 0.9 * Math.sin(x * 0.1 + z * 0.07) * Math.sin(z * 0.05 + 1.1) * suave(2, 9, d);
    n += suave(MONT.mont, MONT.mont - 25, z) * (1 - suave(MONT.acant + 10, MONT.acant, z)) * 46 * suave(14, 70, d) * (0.65 + 0.35 * Math.sin(x * 0.05 + z * 0.03));   /* (montañas a los lados) */
    const ac = suave(MONT.acant + 5, MONT.acant - 8, z), b1 = (z < MONT.borde1[0] && z > MONT.borde1[1]) || (z < MONT.borde3[0] && z > MONT.borde3[1]), b2 = z < MONT.borde2[0] && z > MONT.borde2[1], W = anchoMont(z);
    if (ac > 0) { const wl = b1 ? 1.6 : W, wr = b2 ? 1.6 : W; n += ac * 38 * Math.max(dx < 0 && !b2 ? suave(wl, wl + 3, -dx) : 0, dx > 0 && !b1 ? suave(wr, wr + 3, dx) : 0);   /* (paredes de acantilado) */
      if ((b1 && dx > 2.3) || (b2 && dx < -2.3)) n = -60; if (z < MONT.claro[1] && (d > 3.5 || z > CUEVA_A.desde)) n += 45 * suave(MONT.claro[1], MONT.claro[1] - 4, z); }   /* (con la puerta abierta a la cueva) */   /* (al fondo del claro, la pared de la cueva) */   /* (el paso por el borde: al otro lado, el precipicio) */
    if (z < -2142 && z > CUEVA_A.desde) n -= 8 * (suave(ZN.bajada[0], ZN.bajada[1], z) - suave(ZN.subida[0], ZN.subida[1], z)) * (1 - suave(W, W + 2, d));   /* (en la lluvia, se baja por una escalera a una garganta y se vuelve a subir) */
    if (abismoZN(z)) { let t = -60; for (const I of ISLAS_ZN) { const dI = Math.hypot(x - I.x, z - I.z); if (dI < I.r + 2) t = Math.max(t, lerp(-60, E + I.h + 0.4 * Math.sin(x * 0.7 + z * 0.5) * suave(I.r - 1, I.r - 3, dI), suave(I.r + 0.4, I.r - 0.2, dI))); }
      n = Math.max(t, lerp(-60, E + 38, suave(W, W + 3, d))); }   /* (sobre el vacío: solo las islas de roca, y las paredes a los lados) */
    if (z < CUEVA_A.desde) { const W = anchoCueva(z); n = 20 + 30 * suave(W, W + 2, d);   /* (la cueva: suelo a la altura de los acantilados; paredes a los lados) */
      if (simaCueva(z) && d < W + 1) n = -60; if (enZ(z, CUEVA_A.borde1) && dx > 0.6) n = -60; if (enZ(z, CUEVA_A.borde2) && dx < -0.6) n = -60;
      if (z < CUEVA_A.fin) n = 20 + (z > VALLE_AZUL.desde ? 30 * suave(4, 6, d) : 34 * suave(28, 33, d) + 0.8 * Math.sin(x * 0.12 + z * 0.08) * suave(3, 10, d)) + 40 * suave(VALLE_AZUL.fin, VALLE_AZUL.fin - 4, z); }   /* (al fondo, un túnel y el valle de la hora azul) */
    h = lerp(h, n, k); }
  return h - hoyoHuellas(x, z);
}
PLATAFORMA4.base = alturaTerreno(PLATAFORMA4.x, PLATAFORMA4.z);
PLATAFORMA5.base = alturaTerreno(PLATAFORMA5.x, PLATAFORMA5.z);
CUEVA7.x = caminoX(CUEVA7.z);
PLATAFORMA6.x = caminoX(PLATAFORMA6.z); PLATAFORMA6.base = alturaTerreno(PLATAFORMA6.x, PLATAFORMA6.z) + 0.5;   // (algo más alta: a la altura del camino)

// ─── Escena ────────────────────────────────────────────────────────────────
const BRUMA_HIELO = new THREE.Color("#ddeff5"), NIEBLA_BAJA_HIELO = new THREE.Color("#d0ccd3"), LUZ_CIELO_HIELO = new THREE.Color("#d3dbe6"), LUZ_SUELO_HIELO = new THREE.Color("#8e95a0"), SOL_HIELO = new THREE.Color("#eef1f6"), SOL_PASO = new THREE.Color("#fff0dc"), SUELO_PLAT7 = new THREE.Color("#c4cbd6"), BRUMA_PASO = new THREE.Color("#bccad6"), SUELO_PASO = new THREE.Color("#c2c8d2"), _blancoN = new THREE.Color(1, 1, 1);
const SOL_FUERA = new THREE.Color("#fff0d6"), CIELO_FUERA = new THREE.Color("#e2ecf8"), SUELO_FUERA = new THREE.Color("#c9cfd8"), BRUMA_FUERA = new THREE.Color("#d8e5f3");   // (fuera de la cueva: día soleado con algo de bruma)
const CIELO = new THREE.Color("#c9d8ee"), AMANECER_ROSA = new THREE.Color("#d9dce6"), AMANECER_ORO = new THREE.Color("#f6dcb8");
const CIELO_LAGO = (() => { const c = document.createElement("canvas"); c.width = 4; c.height = 256; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#cdd6e6"); g.addColorStop(0.35, "#d8dde8"); g.addColorStop(0.6, "#e1e1e7"); g.addColorStop(0.78, "#e6e3e3"); g.addColorStop(1, "#dee0e7");   /* (azulado apagado, apenas un toque cálido en el horizonte) */   /* (siempre más claro que lo lejano en la niebla) */ x.fillStyle = g; x.fillRect(0, 0, 4, 256); return new THREE.CanvasTexture(c); })();   // (azul violáceo arriba, rosa y oro al horizonte)
{ const rcS = THREE.Sprite.prototype.raycast; THREE.Sprite.prototype.raycast = function (r, i) { if (r.camera) rcS.call(this, r, i); }; }   /* (un rayo sin cámara que tocaba un sprite daba error y colgaba el juego) */
const renderer = new THREE.WebGLRenderer({ antialias: true });
const TACTIL = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
// En el móvil se juega siempre en horizontal: si la pantalla está en vertical (y el navegador no deja girarla), la página
// entera se dibuja girada un cuarto de vuelta. GIRO.w y GIRO.h: ancho y alto del juego; GIRO.punto: un toque, en sus medidas.
const GIRO = { si: false, w: innerWidth, h: innerHeight, punto: t => GIRO.si ? { x: t.clientY, y: innerWidth - t.clientX } : { x: t.clientX, y: t.clientY } };
function medirPantalla() {
  GIRO.si = TACTIL && !window.BLIZZARD_EDITOR && innerHeight > innerWidth; GIRO.w = GIRO.si ? innerHeight : innerWidth; GIRO.h = GIRO.si ? innerWidth : innerHeight;
  const e = document.documentElement.style, b = document.body.style, z = l => `env(safe-area-inset-${l}, 0px)`, q = GIRO.si ? ["top", "right", "bottom", "left"] : ["left", "top", "right", "bottom"];
  e.setProperty("--vw", GIRO.w / 100 + "px"); e.setProperty("--vh", GIRO.h / 100 + "px"); ["--si", "--sa", "--sd", "--sb"].forEach((n, i) => e.setProperty(n, z(q[i])));   // (márgenes de la pantalla: izquierda, arriba, derecha y abajo, ya girados)
  if (GIRO.si) Object.assign(b, { position: "fixed", left: innerWidth + "px", top: "0", width: GIRO.w + "px", height: GIRO.h + "px", transformOrigin: "0 0", transform: "rotate(90deg)" });
  else for (const k of ["position", "left", "top", "width", "height", "transformOrigin", "transform"]) b[k] = "";
}
medirPantalla(); addEventListener("resize", medirPantalla);
const ponerHorizontal = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape"); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
if (TACTIL && !window.BLIZZARD_EDITOR && matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches) ponerHorizontal();   // (instalado como app)
renderer.setPixelRatio(Math.min(TACTIL ? 1.5 : 1.25, window.devicePixelRatio || 1));   // en ordenador, con el desenfoque a pantalla completa, 2 era muy lento
renderer.shadowMap.enabled = false;                           // sombras solo en las dunas (fuera, el sol casi no tiene fuerza): se encienden al llegar
renderer.toneMapping = THREE.LinearToneMapping; renderer.toneMappingExposure = 1;   /* (lineal: a 1 es igual que sin él; sirve para bajar la exposición por zonas) */
let cuadroSombra = 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;           // suavizada entre texels: con un mapa grueso, sombra difusa
renderer.localClippingEnabled = true;          // para recortar la cima de los pilares
renderer.domElement.id = "lienzo";
document.body.appendChild(renderer.domElement);

// El mapa de la niebla pintada: 2 m por celda; R densidad, G techo ((y + 60) * 2), B movimiento, A niebla del lago.
const NIEBLA_MAPA = { x0: -96, z0: -1760, paso: 2, nx: 97, nz: 961 };
NIEBLA_MAPA.datos = new Uint8Array(NIEBLA_MAPA.nx * NIEBLA_MAPA.nz * 4);
NIEBLA_MAPA.tex = new THREE.DataTexture(NIEBLA_MAPA.datos, NIEBLA_MAPA.nx, NIEBLA_MAPA.nz, THREE.RGBAFormat);
NIEBLA_MAPA.tex.magFilter = NIEBLA_MAPA.tex.minFilter = THREE.LinearFilter; NIEBLA_MAPA.tex.generateMipmaps = false; NIEBLA_MAPA.tex.needsUpdate = true;
const NIEBLA_U = { nieblaMapa: { value: NIEBLA_MAPA.tex }, nieblaT: { value: 0 }, nieblaHueco: { value: new THREE.Vector3() }, nieblaColor: { value: new THREE.Color("#d9d3da") }, nieblaLagoK: { value: 1 } };
let mapaNieblaSucio = false;
// Niebla baja de las dunas: se suma a la niebla normal en lo hondo, entre las dunas (por debajo de unos
// metros sobre el paso), en bancos irregulares; las crestas y lo alto asoman por encima.
{
  const C = THREE.ShaderChunk;
  // MATMUNDO: la matriz del objeto, con la de cada copia si es una malla instanciada (las paredes del desfiladero).
  C.fog_pars_vertex += "\n#ifdef USE_INSTANCING\n #define MATMUNDO (modelMatrix * instanceMatrix)\n#else\n #define MATMUNDO modelMatrix\n#endif\n#ifdef USE_FOG\n varying vec3 vNieblaP;\n#endif";
  C.fog_vertex += "\n#ifdef USE_FOG\n vNieblaP = (MATMUNDO * vec4(transformed, 1.0)).xyz;\n#endif";
  C.fog_pars_fragment += `
#ifdef USE_FOG
  varying vec3 vNieblaP;
  float nieblaBaja(float d) {
    float enD = smoothstep(${(DUNAS.desde + 4).toFixed(1)}, ${(DUNAS.desde - 16).toFixed(1)}, vNieblaP.z);
    float banco = sin(vNieblaP.x * 0.045 + vNieblaP.z * 0.031) * sin(vNieblaP.z * 0.057 - vNieblaP.x * 0.02 + 1.7);
    float techo = 10.5 + 2.2 * banco;
    // En las caídas (por debajo del paso), cuanto más hondo, más niebla: el fondo se pierde.
    float hondo = smoothstep(-3.0, -32.0, vNieblaP.y) * 0.97;
    return max(enD * (1.0 - smoothstep(techo - 4.0, techo + 1.5, vNieblaP.y)) * smoothstep(3.0, 26.0, d) * 0.82, hondo);
  }
  // Niebla pintada (pincel del editor, nieblas, lago helado): un mapa de densidad y techo que se aplica a cada
  // superficie que queda dentro (sin capas planas: no corta al personaje ni a las rocas con líneas).
  uniform sampler2D nieblaMapa; uniform float nieblaT; uniform vec3 nieblaHueco; uniform vec3 nieblaColor; uniform float nieblaLagoK;
  float ruidoN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 k = vec2(127.1, 311.7);
    return mix(mix(fract(sin(dot(i, k)) * 43758.5453), fract(sin(dot(i + vec2(1.0, 0.0), k)) * 43758.5453), f.x), mix(fract(sin(dot(i + vec2(0.0, 1.0), k)) * 43758.5453), fract(sin(dot(i + vec2(1.0, 1.0), k)) * 43758.5453), f.x), f.y); }
  float nieblaPintada(float d) {
    vec4 m = texture2D(nieblaMapa, vec2(((vNieblaP.x - ${NIEBLA_MAPA.x0.toFixed(1)}) / ${NIEBLA_MAPA.paso.toFixed(1)} + 0.5) / ${NIEBLA_MAPA.nx.toFixed(1)}, ((vNieblaP.z - ${NIEBLA_MAPA.z0.toFixed(1)}) / ${NIEBLA_MAPA.paso.toFixed(1)} + 0.5) / ${NIEBLA_MAPA.nz.toFixed(1)}));
    float dens = max(m.r, m.a * nieblaLagoK);
    if (dens < 0.004) return 0.0;
    vec2 q = vNieblaP.xz; float v = 0.25 + m.b * 1.5;
    float r = ruidoN(q * 0.13 + vec2(nieblaT * 0.3, nieblaT * 0.08) * v) * 0.6 + ruidoN(q * 0.41 - vec2(nieblaT * 0.45, -nieblaT * 0.12) * v) * 0.4;
    float techo = m.g * 127.5 - 60.0 + (r - 0.5) * 0.8 + 0.22 * sin(q.x * 0.19 + q.y * 0.07 + nieblaT * 1.1);   // (el techo ondea)
    float a = dens * smoothstep(techo + 0.25, techo - 0.9, vNieblaP.y) * (0.8 + 0.2 * r);
    a *= mix(1.0, smoothstep(8.0, 26.0, distance(q, nieblaHueco.xy)), nieblaHueco.z);   // (la onda la aparta)
    return a * smoothstep(0.8, 3.5, d);
  }
#endif`;
  C.fog_fragment = C.fog_fragment.replace("gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );", "gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, max(fogFactor, nieblaBaja(fogDepth)) );\n gl_FragColor.rgb = mix( gl_FragColor.rgb, nieblaColor, nieblaPintada(fogDepth) * (1.0 - fogFactor) );");
  // Sus valores (el mapa, la hora…) los comparten todos los materiales: se añaden al copiar los de cada uno.
  const copia = THREE.UniformsUtils.clone; THREE.UniformsUtils.clone = u => { const c = copia(u); if (c.fogColor) Object.assign(c, NIEBLA_U); return c; };
}
// ─── Imagen avanzada ───────────────────────────────────────────────────────
// Relieve fino, cielo reflejado, luz que atraviesa la nieve, sombras de penumbra variable y la cadena de
// efectos de imagen (niebla de fluido, oclusión, rayos de luz, reflejos, brillo, estela de movimiento y
// etalonaje). Con ?clasico, o si la tarjeta no puede pintar en coma flotante, todo queda como antes.
const AAA = !/[?&]clasico/.test(location.search) && (() => { try {
  if (!renderer.capabilities.isWebGL2) return false; const gl = renderer.getContext();
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return false;
  const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 4, 4, 0, gl.RGBA, gl.HALF_FLOAT, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  const vale = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null); gl.deleteFramebuffer(f); gl.deleteTexture(t); renderer.state.reset(); return vale;
} catch (e) { return false; } })();
// Ruido procedural que se repite sin costura: RG, relieve (normal); B, altura suave; A, nubes.
const texRuido = AAA ? (() => {
  const N = 256, azar = generador(20261), H = new Float32Array(N * N), G = new Float32Array(N * N);
  const octava = (dest, celdas, peso, pliegue) => { const r = new Float32Array(celdas * celdas).map(() => azar());
    for (let y = 0; y < N; y++) { const v = y / N * celdas, y0 = Math.floor(v), fy = v - y0, sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10), y1 = (y0 + 1) % celdas;
      for (let x = 0; x < N; x++) { const u = x / N * celdas, x0 = Math.floor(u), fx = u - x0, sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10), x1 = (x0 + 1) % celdas;
        const a = r[y0 * celdas + x0], b = r[y0 * celdas + x1], c = r[y1 * celdas + x0], d = r[y1 * celdas + x1], k = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
        dest[y * N + x] += peso * (pliegue ? 1 - Math.abs(k * 2 - 1) : k); } } };
  [[8, 0.42], [16, 0.26], [32, 0.16], [64, 0.1], [128, 0.06]].forEach(([c, p]) => octava(H, c, p, false));
  [[4, 0.45], [8, 0.28], [16, 0.17], [32, 0.1]].forEach(([c, p]) => octava(G, c, p, true));
  const D = new Uint8Array(N * N * 4), h = (x, y) => H[((y + N) % N) * N + (x + N) % N]; let g0 = 9, g1 = -9; for (const v of G) { g0 = Math.min(g0, v); g1 = Math.max(g1, v); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const nx = (h(x - 1, y) - h(x + 1, y)) * 7, ny = (h(x, y - 1) - h(x, y + 1)) * 7, l = Math.hypot(nx, ny, 1), k = (y * N + x) * 4;
    D[k] = (nx / l * 0.5 + 0.5) * 255; D[k + 1] = (ny / l * 0.5 + 0.5) * 255; D[k + 2] = clamp((h(x, y) - 0.22) / 0.56, 0, 1) * 255; D[k + 3] = (G[y * N + x] - g0) / (g1 - g0) * 255; }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})() : null;
// El cielo, como función (hace de mapa de entorno HDR): suelo nevado, horizonte brumoso, cénit frío, nubes y el halo del sol.
const CIELO_U = { cieloC: { value: new THREE.Color(CIELO) }, solColorA: { value: new THREE.Color(1, 0.98, 0.94) }, solDirA: { value: new THREE.Vector3(-0.5, 0.8, 0.3).normalize() }, solFuerzaA: { value: 0.15 }, cieloT: { value: 0 } };
const GLSL_CIELO = `
  uniform vec3 cieloC; uniform vec3 solColorA; uniform vec3 solDirA; uniform float solFuerzaA; uniform float cieloT;
  vec3 cieloHDR(vec3 d, float nitido) {
    float alto = clamp(d.y, -1.0, 1.0), s = max(dot(d, solDirA), 0.0);
    vec3 c = mix(cieloC * 1.03, cieloC * vec3(0.74, 0.82, 0.95), smoothstep(0.02, 0.75, alto));
    c = mix(c, cieloC * vec3(0.8, 0.84, 0.92), smoothstep(0.0, -0.35, alto));
    c += solColorA * solFuerzaA * (0.09 * pow(s, 3.0) + 0.3 * pow(s, 14.0) + nitido * 1.6 * pow(s, 220.0));
    return c;
  }`;
const PISA_U = { texPisaA: { value: null }, pieA: { value: new THREE.Vector3(1e6, 0, 1e6) } };   /* (lo pisado, para la nieve de encima de las rocas) */
if (AAA) {
  const C = THREE.ShaderChunk; NIEBLA_U.texRuidoA = { value: texRuido }; Object.assign(NIEBLA_U, PISA_U); { const t = new THREE.TextureLoader().load("texturas/roca.jpg"); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = 4; NIEBLA_U.texRocaA = { value: t }; }   /* (RG, relieve de la roca; B, huecos y grietas) */ Object.assign(NIEBLA_U, CIELO_U);
  // Coordenadas del relieve: las propias de cada pieza a tamaño real (se mueve pegado a ella). En lo que tiene
  // esqueleto (personajes, gólems) o es tela, no se pone.
  C.fog_pars_vertex += "\n#if defined(USE_FOG) && defined(STANDARD)\n varying vec3 vDetP; varying vec3 vDetN; varying float vDetK;\n#endif";
  C.fog_vertex += `
#if defined(USE_FOG) && defined(STANDARD)
  { mat4 mD = MATMUNDO; vec3 eD = vec3(length(mD[0].xyz), length(mD[1].xyz), length(mD[2].xyz)); vDetP = position * eD; vDetN = objectNormal / max(eD, vec3(1e-4)); vDetN /= max(length(vDetN), 1e-5);
  #ifdef CASCOTE
    vDetP *= 3.2;
  #endif
  #if defined(USE_SKINNING) || defined(SIN_RELIEVE)
    vDetK = 0.0;
  #else
    vDetK = 1.0;
  #endif
  }
#endif`;
  C.fog_pars_fragment += `
#if defined(USE_FOG) && defined(STANDARD)
  varying vec3 vDetP; varying vec3 vDetN; varying float vDetK; uniform sampler2D texRuidoA; uniform sampler2D texRocaA; uniform highp sampler2D texPisaA; uniform vec3 pieA; float nieveA = 0.0; float rocaR = 0.0; float crestaA = 0.0; float huecoR = 0.5; vec3 detR = vec3(0.0);
  ${GLSL_CIELO}
  /* (zonas pequeñas de piedra desnuda, sin nieve ni hielo: en coordenadas de la pieza, van con ella) */
  float libreA(vec3 p) { float n = texture2DLodEXT(texRuidoA, p.xz * 0.13 + p.y * vec2(0.09, -0.07) + 0.21, 2.0).b * 0.6 + texture2DLodEXT(texRuidoA, vec2(p.x + p.y * 0.8, p.z - p.y * 0.6) * 0.36 + 0.57, 2.5).b * 0.4; return smoothstep(0.54, 0.63, n); }
  vec4 relieveA(vec3 p, vec3 w) { vec4 x = texture2D(texRuidoA, p.zy), y = texture2D(texRuidoA, p.xz), z = texture2D(texRuidoA, p.xy); crestaA = x.a * w.x + y.a * w.y + z.a * w.z; float b = x.z * w.x + y.z * w.y + z.z * w.z; x = x * 2.0 - 1.0; y = y * 2.0 - 1.0; z = z * 2.0 - 1.0; return vec4(vec3(0.0, x.y, x.x) * w.x + vec3(y.x, 0.0, y.y) * w.y + vec3(z.x, z.y, 0.0) * w.z, b); }
#endif`;
  C.normal_fragment_maps += `
#if defined(USE_FOG) && defined(STANDARD)
  { float lumA = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), satA = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) - min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b);
    nieveA = max(nieveA, smoothstep(0.55, 0.78, lumA) * (1.0 - smoothstep(0.16, 0.34, satA))) * vDetK;   /* (el suelo ya dice cuánto es nieve: sus huecos oscuros salían como piedra) */
    float kD = vDetK * (1.0 - smoothstep(7.0, 24.0, fogDepth));
    {   /* (las texturas y las derivadas, siempre fuera de condiciones: dentro, en el móvil salían cuadros de 2 × 2) */
      vec3 wD = pow(abs(vDetN) + 1e-3, vec3(4.0)); wD /= wD.x + wD.y + wD.z;
      vec4 r1D = relieveA(vDetP * 0.34, wD); float creR = crestaA; vec4 r2D = relieveA(vDetP.zxy * 1.45 + 0.37, wD.zxy);
      // La roca: estratos algo inclinados (salientes y rehundidos), grietas finas y manchas grandes de tono.
      rocaR = max(rocaR, vCapa.w); vec3 e1R = vec3(0.5), e2R = vec3(0.5); vec4 mR = vec4(0.5); vec3 fR = vec3(0.5), gR = vec3(0.0); float grietaR = 0.0, kF = 0.0, latR = 1.0 - 0.75 * wD.y;
      if (rocaR > 0.01) {   /* (solo en la roca: en la nieve no se gasta; el nivel de detalle va dicho a mano, según la distancia) */
        float yR = vDetP.y + vDetP.x * 0.16 - vDetP.z * 0.11 + (r1D.w - 0.5) * 0.5, lD = log2(max(fogDepth, 0.5)); vec2 qF = (wD.x > wD.z ? vDetP.zy : vDetP.xy) * vec2(0.29, 0.31) + 0.13; float tR = smoothstep(0.4, 0.62, wD.y);
        e1R = texture2DLodEXT(texRuidoA, vec2((vDetP.x + vDetP.z * 0.8) * 0.035, yR * 0.21), max(0.0, lD - 3.2)).rgb; e2R = texture2DLodEXT(texRuidoA, vec2((vDetP.z - vDetP.x * 0.7) * 0.09 + 0.3, yR * 0.83), max(0.0, lD - 1.2)).rgb;
        mR = texture2DLodEXT(texRuidoA, vec2(vDetP.x + vDetP.y * 0.6, vDetP.z - vDetP.y * 0.7) * 0.055, max(0.0, lD - 4.8)); kF = 1.0 - smoothstep(14.0, 32.0, fogDepth);
        if (kF > 0.01) { vec3 aR = texture2DLodEXT(texRocaA, qF, max(0.0, lD + 0.1)).rgb, bR = texture2DLodEXT(texRocaA, vDetP.xz * 0.3 + 0.41, max(0.0, lD + 0.3)).rgb; vec2 a2 = aR.xy * 2.0 - 1.0, b2 = bR.xy * 2.0 - 1.0; fR = mix(aR, bR, tR); gR = mix(wD.x > wD.z ? vec3(0.0, a2.y, a2.x) : vec3(a2, 0.0), vec3(b2.x, 0.0, b2.y), tR); }   /* (planos rotos, repisas y grietas: relieve tallado, no ruido) */
        grietaR = smoothstep(0.74, 0.86, creR) * smoothstep(0.45, 0.6, mR.b); }
      float ledR = (e1R.y * 2.0 - 1.0) * 1.1 + (e2R.y * 2.0 - 1.0) * 0.65;
            huecoR = clamp(mix(r1D.w * 0.45 + r2D.w * 0.25 + (e1R.z * 0.6 + e2R.z * 0.4) * 0.3, r1D.w * 0.4 + e1R.z * 0.2 + 0.2, kF), 0.0, 1.0) - 0.45 * grietaR * (1.0 - 0.7 * kF) + (fR.b - 0.5) * 1.15 * kF; detR = vec3(mR.b, e1R.z, mR.a);
      vec3 piR = vec3(0.0); vec2 dpR = vec2(0.0); { vec3 dP = vMundoR - pieA; float ve = (1.0 - smoothstep(8.0, 10.0, length(dP.xz))) * (1.0 - smoothstep(0.9, 1.5, abs(dP.y))) * vCapa.y;   /* (la nieve de encima, pisada: se aplasta, se aparta y deja ver algo de piedra) */
        if (ve > 0.01) { vec2 q = vMundoR.xz / 24.0; const float e = 0.0035; piR = texture2DLodEXT(texPisaA, q, 0.0).rgb * ve; dpR = (vec2(texture2DLodEXT(texPisaA, q + vec2(e, 0.0), 0.0).r, texture2DLodEXT(texPisaA, q + vec2(0.0, e), 0.0).r) - vec2(texture2DLodEXT(texPisaA, q - vec2(e, 0.0), 0.0).r, texture2DLodEXT(texPisaA, q - vec2(0.0, e), 0.0).r)) * ve; } }
      float libC = rocaR > 0.01 ? libreA(vDetP) : 0.0, altC = vCapa.z + (r1D.w - 0.5) * 0.6 + (r2D.w - 0.5) * 0.12 - 0.62 * libC - 0.5 * piR.r + 0.25 * piR.g, cubreC = smoothstep(0.44, 0.6, altC) * vCapa.y, filoC = cubreC * (1.0 - cubreC) * 4.0;   /* (la capa de nieve de encima: borde irregular, redondeado, con su sombra debajo) */
      diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.26 * smoothstep(0.26, 0.5, altC) * vCapa.y), mix(vec3(0.71, 0.765, 0.87), vec3(0.87, 0.895, 0.935), smoothstep(0.25, 0.7, r1D.w * 0.7 + r2D.w * 0.3) * smoothstep(0.45, 0.95, vCapa.z)) * mix(vec3(1.0), vec3(0.72, 0.79, 0.9), min(piR.r, 1.0) * 0.7), cubreC); nieveA = max(nieveA, cubreC);   /* (los huecos y lo inclinado, más azul: volumen) */
      vec3 g = (r1D.xyz * 1.5 + r2D.xyz * 0.3) * filoC + (vec3(0.0, ledR * latR * rocaR, 0.0) + ((r1D.xyz * 0.45 + r2D.yzx * 0.3) * (1.0 - 0.6 * kF) + gR * 1.5 * kF) * rocaR) * (1.0 - nieveA) + r1D.xyz * 0.32 * cubreC + r1D.xyz * mix(0.62, 0.2, nieveA) + r2D.yzx * mix(0.34, 0.06, nieveA) * (1.0 - smoothstep(3.0, 12.0, fogDepth));
      vec3 e1 = dFdx(-vViewPosition), e2 = dFdy(-vViewPosition), q1 = dFdx(vDetP), q2 = dFdy(vDetP);   /* (del espacio de la pieza al de la cámara, sin matrices) */
      vec3 cP = cross(q1, q2); float lP = dot(cP, cP); vec3 nP = cP / sqrt(max(lP, 1e-20)), r1 = cross(q2, nP), r2 = cross(nP, q1); float dt = dot(q1, r1);
      if (kD > 0.01 && lP > 1e-18 && abs(dt) > 1e-9) { vec3 gC = (e1 * dot(g, r1) + e2 * dot(g, r2)) / dt; if (dot(gC, gC) < 4.0) normal = normalize(normal + gC * kD); }
      normal = normalize(normal + (viewMatrix * vec4(dpR.x, 0.0, dpR.y, 0.0)).xyz * 0.95 * cubreC);
      float hD = r1D.w;
      roughnessFactor = clamp(roughnessFactor * mix(1.0, mix(0.72 + 0.4 * hD, 0.9 + 0.12 * hD, nieveA), kD), 0.05, 1.0);   /* (rugosidad desigual: partes pulidas por el viento) */
      diffuseColor.rgb *= mix(1.0, mix(0.8 + 0.4 * hD, 0.98 + 0.04 * hD, nieveA), kD);   /* (los huecos, algo más oscuros) */
    } }
#endif`;
  // El color de la roca, al final (cuando cada material ya ha puesto el suyo): vetas cálidas y frías, huecos y grietas
  // oscuros, aristas gastadas más claras, y la nieve fina posada en los salientes (no a manchas).
  C.lights_physical_fragment = `
#if defined(USE_FOG) && defined(STANDARD)
  if (rocaR > 0.01) { float lR = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), kR = rocaR * (1.0 - smoothstep(0.52, 0.74, lR)) * (1.0 - nieveA); vec3 nR = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
    vec3 cR = mix(diffuseColor.rgb, vec3(lR), 0.25) * mix(vec3(0.55, 0.57, 0.62), vec3(1.42, 1.4, 1.36), smoothstep(0.22, 0.78, huecoR));
    cR *= mix(vec3(1.0), mix(vec3(0.86, 0.95, 1.08), vec3(1.08, 1.01, 0.94), smoothstep(0.35, 0.65, detR.x)), 0.75) * mix(0.84, 1.14, smoothstep(0.3, 0.7, detR.y));
    cR *= mix(0.72, 1.06, smoothstep(-0.7, 0.35, nR.y));   /* (lo que mira abajo, en sombra) */
    float posa = smoothstep(0.34, 0.62, nR.y + (huecoR - 0.5) * 0.35 + (detR.z - 0.5) * 0.3) * (1.0 - 0.9 * libreA(vDetP)) * (1.0 - 0.9 * vCapa.y * smoothstep(0.55, 0.8, nR.y)); cR = mix(cR, vec3(0.8, 0.84, 0.9), posa * 0.8);
    diffuseColor.rgb = mix(diffuseColor.rgb, cR, kR); roughnessFactor = mix(roughnessFactor, mix(0.98, 0.7, smoothstep(0.35, 0.75, huecoR)) , kR * (1.0 - posa)); }
#endif
` + C.lights_physical_fragment;
  C.aomap_fragment += `
#if defined(USE_FOG) && defined(STANDARD)
  if (vDetK > 0.5) {
    vec3 nWA = normalize((vec4(geometry.normal, 0.0) * viewMatrix).xyz), vWA = normalize((vec4(geometry.viewDir, 0.0) * viewMatrix).xyz);
    float nvA = clamp(dot(nWA, vWA), 0.0, 1.0), lisoA = 1.0 - roughnessFactor;
    #ifndef USE_ENVMAP
    { vec3 cA = cieloHDR(reflect(-vWA, nWA), lisoA * lisoA); float fA = (0.04 + 0.5 * pow(1.0 - nvA, 5.0)) * (1.0 - 0.8 * nieveA); reflectedLight.indirectSpecular += cA * fA * (0.12 + 0.75 * lisoA); }
    #endif
    // Luz que entra en la nieve y en el hielo y sale por otro lado: el paso de luz a sombra, más largo y azulado.
    #if NUM_DIR_LIGHTS > 0
    { float nl = dot(nWA, solDirA), hondoA = nieveA;
      #ifdef USE_ENVMAP
      hondoA = 1.0;
      #endif
      float pasa = smoothstep(-0.75, 0.25, nl) * (1.0 - smoothstep(0.15, 0.8, nl)), contra = pow(clamp(dot(vWA, -normalize(solDirA + nWA * 0.35)), 0.0, 1.0), 3.0);
      reflectedLight.directDiffuse += solColorA * solFuerzaA * hondoA * (vec3(0.05, 0.095, 0.17) * pasa + vec3(0.12, 0.2, 0.3) * contra) * 1.2;
    }
    #endif
  }
#endif`;
  // Lo pulido (hielo con reflejo) lo apunta en el alfa: la pasada final le pone el reflejo de la escena.
  C.fog_fragment += "\n#if defined(USE_FOG) && defined(STANDARD) && defined(USE_ENVMAP)\n if (gl_FragColor.a > 0.999) gl_FragColor.a = 1.0 - 0.6 * (1.0 - smoothstep(0.25, 0.95, roughnessFactor)) * (1.0 - 0.8 * nieveA) * (1.0 - fogFactor);\n#endif";
  // Sombras de penumbra variable: nítidas junto a lo que las da y más difusas cuanto más lejos.
  { const a = C.shadowmap_pars_fragment, i = a.indexOf("vec2 texelSize", a.indexOf("SHADOWMAP_TYPE_PCF_SOFT")), j = a.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )");
    if (i > 0 && j > i) C.shadowmap_pars_fragment = a.slice(0, i) + `vec2 tx = vec2(1.0) / shadowMapSize; 
      float tapa = 0.0, nT = 0.0; for (int i = 0; i < 6; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + 0.5) / 6.0) * 6.0; float z = unpackRGBAToDepth(texture2D(shadowMap, shadowCoord.xy + vec2(cos(a), sin(a)) * r * tx)); if (z < shadowCoord.z) { tapa += z; nT += 1.0; } }
      if (nT > 0.5) { float pen = clamp(1.1 + (shadowCoord.z - tapa / nT) * 119.0 * 0.4, 1.1, 5.5), su = 0.0; for (int i = 0; i < 18; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + 0.5) / 18.0) * pen; su += texture2DCompare(shadowMap, shadowCoord.xy + vec2(cos(a), sin(a)) * r * tx, shadowCoord.z); } shadow = su / 18.0; }
     ` + a.slice(j); }
}
const scene = new THREE.Scene();
let capaNiebla = () => {};                                     // la niebla a ras de suelo (se monta más abajo)
scene.background = CIELO;
// Niebla muy densa (decisión del autor): apenas se ve a unos 10 m; el fondo desaparece.
scene.fog = new THREE.Fog(CIELO, 2, 19);
const camara = new THREE.PerspectiveCamera(55, 1, 0.1, 900);

// Luz difusa de día nublado: casi todo es luz de cielo; el sol apenas marca sombras.
// Sombras apenas perceptibles: casi toda la luz llega del cielo y del suelo nevado por igual.
const luzCielo = new THREE.HemisphereLight(0xe4eaf3, 0xdbe1ec, 0.92); scene.add(luzCielo);
const sol = new THREE.DirectionalLight(0xf3f1ec, 0.02);
sol.castShadow = true;
sol.shadow.mapSize.set(512, 512);                             // texel grande: sombra difusa, sin bandas
Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 });
sol.shadow.bias = -0.0008; sol.shadow.radius = 4;
scene.add(sol, sol.target);
const SOL_DIA = new THREE.Color(0xf3f1ec), SOL_ALBA = new THREE.Color(0xffbf8c), CIELO_DIA = new THREE.Color(0xe4eaf3), CIELO_ALBA = new THREE.Color(0xb9c2e4);
const SOL_DIR_DIA = new THREE.Vector3(-18, 30, 12), SOL_DIR_ALBA = new THREE.Vector3(-52, 19, -20), SOL_DIR_HIELO = new THREE.Vector3(-26, 36, 14), SOL_DIR_FUERA = new THREE.Vector3(-44, 27, -10),   /* (fuera de la cueva: más bajo y de lado) */ _arribaSol = new THREE.Vector3(0, 1, 0), _ejeD = new THREE.Vector3(), _ejeR = new THREE.Vector3(), _ejeU = new THREE.Vector3();
let ALBA_INICIO = 0.45;   /* (desde el principio ya hay algo del amanecer de las dunas: sol bajo de lado, sombras largas y bruma cálida) */
const SUELO_DIA = new THREE.Color(0xdbe1ec), SUELO_ALBA = new THREE.Color(0xe2cfcc), BRUMA_ALBA = new THREE.Color("#e3d4d4");

// Tono único de la nieve (suelo, montículos y nieve de rocas y ruinas): blanco algo azulado.
const TONO_NIEVE = "#e4eaf3";
// Textura del autor: el hueco que deja en la nieve una roca levantada (con el borde transparente,
// para fundirse con el suelo).
const texturaHueco = () => new THREE.TextureLoader().load("texturas/hueco.png");
const plano = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.95, ...extra });

const BLANCO_SUELO = { value: 0 };   // (cuánto se blanquea la nieve del suelo: en la zona de hielo)
// Nieve facetada: el suelo y la nieve acumulada se sombrean como hechos de triángulos irregulares de ~1,2 m
// (solo la luz: la forma no cambia, ni lo que se pisa). false: la nieve lisa de antes.
const NIEVE_FACETADA = false;   // (apagado: la nieve, lisa y continua)
let FACETA_NIEVE = null;
let SUELO_TROZOS = null; const NIEVE_U = { pie: { value: new THREE.Vector2(1e6, 1e6) }, radio: { value: 1 } };   // (la malla del suelo y dónde la sustituye la nieve viva: ver nieveViva)
let MAT_SUELO = null;                                        // el material del suelo (también lo usa la nieve acumulada)
// Suelo nevado, con más detalle a lo largo del recorrido para que la grieta y el rellano tengan paredes netas.
{
  // Rejilla de densidad variable: muy fina en la franja de la grieta y cerca del camino,
  // más gruesa lejos, para que el borde roto sea orgánico sin disparar el número de triángulos.
  const filas = (a, b, paso) => { const r = []; for (let v = a; v < b - 1e-6; v += paso) r.push(v); return r; };
  const xs = [...filas(-160, -40, 2.4), ...filas(-40, 40, 0.5), ...filas(40, 160, 2.4), 160];
  const zs = [...filas(-3510, -1772, 1.6), ...filas(-1772, -1674, 0.5), ...filas(-1674, -1580, 1.1),   /* (en la zona de pozos, fina: el filo de los pozos, redondo) */ ...filas(-1580, ACANT.pie, 0.7),   /* (hasta el fondo de las dunas tras la cueva) */ ...filas(ACANT.pie, ACANT.pie + 17.5, 0.2), ...filas(ACANT.pie + 17.5, SIMA4.hasta - 2, 0.7), ...filas(SIMA4.hasta - 2, SIMA4.desde + 2, 0.25), ...filas(SIMA4.desde + 2, GRIETA_C2.hasta - 2, 0.7), ...filas(GRIETA_C2.hasta - 2, GRIETA_C2.desde + 2, 0.25), ...filas(GRIETA_C2.desde + 2, ESCALERA.hasta - 2, 0.7), ...filas(ESCALERA.hasta - 2, ESCALERA.hasta + 2, 0.25), ...filas(ESCALERA.hasta + 2, ESCALERA.desde - 2, 1), ...filas(ESCALERA.desde - 2, ESCALERA.desde + 2, 0.25), ...filas(ESCALERA.desde + 2, GRIETA_C1.hasta - 2, 0.7), ...filas(GRIETA_C1.hasta - 2, GRIETA_C1.desde + 2, 0.25), ...filas(GRIETA_C1.desde + 2, -800, 0.7), ...filas(-800, DUNAS.desde, 0.6), ...filas(DUNAS.desde, QUIEBRA2.hasta - 2, 1), ...filas(QUIEBRA2.hasta - 2, QUIEBRA2.desde + 2, 0.25), ...filas(QUIEBRA2.desde + 2, QUIEBRA.hasta - 2, 1), ...filas(QUIEBRA.hasta - 2, QUIEBRA.desde + 2, 0.25), ...filas(QUIEBRA.desde + 2, ZANJA.hasta - 2, 1), ...filas(ZANJA.hasta - 2, ZANJA.desde + 2, 0.25), ...filas(ZANJA.desde + 2, RELLANO.z - 4, 1), ...filas(RELLANO.z - 4, RELLANO.z + 4, 0.25), ...filas(RELLANO.z + 4, PRECIPICIO.hasta - 2, 1), ...filas(PRECIPICIO.hasta - 2, GRIETA.z + 9, 0.25), ...filas(GRIETA.z + 9, PUENTE.hasta - 2, 1), ...filas(PUENTE.hasta - 2, PUENTE.desde + 2, 0.25), ...filas(PUENTE.desde + 2, -94, 0.3), ...filas(-94, 140, 1), 140];   // (fina donde las huellas)   // (fina donde las huellas)
  const geo = new THREE.BufferGeometry(), vert = [], uvs = [], idx = [];
  for (const z of zs) for (const x of xs) { vert.push(x, 0, z); uvs.push((x + 160) / 320, (80 - z) / 560); }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vert, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  const pos = geo.attributes.position, colores = [], nieve = new THREE.Color(TONO_NIEVE);
  for (let i = 0; i < pos.count; i++) {
    // Los vértices cercanos al borde de la grieta se llevan justo al filo (el de fuera y el de dentro
    // de cada columna), para que el borde siga la curva limpia en lugar de dibujar dientes.
    let x = pos.getX(i), z = pos.getZ(i);
    const dg = z - grietaZ(x), mg = grietaMedia(x);
    if (Math.abs(x) < 90 && Math.abs(dg) > mg - 0.26 && Math.abs(dg) < mg + 0.26) z = grietaZ(x) + Math.sign(dg) * (Math.abs(dg) < mg ? mg - 0.02 : mg + 0.02);
    // Lo mismo en los dos bordes del precipicio.
    for (const [d, a] of ABISMOS) for (const borde of [d(x), a(x)]) if (Math.abs(x) < 90 && Math.abs(z - borde) < 0.26) z = borde + (z < borde ? -0.02 : 0.02);
    for (const borde of [SIMA7.desde, SIMA7.hasta]) if (Math.abs(x) < 90 && Math.abs(z - borde) < 0.36) z = borde + (z < borde ? -0.02 : 0.02);   /* (y en la sima de la cueva: su filo, limpio, sin dientes de sierra) */
    if ((z < -1670 && z > -1772) || (z < -2838 && z > -2854)) for (const P of POZOS_HEX) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); for (const rb of [P.ri, P.ro]) if (d > 0.01 && Math.abs(d - rb) < 0.4) { const k = (d < rb ? rb - 0.03 : rb + 0.03) / d; x = P.x + dx * k; z = P.z + dz * k; pos.setX(i, x); } }   /* (y en los de la zona de pozos: su filo, redondo) */
    // Pared rota: bajo el filo, salientes y huecos irregulares en lugar de un corte limpio.
    let h = alturaTerreno(x, z);
    for (const [d, a] of ABISMOS) if (h < -1 && Math.abs(x) < 90 && z < d(x) && z > a(x)) {
      const dentro = Math.min(d(x) - z, z - a(x)), ruido = 0.5 + Math.sin(x * 0.6 + 2) * 0.25 + Math.sin(x * 1.4) * 0.1;
      // El labio baja desde la altura del borde más cercano: nunca asoma por encima (sin dientes).
      const filo = d(x) - z < z - a(x) ? alturaTerreno(x, d(x) + 0.05) : alturaTerreno(x, a(x) - 0.05);
      if (dentro < 0.8) h = filo - (0.25 + dentro * 2.2) * (0.8 + ruido);
    }
    if (h < -1 && ((z < -1670 && z > -1772) || (z < -2838 && z > -2854))) for (const P of POZOS_HEX) { const d = Math.hypot(x - P.x, z - P.z); if (d <= P.ri || d >= P.ro) continue;   /* (en los pozos: el mismo labio roto que en el primer precipicio) */
      const fuera = d - P.ri > P.ro - d, dentro = fuera ? P.ro - d : d - P.ri, ang = Math.atan2(x - P.x, z - P.z), ruido = 0.5 + Math.sin(ang * 7 + P.x) * 0.25 + Math.sin(ang * 17 + P.z) * 0.1, rb = fuera ? P.ro + 0.05 : P.ri - 0.05;
      if (dentro < 0.8) h = alturaTerreno(P.x + (x - P.x) / d * rb, P.z + (z - P.z) / d * rb) - (0.25 + dentro * 2.2) * (0.8 + ruido); }
    if (h < -1 && Math.abs(x) < 90) {
      // Bajo el filo, la pared baja con salientes suaves antes de perderse en el fondo.
      const dentro = mg - Math.abs(z - grietaZ(x));
      const ruido = 0.5 + Math.sin(x * 0.7) * 0.25 + Math.sin(x * 1.5 + 1) * 0.1;
      const filo = alturaTerreno(x, grietaZ(x) + Math.sign(dg) * (mg + 0.05));
      if (dentro >= 0 && dentro < 0.8) { h = filo - (0.25 + dentro * 2.2) * (0.8 + ruido); z -= Math.sign(dg) * Math.sin(x * 0.9) * 0.15 * (1 - dentro); }
    }
    pos.setZ(i, z);
    { const rz = z - RAMPA3.desde, rx = Math.abs(x - PLATAFORMA3.x); if (rz > 0 && rz < RAMPA3.largo && rx < 2.1 && !RAMPA3.rotos.includes(Math.floor(rz / RAMPA3.largo * RAMPA3.n))) h -= 0.45 * suave(2.1, 1.7, rx); }   // bajo los escalones de piedra: que se vean enteros
    pos.setY(i, h);
    { const hh = 1.1 * Math.min(1, hoyoHuellas(x, z) / 0.16), k = 1 - 0.16 * hh; const az = z < HIELO.hasta + 2 && z > HIELO.hasta - 150 ? suave(HIELO.hasta + 2, HIELO.hasta - 6, z) : 0; const sl = z < -1474 && z > -1548 ? 1 + 0.5 * suave(-1474, -1486, z) * suave(-1548, -1538, z) : 1; colores.push(nieve.r * k * (1 - 0.07 * az) * sl, nieve.g * (1 - 0.12 * hh) * (1 - 0.03 * az) * sl, nieve.b * (1 - 0.05 * hh) * sl); }   /* (en la sala, bajo el techo, la nieve del suelo más luminosa: sin luz propia se veía gris oscuro) */   /* (en el paso y la cueva de hielo, la nieve algo azulada) */   // mismo tono también en las paredes; en las huellas, sombra azulada   // (dentro de las huellas, la nieve algo más oscura)
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colores, 3));
  // Cada cuadro se parte por la diagonal cuyos extremos están a alturas más parecidas: junto a un
  // filo, la otra diagonal uniría suelo y pared y el borde dibujaría dientes de sierra.
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
    const a = j * xs.length + i, b = a + 1, c = a + xs.length, d = c + 1;
    if (Math.abs(pos.getY(b) - pos.getY(c)) <= Math.abs(pos.getY(a) - pos.getY(d))) idx.push(a, c, b, b, c, d);
    else idx.push(a, c, d, a, d, b);
  }
  geo.setIndex(idx);
  geo.computeVertexNormals();
  if (NIEVE_FACETADA) {   // alturas del suelo en una rejilla regular (para las facetas de la nieve): se leen de esta misma malla
    const E = !TACTIL && renderer.capabilities.maxTextureSize >= 4096 ? 1 : 2,   /* (en el móvil, cada 2 m: la cuarta parte de memoria) */ X0 = xs[0], Z0 = Math.ceil(zs[0]), NX = Math.floor((xs[xs.length - 1] - X0) / E) + 1, NZ = Math.floor((zs[zs.length - 1] - Z0) / E) + 1, alt = new Float32Array(NX * NZ * 4);
    const tramo = (L, v) => { let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= v) lo = m; else hi = m; } return [lo, hi, L[hi] > L[lo] ? (v - L[lo]) / (L[hi] - L[lo]) : 0]; };
    const cx = Array.from({ length: NX }, (_, i) => tramo(xs, X0 + i * E)), W = xs.length;
    for (let iz = 0; iz < NZ; iz++) { const [z0, z1, fz] = tramo(zs, Z0 + iz * E);
      for (let ix = 0; ix < NX; ix++) { const [x0, x1, fx] = cx[ix], y00 = pos.getY(z0 * W + x0), y10 = pos.getY(z0 * W + x1), y01 = pos.getY(z1 * W + x0), y11 = pos.getY(z1 * W + x1);
        alt[(iz * NX + ix) * 4] = (y00 * (1 - fx) + y10 * fx) * (1 - fz) + (y01 * (1 - fx) + y11 * fx) * fz; } }
    const t = new THREE.DataTexture(alt, NX, NZ, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    FACETA_NIEVE = { t, alt, X0, Z0, NX, NZ, E };
  }
  // Textura de nieve (lámina 144) repetida cada 9 unidades; en espejo para que no se noten las uniones.
  const nieveTex = new THREE.TextureLoader().load("texturas/nieve.jpg");
  nieveTex.wrapS = nieveTex.wrapT = THREE.MirroredRepeatWrapping;
  nieveTex.repeat.set(320 / 9, 560 / 9);
  nieveTex.anisotropy = 4;
  // Segunda nieve (lámina 146) en manchas grandes e irregulares, para dar variedad.
  const nieve2 = new THREE.TextureLoader().load("texturas/nieve2.jpg");
  nieve2.wrapS = nieve2.wrapT = THREE.MirroredRepeatWrapping; nieve2.anisotropy = 4;
  const matSuelo = new THREE.MeshStandardMaterial({ map: nieveTex, vertexColors: true, roughness: 0.95 });
  matSuelo.userData.suelo = true;
  // Paredes de roca (textura de piedra): donde el terreno es muy empinado (acantilados, grieta,
  // desnivel) la nieve no se sostiene y asoma la roca, del tono azulado del resto de las piedras.
  const piedra = new THREE.TextureLoader().load("texturas/piedra.jpg");
  piedra.wrapS = piedra.wrapT = THREE.MirroredRepeatWrapping; piedra.anisotropy = 4;
  matSuelo.onBeforeCompile = sh => {
    sh.uniforms.nieve2 = { value: nieve2 }; sh.uniforms.piedra = { value: piedra }; sh.uniforms.blancoS = BLANCO_SUELO; sh.uniforms.nvPie = NIEVE_U.pie; sh.uniforms.nvRadio = NIEVE_U.radio;
    sh.vertexShader = "attribute float grueso;\nuniform vec2 nvPie;\nuniform float nvRadio;\nvarying vec3 vMundo;\nvarying vec3 vNormalS;\nvarying float vNevado;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vNevado = grueso;\n transformed.y -= (grueso + 0.06 * min(1.0, grueso * 20.0)) * (1.0 - smoothstep(nvRadio - 1.2, nvRadio - 0.15, distance(position.xz, nvPie)));   /* (cerca del jugador, el suelo baja y deja sitio a la nieve viva) */\n vMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;\n vNormalS = objectNormal;");
    sh.fragmentShader = "varying float vNevado;\nuniform float blancoS;\nuniform sampler2D nieve2;\nuniform sampler2D piedra;\nvarying vec3 vMundo;\nvarying vec3 vNormalS;\n" + sh.fragmentShader.replace("#include <map_fragment>", `
      vec4 n1 = texture2D(map, vUv);
      vec4 n2 = texture2D(nieve2, vUv * 0.77 + vec2(0.31, 0.17));
      float m = sin(vMundo.x * 0.071 + sin(vMundo.z * 0.043) * 2.3) * sin(vMundo.z * 0.083 + cos(vMundo.x * 0.037) * 1.9);
      m = smoothstep(0.05, 0.55, m);
      diffuseColor *= mix(n1, n2, m);
      // Manchas de nieve más compacta, azuladas, de tamaños distintos, con el borde de cristalitos más claro.
      float mm = texture2D(map, vMundo.xz * 0.019 + vec2(0.13, 0.71)).r * 0.55 + texture2D(nieve2, vMundo.xz * 0.043 + vec2(0.4, 0.2)).g * 0.45;
      float gr = texture2D(map, vMundo.xz * 0.9).r;
      float mancha = smoothstep(0.6, 0.63, mm + (gr - 0.5) * 0.05), borde = smoothstep(0.57, 0.6, mm + (gr - 0.5) * 0.06) - mancha;
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.93, 0.96, 1.0), mancha * 0.6) * (1.0 + borde * 0.05);
      vec3 nS = normalize(vNormalS);
      vec2 uvR = (abs(nS.x) > abs(nS.z) ? vMundo.zy : vMundo.xy) * vec2(0.16, 0.22);
      vec3 pr = texture2D(piedra, uvR).rgb, pr2 = texture2D(piedra, uvR * 0.37 + 0.5).rgb;
      pr = clamp((pr * 0.6 + pr2 * 0.4 - 0.62) * 3.0 + 0.62, 0.0, 1.0) * vec3(0.46, 0.5, 0.58);
      float roca = 1.0 - smoothstep(0.4, 0.66, nS.y + (n1.r - 0.5) * 0.35 + (pr2.r - 0.6) * 0.6);
      roca *= 1.0 - smoothstep(0.04, 0.16, vNevado);   /* (donde hay nieve amontonada no asoma la roca, aunque el montón sea empinado: salían manchas pardas) */
      float dunaS = smoothstep(-562.0, -554.0, vMundo.z);           // en las dunas: todo nieve
      float rocaB = roca; roca *= max(max(dunaS, 1.0 - smoothstep(-797.0, -792.0, vMundo.z)) * smoothstep(-980.0, -972.0, vMundo.z), 0.0);
      { float zP = smoothstep(-1774.0, -1771.0, vMundo.z) * (1.0 - smoothstep(-1672.0, -1669.0, vMundo.z)); if (zP > 0.0) {
#if __VERSION__ >= 300
 vec3 nF = normalize(cross(dFdx(vMundo), dFdy(vMundo))); rocaB = max(rocaB, (1.0 - smoothstep(0.35, 0.6, abs(nF.y))) * (1.0 - smoothstep(0.55, 0.8, nS.y)));   /* (solo donde la ladera suave también es empinada: el borde ya no sale a dientes) */
#endif
 roca = max(roca, rocaB * zP); } }   // (con la normal de cada cara: el filo de los pozos, también de roca)
      roca = max(roca, rocaB * smoothstep(-2095.0, -2112.0, vMundo.z));   // (las montañas y los acantilados nuevos: roca donde es empinado)
      float hondoP = smoothstep(-1774.0, -1771.0, vMundo.z) * (1.0 - smoothstep(-1672.0, -1669.0, vMundo.z)) * (1.0 - smoothstep(20.0, 28.5, vMundo.y));   // (dentro de los pozos, a oscuras: no se ve nada)
   // (y en las paredes de la zona de pozos: roca, como en el primer precipicio)   // (tras el desfiladero, otra vez todo nieve)   // (en el desfiladero final, otra vez paredes de roca)
      // Barlovento claro, sotavento algo azulado (la cresta se marca); poco a poco al entrar en las dunas
      // y solo en las caras de verdad empinadas (en los bultos pequeños y montones salía a manchas).
      float leeS = smoothstep(-592.0, -558.0, vMundo.z);
      diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.03), vec3(0.8, 0.85, 0.94), smoothstep(0.25, 0.6, nS.x)), 1.0 - leeS);
      // En las paredes de roca, nieve espolvoreada: motas, más donde la cara mira algo hacia arriba.
      // (las texturas de nieve solo van de 0,90 a 0,95 de brillo: se estiran a 0-1 para que hagan de ruido)
      float motasR = clamp((texture2D(map, uvR * 2.3 + 0.17).r - 0.9) / 0.05, 0.0, 1.0) * 0.6 + clamp((texture2D(nieve2, uvR * 0.9).g - 0.92) / 0.04, 0.0, 1.0) * 0.4;
      float polvoR = smoothstep(0.55, 0.85, motasR + (nS.y - 0.25) * 0.6) * 0.65;
      diffuseColor.rgb = mix(diffuseColor.rgb, pr * vec3(0.98, 0.99, 1.03), roca * (1.0 - polvoR));
      diffuseColor.rgb *= 1.0 - 0.96 * max(hondoP, smoothstep(-2836.0, -2839.0, vMundo.z) * (1.0 - smoothstep(-2856.0, -2853.0, vMundo.z)) * (1.0 - smoothstep(10.0, 18.5, vMundo.y)));
      diffuseColor.rgb *= 1.0 + 0.95 * roca * smoothstep(-1774.0, -1771.0, vMundo.z) * (1.0 - smoothstep(-1672.0, -1669.0, vMundo.z)) * (1.0 - hondoP);   // (las paredes de los pozos, más claras arriba; al fondo, a oscuras)
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.965, 0.98, 1.025), roca);   // (las paredes espolvoreadas, un punto más azules: como el resto de la piedra)
      // En el desfiladero final, las paredes de los precipicios se pierden en la niebla unos metros bajo el
      // paso (contando desde la cámara): lo hondo no se ve. El suelo llano no se toca.
      float hondoS = (1.0 - smoothstep(-797.0, -792.0, vMundo.z)) * roca * smoothstep(cameraPosition.y - 4.5, cameraPosition.y - 10.0, vMundo.y);`).replace("#include <tonemapping_fragment>", `{ float lS = dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.94, 0.955, 0.98) * max(lS, 0.82) / 0.82 * 0.94, blancoS * (1.0 - roca) * 0.75); }   /* (en la zona de hielo, la nieve del suelo, blanca: la luz fría y la menor exposición la volvían gris) */
      #include <tonemapping_fragment>`).replace("#include <fog_fragment>", `#include <fog_fragment>
      #ifdef USE_FOG
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, hondoS * 0.92);
      #endif`);
  };
  if (AAA) { const antesO = matSuelo.onBeforeCompile; matSuelo.onBeforeCompile = (sh, r) => { antesO(sh, r); sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_maps>", `#ifdef USE_FOG
 nieveA = 1.0 - roca; rocaR = roca * 0.85;
#endif
#include <normal_fragment_maps>
#ifdef USE_FOG
      { // La nieve: mate, con ondulaciones muy suaves y anchas (ni vetas ni brillos: parecía hielo).
        vec2 wO = vMundo.xz; vec3 o1 = texture2D(texRuidoA, wO * 0.062 + wO.yx * 0.013).rgb, o2 = texture2D(texRuidoA, wO.yx * 0.19 + 0.4).rgb;
        float kO = (1.0 - roca) * (1.0 - smoothstep(9.0, 34.0, fogDepth)); vec2 gO = (o1.xy * 2.0 - 1.0) * 0.1 + (o2.xy * 2.0 - 1.0) * 0.07 * (1.0 - smoothstep(4.0, 16.0, fogDepth));
        normal = normalize(normal + (viewMatrix * vec4(gO.x, 0.0, gO.y, 0.0)).xyz * kO); roughnessFactor = mix(roughnessFactor, 1.0, 1.0 - roca);
        diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.965, 0.972, 0.985), vec3(1.012), smoothstep(0.3, 0.65, o1.b * 0.6 + o2.b * 0.4)), kO); }
#endif`); }; }
  MAT_SUELO = matSuelo;
  // El suelo, en trozos (de unos 30 m a lo largo, y el centro aparte de los lados): así solo se dibuja lo
  // que está a la vista; entero se dibujaba siempre todo.
  const suelo = new THREE.Group(), filasCorte = [0], colsCorte = [0, xs.indexOf(-40), xs.indexOf(40), xs.length - 1];
  for (let j = 1; j < zs.length - 1; j++) if (zs[j] - zs[filasCorte[filasCorte.length - 1]] >= 30) filasCorte.push(j);
  filasCorte.push(zs.length - 1);
  const atributos = ["position", "normal", "uv", "color"];
  for (let f = 0; f < filasCorte.length - 1; f++) for (let k = 0; k < colsCorte.length - 1; k++) {
    const r0 = filasCorte[f], r1 = filasCorte[f + 1], c0 = colsCorte[k], c1 = colsCorte[k + 1], w = c1 - c0 + 1, g = new THREE.BufferGeometry();
    for (const nombre of atributos) {
      const a = geo.attributes[nombre], t = a.itemSize, out = new Float32Array((r1 - r0 + 1) * w * t);
      for (let r = r0; r <= r1; r++) out.set(a.array.subarray((r * xs.length + c0) * t, (r * xs.length + c1 + 1) * t), (r - r0) * w * t);
      g.setAttribute(nombre, new THREE.BufferAttribute(out, t));
    }
    const ix = [], Y = g.attributes.position.array;
    for (let r = 0; r < r1 - r0; r++) for (let c = 0; c < w - 1; c++) {
      const a = r * w + c, b = a + 1, cc = a + w, d = cc + 1;
      if (Math.abs(Y[b * 3 + 1] - Y[cc * 3 + 1]) <= Math.abs(Y[a * 3 + 1] - Y[d * 3 + 1])) ix.push(a, cc, b, b, cc, d); else ix.push(a, cc, d, a, d, b);
    }
    g.setIndex(ix);
    const m = new THREE.Mesh(g, matSuelo); m.receiveShadow = true; suelo.add(m);
  }
  const lejos = new THREE.Mesh(new THREE.RingGeometry(150, 1400, 48, 1), plano(TONO_NIEVE));
  lejos.rotation.x = -Math.PI / 2;
  lejos.position.set(0, -75, -130);                            // muy abajo: no puede asomar en el fondo de los precipicios
  scene.add(suelo, lejos); SUELO_TROZOS = suelo;
}

// Fondo difuso: un cilindro lejano con un panorama hecho con las láminas 47, 34, 62 y 41,
// desenfocado. La montaña del templo (34) queda delante, al final del recorrido.
const fondo = (() => {
  const R = 380, alto = 2 * Math.PI * R * 464 / 4096;
  const tex = new THREE.TextureLoader().load("texturas/fondo.jpg");
  tex.wrapS = THREE.RepeatWrapping;
  const geo = new THREE.CylinderGeometry(R, R, alto, 64, 1, true, -0.24 * Math.PI, Math.PI * 2);
  geo.translate(0, alto / 2 - alto * 0.14, 0);              // el horizonte de las láminas a ras de suelo
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, transparent: true, opacity: 0.6, depthWrite: false }));
  m.renderOrder = -1;
  m.visible = false;                                          // oculto mientras la niebla lo tape todo
  scene.add(m);
  return m;
})();

// ─── Kit de rocas (lámina 81) y ruinas (82) ────────────────────────────────
const colisiones = []; // { x, z, r, techo }

// Separa un kit (varias piezas en una sola malla) en piezas sueltas, ordenadas por altura.
// Los vértices que coinciden en posición se unen, para que las costuras de la textura no partan una pieza.
const pasosNevados = [];   /* (las pasarelas de roca que llevan manto de nieve: ver nevarPaso) */
function separarKit(gltf) {
  let malla; gltf.scene.traverse(o => { if (o.isMesh && !malla) malla = o; });
  gltf.scene.updateMatrixWorld(true);
  const geo = malla.geometry.clone(); geo.applyMatrix4(malla.matrixWorld);
  const pos = geo.attributes.position, idx = geo.index.array, padre = new Int32Array(pos.count).map((_, i) => i);
  const raiz = i => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; };
  const unir = (a, b) => { a = raiz(a); b = raiz(b); if (a !== b) padre[a] = b; };
  const visto = new Map();
  for (let i = 0; i < pos.count; i++) {
    const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
    if (visto.has(k)) unir(i, visto.get(k)); else visto.set(k, i);
  }
  for (let t = 0; t < idx.length; t += 3) { unir(idx[t], idx[t + 1]); unir(idx[t], idx[t + 2]); }
  const grupos = new Map();
  for (let t = 0; t < idx.length; t += 3) { const r = raiz(idx[t]); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(idx[t], idx[t + 1], idx[t + 2]); }
  const piezas = [];
  for (const lista of grupos.values()) {
    if (lista.length < idx.length * 0.01) continue;            // migas sueltas
    const caja = new THREE.Box3();
    for (const v of lista) caja.expandByPoint(new THREE.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v)));
    const g = new THREE.BufferGeometry();
    for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]);
    g.setIndex(lista);
    const centro = caja.getCenter(new THREE.Vector3()), tam = caja.getSize(new THREE.Vector3());
    g.translate(0, 0, 0);
    piezas.push({ geo: g, material: malla.material, desplaza: new THREE.Vector3(-centro.x, -caja.min.y, -centro.z), alto: tam.y, ancho: Math.min(tam.x, tam.z), radio: Math.max(tam.x, tam.z) / 2 });
  }
  return piezas.sort((a, b) => a.alto - b.alto);
}
const kitRocas = separarKit(gRocas), kitRuinas = separarKit(gRuinas), kitHielo = separarKit(gCristal), kitCubosHielo = separarKit(gHieloA), kitBloques = separarKit(gBloques);   // (kitHielo: las pilastras de hielo, una a una)
// Kit de piedra tallada: tres bloques (0-2) y tres pilares limpios (3-5), el 5 el más alto.
const TALLAR_MAS = [];   // (copias de estas piezas que también se tallan de cerca)
const kitPilares = separarKit(gPilares), PILAR_ALTO = kitPilares[kitPilares.length - 1];
// Las piezas sueltas de piedra, además simplificadas (unas 3,7 veces menos triángulos; las grietas grandes se conservan).
for (const K of [kitRocas, kitRuinas, kitPilares, kitBloques]) for (const P of K) P.geo = capaNieve(facetar(P.geo), K === kitRocas ? 1 : 0.45);
// Nieve fina, sin volumen: solo en la textura, en las caras que miran hacia arriba, con el borde
// irregular. Normal en el mundo con la escala de cada eje corregida (las piezas se estiran).
let cieloRefHielo = null;   // (el reflejo del hielo del lago: también para el hielo puesto en el editor)
const nieveFina = (() => {
  const m = kitPilares[0].material.clone(), tex = new THREE.TextureLoader().load("texturas/nieve.jpg");
  tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
  m.onBeforeCompile = sh => {
    sh.uniforms.nieveFina = { value: tex }; sh.uniforms.tonoNieve = { value: new THREE.Color(TONO_NIEVE) };
    sh.vertexShader = "varying vec3 vMundoN;\nvarying vec3 vNormalN;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      mat4 mM = MATMUNDO;
      vMundoN = (mM * vec4(transformed, 1.0)).xyz;
      vec3 esc2 = vec3(dot(mM[0].xyz, mM[0].xyz), dot(mM[1].xyz, mM[1].xyz), dot(mM[2].xyz, mM[2].xyz));
      vNormalN = normalize(mat3(mM) * (objectNormal / esc2));`);
    sh.fragmentShader = "uniform sampler2D nieveFina;\nuniform vec3 tonoNieve;\nvarying vec3 vMundoN;\nvarying vec3 vNormalN;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      vec3 nv = texture2D(nieveFina, vMundoN.xz * 0.28).rgb;
      float grano = texture2D(nieveFina, vMundoN.xz * 1.7 + vMundoN.y * 0.3).r;
      float cubre = smoothstep(0.5, 0.78, normalize(vNormalN).y + (grano - 0.5) * 0.5);${AAA ? "\n#if defined(USE_FOG) && defined(STANDARD)\n if (vCapa.y > 0.5) cubre *= 1.0 - libreA(vDetP);\n#endif" : ""}
      diffuseColor.rgb = mix(diffuseColor.rgb, tonoNieve * nv * 0.97, cubre * 0.98);`);
  };
  return m;
})();
// Luz interior del hielo: un brillo azulado muy suave, algo mayor en los bordes (como luz que atraviesa el hielo).
const LUZ_HIELO = "{ float frH = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); gl_FragColor.rgb += mix(vec3(0.045, 0.075, 0.1), vec3(0.085, 0.07, 0.095), frH * frH) * (0.6 + 0.6 * frH * frH); }\n#include <tonemapping_fragment>";   /* (con un leve cambio de matiz en los bordes, como el ópalo) */
const hieloPalido = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
 diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), 0.8);
 diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.95, 0.97), 0.3);   /* (blanco ópalo: lechoso) */
 { vec3 nH = normalize(vNormalN); vec2 qH = abs(nH.y) > 0.6 ? vMundoN.xz : (abs(nH.x) > abs(nH.z) ? vMundoN.zy : vMundoN.xy);
   float motaH = texture2D(nieveFina, qH * 2.3).r * 0.6 + texture2D(nieveFina, qH * 0.9 + 0.37).g * 0.4;
   diffuseColor.rgb = mix(diffuseColor.rgb, tonoNieve, smoothstep(0.6, 0.78, motaH) * (0.45 + 0.55 * smoothstep(-0.3, 0.6, nH.y)) * 0.9); }   /* (espolvoreado: motas de nieve, más en las caras que miran arriba) */`)
  .replace("#include <tonemapping_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.8, 0.88, 0.95), (1.0 - smoothstep(0.12, 0.8, dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11)))) * 0.55);\n" + LUZ_HIELO); };   // (hielo: las sombras, menos oscuras y de un azul hielo pálido; los blancos, igual)
const nieveFinaBase = nieveFina.onBeforeCompile;
let _rocaNevadaTri = null;   /* (la roca nevada de las rocas del juego, proyectada desde los tres ejes: sobre el mapeado de los cristales salía a manchas) */
const cristalOriginal = () => matPiedraNevada(true); const _cristalViejo = () => { if (_rocaNevadaTri) return _rocaNevadaTri; const c = kitRocas[2].material.clone(); c.normalMap = null; c.roughnessMap = null; c.metalnessMap = null; c.aoMap = null; c.color.multiplyScalar(1.32); c.roughness = 0.95;
  c.onBeforeCompile = sh => { nieveFinaBase(sh); sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
        vec3 nT = pow(abs(normalize(vNormalN)), vec3(4.0)); nT /= nT.x + nT.y + nT.z;
        vec4 tri = texture2D(map, vMundoN.zy * 0.14) * nT.x + texture2D(map, vMundoN.xz * 0.14) * nT.y + texture2D(map, vMundoN.xy * 0.14) * nT.z; diffuseColor *= mapTexelToLinear(tri);`); };
  c.customProgramCacheKey = () => "rocaNevadaTri"; return (_rocaNevadaTri = c); };
// Espolvoreado: motas de nieve sobre la piedra, en todas las caras (más en las que miran arriba), sin capa de nieve encima.
function espolvorear(m, fuerza, clave, base = false, caras = false) { const antes = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (antes && base) antes(sh, r); else if (!base) { nieveFinaBase(sh); sh.fragmentShader = sh.fragmentShader.replace("cubre * 0.98);", "0.0);"); }
    sh.uniforms.granoE = { value: texGranoNieve() };
    if (!sh.vertexShader.includes("vLocE")) sh.vertexShader = "varying vec3 vLocE;\nvarying vec3 vLocNE;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLocE = transformed * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vLocNE = objectNormal;");   /* (en la pieza, no en el mundo: si se mueve, el espolvoreado va con ella) */
    sh.fragmentShader = "uniform sampler2D granoE;\nvarying vec3 vLocE;\nvarying vec3 vLocNE;\nfloat hE2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float nE2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hE2(i), hE2(i + vec2(1, 0)), f.x), mix(hE2(i + vec2(0, 1)), hE2(i + vec2(1, 1)), f.x), f.y); }\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", `{ vec3 nE = normalize(vNormalN), nL = abs(normalize(vLocNE)); vec2 qE = nL.y > 0.6 ? vLocE.xz : (nL.x > nL.z ? vLocE.zy : vLocE.xy); float mE = texture2D(granoE, qE * 0.55).r * 0.65 + texture2D(granoE, qE * 0.21 + 0.37).r * 0.35;   /* (con el grano: la textura de nieve es casi uniforme y blanqueaba todo) */
      float zonaE = nE2(qE * 0.22 + 3.1) * 0.65 + nE2(qE * 0.6 + 7.7) * 0.35;   /* (a zonas: en unas mucha, en otras poca, en otras nada) */
      float kE = smoothstep(0.57, 0.67, mE) * smoothstep(0.32, 0.62, zonaE) * (0.6 + 0.8 * smoothstep(0.55, 0.85, zonaE)) * ${caras ? "1.0" : "(0.45 + 0.55 * smoothstep(-0.3, 0.6, nE.y))"} * ${fuerza.toFixed(2)}${AAA ? " * (1.0 - 0.92 * step(0.01, rocaR))" : ""};   /* (caras: igual en las verticales, como en los acantilados) */ diffuseColor.rgb = mix(diffuseColor.rgb, tonoNieve, kE); totalEmissiveRadiance += tonoNieve * kE * 0.1; }
      #include <emissivemap_fragment>`); };
  m.customProgramCacheKey = () => "espolv" + clave; m.needsUpdate = true; return m; }
let _matPiedraNevada = null;   /* (la piedra de las pilastras, proyectada desde los tres ejes (sin depender del mapeado del modelo), espolvoreada y con nieve encima) */
let _matPiedraClara = null;
function matPiedraNevada(clara = false) { if (clara ? _matPiedraClara : _matPiedraNevada) return clara ? _matPiedraClara : _matPiedraNevada; const tP = new THREE.TextureLoader().load("texturas/piedra.jpg"); tP.wrapS = tP.wrapT = THREE.RepeatWrapping; const mt = new THREE.MeshStandardMaterial({ map: tP, color: 0xa9afb9, roughness: 0.95, emissive: 0x24282e }); if (clara) mt.color.setRGB(1.45, 1.5, 1.58);   /* (clara: las pilastras de la cueva, piedra clara con más nieve) */
  mt.onBeforeCompile = sh => { nieveFinaBase(sh); if (!clara) sh.uniforms.tonoNieve = { value: new THREE.Color(0xe7ecf3) }; sh.fragmentShader = sh.fragmentShader.replace("float cubre = smoothstep(0.5, 0.78,", clara ? "float cubre = smoothstep(0.25, 0.6," : "float cubre = smoothstep(0.62, 0.8,").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += tonoNieve * cubre * " + (clara ? "0.34" : "0.17") + ";").replace("#include <map_fragment>", `
        vec3 nT = pow(abs(normalize(vLocNE)), vec3(4.0)); nT /= nT.x + nT.y + nT.z;   /* (proyectada en la pieza: si se mueve, la textura va con ella) */
        vec4 tri = texture2D(map, vLocE.zy * 0.3) * nT.x + texture2D(map, vLocE.xz * 0.3) * nT.y + texture2D(map, vLocE.xy * 0.3) * nT.z; diffuseColor *= mapTexelToLinear(tri);
        { vec3 nH = abs(normalize(vLocNE)); vec2 qH = nH.y > 0.6 ? vLocE.xz : (nH.x > nH.z ? vLocE.zy : vLocE.xy); float motaH = texture2D(granoE, qH * 0.55).r; diffuseColor.rgb = mix(diffuseColor.rgb, tonoNieve, smoothstep(0.62, 0.72, motaH) * ${clara ? "0.95" : "0.6"}); }`); };
  mt.customProgramCacheKey = () => clara ? "platTriClara" : "platTri"; mt.side = THREE.DoubleSide; espolvorear(mt, clara ? 0.75 : 0.95, clara ? "triC" : "tri", true, !clara); if (clara) _matPiedraClara = mt; else _matPiedraNevada = mt; return mt; }   // (la original: luego se le añade la nieve al pie, y repetida no compilaba)
const hieloPalidoNieve = sh => { nieveFinaBase(sh); hieloPalido(sh); };   // (con nieve encima)
// Su textura es gris neutro y más clara: se tiñe al azul oscuro del resto de la roca.
kitPilares[0].material.color.setRGB(0.66, 0.72, 0.86); kitPilares[0].material.roughness = 1; kitPilares[0].material.metalness = 0;
// Sección de una pieza a una altura (fracción de su alto): centro y radio del fuste, con la pieza
// ya colocada (base en y = 0). Las pilastras no tienen el fuste en el centro de su caja.
const _secciones = new Map();
function seccion(pieza, frac) {
  const clave = pieza.geo.id + ":" + frac;
  if (_secciones.has(clave)) return _secciones.get(clave);
  const pos = pieza.geo.attributes.position, y0 = frac * pieza.alto, banda = pieza.alto * 0.06, v = new THREE.Vector3(), c = new THREE.Vector3(), lista = [];
  for (const i of new Set(pieza.geo.index.array)) {
    v.fromBufferAttribute(pos, i).add(pieza.desplaza);
    if (Math.abs(v.y - y0) < banda) { c.add(v); lista.push(v.clone()); }
  }
  let res = { x: 0, z: 0, r: pieza.ancho / 2 };
  if (lista.length) {
    c.divideScalar(lista.length);
    const rs = lista.map(q => Math.hypot(q.x - c.x, q.z - c.z)).sort((a, b) => a - b);
    res = { x: c.x, z: c.z, r: rs[Math.floor(rs.length * 0.6)] };
  }
  _secciones.set(clave, res);
  return res;
}

// Piezas ya colocadas: dos rocas cercanas no deben ser la misma pieza (se notaría la copia).
const puestas = [];
function distinta(kit, pieza, x, z, dist = 9) {
  let i = kit.indexOf(pieza);
  if (i < 0) return pieza;
  // (la pieza 0 de las rocas es un montículo de nieve aplastado: no sirve de recambio)
  for (let n = 0; n < kit.length && puestas.some(q => q.pieza === kit[i] && Math.hypot(q.x - x, q.z - z) < dist); n++) i = Math.max(kit === kitRocas ? 1 : 0, (i + 1) % kit.length);
  return kit[i];
}
// Nieve con textura para montículos, faldas al pie de las rocas y pequeñas formaciones.
const matMonticulo = (() => {
  const tex = new THREE.TextureLoader().load("texturas/nieve.jpg");
  tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping; tex.repeat.set(3, 3);
  return new THREE.MeshStandardMaterial({ map: tex, color: TONO_NIEVE, roughness: 1 });
})();
// La forma de una pieza del kit con pocos triángulos: los vértices se agrupan en una rejilla de
// celdas y cada grupo queda en su punto medio. Para nieve medio enterrada basta y pesa muy poco.
const _simples = new Map();
function simplificada(pieza, celdas = 9) {
  const nombre = pieza.geo.id + ":" + celdas;
  if (_simples.has(nombre)) return _simples.get(nombre);
  const pos = pieza.geo.attributes.position, idx = pieza.geo.index.array, caja = new THREE.Box3(), v = new THREE.Vector3();
  for (const i of idx) caja.expandByPoint(v.fromBufferAttribute(pos, i));
  const tam = caja.getSize(new THREE.Vector3()), celda = Math.max(tam.x, tam.y, tam.z) / celdas, grupo = new Map(), suma = [], nuevo = [];
  const clave = i => { v.fromBufferAttribute(pos, i); return `${Math.floor((v.x - caja.min.x) / celda)},${Math.floor((v.y - caja.min.y) / celda)},${Math.floor((v.z - caja.min.z) / celda)}`; };
  const indice = i => {
    const k = clave(i);
    if (!grupo.has(k)) { grupo.set(k, suma.length); suma.push([0, 0, 0, 0]); }
    const g = grupo.get(k), s = suma[g]; v.fromBufferAttribute(pos, i); s[0] += v.x; s[1] += v.y; s[2] += v.z; s[3]++;
    return g;
  };
  for (let t = 0; t < idx.length; t += 3) {
    const a = indice(idx[t]), b = indice(idx[t + 1]), c = indice(idx[t + 2]);
    if (a !== b && b !== c && a !== c) nuevo.push(a, b, c);
  }
  const geo = new THREE.BufferGeometry(), puntos = suma.map(s => [s[0] / s[3], s[1] / s[3], s[2] / s[3]]), lado = Math.max(tam.x, tam.z);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(puntos.flat(), 3));
  // Textura proyectada desde arriba: la nieve se ve igual por todo el montón, sin rayas ni zigzags.
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(puntos.flatMap(p => [(p[0] - caja.min.x) / lado, (p[2] - caja.min.z) / lado]), 2));
  geo.setIndex(nuevo); geo.computeVertexNormals();
  _simples.set(nombre, geo);
  return geo;
}
// Montón de nieve sin colisión: una forma del kit aplastada y hundida (apenas asoma un palmo).
// Montón de nieve al pie de las rocas: nieve blanda que se pisa y deja surco (se crea más abajo, con los ventisqueros).
const MONTONES = [];
function monton(pieza, x, z, ancho, alto, giro, suelo = alturaTerreno(x, z)) {
  MONTONES.push([x, z, ancho * (0.9 + (giro % 1) * 0.3), ancho * (0.9 + ((giro * 7) % 1) * 0.3), Math.min(0.7, alto * 0.75)]);
}
// ¿Hay suelo firme (no un abismo) en todo el círculo?
const firme = (x, z, r, suelo) => [0, 1.57, 3.14, 4.71].every(a => alturaTerreno(x + Math.cos(a) * r, z + Math.sin(a) * r) > suelo - 0.8);
// Al pie de cada roca, una falda de nieve que la funde con el suelo; a veces, algún montoncito cerca.
const rndF = generador(4242);
function nieveAlPie(x, z, R, suelo) {
  const ancho = R * (2.3 + rndF() * 0.5), alto = Math.min(0.9, 0.25 + R * 0.22), pieza = kitRocas[1 + Math.floor(rndF() * (kitRocas.length - 1))];
  if (firme(x, z, ancho / 2, suelo)) monton(pieza, x + (rndF() - 0.5) * R * 0.3, z + (rndF() - 0.5) * R * 0.3, ancho, alto, rndF() * 6.28, suelo);
  if (rndF() < 0.55) for (let k = 0, n = rndF() < 0.4 ? 2 : 1; k < n; k++) {
    const a = rndF() * Math.PI * 2, d = R * (1.2 + rndF()), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, w = 0.7 + rndF() * 1.6;
    const h = alturaTerreno(px, pz);
    if (firme(px, pz, w / 2, h)) monton(kitRocas[1 + Math.floor(rndF() * (kitRocas.length - 1))], px, pz, w, 0.2 + rndF() * 0.4, rndF() * 6.28, h);
  }
}
// Coloca una pieza de un kit con la altura pedida; devuelve su colisión.
function colocar(pieza, x, z, alto, giro, hundir = 0.3, suelo = alturaTerreno(x, z), falda = true) {
  // Las agujas del kit (las dos más altas) solo en grande: pequeñas parecen de juguete. Por debajo
  // de 7 m se pone en su lugar una roca maciza del kit.
  if (alto < 7 && kitRocas.indexOf(pieza) >= kitRocas.length - 2) pieza = kitRocas[2 + Math.round(alto * 10) % 2];
  const s = alto / pieza.alto, g = new THREE.Group(), m = new THREE.Mesh(pieza.geo, pieza.material);
  m.position.copy(pieza.desplaza); m.castShadow = m.receiveShadow = true;
  g.add(m); g.scale.setScalar(s); g.rotation.y = giro;
  puestas.push({ pieza, x, z });
  // La falda de nieve del modelo, enterrada. En pendiente, desde lo más bajo bajo la roca (sin pasar
  // de 1,5 m, por los bordes de los abismos): si no, en el lado de abajo asoma como un plano horizontal.
  let bajo = suelo;
  if (falda) for (let k = 0; k < 8; k++) bajo = Math.min(bajo, alturaTerreno(x + Math.cos(k * 0.785) * pieza.radio * s * 0.8, z + Math.sin(k * 0.785) * pieza.radio * s * 0.8));
  const y = Math.max(bajo, suelo - 1.5) - hundir * alto - 0.15;
  g.position.set(x, y, z);
  scene.add(g);
  colisiones.push({ x, z, r: pieza.radio * s * 0.8, techo: y + alto * 0.97, obj: g });   // del tamaño que se ve: no se entra en la roca
  if (falda) nieveAlPie(x, z, pieza.radio * s, suelo);
  g.userData.pieza = pieza; g.userData.tapa = true;
  return g;
}

// Colisión que sigue la planta real de la pieza (los bloques son alargados: un solo círculo dejaba
// atravesar su lado largo): círculos a lo largo de su eje mayor, con la anchura del menor.
function colisionCaja(c) {
  // En metros del mundo: los vértices proyectados sobre los ejes del bloque (su giro en planta).
  const g = c.obj; g.updateMatrixWorld(true);
  const m = g.children[0], pz = m.geometry.attributes.position, v = new THREE.Vector3();
  const ex = new THREE.Vector3(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y)), ez = new THREE.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y));
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  // (la geometría del kit puede tener todas las piezas: solo los vértices que usa su índice)
  const ind = m.geometry.index ? m.geometry.index.array : null, n0 = ind ? ind.length : pz.count;
  for (let q = 0; q < n0; q += 3) {
    const i = ind ? ind[q] : q;
    v.fromBufferAttribute(pz, i).applyMatrix4(m.matrixWorld); const a = v.dot(ex), b = v.dot(ez);
    a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b);
  }
  const lx = a1 - a0, lz = b1 - b0, largoEnX = lx >= lz, L = Math.max(lx, lz), W = Math.min(lx, lz), r = W / 2 * 0.9;
  const n = Math.max(1, Math.ceil((L - W) / (W * 0.6)) + 1), ca = (a0 + a1) / 2, cb = (b0 + b1) / 2;
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0 : (k / (n - 1) - 0.5) * (L - W);
    const pa = largoEnX ? ca + t : ca, pb = largoEnX ? cb : cb + t;
    colisiones.push({ ...c, x: ex.x * pa + ez.x * pb, z: ex.z * pa + ez.z * pb, r });
  }
}

// ¿Hay ya una roca (o montículo, columna…) que ocupe buena parte de ese sitio?
const solapa = (x, z, r) => colisiones.some(c => !c.rampa && !c.borde && Math.hypot(c.x - x, c.z - z) < (c.r + r) * 0.7);
// Roca del kit (lámina 81): pequeñas para alturas pequeñas, agujas para las grandes.
function roca(x, z, ancho, alto) {
  const n = kitRocas.length, f = clamp(alto / 16, 0, 1);
  const i = clamp(Math.round(f * (n - 1) + (rnd() - 0.5) * 1.2), 0, n - 1), giro = rnd() * Math.PI * 2;
  const pieza = distinta(kitRocas, kitRocas[i], x, z);
  if (solapa(x, z, pieza.radio * alto / pieza.alto * 0.8)) return;   // no dos rocas en el mismo sitio
  colocar(pieza, x, z, alto, giro);
}

// Ruina tallada (lámina 82): las piezas más altas del kit.
function monolito(x, z, alto, giro) {
  const n = kitRuinas.length, i = n - 1 - Math.floor(rnd() * Math.min(4, n));
  colocar(kitRuinas[i], x, z, alto, giro + Math.PI, 0.2);
}

// Colocación: rocas pequeñas cerca del camino, medianas a los lados, agujas y peñascos en los bordes.
for (let i = 0; i < 150; i++) {
  // Capítulo 1: casi vacío al principio, más denso hacia el final.
  const z = LARGO(8 - Math.sqrt(rnd()) * 190), ladoSigno = rnd() < 0.5 ? -1 : 1;
  const tipo = rnd();
  let dist, ancho, alto;
  if (tipo < 0.35) { dist = 4 + rnd() * 9; ancho = 0.5 + rnd() * 0.5; alto = 0.35 + rnd() * 0.6; }        // ≤ 1 B
  else if (tipo < 0.65) { dist = 8 + rnd() * 10; ancho = 1.4 + rnd() * 1.2; alto = 1.6 + rnd() * 1.8; }   // 1–2 B
  else if (tipo < 0.85) { dist = 19 + rnd() * 10; ancho = 2 + rnd() * 2; alto = 4 + rnd() * 3; }          // 3–4 B
  else { dist = 24 + rnd() * 25; ancho = 3 + rnd() * 3; alto = 9 + rnd() * 9; }                           // > 5 B
  if (z > -24) continue;                                       // salida despejada para la toma inicial
  if (z < PRECIPICIO.desde + 4 && z > LARGO(-133.5)) continue;
  if (z < PUENTE.desde + 3 && z > PUENTE.hasta - 3) { rnd(); rnd(); rnd(); continue; }   // el abismo del puente
  if (z < PRECIPICIO.desde + 4 && z > PRECIPICIO.hasta - 4) { rnd(); rnd(); rnd(); continue; }   // tramo alargado, sin mover el resto
  const x = caminoX(z) + ladoSigno * dist;
  if (Math.abs(z - grietaZ(caminoX(z))) < grietaMedia(0) + ancho + 7) continue;
  if (Math.hypot(x - PLATAFORMA.x, z - PLATAFORMA.z) < PLATAFORMA.r + ancho + 2) continue;
  // Huecos nuevos (segunda plataforma, desfiladero): se gastan los mismos números al azar,
  // para que el resto de rocas no cambie de sitio.
  if (Math.hypot(x - PLATAFORMA2.x, z - PLATAFORMA2.z) < PLATAFORMA2.r + ancho + 2 || (z < DESFILADERO.desde + 3 && z > DESFILADERO.hasta - 3 && dist < 22)) { rnd(); rnd(); rnd(); continue; }
  if (Math.abs(z - RELLANO.z) < ancho + 1.5) continue;
  const k = tipo < 0.35 ? 1.8 : tipo < 0.65 ? 1.45 : 1.25;      // más grandes de lo que eran
  roca(x + ladoSigno * (k - 1) * ancho + (rnd() - 0.5) * 3, z, ancho * k, alto * k);
}
// Rocas al borde de la grieta: se apartan del filo lo que mide su radio, para que no
// queden cortadas en el aire; nunca en el tramo central por donde se salta.
for (const lado of [-1, 1]) for (let i = 0; i < 9; i++) {
  const pieza = kitRocas[Math.floor(rnd() * Math.min(5, kitRocas.length))];
  const alto = 0.5 + rnd() * 1.6, esc = alto / pieza.alto;
  const x = caminoX(GRIETA.z) + (rnd() < 0.5 ? -1 : 1) * (3.5 + rnd() * 22);
  const z = grietaZ(x) + lado * (grietaMedia(x) + pieza.radio * esc + 0.4 + rnd() * 1.5);
  colocar(pieza, x, z, alto, rnd() * Math.PI * 2, 0.25);
}

// Montículos de nieve: las formas del kit de rocas, aplastadas, hundidas y cubiertas con la
// textura de nieve, agrupadas en algunas zonas de la llanura.
const MONTICULOS = [];                                   // nieve acumulada: al cruzarla queda un surco
function monticulo(pieza, x, z, ancho, alto, giro) {
  const g = new THREE.Group(), m = new THREE.Mesh(simplificada(pieza, 14), matMonticulo);
  m.position.copy(pieza.desplaza); m.receiveShadow = m.castShadow = true;
  g.add(m); g.scale.set(ancho / (pieza.radio * 2), alto / pieza.alto, ancho / (pieza.radio * 2)); g.rotation.y = giro;
  const y = alturaTerreno(x, z) - alto * 0.6;
  g.position.set(x, y, z); scene.add(g);
  colisiones.push({ x, z, r: ancho * 0.42, techo: y + alto * 0.9 });
  MONTICULOS.push({ x, z, r: ancho * 0.48 });
}
{
  const zonas = [[10, -30], [-12, -64], [11, -78], [9, -150]].map(([x, z]) => [x, LARGO(z)]);
  for (const [zx, zz] of zonas) for (let i = 0; i < 5; i++) {
    const x = caminoX(zz) + zx + (rnd() - 0.5) * 9, z = zz + (rnd() - 0.5) * 9;
    if (Math.abs(z - grietaZ(x)) < grietaMedia(x) + 4 || Math.hypot(x - PLATAFORMA.x, z - PLATAFORMA.z) < PLATAFORMA.r + 3) continue;
    if (Math.hypot(x - PLATAFORMA2.x, z - PLATAFORMA2.z) < PLATAFORMA2.r + 3) { rnd(); rnd(); rnd(); rnd(); continue; }
    const pieza = kitRocas[Math.floor(rnd() * kitRocas.length)];
    const ancho = 2.5 + rnd() * 3.5, alto = 0.8 + rnd() * 1.4;
    monton(pieza, x, z, ancho, alto, rnd() * Math.PI * 2);           // nieve blanda que se pisa (deja surco)
  }
}

// ─── Antes de la primera plataforma: dos zonas para aprender ───────────────
// Rocas y nieve acumulada que obligan a ir de un lado a otro, y luego pilastras caídas que hay
// que saltar. Tienen su propia semilla, para no mover lo que se coloca después.
// En cada fila de pilastras de salto, el tramo que se salta queda a un lado (hay que buscarlo).
const PASO_SALTO = [4.5, -4.5, 3];
const libreAnillo = (x, z) => Math.hypot(x - caminoX(-38), z + 38) > 8;   // (el anillo tumbado, sin nada que lo solape)
const ZONA_ROCAS = [-26, -35, -44], ZONA_PILASTRAS = [-52, -65, -78], ZONA_MIXTA = [-70, -91].map(TRAS);      // ya en el plano estirado
{
  const rndA = generador(808);
  // Roca con colisión del tamaño que se ve, para no meterse dentro.
  // Con «radio», la roca se ensancha o estrecha a esa medida (sin cambiar su altura).
  const rocaEntera = (pieza, x, z, alto, radio) => {
    pieza = distinta(kitRocas, pieza, x, z);
    const esc = alto / pieza.alto, g = colocar(pieza, x, z, alto, rndA() * Math.PI * 2, 0.15);
    if (radio) g.scale.x = g.scale.z = radio / g.userData.pieza.radio;
    colisiones[colisiones.length - 1].r = (radio || pieza.radio * esc) * 0.85;
    return g;
  };
  // Zona abierta (sin muros que tapen): en cada fila, rocas bajas que se saltan y, a los lados, una
  // pilastra caída o un arco bajo por el que se pasa agachado. A los lados, solo el viento frena.
  const arcoBajo = (x, z, giro) => {
    const libre = 1.45, g = 1.0, c = Math.cos(giro), s = -Math.sin(giro), suelo = alturaTerreno(x, z);
    for (const t of [-1.9, 1.9]) colocar(kitPilares[0], x + c * t, z + s * t, libre + 0.3, giro + rndA(), 0.12, alturaTerreno(x + c * t, z + s * t), false).children[0].material = nieveFina;
    const a = new THREE.Vector3(x - c * 2.4, suelo + libre + g / 2, z - s * 2.4), b = new THREE.Vector3(x + c * 2.4, suelo + libre + g / 2, z + s * 2.4);
    pilarTallado(kitPilares[5], a, b, g, rndA() * 6);
    for (let t = 0.25; t <= 4.55; t += 0.45) { const q = a.clone().lerp(b, t / 4.8); colisiones.push({ x: q.x, z: q.z, r: g * 0.55, techo: q.y + g / 2, bajo: q.y - g / 2 }); }
  };
  ZONA_ROCAS.forEach((z, i) => {
    const lado = i % 2 ? -1 : 1, cx = caminoX(z);
    if (i === 2) return;                                         // (delante del primer salto, nada)
    { const x1 = cx + lado * (1.6 + rndA() * 0.8), z1 = z + (rndA() - 0.5) * 0.8, a1 = rndA(), b1 = rndA(); if (libreAnillo(x1, z1)) rocaEntera(kitRocas[3 + Math.floor(rndA() * 3)], x1, z1, 2.2 + a1 * 0.8, 1.9 + b1 * 0.5); else rndA(); }   // (grandes: nada pequeño)
    { const x1 = cx - lado * (5.5 + rndA()), z1 = z + (rndA() - 0.5) * 1.2, a1 = rndA(), b1 = rndA(); if (libreAnillo(x1, z1)) rocaEntera(kitRocas[3 + Math.floor(rndA() * 3)], x1, z1, 2.6 + a1 * 0.8, 2.2 + b1 * 0.4); else rndA(); }
    if (i === 1) { if (libreAnillo(cx + lado * 6.5, z - 1)) arcoBajo(cx + lado * 6.5, z - 1, 0.55); if (libreAnillo(cx - lado * 8, z + 1)) { rocaEntera(kitRocas[3], cx - lado * 8, z + 1.5, 3, 2.4); rocaEntera(kitRocas[4], cx - lado * 10.5, z + 0.3, 2.2, 1.8); } }   // a un lado, un arco bajo girado; al otro, unas rocas
    else rndA(), rndA();
  });
  // Pilastra de ruinas caída, tumbada en el suelo; se puede saltar o, si es baja, pisar.
  const pilastraCaida = (x, z, largo, grueso, giro) => {
    // La misma piedra tallada tumbada de los pasos bajos, con su eje a lo largo del suelo.
    const suelo = alturaTerreno(x, z), y = suelo + grueso * 0.35, dx = Math.cos(giro) * largo / 2, dz = -Math.sin(giro) * largo / 2;
    pilarTallado(kitPilares[5], new THREE.Vector3(x - dx, y, z - dz), new THREE.Vector3(x + dx, y, z + dz), grueso, rndA() * 6);
    const g = pilarTallado.ultimo, techo = suelo + grueso * 0.85;
    g.updateMatrixWorld(true);
    for (let t = -largo / 2 + 0.3; t <= largo / 2 - 0.3; t += 0.5) colisiones.push({ x: x + Math.cos(giro) * t, z: z - Math.sin(giro) * t, r: grueso * 0.45, techo, obj: g });
  };
  // Pilastras caídas de través: más altas que un paso, más bajas que un salto.
  ZONA_PILASTRAS.forEach((z, i) => {
    const largo = 6.5, cx = caminoX(z), giro = (rndA() - 0.5) * 0.3;
    pilastraCaida(cx + PASO_SALTO[i] + (rndA() - 0.5) * 0.5, z, largo, 1.35, giro);
    rndA(); rndA(); rndA(); rndA();                              // lo que gastaban los montículos de antes
  });
  // Zona mixta: rocas y pilastras de tamaños y posiciones distintas; unas se rodean, otras se saltan.
  const roca = (k, dx, z, alto, radio) => (z = TRAS(z), rocaEntera(kitRocas[Math.min(kitRocas.length - 1, k)], caminoX(z) + dx, z, alto, radio));
  const pil = (dx, z, largo, grueso, giro) => (z = TRAS(z), pilastraCaida(caminoX(z) + dx, z, largo, grueso, giro));
  // (La zona mixta de antes la sustituye el bosque de columnas, más abajo.)
  // A los lados de la zona abierta, pilastras caídas bajas que se saltan.
  // Piedras verticales a los lados de cada fila de salto.
  ZONA_PILASTRAS.forEach((z, i) => { for (const lado of [-1, 1]) { const x = caminoX(z) + lado * (8.5 + rndA() * 3), zz = z + (rndA() - 0.5) * 3, s0 = alturaTerreno(x, zz), alto = 3.5 + rndA() * 3;
    pilarTallado(kitPilares[3 + (i + (lado > 0 ? 1 : 0)) % 3], new THREE.Vector3(x, s0 - 0.6, zz), new THREE.Vector3(x + (rndA() - 0.5) * 0.3, s0 + alto, zz), 1.3 + rndA() * 0.5, rndA() * 6);
    colisiones.push({ x, z: zz, r: 0.75, techo: s0 + alto, obj: pilarTallado.ultimo }); } });
  { const z = ZONA_PILASTRAS[0], c = caminoX(z) + PASO_SALTO[0];   // (la primera fila: grupos de tres rocas muy altas a cada lado, distintos)
    for (const [dx, dz, alto, R] of [[-5.6, 0.4, 9, 2.4], [-7.6, -2.2, 6, 1.8], [-8.4, 1.6, 12, 2.8], [5.4, -0.8, 7, 2.0], [7.8, 1.2, 13, 3.0], [9.2, -2.6, 5, 1.6]]) {
      const x = c + dx, zz = z + dz; rocaEntera(kitRocas[kitRocas.length - 1 - (Math.round(alto) % 2)], x, zz, alto, R); } }
  { const z = ZONA_PILASTRAS[2], c = caminoX(z) + PASO_SALTO[2];   // (la tercera fila: verticales en los extremos, rompen su horizontal)
    for (const [dx, dz, alto] of [[-4.4, 0.6, 4.2], [4.6, -0.5, 5.5], [-6.2, -1.2, 3.2], [6.6, 0.9, 3.6]]) { const x = c + dx, zz = z + dz, s0 = alturaTerreno(x, zz);
      pilarTallado(kitPilares[3 + Math.floor(Math.abs(dx)) % 3], new THREE.Vector3(x, s0 - 0.6, zz), new THREE.Vector3(x + 0.15, s0 + alto, zz), 1.5, dx); colisiones.push({ x, z: zz, r: 0.8, techo: s0 + alto, obj: pilarTallado.ultimo }); } }
  ZONA_ROCAS.forEach((z, i) => { if (i === 2 || !libreAnillo(caminoX(z) + (i % 2 ? 6 : -6), z + 2.5)) return; const lado = i % 2 ? 1 : -1; pilastraCaida(caminoX(z) + lado * (5.5 + rndA() * 1.5), z + 2.5, 3.5 + rndA() * 1.5, 0.9, (rndA() - 0.5) * 0.8); });
}

// ─── Runas (lámina 80) ─────────────────────────────────────────────────────
// Las doce runas de la lámina, como trazos grabados claros sobre la piedra, cada una en su textura.
const FIGURAS_PUERTA = [[50, 6], [70, 28], [50, 50], [70, 72], [50, 94], [30, 72], [50, 50], [30, 28], [50, 6]];   // la runa de la puerta (también en el trazo)
const RUNAS = [
  "M50 8 L64 52 L50 92 L36 52 Z", "M50 8 L70 50 L50 92 L30 50 Z M50 8 L50 92", "M30 92 L50 10 L70 92",
  "M66 8 L34 62 L68 62 M68 62 L48 92 M40 80 L48 92 L58 84", "M30 22 L50 44 L70 22 M30 54 L50 76 L70 54", "M50 8 L68 55 L50 92 L32 55 Z M32 55 L68 55",
  "M50 10 L64 31 L50 52 L36 31 Z M50 52 L66 72 L50 92 L34 72 Z", "M50 6 L50 94 M32 36 L50 54 L68 36 M32 56 L50 74 L68 56 M32 76 L50 94 L68 76",
  "M50 12 L68 38 L34 84 M50 12 L32 38 L66 84", "M30 14 Q50 44 70 14 M28 40 L72 40 L50 84 Z", "M34 16 L66 16 M50 16 L50 48 L28 90 M50 48 L72 90",
  "M42 30 A24 24 0 1 0 58 30", "M76 50 A26 26 0 1 1 24 50 A26 26 0 1 1 76 50"];   // la última: círculo entero (puerta)
const materialRuna = (() => {
  const cache = [];
  return i => {
    i = ((i % RUNAS.length) + RUNAS.length) % RUNAS.length;
    if (cache[i]) return cache[i];
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); g.scale(1.28, 1.28); g.strokeStyle = "rgba(226,236,250,1)"; g.lineWidth = 5; g.lineJoin = g.lineCap = "round";
    g.stroke(new Path2D(RUNAS[i]));
    return cache[i] = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.5, depthWrite: false, color: 0xc8d8ee });
  };
})();
const geoRuna = new THREE.PlaneGeometry(1, 1);
// Una runa pegada a la cara de un objeto: se busca la cara con un rayo (desde fuera, en la dirección dada)
// y solo se pone si es una cara casi vertical y plana donde caben sus cuatro esquinas, sobre el suelo.
// Si no, no se pone: así nunca queda una runa flotando en el aire.
const _rayoRuna = new THREE.Raycaster();
function runaSobre(obj, ox, oy, oz, dx, dz, tam, mat) {
  obj.updateMatrixWorld(true);
  const dir = new THREE.Vector3(dx, 0, dz).normalize();
  _rayoRuna.set(new THREE.Vector3(ox, oy, oz), dir); _rayoRuna.far = 20;
  const h = _rayoRuna.intersectObject(obj, true)[0];
  if (!h || !h.face) return null;
  const n = h.face.normal.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(h.object.matrixWorld)).normalize();
  if (Math.abs(n.y) > 0.35 || n.dot(dir) > -0.5) return null;
  const u = new THREE.Vector3(0, 1, 0).cross(n).normalize(), w = n.clone().cross(u).normalize(), atras = n.clone().negate();
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]]) {
    const q = h.point.clone().addScaledVector(u, a * tam * 0.45).addScaledVector(w, b * tam * 0.45);
    if (q.y < alturaTerreno(q.x, q.z) + 0.08) return null;
    _rayoRuna.set(q.clone().addScaledVector(n, 0.5), atras); _rayoRuna.far = 1;
    const c = _rayoRuna.intersectObject(obj, true)[0];
    if (!c || Math.abs(c.distance - 0.5) > 0.08) return null;
  }
  const m = new THREE.Mesh(geoRuna, mat); m.scale.setScalar(tam);
  m.position.copy(h.point).addScaledVector(n, 0.02); m.lookAt(m.position.clone().add(n)); scene.add(m); obj.traverse(o => { o.userData.conRuna = true; });   /* (la cara de la runa se queda como está) */
  return m;
}

// ─── Piedra tallada de una pieza (kit de pilares) ──────────────────────────
// Una pieza con su eje de a (pie) a b (cabeza) y una sección de «ancho»; gira sobre su eje.
function pilarTallado(P, a, b, ancho, giro = 0) {
  const dir = b.clone().sub(a), largo = dir.length(); dir.normalize();
  const ref = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const lado = new THREE.Vector3().crossVectors(dir, ref).normalize().applyAxisAngle(dir, giro), frente = new THREE.Vector3().crossVectors(lado, dir);
  const s = ancho / P.ancho, g = new THREE.Group(), m = new THREE.Mesh(P.geo, nieveFina);
  m.position.copy(P.desplaza).add(new THREE.Vector3(0, -P.alto / 2, 0)); m.castShadow = m.receiveShadow = true; g.add(m);
  g.matrixAutoUpdate = false;
  g.matrix.makeBasis(lado.multiplyScalar(s), dir.clone().multiplyScalar(largo / P.alto), frente.multiplyScalar(s)).setPosition(a.clone().add(b).multiplyScalar(0.5));
  scene.add(g); g.updateMatrixWorld(true); g.userData.tapa = true;
  pilarTallado.ultimo = g;
  return g;
}

// Pilares del precipicio: piezas de los kits puestas en pie y apiladas, cada una algo girada y
// desplazada, para un contorno irregular. La de arriba se recorta a la altura de la cima con un
// plano, y la cima se tapa con nieve siguiendo el contorno real de la piedra en ese corte.
// También sirve para la plataforma y las columnas del puente.
const pilarDeKit = (() => {
  const nieveCapa = matMonticulo;                                    // la nieve de la cima, con su textura
  const _v = new THREE.Vector3(), SECTORES = 20;
  const enPie = (pieza, material) => {
    const g = new THREE.Group(), m = new THREE.Mesh(pieza.geo, material || pieza.material);
    m.position.copy(pieza.desplaza); m.castShadow = m.receiveShadow = true;
    g.add(m); scene.add(g);
    return g;
  };
  // Radio máximo de la piedra por sectores alrededor de (cx, cz), en una franja de altura.
  const contorno = (g, pieza, y, banda, cx, cz) => {
    g.updateMatrixWorld(true);
    const r = new Array(SECTORES).fill(0), pos = pieza.geo.attributes.position, m = g.children[0], visto = new Set();
    for (const i of pieza.geo.index.array) {
      if (visto.has(i)) continue; visto.add(i);
      _v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      if (Math.abs(_v.y - y) > banda) continue;
      const k = Math.floor((Math.atan2(_v.z - cz, _v.x - cx) + Math.PI) / (Math.PI * 2) * SECTORES) % SECTORES;
      r[k] = Math.max(r[k], Math.hypot(_v.x - cx, _v.z - cz));
    }
    for (let pasada = 0; pasada < 4; pasada++) for (let k = 0; k < SECTORES; k++) if (!r[k]) {
      const a = r[(k + SECTORES - 1) % SECTORES], b = r[(k + 1) % SECTORES];
      r[k] = a && b ? (a + b) / 2 : a || b;
    }
    return r;
  };
  const mediana = r => r.slice().sort((a, b) => a - b)[r.length >> 1];
  // Centro de la sección de la piedra a una altura: las pilastras inclinadas no lo tienen en su eje.
  const centroSeccion = (g, pieza, y, banda) => {
    g.updateMatrixWorld(true);
    const pos = pieza.geo.attributes.position, m = g.children[0], c = new THREE.Vector3(); let n = 0;
    for (const i of new Set(pieza.geo.index.array)) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      if (Math.abs(_v.y - y) <= banda) { c.add(_v); n++; }
    }
    return n ? c.divideScalar(n) : null;
  };
  const piezasDe = tipo => tipo === "rocas" ? [kitRocas.length - 1, kitRocas.length - 3, kitRocas.length - 2].map(i => kitRocas[i])
    : tipo === "losa" ? [1, 0].map(i => kitRuinas[i])            // bloques tallados, macizos
    : [3, 4, 6, 7].filter(i => i < kitRuinas.length).map(i => kitRuinas[i]);   // pilastras sueltas
  // (cx, pz): centro; rp: radio de la cima; tope: altura de la cima; rndP: generador al azar.
  return (cx, pz, rp, tipo, tope, rndP, conPiedras = tipo === "rocas") => {
    const lista = piezasDe(tipo), estirar = tipo === "rocas" ? 1.15 : tipo === "losa" ? 1.05 : 1.3;
    // Pieza de arriba: escalada para que el corte mida lo que pide el pilar.
    const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), tope + 0.02);
    const material = lista[0].material.clone(); material.clippingPlanes = [corte]; material.clipShadows = true;
    const arriba = tipo === "losa" ? lista[0] : lista[Math.floor(rndP() * lista.length)], g = enPie(arriba, material), giro = rndP() * Math.PI * 2;
    const colocarArriba = sxz => {
      g.scale.set(sxz, sxz * estirar, sxz); g.rotation.y = giro;
      g.position.set(cx, tope - arriba.alto * sxz * estirar * 0.78, pz);
    };
    let sxz = rp / arriba.radio, dx = 0, dz = 0;
    const banda = () => arriba.alto * sxz * estirar * 0.06;
    for (let i = 0; i < 3; i++) {
      colocarArriba(sxz); g.position.x += dx; g.position.z += dz;
      const c = centroSeccion(g, arriba, tope, banda());
      if (c) { dx += cx - c.x; dz += pz - c.z; g.position.x += cx - c.x; g.position.z += pz - c.z; }
      sxz *= rp / Math.max(0.2, mediana(contorno(g, arriba, tope, banda(), cx, pz)));
    }
    colocarArriba(sxz); g.position.x += dx; g.position.z += dz;
    // Contorno de la cima: el de la piedra, sin picos ni entrantes (entre 0,85 y 1,2 veces el radio).
    const crudo = contorno(g, arriba, tope, banda(), cx, pz).map(v => clamp(v, rp * 0.35, rp * 1.2));   // sin mínimo grande: la nieve no pasa de la piedra
    const borde = crudo.map((v, k) => (crudo[(k + SECTORES - 1) % SECTORES] + v * 2 + crudo[(k + 1) % SECTORES]) / 4);
    // Las piezas traen una falda de nieve en la base; apiladas, quedaría flotando: se recorta.
    // Los bloques tallados traen además un pedestal más ancho: se recorta más.
    const recorte = tipo === "losa" ? 0.45 : 0.16;
    const sinFalda = (pieza, h, y0, alto, extra = []) => {
      const m = pieza.material.clone();
      m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -(y0 + alto * recorte)), ...extra]; m.clipShadows = true;
      h.children[0].material = m;
      return y0 + alto * recorte;                                 // donde empieza lo visible
    };
    let base = sinFalda(arriba, g, g.position.y, arriba.alto * sxz * estirar, [corte]);
    // Debajo, más piezas apiladas hasta perderse en el fondo, cada una algo más ancha que la de
    // encima: la de arriba nunca es mayor que la de abajo.
    let ancho = sxz;
    const abajo = lista.filter(p => p !== kitRuinas[7] && p !== kitRuinas[0]) ;   // las de base escalonada o losa ancha harían repisas
    while (base > Math.min(tope - 16, -16)) {
      const pieza = abajo[Math.floor(rndP() * abajo.length)];
      ancho *= 1.02 + rndP() * 0.03;
      const s0 = ancho * arriba.radio / pieza.radio, alto = pieza.alto * s0 * estirar, h = enPie(pieza);
      h.scale.set(s0, s0 * estirar, s0); h.rotation.y = rndP() * Math.PI * 2;
      h.position.set(cx + (rndP() - 0.5) * rp * 0.1, base - alto * 0.95, pz + (rndP() - 0.5) * rp * 0.1);
      base = sinFalda(pieza, h, h.position.y, alto);
    }
    // Cima de nieve con el contorno del corte.
    const forma = new THREE.Shape();
    borde.forEach((rk, k) => {
      const a = (k + 0.5) / SECTORES * Math.PI * 2 - Math.PI, x = Math.cos(a) * rk * 0.94, y = -Math.sin(a) * rk * 0.94;
      k ? forma.lineTo(x, y) : forma.moveTo(x, y);
    });
    const capa = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.14, bevelEnabled: false }), nieveCapa);
    capa.rotation.x = -Math.PI / 2; capa.position.set(cx, tope - 0.04, pz); capa.receiveShadow = true;
    scene.add(capa);
    // La zona donde se aterriza sigue el contorno de la nieve de la cima, sector a sector.
    const bordeCapa = borde.map(rk => rk * 0.94);                   // la nieve, nunca más ancha que la piedra
    colisiones.push({ x: cx, z: pz, r: Math.max(...bordeCapa), techo: tope + 0.1, borde: bordeCapa });
    if (conPiedras) for (const [a, alt] of [[0.6, 0.8], [2.4, 0.5], [4.1, 1.0]]) {
      // Piedras sobre el peñón, metidas hacia dentro para que no sobresalgan del borde.
      const pieza = kitRocas[1 + Math.floor(rndP() * 3)], esc = Math.min(alt / pieza.alto, rp * 0.3 / pieza.radio);
      const rx = cx + Math.cos(a) * rp * 0.5, rz = pz + Math.sin(a) * rp * 0.5;
      const p = enPie(pieza); p.scale.setScalar(esc); p.rotation.y = rndP() * 6;
      p.position.set(rx, tope - pieza.alto * esc * 0.15, rz);
      colisiones.push({ x: rx, z: rz, r: pieza.radio * esc * 0.8, techo: tope + pieza.alto * esc * 0.8 });
    }
  };
})();
{
  const rndP = generador(5150);
  // Cada pilar es una sola pieza de piedra tallada, desde el fondo hasta la cima donde se aterriza,
  // con la nieve fina en la textura. Piezas distintas del kit, para que no se repitan.
  // La nieve de la cima: un manto redondeado que sigue la piedra (grueso en el centro, se pierde en el borde).
  const _ry = new THREE.Raycaster(), nieveCima = (g, cx, pz, rp, techo) => {
    g.updateMatrixWorld(true); const NA = 28, NR = 7, v = [], ix = [], uv = [], alto = (x, z) => { _ry.set(new THREE.Vector3(x, techo + 3, z), new THREE.Vector3(0, -1, 0)); const h = _ry.intersectObject(g, true)[0]; return h ? h.point.y : null; };
    const borde = Array.from({ length: NA }, (_, k) => { const a = k / NA * Math.PI * 2; let q = 0; for (let e = 0.2; e <= 1.3; e += 0.04) { const y = alto(cx + Math.cos(a) * rp * e, pz + Math.sin(a) * rp * e); if (y === null || y < techo - 0.55) break; q = e * rp; } return q; });
    for (let j = 0; j <= NR; j++) for (let k = 0; k < NA; k++) { const a = k / NA * Math.PI * 2, u = j / NR, R = (borde[(k + NA - 1) % NA] + borde[k] * 2 + borde[(k + 1) % NA]) / 4 * (0.96 + 0.05 * Math.sin(k * 1.9 + cx)), x = cx + Math.cos(a) * R * u, z = pz + Math.sin(a) * R * u, y = alto(x, z) ?? techo - 0.3;
      v.push(x, Math.max(y, techo - 0.5) + (j === NR ? -0.16 : 0.15 * Math.sqrt(1 - Math.pow(u, 4)) + 0.05 * Math.sin(x * 2.1) * Math.sin(z * 1.8 + cx) * (1 - u)), z); uv.push(x / 9, z / 9); }
    for (let j = 0; j < NR; j++) for (let k = 0; k < NA; k++) { const a = j * NA + k, b = j * NA + (k + 1) % NA, c = a + NA, d = b + NA; if (j) ix.push(a, b, c); ix.push(b, d, c); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge.computeVertexNormals();
    const mn = new THREE.Mesh(ge, matNieveCima); mn.receiveShadow = true; mn.raycast = () => {}; scene.add(mn); };
  const matNieveCima = matMonticulo.clone(); matNieveCima.userData.sinNieve = true;
  PILARES.forEach(([px, pz, rp], i) => {
    const cx = caminoX(pz) + px, tope = alturaBase(caminoX(pz), PRECIPICIO.desde) * 0.3 - 0.05, pieza = kitPilares[[5, 4, 5, 3][i % 4]];
    // La cima de la pieza no es plana: su punto más alto sobresale algo, para que se pise a ras del borde.
    // Arriba, una roca tallada de cara de arriba casi plana (los bloques del kit); debajo, su columna,
    // que baja recta hasta perderse en la niebla del fondo. Se aterriza en llano.
    void pieza;
    const B = kitPilares[i % 3], h = 3.4, base = tope + 0.7 - h, g = new THREE.Group(), m = new THREE.Mesh(B.geo, nieveFina);
    m.position.copy(B.desplaza); m.castShadow = m.receiveShadow = true; g.add(m);
    g.scale.set(rp * 2 / (B.radio * 2), h / B.alto, rp * 2 / (B.radio * 2)); g.position.set(cx, base, pz); g.rotation.y = rndP() * 6; scene.add(g);
    // (la columna, del mismo ancho que la roca de arriba: un prisma entero, algo quebrado, que baja hasta la niebla)
m.userData.sinTalla = true;   /* (enteros: tallados, la roca de arriba quedaba con huecos) */
    // Debajo, el mismo peñasco en hiladas, cada una algo más ancha, hasta perderse en la niebla: se ve de dónde sale.
    for (let k = 0, y = base + 0.9; k < 4; k++) { const hk = 6, f = 1.16 + 0.09 * k, q = new THREE.Group(), n = new THREE.Mesh(B.geo, nieveFina); n.position.copy(B.desplaza); n.castShadow = n.receiveShadow = true; n.userData.sinTalla = true; q.add(n);
      q.scale.set(g.scale.x * f, hk / B.alto, g.scale.z * f); q.position.set(cx + Math.sin(i * 2.3 + k * 1.9) * 0.12, y - hk, pz + Math.cos(i * 1.7 + k * 2.3) * 0.12); q.rotation.y = g.rotation.y + (k % 2 ? 0.07 : -0.09); scene.add(q); y -= hk * 0.8; }
    nieveCima(g, cx, pz, rp, tope + 0.7);
    colisiones.push({ x: cx, z: pz, r: rp * 0.88, techo: tope + 0.7 });
  });
  for (let i = 0; i < 11; i++) rnd();                          // lo que gastaban los pilares de antes
}

// Desnivel de rocas: la pared del rellano queda cubierta por bloques del kit, delante del escalón y a
// ras de su borde, siguiéndolo en todo lo que se ve (sin faldas de nieve, que harían una repisa).
// Su colisión, de su tamaño, llega a la altura del rellano: no se entra en ellas y encima se pisa.
const rocaRellano = (pieza, xr, giro) => {
  // La base del modelo trae su falda de nieve: estirada en horizontal sería una repisa. Se entierra
  // (un 30 % de la roca bajo el suelo) y la roca se arrima al escalón.
  const R = 1.7, hundir = 0.3, alto = (altoRellano(xr) + 0.35) / (1 - hundir), zr = rellanoZ(xr), suelo = alturaTerreno(xr, zr + R + 0.5);
  const g = colocar(pieza, xr, zr + R * 0.3, alto, giro, hundir, suelo, false);
  g.scale.x = g.scale.z = R / g.userData.pieza.radio;
  const c = colisiones[colisiones.length - 1];
  c.r = R * 0.92; c.techo = suelo + altoRellano(xr);
};
for (let x = -18, n = 0; x <= 18; x += 2.2, n++) {
  const xr0 = caminoX(RELLANO.z) + x, pieza = distinta(kitRocas, kitRocas[2 + Math.floor(rnd() * 3)], xr0, RELLANO.z, 4.5);
  const xr = xr0 + (rnd() - 0.5); rnd();
  // Uno de cada tres, un sillar tallado con nieve fina encima: rompe la repetición.
  if (n % 3 === 1) { rocaRellano(kitPilares[(n / 3 | 0) % 3], xr, rnd() * Math.PI * 2); colisiones[colisiones.length - 1].obj.children[0].material = nieveFina; }
  else rocaRellano(pieza, xr, rnd() * Math.PI * 2);
}
{
  const rndL = generador(6061);                                  // más allá, con su propia semilla
  for (const lado of [-1, 1]) for (let x = 20.2; x <= 44; x += 2.2) {
    const xr = caminoX(RELLANO.z) + lado * x + (rndL() - 0.5);
    const pieza = distinta(kitRocas, kitRocas[2 + Math.floor(rndL() * 3)], xr, RELLANO.z, 4.5), giro = rndL() * Math.PI * 2;
    if (Math.round(x / 2.2) % 3 === 0) { rocaRellano(kitPilares[Math.round(x / 2.2) % 2], xr, giro); colisiones[colisiones.length - 1].obj.children[0].material = nieveFina; }
    else rocaRellano(pieza, xr, giro);
  }
}

// Zona inicial: rocas grandes y alguna columna alta a ambos lados, dejando libre el camino.
{
  const rndI = generador(1212);
  for (const lado of [-1, 1]) for (let z = -6 - rndI() * 2; z > -23; z -= 3.2 + rndI() * 2.4) {
    const x = caminoX(z) + lado * (6.5 + rndI() * 6);
    if (rndI() < 0.25) {
      const R = 0.9 + rndI() * 0.6, alto = 8 + rndI() * 7, suelo = alturaTerreno(x, z);
      pilarTallado(kitPilares[3 + Math.floor(rndI() * 3)], new THREE.Vector3(x, suelo - 1, z), new THREE.Vector3(x + (rndI() - 0.5) * 0.4, suelo + alto, z), R * 2, rndI() * 6);
      colisiones.push({ x, z, r: R * 0.95, techo: suelo + alto, obj: pilarTallado.ultimo });
    }                                                            // (sin rocas grandes: no hay muros al principio)
  }
}

// Agujas muy altas en la zona inicial, a los lados: siluetas que se alzan en la niebla.
for (const [x, z, alto, k, giro] of [[-27, -34, 17, 5, 0.4], [19, -20, 19, 4, 2.1], [-23, -27, 17, 5, 4.2]]) {
  colocar(kitRocas[k], x, z, alto, giro, 0.12);
  colisiones[colisiones.length - 1].r = kitRocas[k].ancho / 2 * alto / kitRocas[k].alto;
}

// Algunas rocas de 1 B en mitad del camino, para practicar el salto.
[[1, -137]].forEach(([x, z]) => roca(x, LARGO(z), 0.9, 1.2));   // (las de antes del puente, fuera: nada delante de las pilastras)
// Monolitos tallados que anuncian el final del capítulo.
monolito(-8, LARGO(-150), 7.5, 0.3); monolito(9, LARGO(-158), 9, -0.25); monolito(-8, LARGO(-184), 8, 0.15); monolito(8.5, LARGO(-188), 6.5, -0.2);

// ─── Puente sobre el abismo ────────────────────────────────────────────────
// Antes de la primera plataforma. Todo es el pilar más alto del kit, cada elemento una sola pieza:
// una columna que sube desde el fondo, dos pasarelas (sube a la columna y baja al otro lado), dos
// puntales que salen de dentro del acantilado y acaban dentro de su pasarela, y columnas de adorno.
{
  const rndB = generador(4711), P = PILAR_ALTO;
  const barra = (a, b, ancho, giro = 0) => pilarTallado(P, a, b, ancho, giro);
  // Pasarela tumbada: su cara de arriba va de A a B; se alarga «antes» por detrás de A y «despues» tras B.
  const pasarela = (A, B, ancho, antes = 0, despues = 0) => {
    const dir = B.clone().sub(A).normalize(), lado = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    const arriba = new THREE.Vector3().crossVectors(lado, dir), baja = arriba.multiplyScalar(-ancho * 0.48);
    const g = barra(A.clone().addScaledVector(dir, -antes).add(baja), B.clone().addScaledVector(dir, despues).add(baja), ancho, Math.PI / 2); pasosNevados.push({ A, B, ancho, piezas: [g], otras: [gM], ext: 0.35 + Math.min(0.6, antes + despues), puntas: [antes > 1, despues > 1] });
    colisiones.push({ x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, r: A.distanceTo(B) / 2 + ancho, techo: Math.max(A.y, B.y), rampa: { a: A, b: B, ancho: ancho * 0.45 } });
  };
  const FONDO = alturaTerreno(caminoX(TRAS(-104.6)), TRAS(-104.6)) - 1;
  const zA = puenteDesde(caminoX(PUENTE.desde)) + 1.2, zD = puenteHasta(caminoX(PUENTE.hasta)) - 1.2;
  const A = new THREE.Vector3(caminoX(zA), alturaTerreno(caminoX(zA), zA) + 0.05, zA);
  const M = { x: caminoX(TRAS(-104.6)) + 0.5, z: TRAS(-104.6), r: 2.3 }; M.y = A.y + 1.2;
  const D = new THREE.Vector3(caminoX(zD) + 1.6, 0, zD); D.y = alturaTerreno(D.x, D.z) + 0.05;
  // Columna: de una pieza, robusta, desde dentro de la niebla del abismo hasta la cima plana por la que
  // se pasa (el abismo es hondo: desde el fondo quedaría estirada).
  pilarTallado(kitPilares[4], new THREE.Vector3(M.x, M.y - 15, M.z), new THREE.Vector3(M.x, M.y, M.z), M.r * 2, 0.4);
  const gM = pilarTallado.ultimo; gM.matrix.elements[13] -= 0.75; gM.updateMatrixWorld(true);   /* (sus picos, por debajo del paso) */
  colisiones.push({ x: M.x, z: M.z, r: M.r * 0.95, techo: M.y - 0.8, obj: gM });
  const B = new THREE.Vector3(M.x - 0.3, M.y, M.z + M.r - 0.4), C = new THREE.Vector3(M.x + 0.5, M.y, M.z - M.r + 0.4);
  pasarela(A, B, 2.4, 1.6);                                      // el pie, enterrado en el borde
  pasarela(B, C, 2.6, 0.05, 0.05);   /* (por encima de la columna, seguido: antes se cruzaba por el aire entre picos) */
  pasarela(C, D, 2.4, 0, 1.6);
  // Puntales: del acantilado (por dentro de su pared) a la mitad de la pasarela, cruzados en planta.
  const puntal = (pie, A, B, t) => {
    const q = A.clone().lerp(B, t), dir = B.clone().sub(A).normalize(), lado = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    barra(pie, q.addScaledVector(new THREE.Vector3().crossVectors(lado, dir), -1.2), 1.9, rndB() * 6);
  };
  puntal(new THREE.Vector3(A.x + 1.4, A.y - 7, puenteDesde(A.x + 1.4) + 1.4), A, B, 0.55);
  puntal(new THREE.Vector3(D.x - 1.5, D.y - 7, puenteHasta(D.x - 1.5) - 1.4), D, C, 0.5);
  // Columnas de adorno desde la niebla del fondo, de alturas y gruesos distintos, algo ladeadas.
  for (const [dx, z, cima] of [[-6.5, -101.2, -1.5], [8, -103.5, 3.2], [-10.5, -107.8, 1.2], [13, -100.6, -3.5], [-16.5, -104.5, 4.5], [17, -108.4, -0.5],
    [6.5, -109.2, -4.5], [-5.5, -107.6, -6], [21, -104, 6], [-22, -100.8, 1.5]].map(([dx, z, c]) => [dx, TRAS(z), c])) {
    const x = caminoX(z) + dx, alto = 16 + (cima + 6) * 0.5, pie = cima - alto, ancho = Math.min(4.8, alto / (P.alto / P.ancho) * (0.6 + rndB() * 0.25));
    const ladeo = new THREE.Vector3((rndB() - 0.5) * 0.12, 1, (rndB() - 0.5) * 0.12).normalize().multiplyScalar(alto);
    barra(new THREE.Vector3(x, pie, z), new THREE.Vector3(x, pie, z).add(ladeo), ancho, rndB() * 6);   // nacen en la niebla del abismo
  }
}

// ─── Zona de agacharse ─────────────────────────────────────────────────────
// En el hueco tras las pilastras de salto: tres pasos bajos distintos, grandes, separados (con aire
// entre ellos para volver a ver a Blizzard) y no paralelos. De pie no se pasa; agachado, sí.
// Bajo cada pilastra hay un techo bajo que empuja hacia fuera si no se va agachado.
const ZONA_AGACHARSE = [-88, -95];   // (bien separada de las pilastras de salto, que ahora son tres)                 // unos metros más allá de la segunda pilastra de salto
{
  const rndG = generador(3131);
  // Pilastra tumbada con su eje de a a b; a lo largo, techo bajo (su cara de abajo) y techo (la de arriba).
  const viga = (pieza, a, b, grueso) => {
    pilarTallado(pieza, a, b, grueso, rndG() * 6);
    const largo = a.distanceTo(b);
    for (let t = 0.25; t <= largo - 0.25; t += 0.45) {
      const q = a.clone().lerp(b, t / largo);
      colisiones.push({ x: q.x, z: q.z, r: grueso * 0.55, techo: q.y + grueso / 2, bajo: q.y - grueso / 2 });
    }
  };
  const bloque = (pieza, x, z, alto, giro) => {
    colocar(pieza, x, z, alto, giro, 0.12, alturaTerreno(x, z), false).children[0].material = nieveFina;
    colisionCaja(colisiones.pop());
  };
  const enLinea = (cx, z, giro, t, y) => new THREE.Vector3(cx + Math.cos(giro) * t, y, z - Math.sin(giro) * t);
  // Cada paso: una pilastra girada en planta y ladeada en alzado (un extremo bajo sobre una roca, el
  // otro alto sobre un bloque). En el centro queda una altura libre de agacharse; a los lados, no.
  ZONA_AGACHARSE.forEach((z, i) => {
    const cx = caminoX(z), suelo = alturaTerreno(cx, z);
    const [giro, sube, g, pieza] = [[0.42, 0.14, 1.3, kitPilares[5]], [-0.36, -0.15, 1.45, kitPilares[4]]][i];
    const libre = t => 1.45 + sube * t, eje = t => enLinea(cx, z, giro, t, suelo + libre(t) + g / 2);   // (algo más altos: agacharse era difícil)
    for (const t of [-4.6, 4.6]) {
      const p = enLinea(cx, z, giro, t, 0), alto = libre(t) + 0.25;
      rndG(); bloque(kitPilares[t * sube > 0 ? 2 : 0], p.x, p.z, alto, giro + rndG());   // bloque tallado, sin falda
    }
    viga(pieza, eje(-5.4), eje(5.4), g);
    // Cierran los lados, para que haya que pasar por debajo.
    // (sin muros a los lados: los rodea el viento, que te devuelve)
  });
}

// ─── Bosque de columnas ────────────────────────────────────────────────────
// Tras los pasos bajos: columnas de roca muy altas, juntas, que hay que sortear por un camino que
// serpentea entre ellas; alguna tumbada de través, que se salta. Bordes cerrados por más columnas.
const RUTA_BOSQUE = [], SALTOS_BOSQUE = [];
// Tras los pasos bajos, solo un par de columnas altas de roca, a un lado.
for (const [dx, z, R, alto] of [[7.5, ZONA_MIXTA[0] - 4, 1.4, 15], [9.8, ZONA_MIXTA[0] - 9, 1.1, 11]]) {
  const x = caminoX(z) + dx, suelo = alturaTerreno(x, z);
  pilarTallado(kitPilares[5], new THREE.Vector3(x, suelo - 1, z), new THREE.Vector3(x + 0.3, suelo + alto, z - 0.2), R * 2, z);
  colisiones.push({ x, z, r: R * 0.95, techo: suelo + alto, obj: pilarTallado.ultimo });
}

// Antes del puente: alguna roca grande más y una columna alta a la izquierda, para que no quede vacío.
{
  const rndV = generador(8181);
  const z0 = ZONA_MIXTA[0] - 6, x0 = caminoX(z0) - 9, s0 = alturaTerreno(x0, z0);
  pilarTallado(kitPilares[4], new THREE.Vector3(x0, s0 - 1, z0), new THREE.Vector3(x0 - 0.3, s0 + 17, z0 + 0.2), 2.6, 1.3);
  colisiones.push({ x: x0, z: z0, r: 1.25, techo: s0 + 17, obj: pilarTallado.ultimo });
  // (sin la fila de rocas grandes a los lados: antes del puente no hay muros)
}

// Paredes de roca a los lados de las pilastras de salto y de los pasos bajos: no se pueden rodear,
// hay que saltar o agacharse. Rocas macizas grandes, juntas, desde el extremo del obstáculo hasta
// donde el viento ya devuelve al camino.
{
  const rndC = generador(2727);
  // Sillares tallados (sin falda de nieve: juntos, las faldas harían un manto de nieve apelotonado).
  const sillar = (x, z, alto, giro) => {
    const pieza = kitPilares[Math.floor(rndC() * 3)];
    colocar(pieza, x, z, alto, giro, 0.12, alturaTerreno(x, z), false).children[0].material = nieveFina;
    colisionCaja(colisiones.pop());
  };
  // Pilastras de salto: rocas en toda la fila menos en el tramo de la pilastra, a un lado.
  ZONA_PILASTRAS.forEach((z, i) => {
    const cx = caminoX(z);
    for (let t = -25; t < 25; t += 2.0 + rndC() * 0.3) {             // juntos: se ve cerrado lo que está cerrado
      if (Math.abs(t - PASO_SALTO[i]) < 3.4) continue;              // las rocas tocan los extremos de la pilastra: sin hueco
      // Algo apartadas hacia fuera del pasillo entre las dos filas, para que se pueda ir de un paso al otro.
      sillar(cx + t, z + (i ? -1 : 1) * 1.1 + (rndC() - 0.5) * 0.5, 3.4 + rndC() * 0.6, rndC() * Math.PI * 2);   // más altas que un salto
    }
    // Un sillar pegado a cada extremo de la pilastra: no queda hueco por donde parezca que se pasa.
    for (const d of [-3.9, 3.9]) sillar(cx + PASO_SALTO[i] + d, z + (i ? -1 : 1) * 0.5, 3.4, i * 2 + d);
  });
  for (const [z, desde] of ZONA_AGACHARSE.map(z => [z, 6.2])) {
    const cx = caminoX(z);
    for (const lado of [-1, 1]) for (let t = desde; t < 25; t += 1.7 + rndC() * 0.4) {
      const x = cx + lado * t, zz = z + (rndC() - 0.5) * 0.8, alto = 3.4 + rndC() * 1.2;
      sillar(x, zz, alto, rndC() * Math.PI * 2);
    }
  }
  // Algunas rocas altas en esas filas, algo por detrás, que rompen la línea continua.
  const rndT = generador(8383);
  for (const [z, ts] of [[ZONA_PILASTRAS[0], [-14, 17]], [ZONA_PILASTRAS[1], [-17, 13]], [ZONA_AGACHARSE[0], [-12, 16]], [ZONA_AGACHARSE[1], [-17, 10.5]]]) {
    const cx = caminoX(z), atras = z === ZONA_PILASTRAS[0] ? 1 : -1;   // lejos del paso: no lo tapan
    for (const t of ts) sillar(cx + t + (rndT() - 0.5) * 1.5, z + atras * (1.6 + rndT()), 5.5 + rndT() * 2.5, rndT() * 6);
  }
}

// ─── Antes de las dunas: columnas enormes en ruinas ───────────────────────
// A los lados del paso, columnas muy gruesas rotas a distintas alturas, alguna ladeada, con tambores
// caídos a su pie; el paso, libre.
{
  const rnd = generador(9797);
  for (let z = QUIEBRA2.hasta - 4, k = 0; z > DUNAS.desde - 6; z -= 3.5 + rnd() * 3, k++) {
    const lado = k % 2 ? 1 : -1, x = caminoX(z) + lado * (5.5 + rnd() * 5), g = 2.2 + rnd() * 1.1, alto = 5 + rnd() * 10;
    const pie = new THREE.Vector3(x, alturaTerreno(x, z) - 1, z), cima = new THREE.Vector3(x + (rnd() - 0.5) * (alto > 10 ? 1.4 : 0.4), pie.y + 1 + alto, z + (rnd() - 0.5) * 0.8);
    pilarTallado(kitPilares[3 + (k % 3)], pie, cima, g, rnd() * 6);
    colisiones.push({ x, z, r: g * 0.55, techo: cima.y, obj: pilarTallado.ultimo });
    if (rnd() < 0.6) {                                            // un tambor caído a su pie, tumbado
      const giro = rnd() * Math.PI, l = 2 + rnd() * 2, fx = x + lado * (1.5 + rnd()), fz = z + (rnd() - 0.5) * 3, y = alturaTerreno(fx, fz) - g * 0.25;
      const d = new THREE.Vector3(Math.cos(giro) * l / 2, 0.1, Math.sin(giro) * l / 2);
      pilarTallado(kitPilares[3 + ((k + 1) % 3)], new THREE.Vector3(fx, y, fz).sub(d), new THREE.Vector3(fx, y, fz).add(d), g * 0.85, rnd() * 6);
      colisiones.push({ x: fx, z: fz, r: g * 0.45, techo: y + g * 0.45, obj: pilarTallado.ultimo });
    }
  }
}

// ─── Dunas: ruinas y rocas semienterradas ──────────────────────────────────
// Asoman de la nieve aquí y allá, a los lados del paso; en un punto, un grupo de pilastras enormes
// tumbadas en diagonal, como un templo hundido que la nieve se ha tragado.
// Lo más bajo del suelo en un círculo de radio R (en la ladera de una duna, bajo un lado no hay suelo).
function masBajoEn(x, z, R) { let b = alturaTerreno(x, z); for (let a = 0; a < 24; a++) for (const f of [0.35, 0.7, 1]) b = Math.min(b, alturaTerreno(x + Math.cos(a * 0.2618) * R * f, z + Math.sin(a * 0.2618) * R * f)); return b; }
// Una pieza del kit medio enterrada en una duna. Su falda de nieve (del modelo) es plana: se coloca con
// la falda justo bajo la nieve en todo su contorno (medido en la malla real) y se hunde algo más según
// «hundir»; si así no asoma, no se pone.
// Una pieza del kit medio enterrada en una duna. Su falda de nieve (del modelo) es plana: solo se pone
// donde el suelo bajo toda la falda es casi llano (si no, asoma como un disco); se prueba en unos
// cuantos sitios cerca y, si ninguno vale, no se pone.
const rndP = generador(3131);
function enterrar(pieza, x, z, a, giro, hundir) {
  if (a < 7 && kitRocas.indexOf(pieza) >= kitRocas.length - 2) pieza = kitRocas[2 + Math.round(a * 10) % 2];   // (como en colocar)
  const R = pieza.radio * a / pieza.alto;
  for (let t = 0; t < 8; t++) {
    const px = x + (t ? (rndP() - 0.5) * 8 : 0), pz = z + (t ? (rndP() - 0.5) * 8 : 0);
    if (Math.abs(px - caminoX(pz)) < 2.4) continue;
    let lo = Infinity, hi = -Infinity;
    for (let k = 0; k < 16; k++) for (const f of [0, 0.5, 1.05]) { const h = alturaTerreno(px + Math.cos(k * 0.3927) * R * f, pz + Math.sin(k * 0.3927) * R * f); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    if (hi - lo < 0.2 + 0.03 * a) return colocar(pieza, px, pz, a, giro, hundir, lo, false);
  }
  return null;
}
// Piezas de los modelos nuevos: muros y ladrillos rotos en la llanura y en las dunas, medio enterrados,
// y dos anillos arcanos clavados en diagonal. Su tamaño, el del lado mayor; colisión a lo largo.
function pieza(gltf, x, z, tam, giro, hunde, inclina = 0) {
  const g = new THREE.Group(), d = gltf.scene.clone(), caja = new THREE.Box3().setFromObject(d), t = caja.getSize(new THREE.Vector3()), k = tam / Math.max(t.x, t.z, t.y);
  d.scale.setScalar(k); d.position.set(-(caja.min.x + caja.max.x) / 2 * k, -caja.min.y * k, -(caja.min.z + caja.max.z) / 2 * k);
  d.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.add(d);
  const suelo = masBajoEn(x, z, tam * 0.3); g.position.set(x, suelo - t.y * k * hunde, z); g.rotation.set(inclina, giro, 0, "YXZ"); scene.add(g);
  const largo = t.x * k, alto = t.y * k * (1 - hunde), ux = Math.cos(giro), uz = -Math.sin(giro);
  if (gltf !== gAnilloP) for (const f of [-0.38, -0.13, 0.13, 0.38]) colisiones.push({ x: x + ux * largo * f, z: z + uz * largo * f, r: Math.max(0.6, t.z * k * 0.55), techo: suelo + alto });
  g.userData.tapa = true;
  return g;
}
let _matCaminoPaso = null;   /* (el camino de nieve del paso, del mismo tono azulado que el suelo de alrededor: sin mancha clara) */
const matCaminoPaso = () => { if (_matCaminoPaso) return _matCaminoPaso; const b = matNieveHielo(), m = b.clone(); m.visible = false;   /* (oculto: el suelo del paso es uniforme como en los extremos) */ m.onBeforeCompile = b.onBeforeCompile; m.customProgramCacheKey = b.customProgramCacheKey; m.color.setHex(0xd2dbe8); m.emissive.setHex(0x1e232c); return (_matCaminoPaso = m); };
let _texGrano = null;
const texGranoNieve = () => _texGrano || (_texGrano = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), im = x.createImageData(256, 256), d = im.data;   /* (relieve fino de la nieve: granos y ondulaciones suaves, sin manchas; se repite sin costura) */
  const r = generador(777), lo = new Float32Array(32 * 32); for (let i = 0; i < lo.length; i++) lo[i] = r();
  const suaveN = (u, v) => { const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, s = t => t * t * (3 - 2 * t), g = (a, b) => lo[((b & 31) * 32) + (a & 31)]; return lerp(lerp(g(i, j), g(i + 1, j), s(fu)), lerp(g(i, j + 1), g(i + 1, j + 1), s(fu)), s(fv)); };
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const v = 128 + (suaveN(i / 16, j / 16) - 0.5) * 70 + (suaveN(i / 5.3 + 7, j / 5.3 + 3) - 0.5) * 34 + (r() - 0.5) * 46, k = (j * 256 + i) * 4; d[k] = d[k + 1] = d[k + 2] = Math.max(0, Math.min(255, v)); d[k + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })());
const nievePendiente = []; let caminoPasoX = null, despejarPaso = () => {}, _matsCinta = null, _ondaKit = null, _matOpalo = null; const bloquesPaso = [], nubesSima = [], nubesCueva = [];   /* (los materiales del camino de nieve del lago: también para el del paso de la cueva) */   /* (nieve acumulada que se pone antes de que exista el código de la nieve: se hace luego) */
const ARCANOS = [];   // (los aros arcanos: las bolas rodantes no pasan por ellos)
for (const [modelo, dx, z, tam, giro, hunde, inclina] of [
  [gMuro, -16, -12, 7, 0.4, 0.3, 0], [gMuro, 12, -31, 6, -0.7, 0.35, 0.05], [gLadrillos, -15, -48, 5, 1.1, 0.25, 0],
  [gMuro, 16, -600, 8, 0.9, 0.35, 0.04], [gMuro, -17, -690, 9, 2.2, 0.4, 0],   // (sin las losas de ladrillo de las dunas: flotaban en la ladera)
  [gAnilloP, -0.3, -38, 8, 0.2, 0.3, 0.3],   // (sobre el paso, poco inclinado: se pasa por dentro)
  [gAnilloP, 9, -662, 11, -0.5, 0.38, -0.6], [gAnilloP, -10, -722, 10, 0.9, 0.32, 0.28]])   // (otro en las dunas, más erguido)
  { const g = pieza(modelo, caminoX(z) + dx, z, tam, giro, hunde, inclina);
    if (modelo === gAnilloP) { ARCANOS.push({ x: caminoX(z) + dx, z, r: tam * 0.5 }); g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.setRGB(0.72, 0.75, 0.82); } }); }   // (el anillo: su textura tira a amarillo)
    else g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.84); } }); }   // (algo más oscuras: la nieve de encima tiraba a azul)

// ─── Tras las ruedas: plataforma antigua, acantilado de columnas con su escalera, campo de columnas ───
// Coloca un modelo ajustado a una caja (ancho x, alto y, fondo z), con su base en y.
const piedrasRuta = [], murosHielo = [], pilastrasOnda = [], movHex = [], losasHielo = [], grietasHielo = [], brumaLago = [], trozosHielo = [];
const coposBajos = (() => { const n = 900, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([(Math.random() - 0.5) * 34, Math.random() * 1.7, (Math.random() - 0.5) * 34], i * 3);
  g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.85, depthWrite: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return m; })();   // (copos pequeños y bajos, volando con el viento)
const nieblaLago = { capas: [], aparta: 0, u: { t: { value: 0 }, ap: { value: 0 }, apT: { value: 0 }, base: { value: 0 }, desde: { value: 0 }, hasta: { value: 0 }, color: { value: new THREE.Color() }, centro: { value: new THREE.Vector3() }, jug: { value: new THREE.Vector3() }, solDir: { value: new THREE.Vector3(0, 1, 0) }, solF: { value: 0 } } };
const _mH = new THREE.Matrix4(), _qH = new THREE.Quaternion(), _vH = new THREE.Vector3(), _eH = new THREE.Vector3(1, 1, 1);
const ancho = (gl, alto) => { const t = new THREE.Box3().setFromObject(gl.scene).getSize(new THREE.Vector3()); return Math.max(t.x, t.z) * alto / t.y; };
const propio = (gl, x, y, z, alto, giro = 0) => { const t = new THREE.Box3().setFromObject(gl.scene).getSize(new THREE.Vector3()), k = alto / t.y; return encajar(gl, x, y, z, t.x * k, alto, t.z * k, giro); };   // (a su proporción: sin estirar)
const hoyosHielo = [];
function abrirHoyo(T) {   // (un agujero de agua oscura, de perímetro roto e irregular, sobre la losa)
  let H = hoyosHielo.find(h => !h.visible);
  if (!H) { const n = 16, g = new THREE.BufferGeometry(), v = [0, 0, 0], ix = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r0 = 1.15 + Math.random() * 0.75 * (i % 2 ? 1 : 0.55); v.push(Math.cos(a) * r0, 0, Math.sin(a) * r0); ix.push(0, 1 + ((i + 1) % n), 1 + i); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
    H = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x5f7d93, roughness: 0.1, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2 })); H.raycast = () => {}; scene.add(H); hoyosHielo.push(H); }
  H.visible = true; H.position.set(T.x + (Math.random() - 0.5) * 0.3, T.top + 0.01, T.z + (Math.random() - 0.5) * 0.3); H.rotation.y = Math.random() * 6; H.scale.setScalar(0.9 + Math.random() * 0.25); T.hoyo = H;
}
// Saltos del camino de nieve del lago: tramos de 2 m sin nieve, de hielo frágil (se hunde al pisarlo): se cruzan saltando.
const SALTOS_HIELO = [];   /* (sin saltos: el camino de nieve, continuo hasta la zona segura) */
const enSaltoHielo = (z, m) => SALTOS_HIELO.some(g => Math.abs(z - g) < m);
function centroLago(z) { return caminoX(z) + 4 * Math.sin((HIELO.desde - z) * 0.07) * suave(HIELO.hasta + 3, HIELO.hasta + 18, z); }   // (el camino del lago serpentea y vuelve al centro antes de los icebergs del final)
function hieloMatriz(T) { const sx = T.temblor ? (Math.random() - 0.5) * 0.08 : 0; T.im.setMatrixAt(T.i, _mH.compose(_vH.set(T.x + sx, T.top + (T.dy || 0), T.z), _qH.set(0, 0, 0, 1), _eH)); T.im.instanceMatrix.needsUpdate = true; }
function encajar(gltf, x, y, z, ax, ay, az, giro = 0) {
  const g = new THREE.Group(), d = gltf.scene.clone(), caja = new THREE.Box3().setFromObject(d), t = caja.getSize(new THREE.Vector3());
  d.scale.set(ax / t.x, ay / t.y, az / t.z); d.position.set(-(caja.min.x + caja.max.x) / 2 * d.scale.x, -caja.min.y * d.scale.y, -(caja.min.z + caja.max.z) / 2 * d.scale.z);
  d.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.add(d); g.position.set(x, y, z); g.rotation.y = giro; scene.add(g); g.updateMatrixWorld(true);
  return g;
}
{
  // Alrededor de la plataforma de la onda, un corro de pilastras en pie: caen con la primera onda.
  { const P6 = PLATAFORMA6;
    // Un cilindro de pilastras rectas y muy altas, juntas, que cierran todo el perímetro (solo el hueco de llegada).
    const texP = new THREE.TextureLoader().load("texturas/piedra.jpg"); texP.wrapS = texP.wrapT = THREE.RepeatWrapping; texP.repeat.set(1, 8);
    const matP = new THREE.MeshStandardMaterial({ map: texP, color: 0x828b9a, roughness: 0.95 }); matP.userData.nevada = true;
    const geoPr = (() => {   // (cada pieza del kit comparte los vértices de todo el modelo: su caja, solo con los suyos)
      const caja = P => { const b = new THREE.Box3(), v = new THREE.Vector3(), pa = P.geo.attributes.position, ix = P.geo.index.array; for (let i = 0; i < ix.length; i++) b.expandByPoint(v.fromBufferAttribute(pa, ix[i])); return b; };
      const [, B, bb] = [0, 1, 2, 3, 4, 5].map(i => { const P = kitPilares[i], b = caja(P), t = b.getSize(new THREE.Vector3()); return [Math.abs(t.x - t.z) / Math.max(t.x, t.z) + (t.y < Math.max(t.x, t.z) ? 0.5 : 0), P, b]; }).sort((a, b) => a[0] - b[0])[0];   // (la pieza más recta y de sección más cuadrada)
      const g = new THREE.BufferGeometry(), t = bb.getSize(new THREE.Vector3()); for (const n in B.geo.attributes) g.setAttribute(n, B.geo.attributes[n].clone()); g.setIndex(Array.from(B.geo.index.array));
      g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.scale(1 / t.x, 6 / t.y, 1 / t.z); g.computeVertexNormals(); return g; })();
    const normaliza = i => { const B = kitPilares[i], bb = new THREE.Box3(), v = new THREE.Vector3(), pa = B.geo.attributes.position, ix = B.geo.index.array;
      for (let n = 0; n < ix.length; n++) bb.expandByPoint(v.fromBufferAttribute(pa, ix[n]));
      const g = new THREE.BufferGeometry(), t = bb.getSize(new THREE.Vector3()); for (const n in B.geo.attributes) g.setAttribute(n, B.geo.attributes[n].clone()); g.setIndex(Array.from(ix));
      g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.scale(1 / t.x, 6 / t.y, 1 / t.z); g.computeVertexNormals(); return g; };
    const geoPr3 = normaliza(3), geoPr4 = normaliza(5);
    const geoPr2 = (() => { const B = kitPilares[4], bb = new THREE.Box3(), v = new THREE.Vector3(), pa = B.geo.attributes.position, ix = B.geo.index.array;   // (otra pieza: el pilar tallado)
      for (let n = 0; n < ix.length; n++) bb.expandByPoint(v.fromBufferAttribute(pa, ix[n]));
      const g = new THREE.BufferGeometry(), t = bb.getSize(new THREE.Vector3()); for (const n in B.geo.attributes) g.setAttribute(n, B.geo.attributes[n].clone()); g.setIndex(Array.from(ix));
      g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.scale(1 / t.x, 6 / t.y, 1 / t.z); g.computeVertexNormals(); return g; })();
    const matOnda = kitPilares[3].material.clone(); matOnda.color.multiply(new THREE.Color(1.78, 1.8, 1.86));   // (las pilastras que se abaten, algo más claras)   /* (piedra casi neutra: con 2,15 en el azul se veían azuladas, sobre todo las del acceso, al sol) */
    _ondaKit = { geos: [geoPr, geoPr2, geoPr3, geoPr4], mat: matOnda };
    const rc = generador(3131), d = P6.r + 2;
    for (let a0 = 0.5; a0 < Math.PI * 2 - 0.5;) {   // (hueco de llegada; cada una de su tamaño, no repetidas)
      const w = 0.8 + rc() * 0.7, h = 4 + rc() * 4.5, da = (w + 0.06) / d, a = a0 + da / 2; a0 += da;
      const x = P6.x + Math.sin(a) * d, z = P6.z + Math.cos(a) * d;
      const piv = new THREE.Group(), m = new THREE.Mesh([geoPr, geoPr2, geoPr3, geoPr4][Math.floor(rc() * 4)], matOnda);   // (dos piezas del kit, alternadas sin orden)
      m.scale.set(w, h / 6, w * (0.75 + rc() * 0.4)); m.rotation.y = (rc() - 0.5) * 0.5; m.position.y = -rc() * 0.6; m.castShadow = m.receiveShadow = true;
      piv.add(m); piv.position.set(x, alturaTerreno(x, z) - 0.3, z); piv.rotation.y = a; scene.add(piv);
      const col = { x, z, r: w * 0.6, techo: 99 }; colisiones.push(col);
      const cae = Math.cos(a) < -0.75; pilastrasOnda.push({ piv, col, t: -1, a, h, cae, w, off: m.position.y, d: Math.random() * 0.6, ang: cae ? 1.12 + Math.random() * 0.2 : 0.06 + Math.random() * 0.16, tz: (Math.random() - 0.5) * 0.18 });   // (caen del todo solo las que abren el paso a lo siguiente)
    }
    // Desde donde acaba el acantilado hasta el corro, a los dos lados del paso: prismas iguales, juntos (no se ve el vacío).
    { const rq = generador(5151);   // (a los lados, desde donde acaba el acantilado: rocas grandes e inmensas, nada de vacío)
      for (let z = ACANT.cima - 3, k = 0; z > P6.z - 16; z -= 5 + rq() * 3, k++) for (const lado of [-1, 1]) {
        const alto = 8 + rq() * 8, x = caminoX(z) + lado * (Math.max(Math.hypot(caminoX(z) - P6.x, z - P6.z) < P6.r + 8 ? 12 : 4.5, 3.5) + alto * 0.55);   // (apartadas según su tamaño: no tapan el paso)
        { const pz = kitRocas[kitRocas.length - 1 - (k % 3)], rr = pz.radio * alto / pz.alto; if (Math.hypot(x - P6.x, z - P6.z) < P6.r + 12 + rr) continue; colocar(pz, x, z, alto, rq() * 6, 0.3, masBajoEn(x, z, 3), false); }
      } } }
  // El acantilado: dos paños de columnas, uno a cada lado de la escalera, y la escalera larga en medio.
  const cx = caminoX(ACANT.cima), y0 = alturaTerreno(cx, ACANT.pie + 17) - 0.6;   // (el suelo del pasillo de la escalera)   // (el suelo detrás del abismo)
  // La cara del acantilado, al pie de la escalera, de lado a lado; la escalera sube metida dentro, entre dos
  // paredes de columnas en perpendicular.
  const cara = ACANT.pie + 6, fondo = cara - (ACANT.cima - 1);   // (la cara, bien adelantada sobre el puente: sin marco de entrada)   // (acaba al final de la escalera: arriba, al aire libre)
  // Un muro inmenso y plano que sale del fondo del abismo; la grieta es solo el hueco entre sus dos mitades,
  // que se montan sobre los bordes de la escalera (sin espacio entre pared y escalera).
  // (en losas de 14 m, a la proporción del modelo: estirado a 40 m su textura se veía estirada y borrosa)
  const losaMuro = (x, y, z, ax, ay, az, giro) => encajar(gAcantilado, x, y, z, ax, ay, az, giro).traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.suelo = true; } });
  // El muro y la grieta, de pilastras talladas de pie, juntas (textura nítida): la cara, recta y continua; la
  // grieta, dos paredes que se montan sobre los bordes de la escalera. Nada sale por delante.
  // (las mismas rocas grandes del kit que forran las paredes de los otros desfiladeros, apiladas)
  const pilarMuro = (x, z, alto, k) => {
    for (const [base, a] of [[y0 - 26, 30], [y0 - 4, alto + 4]]) { const pz = kitRocas[kitRocas.length - 1 - (k % 2)], g = colocar(pz, x, z, a, k * 1.3 + base, 0, base, false); colisiones.pop(); g.scale.x = g.scale.z = 2.05 / pz.radio; }
  };
  // La cara: el modelo de muro de acantilado, en paños a casi su proporción (sin estirar), filas desplazadas
  // para no alinear juntas; todos con la cara al mismo plano (nada sale).
  // (paños contiguos volteados en simetría: cada junta une un borde con su propio reflejo, sin corte)
  for (const lado of [-1, 1]) for (let f = 0; f < 3; f++) for (let c = 0; c < 2; c++) {
    const an = 74, al = 22, xc = cx + lado * (5 + an / 2 + c * an), esp = encajar(gAcantilado, xc, y0 - 36 + f * al, cara - 9, an, al, 18, 0);
    if ((c + (lado > 0 ? 1 : 0)) % 2) esp.scale.x = -1;
    if (f % 2) { esp.scale.y = -1; esp.position.y += al; }
    esp.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.suelo = true; } });
  }
  // Las paredes de la grieta: el mismo modelo de muro, de canto a lo largo de la escalera, montadas sobre sus
  // bordes; paños volteados en simetría (como la cara) para que las juntas no se vean.
  // Al otro lado del abismo (el de las dunas, bajo el arranque del puente): la misma pared de acantilado,
  // mirando a la escalera, con su borde de arriba a ras del suelo.
  { const yb = alturaTerreno(cx, ACANT.pie + 17) - 0.1;
    { // La nieve que cubre la cara de arriba del muro hasta el filo: con la textura del suelo, borde irregular y algo de volumen.
      const geo = new THREE.PlaneGeometry(300, 3.6, 300, 8); geo.rotateX(-Math.PI / 2);
      const P = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(P.count * 3), c = new THREE.Color(TONO_NIEVE);
      for (let i = 0; i < P.count; i++) {
        const x = cx + P.getX(i), v = (P.getZ(i) + 1.8) / 3.6, ruido = Math.sin(x * 0.9) * 0.5 + Math.sin(x * 2.3 + 1.7) * 0.3 + Math.sin(x * 0.27) * 0.6;   // (v: 0 en el filo, 1 hacia las dunas)
        const z = ACANT.pie + 14.6 + v * 3.6 + (v < 0.01 ? ruido * 0.7 : v < 0.2 ? ruido * 0.35 : 0);
        const alto = v < 0.01 ? -1.6 : v < 0.14 ? -0.25 : 0.08 + 0.32 * Math.sin(Math.PI * Math.min(1, v * 1.25)) * (0.75 + 0.25 * Math.sin(x * 1.3)) - v * 0.1;
        P.setXYZ(i, x, Math.max(yb + 0.05, alturaTerreno(x, Math.max(z, ACANT.pie + 16.9))) + alto, z); uv.setXY(i, (x + 160) / 320, (80 - z) / 560); col.set([c.r, c.g, c.b], i * 3);
      }
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const tapa = new THREE.Mesh(geo, MAT_SUELO); tapa.receiveShadow = true; tapa.raycast = () => {}; scene.add(tapa);
      const bajoPuente = new THREE.Mesh(new THREE.BoxGeometry(6.4, 30, 4), nieveFina); bajoPuente.position.set(cx, yb - 15.8, ACANT.pie + 17.4); scene.add(bajoPuente); }   // (tapa el hueco bajo el arranque del puente)
    for (let f = 0; f < 2; f++) for (let c = -3; c < 3; c++) {
      const an = 50, al = 18, w = encajar(gAcantilado, cx + (c + 0.5) * an, yb - (f + 1) * al, ACANT.pie + 17.3, an, al, 10, Math.PI);
      if (c % 2) w.scale.x = -1;
      if (f % 2) { w.scale.y = -1; w.position.y += al; }
      w.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.suelo = true; } });
    } }
  for (const lado of [-1, 1]) for (let f = 0; f < 3; f++) for (let c = 0; c < 2; c++) {
    const lg = 32, al = 22, fo = 12, w = encajar(gAcantilado, cx + lado * (1.7 + fo / 2), y0 - 36 + f * al, cara - lg / 2 - c * lg, lg, al, fo, -lado * Math.PI / 2);
    if (c % 2) w.scale.x = -1;
    if (f % 2) { w.scale.y = -1; w.position.y += al; }
    w.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.suelo = true; } });
  }
  void pilarMuro;
  // Entre la escalera y los muros (y en el desembarco del puente): piedras verticales del kit, juntas.
  { const rv = generador(8383);
    for (const lado of [-1, 1]) for (let z2 = ACANT.pie + 6, k = 0; z2 > ACANT.cima - 1; z2 -= 1.25 + rv() * 0.4, k++) {
      const t = clamp((ACANT.pie + 0.6 - z2) / (ACANT.pie + 0.6 - ACANT.cima + 0.4), 0, 1), y = lerp(alturaTerreno(cx, ACANT.pie + 17), alturaTerreno(cx + 8, ACANT.cima - 6), t), w = 1.9 + rv() * 0.9, x = cx + lado * (1.45 + w / 2 + rv() * 0.1), a = new THREE.Vector3(x, y - 2, z2), b = new THREE.Vector3(x + lado * rv() * 0.3, y + 3 + rv() * 5, z2 + (rv() - 0.5) * 0.3);
      pilarTallado(kitPilares[3 + k % 3], a, b, w, rv() * 6);   // (grandes; el paso nunca más estrecho que la bola)
      if (false) { const xi = cx + lado * (2.15 + rv() * 0.2); pilarTallado(kitPilares[3 + (k + 1) % 3], new THREE.Vector3(xi, y - 2, z2 - 0.6), new THREE.Vector3(xi, y + 1.2 + rv() * 2.2, z2 - 0.6), 0.9 + rv() * 0.4, rv() * 6); }   // (en el tramo medio, más cerca: estrecha)
    } }
    // Al final de la escalera, el tramo de camino de piedra hasta la plataforma de la onda.
    { const z0 = ACANT.cima - 0.5, z1 = PLATAFORMA6.z + PLATAFORMA6.r - 0.3, zc = (z0 + z1) / 2, xc = caminoX(zc); encajar(gCamino, xc, alturaTerreno(xc, zc) + 0.15, zc, 3.4, 0.9, z0 - z1 + 1, 0);
      const ya = alturaTerreno(cx, ACANT.cima - 2) + 0.85, yb = alturaTerreno(xc, zc) + 0.62, A = new THREE.Vector3(cx, ya, ACANT.cima - 3.5), B = new THREE.Vector3(xc, yb, ACANT.cima - 6.5), C = new THREE.Vector3(caminoX(z1), yb, z1);
      colisiones.push({ x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, r: 3, techo: yb, rampa: { a: A, b: B, ancho: 1.6 } }, { x: (B.x + C.x) / 2, z: (B.z + C.z) / 2, r: B.distanceTo(C) / 2 + 2, techo: yb, rampa: { a: B, b: C, ancho: 1.6 } }); }
    // A los lados del camino, desde la salida de la escalera hasta las pilastras: rocas grandes.
    { const rs = generador(4242);
      for (let z2 = ACANT.cima - 1.5, k = 0; z2 > PLATAFORMA6.z + PLATAFORMA6.r + 1; z2 -= 2.6 + rs() * 1.2, k++) for (const lado of [-1, 1]) {
        const pz = kitRocas[2 + (k + (lado > 0 ? 1 : 0)) % 3], alto = 3 + rs() * 3, rr = pz.radio * alto / pz.alto, x = caminoX(z2) + lado * (2.3 + rr);
        colocar(pz, x, z2, alto, rs() * 6, 0.3, masBajoEn(x, z2, rr), false);
      } }
  // El choque: a lo largo de la cara del acantilado y de las dos paredes del pasillo (no se entra en la roca).
  for (let d = 3.0; d < 72; d += 1.6) for (const lado of [-1, 1]) colisiones.push({ x: cx + lado * d, z: cara - 0.8, r: 1.3, techo: 99 });
  for (let z2 = cara - 1; z2 > ACANT.cima - 2; z2 -= 1.2) for (const lado of [-1, 1]) colisiones.push({ x: cx + lado * 2.75, z: z2, r: 1.3, techo: 99 });   // (sin rincones a los lados: la bola alcanza todo el paso)
  { // La escalera: copias del modelo de escalinata a su proporción, montadas un poco unas sobre otras (sin saltos).
    const yA = alturaTerreno(cx, ACANT.pie + 17) + 0.05, n = 7, largo = (ACANT.pie - ACANT.cima) / n, sube = ACANT.alto / n;
    for (let k = 0; k < n; k++) { const e = encajar(gEscalinata, cx, yA - 0.3 + (k - 0.35) * sube, ACANT.pie - largo * (k + 0.5), 5.0, sube * 1.7, largo * 1.4, ESCALINATA_GIRO); if (k % 2) e.scale.x = -1; }   // (una sí y otra no, en simetría: sin repetición)
    // Debajo, un lecho inclinado de tus ladrillos a lo largo de toda la escalera: tapa los huecos entre tramos.
    { const inc = Math.atan2(sube, largo);
      if (false) for (let k = 0; k < n; k++) { const zc = ACANT.pie - largo * (k + 0.5), l = encajar(gLadrillos, cx, yA + (k + 0.5) * sube - 2.0, zc, 4.6, 0.4, Math.hypot(largo, sube) * 1.15, k % 2 ? Math.PI : 0); l.rotation.x = inc; } }
    { const L = Math.hypot(ACANT.pie - ACANT.cima, ACANT.alto), lecho = new THREE.Mesh(new THREE.BoxGeometry(10, 4, L + 6), nieveFina);   // (bajo la escalera, una losa continua de muro a muro: no se ve ningún hueco)
      lecho.position.set(cx, yA + ACANT.alto / 2 - 2.9, (ACANT.pie + ACANT.cima) / 2); lecho.rotation.x = Math.atan2(ACANT.alto, ACANT.pie - ACANT.cima); lecho.castShadow = lecho.receiveShadow = true; scene.add(lecho); }
    { const geoR = new THREE.BoxGeometry(5, 1, 1); geoR.translate(0, -0.5, 0); const r = new THREE.Mesh(geoR, nieveFina); r.scale.set(1, yA - (y0 - 45), ACANT.pie - ACANT.cima); r.position.set(cx, yA - 2.5, (ACANT.pie + ACANT.cima) / 2); scene.add(r);   // (roca bajo la escalera)
    }   // (rellano junto al puente)
    // El puente: un tramo de piedra sobre el abismo, a ras del suelo (se pisa).
    const zp = ACANT.pie + 8.2, yp = alturaTerreno(cx, ACANT.pie + 17);
    encajar(gPuente, cx, yp - 2.2, zp + 0.6, 19.4, 3.1, 5.6, Math.PI / 2).traverse(o => { if (!o.isMesh) return;   // (sin los cuernos de los extremos: fuera de la malla)
      const g = o.geometry.clone(); g.computeBoundingBox(); const bb = g.boundingBox, P = g.attributes.position, ix = g.index.array, bien = [];
      const ejeL = (bb.max.x - bb.min.x) > (bb.max.z - bb.min.z) ? "x" : "z", ejeA = ejeL === "x" ? "z" : "x", n = (v, e) => (P["get" + e.toUpperCase()](v) - bb.min[e]) / (bb.max[e] - bb.min[e]);
      const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), nor = new THREE.Vector3();
      for (let t = 0; t < ix.length; t += 3) {
        const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]], y = (n(a, "y") + n(b, "y") + n(c, "y")) / 3, l = (n(a, ejeL) + n(b, ejeL) + n(c, ejeL)) / 3;
        va.fromBufferAttribute(P, a); vb.fromBufferAttribute(P, b); vc.fromBufferAttribute(P, c); nor.subVectors(vc, vb).cross(vb.clone().sub(va)).normalize();
        const an = (n(a, ejeA) + n(b, ejeA) + n(c, ejeA)) / 3, extremo = Math.abs(l - 0.5) > 0.28, cuerno = extremo && (y > 0.915 || (y > 0.87 && Math.abs(nor.y) < 0.8 && Math.abs(an - 0.5) < 0.3) || (y > 0.8 && Math.abs(nor.y) < 0.6 && Math.abs(an - 0.5) < 0.16 && Math.abs(l - 0.5) > 0.36) || (y > 0.55 && Math.abs(nor.y) < 0.85 && Math.abs(an - 0.5) < 0.22 && Math.abs(l - 0.5) > 0.4));   // (el cuerno: lo que asoma sobre el tablero en las puntas)
        if (!cuerno) bien.push(a, b, c);
      }
      g.setIndex(bien); o.geometry = g; });
    // Rocas en el borde donde arranca el puente.
    // Antes del puente, un arco en ruinas por el que se pasa.
    { const za = ACANT.pie + 19.4, xa = caminoX(za), sa = alturaTerreno(xa, za); encajar(gArcoRuina, xa, sa - 0.4, za, 6.5, 9.5, 1.8).traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.setRGB(0.5, 0.53, 0.58); o.material.roughness = 1; } });   // (oscuro, como las rocas)
      for (const lado of [-1, 1]) colisiones.push({ x: xa + lado * 3.6, z: za, r: 1.1, techo: 99 }); }
    // Todo el margen del abismo del lado de las dunas, rocas grandes en fila (cierran el borde de nieve y el
    // hueco junto al arranque del puente).
    { const rm = generador(6161), sueloM = alturaTerreno(cx, ACANT.pie + 18);
      for (const lado of [-1, 1]) for (let d = 2.4, k = 0; d < 60; k++) {   // (columnas de piedra de pie, del fondo hasta el filo: cierran el canto)
        const w = 1.6 + rm() * 1.2, x = cx + lado * (d + w / 2), z = ACANT.pie + 16.4 + rm() * 0.6, top = sueloM + (d < 8 ? 0.4 : 0.2 + rm() * 1.6);
        pilarTallado(kitPilares[3 + k % 3], new THREE.Vector3(x, sueloM - 26, z), new THREE.Vector3(x + (rm() - 0.5) * 0.2, top, z), w, rm() * 6); d += w * 0.85;
      } }
    // A lado y lado del arranque del puente, un grupo de 3 y otro de 4 rocas grandes; y más por el borde del abismo.
    for (const [dx, dz, a] of [[-6.3, 18.6, 2.2], [-5.0, 19.9, 4.2], [6.4, 18.0, 4.6], [-6.0, 21.8, 3.6], [-8.4, 20.2, 5.2], [-7.2, 23.6, 2.4], [5.8, 21.4, 3.0], [8.2, 22.6, 5.6], [7.0, 19.8, 2.0], [-10.5, 22.4, 3.0], [10.8, 20.8, 3.4], [5.0, 19.6, 2.0], [7.8, 19.4, 3.0],
      [-14, 18, 3.5], [-22, 17.6, 2.6], [-31, 18.2, 4.0], [15, 18.3, 3.0], [24, 17.8, 4.4], [33, 18.4, 2.8]]) { const xx = cx + dx, zz = ACANT.pie + dz + 1.5; colocar(kitRocas[2 + Math.round(a * 3) % 3], xx, zz, a, a * 4, 0.25, masBajoEn(xx, zz, 1), false); }
    if (false) for (const [dx, dz, a] of [[-3.2, 17.2, 1.4], [-4.6, 16.5, 0.9], [3.4, 17.0, 1.7], [4.9, 17.8, 1.0], [-6.2, 17.6, 2.2]]) enterrar(kitRocas[2 + Math.round(a * 3) % 3], cx + dx, ACANT.pie + dz, a, a * 4, 0.2);
    { const yt = yp + 0.6, V = (z, y) => new THREE.Vector3(cx, y, z);   // (el tablero: el personaje pisa encima, no hundido)
      colisiones.push({ x: cx, z: zp, r: 9.5, techo: yt, rampa: { a: V(ACANT.pie + 15.4, yt), b: V(ACANT.pie + 2.4, yt), ancho: 2.3 } });
      colisiones.push({ x: cx, z: ACANT.pie + 17, r: 3, techo: yt, rampa: { a: V(ACANT.pie + 18.6, yp + 0.02), b: V(ACANT.pie + 15.4, yt), ancho: 2.3 } });
      colisiones.push({ x: cx, z: ACANT.pie + 1.3, r: 3, techo: yt, rampa: { a: V(ACANT.pie + 2.4, yt), b: V(ACANT.pie + 0.2, yp + 0.05), ancho: 2.3 } }); }
    // Se sube por los peldaños: una rampa continua a ras de su borde (como las pasarelas).
    const A = new THREE.Vector3(cx, alturaTerreno(cx, ACANT.pie + 17) + 0.05, ACANT.pie + 0.15), B = new THREE.Vector3(cx, alturaTerreno(cx, ACANT.cima - 2) + 0.85, ACANT.cima - 0.2); /* (a la altura del último peldaño: no se hunde) */ const B2 = new THREE.Vector3(cx, B.y, ACANT.cima - 3.5);
    colisiones.push({ x: cx, z: (B.z + B2.z) / 2, r: 4, techo: B.y, rampa: { a: B, b: B2, ancho: 2.3, corta: true } });   // (arriba, el rellano hasta el llano)   /* (corta: sin prolongarse antes de su inicio; si no, a 2,5 m del final de la escalera hacía de pared de 1 m y no se podía acabar de subir) */
    colisiones.push({ x: cx, z: (A.z + B.z) / 2, r: A.distanceTo(B) / 2 + 3, techo: B.y, rampa: { a: A, b: B, ancho: 2.3 } }); }   // (toda la anchura del paso: no hay huecos por donde caer)
  // Arriba, todo el suelo de prismas hexagonales de basalto, a alturas distintas y con nieve encima
  // (junto al paso, escalones suaves; hacia los lados, más altos).
  // Un camino sinuoso de piedras (como las de las pasarelas que caen) entre los hexágonos que se mueven:
  // unas aguantan y otras caen al pisarlas.
  const piedrasCamino = [];
  const HEX_INI = PLATAFORMA6.z - 9 - 0.25 * (PLATAFORMA6.z - 9 - (HEX_FIN + 5));   // (la zona de pilastras que suben y bajan, un 25 % más corta: empieza más tarde)
  { const rP = generador(5757), z0 = HEX_INI - 3;
    for (let z = z0, i = 0; z > HEX_FIN + 6; z -= 1.75 + rP() * 0.35, i++) {
      const x = caminoX(z) + 3.2 * Math.sin((z0 - z) * 0.11), tam = 1.5 + rP() * 0.5, pieza = kitPilares[i % 3], top = alturaTerreno(x, z) + 1.0;
      const g = new THREE.Group(), cuerpo = new THREE.Group(), m = new THREE.Mesh(pieza.geo, nieveFina);
      m.position.copy(pieza.desplaza).add(new THREE.Vector3(0, -pieza.alto, 0)); m.castShadow = m.receiveShadow = true;
      cuerpo.add(m); cuerpo.scale.set(tam * 1.3 / pieza.ancho, 1.6 / pieza.alto, tam / pieza.ancho); g.add(cuerpo); g.position.set(x, top, z); g.rotation.y = rP() * 6; scene.add(g);
      const col = { x, z, r: tam * 0.62, techo: top }; colisiones.push(col);
      piedrasCamino.push({ x, z }); movHex.push({ x, z, top, base: top, col, m: g, off: 0, tipo: z < PLATAFORMA6.z - 51 && i % 3 === 1 && rP() < 0.55 ? "cae" : "fija", A: 0, w: 0, ph: 0, t: 0, dy: 0, vy: 0, fuera: 0 }); piedrasRuta.push(movHex[movHex.length - 1]);
    } }
  { const R = 1.35, rH = generador(4545), geo = new THREE.CylinderGeometry(R, R, 6, 6), lista = [];
    const texB = new THREE.TextureLoader().load("texturas/piedra.jpg"); texB.wrapS = texB.wrapT = THREE.RepeatWrapping; texB.repeat.set(1.5, 3);
    const matHex = new THREE.MeshStandardMaterial({ map: texB, color: 0x9aa3b4, roughness: 0.95 }); matHex.userData.nevada = true;   // (piedra con su textura; nieve encima, como las rocas)
    for (let fz = 0, z2 = HEX_INI; z2 > HEX_FIN + 5; z2 -= 1.5 * R, fz++) for (let k = -9; k <= 9; k++) {
      const xx = caminoX(z2) + k * Math.sqrt(3) * R + (fz % 2) * Math.sqrt(3) * R / 2, d = Math.abs(xx - caminoX(z2));
      if (Math.hypot(xx - PLATAFORMA6.x, z2 - PLATAFORMA6.z) < 7.2 || Math.hypot(xx - caminoX(HEX_FIN), z2 - HEX_FIN) < 10) continue;   // (donde la plataforma y ante el anillo)
      const esc = 0.75 + rH() * 0.6, h = (d < 3 ? rH() * 0.55 : Math.min(5, (d - 3) * 0.32 + rH() * (rH() < 0.2 ? 2.2 : 0.9))), top = alturaTerreno(xx, z2) + 0.15 + h;
      if (piedrasCamino.some(P => Math.hypot(P.x - xx, P.z - z2) < 1.9)) continue;   // (donde va el camino de piedras)
      if (d < 6 && z2 < PLATAFORMA6.z - 51 && rH() < 0.45) {   /* (el primer tercio tras la plataforma, quieto) */ const col = { x: xx, z: z2, r: R * 0.72 * esc, techo: top }; colisiones.push(col); movHex.push({ x: xx, z: z2, top, base: top, esc, col, off: -2.65, tipo: rH() < 0.5 ? "cae" : "sube", A: 2.2 + rH() * 3, w: 0.6 + rH() * 1.1, ph: rH() * 6, t: 0, dy: 0, vy: 0, fuera: 0 }); continue; }   // (en el paso: unos caen al pisarlos, otros suben y bajan)
      lista.push([xx, top, z2, esc]);
      if (d < 13) colisiones.push({ x: xx, z: z2, r: R * 0.72 * esc, techo: top });   // (al ancho de la pieza que se ve: no se queda en el aire)
    }
    // En la explanada tras la plataforma (donde ya no empiezan las que se mueven), algunas quietas, mucho menos densas.
    { const rS = generador(4646);
      for (let fz = 0, z2 = PLATAFORMA6.z - 9; z2 > HEX_INI; z2 -= 1.5 * R, fz++) for (let k = -9; k <= 9; k++) {
        const xx = caminoX(z2) + k * Math.sqrt(3) * R + (fz % 2) * Math.sqrt(3) * R / 2, d = Math.abs(xx - caminoX(z2));
        if (rS() > 0.3 || d < 4.5 || Math.hypot(xx - PLATAFORMA6.x, z2 - PLATAFORMA6.z) < 8) continue;   // (el paso, libre)
        const esc = 0.75 + rS() * 0.6, top = alturaTerreno(xx, z2) + 0.15 + Math.min(5, (d - 3) * 0.32 + rS() * 0.9);
        lista.push([xx, top, z2, esc]); if (d < 13) colisiones.push({ x: xx, z: z2, r: R * 0.72 * esc, techo: top }); } }
    // En el perímetro, grupos de tres muy altos.
    for (let z2 = HEX_INI - 5, k = 0; z2 > HEX_FIN + 14; z2 -= 13 + rH() * 6, k++) {
      const lado = k % 2 ? 1 : -1, x0 = caminoX(z2) + lado * (11 + rH() * 2);
      [[0, 0, 16], [1.5 * R * lado, 1.2 * R, 12], [0.3 * R * lado, -1.7 * R, 9.5]].forEach(([dx, dz, a]) => { const xx = x0 + dx, zz = z2 + dz, top = alturaTerreno(xx, zz) + a * (0.8 + rH() * 0.4); lista.push([xx, top, zz, 1.1, top - alturaTerreno(xx, zz) + 3]); colisiones.push({ x: xx, z: zz, r: R, techo: 99 }); });
    }
    // Rotos: tres variantes con la cara de arriba mordida e inclinada.
    const geos = [3, 4, 5].map(i => { const B = kitPilares[i], bb = new THREE.Box3(), v = new THREE.Vector3(), pa = B.geo.attributes.position, ix = B.geo.index.array;   // (las piezas modeladas: su caja, solo con sus vértices)
      for (let n = 0; n < ix.length; n++) bb.expandByPoint(v.fromBufferAttribute(pa, ix[n]));
      const g = new THREE.BufferGeometry(), t = bb.getSize(new THREE.Vector3()); for (const n in B.geo.attributes) g.setAttribute(n, B.geo.attributes[n].clone()); g.setIndex(Array.from(ix));
      g.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2); g.scale(2 * R / t.x, 6 / t.y, 2 * R / t.z); g.computeVertexNormals(); TALLAR_MAS.push({ geo: g }); return g; });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    // Por tramos de 12 m, cada uno con su esfera: así solo se dibuja lo que está a la vista (todo el campo, de
    // una vez y sin descartar, eran millones de triángulos en cada fotograma, desde el principio del juego).
    geos.forEach((g, v) => { const sub = lista.filter((_, n) => n % 3 === v), tramos = new Map();
      sub.forEach(([x, y, z, e, alto], n) => { const sy = (alto || 6) / 6, k = Math.floor(z / 12); if (!tramos.has(k)) tramos.set(k, []);
        tramos.get(k).push(new THREE.Matrix4().compose(new THREE.Vector3(x, y - 3 * sy + 0.35, z),   /* (la cara de arriba de la pieza no es plana: a ras de donde se pisa) */ q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 6 + n * 0.37), new THREE.Vector3(e, sy, e))); });
      if (!g.boundingSphere) g.computeBoundingSphere();
      for (const ms of tramos.values()) { const gt = new THREE.BufferGeometry(); for (const n in g.attributes) gt.setAttribute(n, g.attributes[n]); gt.setIndex(g.index);
        const caja = new THREE.Box3(), c = new THREE.Vector3(); ms.forEach(m => caja.expandByPoint(c.copy(g.boundingSphere.center).applyMatrix4(m)));
        gt.boundingSphere = new THREE.Sphere(caja.getCenter(new THREE.Vector3()), caja.getSize(new THREE.Vector3()).length() / 2 + Math.max(...ms.map(m => m.getMaxScaleOnAxis())) * g.boundingSphere.radius);
        const im = new THREE.InstancedMesh(gt, nieveFina, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m));
        im.castShadow = im.receiveShadow = true; im.frustumCulled = true; im.userData.trasNiebla = true; scene.add(im); } });
    movHex.forEach((M, n) => { if (M.m) return; M.m = new THREE.Mesh(geos[n % 3], nieveFina); M.m.scale.set(M.esc, 1, M.esc); M.m.rotation.y = Math.PI / 6 + n * 0.37; M.m.position.set(M.x, M.top - 3, M.z); M.m.castShadow = M.m.receiveShadow = true; scene.add(M.m); });
    void geo; }
  const rB = generador(9797);
  for (let i = 0; i < 9; i++) {
    const z2 = ACANT.cima - 20 - rB() * 90, xx = caminoX(z2) + (rB() < 0.5 ? -1 : 1) * (22 + rB() * 30), alto = 18 + rB() * 30, suelo = alturaTerreno(xx, z2);
    pilarTallado(kitPilares[3 + (i % 3)], new THREE.Vector3(xx, suelo - 2, z2), new THREE.Vector3(xx, suelo + alto, z2), 4 + rB() * 4, rB() * 6);
  }
  // Al final, tras el anillo, la gran ruina de columnas con su arco.
  // El lago helado: un único plano de hielo (por dentro, celdas que encajan sin junta: la textura va por
  // posición). Primero un camino de nieve; luego la nieve, a trozos; luego hielo que se quiebra tras de ti:
  // hay que correr y saltar a la nieve del otro lado. Después, entre icebergs, y un paso entre acantilados de hielo.
  { const C = 2, y0 = alturaTerreno(caminoX(HIELO.desde + 3), HIELO.desde + 3), geo = new THREE.BoxGeometry(C + 0.02, 0.5, C + 0.02); geo.translate(0, -0.25, 0);
    const cieloRef = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 32; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, "#e9dde0"); g.addColorStop(0.5, "#f4f1f2"); g.addColorStop(1, "#9fb3c9"); x.fillStyle = g; x.fillRect(0, 0, 64, 32); const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; return t; })(); cieloRefHielo = cieloRef;   // (lo que refleja el hielo)
    const tex = new THREE.TextureLoader().load("texturas/placas.jpg"); tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;   /* (en espejo: sin costuras entre repeticiones) */   // (el hielo del lago: tu textura de hielo roto, en grande)
    const porMundo = (m, inst) => { m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n  vUv = (modelMatrix * " + (inst ? "instanceMatrix * " : "") + "vec4(position, 1.0)).xz * 0.1;"); sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), 0.8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.88, 0.91), 0.5);   /* (la textura, suavizada y sin cian: el tono de las formas de hielo) */").replace("#include <tonemapping_fragment>", LUZ_HIELO); }; m.customProgramCacheKey = () => "hieloTri" + (inst ? 1 : 0); return m; };   // (la textura por posición: sin juntas)
    const matCian = new THREE.MeshStandardMaterial({ color: 0x9fd6e4, emissive: 0x2b5f6e, roughness: 0.28, metalness: 0.05, envMap: cieloRef, envMapIntensity: 0.45 });   /* (todo el hielo de la zona: un cian uniforme, con algo de brillo) */
    const matH = porMundo(new THREE.MeshStandardMaterial({ map: tex, color: 0xe8f0f8, emissive: 0x1c2834, roughness: 0.3, metalness: 0.02, envMap: cieloRef, envMapIntensity: 0.2 }), true);   /* (tu textura de hielo, con matiz azulado) */
    const matL = porMundo(new THREE.MeshStandardMaterial({ map: tex, color: 0xe8f0f8, emissive: 0x1c2834, roughness: 0.3, metalness: 0.02, envMap: cieloRef, envMapIntensity: 0.2 }), false); void matCian;
    const matN = new THREE.MeshStandardMaterial({ color: 0xe8eef6, roughness: 1 });
    const A1 = HIELO.desde - 20, A2 = HIELO.desde - 46, A3 = HIELO.hasta + 6;   // (fin del camino de nieve; fin de la nieve a trozos; donde empieza la nieve del otro lado)
    const celdas = []; void A1;
    for (let z = HIELO.desde - 1; z > HIELO.hasta - 0.5; z -= C) for (let k = -7; k <= 7; k++) {
      const x = caminoX(z) + k * C, dx = Math.abs(x - (centroLago(z)));   // (el camino de nieve serpentea por el lago, continuo hasta el paso de la cueva)
      const salto = enSaltoHielo(z, 1.01), nieve = !salto && (z <= A3 ? dx < 5 : dx < 3.2);   /* (los saltos: un tramo del camino sin nieve, de hielo frágil que se hunde al pisarlo) */
      celdas.push({ x, z, top: y0, tipo: nieve ? "nieve" : "hielo", rapida: z <= A2 && z > A3, salto: salto && dx < 4.5 });
    }
    [["hielo", matH], ["nieve", matH]].forEach(([tipo, mat]) => { const L = celdas.filter(T => T.tipo === tipo), im = new THREE.InstancedMesh(geo, mat, L.length); im.receiveShadow = true; scene.add(im);    // (bajo las rocas del camino, el mismo hielo: no asoma el agua)
      L.forEach((T, i) => { T.im = im; T.i = i; T.col = { x: T.x, z: T.z, r: C * 0.72, techo: T.top, fija: true }; colisiones.push(T.col); im.setColorAt(i, new THREE.Color(1, 1, 1)); }); });
    { const estrella = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.translate(128, 128); x.lineCap = "round";   // (grieta en estrella, ancha e irregular)
        const rama = (a, l, w, n) => { let px = 0, py = 0; x.beginPath(); x.moveTo(0, 0); for (let i = 1; i <= 6; i++) { const aa = a + (Math.random() - 0.5) * 0.5; px += Math.cos(aa) * l / 6; py += Math.sin(aa) * l / 6; x.lineTo(px, py); } x.lineWidth = w; x.stroke(); if (n > 0) for (let k = 0; k < 2; k++) { x.save(); x.translate(px * 0.5, py * 0.5); rama(a + (Math.random() - 0.5) * 1.6, l * 0.45, w * 0.6, n - 1); x.restore(); } };
        x.strokeStyle = "rgba(235,245,255,0.95)"; x.shadowColor = "rgba(120,170,230,0.9)"; x.shadowBlur = 6; const n = 9 + Math.floor(Math.random() * 5);
        for (let i = 0; i < n; i++) rama(i / n * Math.PI * 2 + Math.random() * 0.4, 60 + Math.random() * 64, 3.2, 1);
        x.beginPath(); for (let k = 0; k < 3; k++) { x.arc(0, 0, 22 + k * 26 + Math.random() * 8, 0, Math.PI * 2); } x.lineWidth = 1.2; x.stroke(); return new THREE.CanvasTexture(c); };
      const texG = new THREE.TextureLoader().load("texturas/grieta.png"), texE = [texG, texG, texG]; void estrella;   // (tu textura de hielo roto en estrella)
      for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: texE[i % 3], transparent: true, depthWrite: false, opacity: 0, color: 0xd8e6f4 })); d.rotation.x = -Math.PI / 2; d.visible = false; d.renderOrder = 2; scene.add(d); grietasHielo.push({ d, x: 0, z: 0, t: -1 }); } }
    { // El camino: una cinta de nieve acumulada sobre el hielo, fina, sinuosa y de borde irregular (a tramos, donde hay nieve).
      const centro = z => centroLago(z), hay = z => !enSaltoHielo(z, 1.25);
      const tramos = []; let cur = null;
      for (let z = HIELO.desde - 0.2; z > HIELO.hasta + 1; z -= 0.4) { if (hay(z)) { if (!cur) tramos.push(cur = []); cur.push(z); } else cur = null; }
      const c = new THREE.Color(1, 1, 1), texC = new THREE.TextureLoader().load("texturas/nieve.jpg"); texC.wrapS = texC.wrapT = THREE.RepeatWrapping; texC.repeat.set(40, 70);
      const texPol = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");   /* (polvo suave y continuo: nubecillas difuminadas que se repiten sin costura; los puntitos de antes, vistos de lado, hacían manchas) */
        for (let i = 0; i < 260; i++) { const cx = Math.random() * 256, cy = Math.random() * 256, r = 18 + Math.random() * 46, a = 0.05 + Math.random() * 0.07;
          for (const [dx, dy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256], [256, 256], [-256, -256], [256, -256], [-256, 256]]) { const g = x.createRadialGradient(cx + dx, cy + dy, 0, cx + dx, cy + dy, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(cx + dx - r, cy + dy - r, 2 * r, 2 * r); } }
        const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
      const matPolvo = new THREE.MeshStandardMaterial({ map: texPol, color: 0xeef1f6, emissive: 0x4a4a5a, roughness: 1, transparent: true, depthWrite: false, vertexColors: true, side: THREE.DoubleSide });
      const matCinta = new THREE.MeshStandardMaterial({ map: texC, color: 0xf6f8fb, emissive: 0x4f525c, roughness: 1, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, bumpMap: texGranoNieve(), bumpScale: 0.035 });   /* (menos luz propia y con grano: no se ve quemada) */   // (clara, como nieve al sol)
      for (const m of [matCinta, matPolvo]) { m.stencilWrite = true; m.stencilRef = 0; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; }   /* (donde la nieve tapa los pies, la niebla vuelve a pintarse encima: si no, se veían blancos) */
      _matsCinta = { matCinta, matPolvo };
      for (const T of tramos) { if (T.length < 2) continue; const N = 10, geo = new THREE.PlaneGeometry(1, 1, N, T.length - 1), P = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(P.count * 4);
        for (let j = 0; j < T.length; j++) for (let i = 0; i <= N; i++) { const z = T[j], u = i / N * 2 - 1, n = j * (N + 1) + i, ini = Math.min(j, T.length - 1 - j);
          const ancho = (z <= A3 ? 4.6 : 2.7) * (0.7 + 0.22 * Math.sin(z * 0.9) + 0.16 * Math.sin(z * 2.3 + u * 3) + 0.1 * Math.sin(z * 5.3 + u * 7)) * Math.min(1, 0.35 + ini * 0.18), x = centro(z) + u * ancho / 2 + 0.45 * Math.sin(z * 1.7 + u) + 0.18 * Math.sin(z * 4.3);
          const alto = (0.26 + 0.16 * Math.max(0, Math.sin(z * 0.45 + 1.3) * Math.sin(z * 1.1))) * Math.pow(1 - u * u, 1.8) * Math.min(1, ini * 0.3) * (0.8 + 0.2 * Math.sin(z * 3.1 + u * 2)) + 0.012;   /* (nieve acumulada, a montones suaves) */
          P.setXYZ(n, x, y0 + alto, z + (ini === 0 ? (Math.random() - 0.5) * 0.3 : 0)); uv.setXY(n, (x + 160) / 320, (80 - z) / 560); col.set([c.r, c.g, c.b, suave(1, 0.55, Math.abs(u))], n * 4); }   /* (el borde se funde con el polvo) */
        geo.setAttribute("color", new THREE.BufferAttribute(col, 4)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matCinta); m.renderOrder = 2; m.receiveShadow = true; m.raycast = () => {}; scene.add(m);
        { const gp = new THREE.PlaneGeometry(1, 1, N, T.length - 1), Q = gp.attributes.position, uq = gp.attributes.uv, ca = new Float32Array(Q.count * 4);   /* (polvo de nieve sobre el hielo, alrededor del camino) */
          for (let j = 0; j < T.length; j++) for (let i = 0; i <= N; i++) { const z = T[j], u = i / N * 2 - 1, n = j * (N + 1) + i, ini = Math.min(j, T.length - 1 - j), an = (z <= A3 ? 4.6 : 2.7) * (1.55 + 0.25 * Math.sin(z * 0.6 + u)), x = centro(z) + u * an / 2 + 0.45 * Math.sin(z * 1.7 + u);
            Q.setXYZ(n, x, y0 + 0.006, z); uq.setXY(n, x / 6, z / 6); ca.set([1, 1, 1, Math.pow(1 - Math.abs(u), 0.5) * Math.min(1, ini * 0.25)], n * 4); }
          gp.setAttribute("color", new THREE.BufferAttribute(ca, 4)); gp.computeVertexNormals(); const mp = new THREE.Mesh(gp, matPolvo); mp.receiveShadow = true; mp.raycast = () => {}; mp.renderOrder = 1; scene.add(mp); } } }
    { // La niebla baja: capas finas apiladas hasta la cintura; su techo ondea como olas (de rodillas a cintura).
      const largoN = HIELO.desde + 20 + 1545, zcN = (HIELO.desde + 20 - 1545) / 2;   /* (hasta la sala de la cueva) */
      for (let i = 0; i < 40; i++) { const capa = 0.01 + i * 0.04,   /* (más alta: hasta el pecho y algo más) */ m = new THREE.Mesh(new THREE.PlaneGeometry(150, largoN), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, uniforms: nieblaLago.u,
          vertexShader: "varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
          fragmentShader: "uniform float t, ap, apT, base, desde, hasta, solF; uniform vec3 color, centro, jug, solDir; varying vec3 vP; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }" +
            " void main() { float y = vP.y - base; vec2 q = vP.xz, dc = q - centro.xz; float dd = length(dc), gi = -ap * apT * 6.0 / (1.0 + dd * 0.07); vec2 qn = centro.xz + mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * dc;" +   /* (al apartarse, gira en espiral inversa) */
            " float r = n(qn * 0.07 + vec2(t * 0.32, t * 0.05)) * 0.6 + n(qn * 0.21 - vec2(t * 0.45, -t * 0.12)) * 0.4;" +
            " float fase = qn.x * 0.16 + qn.y * 0.05 + t * 1.9 + r * 2.2, ola = (1.0 + 0.38 * sin(fase) + 0.18 * sin(qn.x * 0.33 - qn.y * 0.2 + t * 2.8) + 0.1 * sin(qn.y * 0.6 + t * 3.7)) * mix(1.0, 0.3, smoothstep(hasta + 2.0, hasta - 8.0, vP.z));"   /* (más alta y ondeando más; en la cueva, a ras de suelo) */   /* (más alta y ondeando más) */ +   /* (el techo: entre rodillas y cintura) */
            " float a = smoothstep(ola + 0.08, ola - 0.4, y) * (0.09 + 0.11 * r) * (0.8 + 0.35 * max(0.0, cos(fase)));" +
            " float rod = 0.54 + 0.07 * sin(fase * 0.8) + 0.06 * r; a = max(a, (1.0 - smoothstep(rod - 0.28, rod + 0.04, y)) * 0.36);" +   /* (hasta las rodillas, muy densa: no se ve el suelo del lago; la onda la aparta) */
            " a *= smoothstep(desde + 18.0, desde + 6.0, vP.z) * smoothstep(hasta - 10.0, hasta + 2.0, vP.z);"   /* (solo sobre el lago: en el paso, las capas cortaban el suelo en manchas) */ +
            " a *= mix(1.0, smoothstep(8.0, 26.0, distance(q, centro.xz)), ap);" +   /* (la onda la aparta) */
            " a *= 1.0;" +   /* (sin hueco alrededor del cuerpo: los huecos de cada capa, apilados, se veían como manchas) */   /* (alrededor del cuerpo no hay capas: sin líneas) */
            " vec3 vdS = normalize(vP - cameraPosition); float scS = pow(max(0.0, dot(vdS, solDir)), 4.0) * solF; gl_FragColor = vec4(mix(mix(color, vec3(0.85, 0.9, 0.99), 0.45), vec3(1.0, 0.985, 0.95), scS * 0.75 + 0.14 * solF), a * (1.0 - 0.3 * scS)); }"   /* (hacia el sol, la niebla se aclara: la luz la atraviesa) */   /* (gris azulada, más oscura que la bruma: se distingue del fondo) */ }));
        m.rotation.x = -Math.PI / 2; m.position.set(caminoX(zcN), y0 + capa, zcN); m.renderOrder = 4; m.raycast = () => {}; m.userData.capa = capa; scene.add(m); nieblaLago.capas.push(m); }
      // En el paso tras el lago, la misma niebla baja, pero en capas que siguen el relieve del suelo (las planas lo cortaban en manchas).
      { const base = nieblaLago.capas[0].material, zI = HIELO.hasta + 4, zF = -1527, NZp = 210, NXp = 44;
        const fs = "uniform float capaN;\n" + base.fragmentShader.replace("float y = vP.y - base;", "float y = capaN;").replace("* 0.36);", "* 0.17);").replace("float a = smoothstep(ola + 0.08, ola - 0.4, y) * (0.09 + 0.11 * r)", "float a = smoothstep(ola + 0.08, ola - 0.4, y) * (0.05 + 0.07 * r)").replace("a *= smoothstep(desde + 18.0, desde + 6.0, vP.z) * smoothstep(hasta - 10.0, hasta + 2.0, vP.z);", "a *= (1.0 - smoothstep(hasta - 10.0, hasta + 2.0, vP.z)) * smoothstep(" + (zF - 1).toFixed(1) + ", " + (zF + 10).toFixed(1) + ", vP.z);");
        const gP = new THREE.PlaneGeometry(1, 1, NXp, NZp), PP = gP.attributes.position, suelos = new Float32Array(PP.count);
        for (let i = 0; i < PP.count; i++) { const z = lerp(zI, zF, PP.getY(i) + 0.5), x = (z < -1478 ? lerp(caminoX(z), CUEVA7.x, suave(-1478, -1486, z)) : caminoX(z)) + PP.getX(i) * (z < -1478 ? lerp(46, 56, suave(-1478, -1490, z)) : 46); PP.setXYZ(i, x, 0, z); suelos[i] = alturaTerreno(x, z); }
        for (let i = 0; i < 24; i++) { const capa = 0.01 + i * 0.055, g = gP.clone(), Q = g.attributes.position; for (let k = 0; k < Q.count; k++) Q.setY(k, suelos[k] + capa); g.computeBoundingSphere();
          const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, uniforms: Object.assign({}, nieblaLago.u, { capaN: { value: capa } }), vertexShader: base.vertexShader, fragmentShader: fs }));
          m.renderOrder = 4; m.raycast = () => {}; m.userData.capa = capa; scene.add(m); nieblaLago.capas.push(m); } }
      // Y una capa alta, también ondeante pero menos densa (de 2 a 5 m sobre el hielo).
      for (let i = 0; i < 12; i++) { const capa = 2.0 + i * 0.3, m = new THREE.Mesh(new THREE.PlaneGeometry(150, HIELO.desde - HIELO.hasta + 50), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, uniforms: nieblaLago.u,
          vertexShader: "varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
          fragmentShader: "uniform float t, base, desde, hasta; uniform vec3 color, jug; varying vec3 vP; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }" +
            " void main() { float y = vP.y - base; vec2 q = vP.xz; float r = n(q * 0.05 + vec2(t * 0.2, t * 0.04)) * 0.6 + n(q * 0.15 - vec2(t * 0.28, -t * 0.07)) * 0.4;" +
            " float techo = 4.4 + 0.9 * sin(q.x * 0.09 + q.y * 0.04 + t * 1.1) + 0.4 * sin(q.y * 0.21 - t * 1.6);" +
            " float a = smoothstep(techo + 0.2, techo - 1.2, y) * smoothstep(1.8, 2.6, y) * (0.025 + 0.04 * r);" +
            " a *= smoothstep(desde + 14.0, desde + 4.0, vP.z) * smoothstep(hasta - 12.0, hasta + 2.0, vP.z);" +
            " vec3 vv = normalize(cameraPosition - vP); a *= smoothstep(0.03, 0.25, abs(vv.y));" +
            " gl_FragColor = vec4(mix(color, vec3(0.86, 0.93, 0.98), 0.5), a); }" }));   /* (más fina y alta: velo sobre el lago) */
        m.rotation.x = -Math.PI / 2; m.position.set(caminoX((HIELO.desde + HIELO.hasta) / 2), y0 + capa, (HIELO.desde + HIELO.hasta) / 2); m.renderOrder = 4; m.raycast = () => {}; scene.add(m); }
      nieblaLago.u.base.value = y0; nieblaLago.u.desde.value = HIELO.desde; nieblaLago.u.hasta.value = HIELO.hasta; mapaNieblaSucio = true; }
    { const kitB = separarKit(gBloques), texPl = new THREE.TextureLoader().load("texturas/placas.jpg"), matT = new THREE.MeshStandardMaterial({ map: texPl, emissive: 0x2a4050, color: 0xb4cadb, roughness: 0.05, metalness: 0.45, envMap: cieloRef, envMapIntensity: 1.2 });   /* (las placas, con tu textura de hielo roto) */   // (el hielo roto: tus bloques de piedra, en hielo)
      for (let i = 0; i < 24; i++) { const B = kitB[i % kitB.length], m = new THREE.Mesh(B.geo, matT), g = new THREE.Group(); m.position.copy(B.desplaza); g.add(m); const k = 1.9 / Math.max(B.radio * 2, B.alto); g.scale.set(k, k * 0.35, k); /* (placas grandes) */ g.visible = false; scene.add(g); trozosHielo.push({ g, t: -1, vx: 0, vz: 0, giro: new THREE.Vector3() }); } }
    losasHielo.push(...celdas); losasHielo.y0 = y0; losasHielo.cols = new Set(celdas.filter(T => T.tipo === "hielo").map(T => T.col)); losasHielo.R = C * 0.72; losasHielo.forEach(hieloMatriz);
    // Fuera del paso, el lago sigue: el mismo hielo, sin junta; debajo, el agua oscura.
    const largo = HIELO.desde - HIELO.hasta - 0.5, zc = (HIELO.desde + HIELO.hasta) / 2, xc = caminoX(zc);   // (justo el lago: ni el agua ni el hielo asoman sobre los hexágonos)
    for (const lado of [-1, 1]) { const lago = new THREE.Mesh(new THREE.PlaneGeometry(200, largo), matL); lago.rotation.x = -Math.PI / 2; lago.position.set(xc + lado * (15 + 100), y0 - 0.01, zc); lago.receiveShadow = true; scene.add(lago); }
    const agua = new THREE.Mesh(new THREE.PlaneGeometry(500, largo), new THREE.MeshStandardMaterial({ color: 0x5f7d93, roughness: 0.08, metalness: 0.2 })); agua.rotation.x = -Math.PI / 2; agua.position.set(xc, y0 - 1.1, zc); scene.add(agua);
    // Estructuras de hielo grandes saliendo del lago, e icebergs al fondo.
    const rI = generador(9191), claro = o => { if (o.isMesh) { const m = o.material.clone(); m.color = new THREE.Color(0xe8f0f8); m.emissive = new THREE.Color(0x1c2834); m.roughness = 0.85; m.metalness = 0; m.envMap = cieloRef; m.envMapIntensity = 0.08; rI(); m.onBeforeCompile = hieloPalidoNieve; o.material = m;   /* (todo el hielo, nevado por encima) */ } };   /* (en algunas, nieve encima) */   /* (con su textura, y un matiz azulado) */
    const columnasHielo = kitHielo;   /* (los tres tipos, combinados) */
    { const sitios = [];   // (formas sueltas, cada una por su lado: unas lejos, otras acompañando el camino)
      for (let k = 0; k < 90; k++) { const z = HIELO.desde - 4 - rI() * (HIELO.desde - HIELO.hasta + 10), junto = k % 3 === 0, lado = rI() < 0.5 ? -1 : 1, x = centroLago(z) + lado * (junto ? 3.4 + rI() * 2 : 7 + rI() * 24);
        if (sitios.some(([a, b]) => Math.hypot(a - x, b - z) < 8) || enSaltoHielo(z, 4)) continue; sitios.push([x, z]);
        const C = columnasHielo[k % columnasHielo.length], h = junto ? 4 + rI() * 4 : 3.5 + Math.pow(rI(), 1.5) * 16, sc = h / C.alto, xx = x + lado * C.radio * sc * 0.8, g = new THREE.Group(), cm = new THREE.Mesh(C.geo, C.material); cm.position.copy(C.desplaza); g.add(cm); g.scale.setScalar(sc); g.position.set(xx, y0 - h * 0.28, z); g.rotation.y = rI() * 6; scene.add(g); colisiones.push({ x: xx, z, r: C.radio * sc * 0.75, techo: 99 });   /* (tus columnas de hielo, una a una, de todos los tamaños) */
        g.rotation.z = (rI() - 0.5) * 0.25; g.traverse(claro); }
      for (let k = 0; k < 18; k++) { const z = HIELO.desde - 1 - rI() * 20, lado = k % 2 ? 1 : -1, x = centroLago(z) + lado * (3.6 + rI() * 11);   /* (en el tramo de nieve antes del hielo, junto al camino) */
        if (sitios.some(([a, b]) => Math.hypot(a - x, b - z) < 5)) continue; sitios.push([x, z]);
        const C = columnasHielo[k % columnasHielo.length], h = 3.5 + Math.pow(rI(), 1.3) * 11, sc = h / C.alto, g = new THREE.Group(), cm = new THREE.Mesh(C.geo, C.material); cm.position.copy(C.desplaza); g.add(cm); g.scale.setScalar(sc); g.position.set(x, y0 - h * 0.25, z); g.rotation.set(0, rI() * 6, (rI() - 0.5) * 0.25); scene.add(g); g.traverse(claro); colisiones.push({ x, z, r: C.radio * sc * 0.75, techo: 99 }); }
      for (let k = 0; k < 22; k++) { const z = HIELO.desde + 2 + rI() * 22, lado = rI() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (5 + rI() * 26);   /* (y antes del lago, entre los hexágonos: sin vacío de transición) */
        if (sitios.some(([a, b]) => Math.hypot(a - x, b - z) < 7)) continue; sitios.push([x, z]);
        const C = columnasHielo[k % columnasHielo.length], h = 3 + Math.pow(rI(), 1.4) * 12, sc = h / C.alto, g = new THREE.Group(), cm = new THREE.Mesh(C.geo, C.material); cm.position.copy(C.desplaza); g.add(cm); g.scale.setScalar(sc); g.position.set(x, alturaTerreno(x, z) - h * 0.28, z); g.rotation.set(0, rI() * 6, (rI() - 0.5) * 0.25); scene.add(g); g.traverse(claro); colisiones.push({ x, z, r: C.radio * sc * 0.75, techo: 99 }); } }
    for (let z = HIELO.desde + 6, k = 0; false && z > HIELO.hasta - 30; z -= 8 + rI() * 6, k++) for (const lado of [-1, 1]) {
      const x = caminoX(z) + lado * (18 + rI() * 30), t = 8 + rI() * 14;
      { const g = encajar(k % 2 ? gHieloA : gHieloB, x, y0 - t * (0.25 + rI() * 0.2), z, t * 0.6, t * (1.6 + rI() * 1.4), t * 0.6, rI() * 6); g.rotation.z = lado * (0.15 + rI() * 0.45); g.rotation.x = (rI() - 0.5) * 0.4; g.traverse(claro); }   // (formas verticales y diagonales)
    }
    for (const [lado, dz, h] of [[-1, -22, 18], [1, -40, 24], [-1, -62, 22], [1, -84, 20], [-1, -100, 26], [1, -112, 22]]) { const w = ancho(gIceberg, h), x = caminoX(HIELO.desde + dz) + lado * (13 + w * 0.42); propio(gIceberg, x, y0 - h * 0.25, HIELO.desde + dz, h, dz * 0.07).traverse(claro); colisiones.push({ x, z: HIELO.desde + dz, r: w * 0.42, techo: 99 }); }   /* (icebergs cerca, a los lados del paso) */
    // Al terminar el camino del lago, dos icebergs inmensos: se pasa entre ellos.
    for (const lado of [-1, 1]) { const zI = HIELO.hasta + 2, h = 46, w = ancho(gIceberg, h), xI = caminoX(zI) + lado * (3.2 + w * 0.5); propio(gIceberg, xI, y0 - 6, zI, h, lado * 0.6).traverse(claro); colisiones.push({ x: xI, z: zI, r: w * 0.48, techo: 99 }); }
    // Al fondo del lago, a los lados: acantilados de hielo.
    for (let z = HIELO.desde - 8, k = 0; z > HIELO.hasta - 10; z -= 10 + rI() * 4, k++) for (const lado of [-1, 1]) { const M = gHieloB, h = 26 + rI() * 14, w = ancho(M, h), x = centroLago(z) + lado * (46 + rI() * 8 + w * 0.5); propio(M, x, y0 - 4, z, h, rI() * 6).traverse(claro); }
    // Antes de la cueva, un pasillo entre acantilados de hielo; luego se pasa bajo el iceberg más grande,
    // apoyado en dos paredes de hielo; y se entra en la cueva.
    const cx = z => caminoX(z), suelo = z => alturaTerreno(cx(z), z);
    for (let z = HIELO.hasta - 4, k = 0; z > HIELO.hasta - 36; z -= 4.2, k++) for (const lado of [-1, 1]) {
      const M = gHieloB, h = z > HIELO.hasta - 16 ? 16 + rI() * 8 : 9 + rI() * 2, w = ancho(M, h), x = cx(z) + lado * (3.4 + w * 0.5); propio(M, x, suelo(z) - 1.5, z, h, rI() * 6).traverse(claro); colisiones.push({ x, z, r: Math.max(0.8, Math.min(w * 0.45, Math.abs(x - cx(z)) - 4.5)), techo: 99 });   /* (su choque, sin meterse en el camino) */
    }
    gIceberg.scene.traverse(o => { if (o.isMesh) rI(); });   /* (el gran iceberg que se pasaba por debajo, quitado: tapaba demasiado el paso; se gasta su número al azar para no mover lo demás) */   // (el gran iceberg: se pasa por debajo)
    const P7 = CUEVA7, R = 24, zE = P7.z + R;   // la cueva: tras el iceberg, un pasillo que serpentea hasta una sala amplia
    const sx = z => cx(z) + 6 * Math.sin((HIELO.hasta - 36 - z) * 0.13) * suave(HIELO.hasta - 36, HIELO.hasta - 44, z) * suave(zE - 2, zE + 6, z);
    for (let z = HIELO.hasta - 36, k = 0; z > zE - 2; z -= 3.4, k++) for (const lado of [-1, 1]) { const h = 13 + rI() * 7, w = ancho(gHieloB, h), x = sx(z) + lado * (3.3 + w * 0.5); propio(gHieloB, x, alturaTerreno(x, z) - 1.5, z, h, rI() * 6).traverse(claro); colisiones.push({ x, z, r: Math.max(0.8, Math.min(w * 0.45, Math.abs(x - sx(z)) - 4.6)), techo: 99 }); }   /* (sin meterse en el camino: el de nieve serpentea) */
    for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.2 || Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.25) continue;   /* (la entrada y, al otro lado, la salida hacia las dunas) */
      const h = 24 + rI() * 12, w = ancho(gHieloB, h), d = R + w * 0.35, x = P7.x + Math.sin(a) * d, z = P7.z + Math.cos(a) * d; propio(gHieloB, x, alturaTerreno(x, z) - 2, z, h, rI() * 6).traverse(claro);
      // (su choque, sin invadir el paso de la entrada: antes, los de junto a la puerta cerraban el pasillo)
      let r = w * 0.45; for (let zz = zE + 8; zz > P7.z + R - 10; zz -= 0.5) { const xx = sx(zz); r = Math.min(r, Math.max(0.8, Math.hypot(x - xx, z - zz) - 4.2)); }   /* (más margen: el camino de nieve serpentea) */
      colisiones.push({ x, z, r, techo: 99 }); }
    for (const [a, d, h] of [[2.2, 14, 22], [-2.4, 15, 24], [3.1, 9, 20], [1.2, 17, 20], [-1.1, 17, 22]]) { const x = P7.x + Math.sin(a) * d, z = P7.z + Math.cos(a) * d; const g = propio(gIceberg, x, alturaTerreno(x, z) + 24, z, h, a); g.rotation.x = Math.PI; g.traverse(claro); }   // (bóveda: icebergs volcados, con huecos de luz)
    gArcoRuina.scene.traverse(o => { if (o.isMesh) rI(); });   /* (el arco en ruinas de la entrada de la sala, quitado: se veía como geometría rota; se gastan sus números al azar para no mover lo demás) */   // (el arco de hielo de la puerta)
    // Tras la sala, hasta el borde de la sima, paredes de hielo a los dos lados: cierran el hueco (se veía el terreno, oscuro).
    { const rW = generador(5577); for (let z = -1517, k = 0; z > -1539; z -= 3.2, k++) for (const lado of [-1, 1]) { const h = 14 + rW() * 8, w = ancho(gHieloB, h), x = 4.5 + lado * (3.8 + w * 0.5 + rW() * 0.8);
        propio(gHieloB, x, alturaTerreno(x, z) - 2, z, h, rW() * 6).traverse(claro); colisiones.push({ x, z, r: Math.max(0.6, Math.min(w * 0.45, Math.abs(x - 4.5) - 3.2)), techo: 99 }); }
      // Y el borde de la sima, de hielo: bloques justo bajo el filo tapan el corte del terreno (una franja oscura); se deja libre el sitio del salto.
      for (let x = -34; x < 44; x += 3.4) { if (Math.abs(x - 3.2) < 3.4) continue; const zb = SIMA7.desde, y = alturaTerreno(x, zb + 0.6), h = 26 + rW() * 8, w = ancho(gHieloB, h);
        propio(gHieloB, x, y - h - 0.25, zb - w * 0.42, h, rW() * 6).traverse(claro); } }
    // Dos paredes de hielo en el túnel, separadas: solo la onda las rompe.
    // (de lado a lado y hasta arriba: el bloque de hielo, estirado; al romperse, se agrieta y cae a trozos como el hielo del suelo)
    { const pieza = kitCubosHielo[2], caja = new THREE.Box3(), v3 = new THREE.Vector3(), pa = pieza.geo.attributes.position, ix = pieza.geo.index.array; for (let n = 0; n < ix.length; n++) caja.expandByPoint(v3.fromBufferAttribute(pa, ix[n]));
      const tb = caja.getSize(new THREE.Vector3()), cb = caja.getCenter(new THREE.Vector3()), W = 22, H = 18, D = 1.8;   /* (de pared a pared y hasta el techo) */
      const bloqueK = (i, w, h, d) => { const P = kitCubosHielo[i], cj = new THREE.Box3(), v3b = new THREE.Vector3(), paK = P.geo.attributes.position, ixK = P.geo.index.array; for (let n = 0; n < ixK.length; n++) cj.expandByPoint(v3b.fromBufferAttribute(paK, ixK[n]));
        const t = cj.getSize(new THREE.Vector3()), c = cj.getCenter(new THREE.Vector3()), g = new THREE.Group(), v = new THREE.Mesh(P.geo, matOpalo()); v.scale.set(w / t.x, h / t.y, d / t.z); v.position.set(-c.x * w / t.x, -c.y * h / t.y, -c.z * d / t.z); v.castShadow = v.receiveShadow = true; g.add(v); return g; };
      const bloque = (w, h, d) => { const g = new THREE.Group(), v = new THREE.Mesh(pieza.geo, pieza.material); v.scale.set(w / tb.x, h / tb.y, d / tb.z); v.position.set(-cb.x * w / tb.x, -cb.y * h / tb.y, -cb.z * d / tb.z); g.add(v); g.traverse(claro); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material = matOpalo(); } }); return g; };   /* (hielo ópalo: lechoso, sin textura, con irisación suave en los bordes) */   /* (hielo más hondo y azulado; su textura, a escala real en vez de estirada) */
      for (const zw of [HIELO.hasta - 38, P7.z - R - 1.5]) { const x = sx(zw),   /* (una al empezar el paso de la cueva de hielo; otra a la salida de la sala, antes de la cueva de la plataforma) */ y = alturaTerreno(x, zw), m = new THREE.Group(); m.position.set(x, y + H / 2 - 1, zw); scene.add(m);
        { const rW = generador(Math.round(-zw * 7)), filas = 4; let yy = -H / 2;   /* (la pared, de bloques de hielo irregulares encajados: al romperse, caen esos mismos bloques) */
          for (let f = 0; f < filas; f++) { const hf = H / filas * (0.85 + rW() * 0.3); let xx = -W / 2;
            while (xx < W / 2) { const w = Math.min(W / 2 - xx + 0.6, 2.6 + rW() * 2.6), d = D * (0.9 + rW() * 0.7), q = bloqueK(Math.floor(rW() * kitCubosHielo.length), w * 1.12, hf * 1.15, d);
              q.position.set(xx + w / 2, yy + hf / 2, (rW() - 0.5) * 0.6); q.rotation.set((rW() - 0.5) * 0.25, (rW() - 0.5) * 0.35, (rW() - 0.5) * 0.3); m.add(q); xx += w; }
            yy += hf; } }
        const cols = []; for (let k = -8; k <= 8; k++) cols.push({ x: x + k * 1.3, z: zw, r: 0.9, techo: 99, fija: true }); colisiones.push(...cols); murosHielo.push({ m, cols, x, z: zw, y, W, H, bloque, roto: false, trozos: null });
        { const zb = zw + 5.5, xb = murosHielo.length === 1 ? 1.9 : x, yb = alturaTerreno(xb, zb), pb = encajar(gPlatSimple, xb, yb - 0.38, zb, 3.4, 0.5, 3.4, 0.4);   /* (en el centro del pasillo, algo hundida) */   /* (en medio del camino de nieve y asomando) */ pb.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; o.material = matPiedraNevada(); } });   /* (la piedra gris de las columnas, con su nieve arriba: no clara) */   /* (una base de piedra, con nieve: desde aquí, la onda la alcanza) */
          colisiones.push({ x: xb, z: zb, r: 1.6, techo: yb + 0.1, plataforma: true, fija: true }); murosHielo[murosHielo.length - 1].base = { x: xb, z: zb }; } } }
    caminoPasoX = z => lerp((z > zE - 2 ? sx(z) : P7.x) + 1.4 * Math.sin(z * 0.09) + 0.7 * Math.sin(z * 0.23 + 1.3), 4.5, suave(-1529, -1535, z));   /* (por dónde se pasa de verdad: tras la segunda pared, por el hueco abierto entre las rocas del editor) */
    despejarPaso = () => {   /* (ningún choque del paso se mete a menos de 3,2 m del camino de nieve; también tras cargar la escena del editor) */
      const xc = z => (z > zE - 2 ? sx(z) : P7.x) + 1.4 * Math.sin(z * 0.09) + 0.7 * Math.sin(z * 0.23 + 1.3);
      for (const c of colisiones) { if (c.rampa || c.fija || c.plataforma || c.soloSuelo || c.deRoca || c.z > HIELO.hasta + 2 || c.z < P7.z - R - 1) continue;
        let m = Infinity; for (let z = c.z - c.r; z <= c.z + c.r; z += 0.5) if (z <= HIELO.hasta && z >= P7.z - R - 1) m = Math.min(m, Math.hypot(c.x - xc(z), c.z - z));
        if (m < c.r + 3.2) c.r = Math.max(0.3, m - 3.2); } };
    nievePendiente.push(() => despejarPaso());
    // Cristales de hielo (las tres piezas) a los lados del paso: del suelo, junto a las paredes, y colgando de lo alto, inclinados hacia dentro.
    { const rK = generador(8282);
      for (let z = HIELO.hasta - 4; z > zE - 2; z -= 2.6 + rK() * 2.2) for (const lado of [-1, 1]) { if (rK() < 0.25 || murosHielo.some(M => Math.abs(z - M.z) < 4 || Math.abs(z - (M.z + 5.5)) < 6)) continue;   /* (ni junto a los muros ni sobre sus bases) */
        const C = kitHielo[Math.floor(rK() * kitHielo.length)], arriba = rK() < 0.35, h = arriba ? 2.5 + rK() * 3.5 : 2 + rK() * 5.5, s = h / C.alto, g = new THREE.Group(), cm = new THREE.Mesh(C.geo, C.material); cm.position.copy(C.desplaza).multiplyScalar(1); g.add(cm); g.scale.setScalar(s);
        const rr = Math.max(0.4, C.radio * s * 0.4), x = sx(z) + lado * Math.max(3.4 + rK() * 0.9, (arriba ? 3.6 : 3.4 + rr)), y = alturaTerreno(x, z);   /* (nunca en medio: el paso queda libre al menos 2,4 m a cada lado) */
        if (arriba) { g.rotation.set(Math.PI + lado * (0.06 + rK() * 0.1), rK() * 6.28, 0); g.position.set(x + lado * 0.8, y + 11 + rK() * 3, z); }   /* (del techo: cuelgan de lo alto de la pared) */
        else { g.rotation.set(0, rK() * 6.28, lado * (0.04 + rK() * 0.1)); g.position.set(x, y - 0.3, z);   /* (algo inclinados hacia la pared, no hacia el paso) */ colisiones.push({ x, z, r: rr, techo: 99 }); }   /* (del suelo: estrechan el paso) */
        g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material.clone(); m.color = new THREE.Color(0xe8f0f8); m.emissive = new THREE.Color(0x1c2834); m.roughness = 0.85; m.metalness = 0; m.envMap = cieloRefHielo; m.envMapIntensity = 0.08; m.onBeforeCompile = hieloPalidoNieve; o.material = m; } }); g.userData.tapa = true; scene.add(g); }   /* (el mismo hielo pálido nevado de las columnas del lago) */
      // (y en la sala abierta tras el pasillo: a los lados, para que no parezca que se puede ir por allí)
      for (let k = 0; k < 34; k++) { const an = rK() * 6.28, dd = 9 + rK() * 13, x = P7.x + Math.sin(an) * dd, z = P7.z + Math.cos(an) * dd; if (Math.abs(x - P7.x) < 5.5 || z > zE - 3 || z < P7.z - R + 3) continue;
        const C = kitHielo[Math.floor(rK() * kitHielo.length)], arriba = rK() < 0.3, h = arriba ? 3 + rK() * 4 : 2.5 + rK() * 7, s = h / C.alto, g = new THREE.Group(), cm = new THREE.Mesh(C.geo, C.material); cm.position.copy(C.desplaza); g.add(cm); g.scale.setScalar(s); const y = alturaTerreno(x, z);
        if (arriba) { g.rotation.set(Math.PI + (rK() - 0.5) * 0.3, rK() * 6.28, 0); g.position.set(x, y + 14 + rK() * 6, z); }
        else { g.rotation.set(0, rK() * 6.28, (rK() - 0.5) * 0.25); g.position.set(x, y - 0.3, z); colisiones.push({ x, z, r: Math.max(0.4, C.radio * s * 0.4), techo: 99 }); }
        g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material.clone(); m.color = new THREE.Color(0xe8f0f8); m.emissive = new THREE.Color(0x1c2834); m.roughness = 0.85; m.metalness = 0; m.envMap = cieloRefHielo; m.envMapIntensity = 0.08; m.onBeforeCompile = hieloPalidoNieve; o.material = m; } }); g.userData.tapa = true; scene.add(g); }   /* (el mismo hielo pálido nevado de las columnas del lago) */ }
    // Un camino muy ancho de nieve acumulada por el centro del paso, desde el lago hasta la sala de la cueva (fino: los pies apenas se hunden).
    { const Q = []; for (let z = HIELO.hasta - 0.5; z > P7.z - R + 2; z -= 1) Q.push({ x: (z > zE - 2 ? sx(z) : P7.x) + 1.4 * Math.sin(z * 0.09) + 0.7 * Math.sin(z * 0.23 + 1.3), z }); const RA = 4.2;   /* (serpenteando) */
      const dist = (x, z) => { let m = Infinity; for (let k = 0; k < Q.length - 1; k++) { const a = Q[k], b = Q[k + 1]; if (Math.abs(z - a.z) > RA + 2) continue; const vx = b.x - a.x, vz = b.z - a.z, l2 = vx * vx + vz * vz, t = clamp(((x - a.x) * vx + (z - a.z) * vz) / l2, 0, 1), dx = x - a.x - vx * t, dz = z - a.z - vz * t; m = Math.min(m, dx * dx + dz * dz); } return Math.sqrt(m) / (0.78 + 0.16 * Math.sin(z * 0.27) + 0.1 * Math.sin(z * 0.71 + x * 0.4) + 0.06 * Math.sin(x * 1.3 - z * 0.9)); };   /* (bordes irregulares: el ancho cambia a cada paso) */
      const xs = Q.map(q => q.x), x0 = Math.min(...xs) - RA * 1.4, x1 = Math.max(...xs) + RA * 1.4, z0 = Q[Q.length - 1].z - RA, z1 = Q[0].z + RA;
      if (_matsCinta) { const mC = _matsCinta.matCinta.clone(), mP = _matsCinta.matPolvo.clone(); mC.color.setHex(0xdce4ef); mC.emissive.setHex(0x252a33);   /* (algo azulada, como la nieve del paso) */ mP.emissive.setHex(0x2a2d35); mC.polygonOffset = mP.polygonOffset = true; mC.polygonOffsetFactor = -2; mP.polygonOffsetFactor = -1;   /* (sin quemar la imagen; el polvo, por encima del hielo) */
        const N = 16, M = Q.length, cinta = (anchoF, matl, alfa, dy, orden) => { const geo = new THREE.PlaneGeometry(1, 1, N, M - 1), P = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(P.count * 4);
          for (let j = 0; j < M; j++) for (let i = 0; i <= N; i++) { const { x: cxq, z } = Q[j], u = i / N * 2 - 1, n = j * (N + 1) + i, an = anchoF(z, u), x = cxq + u * an, y = alturaTerreno(x, z) + dy;
            P.setXYZ(n, x, y, z); uv.setXY(n, matl === mC ? (x + 160) / 320 : x / 2.5, matl === mC ? (80 - z) / 560 : z / 2.5); col.set([1, 1, 1, alfa(u, z, j)], n * 4); }
          geo.setAttribute("color", new THREE.BufferAttribute(col, 4)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matl); m.renderOrder = orden; m.receiveShadow = true; m.raycast = () => {}; scene.add(m); };
        const fin = j => Math.min(1, j * 0.15, (M - 1 - j) * 0.15);
        // Un camino ancho de nieve normal bajo la acumulada, de bordes irregulares; alrededor, nieve espolvoreada.
        if (false) cinta((z, u) => 6.2 * (0.82 + 0.12 * Math.sin(z * 0.23) + 0.08 * Math.sin(z * 0.61 + u * 3) + 0.06 * Math.sin(z * 1.7 + u * 5)), mC, (u, z, j) => suave(1, 0.6, Math.abs(u)) * fin(j), 0.12, 2);
        void mP; }   /* (sin la franja de polvo a los lados: se veía como una superficie gris) */
      { const zc = HIELO.hasta - 6, xc = caminoX(zc), distT = (x, z) => Math.hypot((x - caminoX(z)) / 9, (z - zc) / 13) * (1 + 0.12 * Math.sin(x * 0.7 + z * 0.4) + 0.07 * Math.sin(x * 1.9 - z * 1.3));   /* (el paso del lago al pasillo, todo con nieve acumulada) */
        const sueloT = (x, z) => { const t = alturaTerreno(x, z); return t < -5 && z > HIELO.hasta - 1 && z < HIELO.desde ? (losasHielo.y0 ?? t) : t; };
        nievePendiente.push(() => ventisquero(xc, zc, 24, 30, 0.22, { dist: distT, R: 1, sueloEn: sueloT, celda: 0.3, blanca: true }, true)); }
      nievePendiente.push(() => ventisquero((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0.2, { dist, R: RA, sueloEn: (x, z) => alturaTerreno(x, z), celda: 0.3, mat: matCaminoPaso() }, true)); }   /* (se hace cuando la nieve acumulada ya está lista) */
    // La sima de la cueva: niebla densa en nubes que se mueven despacio (siempre de cara: sin capas que hagan líneas); más abajo, más oscura.
    { const tex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), d = x.createImageData(128, 128), r = generador(4242), bul = Array.from({ length: 7 }, () => [32 + r() * 64, 32 + r() * 64, 18 + r() * 26]);
        for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { let a = 0; for (const [bx, by, br] of bul) a = Math.max(a, 1 - Math.hypot(i - bx, j - by) / br); a = Math.pow(Math.max(0, a), 1.4) * (1 - suave(48, 63, Math.hypot(i - 64, j - 64))); const q = (j * 128 + i) * 4; d.data[q] = d.data[q + 1] = d.data[q + 2] = 255; d.data[q + 3] = 255 * a; }
        x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); })();
      const rN = generador(5353); nubesSima.length = 0;
      for (let k = 0; k < 46; k++) { const hondo = false, y = hondo ? 6 + rN() * 18 : 15 + rN() * 7,   /* (bien por debajo de las columnas y la plataforma: un mar de niebla abajo, no manchas en el aire) */ s = hondo ? 18 + rN() * 14 : 9 + rN() * 9;
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: hondo ? 0x8394ac : 0xffffff, transparent: true, opacity: hondo ? 0.55 : 0.42 + rN() * 0.2, depthWrite: false, fog: false, toneMapped: false }));
        const x0 = PLATAFORMA7.x + (rN() - 0.5) * 60, z0 = SIMA7.hasta + 2 + rN() * (SIMA7.desde - SIMA7.hasta - 4); m.position.set(x0, y, z0); m.scale.set(s, s * 0.55, 1); m.material.rotation = rN() * 6.28; m.renderOrder = 3; scene.add(m);
        nubesSima.push({ m, x0, z0, y0: y, s0: s, f: rN() * 6.28, v: 0.15 + rN() * 0.3 }); }
      // En la sala de la cueva, una niebla tenue a ras de suelo que ondea despacio entre las pilastras: se intuye, no tapa.
      const rC = generador(6464); for (let k = 0; k < 0; k++) {   /* (quitada: se veían manchas grises flotando en la sala) */ const an = rC() * 6.28, dd = Math.sqrt(rC()) * 21, x0 = CUEVA7.x + Math.sin(an) * dd, z0 = CUEVA7.z + Math.cos(an) * dd * 1.1, s = 5 + rC() * 4, y = alturaTerreno(x0, z0) + s * 0.3;
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: 0.16 + rC() * 0.12, depthWrite: false, fog: false, toneMapped: false })); m.position.set(x0, y, z0); m.scale.set(s, s * 0.55, 1); m.material.rotation = rC() * 6.28; m.renderOrder = 3; scene.add(m);
        nubesCueva.push({ m, x0, z0, y0: y, s0: s, f: rC() * 6.28, v: 0.2 + rC() * 0.3 }); } }
    // El puente sobre la sima, tras la plataforma: tres vigas de hielo (los bloques de hielo, estirados), cada una gira sobre su pilar.
    { const top = 35, geoP = new THREE.CylinderGeometry(0.45, 0.6, 40, 10), matP = new THREE.MeshStandardMaterial({ color: 0xcfdbe8, roughness: 0.6 });
      const pieza = kitCubosHielo[2], caja = new THREE.Box3(), v3 = new THREE.Vector3(), pa = pieza.geo.attributes.position, ix = pieza.geo.index.array; for (let n = 0; n < ix.length; n++) caja.expandByPoint(v3.fromBufferAttribute(pa, ix[n]));
      const tb = caja.getSize(new THREE.Vector3()), cb = caja.getCenter(new THREE.Vector3()), L = 6.2, W = 1.6, H = 0.8;
      [].forEach((ang, k) =>   /* (sin vigas giratorias: el puente se hace con los trozos de los muros) */ { const z = -1634.6 - k * 6.5, x = PLATAFORMA7.x, g = new THREE.Group(), mat = pieza.material.clone();
        mat.color = new THREE.Color(0xe8f0f8); mat.emissive = new THREE.Color(0); mat.roughness = 0.6;
        const v = new THREE.Mesh(pieza.geo, mat); v.scale.set(W / tb.x, H / tb.y, L / tb.z); v.position.set(-cb.x * W / tb.x, -cb.y * H / tb.y, -cb.z * L / tb.z); v.castShadow = v.receiveShadow = true; g.add(v);
        g.position.set(x, top - H / 2, z); g.rotation.y = ang; scene.add(g); const pil = new THREE.Group(); if (_ondaKit) { const mb = new THREE.Mesh(_ondaKit.geos[k % 2 ? 0 : 2], _ondaKit.mat); mb.scale.set(2.6, 46 / 6, 2.6); mb.position.y = -46; mb.castShadow = mb.receiveShadow = true; pil.add(mb); } else pil.add(new THREE.Mesh(geoP, matP)); pil.position.set(x, top - 0.45, z); scene.add(pil);   /* (base gruesa: una columna de piedra de las del juego, bajando a la niebla) */
        aspas.push({ x, z, top, ang, objetivo: ang, L, W, g, mat, pil }); });
      // Bloques de paso sobre la sima (los saltos entre los bloques del editor, sus pilastras y la plataforma flotante, a una distancia que se puede saltar).
      // (como las pilastras del editor: el bloque de hielo volcado y estirado en una columna alta que se pierde en la niebla, con su mismo acabado)
      for (const [x, z, top, w, d, ry, ladeo] of [[3.4, -1541.0, 34.5, 3.4, 3.8, 0.3, 0.04], [2.0, -1547.6, 34.9, 3.2, 3.6, -0.35, -0.05], [3.2, -1554.2, 34.6, 3.6, 3.9, 0.15, 0.05], [1.6, -1560.8, 35.0, 3.1, 3.5, -0.25, -0.04], [1.3, -1567.0, 34.7, 3.4, 3.6, 0.4, 0.05], [0.8, -1572.9, 34.8, 3.1, 4.2, 0.5, 0.05], [1.7, -1585.4, 33.9, 3.7, 3.2, -0.45, -0.04]]   /* (las dos últimas, cambiadas por el puente grande) */) { const h = top - 7 + (ladeo > 0 ? 2 : -3), g = new THREE.Group();   /* (cada una distinta: tamaño, giro, inclinación y altura) */
        const v = new THREE.Mesh(pieza.geo, pieza.material); v.scale.set(w / tb.x, h / tb.y, d / tb.z); v.position.set(-cb.x * w / tb.x, -cb.y * h / tb.y, -cb.z * d / tb.z); v.castShadow = v.receiveShadow = true; g.add(v);
        g.rotation.set(Math.PI + ladeo, ry, ladeo * 0.7); g.position.set(x, top - h / 2, z); bloquesPaso.push(g); const queda = z < -1580; if (queda) { scene.add(g); hieloClaroEd(g, {}); g.traverse(o => { if (o.isMesh) { o.material.side = THREE.DoubleSide; if (o.material.color && !o.material.userData.aclarado) { o.material.userData.aclarado = true; o.material.color.multiplyScalar(1.7); } } }); }   /* (más claras) */   /* (quitados los de los puentes del editor; quedan los de junto a la plataforma, de donde sale su puente) */
        const n = queda ? Math.max(1, Math.round(d / 2.4)) : 0; for (let k = 0; k < n; k++) colisiones.push({ x, z: z + (n > 1 ? (k / (n - 1) - 0.5) * (d - 2.2) : 0), r: Math.max(w, 2.4) / 2 + 0.05, techo: top, plataforma: true, fija: true }); } }   /* (fija: las piezas del editor no se la llevan al moverse) */
    { const zA = HIELO.hasta - 0.3, zB = P7.z - R - 6, gS = new THREE.PlaneGeometry(2 * R + 70, zA - zB, 170, 230);   /* (más fino: seguía el relieve a saltos y el terreno asomaba en dientes de sierra) */   /* (más ancho: sin la nieve gris a los lados) */ gS.rotateX(-Math.PI / 2); const PS = gS.attributes.position; for (let i = 0; i < PS.count; i++) { const x = P7.x + PS.getX(i), z = (zA + zB) / 2 + PS.getZ(i); PS.setXYZ(i, x, Math.max(alturaTerreno(x, z), alturaTerreno(x, Math.min(z, HIELO.hasta - 0.3))) + 0.1, z); } gS.computeVertexNormals();   /* (empezaba sobre el lago, donde el terreno está a -60: bajaba en una lámina de 90 m en el límite) */ const gr = texGranoNieve().clone(); gr.needsUpdate = true; gr.repeat.set((2 * R + 70) / 3, (zA - zB) / 3); const mS = new THREE.MeshStandardMaterial({ color: 0xeef1f5, emissive: 0x262a31, roughness: 0.96, metalness: 0, bumpMap: gr, bumpScale: 0.04 });   /* (nieve, no hielo liso: se veía como una mancha cian, sin sombras) */   /* (hielo liso, sin la textura de placas: se veía a manchas bajo la nieve) */ const sueloCueva = new THREE.Mesh(gS, mS);   /* (el mismo hielo del lago, que no se rompe; desde el final del lago hasta la cueva) */   /* (sigue el relieve: de hielo, en toda la cueva y el pasillo) */ sueloCueva.receiveShadow = true; sueloCueva.raycast = () => {}; sueloCueva.material.polygonOffset = true; sueloCueva.material.polygonOffsetFactor = -1; void sueloCueva; }   /* (quitado: el terreno, más tosco, asomaba por él en manchas poligonales; ahora es el propio terreno, teñido) */   // (suelo de hielo, que no se rompe)

  }
  /* (la ruina alta de la cueva del editor, quitada) */   // (a su proporción, grande)
}
// En las dunas de los pozos, a los lados: rocas y paños de acantilado cortados (en sección), de perímetro.
{ const rP = generador(6464);
  for (let z = DUNAS2.desde - 8; z > DUNAS2.hasta + 4; z -= 26 + rP() * 8) for (const lado of [-1, 1]) {
    const x = caminoX(z) + lado * (24 + rP() * 5), s0 = alturaTerreno(x, z);
    encajar(gAcantilado, x, s0 - 6, z, 30, 14 + rP() * 8, 8, -lado * Math.PI / 2 + (rP() - 0.5) * 0.3).traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.suelo = true; } });
    for (let k = 0; k < 3; k++) { const xr = x - lado * (5 + rP() * 4), zr = z + (rP() - 0.5) * 18; enterrar(kitRocas[1 + Math.floor(rP() * 4)], xr, zr, 1 + rP() * 2.5, rP() * 6, 0.25); }
  } }
// Bolas de piedra que bajan rodando por la escalera: hay que saltarlas.
const bolas = [0, 1].map(i => {
  const R = 1.1, g = encajar(gEsfera, 0, 0, 0, 2 * R, 2 * R, 2 * R), d = g.children[0], giro = new THREE.Group();   // (se saltan)
  g.remove(d); d.position.y -= R; giro.add(d); giro.position.y = R; g.add(giro); g.visible = false;   // (gira sobre su centro)
  return { g, giro, R, t: -i * 3.6 };
});
// La altura de la escalera en una z (la de su rampa).
const rampaY = z => { const t = clamp((ACANT.pie + 0.6 - z) / (ACANT.pie + 0.6 - ACANT.cima + 0.4), 0, 1), cx = caminoX(ACANT.cima); return lerp(alturaTerreno(cx, ACANT.pie + 17), alturaTerreno(cx + 8, ACANT.cima - 6), t); };
let arrastre = 0; const _espOnda = new THREE.Vector3();
// La niebla que levanta la onda: un anillo de bocanadas que se abre con ella.
const nieblaOnda = Array.from({ length: 14 }, () => { const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, color: 0xe8eef8, transparent: true, opacity: 0, depthWrite: false, fog: false })); n.raycast = () => {}; n.visible = false; scene.add(n); return n; });
// La esfera guía: hasta encontrar el bastón, una luz con estela va por delante por donde hay que ir (salta
// sobre las pilastras por su paso, baja bajo los pasos bajos); de vez en cuando vuelve, rodea a Blizzard y
// sigue; al final se funde con el bastón.
const guia = (() => {
  // Una cinta continua como la del viento mágico (borde marcado, centro suave), afilada en los dos extremos.
  const N = 20, geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
  const uv = new Float32Array(N * 4), idx = []; for (let i = 0; i < N; i++) { uv.set([i / (N - 1), 0, i / (N - 1), 1], i * 4); } for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const luz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  luz.frustumCulled = false; luz.renderOrder = 3; luz.visible = false; luz.raycast = () => {}; scene.add(luz);
  const cola = Array.from({ length: N }, () => ({ p: new THREE.Vector3() }));
  return { luz, cola, quieto: 0, z: null, modo: "vuelta", t: 0, reloj: 0, paso: 0, p: new THREE.Vector3(), y: 0, fin: 0 };
})();
function fueraDeGeometria(p) {   // aparta un punto de lo que choca: por encima si es bajo, a un lado si es alto; y nunca bajo el suelo
  for (const c of colisiones) { if (c.rampa || c.soloSuelo || Math.abs(c.z - p.z) > c.r + 1 || Math.abs(c.x - p.x) > c.r + 1) continue;
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), R = c.r + 0.45; if (d >= R || (c.bajo !== undefined && p.y < c.bajo - 0.3) || p.y > c.techo + 0.35) continue;
    if (c.techo < p.y + 1.6) p.y = c.techo + 0.4; else if (d > 1e-3) { p.x = c.x + dx / d * R; p.z = c.z + dz / d * R; } }
  const s = alturaSuelo(p.x, p.z); if (s > -5 && p.y < s + 0.35) p.y = s + 0.35;
}
function puntoGuia(z, out) {
  let x = caminoX(z), dy = 0;
  ZONA_PILASTRAS.forEach((zp, i) => { const k = 1 - suave(1.5, 5, Math.abs(z - zp)); x += PASO_SALTO[i] * k; dy += 1.8 * (1 - suave(0, 2.4, Math.abs(z - zp))); });
  for (const za of ZONA_AGACHARSE) dy -= 0.75 * (1 - suave(0.8, 3, Math.abs(z - za)));
  const s0 = alturaSuelo(x, z); if (s0 > -5) guia.y = s0;
  return out.set(x, guia.y + 1.2 + dy, z);
}
const _gp = new THREE.Vector3();
function moverGuia(dt) {
  const G = guia, activa = !tieneBaston && estado === "juego" && !rescate && G.fin < 1;
  if (!activa && G.fin === 0) { G.luz.visible = false; if (!tieneBaston && G.z === null) return; }
  if (G.z === null) { G.z = pos.z - 2; puntoGuia(G.z, G.p); G.p.set(pos.x + 0.75, pos.y + 0.45, pos.z); for (const c of G.cola) c.p.copy(G.p); }   // (la cinta empieza recogida en un punto)
  G.reloj += dt;
  const bast = baston.userData.luz.getWorldPosition(_gp.clone()), llega = G.z <= PLATAFORMA.z + 2;
  if (G.modo === "huella") {                                      // una vuelta por dentro de una huella
    G.t += dt; const H2 = huellasGigantes()[1], a = G.t * 3.2, y = alturaTerreno(H2.x, H2.z) + 0.35;
    G.p.lerp(_gp.set(H2.x + Math.cos(a) * 1.2, y, H2.z + Math.sin(a) * 1.2), 1 - Math.exp(-dt * 6));
    if (G.t > 2.2) { G.modo = "guia"; G.t = 0; G.z = H2.z - 1; }
  } else if (G.modo === "vuelta") {                                       // rodea a Blizzard y sigue
    G.t += dt; const a = G.t * 3.2, objetivo = _gp.set(pos.x + Math.cos(a) * 0.75, pos.y + 0.45 + Math.min(1, G.t / 3.9) * 1.0, pos.z + Math.sin(a) * 0.75);   // (pegada a Blizzard: de las rodillas hacia arriba)
    G.p.lerp(objetivo, 1 - Math.exp(-dt * 5));
    if (G.t > 3.9) { G.modo = "guia"; G.t = 0; G.reloj = 0; G.quieto = 0; G.z = pos.z - 1; }   // (dos vueltas y luego, delante: que la sigan)
  } else {
    const delante = pos.z - G.z;                                   // lo que lleva de ventaja
    const H2 = huellasGigantes()[1];
    if (!G.huella && G.z < H2.z + 1 && Math.abs(pos.z - H2.z) < 9) { G.modo = "huella"; G.t = 0; G.huella = true; }
    // Si te quedas quieto un rato o te desvías, vuelve a rodearte y a guiarte.
    G.quieto = Math.hypot(vel.x, vel.z) < 0.3 ? G.quieto + dt : 0;
    const dB = Math.hypot(pos.x - bast.x, pos.z - bast.z), perdido = llega && dB > 9;   // (se ha pasado el bastón o se ha alejado de él)
    if ((!llega || perdido) && (G.quieto > 3 || Math.abs(pos.x - caminoX(pos.z)) > 5 || (!llega && delante > 14) || (perdido && G.p.distanceTo(pos) > 6))) { G.modo = "vuelta"; G.t = 0; }   // (siempre te viene a buscar si te paras, te desvías o te pasas)
    if (!llega && delante < 7) G.z -= dt * 4.2;
    const objetivo = llega ? (perdido ? _gp.set(bast.x - pos.x, 0, bast.z - pos.z).normalize().multiplyScalar(3.2).add(pos).setY(pos.y + 1.3) : bast) : puntoGuia(G.z, _gp);   // (perdido: se pone por delante, hacia el bastón, y te lleva)
    if (!llega) { objetivo.x += Math.sin(G.reloj * 2.6) * 0.6; objetivo.y += Math.sin(G.reloj * 5.2) * 0.12; }   // (avanza haciendo eses, como una serpiente)
    G.p.lerp(objetivo, 1 - Math.exp(-dt * (llega ? 2 : 6)));
    if (llega && G.p.distanceTo(bast) < 0.3 && Math.hypot(pos.x - bast.x, pos.z - bast.z) < 12) G.fin = Math.min(1, G.fin + dt * 1.5);   // se convierte en la espiral del bastón
  }
  if (G.fin === 0) fueraDeGeometria(G.p);   // (la luz guía nunca atraviesa rocas, pilares ni el suelo)
  const vis = !tieneBaston && estado !== "portada" && estado !== "intro" && G.fin < 1;
  if (!G.luz.material.map) { G.luz.material.map = espiral.material.map; G.luz.material.needsUpdate = true; }   // (la textura de la cinta del viento)
  G.luz.visible = vis; G.luz.material.opacity = 0.5 * (1 - G.fin);
  // La cinta: un punto nuevo en cuanto se mueve un poco (continua, sin huecos); los viejos se quedan atrás.
  G.paso += dt;
  if (G.cola[0].p.distanceToSquared(G.p) > 0.0225 || G.paso > 0.05) { G.paso = 0; for (let i = G.cola.length - 1; i > 0; i--) G.cola[i].p.copy(G.cola[i - 1].p); }   // (también con el tiempo: la cola se recoge despacio)
  G.cola[0].p.copy(G.p);
  const a = G.luz.geometry.attributes.position.array, n = G.cola.length;
  for (let i = 0; i < n; i++) {
    // Como la cinta del viento: de canto vertical, sin plegarse nunca; afilada en los dos extremos.
    const p = G.cola[i].p, t = i / (n - 1), w = 0.065 * Math.sin(Math.PI * Math.pow(t, 0.8));
    a.set([p.x, p.y - w, p.z, p.x, p.y + w, p.z], i * 6);
  }
  G.luz.geometry.attributes.position.needsUpdate = true;
}
// Chispas de luz por todo el recorrido (tras el bastón), cada unos 10 m: como la guía, algo más pequeñas, van de
// lado a lado haciendo eses. Al acercarse, Blizzard estira el brazo y el bastón las absorbe.
let chispas = null;   // (se crean al primer fotograma: usan el suelo, que se define más abajo)
// Siete chispas en cada tramo entre santuarios (del bastón a la cueva), dispersas a los lados del camino sin
// irse a los bordes; para que el santuario siguiente despierte hay que recogerlas todas (la barra de abajo).
const CHISPAS_TRAMO = 7;
const chispaEd = new Map();   // (las movidas u ocultas desde el editor)
let escenaLista = !!window.BLIZZARD_EDITOR, chispasHasta = 0;
let especialAntes = null, especialDesde = 0;   // (para el arpegio: lo que ya estaba hecho al empezar no suena)   // (las chispas se colocan cuando ya están las piezas del editor: si no, alguna quedaba dentro de una roca)
const tramosChispas = () => { const P = [PLATAFORMA, PLATAFORMA2, PLATAFORMA3, PLATAFORMA4, PLATAFORMA5, PLATAFORMA6, PLATAFORMA7, ...(ZONA_NUEVA ? PLAT_MONT : [])];   /* (y entre los santuarios nuevos) */ return P.slice(0, -1).map((A, k) => [A.z - A.r - 5, P[k + 1].z + P[k + 1].r + 5]); };
let _texHaloCh = null;
const texHaloChispa = () => _texHaloCh || (_texHaloCh = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.16, "rgba(255,255,255,0.55)"); g.addColorStop(0.45, "rgba(255,255,255,0.17)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })());
const crearChispas = () => {
  const L = [], N = 14, rC = generador(7171);
  const centro = z => z < HIELO.desde && z > HIELO.hasta ? centroLago(z) : z <= HIELO.hasta && z > SIMA7.desde && caminoPasoX ? caminoPasoX(z) : caminoX(z), enPaso = z => z <= HIELO.hasta && z > SIMA7.desde;   /* (en el paso, el camino real: con el eje del valle quedaban junto a las paredes, tapadas por los bloques del muro) */
  const libreC = (x, z) => { const y = alturaSuelo(x, z); if (y < -5 || alturaSuelo(x + 1.2, z) < -5 || alturaSuelo(x - 1.2, z) < -5 || alturaSuelo(x, z + 1.2) < -5 || alturaSuelo(x, z - 1.2) < -5) return false;
    if (ARENAS.some(A => Math.abs(z - A.z) < A.largo / 2 + 1.8)) return false;   // (ni sobre las arenas que tragan)
    return !colisiones.some(c => !c.rampa && c.techo > y + 0.8 && Math.hypot(c.x - x, c.z - z) < c.r + 0.8); };
  tramosChispas().forEach(([zA, zB], k) => {
    const paso = (zA - zB) / CHISPAS_TRAMO;
    for (let i = 0; i < CHISPAS_TRAMO; i++) {
      let x = null, z = null;
      for (let t = 0; t < 30 && x === null; t++) { const zz = zA - paso * (i + 0.5) + (rC() - 0.5) * paso * (t < 15 ? 0.6 : 1), lado = (i + k) % 2 ? 1 : -1, d = t < 20 ? lado * (0.8 + rC() * 2.6) : (rC() - 0.5) * 2, xx = centro(zz) + d * (enPaso(zz) ? 0.45 : 1); if (libreC(xx, zz)) { x = xx; z = zz; } }
      if (x === null) { const z0 = zA - paso * (i + 0.5); z = z0; x = centro(z0);   // (sin sitio: el más cercano con suelo a lo largo del camino; en la escalera de las bolas o el lago se quedaba a 60 m bajo tierra)
        for (let dz = 2; dz < paso * 2; dz += 2) { const za = z0 + dz, zb = z0 - dz; if (za <= zA && libreC(centro(za), za)) { z = za; x = centro(za); break; } if (zb >= zB && libreC(centro(zb), zb)) { z = zb; x = centro(zb); break; } } }
      if (!libreC(x, z)) { let hecho = false; for (let dz = 0; dz < paso * 4 && !hecho; dz += 1.5) for (const sz of [-1, 1]) { if (hecho) break; for (const dx of [0, 2, -2, 4, -4, 7, -7, 10, -10]) { const zz = z + sz * dz, xx = centro(zz) + dx; if (libreC(xx, zz)) { x = xx; z = zz; hecho = true; break; } } } }   /* (nunca en el fondo de un abismo ni dentro de una pieza: la de la zona de acantilados quedaba oculta) */
      let y = alturaSuelo(x, z);
      if (z < PLATAFORMA6.z - 2 && z > SIMA7.desde) { const zc = zA - paso * (i + 0.5), ps = piedrasRuta.filter(h => h.tipo === "fija");   /* (de la onda a la cueva: en el centro del camino, a la vista; en la zona de las pilastras, encima de una piedra que no cae) */
        if (ps.length && zc <= ps[0].z + 1 && zc >= ps[ps.length - 1].z - 1) { const h = ps.reduce((a, c) => Math.abs(c.z - zc) < Math.abs(a.z - zc) ? c : a); x = h.x; z = h.z; y = h.top; }
        else if (zc < HIELO.desde + 2 && zc > HIELO.hasta) { z = zc; x = centroLago(zc); y = losasHielo.y0 ?? alturaSuelo(x, z); }
        else if (zc <= SIMA7.desde + 1 && zc > PLATAFORMA7.z + PLATAFORMA7.r) { z = zc; x = 0.9; y = sueloEn(x, z, 42).h; if (y < 0) y = 35; }   /* (sobre los puentes del editor) */
        else if (zc <= SIMA7.desde + 1 && bloquesPaso.length) { const g = bloquesPaso.reduce((a, c) => Math.abs(c.position.z - zc) < Math.abs(a.position.z - zc) ? c : a), cc = colisiones.find(c => c.plataforma && c.fija && Math.hypot(c.x - g.position.x, c.z - g.position.z) < 2.5); x = g.position.x; z = g.position.z; y = cc ? cc.techo : alturaSuelo(x, z); }   /* (sobre la sima: encima de una columna de salto) */
        else if (zc <= HIELO.hasta && caminoPasoX) { z = zc; x = caminoPasoX(zc); y = alturaTerreno(x, z); }
        else { z = zc; x = caminoX(zc); y = alturaSuelo(x, z); } }
      if (k === 5 && z <= HIELO.hasta && z > SIMA7.desde) {   /* (en el paso: si la tapa una roca, se aparta hacia el centro del camino) */
        const rc = new THREE.Raycaster(), tapada = (xx, yy) => { let n = 0; const o = new THREE.Vector3(xx, yy + 1.1, z); rc.far = 2.5; for (let a = 0; a < 8; a++) { rc.set(o, new THREE.Vector3(Math.sin(a * 0.785), 0, Math.cos(a * 0.785))); if (rc.intersectObjects(scene.children, true).some(i => i.object.visible && i.object.isMesh)) n++; } return n >= 2; };
        if (tapada(x, y)) { const sg = -Math.sign(x) || 1; for (const dx of [1.5, 3, 4.5, 6, 7.5, -1.5, -3, -4.5].map(d => d * sg)) { const xx = x + dx, yy = alturaTerreno(xx, z); if (libreC(xx, z) && !tapada(xx, yy)) { x = xx; y = yy; break; } } } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3));
      const uv = new Float32Array(N * 4), idx = []; for (let q = 0; q < N; q++) uv.set([q / (N - 1), 0, q / (N - 1), 1], q * 4); for (let q = 0; q < N - 1; q++) idx.push(q * 2, q * 2 + 1, q * 2 + 2, q * 2 + 1, q * 2 + 3, q * 2 + 2);
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.frustumCulled = false; m.renderOrder = 3; m.visible = false; m.raycast = () => {}; scene.add(m);
      let halo = null; {
        halo = []; for (let q = 0; q < 5; q++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHaloChispa(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.renderOrder = 4; s.visible = false; scene.add(s); halo.push(s); } }   /* (un resplandor a lo largo de toda la estela) */
      const luz = [[texHaloChispa(), THREE.AdditiveBlending, 1], [texHaloChispa(), THREE.AdditiveBlending, 2]].map(([map, blending, k], q) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, opacity: 0, depthWrite: false, blending, fog: false })); s.material.color.setScalar(k); s.renderOrder = 4 + q; s.visible = false; scene.add(s); return s; });   /* (el resplandor ancho y el núcleo, blancos) */
      const c = { halo, luz, id: "ch" + k + "_" + i, tramo: k, base: [x, y + 1.1, z], m, x, y: y + 1.1, z, t: rC() * 10, p: new THREE.Vector3(x, y + 1.1, z), cola: Array.from({ length: N }, () => new THREE.Vector3(x, y + 1.1, z)), paso: 0, abs: -1, oculta: false };
      L.push(c);
    }
  });
  for (const it of chispaEd.values()) aplicarChispaEd(it, L);
  for (const C of L) if (C.tramo < chispasHasta) C.abs = 1;
  return L;
};
function aplicarChispaEd(it, L = chispas) { if (!L) return; const C = L.find(c => c.id === it.id); if (!C) return; C.oculta = !!it.oculto;
  const p = it.p || C.base; if (p) { it = { p }; C.x = it.p[0]; C.y = it.p[1]; C.z = it.p[2]; C.p.set(C.x, C.y, C.z); for (const q of C.cola) q.copy(C.p); } }
// El tramo en el que se está (el siguiente santuario aún sin aprender) y lo recogido en él.
const tramoActual = () => ZONA_NUEVA && pos.z < PLATAFORMA7.z - PLATAFORMA7.r - 5 ? (pos.z > PLAT_MONT[0].z ? 6 : pos.z > PLAT_MONT[1].z ? 7 : 8) : !muevePiedras ? 0 : !abrePuertas ? 1 : !giraBloques ? 2 : !barre ? 3 : !onda ? 4 : 5;
function cuentaTramo(k) { if (!chispas) { if (!escenaLista) return [0, CHISPAS_TRAMO]; chispas = crearChispas(); } const L = chispas.filter(c => c.tramo === k && !c.oculta); return [L.filter(c => c.abs >= 0).length, L.length]; }
let avisoChispasT = 0;
function chispasListas(k) { const [n, t] = cuentaTramo(k); if (n >= t) return true;
  if (reloj - avisoChispasT > 5) { avisoChispasT = reloj; rotular(t - n === 1 ? tr("Falta una chispa. Recógela con magia.") : tr("Faltan chispas. Recógelas con magia.") + " (" + (t - n) + ")", 3); } return false; }
// La chispa a tiro (para recogerla con la magia): la más cercana, a unos pasos.
function chispaCerca() { if (!chispas || !tieneBaston) return null; let m = null, dm = 3.6;
  for (const C of chispas) { if (C.abs >= 0 || C.oculta || Math.abs(C.z - pos.z) > 5) continue; const d = Math.hypot(pos.x - C.p.x, pos.z - C.p.z); if (d < dm && Math.abs(pos.y + 1 - C.p.y) < 2.5) { dm = d; m = C; } } return m; }
function absorberChispa(C) { if (C.tramo >= 6) { capaE.max = Math.min(9, capaE.max + 0.34); capaE.e = Math.min(capaE.max, capaE.e + 1); }   /* (en la zona nueva, cada chispa completa la capa) */ luzChispa = 1.6; fx.acude(C.p.x, C.p.y, C.p.z, 26, 0.5, 0.7, 0.16); fx.luz(C.p.x, C.p.y, C.p.z, 16, 1.8, 0.13); musica.arpegio(cuentaTramo(C.tramo)[0]); C.abs = 0; rumbo = Math.atan2(C.p.x - pos.x, C.p.z - pos.z); vel.set(0, 0, 0); estado = "empujando"; gesto = 0.6; musica.viento(0.18, 1.5); }   // (estira el brazo hacia ella)
const barraChispas = (() => { const d = document.createElement("div"); d.id = "barraChispas"; d.setAttribute("aria-hidden", "true"); d.appendChild(document.createElement("i")); document.body.appendChild(d); return d; })();
let avisoRecoger = false;
function moverChispas(dt) {
  if (!chispas) { if (!escenaLista) return; chispas = crearChispas(); }
  if (!avisoRecoger && tieneBaston && estado === "juego" && chispas.some(C => C.abs < 0 && !C.oculta && Math.hypot(C.x - pos.x, C.z - pos.z) < 12)) { avisoRecoger = true; rotular(tactil ? tr("Recoge las chispas:\nacércate a una y pulsa ◇.") : tr("Recoge las chispas:\nacércate a una y pulsa E."), 5); }   // (la primera vez que hay una cerca)
  { const k = tramoActual(), [n, t] = cuentaTramo(k), ver = tieneBaston && estado !== "portada" && estado !== "intro" && t > 0;
    barraChispas.classList.toggle("ver", ver); barraChispas.firstChild.style.width = (t ? n / t * 100 : 0) + "%";
    if (barraChispas._n !== undefined && n > barraChispas._n && ver) { barraChispas.classList.remove("pulso"); void barraChispas.offsetWidth; barraChispas.classList.add("pulso"); clearTimeout(barraChispas._t); barraChispas._t = setTimeout(() => barraChispas.classList.remove("pulso"), 750); }
    barraChispas._n = n; }
  for (const C of chispas) {
    if (!tieneBaston || C.oculta || C.abs >= 1 || Math.abs(C.z - pos.z) > 70) { C.m.visible = false; for (const s of C.luz) s.visible = false; if (C.halo) for (const s of C.halo) s.visible = false; continue; }   // (solo cuando ya se tiene el bastón)
    if (!C.m.material.map) { C.m.material.map = espiral.material.map; C.m.material.needsUpdate = true; }
    if (!C.alza && nieveViva) { C.alza = true; const g = nieveViva.gruesoNieve(C.x, C.z); C.y += g; }   /* (por encima de la nieve acumulada) */
    C.t += dt; C.m.visible = estado !== "portada" && estado !== "intro";
    if (C.abs < 0 && !C.aviso && !rescate && pos.z < C.z - 4 && pos.z > C.z - 14 && Math.abs(pos.x - C.x) < 14) { C.aviso = true; musica.disonante(); }   // (te la has dejado atrás: aviso)
    if (C.abs < 0) {
      // De lado a lado, haciendo eses (como la guía), en su sitio.
      C.p.set(C.x + Math.sin(C.t * 1.3) * 1.1 + Math.sin(C.t * 2.6) * 0.35, C.y + Math.sin(C.t * 5.2) * 0.12 + Math.sin(C.t * 0.9) * 0.15, C.z + Math.sin(C.t * 0.7) * 0.5);

    } else {
      // Absorbida: vuela a la punta del bastón, encogiéndose.
      C.abs = Math.min(1, C.abs + dt / 0.6); const punta = baston.userData.luz.getWorldPosition(_gp);
      C.p.lerp(punta, 1 - Math.exp(-dt * 9));
    }
    C.paso += dt;
    if (C.cola[0].distanceToSquared(C.p) > 0.02 || C.paso > 0.05) { C.paso = 0; for (let i = C.cola.length - 1; i > 0; i--) C.cola[i].copy(C.cola[i - 1]); }
    C.cola[0].copy(C.p);
    const a = C.m.geometry.attributes.position.array, n = C.cola.length, k = C.abs < 0 ? 1 : 1 - C.abs;
    for (let i = 0; i < n; i++) { const p = C.cola[i], w = 0.07 * k * Math.sin(Math.PI * Math.pow(i / (n - 1), 0.8)); a.set([p.x, p.y - w, p.z, p.x, p.y + w, p.z], i * 6); }
    C.m.geometry.attributes.position.needsUpdate = true; C.m.material.opacity = 0.95 * k;   // (algo más brillantes)
    { const la = 0.9 + 0.1 * Math.sin(reloj * 3 + C.t), v = C.m.visible && k > 0.02; C.luz[0].scale.setScalar((1.9 + 0.2 * Math.sin(reloj * 2.2 + C.t)) * (0.4 + 0.6 * k)); C.luz[1].scale.setScalar(0.2 * la * (0.5 + 0.5 * k)); C.luz[0].material.opacity = 0.42 * k * la; C.luz[1].material.opacity = Math.min(1, k * 1.5); for (const s of C.luz) { s.visible = v; s.position.copy(C.p); } }
    if (C.halo) C.halo.forEach((s, q) => { const i = Math.round(q / (C.halo.length - 1) * (C.cola.length - 1)), f = 1 - q / C.halo.length * 0.5; s.visible = C.m.visible && k > 0.02; s.position.copy(C.cola[i]); s.material.opacity = 0.34 * k * f * (0.8 + 0.2 * Math.sin(reloj * 3 + C.t + q)); s.scale.setScalar(0.75 * f + 0.12 * Math.sin(reloj * 2.2 + C.t + q)); });   /* (un resplandor suave que late) */
  }
}
let relojMov = 0, seguroHielo = null; const _cH = new THREE.Color();
// Los hexágonos que se mueven o caen, y las losas de hielo que se quiebran.
function moverZonas(dt) {
  relojMov += dt;
  moverRuedasAbismo(dt);
  moverNieblasEd(dt);
  for (const G of golemsEd) {   // golems: andan 3 m adelante y atrás por su sitio, girándose; si tocan a Blizzard, lo empujan
    if (Math.abs(G.z0 - pos.z) > 80) continue;
    G.t += dt; const L = 3, w = 0.42, s = Math.sin(G.t * w), v = Math.cos(G.t * w) * w * L, f = new THREE.Vector3(Math.sin(G.giro0), 0, Math.cos(G.giro0));
    G.g.position.x = G.x0 + f.x * s * L; G.g.position.z = G.z0 + f.z * s * L; G.col.x = G.g.position.x; G.col.z = G.g.position.z;
    const objetivo = v >= 0 ? G.giro0 : G.giro0 + Math.PI; G.mira = lerpAngulo(G.mira, objetivo, 1 - Math.exp(-dt * 3)); G.g.rotation.y = G.mira;
    const ud = G.g.userData.golem; ud.andar.timeScale = clamp(Math.abs(v) / (w * L) * 1.1, 0.25, 1.1); ud.mix.update(dt);
    G.golpeT = Math.max(0, G.golpeT - dt);
    const dx = pos.x - G.col.x, dz = pos.z - G.col.z, d = Math.hypot(dx, dz);
    if (!rescate && d < G.col.r + 0.45 && pos.y < G.col.techo && G.golpeT <= 0) { const nx = dx / (d || 1), nz = dz / (d || 1); pos.x = G.col.x + nx * (G.col.r + 0.5); pos.z = G.col.z + nz * (G.col.r + 0.5); vel.x = nx * 8; vel.z = nz * 8; vel.y = Math.max(vel.y, 3.5); enSuelo = false; G.golpeT = 0.6; musica.rocas(0.45); }   // (el empujón)
  }
  moverPaseantes(dt); moverEsferas(dt); moverMurosYAspas(dt); moverGolemP7(dt); moverGolemsIsla(dt); moverGolemPuerta(dt); moverGolemsPozos(dt); moverMontes(dt); moverZonaNueva(dt); moverRodantesCem(dt); barreraSima4Paso(); moverCuevaA(dt);
  for (const W of rodantesEd) {   // ruedas del editor: van y vienen rodando de un lado al otro del paso
    const k = 0.5 - 0.5 * Math.cos(relojMov * 0.55 + W.fase), x = lerp(W.x0, 2 * W.cx - W.x0, k), d = x - W.x; W.x = x;
    W.g.position.x = x; W.g.rotation.z -= d / Math.max(0.5, W.R); W.col.x = x;
    const dz = pos.z - W.g.position.z, dx = pos.x - x; if (!rescate && Math.abs(dz) < W.col.r + 0.6 && Math.abs(dx) < W.R * 0.9 && pos.y < W.g.position.y + W.R * 0.4) { pos.x += Math.sign(d || 1) * Math.abs(d) * 1.2; vel.x = Math.sign(d) * 3; }   /* (te arrastra si te pilla) */
  }
  let sonHex = 0;
  for (const M of movHex) {
    const sobre = !rescate && enSuelo && Math.hypot(pos.x - M.x, pos.z - M.z) < M.col.r && Math.abs(pos.y - M.top) < 0.45;
    if (M.tipo === "fija") continue;
    if (M.tipo === "sube") {   // (sube y baja, a ratos deprisa y a ratos despacio)
      const f = 0.5 - 0.5 * Math.cos(relojMov * M.w + 1.3 * Math.sin(relojMov * M.w * 0.41 + M.ph) + M.ph), nuevo = M.base + M.A * f, d = nuevo - M.top;
      if (dt > 0) sonHex = Math.max(sonHex, clamp(Math.abs(d) / dt / 2.2, 0, 1) * clamp(1 - Math.hypot(M.x - pos.x, M.z - pos.z) / 24, 0, 1));   // (suenan según lo deprisa que van y lo cerca)
      M.top = nuevo; M.col.techo = nuevo; if (sobre) pos.y += d; M.m.position.y = nuevo + M.off; continue;
    }
    if (M.fuera > 0) { M.fuera -= dt; if (M.fuera <= 0) { if (Math.hypot(pos.x - M.x, pos.z - M.z) < 3) M.fuera = 0.5; else { M.dy = 0; M.vy = 0; M.t = 0; colisiones.push(M.col); M.m.visible = true; if (M.hoyo) M.hoyo.visible = false; M.m.position.set(M.x, M.top + M.off, M.z); } } continue; }
    if (M.t > 0 || sobre) {   // (al pisarlo tiembla y cae)
      M.t += dt;
      if (M.t < 1.1) M.m.position.x = M.x + (Math.random() - 0.5) * 0.1 * (0.5 + M.t);   // (tiembla algo más de un segundo: da tiempo a saltar)
      else { if (M.vy === 0) { musica.rocas(0.45); const i = colisiones.indexOf(M.col); if (i >= 0) colisiones.splice(i, 1); if (!M.hoyo) { const rr = M.col.r * 1.2, g = new THREE.CylinderGeometry(rr, rr * 0.8, 7, 9, 6, true), P = g.attributes.position, c = new Float32Array(P.count * 3), arriba = new THREE.Color(0xb7c4d6), abajo = new THREE.Color(0x3a4558), k = new THREE.Color();   // (un pozo: la pared se oscurece al bajar)
          for (let i = 0; i < P.count; i++) { k.lerpColors(abajo, arriba, Math.pow((P.getY(i) + 3.5) / 7, 1.6)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3));
          M.hoyo = new THREE.Group(); const pared = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })); pared.position.y = -3.5; const fondo = new THREE.Mesh(new THREE.CircleGeometry(rr * 0.8, 9), new THREE.MeshBasicMaterial({ color: 0x3a4558 })); fondo.rotation.x = -Math.PI / 2; fondo.position.y = -6.98;
          M.hoyo.add(pared, fondo); M.hoyo.position.set(M.x, alturaTerreno(M.x, M.z) + 0.05, M.z); M.hoyo.traverse(o => o.raycast = () => {}); scene.add(M.hoyo); } M.hoyo.visible = true; if (Math.hypot(pos.x - M.x, pos.z - M.z) < M.col.r * 0.75 && Math.abs(pos.y - M.top) < 0.6 && !rescate) { empezarRescate();   /* (solo si se está bien encima: por el borde, no te hunde) */ const z0 = PLATAFORMA6.z - 9; rescate.hacia = new THREE.Vector3(caminoX(z0), alturaTerreno(caminoX(z0), z0) + 0.6, z0); rescate.pozo = M; rescate.pt = 0; efectoEspiral = 0; } }   /* (cae del todo: el viento te lleva al principio de los hexágonos) */ M.vy += 14 * dt; M.dy -= M.vy * dt; M.m.position.set(M.x, M.top + M.off + M.dy, M.z); if (M.dy < -30) { M.m.visible = false; M.fuera = 4; } }
    }
  }
  musica.bucle("hex", sonHex * 0.45, 0.85 + sonHex * 0.3);   // (las rocas que suben y bajan: volumen y tono según su movimiento)
  if (pos.z < HIELO.desde + 40 && pos.z > HIELO.hasta - 60) for (const B of brumaLago) {   // (la bruma se desliza; el polvo va a ráfagas y se posa)
    if (!B.polvo) { B.f += dt * 0.35; B.m.position.x += B.vx * dt; const cx0 = caminoX(B.m.position.z); if (B.m.position.x > cx0 + 38) B.m.position.x -= 76; if (B.m.position.x < cx0 - 38) B.m.position.x += 76; const v = 0.5 + 0.5 * Math.sin(B.f); B.aparta = Math.max(0, (B.aparta || 0) - dt); const ap = B.aparta > 0 ? Math.max(0, 1 - Math.min(1, (5 - B.aparta) * 3)) + Math.max(0, 1 - B.aparta) : 1, dz = Math.abs(B.m.position.z - pos.z), cerca = Math.min(1, dz / 5), dentro = suave(HIELO.desde + 6, HIELO.desde - 4, pos.z); B.m.material.opacity = (B.y0 - losasHielo.y0 < 0.7 ? 0.7 + 0.25 * v : 0.35 + 0.2 * v) * Math.min(1, ap) * (0.5 + 0.5 * cerca) * dentro * Math.max(0, 1 - Math.max(0, dz - 28) / 18); const sc = B.m.userData.sc * (1 + 0.12 * Math.sin(B.f * 1.3)); B.m.scale.set(sc * 1.7, B.m.userData.alto * (1 + 0.15 * Math.sin(B.f * 0.9)), 1);   /* (espesa y ondeante, solo ya en el lago) */ B.m.position.y = B.y0 + 0.35 * Math.sin(B.f * 0.7); }   // (de lado, tapando a ratos tobillos, rodillas o cintura)
    if (B.polvo) { B.f += dt; const r = Math.max(0, Math.sin(B.f * 0.7)); B.m.material.opacity = 0.5 * r * r * (B.aparta > 0 ? 0 : 1) * suave(HIELO.desde + 6, HIELO.desde - 4, pos.z); B.aparta = Math.max(0, (B.aparta || 0) - dt); B.m.position.x = B.x0 + Math.sin(B.f * 0.35) * 14; B.m.position.y = losasHielo.y0 + 0.1 + r * 0.9; }
  }
  { const N = nieblaLago; N.u.t.value += dt; N.aparta = Math.max(0, N.aparta - dt); N.u.ap.value = Math.min(1, N.aparta * 1.5) * Math.min(1, (3 - N.aparta) * 4); N.u.apT.value = 3 - N.aparta; N.u.color.value.copy(scene.fog.color); N.u.jug.value.copy(pos); NIEBLA_U.nieblaT.value = N.u.t.value;
    N.u.solDir.value.copy(SOL_DIR_HIELO).normalize(); N.u.solF.value = suave(HIELO.desde + 25, HIELO.desde - 5, pos.z) * Math.min(1, sol.intensity / 0.42);
    { const kL = suave(HIELO.desde + 18, HIELO.desde + 6, pos.z) * suave(HIELO.hasta - 10, HIELO.hasta + 2, pos.z), kP = pos.z < HIELO.hasta + 2 ? (1 - suave(HIELO.hasta - 10, HIELO.hasta + 2, pos.z)) * suave(-1528, -1517, pos.z) * 0 : 0, k = Math.max(kL, kP) * (1 - N.u.ap.value * (1 - suave(8, 26, Math.hypot(pos.x - N.u.centro.value.x, pos.z - N.u.centro.value.z)))); nieblaPersU.p.value.set(lerp(N.u.base.value, alturaTerreno(pos.x, pos.z), kP > kL ? 1 : 0), 0.54 + 0.05 * Math.sin(N.u.t.value * 1.9 + pos.x * 0.16 + pos.z * 0.05), kL > 0.001 && !murosHielo.some(M => M.roto && pos.z < M.z + 4) ? 1 : 0, suave(HIELO.desde + 20, HIELO.desde + 4, pos.z) * lerp(0.2 * suave(SIMA7.desde - 4, SIMA7.desde + 6, pos.z), 0.62, suave(HIELO.hasta - 4, HIELO.hasta + 6, pos.z)) * (murosHielo.some(M => M.roto && pos.z < M.z + 4) ? 0 : 1)   /* (en el lago, velado; en el paso, ligeramente; roto el muro de hielo, ya no) */); void k; nieblaPersU.c.value.copy(N.u.color.value).lerp(_blancoNiebla, 0.45); if (kP > kL) nieblaPersU.c.value.lerp(_nieveSueloPaso, 0.75);   /* (en el paso, los pies se funden con el tono de la nieve del suelo, no con un blanco que resalta) */
      if (!nieblaPersU.puesta) {   /* (siempre: si se empezaba en el paso sin pasar por el lago, la niebla del paso le hacía rayas) */ nieblaPersU.puesta = true; for (const o of [blizzard, baston, esclavina.malla, capaTela.malla]) if (o) nieblaEnPersonaje(o); } } NIEBLA_U.nieblaHueco.value.set(N.u.centro.value.x, N.u.centro.value.z, N.u.ap.value); }
  { const hz = suave(HIELO.desde + 25, HIELO.desde - 5, pos.z) * (pos.z > HIELO.hasta - 40 ? 1 : 0); coposBajos.visible = false;   /* (sin los copos bajos: se veían como puntos flotando) */ void hz;
    if (coposBajos.visible) { coposBajos.material.opacity = 0.85 * hz; const a = coposBajos.geometry.attributes.position.array, base = losasHielo.y0 || pos.y; coposBajos.position.set(pos.x, base, pos.z);
      for (let i = 0; i < a.length; i += 3) { a[i] -= (6 + (i % 7)) * dt; a[i + 1] += Math.sin(nieblaLago.u.t.value * 3 + i) * 0.4 * dt; a[i + 2] += Math.sin(i * 0.37) * 0.8 * dt;
        if (a[i] < -17) a[i] += 34; if (a[i + 1] < 0) a[i + 1] += 1.7; if (a[i + 1] > 1.7) a[i + 1] -= 1.7; }
      coposBajos.geometry.attributes.position.needsUpdate = true; } }
  if (!losasHielo.length || pos.z > HIELO.desde + 2 || pos.z < HIELO.hasta - 2) return;
  for (const T of losasHielo) {
    const sobre = !rescate && enSuelo && Math.hypot(pos.x - T.x, pos.z - T.z) < losasHielo.R * 0.95 && Math.abs(pos.y - T.top) < 0.45;
    if (T.tipo === "nieve") { if (sobre) seguroHielo = new THREE.Vector3(T.x, T.top + 0.05, T.z); continue; }
    if (T.fuera > 0) { T.fuera -= dt; if (T.fuera <= 0) { if (Math.hypot(pos.x - T.x, pos.z - T.z) < 3) T.fuera = 0.5; else { T.dy = 0; T.vy = 0; T.t = 0; T.arrastrada = false; if (T.hoyo) { T.hoyo.visible = false; T.hoyo = null; } T.im.setColorAt(T.i, _cH.setRGB(1, 1, 1)); T.im.instanceColor.needsUpdate = true; colisiones.push(T.col); hieloMatriz(T); } } continue; }
    if (T.cae) { T.vy += 14 * dt; T.dy -= T.vy * dt; if (T.dy < -30) { T.cae = false; T.fuera = 5; } continue; }
    if (T.salto && sobre) T.t = Math.max(T.t || 0, 1.36);   /* (el hielo de los saltos: se hunde en cuanto lo pisas) */
    if (T.rapida) { if (sobre || T.t > 0) T.t = (T.t || 0) + dt; } else if (sobre) T.t = (T.t || 0) + dt; else if (T.t) T.t = Math.max(0, T.t - dt * 0.4);   // (el de la carrera: pisado, se quiebra aunque sigas)
    if (T.t > 0.55 && !T.temblor && !grietasHielo.some(G => G.t >= 0 && Math.hypot(G.x - T.x, G.z - T.z) < 2.6)) { const G = grietasHielo.reduce((a, b) => (b.t < 0 || b.t > a.t) && a.t >= 0 ? b : a); G.t = 0; G.x = T.x; G.z = T.z; G.d.position.set(T.x, T.top + 0.03, T.z); G.d.rotation.z = Math.random() * 6; G.d.visible = true; }   // (se abre una grieta en estrella)
    if (T.t > 0.55) T.temblor = true;   /* (sin teñir ni mover la losa: no se marcan cuadrados) */   // (se agrieta: tiembla y se enturbia)
    else if (T.temblor) { T.temblor = false; T.im.setColorAt(T.i, _cH.setRGB(1, 1, 1)); T.im.instanceColor.needsUpdate = true; hieloMatriz(T); }
    if (T.t > 1.35) { if (!T.arrastrada) for (const O of losasHielo) if (O !== T && O.tipo === "hielo" && !O.cae && !(O.fuera > 0) && Math.hypot(O.x - T.x, O.z - T.z) < 2.3) { O.t = Math.max(O.t || 0, 1.3); O.arrastrada = true; }   /* (solo el anillo de al lado: sin cadena) */   // (se hunde la estrella entera)
      { let n = 0; for (const F of trozosHielo) if (F.t < 0 && n < 5) { n++; F.t = 0; F.g.visible = true; const a = n / 5 * 6.28 + Math.random() * 0.6; F.g.position.set(T.x + Math.cos(a) * 1.1, T.top - 0.1, T.z + Math.sin(a) * 1.1); F.g.rotation.set(0, Math.random() * 6, 0); F.giro.set(Math.sin(a) * 2.6, 0, -Math.cos(a) * 2.6); }   /* (se abren hacia fuera, como una flor) */ abrirHoyo(T); }   // (se parte en trozos que se ladean y se hunden)
      T.cae = true; T.temblor = false; if (!T.arrastrada) fx.nube(T.x, T.top + 0.05, T.z, 0.8, 8, 0.9); T.vy = 0; T.dy = 0; const i = colisiones.indexOf(T.col); if (i >= 0) colisiones.splice(i, 1); musica.viento(0.2, 1.4); musica.golpe(0.5); }   // (se quiebra)
  }
  for (const F of trozosHielo) if (F.t >= 0) { F.t += dt; if (F.t < 0.9) { F.g.rotation.x += F.giro.x * dt * (1 - F.t); F.g.rotation.z += F.giro.z * dt * (1 - F.t); } F.g.position.y -= dt * (0.15 + F.t * F.t * 0.7); if (F.t > 3.5) { F.t = -1; F.g.visible = false; } }
  for (const G of grietasHielo) if (G.t >= 0) { G.t += dt; G.d.material.opacity = 0.4 * Math.min(1, G.t * 3) * (G.t > 5 ? Math.max(0, 1 - (G.t - 5)) : 1); if (G.t > 6) { G.t = -1; G.d.visible = false; } }
  if (!rescate && pos.y < losasHielo.y0 - 1.6) { empezarRescate(); rescate.hacia = new THREE.Vector3(caminoX(HIELO.desde + 2), losasHielo.y0 + 0.05, HIELO.desde + 2); }   /* (si caes al agua, de vuelta al principio de la zona de hielo) */
}
function moverBolas(dt) {
  moverGuia(dt);
  moverChispas(dt);
  musica.niebla(suave(HEX_FIN + 20, HEX_FIN - 6, pos.z));
  musica.cancion(!tieneBaston ? 0 : pos.z < CUEVA_Z + 30 ? 7 : Math.min(tramoActual(), 5) + 1);
  // Momentos especiales (el bastón llega, un puzle resuelto, la puerta que se abre, las siete chispas del tramo): la nota con soplo.
  { const [n, t] = cuentaTramo(tramoActual()), ahora = [tieneBaston, puzle.resuelto, puzle.col4.t >= 0, puertaArcana.t >= 0, t > 0 && n >= t];
    if (especialAntes && reloj > especialDesde) for (let i = 0; i < ahora.length; i++) if (ahora[i] && !especialAntes[i]) { musica.especial(); break; }
    especialAntes = ahora; }   // (una canción por tramo entre santuarios; otra en la cueva)   // (el viento de fondo, desde que empieza la niebla hasta la cueva)
  moverZonas(dt);
  arrastre = Math.max(0, arrastre - dt);
  // La onda: con E mantenido (sin nada más), la magia se carga; al cabo de un instante, estalla en una gran
  // espiral que se abre y lo aparta todo; las pilastras de alrededor de su plataforma caen.
  if (onda && estado === "juego" && vueltaPlat < 0 && enSuelo && !llevando && teclas.has("KeyE") && !ondaSoltar && ondaT < 0 && !(giraAspas && aspaCerca())) {   /* (junto a una viga, E la gira: sin onda) */
    cargaOnda += dt; espiralEn = _espOnda.set(pos.x, pos.y + 0.9, pos.z); espiralTam = { r: 0.6 + cargaOnda * 0.5, alto: 1.6 }; efectoEspiral = Math.max(efectoEspiral, 0.4 + cargaOnda * 0.5);
    if (cargaOnda > 1.1) { ondaT = 0; ondaN++; cargaOnda = 0; ondaSoltar = true; ondaAlGolem(); ondaAGolemsIsla(); ondaAGolemPuerta(); ondaAGolemsPozos(); musica.viento(0.6, 0.5, 0.18); vel.set(0, 0, 0); estado = "empujando"; gesto = 1.0; }
  } else if (!teclas.has("KeyE")) { cargaOnda = 0; ondaSoltar = false; }   /* (una onda por pulsación: manteniendo E no se repite sola) */
  if (ondaT >= 0) {
    ondaT += dt; const r = 1 + ondaT * 14.5;
    espiralEn = _espOnda.set(pos.x, pos.y + 0.5, pos.z); espiralTam = { r, alto: 0.9 }; efectoEspiral = Math.max(efectoEspiral, 1.2 - ondaT * 0.6);
    nieblaLago.aparta = 3; nieblaLago.u.centro.value.copy(pos);   // (la onda aparta la niebla: se ve por dónde sigue el camino)
    for (const M of murosHielo) if (!M.roto && Math.hypot(M.x - pos.x, M.z - pos.z) < r + 1) romperMuro(M);   // (la onda rompe las paredes de hielo del túnel)
    for (const M of murosHielo) if (M.trozos) for (const q of [...M.trozos]) if (q.userData.quieto && q.userData.onda !== ondaN && (q.position.distanceTo(pos) < r + 8 || (!q.userData.peq && Math.hypot(M.x - pos.x, M.z - pos.z) < 18))) ondaTrozo(M, q);   /* (junto al muro, la onda rompe todos sus bloques grandes) */   /* (y la siguiente onda rompe más los trozos y los aparta) */
    for (const P of pilastrasOnda) if (P.t < 0 && (!P.runa || giraAspas) && Math.hypot(P.piv.position.x - pos.x, P.piv.position.z - pos.z) < r) { P.t = 0; if (P.cae) { musica.rocas(0.5); cascotes.romper(P.piv.position.x, P.piv.position.y + 0.6, P.piv.position.z, { n: 6, tam: 0.24, abre: 0.7 }); fx.nube(P.piv.position.x, P.piv.position.y + 0.3, P.piv.position.z, 1.2, 10, 0.8); } const i = P.cae ? colisiones.indexOf(P.col) : -1; if (i >= 0) colisiones.splice(i, 1); }
    for (let k = 0; k < nieblaOnda.length; k++) { const n = nieblaOnda[k], a = k / nieblaOnda.length * Math.PI * 2 + ondaT * 0.6; n.visible = true; n.position.set(pos.x + Math.cos(a) * r * 0.85, pos.y + 0.8, pos.z + Math.sin(a) * r * 0.85); n.scale.setScalar(3 + r * 0.5); n.material.opacity = 0.55 * (1 - suave(0.3, 1.6, ondaT)); }
    if (ondaT > 1.0) { ondaT = -1; for (const n of nieblaOnda) n.visible = false; }
  }
  for (const P of pilastrasOnda) if (P.t >= 0 && P.t < 1.4 + P.d) {   // caen hacia fuera, cada vez más deprisa
    P.t += dt; const f = clamp((P.t - P.d) / 1.3, 0, 1); P.piv.rotation.set(0, P.a, 0); P.piv.rotateX(P.ang * f * f); P.piv.rotateZ(P.tz * f);   // (las del paso quedan tumbadas como una rampa que baja; las demás, inclinadas)
    if (P.cae && P.t >= 1.3 + P.d && !P.rampa) { for (let q = 0.25; q <= 1; q += 0.25) { const x = P.piv.position.x + Math.sin(P.a) * P.h * q, z = P.piv.position.z + Math.cos(P.a) * P.h * q, y = Math.max(alturaSuelo(x, z), P.piv.position.y - 1.5); fx.nube(x, y + 0.2, z, 1.6, 9, 1); if (q === 0.75) cascotes.romper(x, y + 0.6, z, { n: 9, tam: 0.3, abre: 1.4 }); }   /* (levanta nieve y suelta cascotes) */   /* tumbada: la rampa va por lo alto de su malla (medido con rayos), solo entre sus extremos */
      const dir = new THREE.Vector3(Math.sin(P.a), 0, Math.cos(P.a)), ray = new THREE.Raycaster(), hits = []; P.piv.updateMatrixWorld(true);
      for (let d = -1.5; d < P.h + 1.5; d += 0.2) { const o = P.piv.position.clone().addScaledVector(dir, d); o.y += 30; ray.set(o, new THREE.Vector3(0, -1, 0)); const g = ray.intersectObject(P.piv, true)[0]; if (g) hits.push(g.point); }
      if (hits.length > 1) { const A = hits[0].clone(), B = hits[hits.length - 1].clone(); A.y = hits[0].y; for (const q of hits) { const t = q.distanceTo(A) / Math.max(0.01, A.distanceTo(B)); const yl = lerp(A.y, B.y, t); if (q.y > yl) { const k = q.y - yl; A.y += k; B.y += k; } }   /* (la recta que pasa por encima de todo lo medido) */
        P.rampa = { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, r: P.h / 2 + 1, techo: Math.max(A.y, B.y), rampa: { a: A, b: B, ancho: P.anchoRampa || P.w * 0.42, corta: true } }; colisiones.push(P.rampa); } else P.rampa = true; }
  }
  const cx = caminoX(ACANT.cima), largo = ACANT.pie - ACANT.cima;
  { let v = 0; for (const b of bolas) if (b.g.visible) v = Math.max(v, clamp(1 - b.g.position.distanceTo(pos) / 32, 0, 1)); musica.bucle("bolas", v * v * 0.6); }   // (las bolas suenan mientras ruedan, más cuanto más cerca)
  for (const b of bolas) {
    { const ic = colisiones.indexOf(b.col); if (ic >= 0) colisiones.splice(ic, 1); }   // (su cuerpo: solo mientras rueda)
    if (pos.z > ACANT.pie + 1.5 || pos.z < ACANT.cima - 3) { b.g.visible = false; b.t = -0.5 - bolas.indexOf(b) * 3.6; continue; }   // (solo pasado el puente, mientras se sube la escalera: arriba no ruedan ni suenan)
    b.t += dt; if (b.t < 0) { b.g.visible = false; continue; }
    const z = ACANT.cima - 0.5 + b.t * 5.5; if (z > ACANT.pie + 0.5) { b.t = -1e9; b.g.visible = false; continue; }   // (solo dos: pasan una vez cada una)   // (entre bola y bola, tiempo para subir un tramo)   // (al pie se deshace en la nieve)
    b.g.visible = true; const y = Math.max(alturaTerreno(cx, z), rampaY(z));
    b.g.position.set(cx, y, z); b.giro.rotation.x = b.t * 5.5 / b.R; b.col = b.col || { x: cx, z, r: b.R * 0.9, techo: 0 }; b.col.x = cx; b.col.z = z; b.col.techo = y + 2 * b.R; colisiones.push(b.col);
    if (!rescate && z < ACANT.pie - 0.4 && Math.hypot(pos.x - cx, pos.z - z) < b.R + 0.35 && pos.y < y + 0.55 * b.R && pos.y > y - 1.5) {   /* (al tocarla, por donde sea, el viento te devuelve) */ const h = new THREE.Vector3(cx, alturaTerreno(cx, ACANT.pie + 17) + 0.2, ACANT.pie + 0.5); rescate = { t: 0, desde: pos.clone(), hacia: h, dura: 2.6 }; bolas.forEach((o, i) => { o.t = -2.5 - i * 3.6; o.g.visible = false; }); vel.set(0, 0, 0); efectoEspiral = 2; musica.viento(0.35, 0.8); }   // (al pie de la escalera, con el viento; las bolas vuelven a salir)
    void largo;
  }
}
// Las huellas: el modelo del hoyo en la nieve (con su reborde), estirado a la forma de un pie.
const matHuella = new THREE.MeshStandardMaterial({ color: 0xc8d5ec, roughness: 1 });   // (azulada)   // (el tono de la nieve del suelo; el relieve lo da la luz)
if (false) for (const H of huellasGigantes()) {   /* (quitado: su anillo redondo con un taco cuadrado cantaba; ahora son hoyos en la propia nieve) */
  // El modelo tal cual (su textura, sin teñir ni recortar), redondo, a ras de la nieve.
  const d = gHuella.scene.clone(), caja = new THREE.Box3().setFromObject(d), t = caja.getSize(new THREE.Vector3()), g = new THREE.Group();
  d.scale.set(3.8 / t.x, 0.55 / t.y, 3.8 / t.z); d.position.set(-(caja.min.x + caja.max.x) / 2 * d.scale.x, -caja.min.y * d.scale.y, -(caja.min.z + caja.max.z) / 2 * d.scale.z);
  d.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.material = o.material.clone(); o.material.color.setRGB(0.88, 0.9, 0.94); o.material.userData.suelo = true; } }); g.add(d);   // (algo más oscuras y azuladas, como la nieve del suelo)
  g.position.set(H.x, alturaTerreno(H.x, H.z) + hoyoHuellas(H.x, H.z) - 0.53, H.z); g.rotation.y = Math.atan2(H.s, H.c); scene.add(g);   // (hundido: solo asoma el reborde)
}

// Al principio, a los lados del camino: rocas y piedras sueltas, dispersas, medio enterradas (lejos del
// paso, sin cerrarlo).
{ const rS = generador(2626);
  // (en grupos grandes: una roca mayor con dos o tres más a su lado; nada suelto y pequeño; libre alrededor del anillo tumbado)
  const anillo = [caminoX(-38), -38];
  for (let z = -8; z > ZONA_MIXTA[0]; z -= 8 + rS() * 6) {
    const lado = rS() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (8 + rS() * 7);
    if (Math.hypot(x - anillo[0], z - anillo[1]) < 9 || solapa(x, z, 3) || PLATAFORMAS.some(P => Math.hypot(x - P.x, z - P.z) < P.r + 4)) continue;
    for (let k = 0, n = 2 + Math.floor(rS() * 3); k < n; k++) {
      const a = k ? 1.8 + rS() * 2 : 3.5 + rS() * 2.5, an = rS() * 6.28, r = k ? 2.2 + rS() * 1.8 : 0;
      enterrar(kitRocas[2 + Math.floor(rS() * 3)], x + Math.cos(an) * r, z + Math.sin(an) * r, a, rS() * 6, 0.25);
    }
  } }


{
  const rndU = generador(7171);
  for (let z = DUNAS.desde - 18; z > DUNAS.hasta + 6; z -= 6 + rndU() * 7) {
    const lado = rndU() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (5 + rndU() * 16);
    if (solapa(x, z, 3)) continue;
    const k = rndU();
    // Bien enterradas: desde lo más bajo del suelo bajo ellas, y hundidas más de la mitad.
    if (k < 0.45) { const pieza = kitRuinas[Math.floor(rndU() * kitRuinas.length)], a = 3 + rndU() * 5; enterrar(pieza, x, z, a, rndU() * 6, 0.42 + rndU() * 0.15); }
    else if (k < 0.75) { const a = 2.5 + rndU() * 4; enterrar(kitRocas[2 + Math.floor(rndU() * 3)], x, z, a, rndU() * 6, 0.42); }
    else {                                                          // pilastra caída, medio enterrada
      const giro = rndU() * Math.PI, largo = 5 + rndU() * 6, g = 1 + rndU() * 0.8, y = alturaTerreno(x, z) - g * 0.3;
      const d = new THREE.Vector3(Math.cos(giro) * largo / 2, (rndU() - 0.3) * 1.5, Math.sin(giro) * largo / 2);
      // Cada extremo, hundido en el suelo que tiene debajo (uno asoma algo más que el otro).
      const e1 = new THREE.Vector3(x, 0, z).sub(d), e2 = new THREE.Vector3(x, 0, z).add(d);
      e1.y = alturaTerreno(e1.x, e1.z) - g * 0.35; e2.y = alturaTerreno(e2.x, e2.z) - g * 0.35 + Math.abs(d.y) * 0.6;
      pilarTallado(kitPilares[3 + Math.floor(rndU() * 3)], e1, e2, g, rndU() * 6);
      for (let t = -0.4; t <= 0.4; t += 0.2) colisiones.push({ x: x + d.x * 2 * t, z: z + d.z * 2 * t, r: g * 0.6, techo: y + g * 0.5, obj: pilarTallado.ultimo });
    }
  }
  // El templo hundido: pilastras muy altas, paralelas, inclinadas en diagonal, saliendo de una duna.
  const zt = -681, xt = caminoX(zt) + 16, dir = new THREE.Vector3(-0.55, 0.78, -0.3).normalize();
  // Más separadas, de tamaños muy distintos, repartidas por un área grande a la derecha del paso.
  for (let i = 0; i < 11; i++) {
    const x = xt - 4 + (i % 4) * (10 + rndU() * 5) + (rndU() - 0.5) * 4, z = zt + 18 - Math.floor(i / 4) * (14 + rndU() * 6) + (rndU() - 0.5) * 5;
    const largo = 12 + rndU() * 30, g = 3.2 + rndU() * 4;   // gruesas
    const pie = new THREE.Vector3(x, masBajoEn(x, z, g) - 5, z), cima = pie.clone().addScaledVector(dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), (rndU() - 0.5) * 0.25), largo);
    pilarTallado(kitPilares[3 + (i % 3)], pie, cima, g, rndU() * 6);
    colisiones.push({ x, z, r: g * 0.7, techo: pie.y + 10, obj: pilarTallado.ultimo });
    if (i % 3 === 0) { const rx = x + 3 + rndU() * 3, rz = z + (rndU() - 0.5) * 6, a = 3 + rndU() * 3; enterrar(kitRuinas[Math.floor(rndU() * kitRuinas.length)], rx, rz, a, rndU() * 6, 0.42); }
  }
  // Rocas sueltas y en grupos, de tamaños muy distintos, medio tragadas por la nieve: una grande con
  // otras menores alrededor, o unas pocas pequeñas juntas. Nunca en el paso.
  for (let z = DUNAS.desde - 12; z > DUNAS.hasta + 4; z -= 8 + rndU() * 8) {
    const lado = rndU() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (6 + rndU() * 30);
    if (solapa(x, z, 4)) continue;
    const grande = rndU() < 0.55, n = grande ? 2 + Math.floor(rndU() * 4) : 1 + Math.floor(rndU() * 3);
    for (let k = 0; k < n; k++) {
      const a = k === 0 && grande ? 3.5 + rndU() * 4.5 : 0.8 + rndU() * 2.2, ang = rndU() * 6.28, r = k === 0 ? 0 : 2 + rndU() * 4;
      const rx = x + Math.cos(ang) * r, rz = z + Math.sin(ang) * r;
      if (Math.abs(rx - caminoX(rz)) < 4) continue;
      enterrar(kitRocas[1 + Math.floor(rndU() * (kitRocas.length - 1))], rx, rz, a, rndU() * 6, 0.26 + rndU() * 0.16);
    }
  }
  // Por el centro, junto al paso: rocas bajas sueltas y en corrillos, apenas asomando de la nieve.
  for (let z = DUNAS.desde - 8; z > DUNAS.hasta + 4; z -= 4 + rndU() * 5) {
    const lado = rndU() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (2.6 + rndU() * 7);
    for (let k = 0, n = 1 + Math.floor(rndU() * 3); k < n; k++) {
      const a = 1 + rndU() * 1.6, rx = x + (rndU() - 0.5) * 2.5, rz = z + (rndU() - 0.5) * 2.5;
      if (Math.abs(rx - caminoX(rz)) < 2.4 || solapa(rx, rz, a * 0.4)) continue;
      enterrar(kitRocas[1 + Math.floor(rndU() * 3)], rx, rz, a, rndU() * 6, 0.16 + rndU() * 0.14);
    }
  }
  // A los lados, lejos del paso (en los extremos de las dunas): más rocas y grupos, a ambos lados.
  const rndE = generador(8383);
  for (let z = DUNAS.desde - 10; z > DUNAS.hasta + 4; z -= 7 + rndE() * 6) for (const lado of [-1, 1]) {
    const x = caminoX(z) + lado * (13 + rndE() * 16);
    if (solapa(x, z, 3.5)) continue;
    for (let k = 0, n = 1 + Math.floor(rndE() * 4); k < n; k++) {
      const a = k === 0 ? 2 + rndE() * 4 : 0.8 + rndE() * 1.8, ang = rndE() * 6.28, r = k === 0 ? 0 : 2 + rndE() * 3.5;
      const rx = x + Math.cos(ang) * r, rz = z + Math.sin(ang) * r;
      if (solapa(rx, rz, a * 0.4)) continue;
      enterrar(kitRocas[1 + Math.floor(rndE() * (kitRocas.length - 1))], rx, rz, a, rndE() * 6, 0.24 + rndE() * 0.16);
    }
  }
}

// ─── Dunas: el paisaje de las láminas ──────────────────────────────────────
// Un gran arco apuntado solo sobre una duna, una torre en ruinas con obeliscos en una loma lejana, un
// muro con arcadas medio enterrado, losas enormes inclinadas, monolitos sueltos y, a la izquierda del
// paso, un farallón de losas apiladas. Todo con nieve fina en lo alto, del mismo tono de piedra.
{
  const rnd = generador(5757), arriba = new THREE.Vector3(0, 1, 0);
  const pieza = (P, a, b, g, giro = 0) => pilarTallado(P, a, b, g, giro);
  const sueloEn = (x, z) => alturaTerreno(x, z);
  const choque = (x, z, r, alto) => colisiones.push({ x, z, r, techo: sueloEn(x, z) + alto, obj: pilarTallado.ultimo });
  // Losa: un bloque del kit con escala propia en cada eje (ancho, alto, grueso), girada e inclinada.
  const losa = (x, z, w, h, t, giro, incl, hundir = 0.4) => {
    const P = kitPilares[Math.floor(rnd() * 3)], g = new THREE.Group(), m = new THREE.Mesh(P.geo, nieveFina);
    m.position.copy(P.desplaza).add(new THREE.Vector3(0, -P.alto / 2, 0)); m.castShadow = m.receiveShadow = true; g.add(m);
    g.scale.set(w / P.ancho, h / P.alto, t / P.ancho); g.rotation.set(incl, giro, 0, "YXZ");
    // Apoyada en lo más bajo de su planta (en una duna el suelo cambia mucho bajo ella): nunca flota.
    // (también su inclinación: el pie se desplaza hacia un lado).
    const pie = -Math.sin(incl) * h / 2, px = x + Math.sin(giro) * pie, pz = z + Math.cos(giro) * pie;
    let bajo = sueloEn(x, z); for (let a = -1; a <= 1.01; a += 0.25) for (let b = -1; b <= 1.01; b += 0.5) for (const [qx, qz] of [[x, z], [px, pz]]) bajo = Math.min(bajo, sueloEn(qx + Math.cos(giro) * (w / 2 + 0.6) * a + Math.sin(giro) * (t / 2 + 0.6) * b, qz - Math.sin(giro) * (w / 2 + 0.6) * a + Math.cos(giro) * (t / 2 + 0.6) * b));
    g.position.set(x, bajo + h * (0.5 - hundir) - 0.4, z); scene.add(g); g.userData.tapa = true;
    if (Math.abs(x - caminoX(z)) < 16) { const ex = Math.cos(giro) * w / 2, ez = -Math.sin(giro) * w / 2;
      for (let k = -1; k <= 1; k += 0.5) colisiones.push({ x: x + ex * k, z: z + ez * k, r: Math.max(t, 1) * 0.8, techo: sueloEn(x, z) + h, obj: g }); }
    return g;
  };
  // Lo más bajo del suelo en un círculo de radio R (en la ladera de una duna, bajo un lado no hay suelo).
  const masBajo = masBajoEn;
  const obelisco = (x, z, alto, g) => { const y = sueloEn(x, z), b = masBajo(x, z, g * 0.8 + 0.5); pieza(kitPilares[3 + Math.floor(rnd() * 3)], new THREE.Vector3(x, b - 2.6, z), new THREE.Vector3(x + (rnd() - 0.5) * 0.6, y + alto, z + (rnd() - 0.5) * 0.6), g, rnd() * 6); if (Math.abs(x - caminoX(z)) < 16) choque(x, z, g * 0.5, alto); };

  // Donde estaba el gran arco (desde el paso se veía su mitad alta flotando): solo sus bloques caídos.
  {
    const z = -636, x = caminoX(z) + 13;
    // Bloques y obeliscos caídos a su alrededor.
    for (let k = 0; k < 4; k++) obelisco(x + (rnd() - 0.2) * 14, z + (rnd() - 0.5) * 12, 6 + rnd() * 8, 1.8 + rnd() * 1.2);   // el doble de grandes
  }
  // Torre en ruinas en una loma lejana, con obeliscos (lámina 1, al fondo).
  {
    const z = -706, x = caminoX(z) - 42, y = sueloEn(x, z);
    losa(x, z, 9, 22, 7, 0.3, 0.02, 0.22);
    losa(x + 3, z + 4, 4, 10, 4, 0.9, -0.04, 0.3);
    for (let k = 0; k < 6; k++) obelisco(x + (rnd() - 0.5) * 30, z + (rnd() - 0.5) * 24, 6 + rnd() * 9, 1.2 + rnd() * 0.8);
  }
  // Muro con arcadas medio enterrado, a la izquierda (lámina 1).
  {
    const z0 = -656, x0 = caminoX(z0) - 24, giro = Math.PI / 2 + 0.15, e = new THREE.Vector3(Math.cos(giro), 0, -Math.sin(giro));   // paralelo al paso, lejos de él
    for (let k = 0; k < 7; k++) {
      const p = new THREE.Vector3(x0, 0, z0).addScaledVector(e, k * 4.2), y = sueloEn(p.x, p.z), h = 3 + rnd() * 1.6 - (k === 0 || k === 6 ? 0 : rnd() * 0.8);
      pieza(kitPilares[k % 2 ? 0 : 2], new THREE.Vector3(p.x, masBajo(p.x, p.z, 1.3) - 2.4, p.z), new THREE.Vector3(p.x, y + h, p.z), 1.6, giro);
      if (k < 6 && rnd() < 0.8) { const q = p.clone().addScaledVector(e, 4.2); pieza(kitPilares[4], new THREE.Vector3(p.x, y + h - 0.4, p.z), new THREE.Vector3(q.x, sueloEn(q.x, q.z) + h - 0.4, q.z), 1.1, Math.PI / 2); }
    }
  }
  // Losas enormes inclinadas y monolitos sueltos (lámina 2), en todo el campo de dunas.
  for (let z = DUNAS.desde - 22; z > DUNAS.hasta + 10; z -= 14 + rnd() * 12) {
    const lado = rnd() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (12 + rnd() * 30);
    if (rnd() < 0.55) losa(x, z, 5 + rnd() * 9, 12 + rnd() * 16, 1.6 + rnd() * 1.6, rnd() * Math.PI, (rnd() - 0.5) * 0.35);
    else obelisco(x, z, 6 + rnd() * 10, 1.3 + rnd() * 1.4);
  }
  // Farallón de losas apiladas a la izquierda del paso (lámina 2): una pared escalonada e inclinada.
  for (let k = 0; k < 9; k++) {
    const z = -591 - k * 4.5 - rnd() * 1.5, x = caminoX(z) - 11 - rnd() * 2 - (k % 3) * 1.8;
    losa(x, z, 3.5 + rnd() * 2.5, 7 + rnd() * 7, 2.2 + rnd(), 1.4 + (rnd() - 0.5) * 0.3, -0.15 - rnd() * 0.12, 0.3);
  }
}

// Pequeñas formaciones de nieve sueltas, en grupos, a los lados del camino.
for (let i = 0; i < 34; i++) {
  const z = -26 - rndF() * (979 - 26), lado = rndF() < 0.5 ? -1 : 1, cx = caminoX(z) + lado * (3 + rndF() * 11);   // (979: hasta donde acababa antes el recorrido)
  if (PLATAFORMAS.some(P => Math.hypot(cx - P.x, z - P.z) < P.r + 3) || (z < CANON_DESDE + 2 && z > DESFILADERO.hasta - 2) || z > -100) continue;   // (al principio, nada pequeño)
  for (let k = 0, n = 2 + Math.floor(rndF() * 3); k < n; k++) {
    const x = cx + (rndF() - 0.5) * 4, zz = z + (rndF() - 0.5) * 4, w = 0.8 + rndF() * 2.2, h = alturaTerreno(x, zz);
    if (h > -1 && firme(x, zz, w / 2, h)) monton(kitRocas[1 + Math.floor(rndF() * (kitRocas.length - 1))], x, zz, w, 0.25 + rndF() * 0.55, rndF() * 6.28, h);
  }
}

// Tramos entre zonas: rocas y ruinas a los lados del camino, dejando libre el paso.
{
  const rndR = generador(2718);
  const tramos = [[TRAS(-114), TRAS(-123), 8], [GRIETA.z - 6, PRECIPICIO.desde + 5, 9], [PRECIPICIO.hasta - 4, RELLANO.z + 4, 8]];
  for (const [desde, hasta, n] of tramos) for (let i = 0; i < n; i++) {
    const z = lerp(desde, hasta, (i + rndR()) / n), lado = i % 2 ? 1 : -1; let x = caminoX(z) + lado * (4.5 + rndR() * 6.5);
    const ruina = rndR() < 0.45, kit = ruina ? kitRuinas : kitRocas;
    const pieza = distinta(kit, kit[Math.floor(rndR() * (ruina ? 5 : kit.length))], x, z);
    // Las pilastras de ruina en pie, el doble de altas (los bloques no): apartadas lo que crecen.
    const pilastra = ruina && kitRuinas.indexOf(pieza) >= 2, alto = (ruina ? 1 + rndR() * 2.2 : 0.6 + rndR() * 1.8) * (pilastra ? 3 : 1.5);
    if (pilastra) continue;                                      // (sin pilastras de ruina en pie: asomaban como un trozo suelto)
    if (PLATAFORMAS.some(P => Math.hypot(x - P.x, z - P.z) < P.r + 3) || solapa(x, z, pieza.radio * alto / pieza.alto * 0.85)) continue;
    colocar(pieza, x, z, alto, rndR() * Math.PI * 2, ruina ? 0.12 : 0.25);
    colisiones[colisiones.length - 1].r = pieza.radio * alto / pieza.alto * 0.85;
    if (rndR() < 0.35) monticulo(kitRocas[Math.floor(rndR() * kitRocas.length)], x + lado * 2.5, z + (rndR() - 0.5) * 3, 2.5 + rndR() * 2, 0.7 + rndR() * 0.8, rndR() * 6);
  }
}

// Desfiladero: las paredes del terreno se cubren de rocas grandes, con la base al nivel del paso.
// Tiene su propia semilla, para no mover lo que se coloca después.
const rndD = generador(1771);
const SUELO_DESF = alturaTerreno(caminoX(DESFILADERO.penascos), DESFILADERO.penascos);
for (const lado of [-1, 1]) for (let z = CANON_DESDE - 0.6; z > DESFILADERO.hasta - 0.6; z -= 1.5 + rndD() * 0.6) {
  // Pared recta de pilares tallados (sin falda de nieve en la base), de pie y juntos, con la nieve
  // fina en sus caras de arriba.
  const pieza = kitPilares[3 + Math.min(2, Math.floor(rndD() * 3))], alto = 6.5 + rndD() * 2.5, esc = alto / pieza.alto;
  const R = pieza.ancho / 2 * esc, x = caminoX(z) + lado * (anchoCanon(z) + R * 0.95);
  const giro = (lado > 0 ? 0 : Math.PI) + (rndD() - 0.5) * 0.3;
  // Las primeras, pegadas al desnivel, cortarían las rocas de su pared: no se ponen (la pared empieza atrás).
  if (z > RELLANO.z - 6) continue;
  colocar(pieza, x, z, alto, giro, 0.05, SUELO_DESF, false).children[0].material = nieveFina;
  colisiones[colisiones.length - 1].r = R * 0.9;                // la cara de la roca hace de pared: no se entra en ella
}
// Peñascos que cierran el paso. Son de hielo y roca: no se puede subir a ellos (su colisión
// llega más alto de lo que se ve), así que hay que apartarlos con el viento.
// Hueco que queda en la nieve donde estaba una roca levantada; de su tamaño, algo variado.
const matHueco = new THREE.MeshStandardMaterial({ map: texturaHueco(), color: TONO_NIEVE, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });
function dejarHueco(x, z, R) {
  const tam = R * 3.4 * (0.85 + Math.random() * 0.35), m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), matHueco);
  m.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2);
  m.position.set(x, alturaSuelo(x, z) + 0.03, z); m.receiveShadow = true; scene.add(m);
}
// Rocas de tamaños y formas distintas; a partir de cierto tamaño el viento ya no puede con ellas.
const ROCA_MOVIBLE = { alto: 2.6, ancho: 2.3 };
const _qRoca = new THREE.Quaternion(), _eRoca = new THREE.Euler();
// Gira la roca sobre el eje horizontal perpendicular a su avance (rodar o inclinarse).
const rodar = (p, ang) => { if (ang) { p.g.quaternion.premultiply(_qRoca.setFromAxisAngle(p.eje, ang)); p.rodado += ang; } };
// Del suelo al centro según cómo esté volcada: de pie, su alto; tumbada, su ancho.
const medioDe = p => lerp(p.alto0 / 2, p.R, Math.abs(Math.sin(p.rodado + p.volcada))) - 0.2;
const fijarEje = (p, x, z) => { const l = Math.hypot(x, z); if (l > 1e-3) { p.volcada = (p.volcada + p.rodado) % Math.PI; p.eje.set(z / l, 0, -x / l); p.rodado = 0; } };
const nuevoPenasco = (x, z, alto, ancho) => {
  // Todas son bloques de piedra tallada (los tres del kit de pilares); las grandes no se mueven.
  const movible = alto <= ROCA_MOVIBLE.alto && ancho <= ROCA_MOVIBLE.ancho, n = rndD();
  const pieza = distinta(kitPilares, kitPilares[Math.floor(n * 3)], x, z, 4);
  puestas.push({ pieza, x, z });
  const SUELO_DESF = alturaTerreno(x, z);
  // Con nieve encima (material propio: ver «Nieve al pie»).
  if (!pieza.matNevada) { pieza.matNevada = pieza.material.clone(); pieza.matNevada.userData.nevada = true; }
  const g = new THREE.Group(), m = new THREE.Mesh(pieza.geo, pieza.matNevada);
  m.position.copy(pieza.desplaza).add(new THREE.Vector3(0, -pieza.alto / 2, 0)); m.castShadow = m.receiveShadow = true;
  g.add(m); g.scale.set(ancho / (pieza.radio * 2), alto / pieza.alto, ancho / (pieza.radio * 2)); g.rotation.y = rndD() * Math.PI * 2;
  const medio = alto / 2 - 0.2;                                 // del suelo al centro de la roca
  g.position.set(x, SUELO_DESF + medio, z); scene.add(g);
  const col = { x, z, r: ancho / 2 * 1.02, techo: SUELO_DESF + alto + 1.6, deRoca: true };
  colisiones.push(col);
  return { g, col, alto, medio, R: ancho / 2, estado: "suelo", vy: 0, vx: 0, vz: 0, eje: new THREE.Vector3(1, 0, 0), rodado: 0, volcada: 0, alto0: alto, movible };
};
// Desfiladero: una roca grande que no se mueve y dos que sí.
const penascos = [[-1.6, -0.3, 3.3, 2.7], [0.55, 0.2, 2.3, 1.9], [2.1, 0.6, 1.8, 1.6]]
  .map(([dx, dz, alto, ancho]) => nuevoPenasco(caminoX(DESFILADERO.penascos) + dx, DESFILADERO.penascos + dz, alto, ancho));
// Anillo alrededor de la segunda plataforma, abierto solo hacia el rellano (por donde se llega). Mezcla
// de rocas grandes, que no se mueven, y pequeñas, que sí; hacia la salida, al menos una pequeña.
for (let k = 0, n = Math.round(Math.PI * 2 * ANILLO_R / 1.85); k < n; k++) {
  const a = Math.PI / 2 + (k + 0.5) / n * Math.PI * 2;
  if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.36) continue;   // la entrada
  const salida = Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))) < 0.2;
  const grande = !salida && rndD() < 0.45;
  const alto = grande ? 2.8 + rndD() * 0.9 : 1.5 + rndD() * 1.0, ancho = grande ? 2.4 + rndD() * 0.6 : 1.7 + rndD() * 0.5;
  penascos.push(nuevoPenasco(PLATAFORMA2.x + Math.cos(a) * ANILLO_R, PLATAFORMA2.z + Math.sin(a) * ANILLO_R, alto, ancho));
}

// ─── Túnel de los arcos ────────────────────────────────────────────────────
// Desfiladero estrecho bajo arcos de piedra en ruinas, muy grandes (lámina de los arcos), con un
// paso que obliga a todo lo aprendido: saltar una pilastra caída, agacharse bajo otra, cruzar una
// grieta por una pilastra tumbada, apartar las rocas de una puerta, saltar con el viento una pilastra
// gruesa y agacharse otra vez. Piezas del kit de pilares, con runas grabadas en las pilastras.
// Puerta arcana del túnel: con el viento se abre por la mitad y cada hoja se aparta a su lado.
const puertaArcana = { hojas: [], colisiones: [], t: -1, cintas: null }, puertaFinal = { hojas: [], colisiones: [], t: -1, cintas: null };
const BAJOS_TUNEL = [-345, -398];
const AVISOS_CANON = [
  { z: PUZLE_Z - 2, texto: "Rocas en el paso. Apártalas." },
  { z: GRIETA_C1.desde + 6, texto: "Una grieta. Corre y salta." },
  { z: TUMBADA_C + 5, texto: "Sáltala." },
  { z: BAJO_C + 5, texto: "Agáchate con C.", tactil: "Desliza abajo para agacharte." },
  { z: ESCALERA.desde + 5, texto: "Sube de piedra en piedra." },
  { z: GRIETA_C2.desde + 6, texto: "Muy ancha. Salta y usa el viento." },
  ...ARENAS.map(A => ({ z: A.z + 7, texto: "Nieve que se hunde.\n¡Sáltala corriendo!" })),
  { z: PLATAFORMA5.z + 8, texto: "Una columna de runas ante una sima.\nSube a la plataforma." },
  { z: DUNAS2.desde - 1, texto: "Nieve que se hunde por todas partes." },
];
const AVISOS_TUNEL = [
  { z: PLATAFORMA3.z + 9, texto: "Una puerta sellada.\nSube a la plataforma." },
  { z: ZANJA.desde + 6, texto: "Cruza por la pilastra." },
  { z: PUERTA_Z + 7, texto: "E alza las rocas.", tactil: "◇ alza las rocas." },
  { z: -385, texto: "Muy alta. Salta y usa el viento." },
  { z: QUIEBRA.desde + 2, texto: "Se rompe. ¡Corre y salta!" },
  { z: QUIEBRA2.desde + 2, texto: "Más separadas. ¡Salta rápido!" },
  ...AVISOS_CANON,
];
{
  const rndK = generador(5353);
  // El camino serpentea: cada arco y cada obstáculo, perpendicular al camino en su punto (más su giro).
  const desvio = z => -Math.atan(caminoX(z - 0.5) - caminoX(z + 0.5));
  const eje = giro => new THREE.Vector3(Math.cos(giro), 0, -Math.sin(giro));
  const sobre = (z, giro, t, y) => { const d = eje(giro + desvio(z)), cx = caminoX(z); return new THREE.Vector3(cx + d.x * t, alturaTerreno(cx, z) + y, z + d.z * t); };
  // Todas las piezas de los arcos, del mismo tono: sin la nieve de las caras de arriba (en las juntas
  // de pilastra, capitel y dovelas hacía un degradado blanco).
  const matArco = kitPilares[0].material.clone(); matArco.userData.arco = true; matArco.userData.polvo = 0.6;   // arriba, nieve espolvoreada a manchas
  // Arco: dos pilastras al pie de las paredes y la curva de dovelas encima (las que faltan, caídas).
  const arco = (z, span, alto, ancho, estado, giro) => {
    const R = span / 2, frente = new THREE.Vector3(Math.sin(giro + desvio(z)), 0, Math.cos(giro + desvio(z)));
    const altoDe = lado => (estado === "rotoIzq" && lado < 0) || (estado === "rotoDer" && lado > 0) || (estado === "solo" && lado > 0) ? alto * (0.45 + rndK() * 0.2) : alto;
    for (const lado of [-1, 1]) {
      // Pilastras algo más anchas, y de piezas distintas del kit (sin repetirse en fila).
      const h = altoDe(lado), pie = sobre(z, giro, lado * R, -1.5), ap = ancho * 1.18, pieza = kitPilares[3 + (Math.round(-z / 7) * 2 + (lado > 0 ? 1 : 0)) % 3];
      pilarTallado(pieza, pie, sobre(z, giro, lado * R, h), ap, rndK() * 6); pilarTallado.ultimo.children[0].material = matArco;
      colisiones.push({ x: pie.x, z: pie.z, r: ap * 0.55, techo: pie.y + 1.5 + h, obj: pilarTallado.ultimo });
      // Capitel: un bloque más ancho sobre la pilastra, donde apoya la primera dovela.
      if (h >= alto * 0.99) { const c = sobre(z, giro, lado * R, h - ancho * 0.25); pilarTallado(kitPilares[1], c, c.clone().add(new THREE.Vector3(0, ancho * 0.55, 0)), ancho * 1.28, rndK() * 0.3); pilarTallado.ultimo.children[0].material = matArco; }
      rndK();
      if (false) {
        const m = new THREE.Mesh(geoRuna, materialRuna(Math.floor(rndK() * RUNAS.length)));
        m.scale.setScalar(ancho * 0.55); m.position.copy(sobre(z, giro, lado * R, Math.min(h * 0.45, 3.4)).addScaledVector(frente, ancho * 0.52)); m.rotation.y = giro + desvio(z); scene.add(m);
      }
    }
    if (estado === "solo") return;
    const N = 5, arcoPt = a => sobre(z, giro, Math.cos(a) * R, alto + Math.sin(a) * R * 0.85);
    for (let k = 0; k < N; k++) {
      if ((estado === "rotoIzq" && k < 3) || (estado === "rotoDer" && k >= 2)) continue;
      const p0 = arcoPt(Math.PI - k * Math.PI / N), p1 = arcoPt(Math.PI - (k + 1) * Math.PI / N), m = p0.clone().lerp(p1, 0.5);
      const pa = m.clone().lerp(p0, 1.35), pb = m.clone().lerp(p1, 1.35);   // bien solapadas
      // La del extremo roto: se afila hacia fuera (más estrecha y con una punta aún más fina).
      const libre = (estado === "rotoDer" && k === 1) || (estado === "rotoIzq" && k === 3);
      if (libre) {
        const fijo = estado === "rotoDer" ? pa : pb, suelto = estado === "rotoDer" ? p1 : p0;
        pilarTallado(kitPilares[3 + (k % 2)], fijo, fijo.clone().lerp(suelto, 0.95), ancho * 0.92, rndK() * 0.4); pilarTallado.ultimo.children[0].material = matArco;
        const medio = fijo.clone().lerp(suelto, 0.7);
        pilarTallado(kitPilares[3 + ((k + 1) % 2)], medio, medio.clone().lerp(suelto, 1.9), ancho * 0.55, rndK() * 0.4); pilarTallado.ultimo.children[0].material = matArco;
      } else { pilarTallado(kitPilares[3 + (k % 2)], pa, pb, ancho * 1.08, rndK() * 0.4); pilarTallado.ultimo.children[0].material = matArco; }
    }
  };
  // Pilastra caída de pared a pared, en el suelo: se salta (o, si es gruesa, se salta con el viento).
  const tumbada = (z, grueso, giro) => {
    const a = sobre(z, giro, -9.5, grueso * 0.42), b = sobre(z, giro, 9.5, grueso * 0.42);
    pilarTallado(kitPilares[5], a, b, grueso, rndK() * 6);
    const g = pilarTallado.ultimo;
    for (let t = 0.3; t < 18.7; t += 0.45) { const q = a.clone().lerp(b, t / 19); colisiones.push({ x: q.x, z: q.z, r: grueso * 0.5, techo: q.y + grueso * 0.5, obj: g }); }
  };
  // Paso bajo, como los del principio: pilastra girada en planta y ladeada en alzado sobre dos bloques;
  // en el centro, altura de agacharse; los lados los cierra la retentiva.
  const bajo = (z, giro, sube, g, pieza) => {
    const libre = t => 1.3 + sube * t, eje = t => sobre(z, giro, t, libre(t) + g / 2);
    for (const t of [-4.6, 4.6]) {
      const p = sobre(z, giro, t, 0), alto = libre(t) + 0.25, b = kitPilares[t * sube > 0 ? 2 : 0];
      colocar(b, p.x, p.z, alto, giro + rndK(), 0.12, alturaTerreno(p.x, p.z), false).children[0].material = nieveFina;
      colisiones[colisiones.length - 1].r = b.ancho / 2 * alto / b.alto;
    }
    const a = eje(-5.4), c = eje(5.4);
    pilarTallado(pieza, a, c, g, rndK() * 6);
    for (let t = 0.25; t <= 10.55; t += 0.45) { const q = a.clone().lerp(c, t / 10.8); colisiones.push({ x: q.x, z: q.z, r: g * 0.55, techo: q.y + g / 2, bajo: q.y - g / 2 }); }
  };
  // Pasarela sobre la grieta: una pilastra tumbada a lo largo del camino, con los extremos enterrados.
  const pasarela = (zA, zB, ancho) => {
    const A = new THREE.Vector3(caminoX(zA), alturaTerreno(caminoX(zA), zA) + 0.05, zA), B = new THREE.Vector3(caminoX(zB), alturaTerreno(caminoX(zB), zB) + 0.05, zB);
    const dir = B.clone().sub(A).normalize(), baja = new THREE.Vector3(0, -ancho * 0.48, 0);
    pasosNevados.push({ A, B, ancho, piezas: [pilarTallado(kitPilares[5], A.clone().addScaledVector(dir, -1.5).add(baja), B.clone().addScaledVector(dir, 1.5).add(baja), ancho, Math.PI / 2)], ext: 0.8 });
    colisiones.push({ x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, r: A.distanceTo(B) / 2 + ancho, techo: Math.max(A.y, B.y), rampa: { a: A, b: B, ancho: ancho * 0.45 } });
  };
  // Bloque caído, algo ladeado, junto a las paredes.
  const caido = (z, dx, tam) => {
    const x = caminoX(z) + dx, pieza = kitPilares[Math.floor(rndK() * 3)];
    // Algo ladeado y bien hundido: ninguna esquina queda en el aire.
    const g = colocar(pieza, x, z, tam, rndK() * 6, 0.35, alturaTerreno(x, z), true);
    g.children[0].material = nieveFina; g.rotation.x = (rndK() - 0.5) * 0.24; g.rotation.z = (rndK() - 0.5) * 0.24;
    colisiones[colisiones.length - 1].r = pieza.ancho / 2 * tam / pieza.alto;
    if (rndK() < 0.5 && z > ARCOS.desde + 2) {                   // runa en la cara que mira al camino (en los arcos, ninguna)
      // (a media altura de lo que asoma: el bloque está hundido un tercio). Se prueban la cara que mira al
      // paso y la que mira a quien llega, a dos alturas; si en ninguna cabe entera, sin runa.
      const mat = materialRuna(Math.floor(rndK() * RUNAS.length)), y0 = alturaTerreno(x, z), s = Math.sign(dx);
      for (const [ddx, ddz] of [[s, 0], [0, -1], [s * 0.7, -0.7]]) for (const f of [0.24, 0.18]) if (!pilarTallado._runa && runaSobre(g, x - ddx * 6, y0 + tam * f, z - ddz * 6, ddx, ddz, tam * 0.28, mat)) pilarTallado._runa = true;
      pilarTallado._runa = false;
    }
  };

  // Arcos, de la entrada al anillo: muy grandes, con las pilastras al pie de las paredes.
  // Muchos arcos y seguidos (cada ~5 m), sin pisar los obstáculos, la grieta ni la plataforma.
  const listaArcos = [[-326, 9.5, 2.4, "entero", 0.04]];
  const libres = [-334, BAJOS_TUNEL[0], PUERTA_Z, -391, BAJOS_TUNEL[1]];
  for (let z = -329; z > RAMPA3.desde + RAMPA3.largo + 2; z -= 2.4 + rndK() * 0.8) {
    if (libres.some(o => Math.abs(z - o) < 2.6) || (z < ZANJA.desde + 3 && z > ZANJA.hasta - 3)) continue;
    const r = rndK(), estado = r < 0.45 ? "entero" : r < 0.65 ? "rotoIzq" : r < 0.85 ? "rotoDer" : "solo";
    listaArcos.push([z, 6.5 + rndK() * 2, 1.9 + rndK() * 0.5, estado, (rndK() - 0.5) * 0.18]);
  }
  listaArcos.push([PUERTA_ARCANA_Z, 15, 3.4, "entero", 0, 15]);
  for (const [z, alto, ancho, estado, giro, span = 9 + rndK() * 1.4] of listaArcos) {
    arco(z, span, alto, ancho, estado, giro);
    if (estado !== "entero") for (let i = 0; i < 2; i++) caido(z - 2 - rndK() * 3, (rndK() < 0.5 ? -1 : 1) * (5 + rndK() * 1.5), 1.2 + rndK());
  }
  // Junto al segundo arco, a la derecha: sillares caídos y una pilastra apoyada en la pared, en diagonal.
  caido(-343, 5.4, 2.2); caido(-345.5, 4.6, 1.6);
  pilarTallado(kitPilares[4], sobre(-344, 0, 4.4, -0.3), sobre(-348.5, 0, 7.8, 4.2), 1.9, 0.7);
  colisiones.push({ ...(p => ({ x: p.x, z: p.z }))(sobre(-344, 0, 4.6, 0)), r: 1.2, techo: alturaTerreno(caminoX(-344), -344) + 1.5 });
  // Bloque de piedra recto, de cara de arriba plana (donde se cae), con los cantos algo mordidos y la
  // textura sin estirar en los lados (los del kit, estirados a 30 m, hacían puntas imposibles).
  const geoPiedraPlana = (ancho, alto, rnd) => {
    const geo = new THREE.BoxGeometry(ancho, alto, ancho, 3, Math.max(1, Math.round(alto / 2.6)), 3), P = geo.attributes.position, uv = geo.attributes.uv, n = geo.attributes.normal, sem = rnd() * 50;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), arriba = y > alto / 2 - 1e-3;
      const borde = Math.max(Math.abs(x), Math.abs(z)) > ancho / 2 - 1e-3;
      const r = Math.sin(x * 4.1 + y * 0.7 + sem) * Math.sin(z * 3.7 - y * 0.5 + sem * 1.3);
      if (!arriba) { P.setX(i, x * (1 + 0.035 * r)); P.setZ(i, z * (1 + 0.035 * r)); }
      else if (borde) { P.setX(i, x * 0.94); P.setZ(i, z * 0.94); P.setY(i, y - 0.08 - 0.05 * Math.abs(r)); }   // canto de arriba mordido
      if (Math.abs(n.getY(i)) < 0.5) uv.setY(i, uv.getY(i) * alto / ancho);       // los lados, sin estirar
    }
    geo.computeVertexNormals();
    return geo;
  };
  // Puerta arcana bajo el último arco: dos hojas de piedra con una runa partida por la mitad.
  const montarPuerta = (puertaArcana, PUERTA_ARCANA_Z) => {
    const cx = caminoX(PUERTA_ARCANA_Z), suelo = alturaTerreno(cx, PUERTA_ARCANA_Z), W = 5.9, H = 9, D = 1.3;
    const geoMitad = lado => {                                    // media runa: la de su lado de la junta
      const g = new THREE.PlaneGeometry(1.7, 3.4), uv = g.attributes.uv, pos = g.attributes.position;
      for (let i = 0; i < uv.count; i++) { uv.setX(i, lado < 0 ? uv.getX(i) * 0.5 : 0.5 + uv.getX(i) * 0.5); pos.setX(i, pos.getX(i) + (lado < 0 ? -0.85 : 0.85)); }
      return g;
    };
    // La runa de la puerta es la que se traza en la plataforma: los dos rombos en ocho, partida por la junta.
    const runa = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.scale(2.56, 2.56);
      g.strokeStyle = "#fff"; g.lineWidth = 4.5; g.lineJoin = g.lineCap = "round";
      g.stroke(new Path2D("M" + FIGURAS_PUERTA.map(p => p.join(" ")).join(" L")));
      return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.28, depthWrite: false, color: 0xe8eef8 }); })();
    for (const lado of [-1, 1]) {
      // Arista interior recta: la hoja se recorta con un plano vertical en la junta (se mueve con ella).
      const pieza = kitPilares[lado < 0 ? 1 : 2];                 // cada hoja, de una pieza distinta
      const corte = new THREE.Plane(new THREE.Vector3(lado, 0, 0), 0), matHoja = nieveFina.clone();
      matHoja.onBeforeCompile = nieveFina.onBeforeCompile; matHoja.clippingPlanes = [corte];
      const hoja = new THREE.Group(), cuerpo = new THREE.Group(), m = new THREE.Mesh(pieza.geo, matHoja);
      m.position.copy(pieza.desplaza).add(new THREE.Vector3(0, -pieza.alto / 2, 0)); m.castShadow = m.receiveShadow = true;
      cuerpo.add(m); cuerpo.scale.set(W / (pieza.radio * 2), H / pieza.alto, D / (pieza.radio * 2)); hoja.add(cuerpo);
      const r = new THREE.Mesh(geoMitad(lado), runa); r.position.set(-lado * W / 2 * 0.86, 0.6, D / 2 + 0.2 - lado * 0.12); r.scale.setScalar(1.25); hoja.add(r);
      hoja.position.set(cx + lado * W / 2 * 0.86, suelo + H / 2 - 0.3, PUERTA_ARCANA_Z + lado * 0.12); scene.add(hoja);   // juntas, algo solapadas
      corte.constant = -lado * cx; puertaArcana.hojas.push({ g: hoja, x0: hoja.position.x, lado, corte, junta: cx });
    }
    puertaArcana.runa = runa; puertaArcana.x = cx; puertaArcana.y = suelo; puertaArcana.z = PUERTA_ARCANA_Z;
    for (let x = -2 * W + 0.4; x <= 2 * W - 0.4; x += 0.5) {
      const c = { x: cx + x / 2 * 1, z: PUERTA_ARCANA_Z, r: 0.8, techo: suelo + H };
      c.x = cx + x * 0.5; colisiones.push(c); puertaArcana.colisiones.push(c);
    }
  };
  montarPuerta(puertaArcana, PUERTA_ARCANA_Z);
  // Al empezar: una sola pilastra enorme a la izquierda, con sillares caídos; la toma inicial pasa a su lado.
  {
    const pie = sobre(-30, 0.06, -15, -1.5), ap = 3.6 * 1.18;
    pilarTallado(kitPilares[5], pie, sobre(-30, 0.06, -15, 17 * 0.6), ap, 0.4);
    colisiones.push({ x: pie.x, z: pie.z, r: ap * 0.55, techo: pie.y + 1.5 + 17 * 0.6, obj: pilarTallado.ultimo });
  }
  caido(-3, 6.5, 2.4); caido(-6.5, 7.8, 1.7); caido(-1.5, -7.4, 2.0);
  tumbada(-334, 1.2, 0.1);                                       // se salta
  // Zonas intermedias, sin las paredes del desfiladero: entre la puerta arcana y la primera grieta, y
  // entre las dos grietas. Sillares caídos que obligan a rodear, columnas en pie, una pilastra tumbada
  // que se salta y, en la segunda, un estrechamiento entre dos bloques grandes.
  const columna = (z, dx, alto, g) => { const p = sobre(z, 0, dx, -1.2); pilarTallado(kitPilares[3 + Math.floor(rndK() * 3)], p, p.clone().add(new THREE.Vector3((rndK() - 0.5) * 0.5, alto, 0)), g, rndK() * 6); colisiones.push({ x: p.x, z: p.z, r: g * 0.55, techo: p.y + alto, obj: pilarTallado.ultimo }); };
  for (const [z, dx, t] of [[-453, -3.5, 1.6], [-455, 4.5, 2.2], [-459, 1.8, 1.4], [-465, -4.2, 2.4], [-468, 3.2, 1.7], [-472, -1.5, 1.3]]) caido(z, dx, t);
  for (const [z, dx, a, g] of [[-457, -7.5, 9, 1.8], [-463, 8, 12, 2.2], [-470, -8.5, 7, 1.5]]) columna(z, dx, a, g);
  tumbada(-461.5, 1.1, -0.12);                                   // se salta
  for (const [z, dx, t] of [[-495, 2.5, 1.8], [-498, -4, 2.2], [-504, 4.5, 1.5], [-513, -2.8, 1.6], [-516, 3.8, 2]]) caido(z, dx, t);
  for (const [z, dx, a, g] of [[-496, 8, 10, 2], [-502, -8, 13, 2.4], [-510, 7.5, 8, 1.7]]) columna(z, dx, a, g);
  tumbada(-501, 1.25, 0.15);                                     // se salta
  caido(-507.5, -3.2, 3.6); caido(-507.5, 3.4, 3.4);             // estrechamiento: se pasa por el centro
  bajo(BAJOS_TUNEL[0], 0.42, 0.14, 1.3, kitPilares[5]);         // se pasa agachado, por el centro
  pasarela(ZANJA.desde + 2, ZANJA.hasta - 2, 2.2);               // se cruza la grieta por encima
  // Una pilastra rota cae dentro de la grieta, de adorno.
  pilarTallado(kitPilares[3], sobre(ZANJA.desde - 1, 0.3, -6, -9), sobre(ZANJA.desde - 2.5, 0.3, -3.5, 0.6), 1.8, 1.2);
  // Puerta: dos bloques grandes a cada lado y, en el hueco del centro, dos rocas que hay que apartar.
  for (const lado of [-1, 1]) for (const [t, alto] of [[3.4, 4.2], [6.6, 4.8]]) {
    const p = sobre(PUERTA_Z, 0, lado * t, 0), pieza = kitPilares[1 + (t > 5 ? 1 : 0)];
    colocar(pieza, p.x, p.z, alto, rndK() * 0.4 + (lado > 0 ? 0 : Math.PI), 0.1, alturaTerreno(p.x, p.z), false).children[0].material = nieveFina;
    colisiones[colisiones.length - 1].r = pieza.ancho / 2 * alto / pieza.alto;
  }
  for (const [dx, dz, alto, ancho] of [[-0.85, 0.2, 2.0, 1.7], [0.9, -0.3, 1.8, 1.6]])
    penascos.push(nuevoPenasco(caminoX(PUERTA_Z) + dx, PUERTA_Z + dz, alto, ancho));
  tumbada(-391, 2.1, -0.08);                                     // gruesa: hay que saltar y usar el viento
  bajo(BAJOS_TUNEL[1], -0.36, -0.15, 1.45, kitPilares[4]);      // otra vez, ladeada al otro lado
  // Rocas y agujas en lo alto de las paredes, y alguna pilastra en pie.
  for (const lado of [-1, 1]) for (let z = ARCOS.desde - 2; z > ARCOS.hasta - 8; z -= 4.5 + rndK() * 3) {
    if (z < ZANJA.desde + 2 && z > ZANJA.hasta - 2) continue;
    // Al pie de las paredes, piedra tallada (sin faldas de nieve, que en la ladera serían planos horizontales).
    const x = caminoX(z) + lado * (9.4 + rndK() * 1.2), pieza = kitPilares[3 + Math.floor(rndK() * 3)], alto = 7 + rndK() * 7;
    // Apoyada en el suelo de su lado del camino (el más bajo): en la ladera, el centro queda más alto.
    const R = pieza.ancho / 2 * alto / pieza.alto, suelo = Math.min(alturaTerreno(x, z), alturaTerreno(x - lado * R, z));
    colocar(pieza, x, z, alto, rndK() * 6, 0.2, suelo, false).children[0].material = nieveFina;
    rndK();
  }

  // ─── Desfiladero final ───────────────────────────────────────────────────
  // Nada más pasar las columnas, rocas que apartar (y que tapan el fondo); la grande no se mueve.
  // (de pared a pared: al hundirse las columnas, el paso sigue cerrado hasta apartarlas)
  for (const [dx, dz, alto, ancho] of [[-2.45, -4.6, 2.3, 2.3], [0, -4.3, 2.4, 2.3], [2.45, -4.7, 2.2, 2.3]])   // (basta con llevarse una atrás, al claro)
    penascos.push(nuevoPenasco(caminoX(PUZLE_Z + dz) + dx, PUZLE_Z + dz, alto, ancho));
  tumbada(TUMBADA_C, 1.1, 0.12);                                 // una pilastra caída de pared a pared: se salta
  bajo(BAJO_C, 0.06, 0, 1.4, kitPilares[4]);                     // paso bajo: hay que agacharse
  // La gran escalera: piedras caídas, cada una algo más alta, sobre el precipicio, hasta el nivel de arriba.
  {
    // Bloques anchos de cara plana con nieve encima (se leen como sitio donde caer), ~0,5 m más altos cada uno.
    const L0 = alturaTerreno(caminoX(ESCALERA.desde + 1.5), ESCALERA.desde + 1.5), n = 9, largo = ESCALERA.desde - ESCALERA.hasta;
    for (let i = 0; i < n; i++) {
      const z = ESCALERA.desde - largo * (i + 0.5) / n, x = caminoX(z) + (i % 2 ? 0.5 : -0.5), top = L0 + ESCALERA.sube * (i + 1) / (n + 0.5);
      // Arriba, un bloque del kit a su escala (tallado, con nieve); debajo, la columna que baja al fondo.
      const ancho = 2.6, P = kitPilares[i % 3], g = new THREE.Group(), m = new THREE.Mesh(P.geo, nieveFina), h = 2.6;
      m.position.copy(P.desplaza).add(new THREE.Vector3(0, -P.alto, 0)); m.castShadow = m.receiveShadow = true; g.add(m);
      g.scale.set(ancho / (P.radio * 2), h / P.alto, ancho / (P.radio * 2)); g.rotation.y = desvio(z) + (rndK() - 0.5) * 0.3;
      g.position.set(x, top, z); scene.add(g);
      pilarTallado(kitPilares[3 + (i % 3)], new THREE.Vector3(x, top - 32, z), new THREE.Vector3(x, top - h * 0.6, z), ancho * 0.9, rndK() * 6); pilarTallado.ultimo.children[0].material = nieveFina;
      colisiones.push({ x, z, r: ancho * 0.48, techo: top });
    }
  }
  // Antes de la grieta ancha, más rocas que apartar (con una grande que no se mueve, contra la pared).
  for (const [dx, dz, alto, ancho] of [[-1.2, 8.5, 2.1, 1.8], [1.3, 9.6, 2.3, 1.9], [-2.9, 11, 4.2, 3.0]])
    penascos.push(nuevoPenasco(caminoX(GRIETA_C2.desde + dz) + dx, GRIETA_C2.desde + dz, alto, ancho));
  // Entre la quinta plataforma y la columna: rocas y piedras talladas medio enterradas, sueltas y en grupos,
  // a los lados del paso (generador propio: lo demás no cambia).
  { const rD = generador(5757);
    for (let z = PLATAFORMA5.z - PLATAFORMA5.r - 3; z > SIMA4.desde + 2.5; z -= 1.8 + rD() * 2.2) for (const lado of [-1, 1]) {
      if (rD() < 0.12) continue;
      const ancho = z > CANON2.hasta ? anchoC2(z) - 0.6 : 9, d = 2.3 + rD() * Math.max(0.5, ancho - 2.3), x = caminoX(z) + lado * d;
      if (Math.hypot(x - PLATAFORMA5.x, z - PLATAFORMA5.z) < PLATAFORMA5.r + 2.8) continue;
      if (rD() < 0.7) { const pz = kitRocas[1 + Math.floor(rD() * 3)], a = 0.8 + rD() * (rD() < 0.3 ? 2.6 : 1.3); enterrar(pz, x, z, a, rD() * 6, 0.22 + rD() * 0.15); }
      else { const P = kitPilares[Math.floor(rD() * 3)], a = 0.8 + rD() * 1.3; colocar(P, x, z, a, rD() * 6, 0.25, masBajoEn(x, z, 0.8), false).children[0].material = nieveFina; }
    }
    // Y una pilastra caída, de lado, junto a la columna.
    const zp = SIMA4.desde + 4.5, xp = caminoX(zp) + 4.2, e1 = new THREE.Vector3(xp - 0.8, alturaTerreno(xp - 0.8, zp + 2.5) - 0.3, zp + 2.5), e2 = new THREE.Vector3(xp + 1.2, alturaTerreno(xp + 1.2, zp - 2) + 0.2, zp - 2);
    pilarTallado(kitPilares[4], e1, e2, 1.2, rD() * 6); colisiones.push({ x: xp, z: zp, r: 1.3, techo: e2.y + 0.6, obj: pilarTallado.ultimo });
  }
  // Las paredes, como en el primer desfiladero: pilares tallados de pie, juntos, al borde del paso; detrás,
  // otra fila más alta, y la pared del terreno más atrás (no las corta). Sobre los precipicios, los mismos
  // pilares salen del fondo (no quedan flotando ni dejan hueco).
  const enPrecipicio = z => [GRIETA_C1, ESCALERA, GRIETA_C2, SIMA4, GRIETA_D, GRIETA_D2].some(A => z < A.desde + 1.2 && z > A.hasta - 1.2);
  // El suelo de referencia de la pared: el del paso; sobre un precipicio, el de su borde más cercano.
  const sueloPared = z => { const A = [GRIETA_C1, ESCALERA, GRIETA_C2, SIMA4, GRIETA_D, GRIETA_D2].find(A => z < A.desde + 1.2 && z > A.hasta - 1.2); if (!A) return alturaTerreno(caminoX(z), z); const zb = z > (A.desde + A.hasta) / 2 ? A.desde + 2.5 : A.hasta - 2.5; return alturaTerreno(caminoX(zb), zb); };
  // (las de suelo firme, como copias de una malla instanciada por pieza y tramo: cientos de piezas en
  // pocas llamadas de dibujo, y sin sombra arrojada; cada tramo se descarta si no está a la vista)
  const copiasPared = new Map(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _arriba = new THREE.Vector3(0, 1, 0);
  const pilarPared = (pieza, x, z, alto, giro, suelo, choque) => {
    const R = pieza.ancho / 2 * alto / pieza.alto;
    if (enPrecipicio(z)) { pilarTallado(pieza, new THREE.Vector3(x, suelo - 30, z), new THREE.Vector3(x, suelo + alto, z), R * 2, giro); pilarTallado.ultimo.children[0].material = nieveFina; if (choque) colisiones.push({ x, z, r: R * 0.9, techo: 99 }); return; }
    const sc = alto / pieza.alto, y = suelo - 0.28 * alto - 0.3;      // bien hundida: el remate en punta de su base no asoma
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromAxisAngle(_arriba, giro), new THREE.Vector3(sc, sc, sc)).multiply(_m4.makeTranslation(pieza.desplaza.x, pieza.desplaza.y, pieza.desplaza.z));
    const clave = kitPilares.indexOf(pieza) + ":" + Math.floor(z / 25);
    if (!copiasPared.has(clave)) copiasPared.set(clave, { pieza, ms: [] });
    copiasPared.get(clave).ms.push(m);
    if (choque) colisiones.push({ x, z, r: R * 0.9, techo: 99 });
  };
  for (const lado of [-1, 1]) for (let z = CANON2.desde - 3; z > CANON2.hasta + 2; z -= 1.5 + rndK() * 0.6) {
    const pieza = kitPilares[3 + Math.min(2, Math.floor(rndK() * 3))], alto = 7 + rndK() * 4, R = pieza.ancho / 2 * alto / pieza.alto;
    const x = caminoX(z) + lado * (anchoC2(z) + R * 0.95), giro = (lado > 0 ? 0 : Math.PI) + desvio(z) + (rndK() - 0.5) * 0.3;
    pilarPared(pieza, x, z, alto, giro, sueloPared(z), true);
  }
  for (const lado of [-1, 1]) for (let z = CANON2.desde - 2; z > CANON2.hasta + 2; z -= 2.2 + rndK() * 1.0) {
    const pieza = kitPilares[3 + Math.min(2, Math.floor(rndK() * 3))], alto = 14 + rndK() * 8, R = pieza.ancho / 2 * alto / pieza.alto;
    const x = caminoX(z) + lado * (anchoC2(z) + 3.0 + R * 0.9), giro = (lado > 0 ? 0 : Math.PI) + desvio(z) + (rndK() - 0.5) * 0.4;
    pilarPared(pieza, x, z, alto, giro, sueloPared(z), false);
  }
  for (const { pieza, ms } of copiasPared.values()) {
    const g = new THREE.BufferGeometry();                        // los atributos de la pieza, compartidos; la esfera, la del tramo
    for (const k in pieza.geo.attributes) g.setAttribute(k, pieza.geo.attributes[k]);
    g.setIndex(pieza.geo.index);
    const caja = new THREE.Box3(), v = new THREE.Vector3();
    if (!pieza.geo.boundingSphere) pieza.geo.computeBoundingSphere();
    for (const m of ms) { v.copy(pieza.geo.boundingSphere.center).applyMatrix4(m); caja.expandByPoint(v); }
    const rMax = Math.max(...ms.map(m => m.getMaxScaleOnAxis())) * pieza.geo.boundingSphere.radius;
    g.boundingSphere = new THREE.Sphere(caja.getCenter(new THREE.Vector3()), caja.getSize(new THREE.Vector3()).length() / 2 + rMax);
    const im = new THREE.InstancedMesh(g, nieveFina, ms.length);
    ms.forEach((m, i) => im.setMatrixAt(i, m));
    im.receiveShadow = true; im.frustumCulled = true; scene.add(im);   // (en three r128 viene desactivado)
  }
  // Columnas rotas a los lados, aquí y allá, contra las paredes.
  for (let z = CANON2.desde - 16; z > CANON2.hasta + 6; z -= 7 + rndK() * 6) {   // (no justo tras la puerta de las columnas)
    if ([GRIETA_C1, ESCALERA, GRIETA_C2, SIMA4, GRIETA_D, GRIETA_D2].some(A => z < A.desde + 3 && z > A.hasta - 3) || ARENAS.some(A => Math.abs(z - A.z) < 4) || Math.abs(z - TUMBADA_C) < 3 || Math.abs(z - BAJO_C) < 3 || Math.abs(z - PLATAFORMA5.z) < PLATAFORMA5.r + 3 || Math.abs(z - PUERTA_FINAL_Z) < 4) continue;
    const lado = rndK() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (anchoC2(z) - 0.4), g = 1.3 + rndK() * 0.6, alto = 2 + rndK() * 6;
    const pie = new THREE.Vector3(x, alturaTerreno(x, z) - 0.8, z);
    pilarTallado(kitPilares[3 + Math.floor(rndK() * 3)], pie, pie.clone().add(new THREE.Vector3((rndK() - 0.5) * 0.6, alto, 0)), g, rndK() * 6);
    colisiones.push({ x, z, r: g * 0.55, techo: pie.y + alto, obj: pilarTallado.ultimo });
  }
}

// Pasarela que se rompe: losas en fila sobre la grieta tras la puerta. Al pisar una, tiembla y cae
// enseguida; andando no da tiempo, corriendo sí. Si se cae, el viento recompone las losas.
const losas = [];
let losasTrasRescate = false;
// Piedras con nieve fina encima, de distinto tamaño: seis juntas (se corre) y tres separadas (se salta entre ellas).
const SALTOS_LOSAS = [];
{
  const poner = (Q, lista, saltos) => {
  const z0 = Q.desde + 1.2, y0 = alturaTerreno(caminoX(z0 + 1.3), z0 + 1.3) - 0.02;
  lista.forEach(([d, tam, ancho], i) => {   // ancho: cuánto más anchas que largas
    const z = z0 - d, x = caminoX(z) + (Math.random() - 0.5) * 0.3, pieza = kitPilares[i % 3];
    const g = new THREE.Group(), cuerpo = new THREE.Group(), m = new THREE.Mesh(pieza.geo, nieveFina);
    m.position.copy(pieza.desplaza).add(new THREE.Vector3(0, -pieza.alto, 0)); m.castShadow = m.receiveShadow = true;
    cuerpo.add(m); cuerpo.scale.set(tam * ancho / pieza.ancho, 1.4 / pieza.alto, tam / pieza.ancho); g.add(cuerpo);
    const y = y0;
    g.position.set(x, y, z); g.rotation.y = ((i * 1.7) % 0.5) - 0.25; scene.add(g);   // anchas a lo ancho del paso
    const col = { x, z, r: tam * 0.62, techo: y };
    colisiones.push(col);
    if (saltos[i]) SALTOS_LOSAS.push(z0 - saltos[i]);                          // donde hay que saltar: al final de la anterior
    losas.push({ g, col, x, y, z, estado: "firme", t: 0, vy: 0, rapida: Q === QUIEBRA2, giro: new THREE.Vector3((Math.random() - 0.5) * 2, 0, (Math.random() - 0.5) * 2) });
  });
  };
  // [distancia desde el borde, tamaño, ancho]: cinco juntas y dos grandes donde cae un salto corriendo (~3,7 m).
  poner(QUIEBRA, [[0.85, 1.85, 1.5], [2.55, 1.6, 1.25], [4.25, 1.95, 1.6], [5.95, 1.7, 1.35], [7.65, 1.85, 1.55], [11.2, 2.6, 1.3], [14.9, 2.3, 1.5]], [0, 0, 0, 0, 0, 8.2, 12.05]);
  // Segunda: todas separadas, un salto tras otro, y caen enseguida.
  poner(QUIEBRA2, [[1.0, 2.0, 1.5], [4.4, 1.9, 1.4], [7.8, 2.1, 1.5], [11.2, 1.9, 1.35], [14.6, 2.2, 1.5]], [0, 2.0, 5.4, 8.8, 12.2]);
}
// Escalones de piedra en la pendiente de la última plataforma.
const matEscalon = kitPilares[0].material.clone(); matEscalon.userData.polvo = 0.85;   // nieve a manchas sobre la huella   // con un poco de nieve encima
for (let i = 0; i < RAMPA3.n; i++) {
  if (RAMPA3.rotos.includes(i)) continue;                      // en mal estado: faltan un par (en su sitio, el escalón de nieve)
  const L = RAMPA3.largo / RAMPA3.n, z = RAMPA3.desde + (i + 0.5) * L, x = PLATAFORMA3.x, pieza = kitPilares[i % 3];
  // De piedra (sin la nieve de arriba, que los confundía con la pendiente) y asomando bien.
  const g = new THREE.Group(), cuerpo = new THREE.Group(), m = new THREE.Mesh(pieza.geo, matEscalon);
  m.position.copy(pieza.desplaza).add(new THREE.Vector3(0, -pieza.alto, 0)); m.castShadow = m.receiveShadow = true;
  cuerpo.add(m); cuerpo.scale.set((RAMPA3.ancho * 1.5 - (i % 2) * 0.3) / pieza.ancho, 0.7 / pieza.alto, L * 1.15 / pieza.ancho); g.add(cuerpo);
  g.position.set(x, alturaTerreno(x, z) + 0.02, z); g.rotation.y = (i % 2 ? 0.02 : -0.02); scene.add(g);   // su cara de arriba, a ras de la huella
}
// Una roca a la derecha de la escalera, montada un poco sobre los escalones.
{
  const z = RAMPA3.desde + RAMPA3.largo * 0.58, x = PLATAFORMA3.x + 2.5, a = 2.3;
  colocar(kitRocas[3], x, z, a, 2.1, 0.3, masBajoEn(x, z, 1.4), false);
}
function animarLosas(dt) {
  for (const L of losas) {
    if (L.estado === "firme" && Math.hypot(pos.x - L.x, pos.z - L.z) < L.col.r && Math.abs(pos.y - L.y) < 0.4) { L.estado = "tiembla"; L.t = 0; musica.viento(0.08, 1.6); }
    else if (L.estado === "tiembla") {
      L.t += dt; L.g.position.x = L.x + Math.sin(L.t * 60) * 0.04;
      if (L.t > (L.rapida ? 0.28 : 0.45)) { L.estado = "cae"; L.vy = 0; colisiones.splice(colisiones.indexOf(L.col), 1); }
    } else if (L.estado === "cae") {
      L.vy -= GRAVEDAD * dt; L.g.position.y += L.vy * dt;
      L.g.rotation.x += L.giro.x * dt; L.g.rotation.z += L.giro.z * dt;
      if (L.g.position.y < L.y - 30) L.estado = "abajo";
    } else if (L.estado === "recompone") {
      L.t += dt / 1.6; const k = suave(0, 1, L.t);
      L.g.position.set(L.x, lerp(L.desdeY, L.y, k), L.z); L.g.rotation.x = L.rx * (1 - k); L.g.rotation.z = L.rz * (1 - k);
      if (L.t >= 1) { L.estado = "firme"; colisiones.push(L.col); }
    }
  }
}
// Tras caer y ser recogido por el viento, las losas vuelven a su sitio, girando en el aire.
function recomponerLosas() {
  if (!losas.some(L => L.estado !== "firme")) return;
  for (const L of losas) if (L.estado !== "firme") {
    if (L.estado === "tiembla") colisiones.splice(colisiones.indexOf(L.col), 1);
    L.estado = "recompone"; L.t = -Math.random() * 0.5; L.desdeY = Math.max(L.g.position.y, L.y - 25); L.rx = L.g.rotation.x % (Math.PI * 2); L.rz = L.g.rotation.z % (Math.PI * 2);
  }
  efectoEspiral = Math.max(efectoEspiral, 1);
}

// Anillo de piedra abierto por arriba (lámina 32): la meta del prototipo.
{
  const anillo = new THREE.Mesh(new THREE.TorusGeometry(5.5, 1, 5, 20, Math.PI * 2 * 0.86), plano("#8a93a5"));
  anillo.rotation.z = Math.PI / 2 + Math.PI * 0.07;
  anillo.position.set(caminoX(ANILLO_Z), alturaTerreno(caminoX(ANILLO_Z), ANILLO_Z) + 5.6, ANILLO_Z);
  anillo.castShadow = true;   /* (quitado: estaba en la cueva del editor) */
}

// Altura de la plataforma bajo un punto (un rayo contra el modelo); -Infinity si no hay plataforma.
const _rayoPlat = new THREE.Raycaster(), _abajo = new THREE.Vector3(0, -1, 0), _origen = new THREE.Vector3();
function alturaPlatDe(P, x, z) {
  if (!P.obj || Math.hypot(x - P.x, z - P.z) > P.r * 1.08) return -Infinity;
  if (P.rejilla) {                                               // (precalculada: el rayo contra el modelo, cada fotograma, era caro)
    const R = P.r * 1.08, n = P.rejilla.n, fx = (x - P.x + R) / P.rejilla.paso, fz = (z - P.z + R) / P.rejilla.paso;
    const i = Math.min(n - 2, Math.max(0, Math.floor(fx))), j = Math.min(n - 2, Math.max(0, Math.floor(fz))), u = fx - i, v = fz - j, H = P.rejilla.h;
    const a = H[j * n + i], b = H[j * n + i + 1], c = H[(j + 1) * n + i], d = H[(j + 1) * n + i + 1];
    if (a === -Infinity || b === -Infinity || c === -Infinity || d === -Infinity) return Math.max(a, b, c, d) === -Infinity ? -Infinity : Math.max(u < 0.5 ? (v < 0.5 ? a : c) : (v < 0.5 ? b : d), -1e9);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  _rayoPlat.set(_origen.set(x, P.base + 12, z), _abajo);
  const g = _rayoPlat.intersectObject(P.obj, true)[0];
  return g ? g.point.y : -Infinity;
}
const alturaPlat = (x, z) => Math.max(alturaPlatDe(PLATAFORMA, x, z), alturaPlatDe(PLATAFORMA2, x, z), alturaAspas(x, z));   // (y las vigas de las aspas: se camina por ellas)
const alturaSuelo = (x, z) => Math.max(alturaTerreno(x, z), alturaPlat(x, z));

// ─── Plataforma arcana del capítulo 1 (láminas 88 y 89) ────────────────────
// La segunda es el mismo modelo, más pequeña, con el tramo roto también fuera del paso.
// Rejilla de alturas de la plataforma: para cada punto, el triángulo más alto bajo el origen del rayo (P.base + 12),
// con las mismas caras que cuenta el rayo (por delante, por detrás o las dos, según el material).
function rejillaPorTriangulos(P, R, paso, n, h) {
  h.fill(-Infinity);
  const tope = P.base + 12, x0 = P.x - R, z0 = P.z - R, va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
  P.obj.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry, pos = g.attributes.position, ix = g.index, mw = o.matrixWorld, mats = Array.isArray(o.material) ? o.material : null;
    const grupos = mats && g.groups.length ? g.groups : [{ start: 0, count: ix ? ix.count : pos.count, materialIndex: -1 }];
    for (const gr of grupos) {
      const mat = mats ? mats[gr.materialIndex] : o.material; if (!mat) continue;
      const lado = mat.side === THREE.DoubleSide ? 0 : mat.side === THREE.BackSide ? -1 : 1, fin = Math.min(gr.start + gr.count, ix ? ix.count : pos.count);
      for (let t = gr.start; t + 2 < fin; t += 3) {
        const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2;
        va.fromBufferAttribute(pos, a).applyMatrix4(mw); vb.fromBufferAttribute(pos, b).applyMatrix4(mw); vc.fromBufferAttribute(pos, c).applyMatrix4(mw);
        const e1x = vb.x - va.x, e1z = vb.z - va.z, e2x = vc.x - va.x, e2z = vc.z - va.z, ny = e1z * e2x - e1x * e2z;
        if (ny === 0 || (lado === 1 && ny < 0) || (lado === -1 && ny > 0)) continue;
        const i0 = Math.max(0, Math.ceil((Math.min(va.x, vb.x, vc.x) - x0) / paso - 1e-9)), i1 = Math.min(n - 1, Math.floor((Math.max(va.x, vb.x, vc.x) - x0) / paso + 1e-9));
        const j0 = Math.max(0, Math.ceil((Math.min(va.z, vb.z, vc.z) - z0) / paso - 1e-9)), j1 = Math.min(n - 1, Math.floor((Math.max(va.z, vb.z, vc.z) - z0) / paso + 1e-9));
        if (i0 > i1 || j0 > j1) continue;
        const inv = 1 / (e1x * e2z - e2x * e1z), e1y = vb.y - va.y, e2y = vc.y - va.y;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const px = x0 + i * paso - va.x, pz = z0 + j * paso - va.z, s = (px * e2z - e2x * pz) * inv, u = (e1x * pz - px * e1z) * inv;
          if (s < -1e-7 || u < -1e-7 || s + u > 1 + 1e-7) continue;
          const y = va.y + s * e1y + u * e2y, k = j * n + i;
          if (y <= tope && y > h[k]) h[k] = y;
        }
      }
    }
  });
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (Math.hypot(P.x - R + i * paso - P.x, P.z - R + j * paso - P.z) > R) h[j * n + i] = -Infinity;
}
function usarPlataforma7(g) {   // la plataforma flotante del editor como santuario 7: su rejilla de alturas, sin moverla
  const P = PLATAFORMA7, b = cajaReal(g); P.obj = g; P.x = (b.min.x + b.max.x) / 2; P.z = (b.min.z + b.max.z) / 2; P.r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 * 0.92; P.base = b.min.y;
  const R = P.r * 1.08, paso = 0.25, n = Math.ceil(2 * R / paso) + 1, h = new Float32Array(n * n); rejillaPorTriangulos(P, R, paso, n, h); P.rejilla = { n, paso, h };
  { // Sin la figurilla del centro (viene fundida con el modelo): fuera los triángulos que asoman sobre el suelo, en el centro.
    const anillo = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = Math.hypot(-R + i * paso, -R + j * paso), y = h[j * n + i]; if (d > 1.6 && d < 3.2 && y > -1e9) anillo.push(y); }
    anillo.sort((a, c) => a - c); const suelo = anillo.length ? anillo[Math.floor(anillo.length / 2)] : null, va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
    if (suelo !== null) { g.updateMatrixWorld(true); let fx = 0, fz = 0, fn = 0;
      const recorrer = (o, f) => { const pa = o.geometry.attributes.position, ix = o.geometry.index.array; for (let t = 0; t < ix.length; t += 3) { va.fromBufferAttribute(pa, ix[t]).applyMatrix4(o.matrixWorld); vb.fromBufferAttribute(pa, ix[t + 1]).applyMatrix4(o.matrixWorld); vc.fromBufferAttribute(pa, ix[t + 2]).applyMatrix4(o.matrixWorld); f(t, (va.x + vb.x + vc.x) / 3, (va.y + vb.y + vc.y) / 3, (va.z + vb.z + vc.z) / 3, Math.max(va.y, vb.y, vc.y)); } };
      g.traverse(o => { if (o.isMesh && o.geometry.index) recorrer(o, (t, cx, cy, cz) => { if (Math.hypot(cx - P.x, cz - P.z) < P.r * 0.45 && cy > suelo + 0.3) { fx += cx; fz += cz; fn++; } }); });   /* (dónde está la figurilla) */
      if (fn) { fx /= fn; fz /= fn; P.hueco = { x: fx, z: fz, y: suelo }; }
      g.traverse(o => { if (!o.isMesh || !o.geometry.index) return; const ix = o.geometry.index.array, bien = [];
        recorrer(o, (t, cx, cy, cz, my) => { const fuera = (Math.hypot(cx - P.x, cz - P.z) < P.r * 0.45 && cy > suelo + 0.3) || (fn && Math.hypot(cx - fx, cz - fz) < 1.5 && my > suelo + 0.06); if (!fuera) bien.push(ix[t], ix[t + 1], ix[t + 2]); });   /* (y sus restos bajos, alrededor de donde estaba) */
        const geo = o.geometry.clone(); geo.setIndex(bien); o.geometry = geo; });
      rejillaPorTriangulos(P, R, paso, n, h);
      if (P.hueco) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (Math.hypot(P.x - R + i * paso - P.hueco.x, P.z - R + j * paso - P.hueco.z) < 1.9) h[j * n + i] = Math.max(h[j * n + i], suelo);   /* (y se pisa: el disco que tapa el hueco) */ }
  }
  const v = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (h[k] > -1e9 && Math.hypot(-R + i * paso, -R + j * paso) < P.r * 0.5) v.push(h[k]); }
  v.sort((a, c) => a - c); P.techo = v.length ? v[Math.floor(v.length * 0.6)] : b.max.y;
  { // Se gira la plataforma para que uno de sus pilares rotos quede justo hacia la salida (180°): ese será la columna que cae y hace de puente, en línea con el anillo.
    let malla = null; g.traverse(o => { if (o.isMesh && !malla) malla = o; }); const suelo = P.techo, vA = new THREE.Vector3();
    if (malla && malla.geometry.index) { malla.updateMatrixWorld(true); const pa = malla.geometry.attributes.position, ix = malla.geometry.index.array, L = [];
      for (let t = 0; t < ix.length; t += 3) { let cx = 0, cy = 0, cz = 0, my = -Infinity; for (let k = 0; k < 3; k++) { vA.fromBufferAttribute(pa, ix[t + k]).applyMatrix4(malla.matrixWorld); cx += vA.x / 3; cy += vA.y / 3; cz += vA.z / 3; my = Math.max(my, vA.y); }
        if (Math.hypot(cx - P.x, cz - P.z) > P.r * 0.58 && cy > suelo + 0.8) L.push({ a: ((Math.atan2(cx - P.x, cz - P.z) * 180 / Math.PI) + 360) % 360, my }); }
      L.sort((p, q) => p.a - q.a); const gr = []; for (const q of L) { const G = gr[gr.length - 1]; if (G && q.a - G.a1 < 5) { G.a1 = q.a; G.n++; G.top = Math.max(G.top, q.my); } else gr.push({ a0: q.a, a1: q.a, n: 1, top: q.my }); }
      const ent = gr.filter(G => G.top > suelo + 9 && G.a1 - G.a0 <= 20 && G.n > 30).map(G => (G.a0 + G.a1) / 2), dA = a => ((180 - a + 540) % 360) - 180, dif = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
      // la muesca del borde: ángulos sin suelo junto al filo
      const bins = new Array(72).fill(0); for (let t = 0; t < ix.length; t += 3) { let cx = 0, cy = 0, cz = 0; for (let k = 0; k < 3; k++) { vA.fromBufferAttribute(pa, ix[t + k]).applyMatrix4(malla.matrixWorld); cx += vA.x / 3; cy += vA.y / 3; cz += vA.z / 3; } const r = Math.hypot(cx - P.x, cz - P.z); if (r > P.r * 0.68 && r < P.r * 0.98 && Math.abs(cy - suelo) < 0.7) bins[Math.floor((((Math.atan2(cx - P.x, cz - P.z) * 180 / Math.PI) + 360) % 360) / 5)]++; }
      const media = bins.reduce((s, v) => s + v, 0) / 72, muesca = bins.map((v, i) => [v, i * 5 + 2.5]).filter(([v]) => v < media * 0.25).map(([, a]) => a);
      const ult = bloquesPaso.filter(q => q.position.z > P.z + P.r).sort((p2, q2) => p2.position.z - q2.position.z)[0], aEnt = ult ? ((Math.atan2(ult.position.x - P.x, ult.position.z - P.z) * 180 / Math.PI) + 360) % 360 : 0;
      const nota = a => { const d = dA(a); return Math.min(60, ...muesca.map(m => dif(m + d, aEnt)), 60) - Math.abs(d) * 0.05; };   /* (la columna entera más a mano que, girada hacia la salida, deja la muesca lejos de la entrada) */
      P.giroCol = true; { const ord = muesca.slice().sort((a, b) => a - b), grupos = []; for (const a of ord) { const u = grupos[grupos.length - 1]; if (u && a - u[u.length - 1] <= 10) u.push(a); else grupos.push([a]); } if (grupos.length > 1 && 360 - ord[ord.length - 1] + ord[0] <= 10) { grupos[0] = grupos.pop().concat(grupos[0]); } P.muesca = grupos.reduce((p, q) => q.length > p.length ? q : p, []); }   /* (las direcciones de la muesca: por ahí cae el gólem) */
      if (ent.length) { const best = ent.reduce((p, q) => nota(q) > nota(p) ? q : p), d = dA(best) * Math.PI / 180, dG = dA(best), c = new THREE.Vector3(P.x, 0, P.z), off = g.position.clone().sub(c); P.muesca = P.muesca.map(m => ((m + dG) % 360 + 360) % 360);
        g.rotation.y += d; off.applyAxisAngle(new THREE.Vector3(0, 1, 0), d); g.position.set(c.x + off.x, g.position.y, c.z + off.z); g.updateMatrixWorld(true);
        if (P.hueco) { const ho = new THREE.Vector3(P.hueco.x - c.x, 0, P.hueco.z - c.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), d); P.hueco.x = c.x + ho.x; P.hueco.z = c.z + ho.z; }
        const R2 = P.rejilla.n * P.rejilla.paso, h2 = P.rejilla.h; rejillaPorTriangulos(P, P.r * 1.08, P.rejilla.paso, P.rejilla.n, h2); void R2;
        if (P.hueco) { const n2 = P.rejilla.n, p2 = P.rejilla.paso, R3 = P.r * 1.08; for (let j = 0; j < n2; j++) for (let i = 0; i < n2; i++) if (Math.hypot(P.x - R3 + i * p2 - P.hueco.x, P.z - R3 + j * p2 - P.hueco.z) < 1.9) h2[j * n2 + i] = Math.max(h2[j * n2 + i], suelo); } } } }
  { // Nieve sobre la propia piedra de la plataforma: en las caras que miran arriba, con grano y a zonas (no manchas puestas encima).
    g.traverse(o => { if (!o.isMesh) return; const m = o.material = o.material.clone(); if (m.color) m.color.multiplyScalar(2.1);   /* (su color original, nevada; bastante más clara: las columnas de alrededor se veían oscuras) */
      m.onBeforeCompile = sh => { nieveFinaBase(sh); sh.fragmentShader = sh.fragmentShader.replace("cubre * 0.98);", "cubre);").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += tonoNieve * cubre * 0.28;"); };   /* (nevada entera por arriba; la nieve con algo de luz propia: se veía gris) */
      espolvorear(m, 0.6, "plat", true); });   /* (y espolvoreada en todas sus caras) */
    // (el hueco que dejó quitar la figurilla, tapado con un disco de la misma piedra, a ras del suelo)
    if (P.hueco) { let mat = null; g.traverse(o => { if (o.isMesh && !mat) mat = o.material; }); const d = new THREE.Mesh(new THREE.CircleGeometry(1.9, 24), mat); d.rotation.x = -Math.PI / 2; d.position.set(P.hueco.x, P.hueco.y + 0.02, P.hueco.z); d.receiveShadow = true; d.raycast = () => {}; scene.add(d); } }
  { // Roca bajo la plataforma: que no parezca volar ni estar hueca (una gran masa de las rocas del juego, del suelo de losas hacia abajo).
    const pieza = kitRocas[Math.min(3, kitRocas.length - 1)], s = (P.r * 1.9) / Math.max(pieza.radio * 2, 0.01), m = new THREE.Mesh(pieza.geo, pieza.material.clone()); m.material.color.multiplyScalar(0.9);
    const gR = new THREE.Group(); m.position.copy(pieza.desplaza); gR.add(m); gR.scale.set(s, Math.max(s, 22 / pieza.alto), s); gR.rotation.x = Math.PI; gR.position.set(P.x, P.techo - 0.6, P.z); gR.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.raycast = () => {}; } }); scene.add(gR); }
  { // Las columnas rotas del borde (del lado de las vigas) se completan: se quita cada muñón y en su sitio va una copia de una columna entera
    // de la propia plataforma (misma textura, proporciones y tono). La onda las abate hacia fuera; las que miran a las vigas quedan tendidas como puente.
    let malla = null; g.traverse(o => { if (o.isMesh && !malla) malla = o; });
    const suelo = P.techo, RR = P.r, va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
    if (malla && malla.geometry.index) { malla.updateMatrixWorld(true); const geo = malla.geometry, pa = geo.attributes.position, uvA = geo.attributes.uv, ix = geo.index.array, T = [];
      for (let t = 0; t < ix.length; t += 3) { va.fromBufferAttribute(pa, ix[t]).applyMatrix4(malla.matrixWorld); vb.fromBufferAttribute(pa, ix[t + 1]).applyMatrix4(malla.matrixWorld); vc.fromBufferAttribute(pa, ix[t + 2]).applyMatrix4(malla.matrixWorld);
        const cx = (va.x + vb.x + vc.x) / 3, cy = (va.y + vb.y + vc.y) / 3, cz = (va.z + vb.z + vc.z) / 3, r = Math.hypot(cx - P.x, cz - P.z); if (r < RR * 0.58) continue;
        T.push({ t, cx, cy, cz, r, a: ((Math.atan2(cx - P.x, cz - P.z) * 180 / Math.PI) + 360) % 360, my: Math.max(va.y, vb.y, vc.y) }); }
      const altos = T.filter(q => q.cy > suelo + 0.8).sort((p, q) => p.a - q.a), grupos = [];
      for (const q of altos) { const G = grupos[grupos.length - 1]; if (G && q.a - G.a1 < 5) { G.a1 = q.a; G.n++; G.top = Math.max(G.top, q.my); } else grupos.push({ a0: q.a, a1: q.a, n: 1, top: q.my }); }
      const enteras = grupos.filter(G => G.top > suelo + 9 && G.a1 - G.a0 <= 20 && G.n > 30).sort((p, q) => q.top - p.top), plantilla = enteras[0];
      const munones = grupos.filter(G => G.top < suelo + 8 && G.n > 20);   /* (todas las rotas, en todo el perímetro) */
      if (plantilla && munones.length) {
        const enG = (q, G, m) => q.a >= G.a0 - m && q.a <= G.a1 + m, tp = T.filter(q => enG(q, plantilla, 1.5) && q.my > suelo + 0.45), aT = (plantilla.a0 + plantilla.a1) / 2 * Math.PI / 180;
        const rT = tp.filter(q => q.cy < suelo + 2).reduce((s, q) => s + q.r, 0) / Math.max(1, tp.filter(q => q.cy < suelo + 2).length), bx = P.x + Math.sin(aT) * rT, bz = P.z + Math.cos(aT) * rT;
        const tan = new THREE.Vector3(Math.cos(aT), 0, -Math.sin(aT)), rad = new THREE.Vector3(Math.sin(aT), 0, Math.cos(aT)), pos3 = [], uv2 = []; let wMin = Infinity, wMax = -Infinity, hMax = 0;
        for (const q of tp) for (let k = 0; k < 3; k++) { const vi = ix[q.t + k]; va.fromBufferAttribute(pa, vi).applyMatrix4(malla.matrixWorld); const dx = va.x - bx, dz = va.z - bz, lx = dx * tan.x + dz * tan.z, lz = dx * rad.x + dz * rad.z, ly = va.y - suelo;
          pos3.push(lx, ly, lz); if (uvA) uv2.push(uvA.getX(vi), uvA.getY(vi)); wMin = Math.min(wMin, lx); wMax = Math.max(wMax, lx); hMax = Math.max(hMax, ly); }
        const gC = new THREE.BufferGeometry(); gC.setAttribute("position", new THREE.Float32BufferAttribute(pos3, 3)); if (uv2.length) gC.setAttribute("uv", new THREE.Float32BufferAttribute(uv2, 2)); gC.computeVertexNormals();
        const angW = (wMax - wMin) / Math.max(1, rT) * 180 / Math.PI, dAng = (a, b) => Math.abs(((a - b + 540) % 360) - 180), altas = grupos.filter(G => G.top >= suelo + 8), usar = [];   /* (sin las que solaparían con una columna entera o con otra nueva) */
        const cG = G => (G.a0 + G.a1) / 2, esPuente = G => Math.cos(cG(G) * Math.PI / 180) < -0.75, salB = bloquesPaso.find(b => b.position.z < P.z - P.r), sal = salB ? salB.position : null, aSal = sal ? ((Math.atan2(sal.x - P.x, sal.z - P.z) * 180 / Math.PI) + 360) % 360 : 180;
        const orden = [...munones].sort((A, B) => (esPuente(A) ? dAng(cG(A), aSal) - 1000 : 0) - (esPuente(B) ? dAng(cG(B), aSal) - 1000 : 0));   /* (primero las del puente, la más alineada con el primer pilar de la salida delante: nunca se quita) */
        for (const G of orden) { const c = cG(G); if (!esPuente(G) && altas.some(H => Math.max(0, dAng(c, (H.a0 + H.a1) / 2) - (H.a1 - H.a0) / 2) < angW * 0.8)) continue; if (usar.some(U => dAng(c, cG(U)) < angW * 1.05)) continue; usar.push(G); }
        usar.sort((A, B) => cG(A) - cG(B)); { const pu = grupos.filter(G => G.top > suelo + 9 && G.n > 30).sort((A, B) => dAng(cG(A), 180) - dAng(cG(B), 180))[0]; usar.length = 0; if (pu && dAng(cG(pu), 180) < 12) usar.push(pu); }   /* (la que cae sustituye a la columna entera que mira a la salida) */   /* (solo la que hace de puente: sin las demás, el gólem cae mejor al vacío) */
        const fuera = new Set(); for (const G of usar) for (const q of T)   /* (solo el muñón de la columna del puente: los demás pilares rotos, como estaban) */ if (enG(q, G, 1.5) && q.my > suelo + 0.2 && q.r > RR * 0.62) fuera.add(q.t);   /* (el muñón entero: sus restos dejaban geometría rota) */   /* (fuera los muñones) */
        const bien = []; for (let t = 0; t < ix.length; t += 3) if (!fuera.has(t)) bien.push(ix[t], ix[t + 1], ix[t + 2]); const g2 = geo.clone(); g2.setIndex(bien); malla.geometry = g2;
        P.columnas = []; const matPieP = new THREE.MeshStandardMaterial({ color: 0xd0d5dd, roughness: 0.95, bumpMap: texGranoNieve(), bumpScale: 0.03 }); espolvorear(matPieP, 0.6, "pieP");   /* (la base: piedra lisa clara, espolvoreada; con la textura de la columna salía a manchas oscuras) */ const matPilarP = (() => { const tP = new THREE.TextureLoader().load("texturas/piedra.jpg"); tP.wrapS = tP.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: tP, color: 0xb4bac4, roughness: 0.95, emissive: 0x2a2e34 }); })();
        matPilarP.onBeforeCompile = sh => {   /* (sin nieve; la piedra de las columnas de roca, proyectada desde los tres ejes a escala real: estirada con la pieza salía mal) */
          sh.vertexShader = "varying vec3 vPL;\nvarying vec3 vNL;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vPL = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vNL = normal;");
          sh.fragmentShader = "varying vec3 vPL;\nvarying vec3 vNL;\n" + sh.fragmentShader.replace("#include <map_fragment>", "vec3 wT = pow(abs(normalize(vNL)), vec3(4.0)); wT /= wT.x + wT.y + wT.z; vec4 tT = texture2D(map, vPL.zy * 0.3) * wT.x + texture2D(map, vPL.xz * 0.3) * wT.y + texture2D(map, vPL.xy * 0.3) * wT.z; diffuseColor *= mapTexelToLinear(tT); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.97), smoothstep(0.55, 0.82, normalize(vNL).y + (tT.r - 0.5) * 0.4));"); };   /* (con nieve por arriba) */
        matPilarP.customProgramCacheKey = () => "pilarTri";   /* (gris claro, sin azul) */   /* (más clara: se veía casi negra; sin nieve: tumbadas, les salía nieve encima) */ const matCol = malla.material.clone(); if (matCol.color) matCol.color.multiplyScalar(1.3); matCol.side = THREE.DoubleSide; matCol.onBeforeCompile = malla.material.onBeforeCompile; matCol.customProgramCacheKey = malla.material.customProgramCacheKey;   /* (por las dos caras: tumbadas, se pisan) */
        for (const G of usar) { const a = (G.a0 + G.a1) / 2 * Math.PI / 180, cae = Math.cos(a) < -0.75, x = P.x + Math.sin(a) * rT, z = P.z + Math.cos(a) * rT, w = wMax - wMin;
          const piv = new THREE.Group(), ac = cae ? Math.PI : a; gC.computeBoundingBox(); const bb = gC.boundingBox;   /* (un pilar de piedra entero y cerrado, del ancho y alto de las columnas de la plataforma: la copia hecha con los triángulos del modelo, al caer, dejaba caras sueltas y un disco al aire) */
          { const m = new THREE.Mesh(_ondaKit ? _ondaKit.geos[3] : new THREE.BoxGeometry(1, 6, 1).translate(0, 3, 0), matPilarP); m.scale.set(w * 0.92, (hMax + 0.6) / 6, Math.max(0.55, Math.min((bb.max.z - bb.min.z) * 0.8, w * 0.45)));   /* (delgada como las de la plataforma: tumbada, queda a ras del suelo y se sube a ella) */ m.position.set((bb.min.x + bb.max.x) / 2, 0, (bb.min.z + bb.max.z) / 2); m.castShadow = m.receiveShadow = true; piv.add(m); }
          { const pie = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.35, Math.max(0.5, Math.min((bb.max.z - bb.min.z) * 0.6, w * 0.38))), matPilarP); pie.position.set(x, suelo - 0.25, z); pie.rotation.y = a; pie.receiveShadow = true; scene.add(pie); }   /* (la base de piedra donde estaba, a ras: al caer la columna queda su pie, no un hueco ni restos) */
          piv.position.set(x, suelo - (cae ? 0.75 : 0.6), z); piv.rotation.y = ac; scene.add(piv); setTimeout(() => espolvoreoMapa(piv), 0);   /* (las del puente caen rectas hacia las vigas) */
          const col = { x, z, r: w * 0.4, techo: 99, fija: true }; colisiones.push(col);
          const Q = { piv, col, t: -1, a: ac, a0: a, h: hMax, cae, w, off: 0, d: Math.random() * 0.4, ang: cae ? Math.PI / 2 - 0.03 : 0.1 + Math.random() * 0.15, tz: 0, anchoRampa: cae ? w * 0.6 : null, runa: true };   /* (runa: solo caen tras aprender la del aspa) */ pilastrasOnda.push(Q); P.columnas.push(Q); }
        // Las vigas, en la línea de la columna tendida más a la izquierda de las que miran a ellas.
        const tend = P.columnas.filter(Q => Q.cae).sort((p, q) => Math.abs(p.a0 - 3.4) - Math.abs(q.a0 - 3.4))[0];   /* (la de algo a la izquierda del centro, ~195°) */
        if (tend) { const ex = tend.piv.position.x, ez = tend.piv.position.z - hMax; aspas.forEach((A, k) => { const nz = ez - 3.0 - k * 6.5; A.x = ex; A.z = nz; A.g.position.x = ex; A.g.position.z = nz; A.pil.position.x = ex; A.pil.position.z = nz; }); P.finPuente = { x: ex, z: ez };
          // Tras las columnas tumbadas, hasta la salida: pilastras como las de acceso (el bloque de hielo volcado y estirado, con su piedra).
          { const pieza = kitCubosHielo[2], caja = new THREE.Box3(), v3 = new THREE.Vector3(), pa = pieza.geo.attributes.position, ixx = pieza.geo.index.array; for (let q = 0; q < ixx.length; q++) caja.expandByPoint(v3.fromBufferAttribute(pa, ixx[q]));
            const tb = caja.getSize(new THREE.Vector3()), cb = caja.getCenter(new THREE.Vector3());
            for (const [dx, dz, dy, w, d, ry, ladeo] of [[0.3, -2.9, -0.6, 3.2, 3.6, 0.4, 0.05], [-1.9, -6.3, -0.1, 3.5, 3.4, -0.5, -0.04], [-4.2, -9.7, -0.8, 3.0, 3.8, 0.2, 0.06], [-6.5, -13.1, -0.3, 3.4, 3.2, -0.3, -0.05], [-8.8, -16.6, -0.5, 3.3, 3.5, 0.3, 0.04]]   /* (una más: el último salto a la salida era demasiado largo) */   /* (curvándose a la izquierda: al hueco de la salida, no contra la pared) */) {
              const x = ex + dx, z = ez + dz, top = P.techo + dy, h = top - 7, g = new THREE.Group(), v = new THREE.Mesh(pieza.geo, pieza.material);
              v.scale.set(w / tb.x, h / tb.y, d / tb.z); v.position.set(-cb.x * w / tb.x, -cb.y * h / tb.y, -cb.z * d / tb.z); v.castShadow = v.receiveShadow = true; g.add(v);
              g.rotation.set(Math.PI + ladeo, ry, ladeo * 0.7); g.position.set(x, top - h / 2, z); bloquesPaso.push(g);   /* (quitadas desde el editor: ahora están sus pilares; aquí solo queda el trazado) */
              const n2 = 0; for (let q = 0; q < n2; q++) colisiones.push({ x, z: z + (n2 > 1 ? (q / (n2 - 1) - 0.5) * (d - 2.2) : 0), r: Math.max(w, 2.4) / 2 + 0.05, techo: top, plataforma: true, fija: true }); }
            { const s = bloquesPaso.slice(-2), a = s[0].position, b = s[1].position, dir = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize(), A = new THREE.Vector3(b.x, P.techo - 0.5, b.z).addScaledVector(dir, 1.2), Bx = A.x + dir.x * 13, Bz = A.z + dir.z * 13, B = new THREE.Vector3(Bx, alturaTerreno(Bx, Bz) + 0.05, Bz);   /* (y al final, un puente hasta las dunas: el último salto era imposible) */
              { const q = bloquesPaso.slice(-5).map(g => g.position); RECORRIDO_EXTRA.push([q[0].x, q[0].z, q[4].x, q[4].z], [q[4].x, q[4].z, B.x, B.z], [B.x, B.z, -18.6, -1682],
                [-18.6, -1682, 5.8, -1684], [5.8, -1684, 11.8, -1697], [11.8, -1697, 11.8, -1746], [11.8, -1746, 11.8, ISLA_Z],   /* (por la derecha de la ruina grande) */
                [-18.6, -1682, -40, -1684], [-40, -1684, -48.8, -1692], [-48.8, -1692, -48.8, -1720], [-48.8, -1720, -46.8, -1746], [-46.8, -1746, -46.8, ISLA_Z],   /* (o por la izquierda) */
                [11.8, ISLA_Z, -48, ISLA_Z], [-23.3, ISLA_Z, -19, -1762], [-19, -1762, -16, -1776], [-10, -1712, -26, -1724], [-26, -1724, -26, -1746], [-26, -1746, -14, -1752], [-14, -1752, -12, -1766], [-12, -1766, -16, -1776],   /* (la zona de pozos: entre los pozos) */ [-16, -1776, -16, -1802.5], [-16, -1802.5, -9, -1808], [-9, -1808, -9, -1850], [-9, -1850, -7, -1856], [-7, -1856, -7, -1889], [-7, -1889, -24.3, -1905], [-24.3, -1905, -24.3, -1990],   /* (por la arena de la puerta: las dos grietas y bajo el arco; luego, entre los esqueletos) */ ); }   /* (la franja entre las grietas, y el cañón hasta el final) */   /* (y tras la grieta, rodeando los ladrillos y el acantilado por el oeste) */   /* (por la ruina del portal y el pasillo junto a la ruina grande, hasta la grieta y más allá: el viento no empuja fuera de ese paso) */
              puenteNevado(A, B); for (const c of colisiones) if (!c.rampa && !c.plataforma && c.r < 3 && c.techo > 40) { for (let t = 0; t <= 1; t += 0.1) if (Math.hypot(c.x - lerp(A.x, B.x, t), c.z - lerp(A.z, B.z, t)) < c.r + 2.4) { c.bajo = 99; break; } } } } }   /* (sin choques de techo sobre el tablero) */
        rejillaPorTriangulos(P, R, paso, n, h); } }
    // (y las pilastras de acceso, con el material de la plataforma: proyectado desde los tres ejes, sin costuras)
    { const mt = matPiedraNevada();
      for (const b of bloquesPaso) b.traverse(o => { if (o.isMesh) o.material = mt; });
      /* (sin manto de nieve acumulada sobre la plataforma ni las pilastras: se veía poligonal; su propia nieve, por arriba) */
      { // El puente grande, nevado: de la última pilastra de salto al borde de la plataforma (en lugar de las dos últimas pilastras).
        const ult = bloquesPaso.filter(g => g.position.z > P.z + P.r && g.position.z < -1580).sort((a, c) => a.position.z - c.position.z)[0], cU = ult ? colisiones.find(c => c.plataforma && c.fija && Math.hypot(c.x - ult.position.x, c.z - ult.position.z) < 2.5) : null;
        if (ult && cU) { const A0 = new THREE.Vector3(ult.position.x, cU.techo, ult.position.z), dir = new THREE.Vector3(A0.x - P.x, 0, A0.z - P.z).normalize(), B = new THREE.Vector3(P.x + dir.x * (P.r - 1.6), P.techo, P.z + dir.z * (P.r - 1.6)), A = A0.clone().addScaledVector(dir, -1.2);
          puenteNevado(A, B); P.puenteAcceso = A.clone().lerp(B, 0.35); } }   /* (se camina por el tablero, en pendiente suave) */   /* (si el gólem te tira, se vuelve a este punto del puente) */
      for (const id of ["pmw3rrthhp34e", "pmw3rt9b1rrz9"]) { const e = escenaEd.get(id); if (e && e.g) e.g.traverse(o => { if (o.isMesh) o.material = mt; }); } }   /* (y las dos pilastras de salto del editor, igual) */
  }
  /* (sin manto de nieve encima: se veían polígonos; la nieve va en la propia piedra) */
}
function montarPlataforma(P, plat, giro) {
  const caja = new THREE.Box3().setFromObject(plat);
  const radio = Math.max(caja.max.x - caja.min.x, caja.max.z - caja.min.z) / 2;
  plat.scale.setScalar(P.r / radio);
  plat.position.set(P.x, P.base - caja.min.y * plat.scale.y, P.z);
  plat.rotation.y = giro;     // el tramo roto hacia un lado del camino
  scene.add(plat);
  plat.updateMatrixWorld(true);
  P.obj = plat;
  // Hundida en la nieve: las losas del centro quedan a medio paso sobre el suelo.
  const centro = alturaPlatDe(P, P.x + 0.3, P.z + 0.3);
  plat.position.y += P.base + 0.42 - centro;
  plat.updateMatrixWorld(true);
  P.techo = alturaPlatDe(P, P.x + 0.3, P.z + 0.3);
  // La altura de la plataforma, en una rejilla de 25 cm (se consulta en lugar de lanzar rayos).
  const R = P.r * 1.08, paso = 0.25, n = Math.ceil(2 * R / paso) + 1, h = new Float32Array(n * n);
  rejillaPorTriangulos(P, R, paso, n, h);   /* (lo mismo que un rayo hacia abajo en cada punto, pero recorriendo los triángulos una vez: mucho más rápido al cargar) */
  P.rejilla = { n, paso, h };
}
montarPlataforma(PLATAFORMA2, gPlataforma.scene.clone(), 2.4);
montarPlataforma(PLATAFORMA3, gPlataforma.scene.clone(), 0.9);
montarPlataforma(PLATAFORMA4, gPlataforma.scene.clone(), 1.7);   // (antes que la primera, que usa el modelo original)
montarPlataforma(PLATAFORMA5, gPlataforma.scene.clone(), 0.4);
montarPlataforma(PLATAFORMA6, gPlatSimple.scene.clone(), 2.0);
/* (la plataforma antigua de la sala de hielo, quitada: el santuario 7 es la plataforma flotante del editor) */
PLATAFORMA4.obj.position.y -= 0.22; PLATAFORMA4.obj.updateMatrixWorld(true); PLATAFORMA4.techo -= 0.22; PLATAFORMA4.rejilla.h = PLATAFORMA4.rejilla.h.map(v => v - 0.22);   // (y su rejilla de alturas)   // algo más hundida en la nieve
montarPlataforma(PLATAFORMA, gPlatSimple.scene, 4.0);   // la primera, la del bastón: la plataforma arcana sencilla (un disco de losas roto)    // los pilares altos, detrás del bastón al llegar

// Alrededor de la cuarta plataforma, un corro de columnas en ruina (rotas a distintas alturas, alguna
// ladeada y algún trozo caído), abierto por delante y por detrás para el paso.
{
  const P = PLATAFORMA4, rnd = generador(5353);
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2 + 0.31, sx = Math.sin(a), cz = Math.cos(a);
    if (Math.abs(cz) > 0.55) continue;                         // el paso (delante y detrás), libre
    const R = P.r + 1.5 + rnd() * 0.6, x = P.x + sx * R, z = P.z + cz * R, g = 0.9 + rnd() * 0.35, alto = 1.2 + rnd() * 4.2;
    const pie = new THREE.Vector3(x, masBajoEn(x, z, g) - 0.8, z), cima = new THREE.Vector3(x + (rnd() - 0.5) * 0.5, pie.y + 0.8 + alto, z + (rnd() - 0.5) * 0.5);
    pilarTallado(kitPilares[3 + (k % 3)], pie, cima, g, rnd() * 6);
    colisiones.push({ x, z, r: g * 0.6, techo: cima.y, obj: pilarTallado.ultimo });
    if (alto < 3 && rnd() < 0.7) {                             // el trozo que le falta, caído al lado
      const giro = rnd() * Math.PI, l = 1.6 + rnd() * 1.4, fx = x + sx * 1.6, fz = z + cz * 1.6, y = alturaTerreno(fx, fz) - g * 0.3;
      const d = new THREE.Vector3(Math.cos(giro) * l / 2, 0.15, Math.sin(giro) * l / 2);
      pilarTallado(kitPilares[3 + ((k + 1) % 3)], new THREE.Vector3(fx, y, fz).sub(d), new THREE.Vector3(fx, y, fz).add(d), g * 0.9, rnd() * 6);
    }
  }
}

// ─── Columnas de runas (lámina del puzle arcano), tras la cuarta plataforma ─
// Tres columnas de dos bloques cierran el paso, entre muros de bloques. Junto a una columna, ◇ gira un
// cuarto de vuelta el bloque de arriba; agachado, el de abajo. Una columna con la misma runa arriba y
// abajo, de cara al camino, se ilumina; con las tres así, se hunden en la nieve y dejan pasar.
const puzle = (() => {
  const RUNAS_P = {
    rombo: g => { g.moveTo(128, 40); g.lineTo(176, 128); g.lineTo(128, 216); g.lineTo(80, 128); g.closePath(); },
    rayo: g => { g.moveTo(152, 38); g.lineTo(98, 132); g.lineTo(158, 126); g.lineTo(104, 218); },
    ocho: g => { g.moveTo(128, 34); g.lineTo(170, 82); g.lineTo(86, 174); g.lineTo(128, 222); g.lineTo(170, 174); g.lineTo(86, 82); g.closePath(); },
    aro: g => { g.arc(128, 128, 64, -Math.PI / 2 + 0.38, Math.PI * 1.5 - 0.38); },
  };
  const NOMBRES = Object.keys(RUNAS_P), rnd = generador(4747);
  const lienzo = () => { const c = document.createElement("canvas"); c.width = c.height = 256; return c; };
  // Piedra: gris azulado como el resto, con grano, alguna grieta y los cantos más oscuros.
  const piedra = (g, nieve) => {
    g.fillStyle = nieve ? "#e3e9f2" : "#768090"; g.fillRect(0, 0, 256, 256);   // un poco más oscuras que al principio
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "20,24,32"},${0.03 + rnd() * 0.07})`; g.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 2 + rnd() * 5); }
    if (!nieve) { g.strokeStyle = "rgba(30,34,44,.35)"; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); let x = rnd() * 256, y = rnd() < 0.5 ? 0 : 256; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (rnd() - 0.5) * 50; y += (y > 128 ? -1 : 1) * rnd() * 30; g.lineTo(x, y); } } }   /* (las grietas ya no se pintan: se veían dibujadas; los números se siguen sacando igual) */
    const b = g.createRadialGradient(128, 128, 90, 128, 128, 190); b.addColorStop(0, "rgba(0,0,0,0)"); b.addColorStop(1, "rgba(20,26,38,.35)"); g.fillStyle = b; g.fillRect(0, 0, 256, 256);
  };
  // Sin nieve pintada en la textura: la ponen el sombreado de las rocas móviles (encima y al pie). Los
  // números de «rnd» se siguen sacando igual, así no cambian ni la solución ni nada del resto.
  const espolvorear = g => {
    for (let i = 0; i < 2600; i++) { rnd(); rnd(); rnd(); rnd(); }
    for (let i = 0; i < 14; i++) { rnd(); rnd(); rnd(); rnd(); }
    for (let x = 0; x <= 256; x += 12) rnd();
    for (const lx of [0, 256]) for (let y = 0; y <= 180; y += 12) rnd();
    void g;
  };
  const caras = {};
  for (const n of NOMBRES) {
    const c = lienzo(), g = c.getContext("2d"); piedra(g, false);
    g.lineCap = g.lineJoin = "round";
    // Trazo a mano: el camino de la runa con temblor (no recto ni redondo perfecto), en varias pasadas.
    const sdR = n.length * 3.7 + n.charCodeAt(0) * 0.11, tosco = (h, sd, amp) => { let cx = 0, cy = 0, sx = 0, sy = 0, t = 0, ab = false;
      const ru = u => amp * (Math.sin(u * 0.19 + sd) * 0.55 + Math.sin(u * 0.47 + sd * 2.3) * 0.3 + Math.sin(u * 1.3 + sd * 5.1) * 0.15);
      const pon = (x, y) => { if (ab) h.lineTo(x + ru(t), y + ru(t + 77)); else { h.moveTo(x + ru(t), y + ru(t + 77)); ab = true; sx = x; sy = y; } };
      return { moveTo(x, y) { ab = false; cx = x; cy = y; pon(x, y); }, lineTo(x, y) { const L = Math.hypot(x - cx, y - cy), k = Math.max(1, Math.ceil(L / 5)); for (let q = 1; q <= k; q++) { t += L / k; pon(cx + (x - cx) * q / k, cy + (y - cy) * q / k); } cx = x; cy = y; },
        arc(x0, y0, r, a0, a1) { const k = Math.ceil(Math.abs(a1 - a0) * r / 5); for (let q = 0; q <= k; q++) { const a = a0 + (a1 - a0) * q / k; if (q) t += Math.abs(a1 - a0) * r / k; cx = x0 + Math.cos(a) * r; cy = y0 + Math.sin(a) * r; pon(cx, cy); } },
        closePath() { this.lineTo(sx, sy); } }; };
    g.save(); g.translate(2, 3); g.beginPath(); RUNAS_P[n](tosco(g, sdR, 3)); g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 18; g.stroke(); g.restore();   // canto claro de la talla
    { let sR = 1 + n.length * 7919 + n.charCodeAt(0) * 131; const r2 = () => (sR = sR * 16807 % 2147483647) / 2147483647;   // (generador propio: no toca «rnd», la solución sigue igual)
      for (let k = 0; k < 5; k++) { g.beginPath(); RUNAS_P[n](tosco(g, sdR + k * 0.9, 2.5 + r2() * 2)); g.strokeStyle = `rgba(46,50,62,${0.22 + r2() * 0.12})`; g.lineWidth = 8 + r2() * 8; g.stroke(); }   // talla gastada: gris, borde y grosor irregulares
      for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r2() < 0.6 ? "118,128,144" : "150,160,175"},${0.2 + r2() * 0.5})`; const w = 1.5 + r2() * 5; g.fillRect(30 + r2() * 196, 30 + r2() * 196, w, w * (0.5 + r2())); }   // motas de piedra encima: no es un trazo perfecto
      for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(118,128,144,.75)"; g.beginPath(); g.ellipse(40 + r2() * 176, 40 + r2() * 176, 4 + r2() * 7, 2 + r2() * 4, r2() * 3, 0, 6.3); g.fill(); } }   // algún saltado que corta el trazo
    const limpia = new THREE.CanvasTexture(c);
    espolvorear(g);
    const e = lienzo(), ge = e.getContext("2d"); ge.fillStyle = "#000"; ge.fillRect(0, 0, 256, 256);
    ge.filter = "blur(3px)"; ge.lineCap = ge.lineJoin = "round"; ge.beginPath(); RUNAS_P[n](tosco(ge, sdR, 3)); ge.strokeStyle = "#fff"; ge.lineWidth = 14; ge.stroke();
    caras[n] = { map: new THREE.CanvasTexture(c), limpia, luz: new THREE.CanvasTexture(e) };
  }
  const lisa = lienzo(); piedra(lisa.getContext("2d"), false);
  const texLisaLimpia = new THREE.CanvasTexture(lisa);
  espolvorear(lisa.getContext("2d"));
  const nevada = lienzo(); piedra(nevada.getContext("2d"), true);
  const texLisa = new THREE.CanvasTexture(lisa), texNieve = new THREE.CanvasTexture(nevada);
  // Un bloque: las cuatro caras con runas en anillo (la que mira al camino tras k cuartos de vuelta es
  // anillo[k]: +z, -x, -z, +x). Materiales propios, para iluminar sus runas.
  // Bloque tallado imperfecto: caras algo combadas, aristas mordidas y esquinas romas. El desplazamiento
  // depende solo de la posición, así los vértices repetidos de las aristas se mueven igual (sin rendijas).
  const geoBloque = () => {
    const geo = new THREE.BoxGeometry(1.7, 1.6, 1.7, 26, 8, 26), P = geo.attributes.position, sem = rnd() * 100;
    // Muescas verticales: en cada cara, una o dos estrías junto a los cantos (fuera de la runa), de alto
    // desigual. Salen de «sem»: no se gastan más números del generador.
    const h = k => { const v = Math.sin(sem * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    const muescas = [0, 1, 2, 3].map(c => [0, 1].filter(j => j === 0 || h(c * 7 + j) < 0.6).map(j => ({
      u: (h(c * 7 + j + 2) < 0.5 ? -1 : 1) * (0.74 + 0.12 * h(c * 7 + j + 3)), y0: -0.8 + h(c * 7 + j + 4) * 0.5, y1: 0.8 - h(c * 7 + j + 5) * 0.7, p: 0.07 + 0.05 * h(c * 7 + j + 6) })));
    const muesca = (c, u, y) => { let d = 0; for (const M of muescas[c]) { const q = (u - M.u) / 0.075; d = Math.max(d, M.p * Math.exp(-q * q) * suave(M.y0 - 0.1, M.y0 + 0.05, y) * (1 - suave(M.y1 - 0.05, M.y1 + 0.1, y))); } return d; };
    // Roturas: algunas esquinas saltadas (un plano que corta la punta) y algún tramo de arista vertical mordido;
    // lejos del centro de las caras, donde va la runa.
    const picos = [], aristas = [];
    for (let c = 0; c < 8; c++) if (h(40 + c) < 0.7) picos.push([c & 1 ? 1 : -1, c & 2 ? 1 : -1, c & 4 ? 1 : -1, 0.14 + 0.13 * h(50 + c)]);
    for (let c = 0; c < 4; c++) if (h(60 + c) < 0.7) { const y0 = -0.8 + h(70 + c) * 0.9; aristas.push([c & 1 ? 1 : -1, c & 2 ? 1 : -1, 0.1 + 0.1 * h(80 + c), y0, y0 + 0.35 + h(90 + c) * 0.5]); }
    const ruido = (x, y, z) => Math.sin(x * 5.1 + sem) * Math.sin(y * 4.3 + sem * 1.7) * Math.sin(z * 4.7 + sem * 0.6);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      const bx = Math.abs(x) / 0.85, by = Math.abs(y) / 0.8, bz = Math.abs(z) / 0.85;
      const borde = [bx, by, bz].filter(v => v > 0.99).length;           // 2: arista, 3: esquina
      const k = 1 - (borde >= 2 ? 0.035 + 0.05 * (0.5 + 0.5 * ruido(z, x, y)) : 0) - (borde === 3 ? 0.04 : 0) + 0.018 * ruido(x, y, z);
      let mx = 0, mz = 0;                                              // las muescas, hacia dentro de su cara
      if (bx > 0.99 && bz < 0.97) mx = -Math.sign(x) * muesca(x > 0 ? 3 : 1, z / 0.85, y);
      if (bz > 0.99 && bx < 0.97) mz = -Math.sign(z) * muesca(z > 0 ? 0 : 2, x / 0.85, y);
      let X = x * k + mx, Y = y * (1 - (borde >= 2 ? 0.02 : 0)), Z = z * k + mz;
      for (const C of picos) { const s = (C[0] * X / 0.85 + C[1] * Y / 0.8 + C[2] * Z / 0.85) / 3, d = s - (1 - C[3]); if (d > 0) { const f = d * 3 / (1 / 0.7225 + 1 / 0.64 + 1 / 0.7225); X -= C[0] * f / 0.85; Y -= C[1] * f / 0.8; Z -= C[2] * f / 0.85; } }
      for (const A of aristas) { const ex = A[0] * X / 0.85, ez = A[1] * Z / 0.85, t = (ex + ez) / 2 - (1 - A[2]); if (t > 0 && Y > A[3] && Y < A[4]) { const w = Math.min(1, (Y - A[3]) / 0.25, (A[4] - Y) / 0.25), f = t * w; X -= A[0] * f * 0.85; Z -= A[1] * f * 0.85; } }
      P.setXYZ(i, X, Y, Z);
    }
    geo.computeVertexNormals();
    const gf = facetar(geo, 0, true), oF = gf.attributes.oscuroF.array; for (let i = 0; i < oF.length; i++) oF[i] = Math.min(oF[i], 0.1);   // (sin el oscurecido de grietas: en las muescas salía en franjas negras)
    return gf;   // (en caras planas, como las rocas: se ven las roturas)
  };
  // Encima de las de arriba, un montón de nieve como el de las rocas: abombado, de borde irregular y
  // algo metido hacia dentro del canto (no acaba en la arista recta de la caja).
  const matGorro = new THREE.MeshStandardMaterial({ color: TONO_NIEVE, roughness: 1 }); matGorro.userData.suelo = true;
  let nGorro = 0;
  const gorroNieve = () => {
    const geo = new THREE.SphereGeometry(1, 28, 6, 0, Math.PI * 2, 0, Math.PI / 2), P = geo.attributes.position, f = 1.7 + nGorro++ * 2.3;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), th = Math.atan2(z, x);
      const sq = 1 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))) ** 0.75;   // casi cuadrado, como la cara de arriba
      const r = sq * (0.9 + 0.06 * Math.sin(th * 5 + f) + 0.04 * Math.sin(th * 11 + f * 2));
      P.setXYZ(i, x * r, y * (0.8 + 0.2 * Math.sin(th * 3 + f)), z * r);
    }
    geo.computeVertexNormals();
    const g = new THREE.Mesh(geo, matGorro); g.scale.set(0.82, 0.17, 0.82); g.position.y = 0.76; g.castShadow = g.receiveShadow = true;
    return g;
  };
  const bloque = (anillo, arriba, soloFrente = false) => {
    const mats = [], cara = n => { const m = new THREE.MeshStandardMaterial({ map: arriba ? caras[n].map : caras[n].limpia, emissive: 0xbfe2ff, emissiveMap: caras[n].luz, emissiveIntensity: 0, roughness: 0.92 }); mats.push(m); return m; };
    const liso = () => new THREE.MeshStandardMaterial({ map: arriba ? texLisa : texLisaLimpia, roughness: 0.92 });   // (las pistas: solo la runa de delante)
    const fz = cara(anillo[0]), fmx = soloFrente ? liso() : cara(anillo[1]), fmz = soloFrente ? liso() : cara(anillo[2]), fx = soloFrente ? liso() : cara(anillo[3]);
    const tapa = new THREE.MeshStandardMaterial({ map: texLisaLimpia, roughness: 0.95 }); void texNieve;
    for (const m of [...mats, tapa, fmx, fmz, fx]) { m.userData.nevada = true; m.userData.pista = soloFrente; }   // (las pistas: tumbadas en las dunas)   // nieve como en las rocas móviles: encima y al pie
    const m = new THREE.Mesh(geoBloque(), [fx, fmx, tapa, tapa, fz, fmz]);
    m.castShadow = m.receiveShadow = true;
    if (arriba && !soloFrente) m.add(gorroNieve());
    return { m, anillo, rot: 0, ang: 0, mats, centro: new THREE.Vector3() };
  };
  const G = PUZLE_Z, cx = caminoX(G), columnas = [];
  // La solución: para cada columna, una runa arriba y otra abajo (las de las pistas de las dunas, en el
  // orden en que se encuentran: la primera, la columna de la izquierda).
  const metas = [0, 1, 2].map(() => { const a = Math.floor(rnd() * 4); let b = Math.floor(rnd() * 3); if (b >= a) b++; return { arriba: NOMBRES[a], abajo: NOMBRES[b] }; });
  for (const dx of [-2, 0, 2]) {
    const x = cx + dx, y0 = alturaTerreno(x, G) + 0.12, g = new THREE.Group();   // el manto la tapa unos centímetros
    g.position.set(x, y0, G); scene.add(g);
    const orden = () => { const a = NOMBRES.slice(); for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const abajo = bloque(orden(), false), arriba = bloque(orden(), true);
    abajo.m.position.y = 0.8; arriba.m.position.y = 2.39; arriba.m.rotation.z = (rnd() - 0.5) * 0.02;   // apoyadas una en otra, sin junta abierta
    g.add(abajo.m, arriba.m);
    // Que no empiecen alineadas.
    abajo.rot = Math.floor(rnd() * 4); arriba.rot = Math.floor(rnd() * 4);
    const meta = metas[columnas.length];
    if (abajo.anillo[abajo.rot] === meta.abajo && arriba.anillo[arriba.rot] === meta.arriba) arriba.rot = (arriba.rot + 1) % 4;
    for (const b of [abajo, arriba]) { b.ang = b.rot * Math.PI / 2; b.m.rotation.y = b.ang; }
    const col = { x, z: G, r: 1.15, techo: 99 }; colisiones.push(col);
    columnas.push({ x, z: G, g, y0, abajo, arriba, col, brillo: 0, meta });
  }
  // Muros a los lados, irregulares en planta y en alzado: detrás, una fila de bloques tallados altos (no se
  // saltan) de anchos, alturas, giros y fondos muy distintos; delante, rocas de varios tamaños y algún
  // bloque que sale como un espolón. Delante de las columnas, libre.
  for (const lado of [-1, 1]) {
    // Detrás: agujas de roca del kit, grandes y de alturas distintas, una pegada a la otra (sin huecos). Se
    // mide el cuerpo real de cada una (sin su falda) para que la primera empiece justo al lado de las
    // columnas, sin montarse en ellas, y la colisión siga ese cuerpo.
    let borde = cx + lado * 2.95;
    for (let k = 0; Math.abs(borde - cx) < 26 && k < 12; k++) {
      const pieza = kitRocas[kitRocas.length - 1 - (k % 2)], alto = 10 + rnd() * 5, R = pieza.radio * alto / pieza.alto, z = G - 0.5 - rnd() * 1.2;
      const suelo = masBajoEn(borde + lado * R * 0.5, z, R * 0.5), g = colocar(pieza, borde + lado * R * 0.5, z, alto, rnd() * 6.28, 0.1, suelo, false);
      colisiones.pop();                                          // (la suya, del radio con falda, taparía las columnas)
      g.updateMatrixWorld(true);
      const m = g.children[0], P = m.geometry.attributes.position, ind = m.geometry.index.array, v = new THREE.Vector3();
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let q = 0; q < ind.length; q += 3) { v.fromBufferAttribute(P, ind[q]).applyMatrix4(m.matrixWorld); if (v.y < suelo + 0.8) continue; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); }
      const dx = borde - (lado > 0 ? x0 : x1); g.position.x += dx; x0 += dx; x1 += dx;
      const ancho = x1 - x0, r = Math.max(0.8, Math.min(1.8, ancho * 0.25, (z1 - z0) / 2));   // círculos dentro del cuerpo
      const xs = []; for (let qx = x0 + r; qx < x1 - r; qx += r) xs.push(qx); xs.push(x1 - r);   // hasta los dos bordes (sin rendija junto a las columnas)
      for (const qx of xs) for (let qz = z0 + r; qz <= z1 - r + 1e-6; qz += r) colisiones.push({ x: qx, z: qz, r, techo: 99 });
      borde = (lado > 0 ? x1 : x0) - lado * ancho * 0.22;         // la siguiente, montada un poco sobre esta
    }
    if (lado < 0) {                                              // detrás a la izquierda, una aguja muy alta que cierra el hueco
      const pieza = kitRocas[kitRocas.length - 1], alto = 21, R = pieza.radio * alto / pieza.alto, x = cx - 4.5 - R * 0.35, z = G - 3.5 - R * 0.5;
      colocar(pieza, x, z, alto, 0.6, 0.08, masBajoEn(x, z, R * 0.6), false); Object.assign(colisiones[colisiones.length - 1], { techo: 99, r: Math.min(3, R * 0.3) });   // (la suya, con la falda, tapaba el paso)
    }
    // Al pie de la pared, bloques tallados de varios tamaños (sin falda): tapan dónde apoyan las agujas.
    for (let d = 3.4, k = 0; d < 24; d += 1.4 + rnd() * 1.4, k++) {
      const P = kitPilares[k % 3], a = 1.6 + rnd() * 2.6, R = P.radio * a / P.alto, x = cx + lado * Math.max(d, 3.15 + R), z = G - 0.2 - rnd() * 1.4;   // (sin montarse en las columnas)
      colocar(P, x, z, a, rnd() * 6, 0.2, masBajoEn(x, z, 1), false).children[0].material = nieveFina;
      colisiones[colisiones.length - 1].techo = 99;
    }
    for (let d = 3.6, k = 0; d < 22; d += 2.2 + rnd() * 3.2, k++) {   // delante: rocas de varios tamaños
      // (sin recolocar al azar, y fuera de la franja de las columnas: ninguna se monta en ellas)
      const pieza = kitRocas[1 + Math.floor(rnd() * 3)], a = 0.9 + rnd() * (rnd() < 0.3 ? 2.6 : 1.4), R = pieza.radio * a / pieza.alto;
      const x = cx + lado * Math.max(d, 3.1 + R), z = G + 0.6 + rnd() * 1.8;
      colocar(pieza, x, z, a, rnd() * 6, 0.25 + rnd() * 0.15, masBajoEn(x, z, R), false);
    }
  }
  // Las pistas: por las dunas, a un lado del paso y en orden, columnas de dos bloques iguales a las del
  // puzle, caídas, inclinadas y medio enterradas, con la cara de la runa hacia el paso y hacia quien llega.
  // Se entierran poco (y sobre el manto de nieve): las runas se leen enteras.
  const pistas = [];
  for (const [k, zp] of [[0, -604], [1, -655], [2, -712]].map(([k, z]) => [k, z])) {
    let x = 0, z = zp;
    for (let intento = 0; intento < 40; intento++) {
      const lado = (k + Math.floor(intento / 2)) % 2 ? 1 : -1, d = 3.4 + (intento % 6) * 0.4;   // junto al paso: no se pasan de largo
      x = caminoX(z) + lado * d;
      let lo = Infinity, hi = -Infinity; for (let a = 0; a < 8; a++) { const h = alturaTerreno(x + Math.cos(a * 0.785) * 1.6, z + Math.sin(a * 0.785) * 1.6); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      if (hi - lo < 1.1 && !colisiones.some(c => !c.rampa && Math.hypot(c.x - x, c.z - z) < c.r + 2.4)) break;
      if (intento % 6 === 5) z -= 3;
    }
    const meta = metas[k], g = new THREE.Group();
    const abajo = bloque([meta.abajo, ...NOMBRES.filter(n => n !== meta.abajo)], false, true), arriba = bloque([meta.arriba, ...NOMBRES.filter(n => n !== meta.arriba)], true, true);
    abajo.m.position.y = 0.8; arriba.m.position.set((rnd() - 0.5) * 0.12, 2.39, (rnd() - 0.5) * 0.1); arriba.m.rotation.y = (rnd() - 0.5) * 0.16;   // gastada: algo movida
    g.add(abajo.m, arriba.m);
    const haciaPaso = Math.sign(caminoX(z) - x), n = new THREE.Vector3(haciaPaso, 0, 1.1).normalize();
    g.rotation.set(-0.42, Math.atan2(n.x, n.z), (rnd() - 0.5) * 0.12, "YXZ");   // la runa mira al paso; recostada hacia atrás
    // Recostada, la arista de delante sube ~0,35 m: se hunde hasta dejarla a ras de la nieve acumulada (el
    // manto, ~0,3 m); así la runa de abajo asoma entera.
    g.position.set(x, masBajoEn(x, z, 1.2) + 0.3 - 0.45, z); scene.add(g);
    colisiones.push({ x, z, r: 1.1, techo: g.position.y + 2.6 });
    pistas.push({ x, z });
  }
  // ── Tras el desfiladero: la columna de cuatro piedras, entre dos simas ──
  // Su solución la guardan cuatro cilindros arcanos alrededor de la quinta plataforma, cubiertos de nieve:
  // con el barrido (el poder de esa plataforma) se descubre la runa de cada uno. El más bajo dice la
  // piedra de abajo; el más alto, la de arriba. (Generador propio: no cambia nada de lo anterior.)
  const rnd4 = generador(4848);
  const col4 = (() => {
    // (dentro de un pivote en su arista de delante, la del lado de la sima: al resolverla gira sobre ella)
    const z = COLUMNA4_Z, x = caminoX(z), y0 = alturaTerreno(x, z) + 0.05, piv = new THREE.Group(), g = new THREE.Group();
    piv.position.set(x, y0, z - 0.85); g.position.set(0, 0, 0.85); piv.add(g); scene.add(piv);
    const orden = () => { const a = NOMBRES.slice(); for (let i = 3; i > 0; i--) { const j = Math.floor(rnd4() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const metas4 = [0, 1, 2, 3].map(() => NOMBRES[Math.floor(rnd4() * 4)]);
    const bloques = [0, 1, 2, 3].map(k => {
      const b = bloque(orden(), false);   // (sin gorro de nieve: al caer, brillaba)
      b.m.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(m => { const c = m.clone(); c.userData.sinNieve = true; return c; }) : (() => { const c = o.material.clone(); c.userData.sinNieve = true; return c; })(); }); setTimeout(() => espolvoreoMapa(b.m), 0);   // (sin la nieve de su forma: tumbada, quedaba en un costado; con nieve hacia arriba en el mundo, que sigue arriba al girar o tumbarse)
      b.m.position.y = 0.8 + k * 1.59; b.m.rotation.z = (rnd4() - 0.5) * 0.02; g.add(b.m);
      b.rot = Math.floor(rnd4() * 4); b.ang = b.rot * Math.PI / 2; b.m.rotation.y = b.ang;
      return b;
    });
    if (bloques.every((b, k) => b.anillo[b.rot] === metas4[k])) { bloques[2].rot = (bloques[2].rot + 1) % 4; bloques[2].ang = bloques[2].rot * Math.PI / 2; bloques[2].m.rotation.y = bloques[2].ang; }
    const col = { x, z, r: 1.15, techo: 99 }; colisiones.push(col);
    return { x, z, g, piv, y0, bloques, metas: metas4, col, sel: 3, brillo: 0, t: -1, puente: [] };
  })();
  // Los monolitos: en el borde de la plataforma, cuatro piedras talladas grandes (como las movibles) de
  // cuatro alturas; la runa, en una cara vertical y plana que mira al centro, tapada por nieve espolvoreada
  // que el barrido se lleva.
  const cilindros = (() => {
    const P5 = PLATAFORMA5, altos = [1.75, 1.95, 2.15, 2.35], sitio = [0, 1, 2, 3];   // (alturas parecidas: estirada, la pieza se deforma; el orden lo dicen los números)
    for (let i = 3; i > 0; i--) { const j = Math.floor(rnd4() * (i + 1)); [sitio[i], sitio[j]] = [sitio[j], sitio[i]]; }
    // La nieve que tapa la runa: motas y grumos blancos, densos en el centro y ralos hacia el borde.
    const cn = document.createElement("canvas"); cn.width = cn.height = 128; const gn = cn.getContext("2d");
    gn.fillStyle = "#000"; gn.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) { const a = rnd4() * 6.283, rr = Math.pow(rnd4(), 0.7) * 62, x = 64 + Math.cos(a) * rr, y = 64 + Math.sin(a) * rr; gn.fillStyle = `rgba(255,255,255,${(0.5 + rnd4() * 0.5) * (1 - rr / 70)})`; gn.beginPath(); gn.arc(x, y, 1 + rnd4() * 4.5 * (1 - rr / 80), 0, 6.283); gn.fill(); }
    const texPolvo = new THREE.CanvasTexture(cn), matPiedra = new THREE.MeshStandardMaterial({ map: texLisaLimpia, roughness: 0.92 });
    matPiedra.userData.nevada = true;
    return [0, 1, 2, 3].map(nivel => {
      const ang = Math.PI / 4 + sitio[nivel] * Math.PI / 2, R = P5.r + 0.85, cx = P5.x + Math.sin(ang) * R, cz = P5.z + Math.cos(ang) * R, h = altos[nivel], w = 1.7;
      // Un bloque tallado como los de la columna (cuadrado, con sus muescas), más alto, con nieve encima.
      const suelo = masBajoEn(cx, cz, 0.8), g = new THREE.Group(); g.position.set(cx, suelo, cz); scene.add(g);
      const haciaC = new THREE.Vector3(P5.x - cx, 0, P5.z - cz).normalize(), yR = h * 0.58, H = h + 0.3;
      g.rotation.y = Math.atan2(haciaC.x, haciaC.z) + (rnd4() - 0.5) * 0.1;   // una cara, hacia el centro
      const m = new THREE.Mesh(geoBloque(), Array(6).fill(matPiedra)); m.scale.set(w / 1.7, H / 1.6, w / 1.7); m.position.y = H / 2 - 0.3; m.castShadow = m.receiveShadow = true; g.add(m);   // (en lista, como los bloques de la columna: la misma nieve y el mismo tono)
      const gorro = gorroNieve(); gorro.scale.x *= w / 1.7; gorro.scale.z *= w / 1.7; gorro.position.y = h - 0.03; g.add(gorro);
      g.updateMatrixWorld(true);
      const caraN = new THREE.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), mejor = { fuera: w / 2 + 0.03 };
      // La runa, tallada, y encima su nieve.
      const c = document.createElement("canvas"); c.width = c.height = 256; const q = c.getContext("2d"); q.lineCap = q.lineJoin = "round";
      // (la runa algo más pequeña, arriba; debajo, tallado, su número: I la piedra de arriba, IV la de abajo)
      q.save(); q.translate(128, 92); q.scale(0.68, 0.68); q.translate(-128, -128);
      q.save(); q.translate(2, 3); q.beginPath(); RUNAS_P[metas4De(nivel)](q); q.strokeStyle = "rgba(255,255,255,.35)"; q.lineWidth = 24; q.stroke(); q.restore();
      q.beginPath(); RUNAS_P[metas4De(nivel)](q); q.strokeStyle = "#1e1d20"; q.lineWidth = 18; q.stroke(); q.restore();
      const num = ["IV", "III", "II", "I"][nivel];
      q.font = "700 78px Georgia, 'Times New Roman', serif"; q.textAlign = "center"; q.textBaseline = "middle";
      q.fillStyle = "rgba(255,255,255,.4)"; q.fillText(num, 130, 219); q.fillStyle = "#1e1d20"; q.fillText(num, 128, 216);
      const runa = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, roughness: 0.9, emissive: 0xbfe2ff, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
      runa.material.userData.suelo = true;
      const sitioR = new THREE.Vector3(cx, suelo + yR, cz).addScaledVector(caraN, mejor.fuera);
      runa.position.copy(sitioR); runa.lookAt(sitioR.clone().add(caraN)); scene.add(runa);
      const polvo = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshStandardMaterial({ color: TONO_NIEVE, alphaMap: texPolvo, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 }));
      polvo.material.userData.suelo = true;
      polvo.position.copy(sitioR).addScaledVector(caraN, 0.01); polvo.lookAt(polvo.position.clone().add(caraN)); scene.add(polvo);
      colisiones.push({ x: cx, z: cz, r: w * 0.5, techo: suelo + h });
      return { x: cx, z: cz, nivel, g, polvo, runa, haciaC: caraN, base: polvo.position.clone(), t: -1 };
    });
  })();
  function metas4De(nivel) { return col4.metas[nivel]; }
  let t = -1;
  return {
    col4, cilindros,
    columnas, pistas, get resuelto() { return t >= 0; },
    // Como con las rocas movibles: la columna de al lado o la que está a la vista delante (hasta 14 m);
    // el bloque de arriba o, agachado, el de abajo.
    objetivo(x, z, ad, abajo) {
      if (t >= 0) return null;
      let mejor = null, dm = 14;
      for (const c of columnas) { const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz), del = (dx * ad.x + dz * ad.z) / (d || 1); if ((d < 3 || del > 0.64) && d < dm) { dm = d; mejor = c; } }
      if (!mejor) return null;
      const cual = abajo ? "abajo" : "arriba", b = mejor[cual];
      b.centro.set(mejor.g.position.x, mejor.g.position.y + b.m.position.y, mejor.g.position.z);
      return { c: mejor, cual, centro: b.centro };
    },
    girar(c, cual) { c[cual].rot = (c[cual].rot + 1) % 4; },
    // La columna de cuatro: la piedra marcada (empieza por la de arriba); agachado, la marca baja una piedra.
    objetivo4(x, z, ad) {
      const c = col4; if (c.t >= 0) return null;
      const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz), del = (dx * ad.x + dz * ad.z) / (d || 1);
      if (!(d < 3 || (del > 0.64 && d < 9))) return null;
      const b = c.bloques[c.sel]; b.centro.set(c.x, c.y0 + b.m.position.y, c.z);
      return { c, b, centro: b.centro };
    },
    girar4() { const b = col4.bloques[col4.sel]; b.rot = (b.rot + 1) % 4; },
    bajar4() { col4.sel = (col4.sel + 3) % 4; },
    // El monolito tapado que toca: el de al lado o el que está a la vista delante (hasta 6 m).
    cilindroCerca(x, z, ad) {
      let mejor = null, dm = 6;
      for (const c of cilindros) { if (c.t >= 0) continue; const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz), del = ad ? (dx * ad.x + dz * ad.z) / (d || 1) : 1; if ((d < 2.4 || (del > 0.7 && d < 6)) && d < dm) { dm = d; mejor = c; } }
      return mejor;
    },
    barrer(c) { if (c.t < 0) c.t = 0; },
    alineada: c => c.abajo.anillo[c.abajo.rot] === c.meta.abajo && c.arriba.anillo[c.arriba.rot] === c.meta.arriba,
    actualizar(dt) {
      let todas = true;
      for (const c of columnas) {
        let quieta = true;
        for (const b of [c.abajo, c.arriba]) {
          // Siempre en el mismo sentido: el ángulo destino crece un cuarto de vuelta por giro.
          let meta = b.rot * Math.PI / 2; while (meta < b.ang - 1e-3) meta += Math.PI * 2;
          b.ang += Math.min(meta - b.ang, dt * 2.6); b.m.rotation.y = b.ang;
          if (meta - b.ang > 0.01) quieta = false;
        }
        const ok = quieta && this.alineada(c); if (!ok) todas = false;
        c.brillo += ((ok ? 1 : 0) - c.brillo) * (1 - Math.exp(-dt * 3));
        for (const b of [c.abajo, c.arriba]) for (const m of b.mats) m.emissiveIntensity = c.brillo * 0.75;
      }
      if (todas && t < 0) { t = 0; rotular("Las columnas se hunden.", 3); musica.viento(0.45, 0.6); }
      // La columna de cuatro.
      { const c = col4; let quieta = true;
        for (const b of c.bloques) { let meta = b.rot * Math.PI / 2; while (meta < b.ang - 1e-3) meta += Math.PI * 2; b.ang += Math.min(meta - b.ang, dt * 2.6); b.m.rotation.y = b.ang; if (meta - b.ang > 0.01) quieta = false; }
        const ok = quieta && c.bloques.every((b, k) => b.anillo[b.rot] === c.metas[k]);
        c.brillo += ((ok ? 1 : 0) - c.brillo) * (1 - Math.exp(-dt * 3));
        for (const b of c.bloques) for (const m of b.mats) m.emissiveIntensity = c.brillo * 0.75;
        if (ok && c.t < 0) { c.t = 0; rotular("La columna cae sobre la sima.", 3); musica.viento(0.45, 0.6); }
        if (c.t >= 0) {
          // Tiembla, se inclina despacio, cae cada vez más deprisa y se asienta en los dos bordes (queda
          // a ~0,6 m sobre el suelo: se sube andando).
          c.t += dt;
          const tiembla = c.t < 1.2 ? Math.sin(c.t * 40) * 0.006 * suave(0, 0.3, c.t) : 0, f = clamp((c.t - 1.2) / 1.6, 0, 1);
          c.piv.rotation.x = -Math.PI / 2 * f * f + tiembla;
          c.piv.position.y = c.y0 - 1.1 * suave(2.75, 3.1, c.t) + (c.t > 2.8 && c.t < 3.3 ? Math.sin((c.t - 2.8) * 25) * 0.04 * (3.3 - c.t) : 0);
          if (c.t > 2.8 && !c.puente.length) {
            const i = colisiones.indexOf(c.col); if (i >= 0) colisiones.splice(i, 1);
            for (let k = 0; k < 4; k++) { const q = { x: c.x, z: c.z - 0.85 - 0.8 - k * 1.59, r: 0.95, techo: c.y0 - 1.1 + 1.7 }; colisiones.push(q); c.puente.push(q); }
            efectoEspiral = Math.max(efectoEspiral, 1); musica.viento(0.5, 0.5);
          }
          if (c.t > 0.8 && c.t < 3.2) efectoEspiral = Math.max(efectoEspiral, 0.4);
        } }
      // Los cilindros: el barrido se lleva la funda (sube, se abre y se deshace) y la runa se enciende un poco.
      for (const c of cilindros) if (c.t >= 0 && c.t < 2) {
        // El barrido: la nieve se despega, se abre y se la lleva el viento de lado.
        c.t += dt; const k = suave(0, 1.3, c.t);
        c.polvo.material.opacity = 1 - k; c.polvo.scale.setScalar(1 + k * 0.6);
        c.polvo.position.copy(c.base).addScaledVector(c.haciaC, k * 0.4).add(new THREE.Vector3(0, k * 0.5, 0));
        c.runa.material.emissiveIntensity = 0.35 * suave(0.6, 1.6, c.t) * (1 - suave(1.6, 2, c.t) * 0.6);
        if (c.t >= 2) c.polvo.visible = false;
      }
      if (t >= 0) {
        t += dt;
        const k = suave(0.8, 4.2, t);
        for (const c of columnas) { c.g.position.y = c.y0 - k * 4.3; c.g.position.x = c.x + Math.sin(t * 37 + c.x) * 0.03 * (k > 0 && k < 1 ? 1 : 0); }
        if (t > 0.8) for (const c of columnas) { const i = colisiones.indexOf(c.col); if (i >= 0) { colisiones.splice(i, 1); dejarHueco(c.x, c.z, 1.0); hundirNieve(c.x, c.z, 1.1); } }   // al hundirse, la marca en la nieve (como al apartar una roca)
        if (t > 0.8 && t < 4.2) efectoEspiral = Math.max(efectoEspiral, 0.4);
      }
    },
  };
})();

// ─── Bastón (láminas 27 y 28) ──────────────────────────────────────────────
const madera = plano("#3b3633");
const LARGO_BASTON = 1.3, AGARRE_BASTON = 0.74;
function crearBaston(etapa) {
  // Remate como la referencia: aro grueso y facetado, abierto por arriba, unido al fuste por una
  // horquilla en Y. Una luz flota sobre el aro mientras se hace magia.
  const g = new THREE.Group(), piedra = new THREE.MeshStandardMaterial({ color: "#3e3834", roughness: 0.85, flatShading: true });
  const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, LARGO_BASTON, 6), piedra);
  fuste.position.y = LARGO_BASTON / 2;
  // Etapa 1: apenas un gesto, un arco corto que sale de la base hacia un lado (lámina 27).
  // Con cada etapa el arco sube hasta cerrar el círculo.
  const R = 0.105, arco = Math.PI * 2 * (0.22 + (etapa - 1) / 6 * 0.78);
  const remate = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 5, 11, arco), piedra);
  remate.rotation.z = -Math.PI / 2;                              // empieza abajo, en la unión con el fuste
  remate.position.y = LARGO_BASTON + 0.06 + R;
  const horquilla = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.021, 0.08, 6), piedra);
  horquilla.position.y = LARGO_BASTON + 0.04;
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false }));
  luz.position.y = remate.position.y;                            // en el centro del futuro círculo
  const hl = halo(0xe8f2ff); hl.scale.setScalar(1.3); luz.add(hl); luz.userData.halo = hl;   // su resplandor
  g.add(fuste, remate, horquilla, luz);
  g.userData = { luz, piedra, remate };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
const baston = crearBaston(1);
function crecerBaston(etapa) { const m = baston.userData.remate; m.geometry.dispose(); m.geometry = new THREE.TorusGeometry(0.105, 0.025, 5, 11, Math.PI * 2 * (0.22 + (etapa - 1) / 6 * 0.78)); }   // (un trozo más del aro)
baston.position.set(PLATAFORMA.x, PLATAFORMA.techo - 0.35, PLATAFORMA.z);
scene.add(baston);

// ─── Blizzard ──────────────────────────────────────────────────────────────
// El modelo de Mixamo mide 97 cm; aquí mide 1 B.
const ESC = B / 97;
const blizzard = new THREE.Group(), figura = gPersonaje.scene;
figura.scale.setScalar(ESC);
blizzard.add(figura);
scene.add(blizzard);
// El personaje en caras grandes: una red de triángulos irregulares sobre sus UV; cada triángulo, con su inclinación y su tono.
function facetarPantalla(m, f, N) { if (!m || m.userData.facetaP) return; m.userData.facetaP = true; const prev = m.onBeforeCompile, ck = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r);
    sh.vertexShader = "varying vec2 vUvF;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vUvF = uv;");
    sh.fragmentShader = `varying vec2 vUvF;
float hsP(vec2 p) { vec3 q = fract(vec3(mod(p.xyx, 289.0)) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 jpP(vec2 c) { return c + (vec2(hsP(c), hsP(c + 17.3)) - 0.5) * 0.6; }
float ladoP(vec2 p, vec2 a, vec2 b) { return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); }
bool dentroP(vec2 p, vec2 a, vec2 b, vec2 c) { float d1 = ladoP(p, a, b), d2 = ladoP(p, b, c), d3 = ladoP(p, c, a), e = 1e-4; return !((d1 < -e || d2 < -e || d3 < -e) && (d1 > e || d2 > e || d3 > e)); }
vec2 celdaP(vec2 x) { vec2 c0 = floor(x);
  for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { vec2 c = c0 + vec2(float(dx), float(dy)), p00 = jpP(c), p10 = jpP(c + vec2(1.0, 0.0)), p01 = jpP(c + vec2(0.0, 1.0)), p11 = jpP(c + 1.0);
    if (hsP(c + 3.7) > 0.5) { if (dentroP(x, p00, p10, p11)) return c * 2.0 + 0.3; if (dentroP(x, p00, p11, p01)) return c * 2.0 + 1.1; }
    else { if (dentroP(x, p00, p10, p01)) return c * 2.0 + 0.7; if (dentroP(x, p10, p11, p01)) return c * 2.0 + 1.5; } }
  return c0; }
` + sh.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
    { vec2 cP = celdaP(vUvF * vec2(${N.toFixed(1)}, ${(N * 0.85).toFixed(1)}));
      vec3 tW = vec3(hsP(cP) - 0.5, hsP(cP + 5.1) - 0.5, hsP(cP + 8.3) - 0.5) * ${(f * 0.65).toFixed(2)};
      vec3 nE = normal + (viewMatrix * vec4(tW, 0.0)).xyz; if (dot(nE, nE) > 1e-6) normal = normalize(nE);
      diffuseColor.rgb *= 1.0 - ${(f * 0.11).toFixed(3)} + ${(f * 0.11).toFixed(3)} * hsP(cP + 9.7); }`); };
  m.customProgramCacheKey = () => ck + "|facetaP" + f + "," + N; m.needsUpdate = true; }
figura.traverse(o => { if (o.isMesh) { o.frustumCulled = false; } });
const mixer = new THREE.AnimationMixer(figura);
const acciones = {};
for (const clip of gPersonaje.animations) {
  const a = mixer.clipAction(clip);
  if (["saltar", "aterrizar", "arrodillarse", "levantarse", "tambalearse", "alzar", "lanzar", "llamar"].includes(clip.name)) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
  acciones[clip.name] = a;
}
let accion = null;
function poner(nombre, fundido = 0.25, ritmo = 1, desde = 0) {
  const a = acciones[nombre];
  a.timeScale = ritmo;
  if (accion === a) return;
  a.reset(); a.time = desde; a.setEffectiveWeight(1); a.play();
  if (accion) accion.crossFadeTo(a, fundido, false);
  accion = a;
}
const hueso = n => figura.getObjectByName("mixamorig" + n);
// Manos más pequeñas, para que asomen menos de las mangas (las animaciones no tocan la escala).
for (const n of ["LeftHand", "RightHand"]) hueso(n).scale.setScalar(0.72);

// Pies en el suelo y capa colocada, midiendo la pose de reposo con Blizzard en el origen.
poner("quieto_libre", 0); mixer.update(0); blizzard.updateMatrixWorld(true);
const enMundo = n => hueso(n).getWorldPosition(new THREE.Vector3());
hueso("LeftHand").scale.setScalar(0.86); hueso("RightHand").scale.setScalar(0.86);   // muñecas más cortas: asoman menos de la manga
figura.position.y = -Math.min(enMundo("LeftToeBase").y, enMundo("RightToeBase").y) - 0.025;   // el pie, algo hundido en la nieve
blizzard.updateMatrixWorld(true);
// ─── Capucha amarilla ──────────────────────────────────────────────────────
// La del propio modelo: viene amarilla en su textura, con sus pliegues. La capa usa ese mismo tono.
const AMARILLO = new THREE.Color(0.72, 0.52, 0.13);   // el de la textura de la capucha (se apaga igual que ella, en el sombreado)

// ─── Esclavina ─────────────────────────────────────────────────────────────
// La parte de arriba de la capa es una copia exacta de la espalda, la nuca y lo alto de los hombros del
// propio modelo, algo separada hacia fuera: va con los mismos huesos y encaja en cualquier gesto. La tela
// de la capa sale de su borde de abajo («anclas»).
const esclavina = (() => {
  let cuerpo = null; figura.traverse(o => { if (o.isSkinnedMesh && !cuerpo) cuerpo = o; });
  const g = cuerpo.geometry, pz = g.attributes.position, nm = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = cuerpo.skeleton;
  g.computeBoundingBox();
  const m = (g.boundingBox.max.y - g.boundingBox.min.y) / 1.75, C = ["getX", "getY", "getZ", "getW"], arriba = new THREE.Vector3(0, 1, 0);
  const idx = n => sk.bones.findIndex(b => b.name === "mixamorig" + n);
  // Los pesos pueden venir como enteros normalizados (getX no los convierte en esta versión).
  const escala = sw.normalized ? (sw.array instanceof Uint8Array ? 255 : 65535) : 1, peso = (k, e) => sw[e](k) / escala;
  const principal = k => { let h = -1, w = -1; for (const e of C) if (sw[e](k) > w) { w = sw[e](k); h = si[e](k); } return h; };
  // Posición de reposo de un hueso, en el espacio de la malla.
  const bindInv = cuerpo.bindMatrix.clone().invert();
  const bp = n => new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[idx(n)].clone().invert()).applyMatrix4(bindInv);
  const cuello = bp("Neck"), hi = bp("LeftArm"), hd = bp("RightArm");
  const alante = new THREE.Vector3().subVectors(hi, hd).setY(0).cross(arriba).normalize(), ladoV = new THREE.Vector3().crossVectors(alante, arriba);
  const yH = (hi.y + hd.y) / 2, mitad = hi.distanceTo(hd) / 2, yAbajo = bp("Spine").y + 0.02 * m, yTope = cuello.y + 0.03 * m;
  // Separación de la espalda: pegada arriba, se levanta hacia abajo.
  const sepDe = y => (0.014 + 0.1 * clamp((yH - y) / (yH - yAbajo), 0, 1) ** 1.5) * m;
  const L = mitad * 1.2;                                            // media anchura: laterales rectos
  // Por debajo de la costura de arriba de la capa no se dibuja: ahí solo se ve la tela (nada en los omoplatos).
  const yCostura = yAbajo + 0.17 * m;
  const tronco = new Set(["Spine", "Spine1", "Spine2", "Neck", "LeftShoulder", "RightShoulder"].map(idx));
  const lat = new Float32Array(pz.count), fondo = new Float32Array(pz.count), dentro = new Uint8Array(pz.count), cerca = new Uint8Array(pz.count), _p = new THREE.Vector3();
  for (let k = 0; k < pz.count; k++) {
    _p.fromBufferAttribute(pz, k).sub(cuello); lat[k] = _p.dot(ladoV); fondo[k] = _p.dot(alante);
    const y = pz.getY(k);
    // La espalda entera de lado a lado hasta la nuca; por delante, solo lo alto de los hombros.
    const zona = fondo[k] <= 0.01 * m;                              // solo por detrás: nada por delante
    dentro[k] = tronco.has(principal(k)) && y >= yAbajo && y <= yTope && Math.abs(lat[k]) <= L && zona ? 1 : 0;
    cerca[k] = y >= yAbajo - 0.1 * m && y <= yTope && Math.abs(lat[k]) <= L * 1.5 && zona ? 1 : 0;   // se recorta a L y yAbajo
  }
  const nuevo = new Int32Array(pz.count).fill(-1), pos = [], nor = [], ski = [], skw = [], ind = [], ia = g.index.array;
  const usar = k => {
    if (nuevo[k] < 0) {
      nuevo[k] = pos.length / 3;
      // Bordes rectos: lo que pasa de los lados o de abajo se lleva justo al borde.
      _p.fromBufferAttribute(pz, k); if (Math.abs(lat[k]) > L) _p.addScaledVector(ladoV, Math.sign(lat[k]) * L - lat[k]); if (_p.y < yAbajo) _p.y = yAbajo;
      const sep = sepDe(_p.y);
      pos.push(_p.x + nm.getX(k) * sep, _p.y + nm.getY(k) * sep, _p.z + nm.getZ(k) * sep); nor.push(nm.getX(k), nm.getY(k), nm.getZ(k));
      for (const e of C) { ski.push(si[e](k)); skw.push(peso(k, e)); }
    }
    return nuevo[k];
  };
  for (let t = 0; t < ia.length; t += 3) if (cerca[ia[t]] && cerca[ia[t + 1]] && cerca[ia[t + 2]] && (dentro[ia[t]] || dentro[ia[t + 1]] || dentro[ia[t + 2]])) ind.push(usar(ia[t]), usar(ia[t + 1]), usar(ia[t + 2]));
  // Perfil sin aristas: cada triángulo en cuatro (los vértices nuevos, a medio camino, con los pesos
  // de piel mezclados) y dos pasadas de suavizado que no tocan el borde.
  {
    const medios = new Map(), viejo = ind.splice(0);
    const medio = (a, b) => {
      const clave = a < b ? a + "_" + b : b + "_" + a; if (medios.has(clave)) return medios.get(clave);
      const n = pos.length / 3;
      for (let e = 0; e < 3; e++) { pos.push((pos[a * 3 + e] + pos[b * 3 + e]) / 2); nor.push((nor[a * 3 + e] + nor[b * 3 + e]) / 2); }
      const pesos = new Map();
      for (const v of [a, b]) for (let e = 0; e < 4; e++) if (skw[v * 4 + e]) pesos.set(ski[v * 4 + e], (pesos.get(ski[v * 4 + e]) || 0) + skw[v * 4 + e] / 2);
      const mejores = [...pesos].sort((x, y) => y[1] - x[1]).slice(0, 4), suma = mejores.reduce((x, y) => x + y[1], 0);
      for (let e = 0; e < 4; e++) { ski.push(mejores[e] ? mejores[e][0] : 0); skw.push(mejores[e] ? mejores[e][1] / suma : 0); }
      medios.set(clave, n); return n;
    };
    for (let t = 0; t < viejo.length; t += 3) {
      const [a, b, c] = [viejo[t], viejo[t + 1], viejo[t + 2]], ab = medio(a, b), bc = medio(b, c), ca = medio(c, a);
      ind.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    }
    const vecinos = Array.from({ length: pos.length / 3 }, () => new Set()), aristas = new Map();
    for (let t = 0; t < ind.length; t += 3) for (let q = 0; q < 3; q++) {
      const a = ind[t + q], b = ind[t + (q + 1) % 3]; vecinos[a].add(b); vecinos[b].add(a);
      const clave = a < b ? a + "_" + b : b + "_" + a; aristas.set(clave, (aristas.get(clave) || 0) + 1);
    }
    const borde = new Uint8Array(vecinos.length);
    for (const [clave, n] of aristas) if (n === 1) for (const v of clave.split("_")) borde[+v] = 1;
    for (let pasada = 0; pasada < 2; pasada++) {
      const nuevo2 = pos.slice();
      for (let v = 0; v < vecinos.length; v++) {
        if (borde[v] || !vecinos[v].size) continue;
        for (let e = 0; e < 3; e++) { let m2 = 0; for (const w of vecinos[v]) m2 += pos[w * 3 + e]; nuevo2[v * 3 + e] = pos[v * 3 + e] * 0.5 + m2 / vecinos[v].size * 0.5; }
      }
      pos.splice(0, pos.length, ...nuevo2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(ski, 4)); geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skw, 4)); geo.setIndex(ind.filter((_, n) => { const t = n - n % 3; return [0, 1, 2].every(q => pos[ind[t + q] * 3 + 1] >= yCostura); }));
  const malla = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: AMARILLO, roughness: 1, metalness: 0, skinning: true, side: THREE.DoubleSide }));
  malla.bind(sk, cuerpo.bindMatrix); malla.frustumCulled = false; malla.castShadow = true; malla.receiveShadow = false;
  malla.position.copy(cuerpo.position); malla.quaternion.copy(cuerpo.quaternion); malla.scale.copy(cuerpo.scale); cuerpo.parent.add(malla);
  // Anclas de la tela: dos filas de puntos justo sobre la superficie de la esclavina (de un lado al
  // otro), una alta y otra cerca de su borde de abajo. Cada punto se busca con un rayo desde detrás y
  // guarda el triángulo donde cae: se mueve con los mismos huesos que la esclavina, pegado a ella.
  const _base = new THREE.Vector3(), _mat = new THREE.Matrix4(), _q = new THREE.Vector3();
  const vtx = i => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  const rayo = new THREE.Ray(), _t = new THREE.Triangle(), _bar = new THREE.Vector3();
  const anclar = (s, y) => {
    rayo.origin.copy(cuello).addScaledVector(ladoV, s).addScaledVector(alante, -0.6 * m).setY(y); rayo.direction.copy(alante);
    let mejor = null, dMin = Infinity;
    for (let t = 0; t < ind.length; t += 3) {
      const a = vtx(ind[t]), b = vtx(ind[t + 1]), c = vtx(ind[t + 2]), h = rayo.intersectTriangle(a, b, c, false, _q);
      if (h) { const d = h.distanceTo(rayo.origin); if (d < dMin) { dMin = d; _t.set(a, b, c); _t.getBarycoord(h, _bar); mejor = { tri: [ind[t], ind[t + 1], ind[t + 2]], bar: _bar.toArray(), fuera: 0.006 * m }; } }
    }
    return mejor;
  };
  const filas = [yAbajo + 0.2 * m, yAbajo + 0.035 * m].map(y => {
    const fila = [];
    for (let j = 0; j < 11; j++) {
      let a = null;
      for (let enc = 0.97; !a && enc > 0.3; enc -= 0.05) a = anclar((j / 10 * 2 - 1) * L * enc, y);   // en los bordes, algo hacia dentro si no da
      fila.push(a || fila[fila.length - 1]);
    }
    return fila;
  });
  const pielDe = (i, out) => {                                      // un vértice de la esclavina, en el mundo
    _base.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(cuerpo.bindMatrix); out.set(0, 0, 0);
    for (let e = 0; e < 4; e++) { const w = skw[i * 4 + e]; if (!w) continue; const h = ski[i * 4 + e]; _mat.multiplyMatrices(sk.bones[h].matrixWorld, sk.boneInverses[h]); out.addScaledVector(_p.copy(_base).applyMatrix4(_mat), w); }
    return out;
  };
  const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
  return {
    malla,
    // Las dos filas de anclas en el mundo, en el gesto de ahora (encima de la esclavina, hacia fuera).
    anclas(arriba, abajo, fuera) {
      [arriba, abajo].forEach((out, f) => filas[f].forEach((a, j) => {
        pielDe(a.tri[0], _v1); pielDe(a.tri[1], _v2); pielDe(a.tri[2], _v3);
        out[j].copy(_v1).multiplyScalar(a.bar[0]).addScaledVector(_v2, a.bar[1]).addScaledVector(_v3, a.bar[2]).addScaledVector(fuera, 0.006);
      }));
    },
  };
})();

// ─── Capa de tela ──────────────────────────────────────────────────────────
// Capa de espalda, cosida a los hombros: el borde de arriba va cada fotograma sobre los hombros y la
// espalda (sigue cualquier gesto); el resto es una red de tela con inercia, gravedad y viento, rigidez
// de doblado (sin pliegues horizontales) y choques con el cuerpo, el suelo y el plano del pecho (nunca
// pasa por delante). Se dibuja con una malla lisa interpolada sobre la red, con pliegues verticales.
const capaTela = (() => {
  const NI = 13, NJ = 11, LARGO_CAPA = 0.8, VUELO_ABAJO = 1.9;
  const NR = 30, NC = 24;
  const P = [], Q = [], A = [];
  for (let k = 0; k < NI * NJ; k++) { P.push(new THREE.Vector3()); Q.push(new THREE.Vector3()); A.push(new THREE.Vector3()); }
  // Malla visible.
  // Dos caras (por fuera y por dentro, a GROSOR) unidas por el canto: la tela tiene cuerpo.
  const N = NR * NC, GROSOR = 0.014, tono = new Float32Array(N * 2 * 3).fill(1);
  const geo = new THREE.BufferGeometry(), vert = new Float32Array(N * 2 * 3), uv = new Float32Array(N * 2 * 2), idx = [];
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) for (const l of [0, N]) { uv[(l + r * NC + c) * 2] = c / (NC - 1); uv[(l + r * NC + c) * 2 + 1] = 1 - r / (NR - 1); }
  const corte0 = c => [0, 1, 0, 2, 1, 0, 0, 1, 3, 1, 0, 0, 2, 0, 1, 2, 0, 1, 0, 0, 2, 1, 0, 1][c] || 0;   // (el borde de abajo, rasgado: desde el santuario de la onda)
  const hacerIdx = rasgada => { const idx = [], corte = c => rasgada ? corte0(c) : 0;
    for (let r = 0; r < NR - 1; r++) for (let c = 0; c < NC - 1; c++) { if (r >= NR - 1 - corte(c)) continue; const a = r * NC + c; idx.push(a, a + NC, a + 1, a + 1, a + NC, a + NC + 1); idx.push(N + a, N + a + 1, N + a + NC, N + a + 1, N + a + NC + 1, N + a + NC); }
    const canto = (a, b) => idx.push(a, b, N + a, b, N + b, N + a);
    for (let c = 0; c < NC - 1; c++) { canto(c + 1, c); if (!corte(c)) canto((NR - 1) * NC + c, (NR - 1) * NC + c + 1); }
    for (let r = 0; r < NR - 1; r++) { canto(r * NC, (r + 1) * NC); canto((r + 1) * NC + NC - 1, r * NC + NC - 1); }
  return idx; };
  const idxEntera = hacerIdx(false), idxRasgada = hacerIdx(true); idx.push(...idxEntera);
  geo.setAttribute("position", new THREE.BufferAttribute(vert, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setAttribute("color", new THREE.BufferAttribute(tono, 3)); geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: THREE.DoubleSide, vertexColors: true });   // como la capucha (el amarillo va en el color de cada vértice: así caben manchas de nieve)
  const amaC = new THREE.Color(AMARILLO), nieveCapa = new THREE.Color(TONO_NIEVE).multiplyScalar(0.93);
  // Por dentro, algo más oscura.
  mat.onBeforeCompile = sh => { sh.uniforms.uMuescas = capaE.u; sh.vertexShader = "varying vec2 vUvCapa;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vUvCapa = uv;"); sh.fragmentShader = "uniform vec3 uMuescas; varying vec2 vUvCapa;\n" + sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb *= 0.9;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
 if (uMuescas.x > 0.5) { float N = floor(uMuescas.x + 0.001), u = vUvCapa.x * N, k = floor(u), f = fract(u) - 0.5, v = abs(vUvCapa.y - 0.62) * 9.0; float rombo = 1.0 - smoothstep(0.26, 0.34, abs(f) * 1.6 + v);   /* (las muescas: rombos en una fila de la capa) */
   float llena = clamp(uMuescas.y - k, 0.0, 1.0); vec3 cM = mix(vec3(0.35, 0.32, 0.28), vec3(1.0, 0.86, 0.5) * (1.6 + 0.4 * sin(uMuescas.z * 3.0 + k)), llena); diffuseColor.rgb = mix(diffuseColor.rgb, cM * 0.5, rombo * 0.85); totalEmissiveRadiance += cM * rombo * llena * 0.9; }`); };   /* (por dentro, algo más oscura; y las muescas de la capa) */
  const malla = new THREE.Mesh(geo, mat); malla.frustumCulled = false; malla.castShadow = false; malla.receiveShadow = false;   // sin sombra sobre el cuerpo
  scene.add(malla);
  const hIzq = hueso("LeftArm"), hDer = hueso("RightArm"), hCuello = hueso("Neck"), hEspalda = hueso("Spine2");
  const CAPSULAS = [["Hips", "Spine2", 0.17], ["Spine2", "Neck", 0.13], ["LeftArm", "LeftForeArm", 0.13], ["LeftForeArm", "LeftHand", 0.12],
    ["RightArm", "RightForeArm", 0.13], ["RightForeArm", "RightHand", 0.12], ["LeftUpLeg", "LeftLeg", 0.17], ["LeftLeg", "LeftFoot", 0.14],
    ["RightUpLeg", "RightLeg", 0.17], ["RightLeg", "RightFoot", 0.14]].map(([a, b, r]) => ({ a: hueso(a), b: hueso(b), r, pa: new THREE.Vector3(), pb: new THREE.Vector3() }));
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _v = new THREE.Vector3(), _w = new THREE.Vector3();
  const atras = new THREE.Vector3(), lado = new THREE.Vector3(), centro = new THREE.Vector3();
  const alSegmento = (p, cap) => { _d.subVectors(cap.pb, cap.pa); const t = clamp(_c.subVectors(p, cap.pa).dot(_d) / Math.max(1e-6, _d.lengthSq()), 0, 1); return _c.copy(cap.pa).addScaledVector(_d, t); };
  const largoV = LARGO_CAPA / (NI - 2), FIJAS = 2 * NJ;           // las dos primeras filas van cosidas
  // Forma de reposo: cosida a la esclavina por dos filas; desde la de abajo sigue en su misma dirección
  // (sin quiebro de perfil) y se va dejando caer, abriéndose hacia abajo.
  const T = Array.from({ length: NJ }, () => new THREE.Vector3()), T2 = Array.from({ length: NJ }, () => new THREE.Vector3());
  const _l = new THREE.Vector3(), _dir = new THREE.Vector3(), _cae = new THREE.Vector3(), _paso = new THREE.Vector3();
  let correS = 0;
  const formar = () => {
    hCuello.getWorldPosition(centro);
    atras.set(-Math.sin(rumbo), 0, -Math.cos(rumbo)); lado.set(Math.cos(rumbo), 0, -Math.sin(rumbo));
    esclavina.anclas(T, T2, atras);
    _l.subVectors(T2[NJ - 1], T2[0]).setY(0); const anchoT = _l.length() / 2; _l.normalize();
    const giro = lerp(Math.atan(0.2), 1.25, alzado);   // (cae casi recta: pegada a la espalda)              // hacia dónde cae: en diagonal; al saltar, levantada
    _cae.set(0, -Math.cos(giro), 0).addScaledVector(atras, Math.sin(giro));
    for (let j = 0; j < NJ; j++) {
      const t = j / (NJ - 1) * 2 - 1;
      A[j].copy(T[j]); A[NJ + j].copy(T2[j]);
      _dir.subVectors(T2[j], T[j]).normalize();
      for (let i = 2; i < NI; i++) {
        const g = (i - 1) / (NI - 2);                                // 0 en la costura … 1 abajo
        _paso.copy(_dir).lerp(_cae, suave(0, 0.45, g)).normalize().multiplyScalar(largoV);
        A[i * NJ + j].copy(A[(i - 1) * NJ + j]).add(_paso);
      }
      for (let i = 2; i < NI; i++) {
        const g = (i - 1) / (NI - 2);
        A[i * NJ + j].addScaledVector(_l, t * anchoT * ((VUELO_ABAJO - 1) * g + 0.08 * Math.min(1, g * 4))).addScaledVector(lado, desvio * g)
          .addScaledVector(atras, 0.03 + 0.04 * Math.min(1, g * 4));   // algo más ancha arriba y separada en ángulo (sin quiebro a media espalda); despegada ya desde el anclaje
        if (i === NI - 1) A[i * NJ + j].y -= 0.06 * Math.cos(t * Math.PI / 2);   // borde de abajo algo convexo
      }
    }
  };
  const atar = (a, b, largo, k) => {
    _w.subVectors(P[b], P[a]); const d = _w.length() || 1e-6, e = (d - largo) / d;
    if (b < FIJAS) return;
    if (a < FIJAS) P[b].addScaledVector(_w, -e * k); else { P[a].addScaledVector(_w, e * 0.5 * k); P[b].addScaledVector(_w, -e * 0.5 * k); }
  };
  const largoH = [];
  let iniciada = false, ultimo = new THREE.Vector3(), alzado = 0, desvio = 0;
  const hManos = [hueso("LeftHand"), hueso("RightHand")], _m = new THREE.Vector3();
  const catmull = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  const coord = (i, j, e) => P[clamp(i, 0, NI - 1) * NJ + clamp(j, 0, NJ - 1)].getComponent(e);
  return {
    malla, P, A, estado: () => [+desvio.toFixed(2), +alzado.toFixed(2)],
    rasgar(si) { geo.setIndex(si ? idxRasgada : idxEntera); },
    actualizar(dt, viento, suelo) {
      dt = clamp(dt, 0, 1 / 30);
      blizzard.updateMatrixWorld(true);
      alzado = lerp(alzado, viento.alzado || 0, 1 - Math.exp(-dt * 6));
      // Una mano que va atrás (al saltar, al agacharse) aparta la capa hacia el otro lado.
      hCuello.getWorldPosition(centro); atras.set(-Math.sin(rumbo), 0, -Math.cos(rumbo)); lado.set(Math.cos(rumbo), 0, -Math.sin(rumbo));
      let aparta = 0;
      for (const h of hManos) { h.getWorldPosition(_m).sub(centro); aparta -= Math.sign(_m.dot(lado)) * clamp((_m.dot(atras) - 0.02) / 0.2, 0, 1); }
      desvio = lerp(desvio, clamp(aparta, -1, 1) * 0.5, 1 - Math.exp(-dt * 8));
      correS = lerp(correS, clamp(Math.hypot(vel.x, vel.z) / V_CORRER, 0, 1), 1 - Math.exp(-dt * 1.8)); const corre = correS;   // cuánto corre (suavizado: sin cambios bruscos): la capa, más suelta
      formar();
      for (const c of CAPSULAS) { c.a.getWorldPosition(c.pa); c.b.getWorldPosition(c.pb); }
      if (!iniciada || A[0].distanceTo(ultimo) > 1.2) {
        for (let k = 0; k < P.length; k++) { P[k].copy(A[k]); Q[k].copy(A[k]); }
        largoH.length = 0; for (let j = 1; j < NJ; j++) largoH.push(A[NJ + j].distanceTo(A[NJ + j - 1]));
        iniciada = true;
      }
      ultimo.copy(A[0]);
      for (let k = 0; k < P.length; k++) {
        if (k < FIJAS) { P[k].copy(A[k]); Q[k].copy(A[k]); continue; }
        const i = Math.floor(k / NJ), j = k % NJ, baja = i / (NI - 1);
        _v.subVectors(P[k], Q[k]).multiplyScalar(0.935); Q[k].copy(P[k]);   // (más amortiguada: se mueve más suave)
        const racha = 0.5 + 0.5 * Math.sin(reloj * 2.1 + j * 0.6 + i * 0.4) * Math.sin(reloj * 0.8 + j * 0.25);
        _v.x += viento.x * racha * baja * baja * dt * dt; _v.z += viento.z * racha * baja * baja * dt * dt;
        _v.y += ((viento.y || 0) * baja * baja - 9.8) * dt * dt;
        const ondea = Math.sin(reloj * (1.2 + 0.6 * corre) + j * 0.4 + i * 0.3) * (0.6 + 2.2 * corre) * baja * baja * baja;   // abajo, ondea suelta (más al correr)
        _v.addScaledVector(atras, 1.2 * corre * (0.3 + baja) * dt * dt);   // al correr, el aire la echa atrás
        _v.addScaledVector(lado, ondea * dt * dt).addScaledVector(atras, Math.abs(ondea) * 0.6 * dt * dt);
        P[k].add(_v).lerp(A[k], 0.01 + 0.035 * (1 - baja) * (1 - baja) + 0.02 * corre + 0.08 * alzado);   // (cae a su aire: poca forma impuesta)   // arriba sigue su forma: sin arco        // tiende a su caída, suelta
      }
      for (let it = 0; it < 5; it++) {
        for (let i = 1; i < NI; i++) for (let j = 0; j < NJ; j++) {
          const k = i * NJ + j;
          atar(k - NJ, k, largoV, 1);
          if (j) atar(k - 1, k, largoH[j - 1] * lerp(1, VUELO_ABAJO, (i - 1) / (NI - 2)), 0.9);
          if (i > 2) atar(k - 2 * NJ, k, largoV * 2, 0.45);          // doblado: sin «S» ni pliegues horizontales (algo más suelta)
          if (i > 3) atar(k - 3 * NJ, k, largoV * 3, 0.22);           // larga, sin quebrarse
        }
        for (let k = FIJAS; k < P.length; k++) {
          for (const c of CAPSULAS) {
            const q = alSegmento(P[k], c), d = q.distanceTo(P[k]);
            if (d < c.r) { _w.subVectors(P[k], q); if (_w.lengthSq() < 1e-8) _w.copy(atras); _w.normalize(); P[k].copy(q).addScaledVector(_w, c.r); }
          }
          // Nunca por delante del cuerpo: detrás del plano de la espalda (con un margen a los lados).
          const delante = _w.subVectors(P[k], centro).dot(atras), fr = Math.floor(k / NJ) / (NI - 1), sep = 0.05 + (0.04 + 0.04 * corre) * Math.sin(Math.PI / 2 * Math.min(1, fr * 1.6));   // despegada desde el medio y aún más abajo, en la zona baja de la espalda
          if (delante < sep) P[k].addScaledVector(atras, sep - delante);
          if (P[k].y < suelo + 0.03) P[k].y = suelo + 0.03;
        }
      }
      // Malla lisa: interpolación suave sobre la red, con pliegues verticales que se abren hacia abajo.
      for (let r = 0; r < NR; r++) {
        const fi = r / (NR - 1) * (NI - 1), i = Math.min(NI - 2, Math.floor(fi)), ti = fi - i;
        for (let c = 0; c < NC; c++) {
          const fj = c / (NC - 1) * (NJ - 1), j = Math.min(NJ - 2, Math.floor(fj)), tj = fj - j, o = (r * NC + c) * 3;
          for (let e = 0; e < 3; e++) {
            const fila = d => catmull(coord(i + d, j - 1, e), coord(i + d, j, e), coord(i + d, j + 1, e), coord(i + d, j + 2, e), tj);
            vert[o + e] = catmull(fila(-1), fila(0), fila(1), fila(2), ti);
          }
          const u = c / (NC - 1), onda = Math.sin(u * Math.PI * 5 + 0.5) * 0.65 + Math.sin(u * Math.PI * 11 + 1.3) * 0.35, pl = onda * 0.026 * (0.15 + 0.85 * r / (NR - 1));
          const sombra = 1.1 * (1 - 0.13 * (0.5 - 0.5 * onda) * (0.3 + 0.7 * r / (NR - 1))) * (0.95 + 0.05 * Math.min(1, r / (NR - 1) * 2.5)) * (1 - 0.05 * (2 * u - 1) * (2 * u - 1));   // (más clara)   // el fondo de cada pliegue, más oscuro; y volumen: más oscura bajo la esclavina y hacia los bordes
          // Manchas de nieve en la zona baja, pegadas a la tela (no resbalan): más hacia el borde de abajo.
          const rr = r / (NR - 1), n = (Math.sin(u * 23 + rr * 9.3) * Math.sin(u * 8.7 - rr * 5.1 + 1.3) * 0.5 + 0.5) * 0.65 + (Math.sin(u * 41 + rr * 17) * 0.5 + 0.5) * 0.35;
          const nv = suave(0.6, 0.76, n * 0.75 + (rr - 0.72) * 1.3) * 0.6;   // (sutil)
          const cr = lerp(amaC.r, nieveCapa.r, nv) * sombra, cg = lerp(amaC.g, nieveCapa.g, nv) * sombra, cb = lerp(amaC.b, nieveCapa.b, nv) * sombra;
          for (const l of [0, N]) { const q = (l + r * NC + c) * 3; tono[q] = cr; tono[q + 1] = cg; tono[q + 2] = cb; }
          vert[o] += atras.x * pl; vert[o + 2] += atras.z * pl;
        }
      }
      // Cara de dentro: hacia el cuerpo, a lo largo de la normal de la superficie.
      const V = (r, c, e) => vert[(clamp(r, 0, NR - 1) * NC + clamp(c, 0, NC - 1)) * 3 + e];
      for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
        for (let e = 0; e < 3; e++) { _a.setComponent(e, V(r, c + 1, e) - V(r, c - 1, e)); _b.setComponent(e, V(r + 1, c, e) - V(r - 1, c, e)); }
        _c.crossVectors(_a, _b).normalize(); if (_c.dot(atras) < 0) _c.negate();
        const o = (r * NC + c) * 3;
        for (let e = 0; e < 3; e++) vert[N * 3 + o + e] = vert[o + e] - _c.getComponent(e) * GROSOR;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
})();

// El bastón no sigue el giro de la mano (las animaciones son de hacha): se coloca cada
// fotograma en el puño derecho, casi vertical, inclinado hacia delante según la velocidad.
// La niebla del lago, en el protagonista: las capas no se pintan sobre él (cada capa le dejaba una raya);
// su cuerpo se funde en la niebla por altura, suave: muy densa hasta las rodillas, más tenue hasta la cintura.
const nieblaPersU = { p: { value: new THREE.Vector4(0, 0.54, 0, 0) }, c: { value: new THREE.Color() } };
function nieblaEnPersonaje(raiz) { raiz.traverse(o => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m || m.userData.nieblaP) continue; m.userData.nieblaP = true;
  m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; if (m.isShaderMaterial) continue;
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { if (antes) antes(sh, r); sh.uniforms.nieblaP = nieblaPersU.p; const U = nieblaLago.u; Object.assign(sh.uniforms, { nlT: U.t, nlAp: U.ap, nlApT: U.apT, nlBase: U.base, nlDesde: U.desde, nlHasta: U.hasta, nlColor: U.color, nlCentro: U.centro, nlSolDir: U.solDir, nlSolF: U.solF });
    sh.vertexShader = "varying vec3 vPMundoN;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vPMundoN = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    /* (la misma niebla que las capas del lago, calculada en cada punto del cuerpo: cuánto la tapan las capas que tiene por encima; mismo color, mismas olas) */
    sh.fragmentShader = "uniform vec4 nieblaP; uniform float nlT, nlAp, nlApT, nlBase, nlDesde, nlHasta, nlSolF; uniform vec3 nlColor, nlCentro, nlSolDir; varying vec3 vPMundoN;\n float nlH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float nlN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(nlH(i), nlH(i + vec2(1, 0)), f.x), mix(nlH(i + vec2(0, 1)), nlH(i + vec2(1, 1)), f.x), f.y); }\n" + sh.fragmentShader.replace("#include <premultiplied_alpha_fragment>", `
      if (nieblaP.z > 0.001) { vec2 q = vPMundoN.xz, dc = q - nlCentro.xz; float dd = length(dc), gi = -nlAp * nlApT * 6.0 / (1.0 + dd * 0.07); vec2 qn = nlCentro.xz + mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * dc;
        float r = nlN(qn * 0.07 + vec2(nlT * 0.32, nlT * 0.05)) * 0.6 + nlN(qn * 0.21 - vec2(nlT * 0.45, -nlT * 0.12)) * 0.4;
        float fase = qn.x * 0.16 + qn.y * 0.05 + nlT * 1.9 + r * 2.2, ola = (1.0 + 0.38 * sin(fase) + 0.18 * sin(qn.x * 0.33 - qn.y * 0.2 + nlT * 2.8) + 0.1 * sin(qn.y * 0.6 + nlT * 3.7)) * mix(1.0, 0.3, smoothstep(nlHasta + 2.0, nlHasta - 8.0, vPMundoN.z));
        float rod = 0.54 + 0.07 * sin(fase * 0.8) + 0.06 * r, zona = smoothstep(nlDesde + 18.0, nlDesde + 6.0, vPMundoN.z) * smoothstep(nlHasta - 10.0, nlHasta + 2.0, vPMundoN.z) * mix(1.0, smoothstep(8.0, 26.0, distance(q, nlCentro.xz)), nlAp);
        float y = vPMundoN.y - nlBase, pasa = 1.0;
        for (int i = 0; i < 40; i++) { float capa = 0.01 + float(i) * 0.04; if (capa <= y) continue; float a = smoothstep(ola + 0.08, ola - 0.4, capa) * (0.09 + 0.11 * r) * (0.8 + 0.35 * max(0.0, cos(fase))); a = max(a, (1.0 - smoothstep(rod - 0.28, rod + 0.04, capa)) * 0.36); pasa *= 1.0 - a * zona; }
        vec3 vdS = normalize(vPMundoN - cameraPosition); float scS = pow(max(0.0, dot(vdS, nlSolDir)), 4.0) * nlSolF; vec3 cN = mix(mix(nlColor, vec3(0.85, 0.9, 0.99), 0.45), vec3(1.0, 0.985, 0.95), scS * 0.75 + 0.14 * nlSolF);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, cN * vec3(0.885, 0.925, 0.965), (1.0 - pasa) * nieblaP.z); }   /* (al tono que dan las capas sobre la nieve: si no, los pies salían más blancos que la niebla) */
      gl_FragColor.rgb = mix(gl_FragColor.rgb, nlColor, nieblaP.w);
      #include <premultiplied_alpha_fragment>`); };   /* (antes del final del sombreado: en el cuerpo, su sombreado propio quitaba el punto de la niebla y el velo no se aplicaba) */   /* (y un velo general de bruma en toda la zona de hielo) */
  m.customProgramCacheKey = () => (clave ? clave.call(m) : "") + "|nieblaP"; m.needsUpdate = true; } }); }
let bastonEnMano = false, inclinacionBaston = 0.1, vueloBaston = null, espiralEn = null;
const _espBaston = new THREE.Vector3();
let yaAlzada = false, rocaMarcada = null;                                          // hasta la primera, una roca movible lleva la espiral
const _v2 = new THREE.Vector3();
const _puno = new THREE.Vector3(), _dedos = new THREE.Vector3(), _eje = new THREE.Vector3();
function centroDelPuno(destino) {
  blizzard.updateMatrixWorld(true);
  hueso("RightHand").getWorldPosition(destino);
  hueso("RightHandMiddle1").getWorldPosition(_dedos);
  return destino.lerp(_dedos, 0.72);
}
// Luz del bastón: se enciende con la magia y se apaga despacio.
let brilloBaston = 0, luzChispa = 0;   /* (luzChispa: al recoger una chispa, la esfera y el halo del bastón se encienden un momento) */
// Al impulsarse en el aire, una estela corta tras la esfera del bastón.
let estelaT = 0;
// (la misma cinta que la guía: continua, de canto, afilada en los extremos)
const estela = (() => {
  const N = 10, geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3));
  const uv = new Float32Array(N * 4), idx = []; for (let i = 0; i < N; i++) uv.set([i / (N - 1), 0, i / (N - 1), 1], i * 4); for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }));
  m.frustumCulled = false; m.renderOrder = 3; m.visible = false; m.raycast = () => {}; scene.add(m);
  return { m, pts: Array.from({ length: N }, () => new THREE.Vector3()), paso: 0 };
})();
function moverEstela(dt) {
  const E = estela, ver = estelaT > 0; estelaT = Math.max(0, estelaT - dt);
  if (!E.m.material.map) { E.m.material.map = espiral.material.map; E.m.material.needsUpdate = true; }
  const cab = baston.userData.luz.getWorldPosition(new THREE.Vector3());
  if (!E.m.visible && ver) for (const p of E.pts) p.copy(cab);
  E.paso += dt;
  if (E.pts[0].distanceToSquared(cab) > 0.01 || E.paso > 0.04) { E.paso = 0; for (let i = E.pts.length - 1; i > 0; i--) E.pts[i].copy(E.pts[i - 1]); }
  E.pts[0].copy(cab);
  E.m.visible = ver; if (!ver) return;
  E.m.material.opacity = 0.5 * Math.min(1, estelaT / 0.3);
  const a = E.m.geometry.attributes.position.array, n = E.pts.length;
  for (let i = 0; i < n; i++) { const p = E.pts[i], w = 0.16 * Math.sin(Math.PI * Math.pow(i / (n - 1), 0.8)); a.set([p.x, p.y - w, p.z, p.x, p.y + w, p.z], i * 6); }
  E.m.geometry.attributes.position.needsUpdate = true;
}
function luzBaston(dt) {
  moverEstela(dt);
  luzChispa = Math.max(0, luzChispa - dt);
  const quiere = luzChispa > 0 || efectoEspiral > 0.05 || estado === "llamando" || estado === "trazando" || estado === "despertando" || llevando ? 1 : 0;
  brilloBaston = lerp(brilloBaston, quiere, 1 - Math.exp(-dt * (quiere ? 8 : 2)));
  const { luz, piedra } = baston.userData;
  if (!luz.userData.sinExpo) { luz.userData.sinExpo = true; luz.material.toneMapped = false; luz.material.needsUpdate = true; if (luz.userData.halo) { luz.userData.halo.material.toneMapped = false; luz.userData.halo.material.needsUpdate = true; } }   /* (la luz de la magia no se apaga con la exposición: en las cuevas, igual de viva) */
  luz.material.opacity = brilloBaston * 0.55;   /* (la bola de luz y su halo, solo al hacer magia) */ luz.visible = brilloBaston > 0.01;
  if (luz.userData.halo) { luz.userData.halo.material.opacity = brilloBaston * 0.28; luz.userData.halo.visible = brilloBaston > 0.01; luz.userData.halo.scale.setScalar(1.3 + 0.15 * Math.sin(reloj * 5)); }
  luz.scale.setScalar(0.7 + brilloBaston * 0.4 + Math.sin(reloj * 9) * 0.04 * brilloBaston);
  piedra.emissive.setRGB(0.06, 0.07, 0.09).multiplyScalar(brilloBaston);   // solo el bastón se aclara un poco
}
const _tmpPlanea = new THREE.Vector3();
function colocarBaston(dt, v) {
  luzBaston(dt);
  if (!bastonEnMano) return;
  centroDelPuno(_puno);
  const objetivo = agachadoAhora ? 1.25 : clamp(0.2 + v / V_CORRER * 0.4, 0.2, 0.6) + (enSuelo ? 0 : 0.25);   // (agachado, el bastón casi tumbado hacia delante: que no atraviese el techo bajo)
  inclinacionBaston = lerp(inclinacionBaston, objetivo, 1 - Math.exp(-dt * 8));
  if (planeando) { baston.rotation.set(Math.PI / 2, rumbo + Math.PI / 2, 0, "YXZ"); _eje.set(0, 1, 0).applyEuler(baston.rotation); baston.position.copy(_puno).addScaledVector(_eje, -LARGO_BASTON * 0.5); return; }   /* (agarrado por el medio, en la mano) */   /* (planeando: el bastón en horizontal sobre la cabeza) */
  baston.rotation.set(inclinacionBaston, rumbo, 0.14, "YXZ");  // punta hacia delante y algo hacia fuera
  _eje.set(0, 1, 0).applyEuler(baston.rotation);
  baston.position.copy(_puno).addScaledVector(_eje, -AGARRE_BASTON);   // agarre a 0,74 del pie del bastón
}

// ─── Efectos: nieve que cae, espiral de viento, huellas ────────────────────
const copos = (() => {
  const n = 2600, pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i += 3) { pos[i] = (rnd() - 0.5) * 50; pos[i + 1] = Math.pow(rnd(), 2) * 2.4; pos[i + 2] = (rnd() - 0.5) * 50; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  // Copo redondo y difuminado (no un cuadrado): un punto con el borde que se desvanece.
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d"), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.5, depthWrite: false }));
  p.frustumCulled = false;
  scene.add(p);
  return p;
})();

// Bancos de niebla a ras de suelo (láminas 123 y 124): cabeza redondeada y cola que se
// afina hacia donde sopla el viento. Se deslizan, se superponen y se apartan de delante de Blizzard.
const bancos = (() => {
  const tex = new THREE.TextureLoader().load("texturas/niebla.png"), lista = [];
  // Transparencia que se diluye hacia abajo, arriba y los lados: donde el banco corta con el suelo
  // no queda ninguna línea recta.
  const difumino = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), d = g.createImageData(64, 64);
    const s = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const u = x / 63, v = 1 - y / 63, a = s(0, 0.45, v) * s(1, 0.6, v) * s(0, 0.25, u) * s(1, 0.75, u);
      const k = (y * 64 + x) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = a * 255; d.data[k + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return new THREE.CanvasTexture(c);
  })();
  for (let i = 0; i < 150; i++) {
    const ancho = 10 + rnd() * 24, alto = ancho * 0.18 * (0.7 + rnd() * 0.6);   // bancos bajos, a ras de suelo
    const geo = new THREE.PlaneGeometry(ancho, alto); geo.translate(0, alto / 2, 0);
    const opacidad = 0.35 + rnd() * 0.3;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, alphaMap: difumino, transparent: true, depthWrite: false, opacity: opacidad }));
    let z = LARGO(12 - rnd() * 205);
    // Fuera de la grieta y del precipicio, para que no tapen los pilares ni el borde.
    while ((z < PRECIPICIO.desde + 6 && z > PRECIPICIO.hasta - 6) || (z < PUENTE.desde + 5 && z > PUENTE.hasta - 5) || Math.abs(z - GRIETA.z) < 8) z = LARGO(12 - rnd() * 205);
    const x = caminoX(z) + (rnd() - 0.5) * 90;
    m.position.set(x, 0, z);
    m.userData = { opacidad, vel: 0.5 + rnd() * 1.1, ancho };
    m.renderOrder = 2;
    scene.add(m); lista.push(m);
  }
  return lista;
})();

// Viento mágico (láminas 114 y 115): una sola cinta continua en espiral, fina en los extremos
// y más ancha en el centro, con los bordes blancos y definidos y el interior transparente.
// Halo grande y suave que acompaña a la espiral del viento.
const haloEspiral = halo(); scene.add(haloEspiral);
const espiral = (() => {
  const N = 90, geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
  const uv = new Float32Array(N * 2 * 2), idx = [];
  for (let i = 0; i < N; i++) { uv[i * 4] = i / (N - 1); uv[i * 4 + 1] = 0; uv[i * 4 + 2] = i / (N - 1); uv[i * 4 + 3] = 1; }
  for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  // Textura: a lo ancho de la cinta, borde opaco y nítido y centro casi transparente.
  const lienzo = document.createElement("canvas"); lienzo.width = 4; lienzo.height = 64;
  const ctx = lienzo.getContext("2d"), grad = ctx.createLinearGradient(0, 0, 0, 64);
  // Degradado suave: el borde sigue marcado, pero el centro conserva cuerpo y la cinta se lee como una sola.
  grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(0.12, "rgba(255,255,255,0.9)");
  grad.addColorStop(0.35, "rgba(244,248,255,0.62)"); grad.addColorStop(0.5, "rgba(244,248,255,0.52)");
  grad.addColorStop(0.65, "rgba(244,248,255,0.62)"); grad.addColorStop(0.88, "rgba(255,255,255,0.9)"); grad.addColorStop(1, "rgba(255,255,255,1)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 4, 64);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzo), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }));
  m.frustumCulled = false; m.renderOrder = 3;
  scene.add(m);
  m.userData.N = N;
  return m;
})();

const ultimoSurco = new THREE.Vector3(1e9, 0, 1e9);
// ─── Ventisquero ───────────────────────────────────────────────────────────
// Nieve acumulada, blanda, que se cruza andando: bajo los pies se hunde de verdad y deja un surco que
// se va rellenando solo en unos segundos. El primero, a pocos metros del inicio.
const ventisqueros = [];
// manto: capa continua (en las dunas): grosor igual en todo el tramo, solo se afina en los lados (y,
// si se pide, al principio y al final), para que los tramos seguidos casen sin costura.
let _matNieveHielo = null;
const matNieveHielo = () => _matNieveHielo || (_matNieveHielo = (() => { const t = new THREE.TextureLoader().load("texturas/nieve.jpg"); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 70);
  const m = new THREE.MeshStandardMaterial({ map: t, color: 0xe3e7ec, emissive: 0x22252b, roughness: 1, vertexColors: true, transparent: true, bumpMap: texGranoNieve(), bumpScale: 0.035 });   /* (con grano: la nieve tiene relieve fino) */
  m.onBeforeCompile = sh => { sh.vertexShader = "attribute float alfa;\nvarying float vAlfa;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vAlfa = alfa;");
    sh.uniforms.blancoS = BLANCO_SUELO; sh.fragmentShader = "uniform float blancoS;\nvarying float vAlfa;\n" + sh.fragmentShader.replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\n diffuseColor.a *= vAlfa;").replace("#include <tonemapping_fragment>", "{ float lS = dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.94, 0.955, 0.98) * max(lS, 0.82) / 0.82 * 0.94, blancoS * 0.75); }\n#include <tonemapping_fragment>"); };   /* (bordes difuminados; y blanca como el suelo en la zona de hielo: si no, se veía su borde) */
  m.stencilWrite = true; m.stencilRef = 0; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; m.customProgramCacheKey = () => "nieveAlfa"; return m; })());   /* (algo azulada, cerca del tono del hielo pero más clara) */   /* (menos luz propia: se ven las sombras y el surco al pasar) */   // (como el camino de nieve del lago)
function ventisquero(cx, cz, ancho, largo, alto, manto = null, forzar = false, sueloFijo = null) {
  if (cz > -60 && cz < 80) return;   /* (en lo que se ve en la toma inicial, ni montones ni mantos: su tono hacía franjas en el suelo) */
  if (!manto && !forzar && ((cz < DUNAS.desde + 2 && cz > PUZLE_Z - 6) || cz < DUNAS2.desde + 2)) return;                 // en las dunas, solo el manto (los montones resaltaban)
  // (el manto de las dunas, con celdas de 0,16 m: con las de 0,76 el surco salía ancho, y con 0,25 en dientes)
  const celda = manto ? (manto.celda || 0.13) : null, NX = Math.ceil(ancho / (celda || Math.max(0.13, ancho / 34))), NZ = Math.ceil(largo / (celda || Math.max(0.13, largo / 34))), geo = new THREE.PlaneGeometry(ancho, largo, NX, NZ); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv, afila = new Float32Array(p.count), base = new Float32Array(p.count), suelo = new Float32Array(p.count), hundido = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = cx + p.getX(i), z = cz + p.getZ(i), u = p.getX(i) / (ancho / 2), v = p.getZ(i) / (largo / 2), th = Math.atan2(v, u);
    // Contorno irregular: el radio cambia con el ángulo (lóbulos y entrantes).
    const borde = 1 - 0.18 * (0.5 + 0.5 * Math.sin(th * 3 + cx * 1.7)) - 0.12 * (0.5 + 0.5 * Math.sin(th * 5 + cz * 2.3)) - 0.06 * (0.5 + 0.5 * Math.sin(th * 9 + cx));
    const r = Math.min(1, (u * u + v * v) / (borde * borde));
    if (manto) {
      const k = manto.dist ? suave(manto.R, manto.R * 0.3, manto.dist(x, z)) : suave(1, 0.7, Math.abs(u)) * (manto.ini && v > 0 ? suave(1, 0.6, v) : 1) * (manto.fin && v < 0 ? suave(-1, -0.6, v) : 1);   /* (dist: un manto que sigue un trazo del editor, continuo) */
      base[i] = alto * k * (0.9 + 0.1 * Math.sin(x * 1.3 + z * 0.7)) - 0.04; afila[i] = k * 0.62;   // surco algo más estrecho que en los montones
    } else {
      base[i] = alto * (1 - r) * (1 - r) * (1 - r * 0.5) * (0.85 + 0.15 * Math.sin(x * 2.3 + z * 1.7) * Math.sin(z * 3.1)) - 0.06;
      afila[i] = suave(1, 0.35, Math.sqrt(r)) ** 1.6;                      // hacia el borde del montón, el surco se afila
    }
    if (cercaHuella(x, z) < 2.6) base[i] = -0.02;                   // (nunca dentro de las huellas: allí, a ras)
    suelo[i] = manto && manto.sueloEn ? manto.sueloEn(x, z) : sueloFijo ?? alturaTerreno(x, z); p.setXYZ(i, x, suelo[i] + base[i], z); uv.setXY(i, (x + 160) / 320, (80 - z) / 560);   // como el suelo
  }
  // Fuera los triángulos que caen en un desnivel (borde de abismo, escalón, pared): si no, el manto
  // bajaría por la pared como una lámina o una púa.
  { const ix = geo.index.array, bien = [];
    for (let t = 0; t < ix.length; t += 3) {
      const a = suelo[ix[t]], b = suelo[ix[t + 1]], c = suelo[ix[t + 2]];
      if (Math.max(a, b, c) - Math.min(a, b, c) < (manto ? (manto.salto || 6) : 0.35) && Math.min(a, b, c) > -2 && (!manto || !manto.dist || afila[ix[t]] + afila[ix[t + 1]] + afila[ix[t + 2]] > 0)) bien.push(ix[t], ix[t + 1], ix[t + 2]);
    }
    geo.setIndex(bien); }
  geo.computeVertexNormals();
  if (manto && (manto.blanca || manto.mat)) { const al = new Float32Array(p.count); for (let i = 0; i < p.count; i++) al[i] = Math.min(1, afila[i] / 0.62 * 2.2); geo.setAttribute("alfa", new THREE.BufferAttribute(al, 1)); }   /* (borde difuminado: se funde con el suelo) */
  // Tono por vértice: algo más oscuro al pie del montón; el fondo del surco, más oscuro aún (ver pisar).
  // Mismo material que el suelo (el tono de la nieve va en el color de cada vértice): no se distingue.
  const tono = new Float32Array(p.count * 3); geo.setAttribute("color", new THREE.BufferAttribute(tono, 3));
  const nieveC = manto && manto.mat ? new THREE.Color(1, 1, 1) : manto && manto.blanca ? new THREE.Color(0.97, 0.98, 1.0) : new THREE.Color(TONO_NIEVE), sombra = () => 1;   /* (blanca: la nieve acumulada de la zona de hielo, más blanca) */
  for (let i = 0; i < p.count; i++) { tono[i * 3] = nieveC.r; tono[i * 3 + 1] = nieveC.g; tono[i * 3 + 2] = nieveC.b; }
  const malla = new THREE.Mesh(geo, manto && manto.mat ? manto.mat : manto && manto.blanca ? matNieveHielo() : MAT_SUELO); malla.receiveShadow = true; scene.add(malla);   /* (blanca: el mismo blanco que el camino de nieve del lago) */
  const vv = { malla, cx, cz, ancho, largo, geo, base, suelo, hundido, tono, sombra, afila, nieveC, manto: !!manto, cambia: false, nx: NX + 1, nz: NZ + 1, tocado: new Uint8Array(p.count) }; ventisqueros.push(vv); return vv;
}
ventisquero(0.6, -4, 8.5, 6, 0.55);
for (const f of nievePendiente) f();
// Nieve acumulada alrededor de cada huella (por fuera del reborde).

// Nieve acumulada contra parte del borde de la primera plataforma (del lado de fuera del camino).
for (const [ang, an, la, al] of [[0.5, 4.2, 3.2, 0.55], [1.25, 5, 3.6, 0.7], [2.1, 3.6, 2.8, 0.45]]) {
  const d = PLATAFORMA.r + 1.0, x = PLATAFORMA.x - Math.cos(ang) * d, z = PLATAFORMA.z + Math.sin(ang) * d;
  ventisquero(x, z, an, la, al, null, true);
}
// Al pie de cada montículo de nieve, su falda de nieve blanda; y más acumulaciones a lo largo de todo el
// recorrido, a los lados del paso (nunca en los abismos, las grietas ni las plataformas).
for (const mo of MONTICULOS) ventisquero(mo.x, mo.z, mo.r * 3.4, mo.r * 3.4, 0.32);
ventisquero(caminoX(-313.4), -313.4, 23.4, 16.5, 0.32, { ini: true, fin: true }, true);   // (la nieve de la zona de las ruedas: queda su huella)
{ const P6 = PLATAFORMA6;   // (nieve alrededor de la plataforma de la onda y al pie de sus pilastras)
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.3, d = P6.r + 2.2 + (k % 3) * 0.6; ventisquero(P6.x + Math.sin(a) * d, P6.z + Math.cos(a) * d, 4.5, 4.5, 0.45 + (k % 2) * 0.2, null, true); }
  for (let z = ACANT.cima - 1.5, k = 0; z > P6.z + P6.r; z -= 2.4, k++) for (const lado of [-1, 1]) ventisquero(caminoX(z) + lado * (2.6 + (k % 2) * 0.4), z, 2.6, 3.2, 0.55 + ((k + (lado > 0 ? 1 : 0)) % 3) * 0.15, null, true);   // (a los dos lados del camino)
  // (sin los montones de nieve ante la entrada de la cueva: en su penumbra se veían como montículos oscuros)
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, d = P6.r + 0.6; ventisquero(P6.x + Math.sin(a) * d, P6.z + Math.cos(a) * d, 2.4, 2.4, 0.5, null, true); } }   // (pegada al borde de la plataforma)
// (antes: nieve acumulada en los bordes de la escalera; ahora piedras verticales, junto a la escalera)
if (false) { const cx = caminoX(ACANT.cima), L = ACANT.pie - ACANT.cima + 4, NZ = 160, NX = 8;
  for (const lado of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(2.6, L, NX, NZ); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, tono = new Float32Array(p.count * 3), c = new THREE.Color(TONO_NIEVE);
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 1.3, z = (ACANT.pie + ACANT.cima - 4) / 2 + 2 + p.getZ(i), x = cx + lado * 2.6 + p.getX(i);
      const alto = 1.0 * Math.pow((1 + u * lado) / 2, 1.6) * (0.8 + 0.2 * Math.sin(z * 1.7)) - 0.25;   // (más alta contra el muro, a cero hacia el centro)
      p.setXYZ(i, x, rampaY(z) + alto - 0.1, z); tono.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(tono, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, MAT_SUELO); m.receiveShadow = true; m.raycast = () => {}; scene.add(m);
  } }
for (const [x, z, a, l, h] of MONTONES) ventisquero(x, z, a, l, h);
// Al pie de las pistas de runas de las dunas, una mancha de nieve amontonada (por encima del manto).
for (const p of puzle.pistas) ventisquero(p.x, p.z, 4.2, 4.2, 0.62, null, true);
// En el desfiladero de las rocas que se apartan: nieve acumulada contra las paredes, a trozos irregulares.
{
  const rndD = generador(6464);
  for (let z = CANON_DESDE - 1; z > DESFILADERO.hasta - 4; z -= 1.6 + rndD() * 2.2) for (const lado of [-1, 1]) {
    if (rndD() < 0.3) continue;
    const w = anchoCanon(z), a = 1.6 + rndD() * 2.4, l = 2.2 + rndD() * 3.4, x = caminoX(z) + lado * (w - 0.2 - rndD() * 0.6 + a * 0.15);
    if (Math.hypot(x - PLATAFORMA2.x, z - PLATAFORMA2.z) < PLATAFORMA2.r + 1.2) continue;
    ventisquero(x, z, a, l, 0.35 + rndD() * 0.4);
  }
}
// En el desfiladero final: nieve acumulada a trozos, sobre todo contra las paredes, y algún montón en el paso.
{
  const rndC = generador(7373), libreC = z => !ARENAS.some(A => Math.abs(z - A.z) < A.largo / 2 + 2.5) && ![GRIETA_C1, ESCALERA, GRIETA_C2, SIMA4, GRIETA_D, GRIETA_D2].some(A => z < A.desde + 2.5 && z > A.hasta - 2.5) && Math.abs(z - PLATAFORMA5.z) > PLATAFORMA5.r + 1.5 && Math.abs(z - PUERTA_FINAL_Z) > 2;
  for (let z = CANON2.desde - 3; z > CANON2.hasta + 3; z -= 1.8 + rndC() * 2.4) {
    if (!libreC(z)) continue;
    for (const lado of [-1, 1]) {
      if (rndC() < 0.3) continue;
      const a = 1.6 + rndC() * 2.2, l = 2.2 + rndC() * 3.6, x = caminoX(z) + lado * (anchoC2(z) - 0.6 - a * 0.35 - rndC() * 0.5);   // en el suelo del paso, no en la pared (allí hacía rayas)
      ventisquero(x, z, a, l, 0.25 + rndC() * 0.3);
    }
    if (rndC() < 0.2) ventisquero(caminoX(z) + (rndC() - 0.5) * 3, z, 2.5 + rndC() * 2, 2 + rndC() * 2, 0.3 + rndC() * 0.2);
  }
}
// La nieve que se hunde: un montón de pared a pared con surcos en espiral (que no se rellenan).
// Surcos suaves (poco marcados: se adivina, no salta a la vista). En las dunas se marcan en el manto.
const marcarArena = (A, v) => {
  const cx = caminoX(A.z), w = (A.ancho || anchoC2(A.z) + 0.5) + 0.5, p = v.geo.attributes.position;
  if (!v.fijo) v.fijo = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const dx = p.getX(i) - cx, dz = (p.getZ(i) - A.z) * 1.6, r = Math.hypot(dx, dz), th = Math.atan2(dz, dx);
    if (Math.abs(p.getZ(i) - A.z) > A.largo / 2 + 0.8) continue;
    v.fijo[i] = Math.max(v.fijo[i], (0.12 + 0.12 * Math.sin(th * 3 + r * 2.6)) * (1 - suave(w * 0.5, w, r)) * 0.8 + 0.18 * (1 - suave(0, 1.6, r)));
  }
  v.cambia = true;
};
for (const A of ARENAS) if (!A.ancho) {
  ventisquero(caminoX(A.z), A.z, (anchoC2(A.z) + 1) * 2, A.largo + 1.6, 0.45, null, true);
  marcarArena(A, ventisqueros[ventisqueros.length - 1]);
}
// En las dunas, todo el paso es nieve blanda: un manto continuo a lo largo del camino.
for (let z = DUNAS.desde - 2, n = 0; z > PUZLE_Z - 10; z -= 10, n++) ventisquero(caminoX(z - 5), z - 5, 20, 10, 0.3, { ini: n === 0, fin: z - 10 <= PUZLE_Z - 10 });
for (const A of ARENAS) if (A.ancho) for (const v of ventisqueros) if (Math.abs(v.cz - A.z) < v.largo / 2 + A.largo) marcarArena(A, v);
// Las dunas de después del desfiladero: otro manto continuo, y en él la marca de cada pozo (unos surcos
// en espiral poco hondos y un hoyo suave en medio: se adivinan, no saltan a la vista).
for (let z = DUNAS2.desde + 2, n = 0; z > DUNAS2.hasta - 6; z -= 10, n++) {
  ventisquero(caminoX(z - 5), z - 5, 26, 10, 0.3, { ini: n === 0, fin: z - 10 <= DUNAS2.hasta - 6 });
  const v = ventisqueros[ventisqueros.length - 1], p = v.geo.attributes.position; v.fijo = v.fijo || new Float32Array(p.count);
  const aqui = pozos().filter(q => Math.abs(q.z - v.cz) < v.largo / 2 + q.r + 0.5);   // (solo los de este tramo)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), zz = p.getZ(i);
    for (const q of aqui) {
      if (Math.abs(q.z - zz) > q.r + 0.3 || Math.abs(q.x - x) > q.r + 0.3) continue;
      const dx = x - q.x, dz = zz - q.z, r = Math.hypot(dx, dz), th = Math.atan2(dz, dx);
      if (r < q.r) v.fijo[i] = Math.max(v.fijo[i], (0.07 + 0.07 * Math.sin(th * 3 + r * 4.2)) * (1 - suave(q.r * 0.55, q.r, r)) + 0.16 * (1 - suave(0, q.r * 0.6, r)));
    }
  }
  v.cambia = true;
}
// El paso firme es un camino de losas secreto bajo la nieve: el barrido (agachado y runa) se lleva la
// nieve de los metros de delante y las losas asoman (y se quedan a la vista).
const losasPaso = (() => {
  const r = generador(3434), geo = new THREE.CylinderGeometry(0.5, 0.58, 0.24, 7), mat = new THREE.MeshStandardMaterial({ color: "#7c8494", roughness: 0.95, flatShading: true });
  const l = [];
  // Irregular: separaciones, tamaños, desvíos e inclinaciones distintos; algunas medio hundidas. A ras del
  // suelo (Blizzard las pisa): al descubrirlas, el viento aparta también la nieve acumulada de encima.
  for (let z = DUNAS2.desde - 3; z > DUNAS2.hasta + 2; z -= 0.75 + r() * 0.85) {
    const x = caminoX(z) + (r() - 0.5) * 0.8, m = new THREE.Mesh(geo, mat), s0 = 0.55 + r() * 0.65, hunde = r() < 0.3 ? 0.06 + r() * 0.1 : 0, ladeo = hunde ? 0.25 : 0.1;
    m.position.set(x, alturaTerreno(x, z) - 0.03 - hunde, z); m.rotation.set((r() - 0.5) * ladeo, r() * 6.28, (r() - 0.5) * ladeo); m.scale.set(s0, 0.02, s0 * (0.7 + r() * 0.5));
    m.visible = false; m.castShadow = false; m.receiveShadow = true; scene.add(m);
    l.push({ m, x, z, s0, t: -1 });
  }
  return l;
})();
function revelarPaso(z0) {
  let n = 0;
  for (const L of losasPaso) if (L.t === -1 && L.z < z0 + 2 && L.z > z0 - 16) { L.t = -(z0 - L.z) * 0.05 - 0.05; L.m.visible = true; hundirNieve(L.x, L.z, 0.55 * L.s0 + 0.25); colisiones.push({ x: L.x, z: L.z, r: 0.5 * L.s0, techo: L.m.position.y + 0.12 }); n++; }   // (y se pisan)   // (las de más lejos, un poco después)
  return n;
}
// Ruedas de piedra inmensas que cruzan el paso de lado a lado, rodando: si te alcanzan, te empujan hacia
// los pozos.
// (la primera, ya dentro; luego más y cada vez más juntas). En las caras, un mosaico de losas en círculo.
const texRueda = new THREE.TextureLoader().load("texturas/rueda.jpg");
const matsRueda = [kitPilares[0].material.clone(), new THREE.MeshStandardMaterial({ map: texRueda, roughness: 0.95 }), null];
matsRueda[2] = matsRueda[1];
const ruedas = [-1024, -1040, -1052, -1061, -1068, -1074, -1079, -1084].map((z, i) => {
  const R = 2.6, g = new THREE.Group();
  // El disco de piedra con runas (su cara, de frente al paso); gira sobre su eje.
  const m = new THREE.Group(), d = gEscudo.scene.clone(), caja = new THREE.Box3().setFromObject(d), c = caja.getCenter(new THREE.Vector3()), tam = caja.getSize(new THREE.Vector3()), k = 2 * R / Math.max(tam.x, tam.y);
  d.scale.setScalar(k); d.position.copy(c).multiplyScalar(-k); d.traverse(o => { if (o.isMesh) o.castShadow = true; }); m.add(d); g.add(m);
  void matsRueda;
  g.position.set(caminoX(z), alturaTerreno(caminoX(z), z) + R - 0.25, z);   // (ya en su sitio: no amontonadas en el origen hasta moverse)
  scene.add(g);
  return { g, m, z, R, cx: caminoX(z), fase: i * 2.1 + i * i * 0.37, vx: 0, x: caminoX(z) };
});
// Hunde la nieve acumulada bajo un punto (como al pisar, y se rellena igual).
function surcoEnNieve(x, z, rad, prof) {
  if (nieveViva) nieveViva.pisa(x, z, x, z, rad, Math.min(1, prof * 1.4), 0.8);
  for (const v of ventisqueros) {
    if (Math.abs(x - v.cx) > v.ancho / 2 + rad || Math.abs(z - v.cz) > v.largo / 2 + rad) continue;
    if (!v.activos) { v.activos = new Set(); if (v.fijo) for (let i = 0; i < v.fijo.length; i++) if (v.fijo[i] > 0) v.activos.add(i); }   // (como en pisarVentisqueros)
    const p = v.geo.attributes.position, nx = v.nx, nz = v.nz, dx = v.ancho / (nx - 1), dz = v.largo / (nz - 1);
    const c0 = Math.max(0, Math.floor((x - rad - (v.cx - v.ancho / 2)) / dx)), c1 = Math.min(nx - 1, Math.ceil((x + rad - (v.cx - v.ancho / 2)) / dx));
    const r0 = Math.max(0, Math.floor((z - rad * 1.6 - (v.cz - v.largo / 2)) / dz)), r1 = Math.min(nz - 1, Math.ceil((z + rad * 1.6 - (v.cz - v.largo / 2)) / dz));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = r * nx + c, d = Math.hypot((p.getX(i) - x) / rad, (p.getZ(i) - z) / (rad * 1.6));
      if (d < 1) { const k = (1 - d * d) * prof; if (k > v.hundido[i]) { v.hundido[i] = k + 1e-4; v.activos.add(i); } }
    }
  }
}
function moverRuedas(dt) {
  let son = 0;
  for (const w of ruedas) {
    w.fase += dt; const x = w.cx + Math.sin(w.fase * 0.38) * 13, vx = (x - w.x) / Math.max(dt, 1e-4);
    w.m.rotation.z -= (x - w.x) / w.R; w.x = x; w.vx = vx; son = Math.max(son, clamp(Math.abs(vx) / 4, 0.15, 1) * clamp(1 - Math.hypot(x - pos.x, w.z - pos.z) / 30, 0, 1));
    w.g.position.set(x, alturaTerreno(x, w.z) + w.R - 0.25, w.z);
    surcoEnNieve(x, w.z, 0.55, 0.85);                             // su surco en la nieve (se rellena despacio)
    // Empuje: Blizzard, al alcance del canto de la rueda, sale despedido hacia donde rueda.
    if (!rescate && Math.abs(pos.z - w.z) < 1.1 && Math.abs(pos.x - x) < w.R * 0.75 && pos.y < w.g.position.y + w.R * 0.6) {
      const lado = Math.sign(pos.x - x) || Math.sign(vx);
      pos.x = x + lado * w.R * 0.76; vel.x = lado * Math.max(4, Math.abs(vx) * 1.3);
    }
  }
  musica.bucle("ruedas", son * son * 0.5, 0.8 + son * 0.25);   // (las ruedas de piedra: el arrastre de roca, según lo cerca y deprisa que van)
}
function animarPaso(dt) {
  moverRuedas(dt);
  moverBolas(dt);
  for (const L of losasPaso) if (L.t !== -1 && L.t < 1) { L.t = Math.min(1, L.t + dt * 1.6); const k = suave(0, 1, Math.max(0, L.t)); L.m.scale.y = 0.02 + 0.98 * k; }
}
{
  const rndN = generador(9191), libre = (x, z, r) => {
    for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (alturaTerreno(x + dx, z + dz) < -1 || enGrieta(x + dx, z + dz)) return false;
    if (PLATAFORMAS.some(P => Math.hypot(x - P.x, z - P.z) < P.r + r + 1)) return false;
    return !colisiones.some(c => !c.rampa && !c.borde && Math.hypot(c.x - x, c.z - z) < c.r + r * 0.6);
  };
  for (let z = -6; z > HEX_FIN + 8; z -= 9 + rndN() * 6) {
    const lado = rndN() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (1.5 + rndN() * 5), a = 4 + rndN() * 3.5, l = 3 + rndN() * 2.5;
    if (libre(x, z, Math.max(a, l) / 2)) ventisquero(x, z, a, l, 0.3 + rndN() * 0.25);
  }
  // Las dunas tras la cueva de hielo: mucha nieve acumulada, en montones anchos y blandos repartidos por todas partes.
  { const rD = generador(5151);
    for (let k = 0; k < 64; k++) { const z = -1676 - rD() * 300,   /* (por toda la zona de dunas tras la cueva) */ x = caminoX(z) + (rD() - 0.5) * 80, a = 5 + rD() * 6, l = 4 + rD() * 5;
      if (libre(x, z, Math.max(a, l) / 2) && Math.abs(z - ISLA_Z) > l / 2 + 13 && !(z < GRIETA_D.desde + l / 2 + 4 && z > GRIETA_D2.hasta - l / 2 - 4)) ventisquero(x, z, a, l, 0.35 + rD() * 0.35, null, true); } }
  // La puerta final: un cerco de acantilados de piedra vertical alrededor de las estatuas; se entra por el norte y
  // se sale por detrás del arco. Ante el arco y tras él, dos grietas de lado a lado: se cruzan con el salto mágico; en la franja de en medio, el gólem que guarda la puerta: hay que echarlo a una de ellas.
  { const A = ARENA_P, nevarA = g => g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material = o.material.clone(); m.onBeforeCompile = sh => { nieveFinaBase(sh); sh.fragmentShader = sh.fragmentShader.replace("float cubre = smoothstep(0.5, 0.78,", "float cubre = smoothstep(0.3, 0.62,"); }; m.customProgramCacheKey = () => "arenaNieve"; } });
    for (const lado of [-1, 1]) for (let k = 0; k < 7; k++) { const th = lado * (0.62 + k * (Math.PI - 0.25 - 0.62) / 6), x = A.cx + Math.sin(th) * A.R, z = A.cz + Math.cos(th) * A.R, w = 8.5, h = 14 + ((k * 7 + (lado > 0 ? 3 : 0)) % 5) * 1.2, y = alturaTerreno(x, z) - 1.8;
      nevarA(encajar(gAcantilado, x, y, z, w, h, 5, th)); colisiones.push({ x, z, r: 3.7, techo: y + h, de: "arena" }); }
  }
  // La zona de pozos: las paredes de cada pozo, de pilares tallados de pie, juntos (como las paredes de los desfiladeros),
  // desde lo hondo hasta el filo; por fuera y por dentro (el pie del hexágono).
  /* (los pozos: sin disco de fondo; lo hondo se oscurece en el propio suelo) */
  if (ZONA_NUEVA) {   /* (todo lo de tras el cementerio: desactivado, para modelar el camino en el editor sobre un mapa vacío) */
  // Tras el cementerio de huesos: rocas grandes a los lados; en los acantilados, su choque y las escaleras (dos tipos).
  const nevarPiezaG = g => g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material = o.material.clone(); m.onBeforeCompile = sh => nieveFinaBase(sh); m.customProgramCacheKey = () => "nevarPieza"; } });
  { const rM = generador(4747), nevarPieza = g => g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material = o.material.clone(); m.onBeforeCompile = sh => nieveFinaBase(sh); m.customProgramCacheKey = () => "nevarPieza"; } });
    for (let z = MONT.rocas - 5; z > MONT.mont + 5; z -= 4 + rM() * 4) for (const lado of [-1, 1]) if (rM() < 0.8) enterrar(kitRocas[1 + Math.floor(rM() * 5)], caminoX(z) + lado * (4 + rM() * 12), z, 1.5 + rM() * 4.5, rM() * 6, 0.3);
    for (let z = MONT.acant - 6; z > MONT.claro[1] - 2; z -= 1.6) { const cx = caminoX(z), b1 = (z < MONT.borde1[0] && z > MONT.borde1[1]) || (z < MONT.borde3[0] && z > MONT.borde3[1]), b2 = z < MONT.borde2[0] && z > MONT.borde2[1], W = anchoMont(z);
      if (!b2) colisiones.push({ x: cx - (b1 ? 1.6 : W) - 1.2, z, r: 1.3, techo: 99 }); if (!b1) colisiones.push({ x: cx + (b2 ? 1.6 : W) + 1.2, z, r: 1.3, techo: 99 }); }
    for (let x = -30; x <= 30; x += 2) if (Math.abs(x) > 4) colisiones.push({ x: caminoX(MONT.claro[1]) + x, z: MONT.claro[1] - 1.5, r: 1.3, techo: 99 });   /* (salvo la puerta: se entra a la cueva) */   /* (la pared del fondo) */
    { const z0 = MONT.esc1[0], z1 = MONT.esc2[1], n = 4, largo = (z0 - z1) / n;   /* (la gran subida: tramos de la escalera de roca, uno tras otro, siguiendo las dos que pusiste en el editor) */
      for (let k = 0; k < n; k++) { const zA = z0 - largo * k, z = zA - largo / 2, y = altoMont(zA), sube = altoMont(zA - largo) - y; const e = encajar(gEscaleraPiedra, caminoX(z), y - 0.7, z, largo * 1.18, sube + 1.4, 8.5, Math.PI / 2); if (k % 2) e.scale.z *= -1; nevarPieza(e); } }
    for (const [z0, z1, lado] of [[MONT.borde1[0], MONT.borde1[1], -1], [MONT.borde2[0], MONT.borde2[1], 1]]) for (let z = z0 - 4; z > z1; z -= 9) { const x = caminoX(z) + lado * 5.5, y = altoMont(z) - 2;   /* (la pared del paso por el borde: paños de acantilado) */
      nevarPieza(encajar(gAcantilado, x, y, z, 10, 40, 6, lado * Math.PI / 2)); } }
  // Decorado de la zona de montañas: paredes de acantilado, rocas nevadas al pie, columnatas, ruinas, arcos sobre el camino y estatuas.
  { const rD = generador(5151), dec = decorMontes, y0 = z => abismoZN(z) ? 20 : alturaTerreno(caminoX(z), z), n0 = scene.children.length;
    const matRoca = (() => { let m0 = null; gRocas.scene.traverse(o => { if (!m0 && o.isMesh) m0 = o.material; }); const m = m0.clone(); m.onBeforeCompile = sh => nieveFinaBase(sh); m.customProgramCacheKey = () => "rocaMontN"; return m; })();
    const cajaP = P => P._caja || (P._caja = (() => { const bx = new THREE.Box3(), v = new THREE.Vector3(), pa = P.geo.attributes.position, ix = P.geo.index.array; for (let i = 0; i < ix.length; i++) bx.expandByPoint(v.fromBufferAttribute(pa, ix[i])); return bx; })());   /* (la caja de la pieza, solo con sus vértices: el kit los comparte todos) */
    const roca = (x, z, a, y) => { const pz = kitRocas[1 + Math.floor(rD() * 5)], bx = cajaP(pz), t = bx.getSize(new THREE.Vector3()), m = new THREE.Mesh(pz.geo, matRoca), s2 = a / Math.max(0.01, t.y); m.scale.setScalar(s2); m.position.set(x - (bx.min.x + bx.max.x) / 2 * s2, (y ?? alturaTerreno(x, z)) - a * 0.18 - bx.min.y * s2, z - (bx.min.z + bx.max.z) / 2 * s2); { const ry = rD() * 6.28, cx0 = (bx.min.x + bx.max.x) / 2 * s2, cz0 = (bx.min.z + bx.max.z) / 2 * s2; m.rotation.y = ry; m.position.x = x - (cx0 * Math.cos(ry) + cz0 * Math.sin(ry)); m.position.z = z - (-cx0 * Math.sin(ry) + cz0 * Math.cos(ry)); } m.castShadow = m.receiveShadow = true; scene.add(m); dec.push(m); return m; };
    const pieza = (G, x, y, z, ax, ay, az, giro) => { const g = encajar(G, x, y, z, ax, ay, az, giro); nevarPiezaG(g); dec.push(g); return g; };
    const abierto = (z, lado) => (lado > 0 && (enZ(z, MONT.borde1) || enZ(z, MONT.borde3))) || (lado < 0 && enZ(z, MONT.borde2));
    const enBorde = z => enZ(z, [MONT.borde1[0] + 3, MONT.borde1[1] - 3]) || enZ(z, [MONT.borde2[0] + 3, MONT.borde2[1] - 3]) || enZ(z, [MONT.borde3[0] + 3, MONT.borde3[1] - 3]);
    // Paredes: los grandes acantilados modelados (en dos capas, altísimos) y delante, apretadas, las pilastras de piedra rectangular de las columnas.
    const ladoW = (z, lado) => ((lado < 0 && (enZ(z, MONT.borde1) || enZ(z, MONT.borde3))) || (lado > 0 && enZ(z, MONT.borde2))) ? 1.6 : anchoMont(z);
    for (const [paso, lejos, a0, a1, an] of [[9, 5.5, 45, 75, 15], [13, 16, 70, 110, 20]]) for (let z = MONT.mont + 10; z > MONT.claro[1] + 3; z -= paso * (0.8 + rD() * 0.4)) for (const lado of [-1, 1]) { if (abierto(z, lado)) continue;
      pieza(gAcantilado, caminoX(z) + lado * (ladoW(z, lado) + lejos + rD() * 3), abismoZN(z) ? -55 : y0(z) - 10, z, an + rD() * 5, a0 + rD() * (a1 - a0) + (abismoZN(z) ? 45 : 0), 9 + rD() * 4, lado * Math.PI / 2 + (rD() - 0.5) * 0.5); }
    for (let z = MONT.mont + 8; z > MONT.claro[1] + 3; z -= 3.2 + rD() * 2.4) for (const lado of [-1, 1]) { if (abierto(z, lado)) continue; const w = 2.2 + rD() * 1.6, h = 12 + rD() * 30, x = caminoX(z) + lado * (ladoW(z, lado) + 0.9 + w / 2 + rD() * 1.6), y = y0(z);
      pilarTallado(kitPilares[3 + Math.floor(rD() * 3)], new THREE.Vector3(x, abismoZN(z) ? -50 : y - 1, z), new THREE.Vector3(x + (rD() - 0.5) * 0.8, y + h, z + (rD() - 0.5) * 0.8), w, rD() * 6); colisiones.push({ x, z, r: w * 0.55, techo: y + h }); }   /* (sobre el vacío, suben desde el fondo) */
    // grandes pilastras caídas que cruzan la zona de pared a pared, por encima del camino
    for (let z = MONT.mont - 15; z > MONT.claro[1] + 10; z -= 38 + rD() * 20) { const W = anchoMont(z), cx = caminoX(z), y = y0(z) + 11 + rD() * 9, dz = (rD() - 0.5) * 8;
      pilarTallado(kitPilares[3 + Math.floor(rD() * 3)], new THREE.Vector3(cx - W - 10, y + rD() * 3, z - dz), new THREE.Vector3(cx + W + 10, y + rD() * 3, z + dz), 3 + rD() * 1.5, rD() * 6); }
    // rocas grandes y pequeñas con nieve al pie de las paredes
    for (let z = MONT.rocas - 4; z > MONT.claro[1] + 3; z -= 3.2 + rD() * 3) for (const lado of [-1, 1]) { if (abierto(z, lado) || enBorde(z) || abismoZN(z) || rD() < 0.3) continue; const W = anchoMont(z), cx = caminoX(z);
      roca(cx + lado * (W + 0.6 + rD() * 2), z, 1.2 + rD() * 2.6, y0(z)); if (rD() < 0.35) roca(cx + lado * (W + 2.5 + rD() * 2), z + 1.2, 2.8 + rD() * 3, y0(z)); }
    // columnatas (en pie, rotas y alguna caída) junto a las plataformas y en el claro
    for (const [za, zb] of [[MONT.platA + 22, MONT.platA - 16], [MONT.platB + 30, MONT.platB - 28], [MONT.claro[0] + 2, MONT.claro[1] + 8]]) for (let z = za; z > zb; z -= 5.5) for (const lado of [-1, 1]) { if (abierto(z, lado)) continue;
      const W = anchoMont(z), cx = caminoX(z), x = cx + lado * (W - 0.8), y = y0(z), r = rD(), h = r < 0.2 ? 1.6 + rD() * 1.5 : 7 + rD() * 5;
      if (r > 0.92) { pilarTallado(kitPilares[3 + Math.floor(rD() * 3)], new THREE.Vector3(x, y + 0.5, z), new THREE.Vector3(x + lado * 7, y + 0.5, z - 2), 1.3, rD()); continue; }   /* (una caída, tumbada hacia fuera) */
      pilarTallado(kitPilares[3 + Math.floor(rD() * 3)], new THREE.Vector3(x, y - 0.6, z), new THREE.Vector3(x, y + h, z), 1.4, rD() * 6); colisiones.push({ x, z, r: 0.85, techo: y + h }); if (r < 0.2) roca(x + lado * 0.8, z + 0.6, 0.9, y); }
    // ruinas medio enterradas en los ensanches
    [[MONT.platB + 16, 1, gRuinaAlta, 13, 16, 10], [MONT.platB - 16, -1, gRuinaAntigua, 15, 10, 12], [-2600, -1, gRuinaPiedra, 9, 11, 8], [-2860, 1, gPortalRuina, 13, 13, 4], [MONT.claro[0] - 16, -1, gRuinaAlta, 12, 18, 10], [MONT.claro[0] - 30, 1, gArcoRoca, 14, 12, 6], [MONT.mont + 30, 1, gRuinaAntigua, 14, 9, 11], [MONT.mont + 50, -1, gRuinaPiedra, 11, 10, 10]].forEach(([z, lado, G, ax, ay, az]) => {
      const W = anchoMont(z); pieza(G, caminoX(z) + lado * (W + az * 0.5 + 1.5), y0(z) - ay * 0.18, z, ax, ay, az, lado * Math.PI / 2 + (rD() - 0.5) * 0.4); });
    // arcos de piedra sobre el camino
    for (const z of [MONT.mont - 26, MONT.platA + 16, -2486, MONT.claro[0] + 4]) { const W = anchoMont(z), cx = caminoX(z), t = new THREE.Box3().setFromObject(gArcoRuina.scene).getSize(new THREE.Vector3()), g90 = t.z > t.x;
      pieza(gArcoRuina, cx, y0(z) - 0.6, z, g90 ? 3.5 : 2 * W + 5, 14, g90 ? 2 * W + 5 : 3.5, g90 ? Math.PI / 2 : 0); for (const l of [-1, 1]) colisiones.push({ x: cx + l * (W + 1.6), z, r: 1.6, techo: 99 }); }
    // escaleras pegadas a la pared de los acantilados, que suben en diagonal por la roca
    for (const [z0, lado, n] of [[MONT.mont - 40, -1, 5], [-2500, 1, 5], [-2610, -1, 4], [-2810, 1, 4], [MONT.claro[0] - 8, -1, 5]]) { if (abierto(z0, lado)) continue;
      for (let k = 0; k < n; k++) { const z = z0 - k * 3.4, W = anchoMont(z), x = caminoX(z) + lado * (W + 1.4), y = y0(z0) + k * 2.9; const g = pieza(gEscaleraPiedra, x, y - 0.4, z, 3.6, 3.3, 1.8, Math.PI / 2); } }
    // estatuas (cuando estén los modelos añadidos): guardianes a la entrada de las plataformas y de la cueva
    extrasListos.then(() => { const E1 = gExtras.estatua_piedra, D = gExtras.esqueleto_dragon; if (E1) for (const z of [MONT.platA + 9, MONT.platB + 16, MONT.claro[1] + 6]) for (const l of [-1, 1]) { const W = Math.min(anchoMont(z), 9), x = caminoX(z) + l * (W + 0.5), g = encajar(E1, x, y0(z) - 0.3, z, 3, 7.5, 3, l > 0 ? -Math.PI / 2 : Math.PI / 2); nevarPiezaG(g); dec.push(g); colisiones.push({ x, z, r: 1.2, techo: y0(z) + 7 }); setTimeout(() => espolvoreoMapa(g), 0); }
      const ER = gExtras.escalera_ruina; if (ER) for (const [z, l, a] of [[MONT.platB - 4, 1, 34], [MONT.claro[0] - 22, -1, 30], [MONT.mont - 70, 1, 28]]) { const W = anchoMont(z), g = encajar(ER, caminoX(z) + l * (W + a * 0.5 + 2), y0(z) - 1.5, z, a, a * 0.36, a * 0.92, -0.4636 + (l > 0 ? -Math.PI / 2 : Math.PI / 2)); nevarPiezaG(g); g.traverse(q => { if (q.isMesh) q.castShadow = false; }); dec.push(g); setTimeout(() => espolvoreoMapa(g), 0); }   /* (las escaleras amplias que se elevan, a los lados, como ruinas enormes) */
      if (D) { const z = -2840, g = encajar(D, caminoX(z) + 16, y0(z) - 2.5, z, 18, 9, 26, 0.6); nevarPiezaG(g); dec.push(g); setTimeout(() => espolvoreoMapa(g), 0); } }).catch(() => {});
    // ── La zona nueva: puentes, pasarelas y escaleras entre las islas de roca; el techo de la cueva de la lluvia y las escaleras de su garganta; la arena de los gólems ──
    { const E0 = 20, cx = z => caminoX(z), V = (x, y, z) => new THREE.Vector3(x, y, z);
      const tramo = (A, B, ancho, hueco = 0, apoyo = true) => { const L = A.distanceTo(B), partes = hueco > 0 ? [[0, 0.5 - hueco / (2 * L)], [0.5 + hueco / (2 * L), 1]] : [[0, 1]];
        for (const [t0, t1] of partes) { const a = A.clone().lerp(B, t0), b = A.clone().lerp(B, t1); a.y -= ancho / 2; b.y -= ancho / 2; pilarTallado(kitPilares[3 + Math.floor(rD() * 3)], a, b, ancho, rD() * 0.2);
          for (let t = t0; t <= t1 + 1e-6; t += 0.6 / L) { const q = A.clone().lerp(B, Math.min(t, t1)); colisiones.push({ x: q.x, z: q.z, r: ancho * 0.5, techo: q.y + 0.05, plataforma: true, fija: true }); } }
        if (apoyo && L > 12 && !hueco) { const m = A.clone().lerp(B, 0.5); pilarTallado(kitPilares[3 + Math.floor(rD() * 3)], V(m.x, -50, m.z), V(m.x, m.y - ancho, m.z), 1.8, rD() * 6); } };   /* (un pilar que sube del fondo y la sostiene) */
      const filo = (I, J, Q) => { const d = V(J.x - I.x, 0, J.z - I.z).normalize(); return V(I.x + d.x * (I.r - 0.7), E0 + I.h, I.z + d.z * (I.r - 0.7)); };
      const suelo = z => ({ x: cx(z), z, r: 0, h: 0 }), I = ISLAS_ZN;
      // el desfiladero de las islas: un puente, uno roto (se salta), una subida, una pasarela pegada a la pared, una bajada y dos más
      const P = [suelo(ZN.puentes[0] + 0.6), I[0], I[1], I[2], I[3], I[4], I[5], suelo(ZN.puentes[1] - 0.6)];
      for (let k = 0; k < P.length - 1; k++) { const A = filo(P[k], P[k + 1]), B = filo(P[k + 1], P[k]);
        if (k === 3) { const M = V(cx((A.z + B.z) / 2) + 16, E0 + 5, (A.z + B.z) / 2); tramo(A, M, 2.6, 0, false); tramo(M, B, 2.6, 0, false); colisiones.push({ x: M.x, z: M.z, r: 2, techo: M.y + 0.05, plataforma: true, fija: true }); pilarTallado(kitPilares[4], V(M.x + 1.5, -50, M.z), V(M.x + 1.5, M.y - 1, M.z), 2.4, 0.3); }   /* (la pasarela, pegada a la pared del desfiladero) */
        else tramo(A, B, k === 1 ? 2.4 : 2.8, k === 1 ? 2.2 : 0); }
      { const J = I[3]; pieza(gArcoRoca, J.x, E0 + J.h - 1.2, J.z, 13, 12, 7, 0.4); }   /* (sobre una de las islas, un arco de roca: se pasa por debajo, como una cueva) */
      for (const J of I) if (!J.arena) for (let k = 0; k < 3; k++) { const a = rD() * 6.28; roca(J.x + Math.cos(a) * (J.r - 1), J.z + Math.sin(a) * (J.r - 1), 1 + rD() * 1.6, E0 + J.h); }
      // la lluvia: un largo techo de roca (cueva abierta a los lados) y la escalera que baja a la garganta y vuelve a subir
      { const [z0, z1] = ZN.techo, W = 7, c = cx((z0 + z1) / 2), t = new THREE.Mesh(new THREE.BoxGeometry(2 * W + 10, 7, z0 - z1)); setTimeout(() => { t.material = matHexPozo(); }, 0); t.position.set(c, E0 + 14.5, (z0 + z1) / 2); t.castShadow = true; scene.add(t); dec.push(t);
        for (let z = z0 - 2; z > z1; z -= 7) for (const l of [-1, 1]) pilarTallado(kitPilares[3 + Math.floor(rD() * 3)], V(c + l * (W + 0.6), E0 - 1, z), V(c + l * (W + 0.6), E0 + 11.5, z), 2.2, rD() * 6);
        for (let z = z0 - 4; z > z1 + 2; z -= 5) roca(c + (rD() - 0.5) * 8, z, 1.2 + rD() * 1.5, E0 + 11.5 + rD()); }   /* (piedras colgando del techo) */
      for (const [[za, zb], sube] of [[ZN.bajada, false], [ZN.subida, true]]) for (let k = 0; k < 2; k++) { const L = (za - zb) / 2, zA = za - L * k, z = zA - L / 2, yA = alturaTerreno(cx(zA), zA), yB = alturaTerreno(cx(zA - L), zA - L);
        nevarPiezaG(encajar(gEscaleraPiedra, cx(z), Math.min(yA, yB) - 0.7, z, L * 1.18, Math.abs(yA - yB) + 1.4, 8.5, sube ? Math.PI / 2 : -Math.PI / 2)); }
      // la arena de los gólems: islas fijas y, entre ellas, plataformas que van y vienen
      const Q = [suelo(ZN.golems[0] + 0.6), I[10], I[11], I[12], suelo(ZN.golems[1] - 0.6)];
      for (let k = 0; k < Q.length - 1; k++) { const A = filo(Q[k], Q[k + 1]), B = filo(Q[k + 1], Q[k]), d = B.clone().sub(A).setY(0).normalize(), a = A.clone().addScaledVector(d, 2.6), b = B.clone().addScaledVector(d, -2.6);
        const m = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.4, 5.2)); setTimeout(() => { m.material = matHexPozo(); }, 0); m.castShadow = m.receiveShadow = true; scene.add(m); const col = { x: a.x, z: a.z, r: 2.7, techo: E0 + 0.05, plataforma: true, fija: true }; colisiones.push(col);
        m.position.set(a.x, E0 - 0.65, a.z); zonaN.mp.push({ m, col, a, b, fase: k * 1.7, vel: 0.42 + k * 0.04, x: a.x, z: a.z }); }
      golemsPozos.push({ x0: I[10].x, z0: I[10].z, ry: Math.PI }, { x0: I[11].x, z0: I[11].z, ry: Math.PI }, { x0: I[12].x, z0: I[12].z, ry: Math.PI }, { x0: 0, z0: 0, ry: Math.PI, mp: 2 }); }
    for (let i = n0; i < scene.children.length; i++) { const o = scene.children[i]; if (!dec.includes(o)) dec.push(o); } for (const o of dec) o.traverse(q => { if (q.isMesh) q.castShadow = false; });   /* (todo lo de la zona, sin sombra propia y sin dibujar de lejos: el juego iba lento) */
    // bancos de niebla bajos, entre las paredes
    { const c = document.createElement("canvas"); c.width = c.height = 64; const x2 = c.getContext("2d"), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(0.6, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64); const tx = new THREE.CanvasTexture(c);
      for (let z = MONT.rocas - 8; z > VALLE_AZUL.fin; z -= 7 + rD() * 6) { if (z < CUEVA_A.desde + 4 && z > VALLE_AZUL.desde) continue; const W = z < MONT.claro[1] ? 20 : anchoMont(z), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, color: z < VALLE_AZUL.desde ? 0x8fa6d8 : 0xe8eef8, transparent: true, opacity: 0, depthWrite: false, fog: false })); sp.userData.op = 0.32 + rD() * 0.2;
        sp.scale.set(14 + rD() * 14, 3.5 + rD() * 3, 1); sp.position.set(caminoX(z) + (rD() - 0.5) * W * 1.6, y0(z) + 0.8 + rD() * 2.5, z); sp.userData.x0 = sp.position.x; sp.userData.f = rD() * 6; scene.add(sp); nieblasMont.push(sp); } } }
  // Las plataformas nuevas (la segunda, grande, con sus runas), el claro con la puerta de la cueva.
  for (const S of PLAT_MONT) { S.x = caminoX(S.z); const y = altoMont(S.z); S.base = y; S.alto = 0.9; montarPlataforma(S, gPlataforma.scene.clone(), S.z * 0.37); PLATAFORMAS.push(S);   /* (la misma plataforma de piedra de los demás santuarios: la otra, aplastada, se veía rara) */
    setTimeout(() => {   /* (las runas, cuando ya están las figuras) */
    const c = document.createElement("canvas"); c.width = c.height = 512; const g2 = c.getContext("2d"), pts = FIGURAS[S.runa].puntos; g2.strokeStyle = "#9ff4ff"; g2.lineWidth = 9; g2.lineCap = g2.lineJoin = "round"; g2.shadowColor = "#7feeff"; g2.shadowBlur = 24; g2.beginPath(); pts.forEach(([a, b], i) => i ? g2.lineTo(a * 5.12, b * 5.12) : g2.moveTo(a * 5.12, b * 5.12)); g2.stroke();
    const runa = new THREE.Mesh(new THREE.PlaneGeometry(S.r * 1.5, S.r * 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); runa.rotation.x = -Math.PI / 2; runa.position.set(S.x, S.techo + 0.03, S.z); if (S !== PLAT_MONT[2]) scene.add(runa);   /* (en el santuario de ámbar, sin runas brillantes) */   /* (la runa grabada en el suelo, que brilla) */
    if (S.r > 10) for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3, x = S.x + Math.sin(a) * (S.r - 1.6), z = S.z + Math.cos(a) * (S.r - 1.6); const pi = pilarTallado(kitPilares[3], new THREE.Vector3(x, S.techo - 0.3, z), new THREE.Vector3(x, S.techo + 4.5, z), 1.6, a); colisiones.push({ x, z, r: 0.9, techo: S.techo + 4.5 });
      const rr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), runa.material); rr.position.set(x - Math.sin(a) * 0.82, S.techo + 2.6, z - Math.cos(a) * 0.82); rr.lookAt(S.x, S.techo + 2.6, S.z); if (S !== PLAT_MONT[2]) scene.add(rr); } }, 0); }   /* (piedras de runas alrededor de la grande) */
  { const z = MONT.claro[1] + 2, cx = caminoX(z), y = altoMont(z); nevarPiezaG(encajar(gArcoRuina, cx, y - 0.3, z, 12, 13, 4, 0));

    const rM2 = generador(5858); for (let k = 0; k < 14; k++) { const a = rM2() * Math.PI - Math.PI / 2, d = 14 + rM2() * 9; enterrar(kitRocas[1 + Math.floor(rM2() * 4)], cx + Math.sin(a) * d, (MONT.claro[0] + MONT.claro[1]) / 2 + Math.cos(a) * 10, 1.4 + rM2() * 3, rM2() * 6, 0.3); } }
  }   /* (fin de la zona tras el cementerio) */
  // Toda la zona final, cubierta de nieve acumulada: un manto continuo que se pisa (como la del paso de hielo).
  { const x0 = -70, x1 = 50, z0 = SALIDA_CUEVA_Z - 2, z1 = -2010, dist = (x, z) => Math.max(0, x0 + 3 - x, x - (x1 - 3), z - (z0 - 3), (z1 + 3) - z, ...POZOS_HEX.map(P => 3.2 - (Math.hypot(x - P.x, z - P.z) - P.ro)));   /* (junto a los pozos, el manto se afina hasta nada: sin dientes en el filo) */   /* (la zona de pozos y la de los cadáveres: toda cubierta de nieve honda, como la de la zona de las ruedas) */
    for (let x = x0; x < x1 - 1; x += 40) for (let z = z0; z > z1 + 1; z -= 40) { const zb = Math.max(z1, z - 40); ventisquero(x + 20, (z + zb) / 2, 40, z - zb, 0.32, { dist, R: 3, sueloEn: (x, z) => enPozoHex(x, z, 0.4) ? -99 : alturaTerreno(x, z), celda: 0.5, salto: 0.6 }, true);   /* (salto corto: en el filo de los pozos salían dientes y láminas que cortaban los puentes) */ }
    for (const A of ARENAS) if (A.z < -1800 && A.z > -2000) for (const v of ventisqueros) if (Math.abs(v.cz - A.z) < v.largo / 2 + A.largo && Math.abs(v.cx - caminoX(A.z)) < v.ancho / 2 + A.ancho) marcarArena(A, v); }   /* (la marca de las arenas del cementerio, en su manto) */   /* (directo: la cola de nieve pendiente ya se había vaciado y no se creaba) */
  /* (el manto fino de antes, sustituido por la nieve honda de arriba) */
  // Y ruinas grandes, medio enterradas y nevadas, a los dos lados del camino; dos arcos que se cruzan por debajo y, al fondo, una ruina inmensa.
  { const rR = generador(8282), nevar = g => g.traverse(o => { if (o.isMesh) { const m = o.material = o.material.clone(); m.onBeforeCompile = sh => { nieveFinaBase(sh); sh.fragmentShader = sh.fragmentShader.replace("float cubre = smoothstep(0.5, 0.78,", "float cubre = smoothstep(0.22, 0.55,"); }; m.customProgramCacheKey = () => "ruinaDunaN"; espolvorear(m, 0.85, "ruinaDuna", true, true); } }),   /* (fuera, todo con nieve acumulada encima y espolvoreado) */
      tipos = [[gRuinaAlta, 9, 15, 9], [gRuinaAntigua, 14, 9, 11], [gPortalRuina, 12, 12, 4], [gPlataformaRuina, 15, 5, 15], [gRuinaPiedra, 12, 10, 10], [gMuro, 16, 7, 3], [gEscalinata, 11, 6, 9], [gArcoRuina, 12, 11, 3]];
    for (let z = -1694, k = 0; z > -1965; z -= 15 + rR() * 9, k++) for (const lado of [-1, 1]) { if (rR() < 0.15 || Math.abs(z - ISLA_Z) < 20) continue;
      const [M, w0, h0, d0] = tipos[(k * 3 + (lado > 0 ? 1 : 0)) % tipos.length], s = 0.8 + rR() * 0.7, w = w0 * s, h = h0 * s, d = d0 * s, x = caminoX(z) + lado * (6 + Math.max(w, d) / 2 + rR() * 16), y = Math.min(...[[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, c]) => alturaTerreno(x + a * w * 0.45, z + c * d * 0.45))) - h * (0.12 + rR() * 0.12) - 4, giro = rR() * 6.28;   /* (asentada en lo más bajo de su base, y 4 m más honda: semienterrada) */
      if (z < -1688 && z > -1850 && Math.abs(x + 15) < 34 + Math.max(w, d) / 2) continue;   /* (la zona que se ha compuesto en el editor, del portal al arco de roca: sin ruinas al azar que tapen sus pasos) */
      nevar(encajar(M, x, y, z, w, h, d, giro)); colisiones.push({ x, z, r: Math.min(w, d) * 0.42 + 0.4, techo: y + h, deRuina: true }); }
    for (const z of [-1902]) {   /* (el de −1772 quedaba dentro de la arena de la puerta) */ const x = caminoX(z), w = 11, h = 12, y = Math.min(alturaTerreno(x, z), alturaTerreno(x - w * 0.43, z), alturaTerreno(x + w * 0.43, z)) - 4;   /* (semienterrados) */   /* (arcos sobre el camino) */
      nevar(encajar(gArcoRuina, x, y, z, w, h, 2.6)); colisiones.push({ x: x - w * 0.43, z, r: 1.3, techo: 99 }, { x: x + w * 0.43, z, r: 1.3, techo: 99 }); }
    { const z = -2010, x = caminoX(z) + 4; const ri = encajar(gRuinaAlta, x, alturaTerreno(x, z) - 7, z, 26, 40, 24, 0.4); nevar(ri); colisionesDeMalla(ri, 1.4);   /* (con su forma: entre sus moles se pasa) */ } }   /* (la ruina inmensa del fondo, un faro en la niebla) */
}
// Un hundimiento que no se rellena (donde se hundieron las piedras de runas): como un surco hondo.
// Ruedas de piedra que cruzan el llano de lado a lado, cada una por su carril: si te pillan, te empujan a la grieta.
const ruedasAbismo = [-312.4, -315.2, -318, -320.8].map((z, i) => {
  const R = 3, g = new THREE.Group(), d = gEscudo.scene.clone(); d.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const b = new THREE.Box3().setFromObject(d), c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()), k = 2 * R / Math.max(t.x, t.y);
  d.scale.setScalar(k); d.position.set(-c.x * k, -c.y * k, -c.z * k); g.add(d); const cx = caminoX(z); g.position.set(cx, 2.8 + R, z); scene.add(g);
  return { g, z, cx, R, fase: i * 1.9, x: cx, grosor: t.z * k, huella: 0 };
});
function moverRuedasAbismo(dt) {
  if (pos.z > RUEDAS_Z.desde + 40 || pos.z < RUEDAS_Z.hasta - 40) { musica.bucle("ruedas2", 0); return; }
  let son = 0;
  for (const W of ruedasAbismo) {
    const x = W.cx + 9.6 * Math.sin(relojMov * 0.62 + W.fase), d = x - W.x; W.x = x; W.g.position.x = x; W.g.rotation.z -= d / W.R;
    if (dt > 0) son = Math.max(son, clamp(Math.abs(d) / dt / 5, 0.15, 1) * clamp(1 - Math.hypot(x - pos.x, W.z - pos.z) / 30, 0, 1));
    if ((W.huella += Math.abs(d)) > 0.5) { W.huella = 0; hundirNieve(x, W.z, 0.85); }   // (deja su surco en la nieve)
    if (!rescate && Math.abs(pos.z - W.z) < W.grosor / 2 + 0.45 && Math.abs(pos.x - x) < W.R * 0.85 && pos.y < W.g.position.y + W.R * 0.3) {
      const s = Math.sign(d || (pos.x - x) || 1); pos.x = x + s * W.R * 0.9; vel.x = s * 8; vel.y = Math.max(vel.y, 2.5); enSuelo = false; }   // (te lanza hacia la grieta)
  }
  musica.bucle("ruedas2", son * son * 0.5, 0.8 + son * 0.25);
}
function hundirNieve(x, z, R) {
  if (nieveViva) nieveViva.pisa(x, z, x, z, R, 0.95, 0.9, 1);
  for (const v of ventisqueros) {
    if (Math.abs(x - v.cx) > v.ancho / 2 + R * 1.4 || Math.abs(z - v.cz) > v.largo / 2 + R * 1.4) continue;
    const p = v.geo.attributes.position; v.fijo = v.fijo || new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i) - x, p.getZ(i) - z); if (d < R * 1.4) { v.fijo[i] = Math.max(v.fijo[i], suave(R * 1.4, R * 0.7, d) * 0.97); if (v.activos) v.activos.add(i); } }
    v.cambia = true;
  }
}
// Normales solo donde ha cambiado algo (el surco y su borde), con los vecinos de la rejilla: recalcularlas
// en todo el montón cada fotograma era lo más caro del juego.
function normalesLocales(v) {
  // Solo los vértices tocados (su lista), y a la tarjeta solo sube ese tramo de la malla: recorrerla y subirla
  // entera en cada fotograma era lo que más costaba de la lógica.
  const L = v.lista; if (!L || !L.length) return;
  const p = v.geo.attributes.position, n = v.geo.attributes.normal, A = p.array, N = n.array, nx = v.nx, nz = v.nz, t = v.tocado;
  let lo = Infinity, hi = -1;
  for (const i of L) {
    const c = i % nx, r = (i - c) / nx;
    const i0 = r * nx + Math.max(0, c - 1), i1 = r * nx + Math.min(nx - 1, c + 1), j0 = Math.max(0, r - 1) * nx + c, j1 = Math.min(nz - 1, r + 1) * nx + c;
    const ax = A[i1 * 3] - A[i0 * 3], ay = A[i1 * 3 + 1] - A[i0 * 3 + 1], az = A[i1 * 3 + 2] - A[i0 * 3 + 2];
    const bx = A[j1 * 3] - A[j0 * 3], by = A[j1 * 3 + 1] - A[j0 * 3 + 1], bz = A[j1 * 3 + 2] - A[j0 * 3 + 2];
    let qx = by * az - bz * ay, qy = bz * ax - bx * az, qz = bx * ay - by * ax; if (qy < 0) { qx = -qx; qy = -qy; qz = -qz; }
    const l = Math.hypot(qx, qy, qz) || 1; N[i * 3] = qx / l; N[i * 3 + 1] = qy / l; N[i * 3 + 2] = qz / l;
    t[i] = 0; if (i < lo) lo = i; if (i > hi) hi = i;
  }
  L.length = 0;
  for (const a of [p, n, v.geo.attributes.color]) { a.updateRange.offset = lo * 3; a.updateRange.count = (hi - lo + 1) * 3; a.needsUpdate = true; }
}
// Cada fotograma: hunde lo que pisa Blizzard (con los bordes del surco algo levantados) y rellena el resto.
function pisarVentisqueros(dt) {
  for (const v of ventisqueros) {
    if (Math.abs(v.cz - pos.z) > v.largo / 2 + 90) continue;   /* (lejos, no se ve: lo pendiente se rehace al volver; las bolas de las dunas lo removían sin parar y costaba más que nada) */
    // Solo se tocan los vértices bajo los pies (una ventana de la rejilla) y los que aún se rellenan.
    if (!v.activos) { v.activos = new Set(); if (v.fijo) for (let i = 0; i < v.fijo.length; i++) if (v.fijo[i] > 0) v.activos.add(i); }
    const cerca = Math.abs(pos.x - v.cx) < v.ancho / 2 + 0.5 && Math.abs(pos.z - v.cz) < v.largo / 2 + 0.5;
    if (!cerca && !v.activos.size) continue;                         // lejos y sin surco: nada que hacer
    const p = v.geo.attributes.position, dentro = cerca && pos.y < alturaTerreno(pos.x, pos.z) + 1.2;
    let cambia = false;
    const tocar = i => {
      let h = v.hundido[i];
      if (dentro) { const d = Math.hypot(p.getX(i) - pos.x, p.getZ(i) - pos.z); const a = v.afila[i], rad = 0.04 + 0.38 * a; if (d < rad) { const q = 1 - (d / rad) * (d / rad), k = q * q * (0.08 + 0.92 * a); if (k > h) { h = k; } } }   // perfil de cuenco: sin escalones aunque se cruce en diagonal
      if (h > 0) h = Math.max(0, h - dt * 0.14); if (v.fijo && v.fijo[i] > h) h = v.fijo[i];   // (lo hundido para siempre no se rellena)
      // se rellena en unos 7 s
      if (h !== v.hundido[i]) { v.hundido[i] = h; p.setY(i, v.suelo[i] + v.base[i] * (1 - 0.92 * h)); { const t = v.tocado, L = v.lista || (v.lista = []), m = j => { if (!t[j]) { t[j] = 1; L.push(j); } }; m(i); if (i > 0) m(i - 1); if (i + 1 < t.length) m(i + 1); if (i >= v.nx) m(i - v.nx); if (i + v.nx < t.length) m(i + v.nx); } { const w = 0.2 * suave(0.05, 0.45, h) * (1 - suave(0.6, 0.95, h)); v.tono[i * 3] = v.nieveC.r * (1 - w); v.tono[i * 3 + 1] = v.nieveC.g * (1 - w * 0.8); v.tono[i * 3 + 2] = v.nieveC.b * (1 - w * 0.45); } cambia = true; }   // sombra suave en las paredes; el fondo, blanco
      if (h > (v.fijo ? v.fijo[i] : 0)) v.activos.add(i); else v.activos.delete(i);
    };
    const vistos = new Set(v.activos);
    if (dentro) {                                                   // la ventana bajo los pies (radio máximo del cuenco: 0,42 m)
      const nx = v.nx, nz = v.nz, dx = v.ancho / (nx - 1), dz = v.largo / (nz - 1);
      const c0 = Math.max(0, Math.floor((pos.x - 0.45 - (v.cx - v.ancho / 2)) / dx)), c1 = Math.min(nx - 1, Math.ceil((pos.x + 0.45 - (v.cx - v.ancho / 2)) / dx));
      const r0 = Math.max(0, Math.floor((pos.z - 0.45 - (v.cz - v.largo / 2)) / dz)), r1 = Math.min(nz - 1, Math.ceil((pos.z + 0.45 - (v.cz - v.largo / 2)) / dz));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) vistos.add(r * nx + c);
    }
    for (const i of vistos) tocar(i);
    if (cambia) normalesLocales(v);
    v.cambia = false;
  }
}
const huellas = (() => {
  // Unas pocas variantes dibujadas a mano: la planta, borrosa en el borde, más honda en talón y punta.
  const variante = semilla => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d"), r = generador(semilla);
    g.fillStyle = "#000"; g.fillRect(0, 0, 64, 128);               // máscara: blanco = huella (alphaMap lee el verde)
    g.filter = "blur(3px)"; g.translate(32, 64);
    const d = () => (r() - 0.5) * 4;
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.beginPath(); g.moveTo(d(), -50); g.quadraticCurveTo(18 + d(), -42, 15 + d(), -14); g.quadraticCurveTo(9 + d(), 2, 13 + d(), 18);
    g.quadraticCurveTo(13 + d(), 44, d(), 50); g.quadraticCurveTo(-13 + d(), 44, -13 + d(), 18); g.quadraticCurveTo(-9 + d(), 2, -15 + d(), -14);
    g.quadraticCurveTo(-18 + d(), -42, d(), -50); g.fill();
    g.fillStyle = "rgba(255,255,255,0.3)";
    for (const y of [-32, 34]) { g.beginPath(); g.ellipse(d(), y + d(), 9 + d(), 13 + d(), 0, 0, Math.PI * 2); g.fill(); }
    const t = new THREE.CanvasTexture(c); return t;
  };
  const texturas = [11, 23, 37, 41].map(variante), geo = new THREE.PlaneGeometry(0.15, 0.3), lista = [];
  for (let i = 0; i < 160; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#5f7192", alphaMap: texturas[i % 4], transparent: true, opacity: 0, depthWrite: false }));
    m.material.map = null; m.visible = false; m.rotation.order = "YXZ"; m.userData.nace = -99; scene.add(m); lista.push(m);
  }
  let siguiente = 0;
  const poner = (x, z, rumbo) => {
    const m = lista[siguiente]; siguiente = (siguiente + 1) % 160;      // solo las piezas de huella (detrás van las de surco, más grandes)
    m.position.set(x, alturaTerreno(x, z) + 0.03, z);
    m.rotation.set(-Math.PI / 2, rumbo + (Math.random() - 0.5) * 0.25, 0);
    const k = 0.88 + Math.random() * 0.12; m.scale.set(k * (0.92 + Math.random() * 0.08), k, 1);   // nunca más grandes
    m.userData.nace = reloj; m.userData.fuerza = (Math.random() < 0.18 ? 0.45 : 1) * (0.45 + Math.random() * 0.35); m.visible = true;   // alguna, apenas marcada
  };
  // Surco: al cruzar nieve acumulada, una franja ancha y blanda (también se borra).
  const texSurco = (() => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, 64, 64); g.filter = "blur(5px)"; g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath(); g.ellipse(32, 32, 17, 30, 0, 0, Math.PI * 2); g.fill();
    return new THREE.CanvasTexture(c);
  })(), geoSurco = new THREE.PlaneGeometry(0.62, 0.6);
  for (let i = 0; i < 120; i++) {
    const m = new THREE.Mesh(geoSurco, new THREE.MeshBasicMaterial({ color: "#8395b4", alphaMap: texSurco, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    m.visible = false; m.rotation.order = "YXZ"; m.userData.nace = -99; scene.add(m); lista.push(m);
  }
  let surcoSig = 0;
  poner.surco = (x, y, z, rumbo) => {
    const m = lista[160 + surcoSig]; surcoSig = (surcoSig + 1) % 120;
    m.position.set(x, y + 0.05, z); m.rotation.set(-Math.PI / 2, rumbo + (Math.random() - 0.5) * 0.15, 0);
    m.scale.set(0.9 + Math.random() * 0.25, 1, 1); m.userData.nace = reloj; m.userData.fuerza = 0.42 + Math.random() * 0.15; m.visible = true;
  };
  // Se van borrando: enteras unos segundos, luego se desvanecen.
  poner.actualizar = () => {
    for (const m of lista) if (m.visible) {
      const t = reloj - m.userData.nace, a = m.userData.fuerza * (1 - suave(3, 8, t));
      m.material.opacity = a; if (a <= 0.005) m.visible = false;
    }
  };
  return poner;
})();

// ─── Interfaz ──────────────────────────────────────────────────────────────
const estilo = document.createElement("style");
estilo.textContent = `
  :root { --tinta: #1f2a3d; --tinta-suave: #4a5a75; --oro: #efb11c; --velo: rgba(225, 234, 247, .78); }
  html, body { height: 100%; margin: 0; overflow: hidden; background: #c9d8ee; }
  #lienzo { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
  /* Al caer: un velo claro y desenfocado (no se ve lo de debajo del mundo); se va al volver a tierra. */
  #espiralRetorno { position: fixed; left: 0; top: 0; width: 220px; height: 220px; margin: -110px 0 0 -110px; pointer-events: none; z-index: 3; opacity: 0; will-change: transform, opacity; }
  #espiralRetorno path { fill: none; stroke: #8fa8c8; stroke-linecap: round; filter: drop-shadow(0 0 5px rgba(255,255,255,.95)) drop-shadow(0 0 10px rgba(255,226,170,.55)); }
  #veloCaida { position: fixed; inset: 0; pointer-events: none; z-index: 3; opacity: 0; --centro: .3; --borroso: 0px; background: radial-gradient(ellipse 70% 60% at 50% 55%, rgba(234,240,249,var(--centro)) 0%, rgba(234,240,249,.85) 65%, rgba(240,244,251,.98) 100%); -webkit-backdrop-filter: blur(var(--borroso)); backdrop-filter: blur(var(--borroso)); }
  .capa-ui { z-index: 4; position: fixed; inset: 0; pointer-events: none; font-family: "Marcellus", Georgia, serif; color: var(--tinta); }
  #portada { position: fixed; inset: 0; display: grid; place-content: center; text-align: center; gap: 18px; background: var(--velo); pointer-events: auto; padding-inline: 28px; transition: opacity 1.2s ease; }
  #portada h1 { margin: 0; font-family: "Marcellus SC", Georgia, serif; font-weight: 400; font-size: clamp(30px, 9.5vw, 128px); letter-spacing: .32em; padding-left: .32em; line-height: 1; }
  #portada .empezar { margin: 18px 0 0; font-size: 18px; }
  /* El título en vídeo: la ráfaga y las letras grabadas en la nieve; la nieve del vídeo casi desaparece en el fondo (multiplicar, aclarada) y se queda en el último fotograma. */
  #portada h1 .titulo { display: block; width: min(96vw, 980px); aspect-ratio: 16 / 9; object-fit: cover; margin: calc(min(96vw, 980px) * -0.13) auto calc(min(96vw, 980px) * -0.17);
    --banda-h: linear-gradient(to right, transparent 4%, #000 11%, #000 89%, transparent 96%); --banda-v: linear-gradient(to bottom, transparent 24%, #000 36%, #000 60%, transparent 74%); -webkit-mask-image: var(--banda-h), var(--banda-v); -webkit-mask-composite: source-in; mask-image: var(--banda-h), var(--banda-v); mask-composite: intersect; mix-blend-mode: multiply; filter: brightness(1.32) contrast(1.7) saturate(.55) blur(.3px); opacity: .5; animation: tituloEntra 1.4s ease-out both; pointer-events: none; }
  @keyframes tituloEntra { from { opacity: 0; } to { opacity: .5; } }
  #portada h1:has(.titulo) .texto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }   /* (el texto, solo para lectores de pantalla mientras está el vídeo) */
  #portada .botones { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-top: 44px; }
  #portada .santuarios { margin-top: 0; }   /* (más arriba: en el móvil, Volver se solapaba) */
  /* El idioma, debajo de los botones (a doble distancia), discreto. */
  #portada .idioma { display: flex; gap: 14px; margin-top: 12px; font-family: system-ui, sans-serif; font-size: 14px; }
  #portada .idioma button { font: inherit; background: none; border: none; padding: 4px 6px; color: var(--tinta-suave); cursor: pointer; letter-spacing: .04em; }
  #portada .idioma button[aria-pressed="true"] { color: var(--tinta); text-decoration: underline; text-underline-offset: 4px; }
  #cita { position: fixed; left: 0; right: 0; top: 14%; padding: 0 32px; text-align: center; font-family: "Marcellus", Georgia, serif; font-size: clamp(17px, 2.4vw, 22px); line-height: 1.5; color: var(--tinta); pointer-events: none; z-index: 4; }
  #cita span { display: block; opacity: 0; }
  #cita.ver span { animation: cita 6.5s ease 1s forwards; }
  #cita.ver span + span { animation-delay: 2.2s; }       /* la segunda frase, un poco después */
  @keyframes cita { 0% { opacity: 0; } 18% { opacity: 1; } 65% { opacity: 1; } 100% { opacity: 0; } }
  #desarrollo { position: fixed; left: 0; right: 0; bottom: calc(150px + env(safe-area-inset-bottom, 0px)); text-align: center; font-family: system-ui, sans-serif; font-size: 13px; letter-spacing: .06em; color: var(--tinta-suave); opacity: .8; pointer-events: none; }
  #portada .autor { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom, 0px)); text-align: center; font-family: system-ui, sans-serif; font-size: 12px; letter-spacing: .06em; color: var(--tinta-suave); opacity: .7; pointer-events: none; }
  #portada .idioma button:focus-visible { outline: 2px solid var(--tinta-suave); outline-offset: 2px; border-radius: 4px; }
  #portada .botones button.opcion { min-width: 180px; }
  #portada #b-santuarios { color: var(--tinta-suave); opacity: .8; }
  #portada button.opcion { font: inherit; font-size: 18px; color: var(--tinta); background: linear-gradient(180deg, rgba(255,255,255,.85), rgba(214,226,242,.6)); border: none; border-radius: 999px; padding: 10px 26px; cursor: pointer; letter-spacing: .06em; }
  #portada button.opcion:hover, #portada button.opcion:focus-visible { background: linear-gradient(180deg, rgba(255,255,255,.98), rgba(226,235,247,.8)); outline: none; }
  #portada .santuarios { display: grid; gap: 10px; justify-items: center; }
  #portada .santuarios[hidden], #portada .botones[hidden], #portada .teclas[hidden] { display: none; }
  #portada .santuarios p { margin: 0; font-family: system-ui, sans-serif; font-size: 14px; color: var(--tinta-suave); }
  #portada .lista { display: grid; gap: 8px; width: min(380px, 100%); max-height: 46vh; overflow-y: auto; padding: 14px 4px; -webkit-mask-image: linear-gradient(180deg, transparent, #000 14px, #000 calc(100% - 22px), transparent); mask-image: linear-gradient(180deg, transparent, #000 14px, #000 calc(100% - 70px), rgba(0,0,0,.25) calc(100% - 18px), transparent); scrollbar-width: none; }
  #portada .flechaLista { font: 22px system-ui, sans-serif; color: var(--tinta-suave); line-height: 1; margin-top: -6px; animation: flechaL 1.6s ease-in-out infinite; transition: opacity .3s; pointer-events: none; }
  #portada .flechaLista.fuera { opacity: 0; }
  @keyframes flechaL { 50% { transform: translateY(4px); } }   /* (con desplazamiento, velado arriba y abajo) */
  #portada .lista::-webkit-scrollbar { display: none; }
  #portada .lista button { display: grid; grid-template-columns: 48px 1fr; align-items: center; gap: 12px; text-align: left; font: inherit; color: var(--tinta); background: linear-gradient(180deg, rgba(255,255,255,.85), rgba(214,226,242,.6)); border: none; border-radius: 14px; padding: 8px 14px; cursor: pointer; }
  #portada .lista button:hover, #portada .lista button:focus-visible { background: linear-gradient(180deg, rgba(255,255,255,.98), rgba(226,235,247,.8)); outline: none; }
  #portada .lista svg { width: 44px; height: 44px; }
  #portada .lista svg path { fill: none; stroke: var(--tinta); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; opacity: .8; }
  #portada .lista b { display: block; font-weight: 400; font-size: 18px; }
  #portada .lista span { font-family: system-ui, sans-serif; font-size: 13px; color: var(--tinta-suave); }
  #portada .teclas { margin: 6px auto 0; width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; text-align: left; font-family: system-ui, sans-serif; font-size: 14px; color: var(--tinta-suave); }
  #portada .teclas b { color: var(--tinta); font-weight: 600; text-align: right; }
  #portada .aviso { font-family: system-ui, sans-serif; font-size: 14px; color: var(--tinta-suave); max-width: 36ch; margin: 0 auto; }
  /* La barra de las chispas del tramo: fina, blanca, abajo; se llena al recogerlas. */
  #barraChispas { position: fixed; left: 50%; bottom: calc(34px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); width: min(300px, 56vw); height: 4px; border-radius: 2px; background: rgba(255,255,255,.28); box-shadow: 0 0 6px rgba(255,255,255,.35); overflow: hidden; opacity: 0; transition: opacity .8s ease; pointer-events: none; z-index: 4; }
  #barraChispas.ver { opacity: 1; }
  #barraChispas i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #fff 0%, #fff 40%, #fff6d6 50%, #fff 60%, #fff 100%) 0 0 / 200% 100%; box-shadow: 0 0 8px #fff; transition: width .7s cubic-bezier(.3, 1.4, .5, 1); animation: brilloBarra 2.6s linear infinite; }
  /* (un brillo que recorre lo lleno; al recoger una chispa, la barra late) */
  @keyframes brilloBarra { from { background-position: 100% 0; } to { background-position: -100% 0; } }
  #barraChispas.ver { animation: respiraBarra 3.2s ease-in-out infinite; }
  @keyframes respiraBarra { 0%, 100% { box-shadow: 0 0 6px rgba(255,255,255,.35); } 50% { box-shadow: 0 0 12px rgba(255,255,255,.6); } }
  #barraChispas.pulso { animation: latidoBarra .7s ease-out; }
  @keyframes latidoBarra { 0% { transform: translateX(-50%) scaleY(1); box-shadow: 0 0 6px #fff; } 30% { transform: translateX(-50%) scaleY(2.4); box-shadow: 0 0 22px #fff; } 100% { transform: translateX(-50%) scaleY(1); box-shadow: 0 0 6px rgba(255,255,255,.35); } }
  @media (prefers-reduced-motion: reduce) { #barraChispas, #barraChispas i { animation: none !important; } }
  #rotulo { white-space: pre-line; position: fixed; z-index: 4; left: 50%; bottom: calc(48px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); width: min(640px, calc(100% - 32px)); text-align: center; font-size: clamp(17px, 2.4vw, 22px); opacity: 0; transition: opacity .9s ease; }
  #cerrar { z-index: 5; position: fixed; left: max(16px, env(safe-area-inset-left, 0px)); top: calc(10px + env(safe-area-inset-top, 0px)); width: 40px; height: 40px; border: 1px solid rgba(31,42,61,.25); border-radius: 50%; background: rgba(240,245,252,.7); color: var(--tinta); font: 26px/1 Georgia, serif; cursor: pointer; pointer-events: auto; }
  #cerrar:hover, #cerrar:focus-visible { background: #fff; outline: 2px solid var(--tinta-suave); outline-offset: 2px; }
  #mandos { position: fixed; inset: 0; pointer-events: none; user-select: none; -webkit-user-select: none; }
  /* La palanca: el pomo se ve siempre; al tocar la mitad izquierda, el aro aparece donde se pone el dedo. */
  #zona-palanca { position: fixed; left: 0; top: 70px; bottom: 0; width: 40%; pointer-events: auto; touch-action: none; }
  #palanca.activa { background: rgba(240,245,252,.28); border-color: rgba(31,42,61,.2); }   /* el aro, solo al tocar; el pomo, siempre */
  /* Tres círculos iguales (pomo, pomo y ◇), a la misma altura; el aro de cada bola sale en su sitio al pulsar. */
  #palanca, #accion, #pomo, #pomo-accion, #b-viento { box-sizing: border-box; }
  #palanca { position: fixed; left: calc(24px + env(safe-area-inset-left, 0px)); bottom: calc(28px + env(safe-area-inset-bottom, 0px)); width: 116px; height: 116px; border-radius: 50%; background: transparent; border: 1px solid transparent; pointer-events: none; transition: background-color .2s ease, border-color .2s ease; }
  #pomo { position: absolute; left: 30px; top: 30px; width: 54px; height: 54px; border-radius: 50%; background: rgba(240,245,252,.8); border: 1px solid rgba(31,42,61,.3); }
  /* A la derecha, otra bola alineada con la de movimiento: arriba salta, abajo agacha. La magia, encima de esta: todo a los lados. */
  #zona-accion { position: fixed; right: 0; top: 70px; bottom: 0; width: 40%; pointer-events: auto; touch-action: none; }
  #accion { position: fixed; right: calc(24px + env(safe-area-inset-right, 0px)); bottom: calc(28px + env(safe-area-inset-bottom, 0px)); width: 116px; height: 116px; border-radius: 50%; border: 1px solid transparent; pointer-events: none; transition: background-color .2s ease, border-color .2s ease; }
  #accion.activa { background: rgba(240,245,252,.28); border-color: rgba(31,42,61,.2); }
  #pomo-accion { position: absolute; left: 30px; top: 30px; width: 54px; height: 54px; border-radius: 50%; background: rgba(240,245,252,.8); border: 1px solid rgba(31,42,61,.3); }
  #b-viento { position: fixed; right: calc(55px + env(safe-area-inset-right, 0px)); bottom: calc(158px + env(safe-area-inset-bottom, 0px)); color: #3a3d44; }   /* ◇ del tono de la ropa negra */
  .boton { position: relative; width: 54px; height: 54px; padding: 0; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(31,42,61,.3); background: rgba(240,245,252,.8); color: var(--tinta); pointer-events: auto; touch-action: none; }
  .boton[hidden] { display: none; }
  .boton.activo { background: rgba(255,255,255,.9); }

  #ayuda { z-index: 5; position: fixed; right: max(16px, env(safe-area-inset-right, 0px)); top: calc(14px + env(safe-area-inset-top, 0px)); font-family: system-ui, sans-serif; font-size: 12px; color: var(--tinta-suave); opacity: .8; }
  /* En móvil los mensajes van arriba, bajo el botón de cerrar, lejos de los mandos. */
  @media (pointer: coarse) { #rotulo { top: calc(20px + env(safe-area-inset-top, 0px)); bottom: auto; width: min(560px, calc(100% - 140px)); } #desarrollo { bottom: calc(18px + env(safe-area-inset-bottom, 0px)); }
    /* (la portada, para una pantalla baja y ancha: el título arriba y los botones en fila) */
    #portada { gap: 8px; } #portada h1 .titulo { width: min(96vw, 128vh); margin: calc(min(96vw, 128vh) * -0.13) auto calc(min(96vw, 128vh) * -0.17); }
    #portada .botones { flex-flow: row wrap; justify-content: center; gap: 12px 18px; margin-top: 14px; } #portada .idioma { flex-basis: 100%; justify-content: center; margin-top: 0; }
    #portada:has(.santuarios:not([hidden])) h1 { display: none; } #portada .lista { grid-template-columns: repeat(3, 1fr); width: min(860px, 88vw); max-height: 66vh; } #portada .lista b { font-size: 16px; }
    #trazo { place-items: center start !important; padding-top: 0 !important; } #trazo svg { width: 62vh !important; height: 62vh !important; margin-left: calc(12vw + env(safe-area-inset-left, 0px)); } #trazo .frase { bottom: calc(16px + env(safe-area-inset-bottom, 0px)) !important; } }
  @media (prefers-reduced-motion: reduce) { #portada, #rotulo { transition: none; } }
  /* Trazo de runas: la figura en el centro; se resigue con el dedo o el ratón. */
  /* La figura, apartada de Blizzard y del bastón: arriba en vertical, a la izquierda en horizontal. */
  #trazo { position: fixed; inset: 0; display: grid; place-items: start center; padding-top: calc(120px + env(safe-area-inset-top, 0px)); background: rgba(40, 52, 76, .2); -webkit-backdrop-filter: blur(2px) saturate(.8); backdrop-filter: blur(2px) saturate(.8); animation: velo .6s ease-out; pointer-events: auto; touch-action: none; cursor: crosshair; z-index: 3; }
  /* Veladura: mientras se traza, el resto de la escena queda apagada y algo desenfocada. */
  @keyframes velo { from { background: rgba(28, 38, 58, 0); -webkit-backdrop-filter: none; backdrop-filter: none; } }
  #trazo[hidden] { display: none; }
  #trazo, #trazo *, #rotulo, #cita { -webkit-user-select: none; user-select: none; -webkit-user-drag: none; -webkit-touch-callout: none; }   /* (con el ratón, al trazar no se selecciona texto: si no, al volver a pulsar el navegador arrastraba la selección y no dejaba resiguir) */
  #rotulo, #cita, #desarrollo, #ayuda, #trazo .frase { color: #fff !important; background: none !important; text-shadow: 0 0 6px rgba(52, 66, 92, .35); }   /* todos los textos del juego: en blanco, sin fondo (una sombra muy suave para leerse sobre la nieve) */
  #trazo .frase { position: absolute; left: 50%; transform: translateX(-50%); bottom: calc(110px + env(safe-area-inset-bottom, 0px)); width: min(560px, calc(100% - 64px)); margin: 0; text-align: center; font-family: "Marcellus", Georgia, serif; font-size: clamp(17px, 2.4vw, 23px); line-height: 1.4; color: var(--tinta); pointer-events: none; }
  @media (min-aspect-ratio: 1/1) { #trazo .frase { left: auto; right: max(48px, 6vw); top: 50%; bottom: auto; transform: translateY(-50%); width: min(38vw, 520px); } }
  @media (min-aspect-ratio: 1/1) { #trazo { place-items: center start; padding: 0 0 0 max(48px, 6vw); } #trazo svg { width: min(45vw, 68vh); height: min(45vw, 68vh); } }
  #trazo svg { width: min(72vw, 40vh); height: min(72vw, 40vh); overflow: visible; filter: drop-shadow(0 0 6px rgba(255,255,255,.8)); }
  #trazo .guia { fill: none; stroke: rgba(255,255,255,.4); stroke-width: 0.9; stroke-linecap: round; stroke-linejoin: round; }
  #trazo .hecho { fill: none; stroke: #fff; stroke-width: 3.6; stroke-linecap: round; stroke-linejoin: round; }
  #trazo .inicio { fill: rgba(255,255,255,.9); animation: latido 1.1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  #trazo .dedo { fill: none; stroke: #fff; stroke-width: .8; }
  @keyframes latido { 50% { transform: scale(1.5); opacity: .6; } }
  @media (prefers-reduced-motion: reduce) { #trazo .inicio { animation: none; } }
`;
estilo.textContent = estilo.textContent.replace(/(\d*\.?\d+)(vw|vh)\b/g, "calc(var(--$2) * $1)").replace(/env\(safe-area-inset-(\w+), 0px\)/g, (m, l) => `var(--s${{ left: "i", top: "a", right: "d", bottom: "b" }[l]})`);   // (en las medidas del juego girado: ver GIRO)
document.head.appendChild(estilo);
const fuentes = document.createElement("link");
fuentes.rel = "stylesheet";
fuentes.href = "https://fonts.googleapis.com/css2?family=Marcellus&family=Marcellus+SC&display=swap";
document.head.appendChild(fuentes);

const ui = document.createElement("div");
ui.className = "capa-ui";
const tactil = TACTIL;
ui.innerHTML = `
  <div id="portada">
    <h1><span class="texto">BLIZZARD</span><video class="titulo" muted autoplay playsinline preload="auto" aria-hidden="true"><source src="video/portada.webm" type="video/webm"><source src="video/portada.mp4" type="video/mp4"></video></h1>
    <div class="botones">
      <button type="button" class="opcion" id="b-empezar" data-t="Viaje">Viaje</button>
      <button type="button" class="opcion" id="b-santuarios" data-t="Santuarios">Santuarios</button>
      <div class="idioma"><button type="button" data-idioma="es" lang="es">Español</button><button type="button" data-idioma="en" lang="en">English</button></div>
    </div>
    <div class="santuarios" hidden>
      <div class="lista"></div>
      <button type="button" class="opcion" id="b-volver" data-t="Volver">Volver</button>
    </div>
    ${tactil ? "" : `
    <div class="teclas">
      <b>W A S D</b><span data-t="caminar">caminar</span>
      <b data-t="Mayúsculas">Mayúsculas</b><span data-t="correr">correr</span>
      <b data-t="Espacio">Espacio</b><span data-t="saltar">saltar</span>
      <b>C</b><span data-t="agacharse">agacharse</span>
    </div>`}
  </div>
  <div id="rotulo" aria-live="polite"></div>
  <div id="ayuda" hidden data-t="WASD mover · Mayús correr · Espacio saltar · C agacharse · E viento · V B cámara">WASD mover · Mayús correr · Espacio saltar · C agacharse · E viento · V B cámara</div>
  <button id="cerrar" type="button" aria-label="Salir a la portada" title="Salir a la portada" data-t-aria="Salir a la portada" hidden>×</button>
  <div id="cita"></div>
  <div id="desarrollo" hidden data-t="En desarrollo…">En desarrollo…</div>
  <div id="mandos" hidden>
    <div id="zona-palanca"></div>
    <div id="palanca"><div id="pomo"></div></div>
    <div id="zona-accion"></div>
    <div id="accion"><div id="pomo-accion"></div></div>
    <button type="button" class="boton" id="b-viento" data-tecla="KeyE" aria-label="Viento" data-t-aria="Viento" hidden><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 3 L18 12 L12 21 L6 12 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.75" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  </div>`;
document.body.appendChild(ui);
// Mandos táctiles: palanca virtual (dirección y, al fondo, carrera) y botones que equivalen a teclas.
const mandos = ui.querySelector("#mandos"), palanca = ui.querySelector("#palanca"), pomo = ui.querySelector("#pomo");
const joy = { x: 0, y: 0, id: null, x0: 0, y0: 0 };
function moverPalanca(t) {
  // Cuenta desde donde se puso el dedo; el aro y el pomo no se mueven de su sitio.
  let dx = (GIRO.punto(t).x - joy.x0) / 50, dy = (GIRO.punto(t).y - joy.y0) / 50; const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  joy.x = dx; joy.y = -dy;
  pomo.style.transform = `translate(${dx * 32}px, ${dy * 32}px)`;
}
const zonaPalanca = ui.querySelector("#zona-palanca");
zonaPalanca.addEventListener("touchstart", e => {
  e.preventDefault(); if (joy.id !== null) return;
  const t = e.changedTouches[0]; Object.assign(joy, { id: t.identifier, x0: GIRO.punto(t).x, y0: GIRO.punto(t).y });
  palanca.classList.add("activa"); moverPalanca(t);
}, { passive: false });
zonaPalanca.addEventListener("touchmove", e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === joy.id) moverPalanca(t); }, { passive: false });
const soltarPalanca = e => { for (const t of e.changedTouches) if (t.identifier === joy.id) {
  joy.id = null; joy.x = joy.y = 0; pomo.style.transform = ""; palanca.classList.remove("activa");
} };
zonaPalanca.addEventListener("touchend", soltarPalanca); zonaPalanca.addEventListener("touchcancel", soltarPalanca);
// Bola de acción: arrastrar hacia arriba salta (una vez por gesto); hacia abajo, agacharse mientras dure.
const bolaAccion = ui.querySelector("#accion"), pomoAccion = ui.querySelector("#pomo-accion"), zonaAccion = ui.querySelector("#zona-accion");
const acc = { id: null, y0: 0, saltado: false };
zonaAccion.addEventListener("touchstart", e => {
  e.preventDefault(); if (acc.id !== null) return;
  const t = e.changedTouches[0]; Object.assign(acc, { id: t.identifier, x0: GIRO.punto(t).x, y0: GIRO.punto(t).y, saltado: false });
  bolaAccion.classList.add("activa");
}, { passive: false });
zonaAccion.addEventListener("touchmove", e => {
  e.preventDefault();
  for (const t of e.changedTouches) if (t.identifier === acc.id) {
    const dy = clamp(GIRO.punto(t).y - acc.y0, -32, 32), dx = clamp(GIRO.punto(t).x - acc.x0, -32, 32);
    pomoAccion.style.transform = `translate(${dx}px, ${dy}px)`;
    // A los lados: gira la cámara alrededor de Blizzard, hacia un lado o hacia el otro.
    if (dx < -20 && Math.abs(dy) < 18) teclas.add("KeyV"); else teclas.delete("KeyV");
    if (dx > 20 && Math.abs(dy) < 18) teclas.add("KeyB"); else teclas.delete("KeyB");
    if (dy < -20 && !acc.saltado) { acc.saltado = true; pulsadas.add("Space"); }
    if (dy > -10) acc.saltado = false;                              // volver al centro permite otro salto
    if (dy > 20) teclas.add("KeyC"); else teclas.delete("KeyC");
  }
}, { passive: false });
const soltarAccion = e => { for (const t of e.changedTouches) if (t.identifier === acc.id) {
  acc.id = null; teclas.delete("KeyC"); teclas.delete("KeyV"); teclas.delete("KeyB"); pomoAccion.style.transform = ""; bolaAccion.classList.remove("activa");
} };
zonaAccion.addEventListener("touchend", soltarAccion); zonaAccion.addEventListener("touchcancel", soltarAccion);
for (const b of ui.querySelectorAll(".boton")) {
  const k = b.dataset.tecla;
  b.addEventListener("touchstart", e => { e.preventDefault(); if (!teclas.has(k)) pulsadas.add(k); teclas.add(k); b.classList.add("activo"); }, { passive: false });
  const fin = e => { e.preventDefault(); teclas.delete(k); b.classList.remove("activo"); };
  b.addEventListener("touchend", fin); b.addEventListener("touchcancel", fin);
}
if (!tactil) ui.querySelector("#desarrollo").style.bottom = "22px";   // (en ordenador no hay botones: abajo del todo)
const portada = ui.querySelector("#portada"), rotulo = ui.querySelector("#rotulo"), ayuda = ui.querySelector("#ayuda"), cerrar = ui.querySelector("#cerrar");
// Al pulsar los botones del panel (portada, santuarios, idioma): la nota de piano con soplo, suave.
const sonBoton = new Audio("musica/nota-soplo.mp3"); sonBoton.preload = "auto"; sonBoton.volume = 0.35;   // (cargada de antemano: suena al instante)
portada.addEventListener("click", e => { if (!e.target.closest("button")) return; try { sonBoton.currentTime = 0; sonBoton.play().catch(() => {}); } catch (err) {} }, true);   // (en la captura: los botones paran la propagación)
// El título en vídeo: si no carga, queda el texto; si el navegador no deja reproducirlo solo, se muestra su último fotograma.
{ const vt = portada.querySelector("video.titulo"); if (vt) { const ult = vt.querySelector("source:last-of-type"); if (ult) ult.addEventListener("error", () => vt.remove()); const fin = () => { if (isFinite(vt.duration)) vt.currentTime = vt.duration; };
  const pr = vt.play(); if (pr && pr.catch) pr.catch(() => { if (vt.readyState >= 1) fin(); else vt.addEventListener("loadedmetadata", fin, { once: true }); });
  // Su sonido: el viento que va descubriendo las letras y, al quedar el título, el arpegio de piano (tres notas que suben).
  // Si el navegador no deja sonar nada antes de tocar la página, al primer toque (fuera de los botones) se repite con sonido.
  let sonado = false;
  const sonar = () => { if (sonado) return Promise.resolve(); const v = new Audio("musica/viento-niebla.mp3"); v.volume = 0;
    return v.play().then(() => { sonado = true; let t = 0; const paso = setInterval(() => { t += 0.05; v.volume = Math.max(0, Math.min(0.55, t < 0.8 ? t / 0.8 * 0.55 : t < 4 ? 0.55 : 0.55 * (1 - (t - 4) / 2))); if (t > 6.1 || estado !== "portada") { clearInterval(paso); v.pause(); } }, 50);
      setTimeout(() => { if (estado === "portada") { const a = new Audio("musica/arpegio-especial.mp3"); a.volume = 0.5; a.play().catch(() => {}); } }, 2300); }); };
  if (!window.BLIZZARD_EDITOR) sonar().catch(() => { const alTocar = e => { if (estado !== "portada" || sonado) return; if (e.target && e.target.closest && e.target.closest("button")) return; removeEventListener("pointerdown", alTocar);
      try { vt.currentTime = 0; vt.play().catch(() => {}); } catch (err) {} sonar().catch(() => {}); };
    addEventListener("pointerdown", alTocar); }); } }
cerrar.addEventListener("click", () => location.reload());
let rotuloHasta = 0;
// Cada frase en su línea.
function rotular(texto, segundos = 5) { rotulo.textContent = tr(texto).replace(/([.!?])\s+/g, "$1\n"); rotulo.style.opacity = 1; rotuloHasta = reloj + segundos; }

// ─── Trazo de runas ────────────────────────────────────────────────────────
// Para aprender cada poder se resigue una figura con el dedo (o el ratón), sin soltar, antes de
// que lo trazado se borre: la línea blanca se va borrando desde el principio. Si el borrado te
// alcanza, te sales o sueltas, se repite.
const FIGURAS = {
  // Espiral ondulada de fuera adentro, dos vueltas y media: para llamar al bastón.
  espiral: { velocidad: 50, puntos: Array.from({ length: 241 }, (_, i) => { const t = i / 240, a = -Math.PI / 2 + t * Math.PI * 5, r = 44 - t * 38 + Math.sin(a * 6) * 2.2 * (1 - t); return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; }) },
  // La runa del viento: el rombo del botón ◇ en un sentido y otro rombo dentro en el contrario.
  runa: { velocidad: 58, puntos: [[50, 8], [84, 50], [50, 92], [16, 50], [50, 10], [50, 28], [33, 50], [50, 72], [67, 50], [50, 30]] },
  // La runa de la puerta (lámina 80): dos rombos apilados, en un solo trazo, como un ocho.
  puerta: { velocidad: 40, puntos: FIGURAS_PUERTA.slice(0, -1).concat([[50, 8]]) },
  // La runa de las columnas: el rombo con su travesaño, que gira.
  giro: { velocidad: 48, puntos: [[22, 50], [50, 8], [78, 50], [50, 92], [22, 50], [78, 50]] },
  // La runa del barrido (lámina 80): dos cheurones, uno sobre otro, en un solo trazo.
  // (unidos por una vertical larga en un extremo: de un solo trazo, sin volver atrás)
  barrido: { velocidad: 50, puntos: [[74, 14], [50, 38], [26, 14], [26, 62], [50, 86], [74, 62]] },
  // La runa de la onda: una espiral hexagonal que se abre desde el centro.
  // La runa de la onda: el círulo abierto, doble: el de fuera, un tramo hacia dentro y el de dentro, de vuelta.
  // La runa del puente: un aspa (dos diagonales unidas por un lado), en un solo trazo.
  aspa: { velocidad: 46, puntos: [[24, 20], [76, 80], [76, 20], [24, 80]] },
  onda: { velocidad: 48, puntos: [...Array.from({ length: 121 }, (_, i) => { const a = -Math.PI / 2 + 0.45 + i / 120 * (Math.PI * 2 - 0.9); return [50 + Math.cos(a) * 40, 50 + Math.sin(a) * 40]; }),
    ...Array.from({ length: 97 }, (_, i) => { const a = -Math.PI / 2 - 0.45 - i / 96 * (Math.PI * 2 - 0.9); return [50 + Math.cos(a) * 22, 50 + Math.sin(a) * 22]; })] },
};
// Una frase para cada santuario, mientras se resigue su runa.
const FRASES_TRAZO = {
  giro: "Todo gran viaje comienza con un pequeño paso.",
  runa: "Lo importante no es el destino, sino el camino.",
  puerta: "Para encontrarse, a veces hay que perderse.",
  espiral: "El mayor viaje es hacia uno mismo.",
  barrido: "Lo que buscas cambia mientras caminas.",
  aspa: "Los puentes se tienden al cambiar las cosas.",
};
const trazo = (() => {
  const capa = document.createElement("div");
  capa.id = "trazo"; capa.hidden = true;
  capa.innerHTML = `<p class="frase"></p><svg viewBox="0 0 100 100" aria-hidden="true"><path class="guia"/><path class="hecho"/><circle class="inicio" r="3.6"/><circle class="dedo" r="4"/></svg>`;
  document.body.appendChild(capa);
  const svg = capa.querySelector("svg"), guia = capa.querySelector(".guia"), hecho = capa.querySelector(".hecho");
  const inicio = capa.querySelector(".inicio"), dedo = capa.querySelector(".dedo");
  const trozos = Array.from({ length: 28 }, (_, k) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke", k < 14 ? "#ffffff" : "#dfeeff"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); if (k >= 14) p.style.filter = "blur(1.5px)"; svg.insertBefore(p, hecho); return p; });
  let pts = [], s = [], L = 0, figura = null, fase = "nada", progreso = 0, cazador = 0, espera = 0, alAcabar = null;
  // La figura en puntos cada unidad, con la distancia recorrida hasta cada uno.
  function preparar(nombre) {
    figura = FIGURAS[nombre]; pts = []; s = []; L = 0;
    const p = figura.puntos;
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l));
      for (let k = 0; k < n; k++) { pts.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); s.push(L + l * k / n); }
      L += l;
    }
    pts.push(p[p.length - 1]); s.push(L);
    guia.setAttribute("d", "M" + pts.map(q => q.join(" ")).join(" L"));
    inicio.setAttribute("cx", pts[0][0]); inicio.setAttribute("cy", pts[0][1]);
  }
  const indice = d => { let i = 0; while (i < s.length - 1 && s[i + 1] <= d) i++; return i; };
  function dibujar() {
    // Lo trazado se va borrando desde el principio: solo queda la línea entre lo borrado y el dedo.
    const i0 = indice(Math.max(0, cazador)), i1 = indice(progreso);
    hecho.setAttribute("d", "");
    // El trazo como la magia: una sola forma rellena, de grosor que crece y mengua sin saltos (afinada en los
    // extremos). Con tramos de grosor distinto, en las puntas se veían cuentas: parecía punteada.
    for (let k = 0; k < trozos.length; k++) if (k !== trozos.length / 2) trozos[k].setAttribute("d", "");
    const Q = progreso > 0 && i1 > i0 ? pts.slice(i0, i1 + 1) : [];
    if (Q.length > 1) {
      const izq = [], der = [], m = Q.length - 1;
      for (let i = 0; i <= m; i++) { const a = Q[Math.max(0, i - 1)], c = Q[Math.min(m, i + 1)]; let tx = c[0] - a[0], ty = c[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        const h = (0.3 + 3.5 * Math.sin(Math.PI * Math.pow(i / m, 0.9))) / 2; izq.push([Q[i][0] - ty * h, Q[i][1] + tx * h]); der.push([Q[i][0] + ty * h, Q[i][1] - tx * h]); }
      const f = q => q[0].toFixed(2) + " " + q[1].toFixed(2), d = "M" + izq.map(f).join(" L") + " L" + der.reverse().map(f).join(" L") + " Z";
      trozos[0].setAttribute("d", d); trozos[0].setAttribute("fill", "#ffffff"); trozos[0].setAttribute("stroke", "#ffffff"); trozos[0].setAttribute("stroke-width", "0.25"); trozos[0].setAttribute("stroke-opacity", "1");
    }
    // El halo, de una pieza (los tramos sueltos, al solaparse, también dejaban puntos).
    const n = trozos.length / 2;   // (el halo va en el primer trozo de la segunda mitad)
    trozos[n].setAttribute("d", progreso > 0 && i1 > i0 ? "M" + pts.slice(i0, i1 + 1).map(q => q.join(" ")).join(" L") : ""); trozos[n].setAttribute("stroke-width", "7"); trozos[n].setAttribute("stroke-opacity", "0.16");
    inicio.style.opacity = fase === "esperando" ? 1 : 0;
  }
  function reiniciar() { fase = "esperando"; progreso = 0; cazador = 0; dedo.style.opacity = 0; dibujar(); }
  function fallar(texto) { fase = "fallo"; espera = 1.1; rotular(tr(texto) + " " + tr("Otra vez."), 2.5); dibujar(); }
  function acabar() { fase = "hecho"; progreso = L; espera = 0.5; dibujar(); musica.acorde(); }   // (suena el acorde: runa aprendida)
  const aSvg = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; if (GIRO.si) { const c = svg.getBoundingClientRect(); p.x = (e.clientY - c.top) / c.height * 100; p.y = (c.right - e.clientX) / c.width * 100; return p; }   /* (página girada: a mano, que no todos los navegadores lo cuentan) */ return p.matrixTransform(svg.getScreenCTM().inverse()); };
  for (const t of ["selectstart", "dragstart", "contextmenu"]) capa.addEventListener(t, e => e.preventDefault());
  capa.addEventListener("pointerdown", e => {
    e.preventDefault(); try { getSelection().removeAllRanges(); } catch (err) {}   /* (sin selección ni arrastre del navegador) */
    if (fase !== "esperando" && fase !== "fallo") return;          // tras un fallo se puede volver a empezar enseguida
    const p = aSvg(e);
    if (Math.hypot(p.x - pts[0][0], p.y - pts[0][1]) > 10) return;
    try { capa.setPointerCapture(e.pointerId); } catch (err) {}
    fase = "trazando"; progreso = 0; cazador = -L * 0.12; dedo.style.opacity = 1;
  });
  capa.addEventListener("pointermove", e => {
    const p = aSvg(e); dedo.setAttribute("cx", p.x); dedo.setAttribute("cy", p.y);
    if (fase !== "trazando") return;
    // Solo cuenta avanzar por la figura desde donde vas: no se puede atajar por dentro.
    // (primero hacia delante: así se puede volver por un tramo ya hecho, como en el barrido)
    const i0 = indice(progreso); let mejor = Infinity, mi = i0;
    for (let i = i0; i < Math.min(pts.length, i0 + 14); i++) { const d = Math.hypot(p.x - pts[i][0], p.y - pts[i][1]); if (d < mejor) { mejor = d; mi = i; } }
    if (mejor >= 6.5) for (let i = Math.max(0, i0 - 3); i < i0; i++) { const d = Math.hypot(p.x - pts[i][0], p.y - pts[i][1]); if (d < mejor) { mejor = d; mi = i; } }
    if (mejor < 6.5) progreso = Math.max(progreso, s[mi]);
    else if (mejor > 12) fallar("Te saliste.");
    if (fase === "trazando" && progreso >= L - 1.5) acabar();
    dibujar();
  });
  const soltar = () => { if (fase === "trazando") fallar("Soltaste."); };
  capa.addEventListener("pointerup", soltar); capa.addEventListener("pointercancel", soltar);
  return {
    empezar(nombre, fin) {
      preparar(nombre); alAcabar = fin; capa.hidden = false; reiniciar();
      capa.querySelector(".frase").textContent = tr(FRASES_TRAZO[nombre] || "");   // la frase de cada santuario, mientras se traza
      mandos.style.visibility = "hidden";                         // la palanca y los botones, fuera mientras se traza
      rotular(tactil ? "Pon el dedo en el punto. Resigue la figura." : "Pulsa en el punto. Resigue sin soltar.", 5);
    },
    actualizar(dt) {
      if (capa.hidden) return;
      if (fase === "trazando") {
        cazador += figura.velocidad * dt;
        if (cazador >= progreso) fallar("Se borró.");
        dibujar();
      } else if (fase === "fallo" && (espera -= dt) <= 0) reiniciar();
      else if (fase === "hecho" && (espera -= dt) <= 0) { capa.hidden = true; fase = "nada"; mandos.style.visibility = ""; const f = alAcabar; alAcabar = null; if (f) f(); }
    },
    completar() { if (!capa.hidden) { acabar(); espera = 0; this.actualizar(0); } },
    get activo() { return !capa.hidden; }, get fase() { return fase; },
  };
})();

// ─── Música ────────────────────────────────────────────────────────────────
// «Wandering Light» de Kobi Lilian suena en bucle. Corriendo se acelera (sin cambiar el tono);
// el volumen sube y baja como el viento. En los momentos especiales suenan notas sueltas
// recortadas del propio tema.
const musica = (() => {
  // La pista suena ya ralentizada (preparada con rubberband, al 45 %): estirarla en el navegador
  // la ensuciaba. Va a volumen fijo: ninguna acción la toca. Aparte, ráfagas de viento para la magia.
  const URL_MUSICA = "musica/wandering-light-lenta.mp3", VOLUMEN = 0.28;
  let acordeB = null, arpegioB = null, caidaB = null, soploB = null, avisoB = null, avisoT = -9, saltoB = null, rocasB = null, rocasT = -9, rodarB = null, impulsoB = null;
  const bucles = new Map();
  let ctx = null, pista = null, ganancia = null, rafaga = null, ambiente = null, gAmb = null, nivelAmb = -1, revisaAmb = 0;
  let sfx = null; const salida = () => { if (!sfx) { sfx = ctx.createGain(); sfx.gain.value = 0.8; sfx.connect(ctx.destination); } return sfx; };   // (todos los sonidos salvo la música, un 20 % más bajos)
  function empezar() {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      pista = new Audio(URL_MUSICA); pista.loop = true;
      ganancia = ctx.createGain(); ganancia.gain.value = 0;
      ganancia.gain.linearRampToValueAtTime(VOLUMEN, ctx.currentTime + 3);   // entra suave al empezar
      ctx.createMediaElementSource(pista).connect(ganancia).connect(ctx.destination);
      pista.play().catch(() => {});
      sonando.set(0, { a: pista, g: ganancia, t: 0 }); pistaActual = 0;
      fetch("musica/rafaga.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { rafaga = b; }).catch(() => {});
      fetch("musica/acorde-runa.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { acordeB = b; }).catch(() => {});
      fetch("musica/chispa.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { arpegioB = b; }).catch(() => {});
      fetch("musica/caida.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { caidaB = b; }).catch(() => {});
      fetch("musica/nota-soplo.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { soploB = b; }).catch(() => {});
      fetch("musica/aviso-viento.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { avisoB = b; }).catch(() => {});
      fetch("musica/salto.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { saltoB = b; }).catch(() => {});
      fetch("musica/rocas.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { rocasB = b; }).catch(() => {});
      fetch("musica/rodar.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { rodarB = b; }).catch(() => {});
      fetch("musica/arpegio-especial.mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { impulsoB = b; }).catch(() => {});
      // El viento suave de fondo de la niebla y el hielo: en bucle, a volumen cero hasta llegar allí.
      ambiente = new Audio("musica/viento-niebla.mp3"); ambiente.loop = true; gAmb = ctx.createGain(); gAmb.gain.value = 0;
      { const mas = ctx.createGain(); mas.gain.value = 1.15; ctx.createMediaElementSource(ambiente).connect(gAmb).connect(mas).connect(ctx.destination); }   // (el viento de ambiente, fuera del recorte de los sonidos: algo más alto) ambiente.play().catch(() => {});
    } catch (e) { ctx = null; }
  }
  // Ráfaga de viento suave para la magia: volumen bajo, a veces algo más corta y aguda.
  function viento(volumen = 0.3, ritmoRafaga = 1, desde = 0) {
    if (!ctx || !rafaga) return;
    const f = ctx.createBufferSource(), g = ctx.createGain();
    f.buffer = rafaga; f.playbackRate.value = ritmoRafaga * (0.95 + Math.random() * 0.1);
    g.gain.value = volumen;
    f.connect(g).connect(salida()); f.start(0, desde);   // (desde: saltarse la subida de la ráfaga, para que se oiga al instante)
  }
  // Una canción por tramo: del inicio al bastón, la de siempre; luego una distinta entre cada dos santuarios,
  // y otra en la cueva. Al cambiar de tramo, una se apaga despacio mientras entra la siguiente.
  const PISTAS = ["wandering-light-lenta", "pasos", "ballerino", "bandadas-de-luz", "sonambulo", "secuoya", "catedral-sumergida", "mi-respuesta"];
  const sonando = new Map(); let pistaActual = 0;
  function cancion(i) {
    if (!ctx || i === pistaActual || i < 0 || i >= PISTAS.length) return;
    const vieja = sonando.get(pistaActual); if (vieja) { const v = vieja; v.g.gain.cancelScheduledValues(ctx.currentTime); v.g.gain.setTargetAtTime(0, ctx.currentTime, 1.4); clearTimeout(v.t); v.t = setTimeout(() => v.a.pause(), 7000); }
    pistaActual = i; let n = sonando.get(i);
    if (!n) { const a = i === 0 ? pista : new Audio("musica/" + PISTAS[i] + ".mp3"); a.loop = true; const g = i === 0 ? ganancia : ctx.createGain(); if (i !== 0) { g.gain.value = 0; ctx.createMediaElementSource(a).connect(g).connect(ctx.destination); } n = { a, g, t: 0 }; sonando.set(i, n); }
    clearTimeout(n.t); if (i !== 0) n.a.currentTime = 0; n.a.play().catch(() => {}); n.g.gain.cancelScheduledValues(ctx.currentTime); n.g.gain.setTargetAtTime(VOLUMEN, ctx.currentTime + 1.2, 1.4);
  }
  // Cuánto se oye el viento de la niebla (0 a 1): sube y baja despacio.
  function niebla(nivel) { if (!ctx || !gAmb) return; nivel = Math.round(nivel * 50) / 50; if (nivelAmb > 0 && ambiente.paused && ctx.currentTime > revisaAmb) { revisaAmb = ctx.currentTime + 1; if (ctx.state === "suspended") ctx.resume().catch(() => {}); ambiente.play().catch(() => {}); }   /* (si el navegador lo para al empezar otra canción, p. ej. la de la cueva, vuelve a sonar) */ if (nivel === nivelAmb) return; nivelAmb = nivel; gAmb.gain.setTargetAtTime(nivel * 0.55, ctx.currentTime, 1.2); if (nivel > 0 && ambiente.paused) ambiente.play().catch(() => {}); }
  // El acorde de piano al aprender una runa (al completar su trazo).
  function acorde() { if (!ctx || !acordeB) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = acordeB; f.playbackRate.value = 0.71; g.gain.value = 0.42; f.connect(g).connect(salida()); f.start(); }
  // Al recoger una chispa: las campanillas y, encima, el arpegio de piano una octava más alto, en una escala
  // que sube con cada chispa del tramo (la séptima, la más alta); cada vez con un leve matiz distinto.
  const ESCALA = [1, 1.1225, 1.2599, 1.4983, 1.6818, 2, 2.2449];
  function arpegio(paso = 0) { if (!ctx) return; const r = ESCALA[Math.max(0, Math.min(6, paso))] * (0.985 + Math.random() * 0.03);
    if (arpegioB) { const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = arpegioB; f.playbackRate.value = r * 0.45; g.gain.value = 0.3; f.connect(g).connect(salida()); f.start(); }
    if (impulsoB) { const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = impulsoB; f.playbackRate.value = r * 0.89; g.gain.value = 0.11; f.connect(g).connect(salida()); f.start(ctx.currentTime + 0.05); } }
  // El acorde disonante al caerse (cuando el viento te recoge).
  function caida() { if (!ctx || !caidaB) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = caidaB; g.gain.value = 0.55; f.connect(g).connect(salida()); f.start(); }
  // La nota de piano con soplo: para los momentos especiales (un puzle resuelto, el bastón, la puerta…).
  function especial() { if (!ctx || !soploB) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = soploB; f.playbackRate.value = 0.71; g.gain.value = 0.4; f.connect(g).connect(salida()); f.start(); }
  // La nota desafinada cuando el viento avisa de que por ahí no se sigue (como mucho, una vez cada pocos segundos).
  function aviso() { if (!ctx || !avisoB || ctx.currentTime - avisoT < 4) return; avisoT = ctx.currentTime; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = avisoB; g.gain.value = 0.45; f.connect(g).connect(salida()); f.start(); }
  // El contrabajo, flojito, en cada salto normal.
  function salto() { if (!ctx || !saltoB) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = saltoB; f.playbackRate.value = 0.97 + Math.random() * 0.06; g.gain.value = 0.16; f.connect(g).connect(salida()); f.start(); }
  // Piedra que se mueve (rocas que giran, caen o se alzan, puertas que se abren): un pequeño desprendimiento.
  function rocas(vol = 0.42) { if (!ctx || !rocasB || ctx.currentTime - rocasT < 0.25) return; rocasT = ctx.currentTime; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = rocasB; f.playbackRate.value = 0.88 + Math.random() * 0.24; g.gain.value = vol; f.connect(g).connect(salida()); f.start(); }
  // El golpe de roca que se arrastra: suelto (el hielo que se hunde) o en bucle con volumen variable (las bolas
  // mientras ruedan, las rocas que suben y bajan).
  function golpe(vol = 0.5) { if (!ctx || !rodarB) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = rodarB; f.playbackRate.value = 0.9 + Math.random() * 0.2; g.gain.value = vol; f.connect(g).connect(salida()); f.start(); }
  function bucle(nombre, vol, ritmo = 1) { if (!ctx || !rodarB) return; let b = bucles.get(nombre);
    if (!b) { if (vol <= 0.001) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = rodarB; f.loop = true; g.gain.value = 0; f.connect(g).connect(salida()); f.start(); b = { f, g, v: 0 }; bucles.set(nombre, b); }
    if (Math.abs(vol - b.v) > 0.01) { b.v = vol; b.g.gain.setTargetAtTime(vol, ctx.currentTime, 0.2); } b.f.playbackRate.value = ritmo; }
  // Unas notas de piano que suben con el salto con viento (cada vez en un tono algo distinto, siempre consonante).
  function impulso() { if (!ctx || !impulsoB) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = impulsoB; f.playbackRate.value = 0.71 * [1, 1.1225, 1.2599, 0.8909][Math.floor(Math.random() * 4)]; g.gain.value = 0.2; f.connect(g).connect(salida()); f.start(); }
  // Aviso de chispa dejada atrás: el timbre de la chispa en dos notas a medio tono (disonante), grave y suave.
  function disonante() { if (!ctx || !arpegioB) return; for (const [r, v, d] of [[0.3, 0.21, 0], [0.318, 0.18, 0.04]]) { const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = arpegioB; f.playbackRate.value = r; g.gain.value = v; f.connect(g).connect(salida()); f.start(ctx.currentTime + d); } }
  return { empezar, viento, niebla, cancion, acorde, arpegio, caida, especial, aviso, salto, rocas, golpe, bucle, impulso, disonante };
})();

// ─── Controles ─────────────────────────────────────────────────────────────
const teclas = new Set();
const pulsadas = new Set(); // solo el fotograma en que se pulsan
// Todo lo de la escena, a la tarjeta gráfica de una vez (un dibujo a 1×1 con todo visible): si no, cada pieza se subía al
// aparecer por primera vez, y la cámara del principio daba tirones al cruzar la niebla.
function precalentar() { const rt = new THREE.WebGLRenderTarget(1, 1), antes = [];
  const bueno = m => m && typeof m.customProgramCacheKey === "function";
  scene.traverse(o => { if (o.material && ![].concat(o.material).every(bueno)) return; antes.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });   /* (las de material raro, como estaban) */
  try { renderer.setRenderTarget(rt); renderer.render(scene, camara); } finally { renderer.setRenderTarget(null); for (const [o, v, f] of antes) { o.visible = v; o.frustumCulled = f; } rt.dispose(); } }
let estado = "portada", preparado = !!window.BLIZZARD_EDITOR, esperandoInicio = false;
function empezar(santuario = 0) {
  if (estado !== "portada" || esperandoInicio) return;
  if (!preparado) {   // aún se está colocando la escena: un momento de meditar y luego, el viaje de corrido
    esperandoInicio = true; const c = document.createElement("p"); c.innerHTML = avisoHTML; c.className = "carga"; c.style.cssText = avisoCSS + ";z-index:60;opacity:0;transition:opacity .5s"; document.body.appendChild(c); requestAnimationFrame(() => { c.style.opacity = "1"; });
    const t0 = performance.now(), mira = () => { if (preparado || performance.now() - t0 > 30000) { esperandoInicio = false; preparado = true; empezar(santuario); c.style.opacity = "0"; setTimeout(() => c.remove(), 600); return; } requestAnimationFrame(mira); }; requestAnimationFrame(mira); return; }
  if (tactil) { mandos.hidden = false; try { const p = document.documentElement.requestFullscreen?.(); if (p && p.then) p.then(ponerHorizontal).catch(() => {}); else ponerHorizontal(); } catch (e) {} }
  estado = "intro"; tIntro = 0;
  efectoEspiral = 0; rescate = null;                          // sin espiral al empezar (la carga pudo dejar un rescate)
  musica.empezar();
  portada.style.opacity = 0;
  setTimeout(() => portada.remove(), 1300);
  ayuda.hidden = tactil;
  cerrar.hidden = false;
  if (santuario) empezarEnSantuario(santuario);
  else { const c = ui.querySelector("#cita"); c.innerHTML = tr("Caminante, no hay camino,\nse hace camino al andar.").split("\n").map(t => `<span>${t}</span>`).join(""); c.classList.add("ver"); }   // al empezar el viaje, antes de ver a Blizzard
}
// Empezar ante una plataforma, con su poder ya aprendido (sin trazar su runa) y los de las anteriores;
// sin la toma inicial.
function empezarEnSantuario(n) {
  if (!window.BLIZZARD_EDITOR) {   /* (una cortina del color del cielo hasta que la escena esté entera y en su sitio: si no, se veía cargar por partes) */
    const c = document.createElement("p"); c.id = aviso.id || "carga"; c.innerHTML = avisoHTML; c.className = "carga"; c.style.cssText = avisoCSS + ";z-index:40;opacity:1;transition:opacity .9s;pointer-events:none"; document.body.appendChild(c); const t0 = performance.now(); let listoT = 0;
    const mira = () => { const ahora = performance.now(); if (escenaLista && !listoT) listoT = ahora; if ((listoT && ahora - listoT > 1500 && ahora - t0 > 900) || ahora - t0 > 25000) { c.style.opacity = "0"; setTimeout(() => c.remove(), 1000); return; } requestAnimationFrame(mira); }; requestAnimationFrame(mira); }
  let inicioYaw = null;
  const P = n >= 7 ? PLATAFORMA7 : n === 6 ? PLATAFORMA6 : PLATAFORMAS[Math.min(n, 5) - 1];
  const z = n === 1 ? P.z + P.r + 4 : n === 2 ? P.z + ANILLO_R + 3.5 : n === 3 ? RAMPA3.desde + RAMPA3.largo + 2.5 : P.z + P.r + 5, x = n === 2 ? P.x : caminoX(z);
  pos.set(x, alturaSuelo(x, z) + 0.05, z);
  if (n === 6) { const zz = PLATAFORMA6.z + PLATAFORMA6.r + 1.6, xx = caminoX(zz); pos.set(xx, alturaSuelo(xx, zz) + 0.05, zz); }   // (ante la plataforma, ya pasado el puente)
  if (n === 7 || n >= 8) { for (const M of murosHielo) if (!M.roto) romperMuro(M, true); const zz = -1566, xx = caminoX(zz); pos.set(xx, alturaSuelo(xx, zz) + 0.05, zz); if (P.rejilla) { pos.set(P.x, P.techo + 0.05, P.z + P.r * 0.5); if (P.puenteAcceso) { pos.copy(P.puenteAcceso); pos.y += 0.1; inicioYaw = Math.atan2(pos.x - P.x, pos.z - P.z); } const alPie = () => { const E = escalinatasEd.find(g => g.userData.pie); if (!E) return false; const { p, d } = E.userData.pie; pos.set(p.x - d.x * 2.2, 0, p.z - d.z * 2.2); pos.y = sueloEn(pos.x, pos.z, p.y + 3).h + 0.05; vel.set(0, 0, 0); inicioYaw = Math.atan2(-d.x, -d.z); rumbo = Math.atan2(d.x, d.z); return true; }; const enCima = () => { const E = escalinatasEd.find(g => g.userData.pie); if (!E) return false; const { cima, d } = E.userData.pie; pos.set(cima.x + d.x * 2, 0, cima.z + d.z * 2); pos.y = sueloEn(pos.x, pos.z, cima.y + 3).h + 0.05; vel.set(0, 0, 0); inicioYaw = Math.atan2(-d.x, -d.z); rumbo = Math.atan2(d.x, d.z); return true; }; if (n === 7 && !enCima()) { const espera = () => { if (escenaLista && enCima()) return; if (!escenaLista) setTimeout(espera, 200); }; setTimeout(espera, 200); }   /* (el santuario del puente empieza pasada la escalera, arriba) */ } }   /* (en el puente de acceso, mirando a la plataforma: sin pilastras delante de la cámara) */   // (desde el panel: las paredes del túnel, ya rotas)
  if (n >= 8) planea = true;
  if (n >= 8) { const S = PLAT_MONT[n - 8]; pos.set(S.x, S.techo + 0.05, S.z + S.r * 0.6); inicioYaw = null; }   /* (los santuarios nuevos, tras los acantilados) */
  vel.set(0, 0, 0); rumbo = Math.PI; seguro.copy(pos);
  if (inicioYaw !== null) { rumbo = inicioYaw + Math.PI; const c = enCamino(pos.x, pos.z); giroCam = Math.atan2(Math.sin(inicioYaw - Math.atan2(-c.fx, -c.fz)), Math.cos(inicioYaw - Math.atan2(-c.fx, -c.fz))); yawCamara = inicioYaw; }
  tieneBaston = true; bastonEnMano = true; if (tactil) ui.querySelector("#b-viento").hidden = false;
  if (n >= 2) { muevePiedras = true; yaAlzada = true; }
  if (n >= 3) abrePuertas = true;
  if (n >= 4) giraBloques = true;
  if (n >= 5) { barre = true; avisoPuzle = true; }
  if (n >= 7) giraAspas = true;   /* (el del puente: con su runa ya aprendida, como en los demás santuarios) */
  if (n >= 6) { onda = true; crecerBaston(3); capaTela.rasgar(true); }   // (desde el panel: llegas con su magia, sin reseguir la runa)
  estado = "juego"; tIntro = INTRO_DURA;
  camara.position.set(pos.x + Math.sin(yawCamara) * 7.2, pos.y + 3.6, pos.z + Math.cos(yawCamara) * 7.2);
  // Los avisos de lo que queda atrás, ya vistos.
  if (n >= 2) avisoPuente = avisoSalto = avisoAgacharse = avisoMixta = avisoRocas = avisoGrieta = avisoRellano = true;
  if (n >= 3) { avisoPenascos = avisoAlza = true; for (const a of AVISOS_TUNEL) if (a.z > pos.z) a.visto = true; }
  rotular(SANTUARIOS[n - 1].nombre, 4);
  if (n >= 6) puzle.col4.t = 99;   // (la columna, ya caída)
  especialAntes = null; especialDesde = reloj + 1; chispasHasta = n - 1; if (chispas) for (const C of chispas) if (C.tramo < n - 1) C.abs = 1;   // (las chispas de los tramos de atrás, ya recogidas)
}
addEventListener("keydown", e => {
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.code === "Escape" && estado !== "portada") { location.reload(); return; }
  if (estado === "portada") { if (e.code === "Enter" || e.code === "Space") { if (!document.activeElement || document.activeElement.tagName !== "BUTTON") empezar(); } return; }
  if (!teclas.has(e.code)) pulsadas.add(e.code);
  teclas.add(e.code);
});
addEventListener("keyup", e => teclas.delete(e.code));
addEventListener("blur", () => teclas.clear());
// Portada: «Empezar» o «Santuarios» (empezar en una plataforma con lo aprendido hasta ahí).
const SANTUARIOS = [
  { runa: "giro", nombre: "Santuario del bastón", texto: "La primera plataforma: aún sin bastón." },
  { runa: "runa", nombre: "Santuario de las rocas", texto: "Con el bastón. Aquí aprendes a mover rocas." },
  { runa: "puerta", nombre: "Santuario de la puerta", texto: "Con bastón y rocas. Aquí aprendes a abrir la puerta." },
  { runa: "espiral", nombre: "Santuario del giro", texto: "Al final de las dunas. Aquí aprendes a girar las piedras de runas." },
  { runa: "barrido", nombre: "Santuario de la revelación", texto: "Tras el desfiladero. Aquí aprendes a barrer la nieve con el viento y revelar las runas." },
  { runa: "onda", nombre: "Santuario de la onda", texto: "En lo alto del acantilado. Aquí aprendes a cargar la magia y soltarla en una onda." },
  { runa: "aspa", nombre: "Santuario del puente", texto: "En la cueva de hielo. Aquí aprendes a girar las aspas y tender el puente para salir." },
  { runa: "espiral", nombre: "Santuario de las cumbres", texto: "Tras los acantilados, en lo alto." },
  { runa: "onda", nombre: "Santuario del gran acantilado", texto: "La gran plataforma de las runas, entre los acantilados." },
  { runa: "aspa", nombre: "Santuario de la cueva de ámbar", texto: "Al fondo de la cueva oscura, donde las rocas dan luz." },
];
{
  const lista = portada.querySelector(".lista"), caja = portada.querySelector(".santuarios"), botones = portada.querySelector(".botones");
  { const f = document.createElement("div"); f.className = "flechaLista"; f.textContent = "⌄"; f.setAttribute("aria-hidden", "true"); lista.after(f); const ver = () => f.classList.toggle("fuera", lista.scrollTop + lista.clientHeight >= lista.scrollHeight - 8); lista.addEventListener("scroll", ver); setTimeout(ver, 300); new ResizeObserver(ver).observe(lista); }   /* (hay más santuarios abajo) */
  SANTUARIOS.forEach((S, i) => { if (i >= 7 && !ZONA_NUEVA) return;   /* (los santuarios de tras el cementerio: ocultos mientras se rehace la zona) */
    const pts = FIGURAS[S.runa].puntos.filter((_, k, a) => a.length < 60 || k % 3 === 0);
    const b = document.createElement("button"); b.type = "button";
    b.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L")}"/></svg><div><b data-t="${S.nombre}">${tr(S.nombre)}</b></div>`;
    b.addEventListener("click", e => { e.stopPropagation(); empezar(i + 1); });
    lista.appendChild(b);
  });
  portada.querySelector("#b-empezar").addEventListener("click", e => { e.stopPropagation(); empezar(); });
  // Cambio de idioma (solo en la portada): traduce lo que está a la vista y lo recuerda.
  const aplicarIdioma = () => {
    document.documentElement.lang = idioma;
    for (const el of ui.querySelectorAll("[data-t]")) el.textContent = tr(el.dataset.t);
    for (const el of ui.querySelectorAll("[data-t-aria]")) { el.setAttribute("aria-label", tr(el.dataset.tAria)); if (el.title) el.title = tr(el.dataset.tAria); }
    for (const b of portada.querySelectorAll("[data-idioma]")) b.setAttribute("aria-pressed", b.dataset.idioma === idioma);
  };
  for (const b of portada.querySelectorAll("[data-idioma]")) b.addEventListener("click", e => { e.stopPropagation(); idioma = b.dataset.idioma; try { localStorage.setItem("blizzard-idioma", idioma); } catch {} aplicarIdioma(); });
  aplicarIdioma();
  portada.querySelector("#b-santuarios").addEventListener("click", e => { e.stopPropagation(); botones.hidden = true; caja.hidden = false; const t = portada.querySelector(".teclas"); if (t) t.hidden = true; lista.querySelector("button").focus(); });
  portada.querySelector("#b-volver").addEventListener("click", e => { e.stopPropagation(); botones.hidden = false; caja.hidden = true; const t = portada.querySelector(".teclas"); if (t) t.hidden = false; portada.querySelector("#b-santuarios").focus(); });
}
const tecla = (...c) => c.some(k => teclas.has(k));
const pulsada = (...c) => c.some(k => pulsadas.has(k));

// ─── Estado de Blizzard ────────────────────────────────────────────────────
const pos = new THREE.Vector3(0, alturaTerreno(0, 12), 12); let sobreAntes = null;
const vel = new THREE.Vector3();
let rumbo = Math.PI, enSuelo = true, coyote = 0, impulsoUsado = false, tieneBaston = false;
let fase = 0, ultimoPaso = 0, rachaViento = 0, efectoEspiral = 0;
let seguro = pos.clone(), seguroReloj = 0;
let rescate = null, arrodillado = 0, reloj = 0, avisoGrieta = false, avisoRellano = false, finMostrado = false;
let avisoCamara = 0, avisoRocas = false, avisoSalto = false, avisoAgacharse = false, avisoAlza = false, avisoMixta = false, avisoPuente = false;
const _espMono = new THREE.Vector3();
let planea = false, planeando = false, avisoPlanea = false;
// Las muescas de la capa (en la zona nueva): se llenan con las chispas y se gastan con el salto mágico y al planear; en el suelo se recargan despacio.
const capaE = { max: 3, e: 3, u: { value: new THREE.Vector3(0, 0, 0) } }; const enZonaCapa = () => ZONA_NUEVA && !window.BLIZZARD_EDITOR && pos.z < -2142;   /* (planear: se aprende en el santuario de las cumbres) */
let giraAspas = false, puenteHecho = false, abrePuertas = false, aprende = "", giraBloques = false, avisoPuzle = false, hundimiento = 0, hundePaso = 0, barre = false, onda = false, cargaOnda = 0, ondaSoltar = false, ondaT = -1, avisoCilindros = false, avisoCol4 = false;
const _espArena = new THREE.Vector3(), _puntaEsp = new THREE.Vector3(), salidaEsp = { obj: null, pos: null, t: 1 };
let muevePiedras = false, avisoPenascos = false, gesto = 0, llevando = null, espiralTam = null;
const _ejeArriba = new THREE.Vector3(); const _blancoNiebla = new THREE.Color(0.85, 0.9, 0.99), _nieveSueloPaso = new THREE.Color(0.6, 0.64, 0.7), _nieblaSol = new THREE.Color(1.15, 1.1, 1.0); let temblorCam = 0; let cenitalK = 0, vueltaPlat = -1, vueltaPlatA0 = 0; const VUELTA_PLAT = 6.5; const _ojoC = new THREE.Vector3(), _miraC = new THREE.Vector3(); let NIEBLA_LEJOS = 19, enTunel = 0, anteLaPuerta = 0, enPlat = 0, antePlat = 0;
let orbitaT = -1, atrasT = 0, alanteT = 0, vueltaCam = false, vueltaP = 0, vueltaLado = 1, vueltaDesde = -9, bloqueoControl = false, yawControl = Math.PI;   // (correr hacia atrás: la cámara da la vuelta y sigue)
let yawCamara = Math.PI, giroCam = 0, tIntro = 0, quietoDesde = 0, cerca = 0, escalon = 0, alturaVisual = 0;
let escalonDura = 0.45, escalonAlto = 0.3, escalonDesde = 0, yVis = null, tAire = 0, ultimoEscalon = -9;
const INTRO_DURA = 8;

// Rampa (pilastra tumbada): punto más cercano del eje, su altura y la distancia en planta.
function enRampa(c, x, z) {
  const { a, b } = c.rampa, vx = b.x - a.x, vz = b.z - a.z, l2 = vx * vx + vz * vz;
  const t0 = ((x - a.x) * vx + (z - a.z) * vz) / l2, t = clamp(t0, 0, 1), px = a.x + vx * t, pz = a.z + vz * t;
  if (c.rampa.corta && (t0 < -0.02 || t0 > 1.02)) return { d: Infinity, y: -Infinity, px, pz };   /* (más allá de los extremos de la pilastra, nada) */
  return { d: Math.hypot(x - px, z - pz), y: lerp(a.y, b.y, t), px, pz };
}
// Radio de la cima de un pilar en la dirección del punto (x, z).
const radioBorde = (c, x, z) => c.borde[Math.floor((Math.atan2(z - c.z, x - c.x) + Math.PI) / (Math.PI * 2) * c.borde.length) % c.borde.length];
// Altura de la piedra bajo un punto: un rayo contra su malla, para pisar donde está de verdad (no
// en lo más alto de su caja) y no quedar flotando sobre los bordes. -Infinity si no está debajo.
const _rayoObj = new THREE.Raycaster(), _origenObj = new THREE.Vector3();
function alturaObj(c, x, z) {
  if (!c.listo) { c.obj.updateMatrixWorld(true); c.listo = true; }
  const kq = Math.round(x * 6) * 100003 + Math.round(z * 6), mc = c._memo || (c._memo = new Map()); if (mc.has(kq)) return mc.get(kq);   /* (la pieza no se mueve: lo ya medido se recuerda; los rayos contra los huesos del cementerio hacían ir lento el juego) */
  _rayoObj.set(_origenObj.set(x, c.techo + 2, z), _abajo);
  const g = _rayoObj.intersectObject(c.obj, true)[0], h = g ? g.point.y : -Infinity;
  if (mc.size > 20000) mc.clear(); mc.set(kq, h); return h;
}
// Lo más alto bajo los pies (centro y cuatro puntos alrededor).
const alturaObjPies = (c, x, z) => Math.max(alturaObj(c, x, z), alturaObj(c, x + 0.16, z), alturaObj(c, x - 0.16, z), alturaObj(c, x, z + 0.16), alturaObj(c, x, z - 0.16));
// Las colisiones cerca del personaje (se rehacen al moverse unos metros o al cambiar la lista): con el decorado nuevo son miles y recorrerlas todas en cada paso hacía ir lento el juego.
let _colsCerca = [], _colsN = -1, _colsX = 1e9, _colsZ = 1e9, _colsT = 0;
function colsEn(x, z) {
  if (Math.abs(x - pos.x) > 22 || Math.abs(z - pos.z) > 22) return colisiones;
  if (colisiones.length !== _colsN || Math.abs(pos.x - _colsX) > 6 || Math.abs(pos.z - _colsZ) > 6 || ++_colsT > 40) { _colsT = 0; _colsN = colisiones.length; _colsX = pos.x; _colsZ = pos.z; _colsCerca = colisiones.filter(c => Math.hypot(c.x - pos.x, c.z - pos.z) - (c.r || 0) < 40); }
  return _colsCerca; }
function sueloEn(x, z, pies) {
  { const P = enPozoHex(x, z, 0.15); if (P && Math.hypot(x - P.x, z - P.z) > P.rh + 0.1) return { h: alturaTerreno(x, z), sobre: null }; }   /* (en los pozos no hay nada que pisar: lo que los cruzaba se rompió) */   /* (en las grietas de la puerta no hay nada que pisar: lo que las cruzaba se rompió) */
  let h = -Infinity, sobre = null;
  for (const [dx, dz] of [[0, 0], [0.16, 0], [-0.16, 0], [0, 0.16], [0, -0.16]]) {
    const t = alturaTerreno(x + dx, z + dz), centro = dx === 0 && dz === 0;
    h = Math.max(h, centro || t <= pies + 0.15 ? t : -Infinity);
    for (const P of PLATAFORMAS) {
      const p = alturaPlatDe(P, x + dx, z + dz);
      if (p <= pies + PASO) { h = Math.max(h, p); if (p > t && centro) sobre = P; }
    }
    { const pa = alturaAspas(x + dx, z + dz); if (pa <= pies + PASO) h = Math.max(h, pa); }   // (las vigas del puente de aspas)
  }
  for (const c of colsEn(x, z)) {
    if (c.rampa) {                                                  // altura continua a lo largo de la pilastra
      const q = enRampa(c, x, z);
      if (q.d < c.rampa.ancho + (c.rampa.corta ? 0 : 0.1) && q.y <= pies + PASO && q.y > h) { h = q.y; sobre = c; }
      continue;
    }
    if (c.obj) {
      if ((c.techo - 3 < pies + PASO || (c.soloSuelo && c.techo - 12 < pies + PASO)) && Math.hypot(x - c.x, z - c.z) < c.r) {   /* (los puentes inclinados: su punto más alto queda lejos del tablero) */
        const y = alturaObjPies(c, x, z);
        if (y <= pies + PASO && y > h) { h = y; sobre = c; }
      }
      continue;
    }
    if (c.techo <= pies + PASO && c.techo > h && Math.hypot(x - c.x, z - c.z) < (c.borde ? radioBorde(c, x, z) + 0.12 : c.r * (c.plataforma ? 1 : 0.8))) { h = c.techo; sobre = c; }
  }
  return { h, sobre };
}

let agachadoAhora = false, ultimoAgachado = -9;
// Magia retentiva: en los pasos que no se pueden rodear, entrar en su franja por fuera del paso (por
// encima de las rocas, saltando…) devuelve a donde se estaba, con el viento en bumerán. hw: medio
// ancho del paso; m: media franja a lo largo del camino.
const RETENCIONES = [...ZONA_PILASTRAS.map((z, i) => ({ z, hw: 3.4, m: 1.2, dx: PASO_SALTO[i] })), ...ZONA_AGACHARSE.map(z => ({ z, hw: 1.7, m: 2.4 })), { z: PUERTA_Z, hw: 2.2, m: 1.6 }, { z: (SIMA4.desde + SIMA4.hasta) / 2, hw: 1.1, m: 3.6 }, ...Array.from({ length: 16 }, (_, i) => ({ z: DUNAS2.desde - 4 - i * 7.5, hw: 11, m: 3.8 })),
  ...BAJOS_TUNEL.map(z => ({ z, hw: 1.7, m: 3 }))];
const retenido = (x, z) => RETENCIONES.some(R => { const d = Math.abs(x - caminoX(R.z) - (R.dx || 0)); return Math.abs(z - R.z) < R.m && d > R.hw && d < 40; });
let retencion = 0;
// Ya sobre la piedra (casi a la altura de su malla bajo los pies). Si el rayo no la toca, no lo está.
const encima = c => { const h = alturaObjPies(c, pos.x, pos.z); return h > -Infinity && pos.y >= h - 0.35; };
function moverHorizontal(dx, dz) {
  // Se mira un poco por delante para que una pendiente muy empinada cuente como pared.
  const l = Math.hypot(dx, dz) || 1, ax = dx / l * 0.35, az = dz / l * 0.35;
  const paso = enSuelo ? PASO : 0.55;                         // en el aire no se «sube» un escalón
  // Piedras con malla: su cara, 35 cm por delante, no puede subir más de 0,35 m sobre los pies (no se
  // trepa por las faldas inclinadas de las rocas; lo que es más alto se salta).
  const cerca = colsEn(pos.x, pos.z).filter(c => c.obj && !c.soloSuelo && c.techo > pos.y + 0.35 && Math.hypot(pos.x - c.x, pos.z - c.z) < c.r + 0.8);
  const piedra = (x, z) => cerca.every(c => Math.hypot(x - c.x, z - c.z) >= c.r || alturaObj(c, x, z) <= pos.y + 0.35);
  const prueba = (x, z) => alturaSuelo(x, z) <= pos.y + paso && alturaSuelo(x + ax, z + az) <= pos.y + paso + 0.1 && piedra(x + ax, z + az);
  if (prueba(pos.x + dx, pos.z + dz)) { pos.x += dx; pos.z += dz; }
  else if (prueba(pos.x + dx, pos.z)) { pos.x += dx; vel.z = 0; }
  else if (prueba(pos.x, pos.z + dz)) { pos.z += dz; vel.x = 0; }
  else { vel.x = vel.z = 0; }
  for (const c of colsEn(pos.x, pos.z)) {
    if (c.rampa) {                                                  // por debajo de la pilastra, empuja hacia fuera de su eje
      const q = enRampa(c, pos.x, pos.z), rr = c.rampa.ancho + 0.25;
      if (q.d < rr && pos.y < q.y - PASO && q.d > 0.001 && !colsEn(pos.x, pos.z).some(k => k.bajo !== undefined && (agachadoAhora ? pos.y + 1.0 : pos.y + 1.55) <= k.bajo && Math.hypot(k.x - pos.x, k.z - pos.z) < k.r + 0.6)) { pos.x = q.px + (pos.x - q.px) / q.d * rr; pos.z = q.pz + (pos.z - q.pz) / q.d * rr; }   // (si por debajo se cabe, de pie o agachado, no empuja: era un muro invisible)
      continue;
    }
    if (c.soloSuelo || (c.bajo !== undefined && (agachadoAhora ? pos.y + 1.0 : pos.y + 1.55) <= c.bajo)) continue;   // por debajo, agachado, se pasa (soloSuelo: solo para pisar encima)
    const ex = pos.x - c.x, ez = pos.z - c.z, d = Math.hypot(ex, ez), r = (c.borde ? radioBorde(c, pos.x, pos.z) : c.r) + 0.25;
    if (d < r && pos.y < c.techo - PASO && d > 0.001 && !(c.obj && d < c.r && encima(c))) { pos.x = c.x + ex / d * r; pos.z = c.z + ez / d * r; }
  }
}

// Lado (izquierda o derecha de Blizzard) desde el que se ve el gesto sin que lo tapen las piedras.
let ladoLlamada = new THREE.Vector3(1, 0, 0);
function elegirLado() {
  const derecha = new THREE.Vector3(Math.cos(rumbo), 0, -Math.sin(rumbo)), rayo = new THREE.Raycaster();
  const centro = new THREE.Vector3(pos.x, pos.y + 1.1, pos.z);
  const tapado = dir => {
    const desde = centro.clone().addScaledVector(dir, 4.4).add(new THREE.Vector3(0, 0.15, 0));
    rayo.set(desde, centro.clone().sub(desde).normalize()); rayo.far = 4.2; rayo.camera = camara;   /* (con cámara: si no, un sprite de niebla en el camino del rayo daba error en cada fotograma y el juego se colgaba al empezar la runa) */
    return rayo.intersectObjects(scene.children, true).filter(h => h.object.isMesh && !blizzard.getObjectById(h.object.id) && h.object !== baston && !baston.getObjectById(h.object.id) && h.object.material && !h.object.material.transparent).length;
  };
  const izquierda = derecha.clone().negate();
  return tapado(derecha) <= tapado(izquierda) ? derecha : izquierda;
}

let hundidasD2 = 0;
function empezarRescate() {
  musica.caida();   // (al caerse: el acorde disonante)
  losasTrasRescate = (pos.z < QUIEBRA.desde + 1 && pos.z > QUIEBRA.hasta - 1) || (pos.z < QUIEBRA2.desde + 1 && pos.z > QUIEBRA2.hasta - 1);
  musica.viento(0.35, 0.8);
  const enPrecipicio = pos.z < PRECIPICIO.desde + 0.5 && pos.z > PRECIPICIO.hasta - 0.5, enRuedas = pos.z < RUEDAS_Z.desde + 0.5 && pos.z > RUEDAS_Z.hasta - 0.5;
  const zI = enRuedas ? RUEDAS_Z.desde + 1.5 : PRECIPICIO.desde + 2, inicio = new THREE.Vector3(caminoX(zI), 0, zI);   // (en las grietas de las ruedas: al principio de esa zona)
  inicio.y = alturaTerreno(inicio.x, inicio.z);
  rescate = { t: 0, desde: pos.clone(), hacia: enPrecipicio || enRuedas ? inicio : seguro.clone() };
  if (pos.z < SIMA7.desde + 2 && pos.z > SIMA7.hasta - 6) { const zE = -1533.5, xE = 4.2; rescate.hacia = new THREE.Vector3(xE, sueloEn(xE, zE, 60).h + 0.05, zE); if (golemP7.caido && PLATAFORMA7.techo !== undefined) rescate.hacia = new THREE.Vector3(PLATAFORMA7.x, PLATAFORMA7.techo + 0.05, PLATAFORMA7.z); else if (golemP7.g && !golemP7.dormido && PLATAFORMA7.puenteAcceso) rescate.hacia = PLATAFORMA7.puenteAcceso.clone().add(new THREE.Vector3(0, 0.15, 0)); }   if (pos.z < PLATAFORMA7.z - PLATAFORMA7.r + 0.5 && pos.z > SIMA7.hasta - 6 && PLATAFORMA7.techo !== undefined) rescate.hacia = new THREE.Vector3(PLATAFORMA7.x, PLATAFORMA7.techo + 0.05, PLATAFORMA7.z);   /* (cayendo pasada la plataforma: de vuelta al centro de la plataforma) */   /* (en plena lucha, al puente de acceso) */   /* (vencido el gólem, se vuelve a la plataforma) */   /* (justo antes de saltar a las pilastras) */   /* (en la sima de la plataforma flotante: de vuelta a la entrada de su cueva) */
  vel.set(0, 0, 0);
  efectoEspiral = 2;
  if (pos.z < DUNAS2.desde && pos.z > DUNAS2.hasta && barre && ++hundidasD2 >= 2) rotular("Agáchate y barre: el viento descubre el paso.", 5);   // (la pista, solo tras hundirse dos veces: al tercer intento)
  else if (pos.z < PUENTE.desde + 1 && pos.z > PUENTE.hasta - 1) rotular("El viento te recoge.", 3);
  else if (!tieneBaston) rotular("El viento te recoge. Necesitas algo más.", 4);
}

const veloCaida = (() => { const d = document.createElement("div"); d.id = "veloCaida"; d.setAttribute("aria-hidden", "true"); document.body.appendChild(d); return d; })();
// La espiral de luz del regreso: aparece sobre el velo mientras el viento te lleva y se cierra sobre Blizzard al volver.
const espiralRetorno = (() => { const d = document.createElement("div"); d.id = "espiralRetorno"; d.setAttribute("aria-hidden", "true");
  let p = ""; for (let i = 0; i <= 220; i++) { const t = i / 220, a = t * Math.PI * 7, r = 4 + t * 100; p += (i ? " L" : "M") + (110 + Math.cos(a) * r).toFixed(1) + " " + (110 + Math.sin(a) * r).toFixed(1); }
  d.innerHTML = `<svg viewBox="0 0 220 220" width="220" height="220"><path d="${p}" stroke-width="2.4" opacity=".9"/><path d="${p}" stroke-width="7" opacity=".18"/></svg>`; document.body.appendChild(d); return d; })();
let caidaK = 0, retornoT = -1, espiralGiro = 0, enRescateAntes = false;
const _pEsp = new THREE.Vector3();
function actualizarVelo(dt) {
  let obj = 0;
  if (rescate) obj = rescate.pozo ? Math.min(0.85, rescate.pt / 1.1) : 1;   // (en el pozo se ve caer; luego, cubierto del todo mientras el viento te lleva: no se ve el traslado)
  else if (vel.y < -2 && !enSuelo) obj = clamp((seguro.y - pos.y - 0.8) / 4, 0, 1);   // (cayendo por debajo de donde se pisa: cada vez más borroso)
  // Al acabar el viaje con el viento: la espiral se cierra sobre Blizzard mientras se aclara la vista.
  if (enRescateAntes && !rescate) retornoT = 0; enRescateAntes = !!rescate;
  if (retornoT >= 0) { retornoT += dt; obj = 0; if (retornoT > 1.4) retornoT = -1; }
  caidaK += (obj - caidaK) * (1 - Math.exp(-dt * (obj > caidaK ? (rescate ? 7 : 4) : 2.2)));
  // Mientras el viento lo lleva (todo cubierto), Blizzard no está; al volver, primero aparece su espiral de viento
  // donde regresa y, dentro de ella, Blizzard.
  { const oculto = (rescate && !rescate.pozo && caidaK > 0.9) || (retornoT >= 0 && retornoT < 0.6);
    if (oculto) { if (blizzard.visible) { blizzard.visible = false; blizzard.userData.ocultoCaida = true; if (capaTela) capaTela.malla.visible = false; baston.visible = false; estela.m.visible = false; } }   // (y el bastón, que va aparte)   // (la capa también: si no, asomaba sola antes que Blizzard)
    else if (blizzard.userData.ocultoCaida) { blizzard.visible = true; blizzard.userData.ocultoCaida = false; if (capaTela) capaTela.malla.visible = true; baston.visible = true; }
    if (retornoT >= 0 && retornoT < 1.1) { efectoEspiral = Math.max(efectoEspiral, 1.5); espiralEn = null; } }
  const o = caidaK < 0.01 ? 0 : +caidaK.toFixed(3);
  if (veloCaida._o !== o) { veloCaida._o = o; veloCaida.style.opacity = Math.min(1, o * 1.15).toFixed(3); veloCaida.style.setProperty("--borroso", (o * 16).toFixed(1) + "px"); veloCaida.style.setProperty("--centro", (0.3 + 0.7 * clamp((o - 0.55) / 0.4, 0, 1)).toFixed(3)); veloCaida.style.background = o > 0.97 ? "rgb(238,243,250)" : ""; }   // (del todo cubierto: un color liso, nada se transparenta)   // (más borroso y opaco según se cae; al final, cubre del todo)
}
function actualizar(dt) {
  reloj += dt;
  actualizarVelo(dt);
  const c = enCamino(pos.x, pos.z);   /* (la cámara sigue el camino principal; los tramos añadidos solo cuentan para el viento: si no, en los rodeos giraba sola) */

  // Cámara dirigida: sigue la dirección del recorrido, no la del jugador.
  // Girarla a mano (V y B, o la bola de acción hacia un lado): rodea a Blizzard; en cuanto avanza, vuelve
  // a su sitio (detrás, mirando el recorrido).
  const giroMano = estado === "juego" ? (tecla("KeyV") ? 1 : 0) - (tecla("KeyB") ? 1 : 0) : 0;
  if (giroMano) { giroCam += dt * 1.8 * giroMano; yawCamara += dt * 1.8 * giroMano; }
  /* (el giro que se le da a la cámara se queda: ya no vuelve solo al andar) */
  giroCam = Math.atan2(Math.sin(giroCam), Math.cos(giroCam));
  // Si corre hacia atrás (contra el recorrido) un momento, la cámara da la vuelta y le sigue; al volver a avanzar, vuelve.
  { const sp = Math.hypot(vel.x, vel.z), dv = sp > 0.01 ? (vel.x * c.fx + vel.z * c.fz) / sp : 0;
    atrasT = sp > 1.6 && dv < -0.8 ? atrasT + dt : Math.max(0, atrasT - dt * 3);   /* (solo si de verdad va hacia atrás: antes giraba con facilidad y confundía) */ alanteT = sp > 1.2 && dv > 0.4 ? alanteT + dt : Math.max(0, alanteT - dt * 2);
    const antes = vueltaCam, puede = reloj - vueltaDesde > 1.5;   // (sin bandazos: entre una vuelta y otra, un respiro)
    if ((estado !== "juego" && estado !== "empujando") || rescate) vueltaCam = false;   /* (al hacer magia mirando hacia atrás, la cámara no se da la vuelta sola) */ else if (puede && vueltaCam && alanteT > 0.8) vueltaCam = false;   /* (ya no se da la vuelta sola al ir hacia atrás: se gira la cámara y se avanza hacia donde mira) */
    if (antes !== vueltaCam) { bloqueoControl = true; yawControl = yawCamara; atrasT = alanteT = 0; vueltaDesde = reloj;
      if (vueltaCam) vueltaLado = Math.sign(vel.x * c.fz - vel.z * c.fx) || vueltaLado; } }   // (gira por el lado hacia el que va; mientras se mantenga la dirección, los mandos no se dan la vuelta con la cámara)
  vueltaP = clamp(vueltaP + (vueltaCam ? dt : -dt) / 1.8, 0, 1);   // (media vuelta en ~1,8 s, suave al empezar y al acabar)
  let orbita = 0; if (orbitaT >= 0) { orbitaT += dt; const k = Math.min(1, orbitaT / 6); orbita = Math.PI * 2 * k * k * (3 - 2 * k); efectoEspiral = Math.max(efectoEspiral, 1 - Math.max(0, k - 0.8) * 5); if (!espiralEn) espiralTam = null; if (orbitaT >= 6) orbitaT = -1; }   // (con la espiral rodeando a Blizzard)   // (al recibir el bastón: una vuelta completa, suave)
  let yawObjetivo = Math.atan2(-c.fx, -c.fz) + giroCam + Math.PI * vueltaLado * vueltaP * vueltaP * (3 - 2 * vueltaP) + orbita;
  { const G = golemP7, P = PLATAFORMA7, lucha = G.g && !G.dormido && !G.cae && !G.caido && P.rejilla && !rescate && Math.hypot(pos.x - P.x, pos.z - P.z) < P.r * 1.15 && pos.y > P.techo - 4 ? 1 : 0;
    cenitalK += (lucha - cenitalK) * (1 - Math.exp(-dt * 1.6));
    if (cenitalK > 0.01 && G.g) { yawObjetivo = lerpAngulo(yawObjetivo, Math.atan2(pos.x - G.x, pos.z - G.z), cenitalK); giroCam *= 1 - cenitalK; } }   /* (en la lucha, la cámara detrás de Blizzard mirando al gólem: adelante es ir hacia él) */
  { const dif = Math.abs(Math.atan2(Math.sin(yawObjetivo - yawCamara), Math.cos(yawObjetivo - yawCamara))); yawCamara = lerpAngulo(yawCamara, yawObjetivo, 1 - Math.exp(-dt * (orbitaT >= 0 || (vueltaP > 0 && vueltaP < 1) ? 5 : dif > 1 ? 2.4 : 1.2))); }
  const adelante = new THREE.Vector3(-Math.sin(yawCamara), 0, -Math.cos(yawCamara));
  const derecha = new THREE.Vector3(-adelante.z, 0, adelante.x);
  bloqueoControl = false; yawControl = yawCamara;   /* (los mandos, siempre según hacia dónde mira la cámara) */
  const adelanteC = new THREE.Vector3(-Math.sin(yawControl), 0, -Math.cos(yawControl)), derechaC = new THREE.Vector3(-adelanteC.z, 0, adelanteC.x);

  if (rescate) {
    // El viento lo lleva en una curva suave hasta el último punto seguro (lámina 29).
    if (rescate.pozo) {   // (primero cae con la roca por el agujero; luego, el viento)
      const M = rescate.pozo; rescate.pt += dt; pos.set(M.x, M.top + M.dy, M.z); vel.set(0, 0, 0); efectoEspiral = 0;
      if (rescate.pt > 1.1) { rescate.pozo = null; rescate.desde = pos.clone(); efectoEspiral = 2; }
    } else {
    rescate.t = Math.min(1, rescate.t + dt / (rescate.dura || 1.4));
    const t = suave(0, 1, rescate.t), alto = Math.max(rescate.desde.y, rescate.hacia.y) + 1.6;
    const a = rescate.desde, b = rescate.hacia;
    pos.set(lerp(a.x, b.x, t), (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * alto + t * t * b.y, lerp(a.z, b.z, t));
    efectoEspiral = Math.max(efectoEspiral, 1); }
    if (rescate && !rescate.pozo && rescate.t >= 1) { rescate = null; enSuelo = true; if (losasTrasRescate) { losasTrasRescate = false; recomponerLosas(); } }
  } else if (estado === "intro") {
    tIntro += dt;
    if (tIntro >= INTRO_DURA) {
      estado = "juego";
      avisoCamara = reloj + 5;                                   // y un poco después, cómo girar la cámara
    }
  } else if (estado === "llamando") {
    // Blizzard tiende la mano y el viento arranca el bastón de la piedra y lo trae, como un imán.
    arrodillado += dt;
    const t = clamp((arrodillado - 0.5) / 1.1, 0, 1);
    if (t > 0 && !bastonEnMano) {
      if (!vueloBaston) vueloBaston = { desde: baston.position.clone() };
      const subida = suave(0, 0.35, t), viaje = suave(0.3, 1, t);
      const inicio = vueloBaston.desde.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.03 * (1 - viaje), subida * 0.8, 0));
      _eje.set(0, 1, 0).applyEuler(new THREE.Euler(0.08, rumbo, 0, "YXZ"));
      const destino = centroDelPuno(new THREE.Vector3()).addScaledVector(_eje, -AGARRE_BASTON);
      baston.position.lerpVectors(inicio, destino, viaje);
      baston.rotation.set(0.08 * viaje + Math.sin(arrodillado * 9) * 0.06 * (1 - viaje), rumbo * viaje + arrodillado * 2.5 * (1 - viaje), 0, "YXZ");
      espiralEn = baston.position.clone().add(new THREE.Vector3(0, 0.6, 0));
      efectoEspiral = 1;
      if (t >= 1) { bastonEnMano = true; espiralEn = null; efectoEspiral = 0.8; musica.viento(0.25, 0.9); orbitaT = 0; }   // (y la cámara da una vuelta entera alrededor)
    }
    if (arrodillado > 2.6) {
      if (tactil) ui.querySelector("#b-viento").hidden = false;
      estado = "juego"; tieneBaston = true;
      rotular(tactil ? "Bastón encontrado. En el aire, ◇ impulsa." : "Bastón encontrado. En el aire, E impulsa.", 5);
    }
  } else if (estado === "trazando") {
    // Mientras se traza, el viento ronda a Blizzard.
    efectoEspiral = Math.max(efectoEspiral, 0.6);
  } else if (estado === "despertando") {
    // En el centro de la segunda plataforma el viento se enrosca en el bastón: desde aquí puede mover piedras.
    arrodillado += dt;
    efectoEspiral = Math.max(efectoEspiral, arrodillado < 2.2 ? 1 : 0);
    if (arrodillado > 2.8 && aprende === "giro") {
      estado = "juego"; giraBloques = true;
      rotular(tactil ? "◇ gira la piedra marcada por la espiral;\nagachado, la de abajo." : "E gira la piedra marcada por la espiral;\nagachado (C), la de abajo.", 6);
    } else if (arrodillado > 2.8 && aprende === "onda") {
      estado = "juego"; onda = true; crecerBaston(3); capaTela.rasgar(true);
      rotular(tactil ? "Mantén ◇ unos instantes:\nla magia se carga y estalla en una onda." : "Mantén E unos instantes:\nla magia se carga y estalla en una onda.", 6);
    } else if (arrodillado > 2.8 && aprende === "barrido") {
      estado = "juego"; barre = true;
      rotular(tactil ? "Ante un monolito, agáchate y pulsa ◇:\nel viento barre su nieve." : "Ante un monolito, agáchate (C) y pulsa E:\nel viento barre su nieve.", 6);
    } else if (arrodillado > 2.8 && aprende === "aspa") {
      estado = "juego"; giraAspas = true;
      rotular(tactil ? "Junto a una viga, pulsa ◇: gira.\nAlinéalas para tender el puente." : "Junto a una viga, pulsa E: gira.\nAlinéalas para tender el puente.", 6);
    } else if (arrodillado > 2.8 && aprende === "puerta") {
      estado = "juego"; abrePuertas = true;
      rotular(tactil ? "Desde la plataforma, agáchate\ny ◇ abre la puerta." : "Desde la plataforma, agáchate\ny E abre la puerta.", 6);
    } else if (arrodillado > 2.8) {
      estado = "juego"; muevePiedras = true;
      rotular(tactil ? "◇ alza una roca. ◇ otra vez la suelta." : "E alza una roca. E otra vez la suelta.", 6);
    }
  } else if (estado === "empujando") {
    // Gesto breve hacia el peñasco mientras el viento lo levanta.
    gesto -= dt;
    if (gesto <= 0) estado = "juego";
  } else if (estado === "juego" || estado === "fin") {
    // Movimiento relativo a la cámara.
    const parado = vueltaPlat >= 0;   /* (mientras la cámara da la vuelta a la plataforma, todo quieto) */
    let ix = parado ? 0 : clamp((tecla("KeyD", "ArrowRight") ? 1 : 0) - (tecla("KeyA", "ArrowLeft") ? 1 : 0) + joy.x, -1, 1);
    let iz = parado ? 0 : clamp((tecla("KeyW", "ArrowUp") ? 1 : 0) - (tecla("KeyS", "ArrowDown") ? 1 : 0) + joy.y, -1, 1);
    if (camPuenteK > 0.35 && camPuente && pos.z < camPuente[0] + 1 && pos.z > camPuente[1] - 1) mandoPuente = true; else if (camPuenteK < 0.35 && (!ix || rescate || Math.abs(ix) < 0.4 * iz) || (!ix && !iz)) mandoPuente = false;   /* (al salir del puente, el empuje de lado sigue valiendo hasta soltarlo: si no, se caía por el borde) */
    if (mandoPuente && camPuente) {   /* (en el puente, visto de lado: se avanza empujando arriba o hacia donde se ve avanzar; el paso va solo por el centro) */
      const a = clamp(iz + ix * camPuente[2], -1, 1), t = pos.z + (a >= 0 ? -1.6 : 1.6), hx = ejePuente(t) - pos.x, l = Math.hypot(hx, 1.6), m = Math.abs(a), mx = hx / l * m, mz = (a >= 0 ? -1.6 : 1.6) / l * m;
      iz = mx * adelante.x + mz * adelante.z; ix = mx * derecha.x + mz * derecha.z; }
    if (!ix && !iz) { bloqueoControl = false; yawControl = yawCamara; }   // (al soltar, los mandos vuelven a ir con la cámara)
    const deseo = new THREE.Vector3().addScaledVector(bloqueoControl ? adelanteC : adelante, iz).addScaledVector(bloqueoControl ? derechaC : derecha, ix);
    if (deseo.lengthSq() > 1) deseo.normalize();
    // Bajo un techo bajo se sigue agachado aunque se suelte la tecla, para no quedar dentro de la piedra.
    const bajoTecho = colisiones.some(c => c.bajo !== undefined && Math.hypot(pos.x - c.x, pos.z - c.z) < c.r + 1.0 && pos.y < c.techo && pos.y + 1.55 > c.bajo && pos.y + 1.0 <= c.bajo);   // (se agacha solo, y solo si hace falta: un poco antes de llegar, que el techo no lo frene)   // (se agacha solo, y solo si hace falta: un poco antes de llegar, que el techo no lo frene)
    const agachado = (tecla("KeyC", "ControlLeft") || bajoTecho) && enSuelo;
    agachadoAhora = agachado; if (agachado) ultimoAgachado = reloj;
    const rapidez = agachado ? V_AGACHADO : tecla("ShiftLeft", "ShiftRight") || Math.hypot(joy.x, joy.y) > 0.85 ? V_CORRER : V_ANDAR;
    deseo.multiplyScalar(rapidez);

    // Límite del mundo: un viento de cara que crece poco a poco y devuelve al camino.
    const rachaAntes = rachaViento;
    retencion = Math.max(0, retencion - dt * 1.2);
    const cV = enRecorrido(pos.x, pos.z); rachaViento = clamp((cV.d - ANCHO_CAMINO) / 5, 0, 1);   // el bumerán, solo lejos del camino
    if (rachaAntes < 0.15 && rachaViento >= 0.15) { musica.viento(0.22, 1.1); musica.aviso(); }     // el bumerán aparece (y la nota desafinada: por ahí no)
    if (rachaViento > 0) {
      const haciaFuera = deseo.x * cV.nx + deseo.z * cV.nz;
      if (haciaFuera > 0) { deseo.x -= cV.nx * haciaFuera * rachaViento; deseo.z -= cV.nz * haciaFuera * rachaViento; }
      deseo.x -= cV.nx * rachaViento * 2.2; deseo.z -= cV.nz * rachaViento * 2.2;
    }

    if (hundimiento > 0) deseo.multiplyScalar(0.2);            // hundiéndose en la nieve, apenas se avanza
    if (llevando) deseo.multiplyScalar(0.6);                  // con una roca en el aire se anda despacio
    if (escalon > 0) deseo.multiplyScalar(0.65);              // al subir un escalón alto, el paso se acorta
    // Sobre el hielo (el del lago y el de la cueva) se resbala: poco agarre y una deriva suave y cambiante.
    const resbala = enSuelo && !rescate && ((losasHielo.cols && losasHielo.cols.has(sobreAntes)) || (Math.hypot(pos.x - CUEVA7.x, pos.z - CUEVA7.z) < 26 && sobreAntes !== PLATAFORMA7 && pos.z < CUEVA_Z + 30 && alturaAspas(pos.x, pos.z) === -Infinity));   // (sobre las vigas del puente, no resbala)
    if (resbala && (ix || iz)) { deseo.x += 0.9 * Math.sin(reloj * 0.71 + 3 * Math.sin(reloj * 0.23)); deseo.z += 0.5 * Math.sin(reloj * 0.53 + 1.7); }   /* (solo al moverse: quieto, no se pone a andar solo) */
    const agarre = enSuelo ? (resbala ? 2.4 : 12) : 2.5;
    vel.x = lerp(vel.x, deseo.x, 1 - Math.exp(-dt * agarre));
    vel.z = lerp(vel.z, deseo.z, 1 - Math.exp(-dt * agarre));

    coyote = enSuelo ? 0.12 : Math.max(0, coyote - dt);
    if (pulsada("Space") && coyote > 0 && !agachado && !parado) {   /* (también llevando algo: para cruzar las pilastras con los trozos) */ vel.y = V_SALTO; enSuelo = false; coyote = 0; impulsoUsado = false; musica.salto(); }
    if (pulsada("KeyE", "KeyJ") && llevando && llevando.hielo && PLATAFORMA7.huecos && PLATAFORMA7.huecos.some(H => !H.lleno && Math.hypot(llevando.g.position.x - H.x, llevando.g.position.z - H.z) < 4.5)) {
      // Junto a un hueco del puente: el trozo de hielo encaja y se vuelve un tramo del puente.
      const H = PLATAFORMA7.huecos.filter(H => !H.lleno).sort((a, b) => Math.hypot(llevando.g.position.x - a.x, llevando.g.position.z - a.z) - Math.hypot(llevando.g.position.x - b.x, llevando.g.position.z - b.z))[0];
      H.lleno = true; H.fantasma.visible = false; llevando.estado = "puente"; llevando.g.visible = false; const L = llevando; llevando = null; tramoPuente(H); musica.rocas(0.5); musica.golpe(0.4); void L;
      if (PLATAFORMA7.huecos.every(h => h.lleno)) { musica.especial(); rotular("El puente está tendido.", 3); } else rotular("Encaja. Faltan " + PLATAFORMA7.huecos.filter(h => !h.lleno).length + ".", 2.5);
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && llevando) {
      // Soltar: la roca cae donde está y vuelve a ser un obstáculo allí.
      llevando.estado = "cayendo"; llevando.vy = 0; llevando.enCanto = false; llevando.vx = Math.sin(rumbo) * 0.6; llevando.vz = Math.cos(rumbo) * 0.6; fijarEje(llevando, llevando.vx, llevando.vz); llevando = null;
      musica.viento(0.25, 0.7);
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && chispaCerca()) {
      absorberChispa(chispaCerca());   // (con la magia, cerca de una chispa: el bastón la absorbe)
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && muevePiedras && puertaArcana.t < 0 && abrePuertas && Math.hypot(pos.x - PLATAFORMA3.x, pos.z - PLATAFORMA3.z) < PLATAFORMA3.r + 0.3 && pos.y > PLATAFORMA3.base && reloj - ultimoAgachado > 1.5) {
      rotular(tactil ? "Agáchate y pulsa ◇." : "Agáchate (C) y pulsa E.", 2.5);
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && muevePiedras && reloj - ultimoAgachado <= 1.5 && puertaArcana.t < 0 && abrePuertas && Math.hypot(pos.x - PLATAFORMA3.x, pos.z - PLATAFORMA3.z) < PLATAFORMA3.r + 0.3 && pos.y > PLATAFORMA3.base) {
      // Abrir la puerta arcana, desde la plataforma: el viento entra por la junta y aparta las dos hojas.
      puertaArcana.t = 0; musica.rocas(0.55); rumbo = Math.atan2(puertaArcana.x - pos.x, puertaArcana.z - pos.z);
      vel.set(0, 0, 0); estado = "empujando"; gesto = 0.9; musica.viento(0.45, 0.7);
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && barre && pos.z < DUNAS2.desde + 1 && pos.z > DUNAS2.hasta - 2 && (agachado || reloj - ultimoAgachado <= 1.5)) {
      // En los pozos de nieve: el barrido descubre las losas del paso firme de delante.
      revelarPaso(pos.z); vel.set(0, 0, 0); estado = "empujando"; gesto = 0.9; musica.viento(0.4, 0.8);
      espiralEn = new THREE.Vector3(pos.x + adelante.x * 3, pos.y + 0.4, pos.z + adelante.z * 3); espiralTam = { r: 2.2, alto: 0.8 }; efectoEspiral = Math.max(efectoEspiral, 1);
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && puzle.cilindroCerca(pos.x, pos.z, adelante)) {
      // Un monolito cubierto de nieve (el que marca la espiral): agachado, el barrido se lleva la nieve y deja ver su runa.
      const c = puzle.cilindroCerca(pos.x, pos.z, adelante);
      if (!barre) rotular("Un monolito cubierto de nieve.\nAprende el barrido en la plataforma.", 3.5);
      else if (!(agachado || reloj - ultimoAgachado <= 1.5)) rotular(tactil ? "Agáchate y pulsa ◇." : "Agáchate (C) y pulsa E.", 3);
      else {
        puzle.barrer(c); musica.rocas(0.35); rumbo = Math.atan2(c.x - pos.x, c.z - pos.z); vel.set(0, 0, 0); estado = "empujando"; gesto = 0.9; musica.viento(0.4, 0.8);
        espiralEn = new THREE.Vector3(c.x, pos.y + 1, c.z); espiralTam = { r: 0.9, alto: 2.4 }; efectoEspiral = Math.max(efectoEspiral, 1);
        if (!avisoCilindros) { avisoCilindros = true; rotular("Cada monolito guarda la runa de una piedra de la columna:\nI, la de arriba; IV, la de abajo.", 6); }
      }
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && giraAspas && aspaCerca()) {
      // El puente de la cueva: E gira el aspa más cercana un tercio de cuarto de vuelta; con las tres alineadas, el puente queda tendido.
      const A = aspaCerca(); A.girando = true; musica.rocas(0.4);   /* (gira mientras mantienes la magia: ver moverMurosYAspas) */ rumbo = Math.atan2(A.x - pos.x, A.z - pos.z); vel.set(0, 0, 0); estado = "empujando"; gesto = 0.5; musica.viento(0.3, 0.95);
      if (!puenteHecho && aspas.every(aspaAlineada)) { puenteHecho = true; musica.especial(); rotular("El puente está tendido.", 3); }
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && giraBloques && puzle.objetivo4(pos.x, pos.z, adelante)) {
      // La columna de cuatro: E gira la piedra marcada; agachado, la marca baja una piedra.
      const c = puzle.col4;
      musica.rocas(); if (agachado || reloj - ultimoAgachado <= 0.3) puzle.bajar4(); else { puzle.girar4(); rumbo = Math.atan2(c.x - pos.x, c.z - pos.z); vel.set(0, 0, 0); estado = "empujando"; gesto = 0.5; musica.viento(0.3, 0.95); }
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && giraBloques && puzle.objetivo(pos.x, pos.z, adelante, agachado || reloj - ultimoAgachado <= 1.5)) {
      // Girar el bloque marcado por la espiral: el de arriba; agachado (o recién agachado), el de abajo.
      const o = puzle.objetivo(pos.x, pos.z, adelante, agachado || reloj - ultimoAgachado <= 1.5), c = o.c;
      puzle.girar(c, o.cual); musica.rocas();
      rumbo = Math.atan2(c.x - pos.x, c.z - pos.z); vel.set(0, 0, 0); estado = "empujando"; gesto = 0.5; musica.viento(0.3, 0.95);
    } else if (pulsada("KeyE", "KeyJ") && enSuelo && muevePiedras && !agachado) {
      // Alzar la roca más cercana: el viento la envuelve y la sostiene delante de Blizzard.
      // Recién aprendido el poder, la que se alza es la marcada por la espiral.
      let elegido = !yaAlzada && rocaMarcada && rocaMarcada.estado === "suelo" && Math.hypot(rocaMarcada.col.x - pos.x, rocaMarcada.col.z - pos.z) < 22 ? rocaMarcada : null, mejor = 2.4;
      for (const p of penascos) {
        if (elegido || p.estado !== "suelo") continue;
        const d = Math.hypot(p.col.x - pos.x, p.col.z - pos.z) - p.col.r;
        if (d < mejor) { mejor = d; elegido = p; }
      }
      // Si no hay ninguna al lado, el viento alcanza una movible que esté a la vista delante (hasta 14 m);
      // la que marca la espiral, aunque esté algo de lado.
      if (!elegido) {
        let lejos = 14;
        for (const p of penascos) {
          if (p.estado !== "suelo" || !p.movible) continue;
          const dx = p.col.x - pos.x, dz = p.col.z - pos.z, d = Math.hypot(dx, dz);
          const delante = (dx * adelante.x + dz * adelante.z) / (d || 1), marcada = p === rocaMarcada;
          if (d < lejos && (delante > 0.64 || (marcada && delante > 0))) { lejos = d; elegido = p; }
        }
      }
      if (elegido && !elegido.movible) { rotular("Demasiado grande.", 2); musica.viento(0.15, 1.3); elegido = null; }
      if (elegido) {
        colisiones.splice(colisiones.indexOf(elegido.col), 1);
        dejarHueco(elegido.g.position.x, elegido.g.position.z, elegido.R);
        elegido.estado = "llevada"; llevando = elegido; musica.rocas(0.35); yaAlzada = true; elegido.rodado = elegido.volcada = 0; elegido.giroY = undefined; elegido.medio = elegido.alto0 / 2 - 0.2; elegido.alto = elegido.alto0;
        rumbo = Math.atan2(elegido.col.x - pos.x, elegido.col.z - pos.z);
        vel.set(0, 0, 0); estado = "empujando"; gesto = 0.7;
        musica.viento(0.4, 0.8);
      }
    }
    if (pulsada("KeyE", "KeyJ") && !enSuelo && tieneBaston && !impulsoUsado && (!enZonaCapa() || capaE.e >= 1)) { if (enZonaCapa()) capaE.e -= 1;   /* (en la zona nueva, el salto mágico gasta una muesca) */
      vel.y = Math.max(vel.y, 0) * 0.5 + V_IMPULSO; impulsoUsado = true; efectoEspiral = 0.8; estelaT = 0.7; musica.viento(0.3, 1.25); musica.impulso();
    }
    planeando = planea && !enSuelo && impulsoUsado && vel.y < 0.6 && !rescate && (tecla("KeyE") || tecla("KeyJ")) && (!enZonaCapa() || capaE.e > 0.02); if (planeando && enZonaCapa()) capaE.e = Math.max(0, capaE.e - dt * 0.3);   /* (planear gasta capa) */
    if (enZonaCapa() && enSuelo && !planeando) capaE.e = Math.min(capaE.max, capaE.e + dt * 0.9); capaE.u.value.set(enZonaCapa() ? capaE.max : 0, capaE.e, reloj);   /* (planear: tras el salto mágico, manteniendo el botón, el bastón en alto y se baja despacio) */
    if (planeando) { vel.y = Math.max(vel.y, -1.4); const hs = Math.hypot(vel.x, vel.z), fx = Math.sin(rumbo), fz = Math.cos(rumbo); if (hs < 6) { vel.x += fx * (6 - hs) * Math.min(1, dt * 3); vel.z += fz * (6 - hs) * Math.min(1, dt * 3); } }

    const xAntes = pos.x, zAntes = pos.z;
    moverHorizontal(vel.x * dt, vel.z * dt);
    // Pasos estrechos (saltos, pasos bajos, la puerta): no frena en seco (parecía un choque raro); al acercarse
    // lo va llevando hacia el hueco y, si aun así llega desviado, lo encaja en el borde del paso sin pararlo.
    for (const R of RETENCIONES) { const cx = caminoX(R.z) + (R.dx || 0), dz = Math.abs(pos.z - R.z), d = pos.x - cx;
      if (Math.abs(d) > 40) continue;
      if (dz < R.m + 3 && dz >= R.m && Math.abs(d) > R.hw - 0.2 && Math.hypot(vel.x, vel.z) > 0.3) pos.x -= Math.sign(d) * Math.min(Math.abs(d) - (R.hw - 0.2), dt * 2.2);   // (lo acerca al hueco)
      if (retenido(pos.x, pos.z) && !retenido(xAntes, zAntes) && dz < R.m) { pos.x = cx + Math.sign(d) * (R.hw - 0.02); vel.x *= 0.3; retencion = 1; } }
    if (retenido(pos.x, pos.z) && !retenido(xAntes, zAntes)) { pos.x = xAntes; pos.z = zAntes; vel.x = vel.z = 0; retencion = 1; }   // (por si acaso)
    vel.y -= GRAVEDAD * dt;
    pos.y += vel.y * dt;
    const s = sueloEn(pos.x, pos.z, pos.y); sobreAntes = s.sobre;
    if (enSuelo && s.h - pos.y > 0.25 && s.h - pos.y <= PASO) {
      // Subida: cuanto más alto el escalón, más dura y más se levantan las piernas. En una escalera (escalones
      // seguidos) no se repite el gesto: el cuerpo sube suave y continuo.
      const seguido = reloj - ultimoEscalon < 0.75; ultimoEscalon = reloj;
      if (!seguido && s.h - pos.y > 0.33) {
      escalonAlto = s.h - pos.y; escalonDura = 0.3 + escalonAlto * 0.6; escalon = escalonDura; escalonDesde = alturaVisual = pos.y; }
    }
    if (pos.y <= s.h) { pos.y = s.h; vel.y = 0; enSuelo = true; }
    else if (enSuelo && vel.y <= 0 && pos.y - s.h < 0.45) { pos.y = s.h; vel.y = 0; }    // bajando una pendiente o un escalón bajo: pegado al suelo
    else enSuelo = pos.y - s.h < 0.05 && vel.y <= 0;

    if (pos.y < -3) empezarRescate();

    // Punto seguro para el rescate.
    seguroReloj += dt;
    if (enSuelo && seguroReloj > 0.3 && !simaCueva(pos.z) && !simaCueva(pos.z + 3) && !simaCueva(pos.z - 3) && !POZOS_HEX.some(P => Math.hypot(pos.x - P.x, pos.z - P.z) < P.ro + 2.5) && Math.abs(pos.z - grietaZ(pos.x)) > grietaMedia(pos.x) + 3 && !(pos.z < PRECIPICIO.desde + 3 && pos.z > PRECIPICIO.hasta - 1) && !(pos.z < PUENTE.desde + 3 && pos.z > PUENTE.hasta - 1) && !(pos.z < ZANJA.desde + 3 && pos.z > ZANJA.hasta - 1) && !(pos.z < QUIEBRA.desde + 3 && pos.z > QUIEBRA.hasta - 1) && !(pos.z < QUIEBRA2.desde + 3 && pos.z > QUIEBRA2.hasta - 1) && ![GRIETA_C1, ESCALERA, GRIETA_C2, SIMA4, GRIETA_D, GRIETA_D2].some(A => pos.z < A.desde + 3 && pos.z > A.hasta - 1) && !ARENAS.some(A => Math.abs(pos.z - A.z) < A.largo / 2 + 2) && !pozoEn(pos.x, pos.z, 1.2) && c.d < ANCHO_CAMINO) { seguro.copy(pos); seguroReloj = 0; }

    // Recoger el bastón.
    if (!tieneBaston && enSuelo && s.sobre === PLATAFORMA && Math.hypot(pos.x - PLATAFORMA.x, pos.z - PLATAFORMA.z) < 3.9) {
      // Antes de llamar al bastón hay que trazar la espiral.
      estado = "trazando"; arrodillado = 0; vel.set(0, 0, 0);
      trazo.empezar("giro", () => { estado = "llamando"; arrodillado = 0; });   // (la runa del rombo con travesaño)
      ladoLlamada = elegirLado();
      musica.viento(0.2, 1);
      rumbo = Math.atan2(PLATAFORMA.x - pos.x, PLATAFORMA.z - pos.z) || rumbo;
    }

    if (muevePiedras && !abrePuertas && enSuelo && s.sobre === PLATAFORMA3 && Math.hypot(pos.x - PLATAFORMA3.x, pos.z - PLATAFORMA3.z) < 2.4 && estado === "juego" && chispasListas(1)) {
      // Tercera plataforma: la runa de los dos rombos, la de la puerta.
      estado = "trazando"; arrodillado = 0; vel.set(0, 0, 0);
      ladoLlamada = elegirLado();
      trazo.empezar("puerta", () => { estado = "despertando"; arrodillado = 0; orbitaT = 0; aprende = "puerta"; });
      musica.viento(0.3, 0.8);
    }
    if (tieneBaston && !giraBloques && enSuelo && s.sobre === PLATAFORMA4 && Math.hypot(pos.x - PLATAFORMA4.x, pos.z - PLATAFORMA4.z) < 2.4 && estado === "juego" && chispasListas(2)) {
      // Cuarta plataforma: la runa del giro, la de las columnas.
      estado = "trazando"; arrodillado = 0; vel.set(0, 0, 0);
      ladoLlamada = elegirLado();
      trazo.empezar("espiral", () => { estado = "despertando"; arrodillado = 0; orbitaT = 0; aprende = "giro"; });   // la espiral: girar
      musica.viento(0.3, 0.85);
    }
    if (giraBloques && !avisoCol4 && pos.z < COLUMNA4_Z + 6 && puzle.col4.t < 0) { avisoCol4 = true; rotular(tactil ? "◇ gira la piedra marcada.\nAgachado, ◇ baja la marca." : "E gira la piedra marcada.\nAgachado (C) y E, la marca baja.", 6); }
    if (onda && !giraAspas && enSuelo && s.sobre === PLATAFORMA7 && Math.hypot(pos.x - PLATAFORMA7.x, pos.z - PLATAFORMA7.z) < PLATAFORMA7.r * 0.6 && estado === "juego" && chispasListas(5) && (golemP7.caido || !gGolemAnim)) {   /* (antes, el gólem que guarda la plataforma tiene que caer al vacío) */
      // Séptima plataforma, en la cueva: la runa del aspa (girar las aspas y tender el puente).
      estado = "trazando"; arrodillado = 0; vel.set(0, 0, 0);
      ladoLlamada = elegirLado();
      trazo.empezar("aspa", () => { estado = "despertando"; arrodillado = 0; orbitaT = 0; aprende = "aspa"; });
      musica.viento(0.3, 0.85);
    }
    if (barre && !onda && enSuelo && s.sobre === PLATAFORMA6 && Math.hypot(pos.x - PLATAFORMA6.x, pos.z - PLATAFORMA6.z) < 2.4 && estado === "juego" && chispasListas(4)) {
      // Sexta plataforma: la runa de la onda (cargar la magia y soltarla en una gran espiral).
      estado = "trazando"; arrodillado = 0; vel.set(0, 0, 0);
      ladoLlamada = elegirLado();
      trazo.empezar("onda", () => { estado = "despertando"; arrodillado = 0; orbitaT = 0; aprende = "onda"; });
      musica.viento(0.3, 0.85);
    }
    if (giraBloques && !barre && enSuelo && s.sobre === PLATAFORMA5 && Math.hypot(pos.x - PLATAFORMA5.x, pos.z - PLATAFORMA5.z) < 2.4 && estado === "juego" && chispasListas(3)) {
      // Quinta plataforma: la runa de los dos cheurones, la del barrido (el viento que quita la nieve).
      estado = "trazando"; arrodillado = 0; vel.set(0, 0, 0);
      ladoLlamada = elegirLado();
      trazo.empezar("barrido", () => { estado = "despertando"; arrodillado = 0; orbitaT = 0; aprende = "barrido"; });
      musica.viento(0.3, 0.85);
    }
    if (!avisoPuzle && pos.z < PUZLE_Z + 9 && !puzle.resuelto) { avisoPuzle = true; rotular(giraBloques ? "Pon las runas como las viste\nen el camino, en orden." : "Columnas de runas.\nVuelve a la plataforma.", 4); }
    if (tieneBaston && !muevePiedras && enSuelo && s.sobre === PLATAFORMA2 && Math.hypot(pos.x - PLATAFORMA2.x, pos.z - PLATAFORMA2.z) < 2.6 && estado === "juego" && chispasListas(0)) {
      estado = "trazando"; arrodillado = 0; vel.set(0, 0, 0);
      ladoLlamada = elegirLado();
      trazo.empezar("runa", () => { estado = "despertando"; arrodillado = 0; orbitaT = 0; aprende = "piedras"; });
      musica.viento(0.3, 0.9);
    }
    { const d = ui.querySelector("#desarrollo"), ver = !!golemP7.caido; if (d.hidden === ver) d.hidden = !ver; }   // (solo una vez vencido el gólem de la plataforma: lo que sigue, a medio hacer)
    if (avisoCamara && reloj > avisoCamara) { avisoCamara = 0; rotular(tactil ? "Desliza a los lados la bola de salto\npara girar la cámara." : "V y B giran la cámara.", 4); }
    if (!avisoPuente && pos.z < PUENTE.desde + 6) { avisoPuente = true; rotular("Cruza por las pilastras.", 3); }
    if (!avisoSalto && pos.z < ZONA_PILASTRAS[0] + 4) { avisoSalto = true; rotular(tactil ? "Desliza arriba para saltar." : "Salta con Espacio.", 3); }
    for (const a of AVISOS_TUNEL) if (!a.visto && pos.z < a.z) { a.visto = true; rotular(tactil && a.tactil ? a.tactil : a.texto, 3.5); }
    if (!avisoAgacharse && pos.z < ZONA_AGACHARSE[0] + 3.5) { avisoAgacharse = true; rotular(tactil ? "Desliza abajo para agacharte." : "Agáchate con C.", 3); }
    if (!avisoAlza && !tieneBaston && pos.z < PUENTE.hasta - 3) { avisoAlza = true; rotular("Algo se alza a lo lejos.", 4); }
    if (!avisoPenascos && pos.z < DESFILADERO.desde + 2 && penascos.some(p => p.estado === "suelo")) {
      avisoPenascos = true;
      rotular(muevePiedras ? "Rocas en el paso. Apártalas." : "Rocas en el paso. Vuelve a la plataforma.", 4);
    }
    if (!avisoGrieta && pos.z < GRIETA.z + 14 && tieneBaston) { avisoGrieta = true; rotular("Una grieta. Corre, salta y usa el viento.", 4); }
    if (!avisoRellano && pos.z < RELLANO.z + 8 && pos.z > RELLANO.z) { avisoRellano = true; rotular("Muy alto. Usa el viento.", 3); }
    if (!finMostrado && pos.z < FIN_Z && pos.y > RELLANO.alto - 1) { finMostrado = true; estado = "fin"; rotular("Continuará…", 10); }
    if (!ZONA_NUEVA && pos.z < FIN_Z - 1.5 && !window.BLIZZARD_EDITOR) { pos.z = FIN_Z - 1.5; if (vel.z < 0) vel.z = 0; }   /* (y no se puede seguir más allá) */

    // Orientación y huellas.
    const v = Math.hypot(vel.x, vel.z);
    if (v > 0.3) rumbo = lerpAngulo(rumbo, Math.atan2(vel.x, vel.z), 1 - Math.exp(-dt * (resbala ? 3 : 10)));
    if (resbala && v > 0.3) rumbo += (Math.sin(reloj * 0.8) + 0.5 * Math.sin(reloj * 1.9 + 1)) * 0.35 * dt;   // (y gira un poco, solo)
    fase += v * dt * 2.4;
    if (enSuelo && v > 0.4 && (!s.sobre || nieveViva) && Math.floor(fase / Math.PI) !== ultimoPaso) {
      ultimoPaso = Math.floor(fase / Math.PI);
      const lado = ultimoPaso % 2 ? 0.13 : -0.13;
      if (nieveViva) nieveViva.huella(pos.x + Math.cos(rumbo) * lado, pos.z - Math.sin(rumbo) * lado, rumbo); else if (pos.z > HIELO.desde + 5) huellas(   /* (en la zona de hielo y la cueva, sin estas huellas: se veían como manchas; allí marca la propia nieve) */pos.x + Math.cos(rumbo) * lado, pos.z - Math.sin(rumbo) * lado, rumbo);
    }
    animar(dt, v, agachado);
  }
  pulsadas.clear();

  // Física sencilla de las rocas. Solo descansan en el suelo: la que cae sobre otra se apoya en su
  // canto, resbala hacia fuera inclinándose, cae al suelo y rueda un poco hasta asentarse en una cara.
  // La roca de debajo más metida bajo p: hacia dónde sale p y a qué altura queda el canto que la sostiene.
  function cantoDebajo(p) {
    let mejor = null;
    for (const q of penascos) {
      if (q === p || q.estado !== "suelo") continue;
      const dx = p.g.position.x - q.g.position.x, dz = p.g.position.z - q.g.position.z, d = Math.hypot(dx, dz), lim = (p.R + q.R) * 0.92;
      if (d >= lim) continue;
      const f = d / lim, alto = q.g.position.y - q.medio + q.alto * (1 - 0.85 * f * f);
      if (!mejor || alto > mejor.alto) mejor = { alto, pendiente: Math.max(0.5, 1.7 * q.alto * f / lim), x: d > 1e-3 ? dx / d : Math.cos(p.R * 9), z: d > 1e-3 ? dz / d : Math.sin(p.R * 9) };
    }
    return mejor;
  }
  // Rocas movidas por el viento: la llevada flota delante de Blizzard, envuelta en la espiral;
  // la soltada cae y vuelve a ser un obstáculo donde quede.
  espiralTam = null; if (!llevando && estado !== "llamando") espiralEn = null;
  // Ya cerca, y mientras se traza, el viento ya ronda el bastón clavado en la piedra.
  // (la espiral del bastón es la propia guía al llegar: no aparece hasta que la guía se funde en ella)
  if (!tieneBaston && !bastonEnMano && !rescate && !llevando && estado !== "llamando" && (guia.fin > 0 || estado === "trazando") && Math.hypot(baston.position.x - pos.x, baston.position.z - pos.z) < 18) {
    espiralEn = _espBaston.copy(baston.position); espiralEn.y += 0.25;
    efectoEspiral = Math.max(efectoEspiral, estado === "trazando" ? 1 : 0.7 * Math.max(guia.fin, estado === "trazando" ? 1 : 0));
  }
  for (const p of penascos) {
    if (p.estado === "llevada") {
      const delante = new THREE.Vector3(Math.sin(rumbo), 0, Math.cos(rumbo));
      const hx = pos.x + delante.x * (1.2 + p.R + 0.4), hz = pos.z + delante.z * (1.2 + p.R + 0.4);
      const hy = Math.max(alturaSuelo(hx, hz), pos.y) + p.medio + 0.9 + Math.sin(reloj * 2.2) * 0.12;
      // No atraviesa nada: se aparta de paredes y rocas más altas que su base.
      // Se resuelve sobre el paso de este fotograma (no sobre el destino), para no cruzar al otro lado.
      p.g.position.lerp(_v2.set(hx, hy, hz), 1 - Math.exp(-dt * 5));
      let tx = p.g.position.x, tz = p.g.position.z, apartaX = 0, apartaZ = 0;
      for (let vuelta = 0; vuelta < 3; vuelta++) for (const c of colisiones) {
        if (c.rampa || c.soloSuelo || c.techo <= p.g.position.y - p.medio + 0.2) continue;
        const r = (c.borde ? radioBorde(c, tx, tz) : c.r) + p.R * 0.85, dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
        if (d < r && d > 1e-3) { tx = c.x + dx / d * r; tz = c.z + dz / d * r; apartaX += dx / d; apartaZ += dz / d; }
      }
      p.g.position.x = tx; p.g.position.z = tz;
      // Gira despacio en la espiral; al rozar algo se ladea apartándose. Si venía volcada, se endereza.
      p.giroY = (p.giroY ?? p.g.rotation.y) + dt * 0.6;
      const al = Math.hypot(apartaX, apartaZ), ladeo = al > 0 ? 0.28 : 0;
      p.ladeoX = lerp(p.ladeoX || 0, al > 0 ? apartaZ / al * ladeo : 0, 1 - Math.exp(-dt * 6));
      p.ladeoZ = lerp(p.ladeoZ || 0, al > 0 ? -apartaX / al * ladeo : 0, 1 - Math.exp(-dt * 6));
      _eRoca.set(Math.sin(reloj * 1.3) * 0.08 + p.ladeoX, p.giroY, p.ladeoZ, "YXZ");
      p.g.quaternion.slerp(_qRoca.setFromEuler(_eRoca), 1 - Math.exp(-dt * 4));
      p.vx = p.vz = 0;
      espiralEn = p.g.position; espiralTam = { r: p.R * 1.25, alto: p.alto * 1.2 };
      efectoEspiral = Math.max(efectoEspiral, 1);
    } else if (p.estado === "suelo" && p.g.position.y - p.medio > alturaSuelo(p.g.position.x, p.g.position.z) + 0.15) {
      // Se le ha quitado lo que tenía debajo: cae.
      colisiones.splice(colisiones.indexOf(p.col), 1); p.estado = "cayendo"; p.vy = 0;
    } else if (p.estado === "cayendo") {
      const g = p.g.position, rapidez = Math.hypot(p.vx, p.vz);
      if (rapidez > 4) { p.vx *= 4 / rapidez; p.vz *= 4 / rapidez; }
      p.vy -= GRAVEDAD * dt; g.y += p.vy * dt;
      // Avance horizontal, sin meterse en paredes ni en rocas fijas más altas que su base.
      const nx = g.x + p.vx * dt, nz = g.z + p.vz * dt;
      const choca = colisiones.find(c => { if (c.rampa || c.deRoca || c.techo <= g.y - p.medio + 0.3) return false; const d = Math.hypot(nx - c.x, nz - c.z); return d < (c.borde ? radioBorde(c, nx, nz) : c.r) + p.R * 0.8 && d < Math.hypot(g.x - c.x, g.z - c.z); });
      if (choca) {
        // Contra una pared: pierde lo que iba hacia ella y sigue a lo largo, hacia el lado al que ya iba.
        const ex = g.x - choca.x, ez = g.z - choca.z, l = Math.hypot(ex, ez) || 1, n = { x: ex / l, z: ez / l };
        const vn = p.vx * n.x + p.vz * n.z, lado = (p.vx * -n.z + p.vz * n.x) >= 0 ? 1 : -1;
        if (vn < 0) { p.vx -= vn * n.x; p.vz -= vn * n.z; }
        if (p.enCanto) { p.vx += -n.z * lado * dt * GRAVEDAD * 0.45; p.vz += n.x * lado * dt * GRAVEDAD * 0.45; }
      } else { g.x = nx; g.z = nz; }
      p.medio = medioDe(p);
      const suelo = alturaSuelo(g.x, g.z) + p.medio, canto = cantoDebajo(p);
      if (canto && g.y - p.medio <= canto.alto) {
        // Sobre el canto de otra roca: no se queda, resbala hacia fuera y se inclina con la pendiente.
        g.y = canto.alto + p.medio; p.vy = 0;
        if (!p.enCanto) { p.enCanto = true; fijarEje(p, canto.x, canto.z); }
        const a = GRAVEDAD * clamp(canto.pendiente, 0.5, 1.5) * 0.45;
        p.vx += canto.x * a * dt; p.vz += canto.z * a * dt;
        rodar(p, (Math.min(0.75, Math.atan(canto.pendiente)) - p.rodado) * (1 - Math.exp(-dt * 6)));
      } else if (g.y <= suelo) {
        g.y = suelo; p.enCanto = false;
        const v = Math.hypot(p.vx, p.vz);
        if (p.vy < -1 && v > 0.3) { p.vx *= 1.1; p.vz *= 1.1; }   // al dar en el suelo, sigue rodando
        p.vy = 0;
        // Rueda sobre el suelo con rozamiento; al frenar vuelca sobre la cara más cercana y para.
        const fr = Math.max(0, v - 2.6 * dt), k = v > 1e-3 ? fr / v : 0;
        p.vx *= k; p.vz *= k;
        if (fr > 0.35) rodar(p, fr / Math.max(0.6, p.R) * dt);
        else {
          const cara = Math.round(p.rodado / (Math.PI / 2)) * (Math.PI / 2), falta = cara - p.rodado;
          rodar(p, falta * (1 - Math.exp(-dt * 7)));
          if (Math.abs(falta) < 0.02 && fr < 0.05) {
            p.vx = p.vz = 0; p.estado = "suelo"; musica.rocas(0.5); p.medio = medioDe(p); p.alto = 2 * (p.medio + 0.2);
            Object.assign(p.col, { x: g.x, z: g.z, techo: suelo - p.medio + p.alto + 1.6 });
            colisiones.push(p.col);
          }
        }
      }
    }
  }

  // Al aprender a mover piedras (en cuanto alza el brazo) la espiral marca la roca movible de delante, hasta alzar una.
  const alzaBrazo = estado === "despertando" && aprende === "piedras" && arrodillado > 0.5;
  if ((alzaBrazo || muevePiedras && estado === "juego") && !yaAlzada && !llevando && !rescate) {
    let marca = null, mejor = 25;
    // La de delante: la movible más cercana a la salida del anillo, la que hay que apartar para seguir.
    const sx = PLATAFORMA2.x, sz = PLATAFORMA2.z - ANILLO_R;
    for (const p of penascos) { const d = Math.hypot(p.g.position.x - sx, p.g.position.z - sz); if (p.movible && p.estado === "suelo" && d < mejor) { mejor = d; marca = p; } }
    rocaMarcada = marca;
    if (marca) { espiralEn = marca.g.position; espiralTam = { r: marca.R * 1.25, alto: marca.alto * 1.1 }; efectoEspiral = Math.max(efectoEspiral, 0.75); }
  }
  // Con el poder de girar, la espiral marca el bloque de la columna a la que se apunta (agachado, el de abajo).
  if (giraBloques && (estado === "juego" || estado === "empujando") && !llevando && !rescate && Math.abs(pos.z - PUZLE_Z) < 16) {
    const o = puzle.objetivo(pos.x, pos.z, adelante, agachadoAhora);
    if (o) { espiralEn = o.centro; espiralTam = { r: 1.9, alto: 2.3 }; efectoEspiral = Math.max(efectoEspiral, 0.7); }
  }
  if (barre && (estado === "juego" || estado === "empujando") && !llevando && !rescate && Math.abs(pos.z - PLATAFORMA5.z) < 12) {
    const c = puzle.cilindroCerca(pos.x, pos.z, adelante);
    if (c) { espiralEn = _espMono.set(c.x, c.g.position.y + 1.2, c.z); espiralTam = { r: 1.7, alto: 3.0 }; efectoEspiral = Math.max(efectoEspiral, 0.7); }
  }
  if (giraBloques && (estado === "juego" || estado === "empujando") && !llevando && !rescate && Math.abs(pos.z - COLUMNA4_Z) < 12) {
    const o = puzle.objetivo4(pos.x, pos.z, adelante);
    if (o) { espiralEn = o.centro; espiralTam = { r: 1.9, alto: 2.3 }; efectoEspiral = Math.max(efectoEspiral, 0.7); }
  }
  // La nieve que se hunde: al pisarla, Blizzard se va hundiendo en espiral; si no salta a tiempo, el viento
  // lo devuelve al último sitio seguro (como al caer por un precipicio).
  if (estado === "juego" && !rescate && enSuelo && enArena(pos.x, pos.z)) {
    hundimiento += dt * 1.25;
    espiralEn = _espArena.set(pos.x, pos.y + 0.5 - hundimiento * 0.4, pos.z); espiralTam = { r: 0.75 + hundimiento * 0.2, alto: 0.7 }; efectoEspiral = Math.max(efectoEspiral, 1);
    if (hundimiento > 1.35) { hundimiento = 0; empezarRescate(); }
  } else hundimiento = Math.max(0, hundimiento - dt * 4);
  blizzard.position.copy(pos);
  uPies.value.copy(pos);
  if (hundimiento > 0) blizzard.position.y -= hundimiento;
  { const k = enSuelo && !PLATAFORMAS.some(P => Math.hypot(pos.x - P.x, pos.z - P.z) < P.r + 0.5) ? suave(HIELO.hasta + 2, HIELO.hasta - 6, pos.z) * suave(-1531, -1523, pos.z) : 0; hundePaso = lerp(hundePaso, k, 1 - Math.exp(-dt * 4)); blizzard.position.y -= 0.07 * hundePaso; }   /* (poco: bajo la nieve translúcida, las piernas se veían como fantasmas) */   /* (en el paso y la cueva, los pies se hunden en la nieve: apenas se ven) */
  // Al subir un escalón el cuerpo no salta de golpe: sube en un instante corto con la rodilla alta.
  if (escalon > 0) {
    escalon = Math.max(0, escalon - dt);
    const t = 1 - escalon / escalonDura;
    alturaVisual = lerp(escalonDesde, pos.y, suave(0.12, 0.8, t)); blizzard.position.y = alturaVisual;
  }
  // La altura que se ve sigue a la real con suavidad (escaleras, piedras y suelos a saltos: sin tirones).
  blizzard.position.y += apoyo.actualizar(dt);   /* (los pies, en la piedra o la nieve que se ve) */
  if (yVis === null || !enSuelo || rescate || Math.abs(blizzard.position.y - yVis) > 1.4) yVis = blizzard.position.y;
  else { yVis = lerp(yVis, blizzard.position.y, 1 - Math.exp(-dt * 11)); blizzard.position.y = yVis; }
  blizzard.rotation.y = arrastre > 0 ? Math.PI : rumbo;   // (arrastrado por la bola: de espaldas)
  huellas.actualizar();
  pisarVentisqueros(dt); if (nieveViva) nieveViva.actualizar(dt);

  { const sueloP = alturaSuelo(pos.x, pos.z), alto = Math.max(0, pos.y - sueloP), k = clamp(1 - alto / 2.5, 0, 1);
    sombraPies.position.set(pos.x, sueloP + 0.03, pos.z); sombraPies.rotation.z = rumbo; sombraPies.scale.set((0.5 + 0.3 * (1 - k)), (0.85 + 0.4 * (1 - k)), 1); sombraPies.material.opacity = k * 0.8; }
  if (estado !== "juego" && estado !== "fin") animar(dt, 0, false);
  colocarBaston(dt, Math.hypot(vel.x, vel.z));
  if (capaTela) {
    // Viento: el de la llanura (de lado) más el del límite del mundo; la carrera la echa atrás sola.
    const cv = enRecorrido(pos.x, pos.z);
    // Y siempre algo hacia atrás y a un lado, para que se separe del cuerpo y ondee.
    const atrasX = -Math.sin(rumbo), atrasZ = -Math.cos(rumbo);
    const vuelo = 7 + Math.hypot(vel.x, vel.z) * 5 + (enSuelo ? 0 : 14);      // más atrás al moverse y aún más al saltar
    const sube = 4 + Math.hypot(vel.x, vel.z) * 3.2 + (enSuelo ? 0 : 9);      // se levanta por detrás al correr y más al saltar
    const vH = suave(HIELO.desde + 25, HIELO.desde - 5, pos.z) * (pos.z > HIELO.hasta - 30 ? 1 : 0) * (3.2 + 2.8 * Math.sin(reloj * 2.3) * Math.sin(reloj * 0.7));   /* (en el hielo, viento fuerte a rachas) */
    capaTela.actualizar(dt, { x: -2.2 - vH - cv.nx * rachaViento * 7 + Math.sin(reloj * 0.4) * 0.8 + atrasX * vuelo, z: 0.5 - cv.nz * rachaViento * 7 + atrasZ * vuelo, y: sube, alzado: enSuelo ? clamp(Math.hypot(vel.x, vel.z) / 10, 0, 0.3) : 0.7 }, pos.y);
  }
  if (estado === "intro" || estado === "portada") { yawCamara = Math.atan2(-c.fx, -c.fz); }

  // Cámara: detrás y algo por encima, mirando un poco por delante del personaje.
  // Plano cercano: tras unos segundos quieto, o al llamar al bastón, la cámara se acerca.
  quietoDesde = Math.hypot(vel.x, vel.z) < 0.2 && enSuelo ? quietoDesde + dt : 0;
  // Sobre una plataforma (y hasta salir de ella) la cámara no se acerca: se queda lejos.
  const sobrePlat = PLATAFORMAS.some(P => Math.hypot(pos.x - P.x, pos.z - P.z) < P.r + 1.2);
  enPlat = lerp(enPlat, sobrePlat ? 1 : 0, 1 - Math.exp(-dt * 1.5));
  const quiereCerca = !sobrePlat && (estado === "llamando" || estado === "despertando" || estado === "trazando" || (estado === "juego" && quietoDesde > 2.5)) ? 1 : 0;
  cerca = lerp(cerca, quiereCerca, 1 - Math.exp(-dt * (quiereCerca ? 0.8 : 2.5)));
  // En el túnel de los arcos, plano bajo que mira hacia arriba y a lo lejos (como en la lámina de los
  // arcos): los arcos enmarcan el paso y se ven los siguientes en la niebla.
  enTunel = lerp(enTunel, suave(ARCOS.desde + 6, ARCOS.desde - 1, pos.z) * suave(ARCOS.hasta - 12, ARCOS.hasta - 2, pos.z), 1 - Math.exp(-dt * 1.5));
  // Junto a la tercera plataforma y la puerta, la cámara se aleja para ver la puerta entera; luego vuelve.
  anteLaPuerta = lerp(anteLaPuerta, puertaArcana.t < 1 ? suave(PLATAFORMA3.z + 12, PLATAFORMA3.z + 4, pos.z) * suave(PUERTA_ARCANA_Z - 1, PUERTA_ARCANA_Z + 4, pos.z) : 0, 1 - Math.exp(-dt * 1.5));
  const ojo = new THREE.Vector3().copy(pos).addScaledVector(adelante, -lerp(lerp(lerp(lerp(7.2, 6.2, enTunel), 9.5, enPlat), 11, anteLaPuerta), 3.6, cerca)).add(new THREE.Vector3(0, lerp(lerp(lerp(lerp(3.6, 1.9, enTunel), 2.8, enPlat), 3.4, anteLaPuerta), 1.7, cerca), 0));
  // Girada a mano, si las paredes (desfiladeros) o el terreno la tapan, la cámara se acerca a Blizzard.
  if (Math.abs(giroCam) > 0.05) {
    const anchoPaso = z => z < CANON2.desde + 2 && z > CANON2.hasta - 2 ? anchoC2(z) - 0.9 : z < CANON_DESDE + 1 && z > DESFILADERO.hasta - 1 ? anchoCanon(z) - 0.9 : z < ARCOS.desde + 2 && z > ARCOS.hasta - 2 ? 7 : Infinity;
    const d = _camD.copy(ojo).sub(pos);
    for (let k = 1; k > 0.3; k -= 0.07) {
      const q = _camQ.copy(pos).addScaledVector(d, k);
      if (Math.abs(q.x - caminoX(q.z)) <= anchoPaso(q.z) && alturaTerreno(q.x, q.z) < q.y - 0.7) { ojo.copy(q); break; }
      if (k - 0.07 <= 0.3) ojo.copy(q);
    }
  }
  // Que no se pierda a Blizzard tras una roca, una puerta o una pieza alta: si algo se interpone entre los dos
  // (girada a mano, o con la cámara metida dentro de algo), la cámara se acerca hasta quedar delante.
  { const cabeza = _camQ.set(pos.x, pos.y + 1.4, pos.z), d = _camD.copy(ojo).sub(cabeza), L2 = d.x * d.x + d.z * d.z;
    const dentro = colsEn(pos.x, pos.z).some(c => !c.rampa && c.bajo === undefined && c.techo > ojo.y - 0.3 && Math.hypot(ojo.x - c.x, ojo.z - c.z) < c.r + 0.3);
    if ((Math.abs(giroCam) > 0.05 || dentro || orbitaT >= 0) && L2 > 0.01) {   /* (también en la vuelta tras la runa: tan lejos como deje el entorno, sin que nada tape) */ let tMin = 1;
      for (const c of colsEn(pos.x, pos.z)) { if (c.rampa || c.soloSuelo || c.bajo !== undefined) continue; const fx = cabeza.x - c.x, fz = cabeza.z - c.z, R = c.r + 0.35;
        if (fx * fx + fz * fz < R * R) continue;   // (si Blizzard está junto a ella, no cuenta)
        const bq = 2 * (fx * d.x + fz * d.z), cq = fx * fx + fz * fz - R * R, disc = bq * bq - 4 * L2 * cq; if (disc < 0) continue;
        const t = (-bq - Math.sqrt(disc)) / (2 * L2); if (t > 0 && t < tMin && c.techo > cabeza.y + d.y * t - 0.2) tMin = t; }
      if (tMin < 1) ojo.copy(cabeza).addScaledVector(d, Math.max(0.22, tMin - 0.06)); } }
  // Que la cámara no quede dentro de una pilastra de techo bajo: si cae en una, sube por encima.
  for (const c of colsEn(pos.x, pos.z)) if (c.bajo !== undefined && !c.soloSuelo && ojo.y > c.bajo - 0.5 && ojo.y < c.techo + 0.5 && Math.hypot(ojo.x - c.x, ojo.z - c.z) < c.r + 0.9) ojo.y = c.techo + 1.4;
  const mira = new THREE.Vector3().copy(pos).addScaledVector(adelante, lerp(lerp(4, 10, enTunel), 1.5, cerca)).add(new THREE.Vector3(0, lerp(lerp(1.1, 3.4, enTunel), 1.2, cerca), 0));
  // Los metros antes de llegar a una plataforma (viniendo hacia ella), la cámara sube: cenital, ladeada; al pisarla, vuelve.
  { let k = 0; for (const P of PLATAFORMAS) { if (pos.z < P.z + P.r * 0.5) continue; const d = Math.hypot(pos.x - P.x, pos.z - P.z) - P.r; k = Math.max(k, suave(16, 9, d) * suave(0.4, 3, d)); }
    antePlat = lerp(antePlat, estado === "juego" && Math.abs(giroCam) < 0.05 ? k : 0, 1 - Math.exp(-dt * 1.2));
    if (antePlat > 0.001) { const der = _camD.set(-adelante.z, 0, adelante.x); _camQ.copy(pos).addScaledVector(adelante, -4.2).addScaledVector(der, 3.4).add(_ejeArriba.set(0, 11.5, 0)); ojo.lerp(_camQ, antePlat); mira.lerp(_camQ.copy(pos).addScaledVector(adelante, 1.6).add(_ejeArriba.set(0, 0.6, 0)), antePlat); } }
  // Cerca del bastón (aún sin cogerlo) la cámara lo encuadra junto a Blizzard.
  const haciaBaston = !tieneBaston && estado === "juego" ? suave(10, 5, Math.hypot(pos.x - PLATAFORMA.x, pos.z - PLATAFORMA.z)) : 0;
  if (haciaBaston > 0) mira.lerp(new THREE.Vector3().copy(baston.position).add(new THREE.Vector3(0, 1.2, 0)), haciaBaston * 0.6);
  if (estado === "portada" || estado === "intro") {
    // Toma inicial: la cámara avanza sola entre la niebla, por detrás de Blizzard, hasta
    // quedar en su posición de juego a su espalda.
    const t = estado === "portada" ? 0 : tIntro, k = suave(0, INTRO_DURA, t);
    camara.position.copy(pos).addScaledVector(adelante, -lerp(36, 7.2, k));
    camara.position.y = pos.y + lerp(1.4, 3.6, k);
    camara.lookAt(new THREE.Vector3().lerpVectors(new THREE.Vector3().copy(pos).add(new THREE.Vector3(0, 1.2, 0)), mira, k));
    scene.fog.near = 2; scene.fog.far = NIEBLA_LEJOS;
  } else if (estado === "llamando" || estado === "despertando" || estado === "trazando") {
    // Plano completamente lateral del gesto, desde el lado sin piedras delante. En móvil la
    // pantalla es estrecha y el bastón se salía de plano: tres cuartos desde atrás, más lejos.
    // En la sala de la segunda plataforma, el anillo de rocas taparía: plano alto desde atrás.
    if (!tieneBaston && !bastonEnMano) {
      // En la primera plataforma: Blizzard y el bastón en el mismo plano, desde un lado y algo atrás.
      const medio = new THREE.Vector3().copy(pos).lerp(baston.position, 0.5), separa = Math.hypot(pos.x - baston.position.x, pos.z - baston.position.z);
      const dir = new THREE.Vector3().copy(ladoLlamada).multiplyScalar(0.45).addScaledVector(adelante, -1).normalize();
      const lejos = (camara.aspect < 1 ? 9 : 7) + separa * 0.8;
      camara.position.lerp(new THREE.Vector3().copy(medio).addScaledVector(dir, lejos).add(new THREE.Vector3(0, 2.4, 0)), 1 - Math.exp(-dt * 3));
      camara.lookAt(medio.x, medio.y + 1.2, medio.z);
    } else if (tieneBaston) {
      if (Math.hypot(pos.x - PLATAFORMA3.x, pos.z - PLATAFORMA3.z) < PLATAFORMA3.r + 2) {
        // Plataforma de la puerta: más lejos, centrada en el paso y baja; se ve Blizzard y la puerta detrás.
        camara.position.lerp(new THREE.Vector3(PLATAFORMA3.x, pos.y + 1.4, pos.z + 11), 1 - Math.exp(-dt * 3));
        camara.lookAt(PLATAFORMA3.x, pos.y + 1.6, pos.z - 6);
      } else {
      const objetivo = new THREE.Vector3().copy(pos).addScaledVector(adelante, -6.2).add(new THREE.Vector3(0, 2.6, 0));   // punto de vista bajo
      camara.position.lerp(objetivo, 1 - Math.exp(-dt * 3));
      camara.lookAt(new THREE.Vector3().copy(pos).addScaledVector(adelante, 1.5).add(new THREE.Vector3(0, 1.2, 0)));
      }
    } else if (TACTIL) {
      const dir = new THREE.Vector3().copy(ladoLlamada).multiplyScalar(0.35).addScaledVector(adelante, -1).normalize();
      const lejos = camara.aspect < 1 ? 9 : 7;
      const objetivo = new THREE.Vector3().copy(pos).addScaledVector(dir, lejos).add(new THREE.Vector3(0, 2.2, 0));
      camara.position.lerp(objetivo, 1 - Math.exp(-dt * 3));
      camara.lookAt(new THREE.Vector3().copy(pos).addScaledVector(adelante, 1.2).add(new THREE.Vector3(0, 1.2, 0)));
    } else {
      const objetivo = new THREE.Vector3().copy(pos).addScaledVector(ladoLlamada, 3.2).addScaledVector(adelante, -8.5).add(new THREE.Vector3(0, 2.2, 0));   // lejos también aquí
      camara.position.lerp(objetivo, 1 - Math.exp(-dt * 3));
      camara.lookAt(pos.x, pos.y + 1.05, pos.z);
    }
  } else {
    // Al abrirse la puerta arcana, la cámara se aparta, atrás y centrada, para verla entera.
    if (puertaArcana.t >= 0 && (puertaArcana.t < 1.05 || pos.z > puertaArcana.z + 1.5)) {   // y lejos hasta cruzarla
      const P = puertaArcana; ojo.set(P.x, P.y + 4.2, P.z + 17); mira.set(P.x, P.y + 4.2, P.z);
    }
    { // La lucha con el gólem de la plataforma: la cámara se aleja para verlo todo.
      const P = PLATAFORMA7;
      if (vueltaPlat >= 0) {   /* (el gólem cae: la cámara da una vuelta entera a la plataforma, y luego regresa) */
        vueltaPlat += dt; const k = suave(0, VUELTA_PLAT, vueltaPlat), a = vueltaPlatA0 + Math.PI * 2 * k, R = P.r + 5;
        ojo.set(P.x + Math.sin(a) * R, P.techo + 9, P.z + Math.cos(a) * R); mira.set(P.x, P.techo + 1, P.z); if (vueltaPlat > VUELTA_PLAT) vueltaPlat = -1; }
      else if (cenitalK > 0.001) { _ojoC.copy(ojo).sub(mira).multiplyScalar(1 + 0.35 * cenitalK); _ojoC.y += 3.5 * cenitalK; ojo.copy(mira).add(_ojoC);
        const dO = Math.hypot(ojo.x - P.x, ojo.z - P.z), lim = P.r * 0.8; if (dO > lim) { const k = (lim / dO) * cenitalK + (1 - cenitalK); ojo.x = P.x + (ojo.x - P.x) * k; ojo.z = P.z + (ojo.z - P.z) * k; ojo.y += Math.min(3, (dO - lim) * 0.5) * cenitalK; } } }   /* (dentro del círculo: las columnas del borde no la tapan) */   /* (en la lucha, la cámara más lejos: se ve al gólem y el borde) */
    { let kL = 0, ld = 1; for (const C of CAM_LATERAL) { const k = suave(C[0] + 4, C[0] - 4, pos.z) * suave(C[1] - 4, C[1] + 4, pos.z); if (k > kL) { kL = k; ld = C[2]; } }   /* (en los pasos por el borde del precipicio: la cámara, un momento, de lado, desde el vacío) */
      if (kL > 0.001 && !rescate) { const cx = caminoX(pos.z); ojo.lerp(_ojoL.set(cx + ld * 14, pos.y + 2.2, pos.z + 2), kL); mira.lerp(_miraL.set(pos.x, pos.y + 1.1, pos.z - 2.5), kL); } }
    { const C = estado === "juego" && !rescate && Math.abs(giroCam) < 0.4 && !vueltaCam ? CAM_PUENTES.find(C => pos.z < C[0] + 1 && pos.z > C[1] - 1 && Math.abs(pos.x - caminoX(pos.z)) < 8) : null; if (C) camPuente = C;
      camPuenteK = clamp(camPuenteK + (C ? dt : -dt) / 1.3, 0, 1); const k = camPuenteK * camPuenteK * (3 - 2 * camPuenteK);
      if (k > 0.001 && camPuente) { const [, , l, d, h] = camPuente;   /* (de lado y un poco por detrás, bajando algo la mirada: se ven el puente, el vacío y adónde se va) */
        ojo.lerp(_ojoL.copy(pos).addScaledVector(derecha, l * d).addScaledVector(adelante, -2.6).add(_miraL.set(0, h, 0)), k); mira.lerp(_miraL.copy(pos).addScaledVector(adelante, 1.4).add(_ejeArriba.set(0, 0.7, 0)), k); } }
    camara.position.lerp(ojo, 1 - Math.exp(-dt * 4));
    camara.lookAt(mira);
    if (temblorCam > 0) { const k = temblorCam * temblorCam; camara.position.x += (Math.random() - 0.5) * 0.5 * k; camara.position.y += (Math.random() - 0.5) * 0.4 * k; camara.rotation.z += (Math.random() - 0.5) * 0.05 * k; temblorCam = Math.max(0, temblorCam - dt * 1.6); }   /* (los golpes del gólem: la pantalla tiembla) */
    scene.fog.near = 2; scene.fog.far = lerp(lerp(lerp(lerp(lerp(NIEBLA_LEJOS, 36, enTunel), 46, suave(DUNAS.desde, DUNAS.desde - 20, pos.z)), 28, enC2Z(pos.z)), 72, suave(HIELO.hasta + 5, HIELO.hasta - 10, pos.z)), 105, suave(SALIDA_CUEVA_Z, SALIDA_CUEVA_Z - 25, pos.z));   /* (fuera de la cueva, algo de niebla, menos) */   /* (en la cueva de hielo, menos niebla general) */   // (en el desfiladero final, más niebla)   // en las dunas, algo menos niebla
    { const kM = suave(SALIDA_CUEVA_Z - 2, SALIDA_CUEVA_Z - 25, pos.z); if (kM > 0) scene.fog.far = lerp(scene.fog.far, 44, kM); }   /* (desde la zona de pozos: niebla en toda la altura) */   /* (tras los pozos, en todas las zonas: bastante niebla) */   /* (en las montañas y el valle, niebla: las paredes del fondo se pierden) */
    // Al caer por un precipicio, la niebla se cierra enseguida: no se ve toda la caída.
    nieblaCaida = lerp(nieblaCaida, !enSuelo && pos.y < seguro.y - 2.5 ? 1 : 0, 1 - Math.exp(-dt * (pos.y < seguro.y - 2.5 ? 5 : 1.5)));
    scene.fog.near = lerp(2, 0.3, nieblaCaida); scene.fog.far = lerp(scene.fog.far, 5, nieblaCaida);
  }

  // En las dunas amanece: sol bajo y cálido de lado (a barlovento), sombras largas y azuladas,
  // y una bruma rosada en el horizonte.
  const alba = lerp(ALBA_INICIO, 1, suave(DUNAS.desde, DUNAS.desde - 45, pos.z)) * (1 - suave(HIELO.desde + 25, HIELO.desde - 5, pos.z));   // amanece poco a poco (en el hielo, otra vez la luz del principio)
  // Las sombras no deben temblar: dirección fija (la del día o la del alba; el cambio, con el sol aún sin
  // fuerza) y el mapa de sombras encajado en su rejilla de texels (si se desliza con Blizzard, los bordes parpadean).
  const fuera = pos.z < SALIDA_CUEVA_Z - 12, r = fuera ? 40 : suave(HIELO.desde + 25, HIELO.desde - 5, pos.z) > 0.5 ? 34 : pos.z > DUNAS.desde ? 30 : 55, haciaSol = fuera ? SOL_DIR_FUERA : suave(HIELO.desde + 25, HIELO.desde - 5, pos.z) > 0.5 ? SOL_DIR_HIELO : alba > 0 ? SOL_DIR_ALBA : SOL_DIR_DIA, texel = 2 * r / sol.shadow.mapSize.x;
  _ejeD.copy(haciaSol).normalize(); _ejeR.crossVectors(_arribaSol, _ejeD).normalize(); _ejeU.crossVectors(_ejeD, _ejeR);
  const ea = pos.dot(_ejeR), eb = pos.dot(_ejeU);
  sol.target.position.copy(pos).addScaledVector(_ejeR, Math.round(ea / texel) * texel - ea).addScaledVector(_ejeU, Math.round(eb / texel) * texel - eb);
  sol.position.copy(sol.target.position).add(haciaSol);
  // Más allá de la niebla no se ve nada: no se dibuja (era la mayor parte de lo que se dibujaba).
  { const f = Math.max(45, scene.fog.far + 22); if (Math.abs(camara.far - f) > 1) { camara.far = f; camara.updateProjectionMatrix(); } }
  const enCanon2 = enC2Z(pos.z);   // en el desfiladero final, el sol bajo no entra entre las paredes
  sol.intensity = lerp(0.02, 0.42, alba) * (1 - 0.92 * enCanon2); sol.color.lerpColors(SOL_DIA, SOL_ALBA, alba);
  luzCielo.intensity = lerp(0.92, 0.8, alba); luzCielo.color.lerpColors(CIELO_DIA, CIELO_ALBA, alba); luzCielo.groundColor.lerpColors(SUELO_DIA, SUELO_ALBA, alba);
  scene.fog.color.lerpColors(CIELO, BRUMA_ALBA, alba); scene.background = scene.fog.color;
  { const h = suave(HIELO.desde + 25, HIELO.desde - 5, pos.z); if (h > 0) scene.fog.color.lerp(BRUMA_HIELO, h * 0.9); }   /* (niebla y cielo casi blancos) */   // (en la zona de hielo, la niebla menos blanca: gris claro algo azulado)
  NIEBLA_U.nieblaColor.value.copy(scene.fog.color).lerp(_blancoN, 0.08);
  { const hz = suave(HIELO.desde + 25, HIELO.desde - 5, pos.z); if (hz > 0) {   /* (en el hielo, cielo cubierto claro: luz difusa fría desde arriba, suelo más oscuro que da volumen a las paredes, y un sol tamizado, alto, para las sombras de contacto) */
    luzCielo.color.lerp(LUZ_CIELO_HIELO, hz); luzCielo.groundColor.lerp(LUZ_SUELO_HIELO, hz); luzCielo.intensity = lerp(luzCielo.intensity, 0.62, hz); sol.intensity = lerp(sol.intensity, 0.42, hz); sol.color.lerp(SOL_HIELO, hz);
    const kp = suave(HIELO.hasta + 6, HIELO.hasta - 4, pos.z) * suave(-1532, -1520, pos.z); if (kp > 0) { sol.intensity = lerp(sol.intensity, 0.36, kp); sol.color.lerp(SOL_PASO, kp); luzCielo.intensity = lerp(luzCielo.intensity, 0.68, kp); luzCielo.groundColor.lerp(SUELO_PASO, kp);   /* (en el paso, el sol más tamizado y más luz de cielo: la sombra de las paredes, casi todo el suelo, ya no queda gris oscuro junto a la nieve pintada) */ scene.fog.color.lerp(BRUMA_PASO, kp * 0.6); }
    const kc = suave(-1498, -1510, pos.z) * suave(PLATAFORMA7.z + 30, PLATAFORMA7.z + 45, pos.z); if (kc > 0) { sol.intensity = lerp(sol.intensity, 0.12, kc); luzCielo.intensity = lerp(luzCielo.intensity, 0.62, kc); }   /* (bajo el techo de la sala, sin sol directo: sus sombras duras se veían como manchas negras) */   /* (menos exposición en el paso y la cueva: la nieve no se quema) */
    const kq = suave(PLATAFORMA7.z + 45, PLATAFORMA7.z + 25, pos.z); if (kq > 0) { luzCielo.groundColor.lerp(SUELO_PLAT7, kq); luzCielo.intensity = lerp(luzCielo.intensity, 0.72, kq); }  { const ks = suave(SALIDA_CUEVA_Z, SALIDA_CUEVA_Z - 25, pos.z); if (ks > 0) { sol.intensity = lerp(sol.intensity, 0.5, ks); sol.color.lerp(SOL_FUERA, ks); luzCielo.intensity = lerp(luzCielo.intensity, 0.63, ks); luzCielo.color.lerp(CIELO_FUERA, ks); luzCielo.groundColor.lerp(SUELO_FUERA, ks); scene.fog.color.lerp(BRUMA_FUERA, ks); } }   /* (al salir de la cueva, sol) */ } }   /* (en la plataforma, la nieve devuelve luz: las columnas, de cara, no se ven negras) */   /* (en el paso y hasta la cueva, el sol vuelve: más fuerte y algo cálido, con sus sombras) */

  { const hz = suave(HIELO.desde + 25, HIELO.desde - 5, pos.z), ks = suave(SALIDA_CUEVA_Z + 22, SALIDA_CUEVA_Z - 8, pos.z);   /* (antes de salir: la nieve de fuera ya se ve blanca) */ renderer.toneMappingExposure = window.BLIZZARD_EDITOR ? 1 : lerp(lerp(1, 0.84, hz), 0.93, ks) * (1 - 0.86 * oscCueva()) * (1 - 0.62 * horaAzul()); if (oscCueva() > 0) scene.fog.color.lerp(_oscuroCueva, oscCueva() * 0.92); if (horaAzul() > 0) scene.fog.color.lerp(_horaAzul, horaAzul() * 0.85); { const kL = lluviaK(); if (kL > 0) { scene.fog.color.lerp(_grisLluvia, 0.6 * kL); renderer.toneMappingExposure *= 1 - 0.2 * kL; scene.fog.far = lerp(scene.fog.far, 30, kL); } }   /* (en la lluvia: gris, más oscuro y cerrado) */   /* (al salir de la cueva, la hora azul) */   /* (en la cueva de ámbar, poco a poco a oscuras) */ BLANCO_SUELO.value = window.BLIZZARD_EDITOR ? 0 : hz * (1 - ks); }   /* (en la zona de hielo, menos exposición: la nieve y el hielo no se queman) */
  // Fuera de las dunas el sol casi no tiene fuerza (0,02): su sombra no se aprecia y no se recalcula.
  { const vivas = (alba > 0 && enCanon2 < 0.95) || (renderer.shadowMap.enabled && pos.z < HIELO.desde + 25); renderer.shadowMap.autoUpdate = false; if (vivas && (window.BLIZZARD_EDITOR || (++cuadroSombra & 1))) renderer.shadowMap.needsUpdate = true; }   /* (las sombras se rehacen un fotograma sí y otro no: casi todo es quieto, y era la mitad del dibujo) */   /* (en el hielo también: si no, quedaba la sombra congelada de las dunas, a manchas) */
  // Sin sombras (por rendimiento) salvo en las dunas: se encienden al llegar (en móvil y en ordenador).
  if (alba > 0 && !renderer.shadowMap.enabled) { renderer.shadowMap.enabled = true; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); }
  { const c = sol.shadow.camera; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } }

  puzle.actualizar(dt);
  animarPaso(dt);
  capaNiebla(dt);
  efectos(dt, adelante);
  if (reloj > rotuloHasta) rotulo.style.opacity = 0;
}

// En reposo los brazos se hundían en la falda: se separan un poco del cuerpo, y el pecho
// y la cabeza respiran y miran alrededor con calma. Se suma a la animación, girando cada
// hueso alrededor de un eje del mundo.
let pesoReposo = 0;
const _q = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _ax = new THREE.Vector3();
function girarHueso(nombre, eje, angulo) {
  const h = hueso(nombre);
  h.parent.getWorldQuaternion(_qp);
  _q.setFromAxisAngle(eje, angulo);
  h.quaternion.premultiply(_qp.clone().invert().multiply(_q).multiply(_qp));
}
function gestoEscalon() {
  if (escalon <= 0) return;
  // Primero sube la pierna derecha; luego la izquierda la sigue. El cuerpo se inclina hacia delante.
  const t = 1 - escalon / escalonDura, k = clamp(escalonAlto / 0.55, 0.45, 1.2);
  const w1 = Math.sin(Math.PI * clamp(t / 0.6, 0, 1)), w2 = Math.sin(Math.PI * clamp((t - 0.35) / 0.65, 0, 1));
  blizzard.updateMatrixWorld(true);
  const lado = new THREE.Vector3(Math.cos(rumbo), 0, -Math.sin(rumbo));
  girarHueso("RightUpLeg", lado, SIGNO_RODILLA * 1.05 * w1 * k);
  girarHueso("RightLeg", lado, -SIGNO_RODILLA * 1.35 * w1 * k);
  girarHueso("LeftUpLeg", lado, SIGNO_RODILLA * 0.8 * w2 * k);
  girarHueso("LeftLeg", lado, -SIGNO_RODILLA * 1.2 * w2 * k);
  girarHueso("Spine1", lado, SIGNO_RODILLA * 0.26 * Math.max(w1, w2) * k);
}
const SIGNO_RODILLA = -1;
function posturaReposo(dt) {
  const quieto = accion === acciones.quieto || accion === acciones.quieto_libre;
  pesoReposo = lerp(pesoReposo, quieto ? 1 : 0, 1 - Math.exp(-dt * 4));
  if (pesoReposo < 0.01) return;
  blizzard.updateMatrixWorld(true);
  const delante = _ax.set(Math.sin(rumbo), 0, Math.cos(rumbo)), lado = new THREE.Vector3(Math.cos(rumbo), 0, -Math.sin(rumbo));
  girarHueso("LeftArm", delante, 0.26 * pesoReposo);
  girarHueso("RightArm", delante, -0.26 * pesoReposo);
  girarHueso("Spine2", lado, Math.sin(reloj * 1.7) * 0.025 * pesoReposo);
  girarHueso("Head", new THREE.Vector3(0, 1, 0), Math.sin(reloj * 0.45) * 0.22 * pesoReposo);
}

// Elige la animación según lo que hace Blizzard y mueve la capa con la velocidad y el viento.
// Velocidad a la que avanza cada animación en su ritmo normal (unidades por segundo).
const PASO_ANIM = { andar: 0.99, andar_libre: 1.58, correr: 4.0, correr_libre: 5.2, andar_agachado: 0.7 };
let enAireAntes = false;
let animForzada = null;
function animar(dt, v, agachado) {
  tAire = enSuelo ? 0 : tAire + dt; const aire = !enSuelo && !rescate && (tAire > 0.2 || vel.y > 0.8);
  if (animForzada) { poner(animForzada, 0.2); mixer.update(dt); return; }
  const libre = tieneBaston ? "" : "_libre";
  if (estado === "portada" || estado === "intro") poner("quieto_libre", 0.3);
  // El gesto de tender la mano se hace una vez, al completar el trazo; mientras se traza, espera quieto.
  else if (estado === "trazando") poner("quieto" + libre, 0.3);
  else if (estado === "llamando") poner("llamar", 0.3);   // (el gesto de coger el bastón: solo en el primer santuario)
  else if (estado === "empujando") poner("llamar", 0.25);   // (la mano hacia delante: la magia sale del bastón)
  else if (estado === "despertando") poner("quieto" + libre, 0.3);
  else if (rescate) poner("tambalearse", 0.2);
  else if (aire) { if (!enAireAntes) poner("saltar", 0.12, 1, 0.2); }   // (solo en el aire de verdad: bajar un escalón no es saltar)
  else if (agachado) v > 0.25 ? poner("andar_agachado", 0.2, clamp(v / PASO_ANIM.andar_agachado, 0.5, 2)) : poner("agachado", 0.25);
  else if (v > (V_ANDAR + V_CORRER) / 2) poner("correr" + libre, 0.2, clamp(v / PASO_ANIM["correr" + libre], 0.7, 2));
  else if (v > 0.25) poner("andar" + libre, 0.25, clamp(v / PASO_ANIM["andar" + libre], 0.6, 2));
  else poner("quieto" + libre, 0.3);
  enAireAntes = aire;
  mixer.update(dt);
  posturaReposo(dt);
  gestoEscalon();

}

const lluvia = { g: null, k: 0 };
const nevada = (() => {   // la nevada de fuera de las cuevas: copos que caen
  const n = 2200, a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i += 3) { a[i] = (Math.random() - 0.5) * 44; a[i + 1] = -4 + Math.random() * 22; a[i + 2] = (Math.random() - 0.5) * 44; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3));
  const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.15, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false })); p.frustumCulled = false; p.visible = false; scene.add(p); return p; })();
// Lo que la niebla ya tapa del todo no se dibuja (capa 1, fuera de la cámara): tras los pozos la niebla es cerrada y el decorado es mucho.
const _esfLejos = new Map(), _vLejos = new THREE.Vector3(); let _cuadroLejos = 0;
function cortarLejos() {
  if (window.BLIZZARD_EDITOR || !scene.fog || (++_cuadroLejos & 7)) return; const lim = scene.fog.far, activo = lim < 120 && pos.z < SALIDA_CUEVA_Z - 20;
  for (const o of scene.children) { if (!(o.isMesh || o.isGroup) || o === blizzard || o === baston || (capaTela && o === capaTela.malla) || o.frustumCulled === false) continue; let e = _esfLejos.get(o);   /* (ni el personaje, ni su capa, ni lo que se mueve por sí mismo) */
    if (!e) { const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) { _esfLejos.set(o, e = { no: true }); continue; } const sp = b.getBoundingSphere(new THREE.Sphere()); let sinNiebla = false; o.traverse(q => { if (q.material && (Array.isArray(q.material) ? q.material : [q.material]).some(m => m.fog === false)) sinNiebla = true; });
      e = { c: sp.center.sub(o.position), r: sp.radius, no: sp.radius > 60 || sinNiebla, lejos: false }; _esfLejos.set(o, e); }
    if (e.no) continue; const lejos = activo && _vLejos.copy(o.position).add(e.c).distanceTo(camara.position) - e.r > lim + 6;
    if (lejos !== e.lejos) { e.lejos = lejos; o.traverse(q => { if (q.isMesh) q.layers.set(lejos ? 1 : 0); }); } } }
function efectos(dt, adelante) {
  cortarLejos(); fx.actualizar(dt); cascotes.actualizar(dt);
  // Copos alrededor de la cámara; el viento de cara los empuja hacia Blizzard.
  const c = enRecorrido(pos.x, pos.z), arr = copos.geometry.attributes.position.array;
  // Copos que barren el suelo en horizontal: no caen, se deslizan con el viento.
  const vx = -4.5 - c.nx * rachaViento * 9, vz = 0.6 - c.nz * rachaViento * 9;
  if (!coposVivos) { for (let i = 0; i < arr.length; i += 3) {
    const k = 0.6 + (i % 7) / 7;                               // cada copo a su ritmo
    arr[i] += vx * k * dt; arr[i + 2] += vz * k * dt;
    arr[i + 1] += Math.sin(reloj * 3 + i) * 0.15 * dt;
    if (arr[i + 1] < 0.02) arr[i + 1] = 0.02; else if (arr[i + 1] > 2.6) arr[i + 1] = 2.6;
    if (arr[i] < -25) arr[i] += 50; else if (arr[i] > 25) arr[i] -= 50;
    if (arr[i + 2] < -25) arr[i + 2] += 50; else if (arr[i + 2] > 25) arr[i + 2] -= 50;
  }
  } copos.geometry.attributes.position.needsUpdate = true;
  copos.position.set(camara.position.x, alturaTerreno(pos.x, pos.z), camara.position.z);
  if (!window.BLIZZARD_EDITOR && decorMontes.length) { if (((efectos._c = (efectos._c || 0) + 1) & 7) === 0) for (const o of decorMontes) o.visible = Math.abs(o.position.z - pos.z) < (scene.fog && scene.fog.far < 120 ? scene.fog.far + 40 : 170);   /* (lo lejano, sin dibujar) */
    if (pos.z < MONT.rocas + 40) for (const sp of nieblasMont) { if (Math.abs(sp.position.z - pos.z) > 90) { sp.visible = false; continue; } sp.visible = true; sp.position.x = sp.userData.x0 + Math.sin(reloj * 0.12 + sp.userData.f) * 3.5; sp.material.opacity = sp.userData.op * suave(90, 45, Math.abs(sp.position.z - pos.z)); } }
  { const kL = lluviaK() * (1 - suave(ZN.techo[0] + 2, ZN.techo[0] - 3, pos.z) * (1 - suave(ZN.techo[1] + 3, ZN.techo[1] - 2, pos.z)));   /* (la lluvia: rayas que caen deprisa; bajo el techo de roca, no) */
    if (kL > 0.01 && !lluvia.g) { const n = 1600, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 40, y = Math.random() * 24 - 4, z = (Math.random() - 0.5) * 40; a.set([x, y, z, x + 0.12, y + 0.85, z], i * 6); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); lluvia.g = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xcdd6e2, transparent: true, opacity: 0, depthWrite: false })); lluvia.g.frustumCulled = false; scene.add(lluvia.g); }
    if (lluvia.g) { lluvia.g.visible = kL > 0.01; if (lluvia.g.visible) { lluvia.g.material.opacity = 0.55 * kL; const a = lluvia.g.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 6) { const k = 0.85 + (i % 5) * 0.06; a[i + 1] -= 21 * k * dt; a[i + 4] -= 21 * k * dt; a[i] -= 1.6 * dt; a[i + 3] -= 1.6 * dt; if (a[i + 1] < -4) { a[i + 1] += 24; a[i + 4] += 24; } if (a[i] < -20) { a[i] += 40; a[i + 3] += 40; } }
      lluvia.g.geometry.attributes.position.needsUpdate = true; lluvia.g.position.set(camara.position.x, camara.position.y - 6, camara.position.z); } } lluvia.k = kL; }
  { const kN = window.BLIZZARD_EDITOR ? 0 : (1 - (lluvia.k || 0)) * suave(SALIDA_CUEVA_Z + 6, SALIDA_CUEVA_Z - 14, pos.z) * (1 - oscCueva()) * (1 - suave(CUEVA_A.desde + 2, CUEVA_A.desde - 10, pos.z) * (1 - suave(VALLE_AZUL.desde + 6, VALLE_AZUL.desde - 8, pos.z)));   /* (al salir de la cueva, nieva: copos que caen despacio) */
    if (coposVivos) coposVivos.actualizar(dt, c, 1 - (lluvia.k || 0), (1 - oscCueva()) * (1 - suave(CUEVA_A.desde + 2, CUEVA_A.desde - 10, pos.z) * (1 - suave(VALLE_AZUL.desde + 6, VALLE_AZUL.desde - 8, pos.z)))); else nevada.visible = kN > 0.01; if (nevada.visible) { nevada.material.opacity = 0.9 * kN; const a = nevada.geometry.attributes.position.array, vx = -0.5 - rachaViento * 1.5;
      for (let i = 0; i < a.length; i += 3) { const k = 0.7 + (i % 11) / 18; a[i + 1] -= 1.25 * k * dt; a[i] += (vx + Math.sin(reloj * 0.9 + i) * 0.35) * k * dt; a[i + 2] += Math.cos(reloj * 0.7 + i * 1.3) * 0.25 * dt;
        if (a[i + 1] < -4) a[i + 1] += 22; if (a[i] < -22) a[i] += 44; else if (a[i] > 22) a[i] -= 44; if (a[i + 2] < -22) a[i + 2] += 44; else if (a[i + 2] > 22) a[i + 2] -= 44; }
      nevada.geometry.attributes.position.needsUpdate = true; nevada.position.set(camara.position.x, camara.position.y - 6, camara.position.z); } }
  fondo.position.set(camara.position.x, 0, camara.position.z);

  // Niebla: mira a la cámara, avanza con el viento y se desvanece si tapa a Blizzard.
  for (const b of bancos) {
    if (avanzado) { b.visible = calidad.nivel >= 4; if (!b.visible) continue; }   /* (la niebla de fluido ya lleva la capa de arriba: estas láminas sobran) */
    const cx = caminoX(b.position.z);
    b.position.x -= b.userData.vel * (1 + rachaViento) * dt;
    if (b.position.x < cx - 48) b.position.x += 96;
    // A ras del suelo de su centro. Si bajo el banco hay un desnivel (rellano, acantilado), se
    // apaga: elevado al borde de arriba, flotaría como una lámina horizontal delante de las rocas.
    // (el suelo, solo al moverse medio metro: consultarlo cada fotograma en todos los bancos era caro)
    const u = b.userData;
    if (!(Math.abs(b.position.x - u.mx) < 0.5 && Math.abs(b.position.z - u.mz) < 0.5)) {
      u.mx = b.position.x; u.mz = b.position.z; u.alto = -Infinity; u.bajo = Infinity;
      for (let k = -2; k <= 2; k++) { const h = Math.max(alturaTerreno(b.position.x + k * u.ancho / 4, b.position.z), alturaBase(b.position.x, b.position.z) * 0.3); u.alto = Math.max(u.alto, h); u.bajo = Math.min(u.bajo, h); }
      u.y = Math.max(alturaTerreno(b.position.x, b.position.z), alturaBase(b.position.x, b.position.z) * 0.3) - 0.35;
    }
    const alto = u.alto, bajo = u.bajo;
    b.position.y = u.y;
    b.rotation.y = Math.atan2(camara.position.x - b.position.x, camara.position.z - b.position.z);
    const d = Math.hypot(b.position.x - pos.x, b.position.z - pos.z);
    b.userData.llano = lerp(b.userData.llano ?? 1, alto - bajo > 1 ? 0 : 1, 1 - Math.exp(-dt * 2));
    const dc = Math.hypot(b.position.x - camara.position.x, b.position.z - camara.position.z);   // (pegado a la cámara se veía como una lámina cruzando)
    b.material.opacity = b.userData.opacidad * clamp((d - 5) / 9, 0, 1) * clamp((dc - 5) / 7, 0, 1) * b.userData.llano;
  }

  // Espiral blanca del viento mágico (impulso, rescate, límite del mundo).
  efectoEspiral = Math.max(0, efectoEspiral - dt);
  const intensidad = Math.max(clamp(efectoEspiral, 0, 1), rachaViento * 0.8);
  espiral.material.opacity = intensidad * 0.68;                      // algo más suave
  { const c0 = espiralEn || pos; haloEspiral.position.set(c0.x, c0.y + (espiralEn ? 0 : 1), c0.z); const r = espiralTam ? espiralTam.r : 1; haloEspiral.scale.setScalar((3.6 + r * 3) * (1 + 0.06 * Math.sin(reloj * 3))); haloEspiral.material.opacity = intensidad * 0.18; }
  const e = espiral.geometry.attributes.position.array, n = espiral.userData.N;
  // Al marcar una roca, la espiral sale del bastón (con el gesto de la mano hacia delante) y viaja hasta ella.
  const objetivoEsp = espiralEn && espiralTam && espiralEn !== _espOnda && espiralEn !== _espArena ? espiralEn : null;
  if (objetivoEsp) { if (salidaEsp.obj !== objetivoEsp && (!salidaEsp.pos || salidaEsp.pos.distanceTo(objetivoEsp) > 0.8)) { salidaEsp.t = 0; if (Math.hypot(vel.x, vel.z) < 0.6 && estado === "juego" && enSuelo) { estado = "empujando"; gesto = 0.55; } } salidaEsp.obj = objetivoEsp; salidaEsp.pos = (salidaEsp.pos || new THREE.Vector3()).copy(objetivoEsp); salidaEsp.t = Math.min(1, salidaEsp.t + dt / 0.55); } else { salidaEsp.obj = null; salidaEsp.pos = null; }
  const salk = objetivoEsp ? suave(0, 1, salidaEsp.t) : 1, centro = objetivoEsp && salk < 1 ? baston.userData.luz.getWorldPosition(_puntaEsp).lerp(objetivoEsp, salk) : (espiralEn || pos);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), ancho = Math.sin(Math.PI * k) * 0.24;   // fina en los extremos, ancha en el centro
    let x, y, z;
    if (!espiralEn && rachaViento > efectoEspiral) {
      // Bumerán: un arco horizontal en el lado del límite (hacia fuera del camino), con la parte cóncava hacia Blizzard,
      // que gira sobre sí mismo y empuja hacia el camino.
      const base = Math.atan2(c.nz, c.nx), a = base + (k - 0.5) * 2.4 + Math.sin(reloj * 3) * 0.25;
      const r = 1.1 + Math.sin(Math.PI * k) * 0.35 - Math.sin(reloj * 5) * 0.15;
      x = centro.x + Math.cos(a) * r; y = centro.y + 1.0 + Math.sin(reloj * 6 + k * 3) * 0.12; z = centro.z + Math.sin(a) * r;
    } else {
      const ang = reloj * 7 + k * Math.PI * 2.6;                    // vuelta y media, girando
      if (espiralTam) {
        // Envolviendo una roca: más ancha y alta, centrada en ella.
        const r = espiralTam.r * (0.92 + k * 0.16) * (0.25 + 0.75 * salk);
        x = centro.x + Math.cos(ang) * r; y = centro.y + (k - 0.5) * espiralTam.alto * (0.25 + 0.75 * salk); z = centro.z + Math.sin(ang) * r;
      } else {
        const r = 0.6 + k * 0.12;
        x = centro.x + Math.cos(ang) * r; y = centro.y + 0.3 + k * 0.9; z = centro.z + Math.sin(ang) * r;
      }
    }
    e[i * 6] = x; e[i * 6 + 1] = y - ancho / 2; e[i * 6 + 2] = z;
    e[i * 6 + 3] = x; e[i * 6 + 4] = y + ancho / 2; e[i * 6 + 5] = z;
  }
  espiral.geometry.attributes.position.needsUpdate = true;
  animarPuerta(dt);
  animarLosas(dt);
}

// Puerta arcana: las hojas se deslizan a los lados; dentro de cada una, un bumerán de viento que gira.
function animarPuerta(dt) { animarUnaPuerta(puertaArcana, dt); animarUnaPuerta(puertaFinal, dt); }
function animarUnaPuerta(P, dt) {
  if (!P.hojas.length) return;
  if (P.runa) P.runa.opacity = P.t < 0 ? 0.6 + Math.sin(reloj * 2.4) * 0.15 : Math.max(0, 0.75 * (1 - P.t * 2));
  if (P.t < 0 || P.t >= 1.2) return;
  if (!P.cintas) P.cintas = P.hojas.map(() => { const m = espiral.clone(); m.geometry = espiral.geometry.clone(); m.material = espiral.material.clone(); scene.add(m); return m; });
  P.t += dt / 2.6;
  const k = suave(0.1, 1, P.t);
  if (P.t > 0.15 && P.colisiones.length) { for (const c of P.colisiones) colisiones.splice(colisiones.indexOf(c), 1); P.colisiones.length = 0; }
  P.hojas.forEach((h, i) => {
    h.g.position.x = h.x0 + h.lado * k * 5.6; h.corte.constant = -h.lado * (h.junta + h.lado * k * 5.6);
    const cinta = P.cintas[i], e = cinta.geometry.attributes.position.array, n = cinta.userData.N;
    cinta.material.opacity = Math.sin(Math.PI * clamp(P.t, 0, 1)) * 0.9;
    for (let j = 0; j < n; j++) {
      const q = j / (n - 1), ancho = Math.sin(Math.PI * q) * 0.32;
      const a = reloj * 5 * -h.lado + (q - 0.5) * 2.6, r = 2.2 + Math.sin(Math.PI * q) * 0.6;
      const x = h.g.position.x + Math.cos(a) * r, y = h.g.position.y - 1 + Math.sin(reloj * 4 + q * 3) * 0.3 + q * 1.5, z = h.g.position.z + Math.sin(a) * r * 0.55;
      e[j * 6] = x; e[j * 6 + 1] = y - ancho / 2; e[j * 6 + 2] = z; e[j * 6 + 3] = x; e[j * 6 + 4] = y + ancho / 2; e[j * 6 + 5] = z;
    }
    cinta.geometry.attributes.position.needsUpdate = true;
  });
}

// ─── Desenfoque de profundidad ─────────────────────────────────────────────
// La escena se dibuja en una textura con su profundidad; al pasarla a pantalla, lo muy cercano a la
// cámara y lo muy lejano se emborronan un poco (Blizzard, a la distancia de enfoque, queda nítido).
// La misma pasada suaviza los bordes dentados (la textura no tiene antialias). En móvil, sin él.
const desenfoque = (() => {
  const rt = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: true });
  rt.depthTexture = new THREE.DepthTexture(); rt.depthTexture.format = THREE.DepthStencilFormat; rt.depthTexture.type = THREE.UnsignedInt248Type;   /* (con plantilla: la niebla del lago no se pinta sobre el protagonista) */
  const muestras = [[0.0, 0.5], [0.48, 0.16], [0.29, -0.4], [-0.29, -0.4], [-0.48, 0.16], [0.0, 1.0], [0.87, 0.5], [0.87, -0.5], [0.0, -1.0], [-0.87, -0.5], [-0.87, 0.5], [0.5, 0.87]];
  const mat = new THREE.ShaderMaterial({
    uniforms: { tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, cerca: { value: camara.near }, lejos: { value: camara.far }, enfoque: { value: 7 }, px: { value: new THREE.Vector2() } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D tColor; uniform sampler2D tDepth; uniform float cerca; uniform float lejos; uniform float enfoque; uniform vec2 px; varying vec2 vUv;
      float prof(vec2 uv) { float z = texture2D(tDepth, uv).x * 2.0 - 1.0; return 2.0 * cerca * lejos / (lejos + cerca - z * (lejos - cerca)); }
      float luz(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
      vec3 suavizar(vec2 uv) {
        vec3 c = texture2D(tColor, uv).rgb;
        float n = luz(texture2D(tColor, uv + vec2(0.0, px.y)).rgb), s = luz(texture2D(tColor, uv - vec2(0.0, px.y)).rgb);
        float e = luz(texture2D(tColor, uv + vec2(px.x, 0.0)).rgb), o = luz(texture2D(tColor, uv - vec2(px.x, 0.0)).rgb), l = luz(c);
        float rango = max(max(n, s), max(max(e, o), l)) - min(min(n, s), min(min(e, o), l));
        if (rango < 0.04) return c;
        vec2 borde = normalize(vec2(-(n - s), e - o) + 1e-5) * px;
        vec3 a = 0.5 * (texture2D(tColor, uv + borde * 0.6).rgb + texture2D(tColor, uv - borde * 0.6).rgb);
        return mix(c, a, 0.7);
      }
      void main() {
        float d = prof(vUv);
        float cerca = 1.0 - smoothstep(enfoque * 0.2, enfoque * 0.8, d);
        float coc = clamp(cerca * 1.6 + smoothstep(enfoque * 2.4, enfoque * 6.0, d) * 0.75, 0.0, 1.0);
        vec3 col = suavizar(vUv);
        if (coc > 0.02) {
          vec2 r = px * coc * (3.2 + 5.0 * cerca); vec3 suma = col;
          ${muestras.map(([x, y]) => `suma += texture2D(tColor, vUv + vec2(${x.toFixed(2)}, ${y.toFixed(2)}) * r).rgb;`).join(" ")}
          col = suma / ${muestras.length + 1}.0;
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); cuadro.frustumCulled = false;
  const escena = new THREE.Scene(); escena.add(cuadro); const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    ajustar(w, h) { const pr = renderer.getPixelRatio(); rt.setSize(Math.round(w * pr), Math.round(h * pr)); mat.uniforms.px.value.set(1 / (w * pr), 1 / (h * pr)); },
    dibujar() {
      mat.uniforms.enfoque.value = Math.max(2, camara.position.distanceTo(pos)); mat.uniforms.lejos.value = camara.far;
      renderer.setRenderTarget(rt); renderer.render(scene, camara);
      renderer.setRenderTarget(null); renderer.render(escena, cam);
    },
  };
})();

// ─── Cadena de imagen avanzada ─────────────────────────────────────────────
// 1) Niebla a ras de suelo como la del Zelda nuevo: una textura plana (256 × 256, 48 m de lado) en la que se
//    simula un fluido; el protagonista lo empuja y abre surcos, y las caídas y la onda lo apartan. Luego se
//    dibuja con volumen: cada píxel avanza por ella leyendo la densidad como altura, con su luz y su sombra.
//    La textura se repite cada 48 m y está fija al mundo: no hay que moverla con el jugador.
// 2) Oclusión ambiental, sombra de contacto y rayos de sol (a media resolución).
// 3) Reflejo de la escena en el hielo, profundidad de campo, estela de movimiento, brillo y etalonaje.
let AAA_P = null;
const avanzado = AAA && !window.BLIZZARD_EDITOR ? (() => {
  const HF = THREE.HalfFloatType, L = 48, NV = TACTIL ? 96 : 128, ND = TACTIL ? 192 : 256, PASOS = TACTIL ? 10 : 13, DIV = 2, VUELTAS = TACTIL ? 6 : 10;
  const rt = (w, h, x = {}) => new THREE.WebGLRenderTarget(w, h, { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, ...x });
  const rep = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), malla = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); malla.frustumCulled = false; const esc = new THREE.Scene(); esc.add(malla);
  const VS = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const mat = (fs, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: "varying vec2 vUv;\n" + fs, uniforms, defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const pasa = (m, destino) => { malla.material = m; renderer.setRenderTarget(destino); renderer.render(esc, cam); };
  const U = v => ({ value: v });

  // ── El fluido ──
  let vA = rt(NV, NV, rep), vB = rt(NV, NV, rep), dA = rt(ND, ND, rep), dB = rt(ND, ND, rep), pA = rt(NV, NV, rep), pB = rt(NV, NV, rep); const dv = rt(NV, NV, rep);
  const golpes = Array.from({ length: 6 }, () => new THREE.Vector4()), golpesR = Array.from({ length: 6 }, () => new THREE.Vector4());   // (x, z, vx, vz) y (radio, empuje hacia fuera, hueco, luz)
  const fl = { tVel: U(null), tDen: U(null), tPre: U(null), tDiv: U(null), tRui: U(texRuido), dt: U(0.016), T: U(0), golpes: U(golpes), golpesR: U(golpesR), px: U(1 / NV) };
  const CAB = `uniform highp sampler2D tVel; uniform highp sampler2D tDen; uniform highp sampler2D tPre; uniform highp sampler2D tDiv; uniform highp sampler2D tRui; uniform float dt; uniform float T; uniform float px; uniform vec4 golpes[6]; uniform vec4 golpesR[6];
    const float L = ${L}.0; vec2 hacia(vec2 g) { return mod(vUv * L - g + L * 0.5, L) - L * 0.5; }\n`;
  const mVel = mat(CAB + `void main() { vec2 v = texture2D(tVel, vUv - texture2D(tVel, vUv).xy * dt / L).xy * exp(-dt * 0.75);
      float e = 1.0 / 128.0; vec2 q = vUv * 2.0 + vec2(T * 0.006, -T * 0.004); float a = texture2D(tRui, q).a; vec2 r = vec2(texture2D(tRui, q + vec2(0.0, e)).a - a, a - texture2D(tRui, q + vec2(e, 0.0)).a);
      v += r * dt * 9.0;   /* (remolinos lentos) */
      for (int i = 0; i < 6; i++) { vec2 d = hacia(golpes[i].xy); float R = golpesR[i].x; if (R <= 0.0) continue; float g = exp(-dot(d, d) / (R * R)); v += (golpes[i].zw - v) * g * min(1.0, dt * 9.0) + normalize(d + 1e-4) * golpesR[i].y * g * dt; }
      gl_FragColor = vec4(clamp(v, -9.0, 9.0), 0.0, 1.0); }`, fl);
  const mDiv = mat(CAB + `void main() { gl_FragColor = vec4(0.5 * (texture2D(tVel, vUv + vec2(px, 0.0)).x - texture2D(tVel, vUv - vec2(px, 0.0)).x + texture2D(tVel, vUv + vec2(0.0, px)).y - texture2D(tVel, vUv - vec2(0.0, px)).y), 0.0, 0.0, 1.0); }`, fl);
  const mPre = mat(CAB + `void main() { gl_FragColor = vec4((texture2D(tPre, vUv + vec2(px, 0.0)).x + texture2D(tPre, vUv - vec2(px, 0.0)).x + texture2D(tPre, vUv + vec2(0.0, px)).x + texture2D(tPre, vUv - vec2(0.0, px)).x - texture2D(tDiv, vUv).x) * 0.25, 0.0, 0.0, 1.0); }`, fl);
  const mGra = mat(CAB + `void main() { vec2 v = texture2D(tVel, vUv).xy - 0.5 * vec2(texture2D(tPre, vUv + vec2(px, 0.0)).x - texture2D(tPre, vUv - vec2(px, 0.0)).x, texture2D(tPre, vUv + vec2(0.0, px)).x - texture2D(tPre, vUv - vec2(0.0, px)).x); gl_FragColor = vec4(v, 0.0, 1.0); }`, fl);
  const mDen = mat(CAB + `void main() { vec2 v = texture2D(tVel, vUv).xy, viento = vec2(0.42, 0.13); vec4 d = texture2D(tDen, vUv - (v + viento) * dt / L);
      vec2 q = vUv + viento * T / L; float n = texture2D(tRui, (vUv - viento * T / L) * 3.0).a * 0.62 + texture2D(tRui, (vUv - viento * T * 1.4 / L) * 7.0 + 0.3).a * 0.38;
      float quiere = smoothstep(0.36, 0.88, n); d.r += (quiere - d.r) * (1.0 - exp(-dt * 0.35)); d.g *= exp(-dt * 1.3);
      // La niebla suave de más arriba: la misma corriente, algo más floja, con su propio viento (va en el canal B).
      vec2 vientoA = vec2(0.8, 0.22); d.b = texture2D(tDen, vUv - (v * 0.75 + vientoA) * dt / L).b; float nA = texture2D(tRui, (vUv - vientoA * T / L) * 2.0 + 0.61).a * 0.6 + texture2D(tRui, (vUv - vientoA * T * 1.3 / L) * 5.0 + 0.17).a * 0.4; d.b += (smoothstep(0.42, 0.72, nA) - d.b) * (1.0 - exp(-dt * 0.3));
      for (int i = 0; i < 6; i++) { vec2 e = hacia(golpes[i].xy); float R = golpesR[i].x; if (R <= 0.0) continue; float g = exp(-dot(e, e) / (R * R * 0.6)); d.r *= 1.0 - min(1.0, dt * golpesR[i].z) * g; d.g = max(d.g, golpesR[i].w * g); d.b *= 1.0 - min(1.0, dt * golpesR[i].z * 0.7) * g; }
      gl_FragColor = vec4(clamp(d.rgb, 0.0, 1.5), 1.0); }`, fl);
  // La altura del suelo alrededor (64 × 64), también repetida cada 48 m: se rellena por filas al avanzar.
  const NA = 64, celda = L / NA, altD = new Uint16Array(NA * NA * 4), marca = new Int32Array(NA * NA * 2).fill(1 << 30), medio = THREE.DataUtils.toHalfFloat, tAlt = new THREE.DataTexture(altD, NA, NA, THREE.RGBAFormat, HF);
  tAlt.wrapS = tAlt.wrapT = THREE.RepeatWrapping; tAlt.magFilter = tAlt.minFilter = THREE.LinearFilter; tAlt.generateMipmaps = false;
  let cxA = 1 << 30, czA = 1 << 30;
  function alturas() {
    const cx = Math.round(pos.x / celda), cz = Math.round(pos.z / celda); if (cx === cxA && cz === czA) return; cxA = cx; czA = cz; let n = 0;
    for (let j = -NA / 2; j < NA / 2; j++) for (let i = -NA / 2; i < NA / 2; i++) {
      const gx = cx + i, gz = cz + j, k = (((gz % NA) + NA) % NA) * NA + ((gx % NA) + NA) % NA; if (marca[k * 2] === gx && marca[k * 2 + 1] === gz) continue; marca[k * 2] = gx; marca[k * 2 + 1] = gz; n++;
      const x = gx * celda, z = gz * celda, h = alturaTerreno(x, z), a = alturaTerreno(x + 2.2, z), b = alturaTerreno(x - 2.2, z), c = alturaTerreno(x, z + 2.2), d = alturaTerreno(x, z - 2.2);
      const cuesta = Math.hypot(a - b, c - d) / 4.4, hoya = (a + b + c + d) / 4 - h;   // (en las hondonadas se junta; en las cuestas resbala)
      altD[k * 4] = medio(h); altD[k * 4 + 1] = medio(clamp(1 - cuesta * 0.9 + clamp(hoya, -0.6, 1) * 0.9, 0, 1.7) * (h < -14 ? 0 : 1)); altD[k * 4 + 3] = medio(1); }
    if (n) tAlt.needsUpdate = true;
  }

  // ── La escena y los efectos ──
  const rE = rt(1, 1, { depthBuffer: true, stencilBuffer: true }); rE.depthTexture = new THREE.DepthTexture(); rE.depthTexture.format = THREE.DepthStencilFormat; rE.depthTexture.type = THREE.UnsignedInt248Type;
  const rN = rt(1, 1), rN2 = rt(1, 1), rO = rt(1, 1), rO2 = rt(1, 1), rB1 = rt(1, 1), rB2 = rt(1, 1), rB3 = rt(1, 1), rB4 = rt(1, 1);
  const c = { tColor: U(rE.texture), tDepth: U(rE.depthTexture), tNiebla: U(rN2.texture), tOcl: U(rO2.texture), tBrillo: U(rB2.texture), tBrillo2: U(rB4.texture), tFuente: U(null), eje: U(new THREE.Vector2()),
    cerca: U(0.1), lejos: U(45), px: U(new THREE.Vector2()), invVP: U(new THREE.Matrix4()), VP: U(new THREE.Matrix4()), antesVP: U(new THREE.Matrix4()), ojo: U(new THREE.Vector3()), T: U(0), cuadro: U(0),
    tDen: U(null), tVel: U(null), tAlt: U(tAlt), tRui: U(texRuido), centro: U(new THREE.Vector2()), luzP: U(new THREE.Vector4()), luzC: U(new THREE.Color(0.75, 0.88, 1)), nieblaC: U(new THREE.Color()), nieblaFar: U(19), nieblaNear: U(2), densidad: U(1),
    enfoque: U(7), estela: U(0), solPant: U(new THREE.Vector4()), oscuro: U(0), calido: U(0), pleno: U(1), hayHielo: U(0), ...CIELO_U };
  const COM = `uniform highp sampler2D tColor; uniform highp sampler2D tDepth; uniform highp sampler2D tNiebla; uniform highp sampler2D tOcl; uniform highp sampler2D tBrillo; uniform highp sampler2D tBrillo2; uniform highp sampler2D tFuente; uniform highp sampler2D tDen; uniform highp sampler2D tAlt; uniform highp sampler2D tRui;
    uniform float cerca; uniform float lejos; uniform vec2 px; uniform vec2 eje; uniform mat4 invVP; uniform mat4 VP; uniform mat4 antesVP; uniform vec3 ojo; uniform float T; uniform float cuadro; uniform vec2 centro; uniform vec4 luzP; uniform vec3 luzC; uniform vec3 nieblaC; uniform float nieblaFar; uniform float nieblaNear; uniform float densidad;
    uniform float enfoque; uniform float estela; uniform vec4 solPant; uniform float oscuro; uniform float calido; uniform float pleno; uniform float hayHielo; ${GLSL_CIELO}
    /* (todas las texturas, en alta precisión: sin decirlo, en muchos móviles la profundidad se lee en 16 bits y la niebla sale a bloques) */
    vec2 fijo(vec2 uv) { return (floor(uv / px + 0.01) + 0.5) * px; }   /* (el centro del píxel: justo en el borde, cada tarjeta elige uno) */
    float prof(vec2 uv) { float z = texture2D(tDepth, fijo(uv)).x * 2.0 - 1.0; return 2.0 * cerca * lejos / (lejos + cerca - z * (lejos - cerca)); }
    vec3 mundo(vec2 uv) { uv = fijo(uv); vec4 w = invVP * vec4(vec3(uv, texture2D(tDepth, uv).x) * 2.0 - 1.0, 1.0); return w.xyz / w.w; }
    float damero(vec2 p) { vec2 a = mod(floor(p), 4.0), b = mod(a, 2.0), c = floor(a * 0.5); return (4.0 * (2.0 * mod(b.x + b.y, 2.0) + b.y) + 2.0 * mod(c.x + c.y, 2.0) + c.y + 0.5) / 16.0; }   /* (trama ordenada de 4 × 4: el suavizado, también de 4 × 4, la borra del todo) */
    vec3 sana(vec3 c) { return min(max(c, vec3(0.0)), vec3(4.0)); }   /* (ni valores inválidos ni puntos desmedidos: daban destellos) */
    float trama(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    float luz(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }\n`;
  const mNie = mat(COM + `const float L = ${L}.0;
    void main() {
      vec3 w = mundo(vUv), d = w - ojo; float D = max(length(d), 1e-3); d /= D;
      float t1 = min(D, 30.0), t0 = max(t1 - min(1.9 / max(abs(d.y), 0.08), 15.0), 0.6);
      float paso = (t1 - t0) / float(PASOS), t = t0 + paso * damero(gl_FragCoord.xy), tr = 1.0; vec3 suma = vec3(0.0); vec2 haciaSol = normalize(solDirA.xz + 1e-4) * 0.75 / L;
      vec3 claro = mix(nieblaC, vec3(1.0), 0.17 * (1.0 - oscuro)) * 0.95 + solColorA * solFuerzaA * 0.08, sombra = nieblaC * vec3(0.7, 0.755, 0.84);
      for (int i = 0; i < PASOS; i++) {
        vec3 p = ojo + d * t; vec2 uv = p.xz / L; vec4 a = texture2DLodEXT(tAlt, uv, 0.0); float h = p.y - a.r;
        vec2 dn = vec2(0.0); if (h > -1.5 && h < a.g * 1.7 + 0.05 && a.g > 0.05) dn = texture2DLodEXT(tDen, uv, 0.0).rg;
        if (dn.r + dn.g > 0.04 && h < a.g * (0.14 + 1.65 * smoothstep(0.08, 0.95, dn.r))) {   /* (el aire vacío, sin leer más) */
          float nv = 1.0 + log2(1.0 + t * 0.35); float r = texture2DLodEXT(tRui, vec2(dot(p.xz, vec2(0.95, 0.3)) * 0.062 - T * 0.014, dot(p.xz, vec2(-0.3, 0.95)) * 0.19 + p.y * 0.16), nv).a * 0.58 + texture2DLodEXT(tRui, vec2(dot(p.xz, vec2(0.95, 0.3)) * 0.17 - T * 0.034, dot(p.xz, vec2(-0.3, 0.95)) * 0.52 + p.y * 0.5), nv + 1.2).b * 0.42;   /* (estirada por el viento: jirones a ras, no bolas) */   /* (nivel de detalle dicho a mano: dentro de una condición la tarjeta no sabe cuál toca y salían cuadros) */
          float bulto = smoothstep(0.08, 0.95, dn.r), techo = a.g * (0.08 + 0.84 * bulto), s = smoothstep(1.1, 0.25, h / max(techo, 0.04) + (r - 0.5) * 1.7) * (0.05 + 0.9 * bulto);
          s *= (1.0 - smoothstep(15.0, 22.5, distance(p.xz, centro))) * smoothstep(3.0, 11.0, t) * step(0.05, a.g);
          if (s > 0.002) {
            float s2 = texture2DLodEXT(tDen, uv + haciaSol, 0.0).r, alSol = clamp(0.5 + (dn.r - s2) * 2.6 + (r - 0.5) * 1.5, 0.0, 1.0), arriba = exp(-max(techo - h, 0.0) * 1.9);
            vec3 col = mix(sombra, claro, clamp(arriba * 0.4 + alSol * 0.45 + 0.05, 0.0, 1.0)); col = mix(col, luz(col) * vec3(0.95, 0.985, 1.06), 0.8 * (1.0 - oscuro));   /* (del color de la nieve que levanta el viento, no crema) */
            vec3 lp = p - luzP.xyz; col += luzC * (luzP.w * 0.34 / (1.0 + dot(lp, lp) * 0.55) + dn.g * 0.24);   /* (la luz del bastón y la de la onda, dentro de la niebla) */
            float ab = 1.0 - exp(-s * paso * 0.95 * densidad); suma += tr * ab * col; tr *= 1.0 - ab; if (tr < 0.03) break;
          } }
        t += paso; }
      // La niebla suave de más arriba (de metro y medio a unos siete): velos que lleva la misma corriente, con pocos pasos.
      { float fin = min(D, 27.0), pa = (fin - 2.0) / float(PASOS_A), q = 2.0 + pa * damero(gl_FragCoord.xy + 2.0), trA = 1.0; vec3 sA = vec3(0.0);
        if (pa > 0.0) for (int i = 0; i < PASOS_A; i++) {
          vec3 p = ojo + d * q; vec2 uv = p.xz / L; vec4 a = texture2DLodEXT(tAlt, uv, 0.0); float h = p.y - a.r;
          if (h > 0.2 && h < 9.0 && a.g > 0.05) {
            vec3 dn = texture2DLodEXT(tDen, uv, 0.0).rgb; float r1 = texture2DLodEXT(tRui, p.xz * 0.062 + vec2(-T * 0.014, p.y * 0.07), 1.5).a * 0.6 + texture2DLodEXT(tRui, p.xz * 0.17 + vec2(-T * 0.03, p.y * 0.2), 2.5).a * 0.4;
            float s = smoothstep(0.3, 1.0, dn.b * 0.75 + r1 * 0.55) * smoothstep(0.3, 2.6, h) * (1.0 - smoothstep(3.0, 7.6, h + (r1 - 0.5) * 4.0)) * (1.0 - smoothstep(14.0, 22.0, distance(p.xz, centro))) * smoothstep(2.0, 7.5, q);
            if (s > 0.002) { float alSol = clamp(0.55 + (dn.b - texture2DLodEXT(tDen, uv + haciaSol * 2.0, 0.0).b) * 2.0 + (r1 - 0.5) * 1.1 + (h - 3.5) * 0.07, 0.0, 1.0); vec3 lp = p - luzP.xyz;
              vec3 col = mix(sombra, claro, alSol) + luzC * (luzP.w * 0.3 / (1.0 + dot(lp, lp) * 0.4) + dn.g * 0.2); float ab = 1.0 - exp(-s * pa * 0.085 * densidad * (1.0 - 0.5 * oscuro)); sA += trA * ab * col; trA *= 1.0 - ab; } }
          q += pa; }
        suma = sA + trA * suma; tr *= trA; }
      gl_FragColor = vec4(suma, 1.0 - tr);
    }`, c, { PASOS, PASOS_A: TACTIL ? 5 : 8 });
  // Suavizado que respeta los bordes (compara la profundidad): sirve para la niebla y para la oclusión.
  const mSua = mat(COM + `void main() { float d0 = prof(vUv), n = 0.0; vec4 s = vec4(0.0); for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 uv = vUv + (vec2(float(x), float(y)) - 0.5) * eje; float k = exp(-abs(prof(uv) - d0) / (0.12 + d0 * 0.07)) + 1e-3; s += texture2D(tFuente, uv) * k; n += k; } gl_FragColor = s / n; }`, c);
  const mOcl = mat(COM + `void main() {
      float d0 = prof(vUv), g = damero(gl_FragCoord.xy), ao = 0.0, con = 0.0, ray = 0.0;
      if (d0 < min(nieblaFar, 34.0)) {
        vec3 p = mundo(vUv); vec2 e = px * 2.0; vec3 dx1 = mundo(vUv + vec2(e.x, 0.0)) - p, dx2 = p - mundo(vUv - vec2(e.x, 0.0)), dy1 = mundo(vUv + vec2(0.0, e.y)) - p, dy2 = p - mundo(vUv - vec2(0.0, e.y));
        vec3 n = normalize(cross(dot(dx1, dx1) < dot(dx2, dx2) ? dx1 : dx2, dot(dy1, dy1) < dot(dy2, dy2) ? dy1 : dy2)); if (dot(n, ojo - p) < 0.0) n = -n;
        float R = 0.95, rp = R / d0 * 0.95;
        for (int i = 0; i < MUES; i++) { float a = (float(i) + g) * 2.4, r = (float(i) + 0.6) / float(MUES); vec3 v = mundo(vUv + vec2(cos(a) * px.x / px.y, sin(a)) * r * rp) - p; float vv = dot(v, v); ao += max(0.0, dot(v, n) / sqrt(vv + 1e-4) - 0.12) * max(0.0, 1.0 - vv / (R * R)); }
        ao = min(1.0, ao * 2.3 / float(MUES));
        // Sombra de contacto: unos pasos hacia la luz por la propia imagen.
        vec3 q = p + n * 0.03; for (int i = 0; i < 9; i++) { q += solDirA * (0.045 + 0.02 * float(i)) * (0.6 + 0.8 * g); vec4 s = VP * vec4(q, 1.0); vec2 uv = s.xy / s.w * 0.5 + 0.5; if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break; float f = s.w - prof(uv); if (f > 0.03 && f < 0.7) { con = 1.0 - float(i) / 11.0; break; } }
        con *= smoothstep(0.04, 0.24, dot(n, solDirA)) * smoothstep(0.0, 0.05, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));   /* (solo donde da el sol: la ladera a contraluz ya está en sombra) */
      }
      // Rayos de sol: cuánto cielo libre hay entre el píxel y el sol.
      if (solPant.w > 0.01) { vec2 v = solPant.xy - vUv; v *= min(1.0, 0.6 / length(v)); float t = 0.0; for (int i = 0; i < 12; i++) { vec2 uv = vUv + v * (float(i) + g) / 12.0; if (uv.x < 0.0 || uv.x > 1.0 || uv.y > 1.0) { t += 0.75; continue; } t += smoothstep(nieblaFar * 0.45, nieblaFar * 0.95, prof(uv)); } ray = t / 12.0; }
      gl_FragColor = vec4(ao, con, ray, 1.0); }`, c, { MUES: TACTIL ? 7 : 12 });
  const mUmb = mat(COM + `void main() { vec3 s = vec3(0.0); float n = 0.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, (i == 0 || i == 2) ? -1.0 : 1.0); vec3 k = min(sana(texture2D(tColor, vUv + o * px * 1.5).rgb), vec3(2.2)); float l = luz(k), pe = 1.0 / (1.0 + l * l); s += k * smoothstep(1.02, 1.9, l) * pe; n += pe; } gl_FragColor = vec4(s / n, 1.0); }`, c);
  const mBor = mat(COM + `void main() { vec3 s = texture2D(tFuente, vUv).rgb * 0.227; s += (texture2D(tFuente, vUv + eje * 1.385).rgb + texture2D(tFuente, vUv - eje * 1.385).rgb) * 0.316 + (texture2D(tFuente, vUv + eje * 3.231).rgb + texture2D(tFuente, vUv - eje * 3.231).rgb) * 0.0703; gl_FragColor = vec4(s, 1.0); }`, c);
  const MU = [[0.0, 0.5], [0.48, 0.16], [0.29, -0.4], [-0.29, -0.4], [-0.48, 0.16], [0.0, 1.0], [0.87, 0.5], [0.87, -0.5], [0.0, -1.0], [-0.87, -0.5], [-0.87, 0.5], [0.5, 0.87]];
  const mFin = mat(COM + `
    vec3 suavizar(vec2 uv) {
      vec3 c = sana(texture2D(tColor, uv).rgb); float n = luz(sana(texture2D(tColor, uv + vec2(0.0, px.y)).rgb)), s = luz(sana(texture2D(tColor, uv - vec2(0.0, px.y)).rgb)), e = luz(sana(texture2D(tColor, uv + vec2(px.x, 0.0)).rgb)), o = luz(sana(texture2D(tColor, uv - vec2(px.x, 0.0)).rgb)), l = luz(c);
      if (max(max(n, s), max(max(e, o), l)) - min(min(n, s), min(min(e, o), l)) < 0.04) return c;
      vec2 b = normalize(vec2(-(n - s), e - o) + 1e-5) * px; return mix(c, 0.5 * (sana(texture2D(tColor, uv + b * 0.6).rgb) + sana(texture2D(tColor, uv - b * 0.6).rgb)), 0.7); }
    vec4 niebla(vec2 uv, float d0) { vec4 s = vec4(0.0); float n = 0.0; for (int i = 0; i < 4; i++) { vec2 q = uv + vec2(i < 2 ? -1.0 : 1.0, (i == 0 || i == 2) ? -1.0 : 1.0) * px * ${(DIV / 2).toFixed(1)}; float k = exp(-abs(prof(q) - d0) / (0.1 + d0 * 0.06)) + 1e-3; s += texture2D(tNiebla, q) * k; n += k; } return s / n; }
    void main() {
      float d = prof(vUv), g = trama(gl_FragCoord.xy + cuadro * 5.588); vec3 w = mundo(vUv), dir = normalize(w - ojo); vec3 col = suavizar(vUv);
      // Estela de movimiento: según cuánto se ha movido cada punto del mundo en la imagen (el protagonista, nítido).
      if (estela > 0.01 && pleno > 0.5) { vec4 a = antesVP * vec4(w, 1.0); vec2 v = (vUv - (a.xy / a.w * 0.5 + 0.5)) * estela * smoothstep(0.7, 2.6, abs(d - enfoque)); float m = length(v); v *= min(1.0, 0.03 / max(m, 1e-5));
        if (m > 0.0012) { vec3 s = col; for (int i = 1; i < 7; i++) s += texture2D(tColor, clamp(vUv + v * ((float(i) + g) / 7.0 - 0.5), 0.001, 0.999)).rgb; col = s / 7.0; } }
      // Profundidad de campo.
      float cer = 1.0 - smoothstep(enfoque * 0.2, enfoque * 0.8, d), coc = clamp(cer * 1.6 + smoothstep(enfoque * 2.4, enfoque * 6.0, d) * 0.75, 0.0, 1.0) * pleno;
      if (coc > 0.02) { vec2 r = px * coc * (3.2 + 5.0 * cer); vec3 s = col; ${MU.map(([x, y]) => `s += texture2D(tColor, vUv + vec2(${x.toFixed(2)}, ${y.toFixed(2)}) * r).rgb;`).join(" ")} col = s / ${MU.length + 1}.0; }
      float velo = smoothstep(nieblaNear, nieblaFar, d);   /* (cuánto tapa la niebla general) */
      // Reflejo de la escena en lo pulido.
      if (hayHielo > 0.5 && pleno > 0.5) { float re = 1.0 - texture2D(tColor, vUv).a; if (re > 0.02 && velo < 0.95) {
        vec3 n = normalize(cross(dFdx(w), dFdy(w))); if (dot(n, dir) > 0.0) n = -n; if (n.y > 0.75) n = vec3(0.0, 1.0, 0.0);
        n = normalize(n + (texture2DLodEXT(tRui, w.xz * 0.35 + w.y * 0.2, 1.5).rgb - 0.5) * 0.07); vec3 rf = reflect(dir, n), q = w + n * 0.05; vec3 cR = cieloHDR(rf, 0.2); float av = 0.22 * (0.7 + 0.6 * g);
        for (int i = 0; i < 18; i++) { q += rf * av; av *= 1.2; vec4 s = VP * vec4(q, 1.0); if (s.w < 0.1) break; vec2 uv = s.xy / s.w * 0.5 + 0.5; if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break; float f = s.w - prof(uv); if (f > 0.02 && f < av * 1.8 + 0.25) { float bo = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x) * smoothstep(1.0, 0.85, uv.y) * smoothstep(0.0, 0.08, uv.y); cR = mix(cR, sana(texture2D(tColor, uv).rgb), bo); break; } }
        col = mix(col, cR, re * (0.18 + 0.82 * pow(1.0 - max(dot(-dir, n), 0.0), 3.0))); } }
      { float mx = max(col.r, max(col.g, col.b)); if (mx > 0.86) col *= (0.86 + (1.0 - exp(-(mx - 0.86) / 0.5)) * 0.16) / mx; }   /* (la nieve muy iluminada no se quema: conserva su dibujo) */
      vec4 oc = texture2D(tOcl, vUv);
      col *= mix(vec3(1.0), vec3(0.42, 0.5, 0.64), oc.r * (1.0 - velo) * 0.95);
      col *= mix(vec3(1.0), vec3(0.6, 0.68, 0.82), oc.g * (1.0 - velo) * (0.42 + 0.3 * min(1.0, solFuerzaA)));
      // La niebla general toma la luz del cielo hacia el que se mira, con bancos que pasan despacio.
      { vec3 cd = cieloHDR(dir, 0.0); float az = atan(dir.x, -dir.z); float nu = texture2DLodEXT(tRui, vec2(az * 0.32 + T * 0.0016, dir.y * 0.7 - T * 0.0007), 1.0).a * 0.65 + texture2DLodEXT(tRui, vec2(az * 0.95 - T * 0.003, dir.y * 1.9), 2.0).b * 0.35;
        col += (cd - cieloC) * velo * (1.0 - oscuro); col *= 1.0 + (nu - 0.5) * 0.13 * velo * (1.0 - oscuro); }
      col += solColorA * solPant.w * (oc.b - 0.45) * (0.25 + 0.75 * velo) * 0.4;
      vec4 ni = niebla(vUv, d); col = col * (1.0 - ni.a) + ni.rgb;
      { float a = clamp(dot(luzP.xyz - ojo, dir), 0.0, d); vec3 q = ojo + dir * a - luzP.xyz; col += luzC * luzP.w * 0.022 / (0.16 + dot(q, q)); }   /* (el bastón ilumina el aire) */
      col += texture2D(tBrillo, vUv).rgb * 0.4 + texture2D(tBrillo2, vUv).rgb * 0.5;
      // Etalonaje: más cuerpo en las sombras, frías, y luces algo cálidas; las muy altas no se queman.
      { float l = luz(col); vec3 c1 = max(col * mix(vec3(0.965, 0.993, 1.03), vec3(1.004, 1.0, 0.998), smoothstep(0.3, 0.9, l)), 0.0); 
        c1 = mix(c1, pow(c1, vec3(1.42)) * 1.035, 0.72 * smoothstep(0.08, 0.55, l) * (1.0 - oscuro * 0.7)); c1 = mix(c1, 0.84 + (1.0 - exp(-(c1 - 0.84) / 0.16)) * 0.16, step(0.84, c1)); col = max(mix(vec3(luz(c1)), c1, mix(0.8, 1.0, smoothstep(0.4, 0.88, l)) + 0.25 * smoothstep(0.02, 0.12, c1.r - c1.b)), 0.0); }   /* (los azules de la sombra, contenidos; la capa, viva) */   /* (los medios bajan y los blancos se quedan: la nieve conserva su volumen) */
      vec2 vi = (vUv - 0.5) * vec2(1.05, 0.95); col *= 1.0 - smoothstep(0.12, 0.62, dot(vi, vi) * 1.35) * 0.17;
      col += (fract(sin(dot(gl_FragCoord.xy + mod(cuadro, 61.0) * 7.3, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.016;
      gl_FragColor = vec4(col, 1.0);
    }`, c);
  let antesPos = new THREE.Vector3(), antesSuelo = true, antesAparta = 0, caida = 0, onda = 0, primera = 40; const _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _antesOjo = new THREE.Vector3(), centroOnda = new THREE.Vector3();
  function fluido(dt) {
    fl.dt.value = dt; fl.T.value += dt; const v = _s.copy(pos).sub(antesPos).multiplyScalar(1 / Math.max(dt, 0.004)); if (v.lengthSq() > 900) v.set(0, 0, 0);
    if (enSuelo && !antesSuelo) caida = Math.min(1, Math.abs(antesVy) / 12 + 0.25); antesSuelo = enSuelo; antesVy = vel.y; antesPos.copy(pos);
    if (nieblaLago.aparta > antesAparta + 0.5) { onda = 1; centroOnda.copy(pos); } antesAparta = nieblaLago.aparta;
    const cerca = clamp(1 - (pos.y - alturaTerreno(pos.x, pos.z)) / 1.6, 0, 1), ve = Math.hypot(v.x, v.z);
    golpes[0].set(pos.x, pos.z, v.x * 0.85, v.z * 0.85); golpesR[0].set(0.75 * cerca, 5 + ve * 2.2, 2 + ve * 1.6, 0);
    golpes[1].set(pos.x, pos.z, 0, 0); golpesR[1].set(caida > 0.02 ? 2.2 : 0, 60 * caida, 6 * caida, 0); caida *= Math.exp(-dt * 7);
    golpes[2].set(centroOnda.x, centroOnda.z, 0, 0); golpesR[2].set(onda > 0.02 ? 3 + (1 - onda) * 8 : 0, 110 * onda, 9 * onda, onda); onda *= Math.exp(-dt * 2.2);
    golpes[3].set(baston.position.x, baston.position.z, 0, 0); golpesR[3].set(brilloBaston > 0.3 ? 1.6 : 0, 8 * brilloBaston, 0, brilloBaston * 0.3);
    fl.tVel.value = vA.texture; pasa(mVel, vB); [vA, vB] = [vB, vA]; fl.tVel.value = vA.texture; pasa(mDiv, dv); fl.tDiv.value = dv.texture;
    for (let i = 0; i < VUELTAS; i++) { fl.tPre.value = pA.texture; pasa(mPre, pB); [pA, pB] = [pB, pA]; } fl.tPre.value = pA.texture;
    pasa(mGra, vB); [vA, vB] = [vB, vA]; fl.tVel.value = vA.texture; fl.tDen.value = dA.texture; pasa(mDen, dB); [dA, dB] = [dB, dA]; c.tDen.value = dA.texture; c.tVel.value = vA.texture;
  }
  let antesVy = 0, tAntes = 0, sinOcl = false;
  const api = {
    u: c, densidad: 1,
    ajustar(w, h) { const pr = renderer.getPixelRatio(), W = Math.max(2, Math.round(w * pr)), H = Math.max(2, Math.round(h * pr)), m = [Math.ceil(W / 2), Math.ceil(H / 2)], q = [Math.ceil(W / 4), Math.ceil(H / 4)], o = [Math.ceil(W / 10), Math.ceil(H / 10)];
      rE.setSize(W, H); for (const r of [rO, rO2]) r.setSize(...m); for (const r of [rN, rN2]) r.setSize(Math.ceil(W / DIV), Math.ceil(H / DIV)); for (const r of [rB1, rB2]) r.setSize(...q); for (const r of [rB3, rB4]) r.setSize(...o); c.px.value.set(1 / W, 1 / H); },
    dibujar() {
      const ahora = performance.now(), dt = clamp((ahora - tAntes) / 1000, 0.004, 0.034); tAntes = ahora; const pleno = calidad.nivel < 2 && !TACTIL, dF = scene.fog.color;
      // Lo que cambia con la zona: el sol, el color de la bruma, la oscuridad de las cuevas.
      CIELO_U.cieloC.value.copy(dF); CIELO_U.solDirA.value.copy(sol.position).sub(sol.target.position).normalize(); CIELO_U.solColorA.value.copy(dF).multiplyScalar(1.08).lerp(sol.color, clamp(sol.intensity * 3, 0, 1)); CIELO_U.solFuerzaA.value = Math.max(0.12, sol.intensity * 1.6) * clamp(renderer.toneMappingExposure * 1.1, 0, 1); c.T.value += dt; c.cuadro.value = (c.cuadro.value + 1) % 64;
      const lum = dF.r * 0.3 + dF.g * 0.59 + dF.b * 0.11; c.oscuro.value = clamp(1 - lum / 0.7, 0, 1); c.nieblaC.value.copy(dF); c.nieblaFar.value = scene.fog.far; c.nieblaNear.value = scene.fog.near;
      const p6 = pos.z < CUEVA7.z + 30 && pos.z > CUEVA7.z - 30 ? 0.35 : 1; api.densidad = lerp(api.densidad, p6, 1 - Math.exp(-dt * 2)); c.densidad.value = api.densidad; c.pleno.value = pleno ? 1 : 0; c.hayHielo.value = pos.z < HIELO.desde + 40 ? 1 : 0;
      renderer.setRenderTarget(rE); renderer.render(scene, camara);
      camara.updateMatrixWorld(); _m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); const salto = _antesOjo.distanceToSquared(camara.position) > 4; c.antesVP.value.copy(salto ? _m : c.VP.value); _antesOjo.copy(camara.position); c.VP.value.copy(_m); c.invVP.value.copy(_m).invert();
      c.ojo.value.copy(camara.position); c.cerca.value = camara.near; c.lejos.value = camara.far; c.centro.value.set(pos.x, pos.z); c.enfoque.value = Math.max(2, camara.position.distanceTo(pos)); c.estela.value = salto ? 0 : clamp(0.55 * 0.0167 / dt, 0.2, 1);
      baston.userData.luz.getWorldPosition(_s); c.luzP.value.set(_s.x, _s.y, _s.z, brilloBaston);
      { const s = _s.copy(camara.position).addScaledVector(CIELO_U.solDirA.value, 100).project(camara), delante = CIELO_U.solDirA.value.dot(camara.getWorldDirection(_antesDir)) > 0.05; c.solPant.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5, 0, delante && pleno ? clamp(sol.intensity * 1.5, 0, 0.7) * (1 - c.oscuro.value) : 0); }
      alturas(); if (primera) { const n = primera; primera = 0; for (let i = 0; i < n; i++) fluido(0.033); } fluido(dt);
      pasa(mNie, rN); c.tFuente.value = rN.texture; c.eje.value.set(c.px.value.x * DIV, c.px.value.y * DIV); pasa(mSua, rN2);
      if (calidad.nivel < 3) { c.eje.value.set(c.px.value.x * 2, c.px.value.y * 2); pasa(mOcl, rO); c.tFuente.value = rO.texture; pasa(mSua, rO2); } else if (!sinOcl) { renderer.setRenderTarget(rO2); renderer.setClearColor(0x000000, 0); renderer.clear(); } sinOcl = calidad.nivel >= 3;
      pasa(mUmb, rB1); const X = c.px.value.x, Y = c.px.value.y; c.tFuente.value = rB1.texture; c.eje.value.set(X * 4, 0); pasa(mBor, rB2); c.tFuente.value = rB2.texture; c.eje.value.set(0, Y * 4); pasa(mBor, rB1);
      c.tFuente.value = rB1.texture; c.eje.value.set(X * 10, 0); pasa(mBor, rB3); c.tFuente.value = rB3.texture; c.eje.value.set(0, Y * 10); pasa(mBor, rB4); c.tBrillo.value = rB1.texture;
      pasa(mFin, null);
    },
  };
  const _antesDir = new THREE.Vector3(); AAA_P = api; return api;
})() : null;

// Halo suave: Blizzard, su capa, el bastón, las estelas y las chispas se dibujan aparte, pequeños, y se ponen
// encima desenfocados y tenues: un brillo difuso que suaviza sus contornos (y las imperfecciones del modelado).
const SUAVE = !/[?&]nitido/.test(location.search);   // (aspecto suave, salvo con ?nitido)
// (sin pase aparte: un halo dibujado encima se veía a través de las rocas que tapan a Blizzard)
const suavizado = { hecho: false, mats: new Set() };
function suavizarMat(m, rim) {   // textura algo desenfocada y, en Blizzard, un brillo suave y frío en el contorno
  if (!m || suavizado.mats.has(m)) return; suavizado.mats.add(m); const prev = m.onBeforeCompile, clave = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => "";
  m.onBeforeCompile = (sh, rr) => { if (prev) prev.call(m, sh, rr);
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#ifdef USE_MAP\n vec4 texelColor = texture2D( map, vUv, 2.3 ); texelColor = mapTexelToLinear( texelColor ); diffuseColor *= texelColor;\n#endif");
    if (rim && sh.fragmentShader.includes("vViewPosition")) sh.fragmentShader = sh.fragmentShader.replace("#include <tonemapping_fragment>", "{ float rimS = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); gl_FragColor.rgb += vec3(0.9, 0.93, 1.0) * pow(rimS, 1.9) * 0.28; }\n#include <tonemapping_fragment>"); };
  m.customProgramCacheKey = () => clave() + (rim ? "|suaveR" : "|suave"); m.needsUpdate = true;
}
function suavizar() {
  suavizado.hecho = true; const mats = (o, rim) => o.traverse(q => { if (q.isMesh) [].concat(q.material).forEach(m => suavizarMat(m, rim)); });
  mats(blizzard, true); if (capaTela) mats(capaTela.malla, true); mats(estela.m, false);
  if (chispas) for (const c of chispas) suavizarMat(c.m.material, false); else suavizado.hecho = false;   // (las chispas, cuando existan)
}
// ─── Copos en la corriente ──────────────────────────────────────────────────
// Los que caen del cielo y los que barren el suelo: los mueve la tarjeta, fijos al mundo (no van pegados a la cámara),
// y la misma corriente de la niebla los empuja: se arremolinan al pasar, al caer y con la onda.
const coposVivos = avanzado ? (() => {
  const nC = TACTIL ? 2800 : 4400, nB = TACTIL ? 900 : 1500, n = nC + nB, a = new Float32Array(n * 3), b = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { a.set([Math.random(), Math.random(), Math.random()], i * 3); b.set([Math.random(), Math.random(), Math.pow(Math.random(), 2.2), i < nC ? 0 : 1], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("semilla", new THREE.BufferAttribute(b, 4));
  const A = avanzado.u, U = v => ({ value: v }), u = { ojo: A.ojo, tVel: A.tVel, tAlt: A.tAlt, luzP: A.luzP, luzC: A.luzC, nieblaC: A.nieblaC, nieblaFar: A.nieblaFar, T: U(0), cae: U(new THREE.Vector3()), barre: U(new THREE.Vector2()), alto: U(600), kCae: U(0), kFl: U(1), oscuro: A.oscuro };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 semilla; uniform vec3 ojo; uniform highp sampler2D tVel; uniform highp sampler2D tAlt; uniform float T; uniform vec3 cae; uniform vec2 barre; uniform float alto; uniform float kCae; uniform float kFl; uniform float nieblaFar; uniform vec4 luzP; varying float vA; varying float vCielo; varying float vLuz; varying vec2 vForma;
      void main() {
        float k = 0.65 + 0.7 * semilla.x, f = semilla.y * 6.2832; vec3 p, C = semilla.w < 0.5 ? vec3(23.0, 12.0, 23.0) : vec3(36.0, 1.0, 36.0), w0 = ojo + vec3(0.0, 1.5, 0.0);
        if (semilla.w < 0.5) { p = position * C + cae * k + vec3(sin(T * (0.5 + semilla.x) + f), 0.0, cos(T * (0.4 + 0.8 * semilla.y) + f * 1.7)) * (0.25 + 0.35 * semilla.x); p = w0 + mod(p - w0 + C * 0.5, C) - C * 0.5; }
        else { p = position * C; p.xz += barre * k; p.xz = w0.xz + mod(p.xz - w0.xz + C.xz * 0.5, C.xz) - C.xz * 0.5; }
        float suelo = texture2D(tAlt, p.xz / 48.0).r; if (semilla.w > 0.5) p.y = suelo + 0.04 + position.y * position.y * 1.5 + 0.1 * sin(T * 2.3 + f);
        vec2 v = texture2D(tVel, p.xz / 48.0).xy; float cerca = kFl * exp(-max(p.y - suelo - 1.4, 0.0) * 0.4); p.xz += v * 0.26 * cerca; p.y += min(length(v), 7.0) * (0.03 + 0.11 * semilla.x) * cerca;   /* (la corriente los aparta y los levanta) */
        vec3 e = p - ojo; float d = length(e); vec4 q = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q;
        float px = alto * (semilla.w < 0.5 ? 0.038 + 0.075 * semilla.z : 0.024 + 0.03 * semilla.z) / max(-q.z, 0.1), pm = max(px, 2.4);
        gl_PointSize = min(pm, 60.0); vA = min(1.0, px * px / (pm * pm) + 0.45) * smoothstep(0.5, 2.2, d) * (1.0 - smoothstep(semilla.w < 0.5 ? 8.0 : 12.0, semilla.w < 0.5 ? 11.4 : 16.5, length(e.xz))) * (1.0 - 0.6 * smoothstep(3.0, nieblaFar, d)) * (semilla.w < 0.5 ? kCae : 0.6) * (suelo < -15.0 && semilla.w > 0.5 ? 0.0 : 1.0) / (1.0 + max(px - 11.0, 0.0) * 0.08);   /* (los que pasan rozando la cámara, grandes y tenues) */
        if (vA < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        vCielo = smoothstep(-0.06, 0.22, e.y / d); vec3 l = p - luzP.xyz; vLuz = luzP.w * 0.9 / (1.0 + dot(l, l) * 0.8); vForma = vec2(f, 0.03 + 0.07 * semilla.x);
      }`,
    fragmentShader: `uniform vec3 nieblaC; uniform vec3 luzC; uniform float oscuro; varying float vA; varying float vCielo; varying float vLuz; varying vec2 vForma;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q), an = atan(q.y, q.x); r *= 1.0 + vForma.y * cos(an * 3.0 + vForma.x) + 0.07 * cos(an * 5.0 - vForma.x * 2.0); float a = (1.0 - smoothstep(0.1, 0.95, r)) * vA; if (a < 0.004) discard;
        vec3 col = mix(mix(vec3(1.02, 1.03, 1.05), nieblaC * vec3(0.72, 0.77, 0.86), vCielo * 0.8), nieblaC * 1.2, oscuro * 0.7) + luzC * vLuz;   /* (contra el cielo claro, más grises: así se ven también ahí, como los de verdad) */
        gl_FragColor = vec4(col, a * 0.92); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 6; p.userData.sinTape = true; p.raycast = () => {}; scene.add(p);
  return { p, u, actualizar(dt, c, lluv, cueva) {
    copos.visible = nevada.visible = false; u.T.value += dt; const R = rachaViento;
    u.cae.value.x += (-0.55 - c.nx * R * 3.2) * dt; u.cae.value.z += (0.18 - c.nz * R * 3.2) * dt; u.cae.value.y -= 1.05 * dt; u.barre.value.x += (-4.5 - c.nx * R * 9) * dt; u.barre.value.y += (0.6 - c.nz * R * 9) * dt;
    const fuera = Math.max(suave(SALIDA_CUEVA_Z + 6, SALIDA_CUEVA_Z - 14, pos.z), 0.75 * suave(HIELO.hasta - 14, HIELO.hasta + 8, pos.z));   // (dentro de las cuevas no nieva)
    u.kCae.value = fuera * lluv * cueva; u.alto.value = renderer.domElement.height / (2 * Math.tan(camara.fov * Math.PI / 360)); u.kFl.value = calidad.nivel < 4 ? 1 : 0; if (calidad.nivel >= 4) u.ojo.value.copy(camara.position);
  } };
})() : null;
// ─── Polvo, nieve y luz ─────────────────────────────────────────────────────
// Un solo grupo de partículas para todos los efectos: las mueve la tarjeta (aquí solo se dice dónde nace cada una).
// Tipos: 0, nube de nieve en polvo; 1, grumos que saltan y caen; 2, luz que se abre; 3, luz que acude al bastón.
const fx = (() => {
  const N = TACTIL ? 640 : 1200, p0 = new Float32Array(N * 3), v0 = new Float32Array(N * 4), d0 = new Float32Array(N * 4), g = new THREE.BufferGeometry(); for (let i = 0; i < N; i++) v0[i * 4 + 3] = -99;
  const at = [["position", p0, 3], ["vel", v0, 4], ["dat", d0, 4]].map(([n, a, k]) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; });
  const u = { T: { value: 0 }, punta: { value: new THREE.Vector3() }, alto: { value: 600 }, nieblaC: { value: scene.fog.color }, lejos: { value: 19 }, ruido: { value: texRuido }, sombra: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, premultipliedAlpha: true,
    vertexShader: `attribute vec4 vel; attribute vec4 dat; uniform float T; uniform vec3 punta; uniform float alto; uniform float lejos; varying vec4 vD; varying float vA;
      void main() { float t = T - vel.w, s = t / max(dat.x, 0.01), tam = dat.y; vec3 p = position; vA = 0.0; vD = vec4(dat.z, dat.w, s, 0.0);
        if (t < 0.0 || s >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
        if (dat.z < 0.5) { p += vel.xyz * (1.0 - exp(-2.6 * t)) / 2.6; p.x -= 0.35 * t * t; tam *= 0.55 + 1.5 * sqrt(s); vA = smoothstep(0.0, 0.06, s) * pow(1.0 - s, 1.6) * 0.42; }
        else if (dat.z < 1.5) { p += vel.xyz * t; p.y = max(p.y - 4.9 * t * t, position.y - 0.12); vA = 1.0 - smoothstep(0.75, 1.0, s); }
        else if (dat.z < 2.5) { p += vel.xyz * (1.0 - exp(-2.0 * t)) / 2.0; p += 0.12 * vec3(sin(t * 5.0 + dat.w * 40.0), sin(t * 3.7 + dat.w * 17.0), cos(t * 4.3 + dat.w * 29.0)) * s; tam *= 1.0 - 0.6 * s; vA = smoothstep(0.0, 0.08, s) * (1.0 - s); }
        else { float a = s * s * (3.0 - 2.0 * s), g = (1.0 - a) * 0.7 * a * 4.0, w = t * 7.0 + dat.w * 6.28; p = mix(position, punta, a) + vec3(cos(w), 0.4 * sin(w * 0.7), sin(w)) * g * 0.35; tam *= 1.0 - 0.5 * s; vA = smoothstep(0.0, 0.15, s) * (1.0 - smoothstep(0.9, 1.0, s)); }
        vec4 q = viewMatrix * vec4(p, 1.0); float d = -q.z; gl_Position = projectionMatrix * q; float px = alto * tam / max(d, 0.1); gl_PointSize = clamp(px, 1.5, 260.0);
        vA *= smoothstep(0.35, dat.z < 0.5 ? 2.2 : 0.8, d) * (1.0 - smoothstep(lejos * 0.7, lejos * 1.6, d)); vD.w = clamp((px - 2.0) / 6.0, 0.0, 1.0); }`,
    fragmentShader: `uniform sampler2D ruido; uniform vec3 nieblaC; uniform float sombra; varying vec4 vD; varying float vA;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q), a; vec3 c;
        if (vD.x < 0.5) { float w = vD.y * 6.28, cs = cos(w), sn = sin(w); vec2 k = mat2(cs, -sn, sn, cs) * q; float n = ${texRuido ? "texture2D(ruido, k * 0.22 + vD.y * 7.0 + vD.z * 0.05).b" : "0.6"}; a = (1.0 - smoothstep(0.15, 1.0, r + (0.5 - n) * 0.9)) * (1.0 - smoothstep(0.45, 0.98, r)) * vA; c = mix(nieblaC * vec3(0.74, 0.82, 0.96), mix(nieblaC, vec3(0.9, 0.95, 1.04), 0.75), clamp(0.55 - q.y * 0.35 + (n - 0.5) * 0.7, 0.0, 1.0)) * sombra; }
        else if (vD.x < 1.5) { a = (1.0 - smoothstep(0.55, 1.0, r)) * vA; c = mix(vec3(0.74, 0.8, 0.92), vec3(1.0), clamp(0.6 - q.y * 0.6, 0.0, 1.0)) * sombra; }
        else { float n = exp(-r * r * 14.0), h = pow(max(0.0, 1.0 - r), 2.2) * 0.38; gl_FragColor = vec4(vec3(1.0, 0.985, 0.95) * (n * 1.7 + h) * vA, (n * 0.75 + h * 0.4) * vA); return; }
        if (a < 0.004) discard; gl_FragColor = vec4(c * a, a); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 7; o.userData.sinTape = true; o.raycast = () => {}; o.visible = false; scene.add(o);
  const R = (a, b) => a + Math.random() * (b - a); let i = 0, sucio = false, hasta = -1, antes = true, vy = 0, paso = 0, pie = 1, ondaR = -1; const ax = new THREE.Vector3();
  const nace = (tipo, x, y, z, vx, vy, vz, vida, tam, espera = 0) => { p0[i * 3] = x; p0[i * 3 + 1] = y; p0[i * 3 + 2] = z; const k = i * 4; v0[k] = vx; v0[k + 1] = vy; v0[k + 2] = vz; v0[k + 3] = u.T.value + espera; d0[k] = vida; d0[k + 1] = tam; d0[k + 2] = tipo; d0[k + 3] = Math.random(); i = (i + 1) % N; sucio = true; hasta = Math.max(hasta, u.T.value + espera + vida); };
  const grosor = (x, z) => nieveViva ? nieveViva.gruesoNieve(x, z) : 0.1, piso = (x, z) => { const t = alturaTerreno(x, z); return t < -5 ? null : t + grosor(x, z) * 0.8; };
  // Una nube de nieve en polvo con grumos: f, la fuerza.
  const nube = (x, y, z, f = 1, n = 10, radio = 0.3) => { for (let k = 0; k < n; k++) { const a = R(0, 6.28), c = Math.cos(a), s = Math.sin(a), q = R(0.4, 1); nace(0, x + c * radio * q, y + R(0.02, 0.2) * f, z + s * radio * q, c * R(0.8, 2.6) * f, R(0.3, 1.5) * f, s * R(0.8, 2.6) * f, R(0.7, 1.5) * (0.7 + 0.3 * f), R(0.35, 0.8) * (0.5 + 0.5 * f)); }
    for (let k = 0; k < n * 0.9; k++) { const a = R(0, 6.28), v = R(0.8, 2.6) * f; nace(1, x + Math.cos(a) * radio, y + 0.05, z + Math.sin(a) * radio, Math.cos(a) * v, R(1, 3) * Math.sqrt(f), Math.sin(a) * v, R(0.45, 0.9), R(0.018, 0.05)); } };
  const luz = (x, y, z, n, v = 1.6, tam = 0.16) => { for (let k = 0; k < n; k++) { ax.set(R(-1, 1), R(-0.6, 1), R(-1, 1)).normalize().multiplyScalar(R(0.3, 1) * v); nace(2, x, y, z, ax.x, ax.y, ax.z, R(0.5, 1.2), R(0.4, 1) * tam); } };
  const acude = (x, y, z, n, radio, vida = 0.6, tam = 0.12) => { for (let k = 0; k < n; k++) { ax.set(R(-1, 1), R(-1, 1), R(-1, 1)).normalize().multiplyScalar(radio * R(0.5, 1)); nace(3, x + ax.x, y + ax.y, z + ax.z, 0, 0, 0, vida * R(0.7, 1.3), R(0.5, 1) * tam, R(0, vida * 0.35)); } };
  return { nube, luz, acude, malla: o, actualizar(dt) {
    u.T.value += dt; u.lejos.value = scene.fog.far; u.alto.value = renderer.domElement.height / (2 * Math.tan(camara.fov * Math.PI / 360)); u.sombra.value = 1 - 0.75 * Math.max(oscCueva(), 0.8 * horaAzul());
    if (estado !== "portada" && estado !== "intro" && !rescate) {
      if (tieneBaston && baston.userData.luz) baston.userData.luz.getWorldPosition(u.punta.value);
      const s = piso(pos.x, pos.z), nieva = s !== null && pos.y < alturaTerreno(pos.x, pos.z) + 0.25 && !(pos.z < HIELO.desde && pos.z > HIELO.hasta), v = Math.hypot(vel.x, vel.z), y = nieva ? Math.max(s, pos.y) : pos.y;
      if (enSuelo && !antes && vy < -3.2) { const f = clamp(-vy / 9, 0.45, 1.5); if (nieva) nube(pos.x, y, pos.z, f, Math.round(8 + 10 * f), 0.35); else nube(pos.x, y, pos.z, f * 0.5, 5, 0.3); }   /* (al caer) */
      if (!enSuelo && antes && vel.y > 2 && nieva) nube(pos.x, y, pos.z, 0.5, 5, 0.25);   /* (al saltar) */
      if (enSuelo && nieva && v > 2.4) { paso += v * dt; const L = v > 4.6 ? 1.15 : 0.8; if (paso > L) { paso = 0; pie = -pie; const nx = vel.x / v, nz = vel.z / v, f = clamp((v - 2) / 5, 0.15, 0.7), x = pos.x - nz * 0.14 * pie - nx * 0.2, z = pos.z + nx * 0.14 * pie - nz * 0.2;   /* (la nieve que levanta cada pie) */
        for (let k = 0; k < 2 + f * 3; k++) nace(0, x, y + 0.05, z, -nx * R(0, 1.2) * f + R(-0.5, 0.5), R(0.3, 1.3) * f, -nz * R(0, 1.2) * f + R(-0.5, 0.5), R(0.45, 0.85), R(0.16, 0.36) * (0.6 + f));
        for (let k = 0; k < 2 + f * 7; k++) nace(1, x, y + 0.04, z, -nx * R(0.2, 2.6) * f + R(-0.6, 0.6), R(0.8, 2.8) * (0.4 + f), -nz * R(0.2, 2.6) * f + R(-0.6, 0.6), R(0.35, 0.7), R(0.014, 0.036)); } }
      if (enSuelo) antes = true; else { antes = false; vy = vel.y; }
      if (cargaOnda > 0.05 && Math.random() < dt * 45) acude(u.punta.value.x, u.punta.value.y, u.punta.value.z, 2, 1.1 + cargaOnda, 0.55, 0.1);   /* (la magia se junta en el bastón) */
      if (ondaT >= 0) { const r = 1 + ondaT * 14.5; if (ondaR < 0) { luz(u.punta.value.x, u.punta.value.y, u.punta.value.z, 26, 4, 0.2); ondaR = 0; }   /* (la onda: un frente de nieve en polvo que se abre) */
        if (r - ondaR > 0.7) { ondaR = r; const n = Math.min(26, Math.round(9 + r * 1.6)), a0 = R(0, 6.28), f = 1 - 0.5 * ondaT; for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.28 + R(-0.1, 0.1), c = Math.cos(a), q = Math.sin(a), x = pos.x + c * r, z = pos.z + q * r, h = piso(x, z); if (h === null || Math.abs(h - pos.y) > 4) continue; nace(0, x, h + 0.05, z, c * R(4, 8) * f, R(0.6, 2.2) * f, q * R(4, 8) * f, R(0.6, 1.1), R(0.45, 0.95)); for (let j = 0; j < 2; j++) nace(1, x, h + 0.05, z, c * R(2, 5) * f, R(1.5, 3.6) * f, q * R(2, 5) * f, R(0.5, 0.9), R(0.02, 0.06)); } } } else ondaR = -1;
    }
    o.visible = u.T.value < hasta; if (sucio) { for (const b of at) b.needsUpdate = true; sucio = false; }
  } };
})();
// ─── Cascotes ───────────────────────────────────────────────────────────────
// Los trozos que saltan al romperse una piedra o un muro de hielo: física de verdad (cannon-es), con el relieve del suelo
// de alrededor; ruedan, chocan entre sí y con Blizzard, y al rato la nieve se los traga. Solo adornan: no cambian el paso.
const cascotes = (() => {
  const N = window.BLIZZARD_EDITOR ? 0 : TACTIL ? 18 : 32, L = 20, C = 1.1; if (!N) return { romper() {}, actualizar() {} };
  let K = null, mundo = null, campo = null, yo = null, pide = false, cx = 1e9, cz = 1e9; const vivos = [], _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), cero = new THREE.Matrix4().makeScale(0, 0, 0), azar = generador(515);
  const geo = (() => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, d = new Map(), cortes = Array.from({ length: 11 }, () => [new THREE.Vector3(azar() - 0.5, azar() - 0.5, azar() - 0.5).normalize(), 0.46 + azar() * 0.3]); for (let i = 0; i < p.count; i++) { _p.fromBufferAttribute(p, i); const k = _p.toArray().map(v => v.toFixed(2)).join(); if (!d.has(k)) d.set(k, 0.9 + azar() * 0.2); _p.multiplyScalar(d.get(k)); for (const [n, h] of cortes) { const e = _p.dot(n) - h; if (e > 0) _p.addScaledVector(n, -e); } p.setXYZ(i, _p.x, _p.y, _p.z); } g.computeVertexNormals(); return g; })();   /* (un pedrusco de caras rotas) */
  const matR = new THREE.MeshStandardMaterial({ color: 0x747b86, roughness: 0.95, metalness: 0 }), matH = new THREE.MeshStandardMaterial({ color: 0xc6dbe9, emissive: 0x18222e, roughness: 0.3, metalness: 0 });
  matR.defines.CASCOTE = matH.defines.CASCOTE = "";   /* (el relieve, a su escala) */
  const mallas = { piedra: matR, hielo: matH }; for (const t in mallas) { const m = new THREE.InstancedMesh(geo, mallas[t], N); for (let i = 0; i < N; i++) m.setMatrixAt(i, cero); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.raycast = () => {}; m.userData.sinTape = true; scene.add(m); mallas[t] = m; }
  function carga() { if (pide) return; pide = true; import(new URL("fisica/cannon.js", document.baseURI).href).then(k => { K = k; mundo = new K.World({ gravity: new K.Vec3(0, -9.8, 0) }); mundo.allowSleep = true; mundo.solver.iterations = 5; mundo.defaultContactMaterial.friction = 0.55; mundo.defaultContactMaterial.restitution = 0.18; yo = new K.Body({ mass: 0, type: K.Body.KINEMATIC, shape: new K.Sphere(0.42) }); mundo.addBody(yo); }).catch(() => {}); }
  const suelo = (x, z) => { const h = alturaSuelo(x, z); return h < -5 ? -40 : h + (nieveViva ? nieveViva.gruesoNieve(x, z) * 0.55 : 0); };
  function terreno(x, z) { if (Math.hypot(x - cx, z - cz) < 3 && campo) return; if (campo) mundo.removeBody(campo); cx = x; cz = z; const D = []; for (let i = 0; i <= L; i++) { D.push([]); for (let j = 0; j <= L; j++) D[i].push(suelo(x + (i - L / 2) * C, z - (j - L / 2) * C) + 50); }   /* (+50: alturas siempre positivas) */
    campo = new K.Body({ mass: 0, shape: new K.Heightfield(D, { elementSize: C }) }); campo.position.set(x - L / 2 * C, -50, z + L / 2 * C); campo.quaternion.setFromEuler(-Math.PI / 2, 0, 0); mundo.addBody(campo); }
  const quita = V => { mundo.removeBody(V.b); vivos.splice(vivos.indexOf(V), 1); V.malla.setMatrixAt(V.i, cero); V.malla.instanceMatrix.needsUpdate = true; };
  return { carga, get n() { return vivos.length; }, vivos, romper(x, y, z, { n = 8, tipo = "piedra", tam = 0.22, abre = 0.6, fuerza = 3, dx = 0, dz = 0 } = {}) {
      if (!K || Math.hypot(x - pos.x, z - pos.z) > 32) return; terreno(x, z); const malla = mallas[tipo]; malla.visible = true;
      for (let k = 0; k < n; k++) { let i = 0; while (vivos.some(V => V.i === i && V.malla === malla)) i++; if (i >= N) { const V = vivos.find(V => V.malla === malla); i = V.i; quita(V); }
        const e = tam * (0.3 + Math.pow(Math.random(), 2.2) * 1.15), s = new THREE.Vector3(e * (0.75 + Math.random() * 0.6), e * (0.55 + Math.random() * 0.5), e * (0.75 + Math.random() * 0.6)), a = Math.random() * 6.28, r = Math.random() * abre;
        const b = new K.Body({ mass: 40 * s.x * s.y * s.z + 0.05, shape: new K.Box(new K.Vec3(s.x * 0.58, s.y * 0.58, s.z * 0.58)), linearDamping: 0.12, angularDamping: 0.25, sleepSpeedLimit: 0.25, sleepTimeLimit: 0.4 });
        b.position.set(x + Math.cos(a) * r, Math.max(y + Math.random() * abre, suelo(x + Math.cos(a) * r, z + Math.sin(a) * r) + e), z + Math.sin(a) * r); b.quaternion.setFromEuler(Math.random() * 6, Math.random() * 6, Math.random() * 6); const f = fuerza * (0.5 + Math.random() * 0.8);
        b.velocity.set(Math.cos(a) * f + dx, 1 + Math.random() * fuerza, Math.sin(a) * f + dz); b.angularVelocity.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12); mundo.addBody(b);
        const V = { b, s, i, malla, t: 0, fin: 7 + Math.random() * 4, golpes: 0 }; b.addEventListener("collide", ev => { if (V.golpes < 2 && ev.body === campo && Math.abs(ev.contact.getImpactVelocityAlongNormal()) > 2.4) { V.golpes++; fx.nube(b.position.x, b.position.y - s.y, b.position.z, 0.35 + e, 2, 0.1); } }); vivos.push(V); } },
    actualizar(dt) { if (!pide && estado === "juego" && reloj > 8) carga(); if (!vivos.length) { for (const t in mallas) mallas[t].visible = false; return; }
      yo.position.set(pos.x, pos.y + 0.4, pos.z); yo.velocity.set(vel.x, 0, vel.z); mundo.step(1 / 60, Math.min(dt, 0.05), 3);
      for (const V of [...vivos]) { V.t += dt; if (V.t > V.fin + 1.2 || V.b.position.y < -30) { quita(V); continue; } const k = clamp((V.t - V.fin) / 1.2, 0, 1); _p.copy(V.b.position); _p.y -= k * V.s.y * 1.6; _q.copy(V.b.quaternion); V.malla.setMatrixAt(V.i, _m.compose(_p, _q, _s.copy(V.s).multiplyScalar(1 - k * 0.4))); V.malla.instanceMatrix.needsUpdate = true; } } };   /* (al final, la nieve los cubre) */
})();
// ─── Nieve viva ────────────────────────────────────────────────────────────
// El mismo sistema de la niebla, para la nieve acumulada: un mapa plano visto desde arriba, fijo al mundo y repetido
// cada LN metros, que se lee como altura. Hay nieve en todas partes, con más o menos grueso (gruesoNieve): fina en el
// paso, honda a los lados, en las hondonadas y contra las rocas, y ninguna en los filos, las paredes y las plataformas.
// - Lejos, el grueso va sumado a la malla del suelo (se hornea por trozos, de los más cercanos a los más lejanos).
// - Cerca, una malla fina que sigue al jugador, movida por el mapa de lo pisado: surco, reborde y relleno lento.
// NIEVE_VIVA = false: la nieve de antes.
const NIEVE_VIVA = true;
const nieveViva = NIEVE_VIVA && !window.BLIZZARD_EDITOR && renderer.capabilities.isWebGL2 && SUELO_TROZOS ? (() => {
  const G = 0.5, NT = 32, losetas = new Map(), LN = 24, N = TACTIL ? 160 : 192, C = LN / N, NP = TACTIL ? 320 : 512, RN = LN / 2 - 0.7, SALTO = 4;
  // ── El grueso: rejilla de 0,5 m por losetas de 16 m, que se calculan al hacer falta ──
  const azar = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(z - j); return lerp(lerp(azar(i, j), azar(i + 1, j), u), lerp(azar(i, j + 1), azar(i + 1, j + 1), u), v); };
  const montones = [], tapes = [], mantos = [];
  function preparar() {
    // Los montones de antes pasan a formar parte del grueso (y sus mallas sobran); los mantos con dibujo propio se quedan.
    for (let i = ventisqueros.length - 1; i >= 0; i--) { const v = ventisqueros[i];
      const liso = v.manto && (v.cz > -770 || v.cz < -1660) && !(v.fijo && v.fijo.some(q => q > 0));   /* (los mantos continuos sin dibujo, también; el de los pozos, no: esconde las losas) */
      if ((v.manto && !liso) || (v.fijo && !liso) || v.enPieza || v.malla.parent !== scene || v.malla.material !== MAT_SUELO) { if (v.malla.parent === scene && !v.enPieza) mantos.push(v); continue; }
      montones.push({ cx: v.cx, cz: v.cz, ancho: v.ancho, largo: v.largo, nx: v.nx, nz: v.nz, base: v.base }); scene.remove(v.malla); v.geo.dispose(); ventisqueros.splice(i, 1); }
    // Piezas planas casi a ras de suelo (losas, runas, baldosas): la nieve no las tapa.
    const b = new THREE.Box3(), c = new THREE.Vector3(), t = new THREE.Vector3(); scene.updateMatrixWorld(true);
    const mira = o => { if (o === blizzard || o === SUELO_TROZOS || o.userData.sinTape) return; if (o.isMesh && !o.isInstancedMesh && o.visible && o.geometry.attributes.position && o.material !== MAT_SUELO && !ventisqueros.some(v => v.malla === o)) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); b.getCenter(c); b.getSize(t);
        if (Math.min(t.x, t.z) > 0.7 && Math.max(t.x, t.z) < 40 && t.y < 0.9 && t.y < 0.4 * Math.max(t.x, t.z)) { const h = alturaTerreno(c.x, c.z); if (h > -20 && b.max.y > h - 0.05 && b.max.y < h + 0.75) tapes.push({ x: c.x, z: c.z, a: t.x / 2, b: t.z / 2, y: b.max.y }); } }
      for (const q of o.children) mira(q); };
    for (const o of scene.children) if (o.visible) mira(o);
  }
  const _h = new Float32Array((NT + 5) * (NT + 5));
  // En crudo (sumas y máximos: con cortes rectos entre un montón y otro) y, después, suavizado con las celdas vecinas.
  const crudas = new Map(), celdaC = (i, j, k) => { const I = Math.floor(i / NT), J = Math.floor(j / NT); return cruda(I, J)[((j - J * NT) * NT + i - I * NT) * 4 + k]; };
  function loseta(I, J) {
    const kq = I * 65536 + J; let a = losetas.get(kq); if (a) return a; a = new Float32Array(NT * NT); losetas.set(kq, a); const c0 = cruda(I, J), M = 2, W = NT + 2 * M, K = [1, 4, 6, 4, 1], t = new Float32Array(W * NT * 2);
    for (let j = 0; j < W; j++) { const q = new Float32Array(W * 2); for (let i = 0; i < W; i++) { const di = i - M, dj = j - M, den = di >= 0 && dj >= 0 && di < NT && dj < NT, o = (dj * NT + di) * 4; q[i * 2] = den ? c0[o] : celdaC(I * NT + di, J * NT + dj, 0); q[i * 2 + 1] = den ? c0[o + 1] : celdaC(I * NT + di, J * NT + dj, 1); }
      for (let i = 0; i < NT; i++) for (let k = 0; k < 5; k++) { t[(j * NT + i) * 2] += q[(i + k) * 2] * K[k] / 16; t[(j * NT + i) * 2 + 1] += q[(i + k) * 2 + 1] * K[k] / 16; } }
    for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) { let g = 0, roca = 0; for (let k = 0; k < 5; k++) { g += t[((j + k) * NT + i) * 2] * K[k] / 16; roca += t[((j + k) * NT + i) * 2 + 1] * K[k] / 16; } const o = (j * NT + i) * 4; g = Math.min(g * c0[o + 2], c0[o + 3]);
      a[j * NT + i] = g < 0.012 ? 0 : g > 0.35 ? 0.35 + (0.22 + 0.4 * roca) * (1 - Math.exp((0.35 - g) / (0.22 + 0.4 * roca))) : g; }
    return a; }
  function cruda(I, J) {   // (por celda: grueso, amontonado contra rocas, cuánto se deja y tope)
    const kq = I * 65536 + J; let a = crudas.get(kq); if (a) return a; a = new Float32Array(NT * NT * 4); crudas.set(kq, a); if (crudas.size > 90) { const v = crudas.keys().next().value; if (v !== kq) crudas.delete(v); }
    const x0 = I * NT * G, z0 = J * NT * G, W = NT + 5, tam = NT * G; if (Math.abs(x0 + tam / 2) > 40 + tam / 2) return a;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) _h[j * W + i] = alturaTerreno(x0 + (i - 2) * G, z0 + (j - 2) * G);
    const cerca = (q, m, A = 0, B = 0) => q.x > x0 - m - A && q.x < x0 + tam + m + A && q.z > z0 - m - B && q.z < z0 + tam + m + B;
    const plats = PLATAFORMAS.filter(P => cerca(P, P.r + 5.5)), cols = colisiones.filter(q => !q.rampa && q.r > 0 && cerca(q, q.r + 2)), tp = tapes.filter(q => cerca(q, 1, q.a, q.b));
    const ms = montones.filter(v => cerca({ x: v.cx, z: v.cz }, 0.5, v.ancho / 2, v.largo / 2)), mn = mantos.filter(v => cerca({ x: v.cx, z: v.cz }, 0.5, v.ancho / 2, v.largo / 2));
    for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
      const x = x0 + i * G, z = z0 + j * G, o = (j + 2) * W + i + 2, h = _h[o]; if (h < -15) continue;
      const e = _h[o + 1], w = _h[o - 1], n = _h[o - W], s = _h[o + W]; let salto = Math.max(Math.abs(e - h), Math.abs(w - h), Math.abs(n - h), Math.abs(s - h), Math.abs(_h[o + W + 1] - h), Math.abs(_h[o + W - 1] - h), Math.abs(_h[o - W + 1] - h), Math.abs(_h[o - W - 1] - h));
      const hoya = (_h[o + 2] + _h[o - 2] + _h[o + 2 * W] + _h[o - 2 * W]) / 4 - h, n1 = ruido(x / 5.5 + 3.1, z / 5.5), n2 = ruido(x / 1.9, z / 1.9 + 7.7), d = Math.abs(x - caminoX(z));
      let g = (0.07 + 0.44 * suave(0.25, 0.8, n1) + 0.13 * n2) * lerp(0.5, 1, suave(1.0, 3.6, d + (n2 - 0.5) * 1.4)) + clamp(hoya, 0, 0.35) * 0.5;
      let roca = 0; for (const q of cols) if (q.techo === undefined || q.techo > h + 0.7) { const dq = Math.hypot(x - q.x, z - q.z) - q.r; if (dq < 1.9) { const k = 1 - clamp(dq, 0, 1.9) / 1.9; roca = Math.max(roca, 0.62 * k * k * (3 - 2 * k) * (0.62 + 0.55 * n2)); } } g += roca;   /* (contra las rocas, amontonada) */
      for (const v of ms) { const u = ((x - v.cx) / v.ancho + 0.5) * (v.nx - 1), q = ((z - v.cz) / v.largo + 0.5) * (v.nz - 1); if (u < 0 || q < 0 || u >= v.nx - 1 || q >= v.nz - 1) continue; const iu = Math.floor(u), iq = Math.floor(q), fu = u - iu, fq = q - iq, B = v.base, k = iq * v.nx + iu; g = Math.max(g, lerp(lerp(B[k], B[k + 1], fu), lerp(B[k + v.nx], B[k + v.nx + 1], fu), fq) + g * 0.45); }
      let m = 1, tope = 9; const dh = cercaHuella(x, z); if (dh < 3) salto *= 0.4;
      m *= suave(0.62, 0.26, salto) * suave(39, 33, Math.abs(x));
      for (const P of plats) m *= suave(P.r + 0.2, P.r + 5, Math.hypot(x - P.x, z - P.z));   /* (alrededor, la nieve baja poco a poco: la plataforma se ve entera desde lejos) */
      if (dh < 2.8) m *= lerp(0.4, 1, suave(1.2, 2.8, dh));   /* (dentro de las huellas gigantes, apretada) */
      { const rz = z - RAMPA3.desde; if (rz > -1 && rz < RAMPA3.largo + 1) m *= suave(2.3, 3.2, Math.abs(x - PLATAFORMA3.x)); }
      if (z < ESCALERA.desde + 1.5 && z > ESCALERA.hasta - 1.5) m *= suave(2.6, 3.8, d);
      for (const v of mn) { const q = Math.min(v.ancho / 2 - Math.abs(x - v.cx), v.manto ? 9 : v.largo / 2 - Math.abs(z - v.cz)); if (Math.abs(z - v.cz) <= v.largo / 2 + 0.3) m *= suave(1.4, 0.2, q); }   /* (bajo un manto con dibujo propio, nada) */
      for (const q of tp) { const dq = Math.hypot(Math.max(Math.abs(x - q.x) - q.a, 0), Math.max(Math.abs(z - q.z) - q.b, 0)); if (dq < 1.6) tope = Math.min(tope, lerp(Math.max(0, q.y - h - 0.07), 0.8, suave(0.2, 1.6, dq))); }
      const o4 = (j * NT + i) * 4; a[o4] = g; a[o4 + 1] = roca; a[o4 + 2] = m; a[o4 + 3] = tope;
    }
    return a;
  }
  const celdaG = (i, j) => { const I = Math.floor(i / NT), J = Math.floor(j / NT); return loseta(I, J)[(j - J * NT) * NT + i - I * NT]; };
  // (interpolado con una curva de 3 × 3 celdas, no a tramos rectos: no se ve la rejilla en la luz)
  function gruesoNieve(x, z) { const u = x / G, v = z / G, i = Math.round(u), j = Math.round(v), a = u - i, b = v - j, wa = [0.5 * (0.5 - a) * (0.5 - a), 0.75 - a * a, 0.5 * (0.5 + a) * (0.5 + a)], I = Math.floor((i - 1) / NT), J = Math.floor((j - 1) / NT), i0 = i - 1 - I * NT, j0 = j - 1 - J * NT; let s = 0;
    if (i0 + 2 < NT && j0 + 2 < NT) { const L = loseta(I, J); for (let q = 0; q < 3; q++) { const o = (j0 + q) * NT + i0, w = q === 0 ? 0.5 * (0.5 - b) * (0.5 - b) : q === 1 ? 0.75 - b * b : 0.5 * (0.5 + b) * (0.5 + b); s += w * (L[o] * wa[0] + L[o + 1] * wa[1] + L[o + 2] * wa[2]); } return s; }
    for (let q = 0; q < 3; q++) { const w = q === 0 ? 0.5 * (0.5 - b) * (0.5 - b) : q === 1 ? 0.75 - b * b : 0.5 * (0.5 + b) * (0.5 + b); s += w * (celdaG(i - 1, j - 1 + q) * wa[0] + celdaG(i, j - 1 + q) * wa[1] + celdaG(i + 1, j - 1 + q) * wa[2]); } return s; }

  // Tono por el relieve: los huecos entre montones, más azules y oscuros; las crestas, más claras (con el cielo cubierto, la luz sola no los dibuja).
  const relieveN = (x, z, g) => clamp((g - (gruesoNieve(x + 1.1, z) + gruesoNieve(x - 1.1, z) + gruesoNieve(x, z + 1.1) + gruesoNieve(x, z - 1.1)) / 4) * 1.5, -0.11, 0.05);

  // ── El suelo de lejos: el grueso, sumado a su malla ──
  const trozos = SUELO_TROZOS.children.map(m => { const p = m.geometry.attributes.position; return { m, z0: p.getZ(0), z1: p.getZ(p.count - 1), x0: p.getX(0), hecho: false, i: 0 }; }).filter(t => { if (Math.abs(t.x0 + 40) < 1) return true; t.m.geometry.setAttribute("grueso", new THREE.BufferAttribute(new Uint8Array(t.m.geometry.attributes.position.count), 1, true)); return false; });
  for (const t of trozos) t.g = new Uint8Array(t.m.geometry.attributes.position.count), t.m.geometry.setAttribute("grueso", new THREE.BufferAttribute(t.g, 1, true));
  let faltan = trozos.length, enCurso = null;
  function hornear(ms) {
    if (!faltan) return; const t0 = performance.now();
    while (faltan && performance.now() - t0 < ms) {
      if (!enCurso) { let mejor = 1e9; for (const t of trozos) if (!t.hecho) { const d = Math.max(t.z0 - pos.z, pos.z - t.z1, 0) + (pos.z < t.z0 ? 0 : 0); if (d < mejor) { mejor = d; enCurso = t; } } enCurso.Y = enCurso.Y || new Float32Array(enCurso.g.length); }
      const t = enCurso, A = t.m.geometry.attributes, P = A.position.array, M = A.normal.array, e = 0.35, F = 1.6 / (2 * e);   /* (el relieve del grueso, algo exagerado en la luz: con el cielo cubierto casi no se leía) */
      for (let k = 0; k < 160 && t.i < t.g.length; k++, t.i++) { const i = t.i, x = P[i * 3], z = P[i * 3 + 2], g = P[i * 3 + 1] < -15 ? 0 : gruesoNieve(x, z); t.Y[i] = g; if (!g) continue; t.g[i] = Math.ceil(g * 255); { const c = A.color, k = relieveN(x, z, g); if (c) c.setXYZ(i, c.getX(i) * (1 + k * (k < 0 ? 1.15 : 1)), c.getY(i) * (1 + k), c.getZ(i) * (1 + k * (k < 0 ? 0.75 : 1))); }
        const ny = M[i * 3 + 1]; if (ny > 0.2) { const a = M[i * 3] / ny - (gruesoNieve(x + e, z) - gruesoNieve(x - e, z)) * F, b = M[i * 3 + 2] / ny - (gruesoNieve(x, z + e) - gruesoNieve(x, z - e)) * F, l = 1 / Math.sqrt(a * a + b * b + 1); M[i * 3] = a * l; M[i * 3 + 1] = l; M[i * 3 + 2] = b * l; } }
      if (t.i >= t.g.length) { for (let i = 0; i < t.g.length; i++) P[i * 3 + 1] += t.Y[i]; t.Y = null; A.position.needsUpdate = A.normal.needsUpdate = A.grueso.needsUpdate = true; if (A.color) A.color.needsUpdate = true; t.m.geometry.computeBoundingSphere(); t.hecho = true; faltan--; enCurso = null; }
    }
  }

  // ── Lo pisado: textura que se hunde, se amontona en los bordes y se rellena ──
  const op = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, stencilBuffer: false };
  let pA = new THREE.WebGLRenderTarget(NP, NP, op), pB = new THREE.WebGLRenderTarget(NP, NP, op); const NG = 8, U = v => ({ value: v });
  const trazos = Array.from({ length: NG }, () => new THREE.Vector4()), fuerzas = Array.from({ length: NG }, () => new THREE.Vector4());   // (de x,z a x,z) y (radio, hondura, reborde, si es para siempre)
  const uP = { tAntes: U(null), centro: U(new THREE.Vector2(1e6, 1e6)), centroAntes: U(new THREE.Vector2(1e6, 1e6)), relleno: U(0), n: U(0), trazos: U(trazos), fuerzas: U(fuerzas) };
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new THREE.Scene(), cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: uP, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `precision highp float; varying vec2 vUv; uniform highp sampler2D tAntes; uniform vec2 centro; uniform vec2 centroAntes; uniform float relleno; uniform int n; uniform vec4 trazos[${NG}]; uniform vec4 fuerzas[${NG}];
      const float L = ${LN}.0;
      float az(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 4375.8545); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); i = mod(i, 97.0); return mix(mix(az(i), az(i + vec2(1.0, 0.0)), f.x), mix(az(i + vec2(0.0, 1.0)), az(i + 1.0), f.x), f.y); }
      void main() {
        vec2 u = vUv * L, w = centro + mod(u - centro + L * 0.5, L) - L * 0.5, wa = centroAntes + mod(u - centroAntes + L * 0.5, L) - L * 0.5;
        vec3 s = distance(w, wa) > 0.5 ? vec3(0.0) : texture2D(tAntes, vUv).rgb;   /* (lo que entra por el borde, sin pisar) */
        s.r = max(s.r - relleno, s.b); s.g = max(s.g - relleno * 0.8, 0.0);
        float r1 = ru(w * 3.1), r2 = ru(w * 9.0);
        for (int i = 0; i < ${NG}; i++) { if (i >= n) break; vec2 a = trazos[i].xy, ab = trazos[i].zw - a, p = w - a; float l2 = dot(ab, ab), k0 = dot(p, ab) / max(l2, 1e-6), k = clamp(k0, 0.0, 1.0), d = length(p - ab * k) / fuerzas[i].x;
          if (d > 2.2) continue; d *= 0.86 + 0.22 * r1 + 0.12 * r2;
          float hondo = fuerzas[i].y * (1.0 - smoothstep(0.42, 1.05, d)), alza = fuerzas[i].z * exp(-(d - 1.18) * (d - 1.18) * 14.0) * (0.55 + 0.9 * r1);
          if (l2 > 1e-5) alza *= step(abs(k0 - 0.5), 0.62);   /* (al avanzar, el reborde solo a los lados: delante dejaba un dibujo de espigas) */
          s.g = max(s.g, alza * (1.0 - s.r)) * (1.0 - smoothstep(0.0, 0.35, hondo)); s.r = max(s.r, hondo); if (fuerzas[i].w > 0.5) s.b = max(s.b, hondo); }
        gl_FragColor = vec4(s, 1.0); }` })); cuadro.frustumCulled = false; esc.add(cuadro);
  const cola = []; let pendiente = 0;
  const pisa = (x0, z0, x1, z1, r, hondo, borde = 0.6, siempre = 0) => { if (Math.abs(x1 - pos.x) > LN / 2 || Math.abs(z1 - pos.z) > LN / 2 || cola.length > 48) return; cola.push([x0, z0, x1, z1, r, hondo, borde, siempre]); };
  function mapa(dt) {
    pendiente += dt; const c = uP.centro.value, movido = Math.abs(c.x - pos.x) > 0.6 || Math.abs(c.y - pos.z) > 0.6; if (!cola.length && !movido && pendiente < 0.25) return;
    uP.centroAntes.value.copy(c); if (movido) c.set(pos.x, pos.z); uP.relleno.value = 0; if (pendiente >= 0.25) { uP.relleno.value = Math.min(pendiente, 1) / 26; pendiente = 0; }   /* (se rellena en unos 26 s) */
    const m = Math.min(NG, cola.length); for (let i = 0; i < m; i++) { const q = cola[i]; trazos[i].set(q[0], q[1], q[2], q[3]); fuerzas[i].set(q[4], q[5], q[6], q[7]); } PISA_U.pieA.value.set(pos.x, pos.y, pos.z); cola.splice(0, m); uP.n.value = m;
    uP.tAntes.value = pA.texture; const antes = renderer.getRenderTarget(); renderer.setRenderTarget(pB); renderer.render(esc, cam); renderer.setRenderTarget(antes); [pA, pB] = [pB, pA]; uN.tPisa.value = PISA_U.texPisaA.value = pA.texture;
  }

  // ── La malla de cerca ──
  const baseD = new Float32Array(N * N * 4), marca = new Int32Array(N * N * 2).fill(1 << 30), tBase = new THREE.DataTexture(baseD, N, N, THREE.RGBAFormat, THREE.FloatType); tBase.magFilter = tBase.minFilter = THREE.NearestFilter; tBase.generateMipmaps = false;
  const uN = { tBase: U(tBase), tPisa: U(pA.texture), centroN: U(new THREE.Vector2(0, 0)), pieN: U(new THREE.Vector2(1e6, 1e6)) }, tono = new THREE.Color(TONO_NIEVE);
  NIEVE_U.pie.value = uN.pieN.value; NIEVE_U.radio.value = RN;
  const geo = new THREE.BufferGeometry(); { const p = new Float32Array((N - 1) * (N - 1) * 3), ix = []; let k = 0; for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) { p[k++] = i - N / 2; p[k++] = 0; p[k++] = j - N / 2; } const W = N - 1;
    for (let j = 0; j < W - 1; j++) for (let i = 0; i < W - 1; i++) { if (Math.hypot(i + 1.5 - N / 2, j + 1.5 - N / 2) * C > RN + 0.6) continue; const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if ((i + j) % 2) ix.push(a, c, b, b, c, d); else ix.push(a, c, d, a, d, b); }
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3)); geo.setIndex(ix); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); }
  const mat = MAT_SUELO.clone(); mat.vertexColors = false; mat.userData.suelo = true;
  const cabN = `uniform highp sampler2D tPisa; const float LN = ${LN}.0;\n`;
  mat.onBeforeCompile = (sh, r) => { MAT_SUELO.onBeforeCompile(sh, r); Object.assign(sh.uniforms, uN);
    sh.vertexShader = cabN + `uniform highp sampler2D tBase; uniform vec2 centroN; uniform vec2 pieN; varying float vGr; varying vec3 vTonoN; varying float vVer;
      vec4 baseN(vec2 g) { return texture2D(tBase, (mod(g, ${N}.0) + 0.5) / ${N}.0); }\n` + sh.vertexShader.replace("#include <uv_vertex>", `
      vec2 gN = centroN + position.xz, wN = gN * ${C}; vec4 bN = baseN(gN); float rN = distance(wN, pieN);
      vVer = 1.0 - smoothstep(${(RN - 2.6).toFixed(2)}, ${(RN - 0.9).toFixed(2)}, rN); vec2 psN = texture2D(tPisa, wN / LN).rg * vVer;
      vec4 b1N = baseN(gN + vec2(1.0, 0.0)), b2N = baseN(gN - vec2(1.0, 0.0)), b3N = baseN(gN + vec2(0.0, 1.0)), b4N = baseN(gN - vec2(0.0, 1.0));
      vec3 nN = normalize(vec3(b2N.x - b1N.x + 1.6 * (b2N.y - b1N.y), ${(2 * C).toFixed(4)}, b4N.x - b3N.x + 1.6 * (b4N.y - b3N.y))); vGr = bN.y;
      vec3 pN = vec3(wN.x, bN.x + bN.y * (1.0 - 0.93 * min(psN.r, 1.0)) + psN.g * min(bN.y * 0.42, 0.11) - 0.05 * (1.0 - smoothstep(0.0, 0.05, bN.y)) - 0.4 * smoothstep(${(RN - 0.1).toFixed(2)}, ${(RN + 0.25).toFixed(2)}, rN), wN.y);
      vTonoN = vec3(${tono.r.toFixed(4)} * (1.0 - 0.07 * bN.z), ${tono.g.toFixed(4)} * (1.0 - 0.03 * bN.z), ${tono.b.toFixed(4)}) * bN.w * (1.0 - max(0.0, 1.0 - bN.w) * vec3(0.15, 0.0, -0.25));   /* (los huecos, azulados: no grises) */
      vUv = (uvTransform * vec3((wN.x + 160.0) / 320.0, (80.0 - wN.y) / 560.0, 1.0)).xy;`).replace("#include <beginnormal_vertex>", "vec3 objectNormal = nN;").replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed = pN; vNevado = vGr;");
    sh.fragmentShader = cabN + "varying float vGr; varying vec3 vTonoN; varying float vVer; float hondoN = 0.0;\n" + sh.fragmentShader.replace("vec4 n1 = texture2D(map, vUv);", "if (vGr < 0.004) discard;\n diffuseColor.rgb *= vTonoN; vec4 n1 = texture2D(map, vUv);")
      .replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>
      { vec2 q = vMundo.xz / LN; const float e = ${(1.25 / NP).toFixed(6)}; float hB = 0.93 * vGr, aB = min(vGr * 0.42, 0.11);
        vec2 c0 = texture2D(tPisa, q).rg, x1 = texture2D(tPisa, q + vec2(e, 0.0)).rg, x2 = texture2D(tPisa, q - vec2(e, 0.0)).rg, z1 = texture2D(tPisa, q + vec2(0.0, e)).rg, z2 = texture2D(tPisa, q - vec2(0.0, e)).rg;
        vec2 pdN = vec2((x2.r - x1.r) * hB + (x1.g - x2.g) * aB, (z2.r - z1.r) * hB + (z1.g - z2.g) * aB) * vVer / (2.0 * e * LN);
        vec3 nw = normalize(vNormalS); nw /= max(nw.y, 0.25); nw = normalize(vec3(nw.x - clamp(pdN.x, -1.6, 1.6), nw.y, nw.z - clamp(pdN.y, -1.6, 1.6)));
        normal = normalize((viewMatrix * vec4(nw, 0.0)).xyz); geometryNormal = normal;
        hondoN = clamp(c0.r, 0.0, 1.0) * vVer * smoothstep(0.02, 0.16, vGr); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.67, 0.75, 0.88), hondoN * 0.55 + 0.3 * smoothstep(0.25, 1.3, length(pdN)) * hondoN) * (1.0 + 0.05 * c0.g * vVer); }`); };
  mat.customProgramCacheKey = () => "nieveViva";
  const malla = new THREE.Mesh(geo, mat); malla.frustumCulled = false; malla.receiveShadow = true; malla.raycast = () => {}; malla.visible = false; malla.userData.sinTape = true; scene.add(malla);
  let gx0 = 1 << 30, gz0 = 1 << 30;
  function llenar() {
    const cx = Math.round(pos.x / C / SALTO) * SALTO, cz = Math.round(pos.z / C / SALTO) * SALTO; if (cx === gx0 && cz === gz0) return; gx0 = cx; gz0 = cz; uN.centroN.value.set(cx, cz); uN.pieN.value.set(cx * C, cz * C);
    for (let j = -N / 2; j < N / 2; j++) for (let i = -N / 2; i < N / 2; i++) { const gx = cx + i, gz = cz + j, k = (((gz % N) + N) % N) * N + ((gx % N) + N) % N; if (marca[k * 2] === gx && marca[k * 2 + 1] === gz) continue; marca[k * 2] = gx; marca[k * 2 + 1] = gz;
      const x = gx * C, z = gz * C; baseD[k * 4] = alturaTerreno(x, z); const gk = baseD[k * 4 + 1] = gruesoNieve(x, z);
      baseD[k * 4 + 2] = z < HIELO.hasta + 2 && z > HIELO.hasta - 150 ? suave(HIELO.hasta + 2, HIELO.hasta - 6, z) : 0; baseD[k * 4 + 3] = z < -1474 && z > -1548 ? 1 + 0.5 * suave(-1474, -1486, z) * suave(-1548, -1538, z) : 1; baseD[k * 4 + 3] *= 1 + relieveN(x, z, gk); }
    tBase.needsUpdate = true;
  }
  let listo = false, xa = 0, za = 0, antesSuelo = true, vy = 0, antesOnda = 0;
  return { gruesoNieve, pisa, malla, tapes, montones, get faltan() { return faltan; }, get mapa() { return pA; }, uP,
    hornear,
    actualizar(dt) {
      if (!listo) { if (!escenaLista || !esferasRepartidas) return;   /* (después de repartir las bolas: sus montones también pasan a la nieve continua; si no, quedaban como placas de borde marcado) */ listo = true; try { preparar(); } catch (e) { console.warn("nieve viva", e); } malla.visible = true; xa = pos.x; za = pos.z; }
      const lejos = !trozos.every(t => t.hecho || t.z1 > pos.z + 60 || t.z0 < pos.z - 60 || t.z0 > pos.z + 60 || t.z1 < pos.z - 60);
      hornear(!preparado ? 14 : lejos ? 7 : 2.5); llenar();
      const g = gruesoNieve(pos.x, pos.z), alto = pos.y - alturaTerreno(pos.x, pos.z), d = Math.hypot(pos.x - xa, pos.z - za);
      if (d > 3) { xa = pos.x; za = pos.z; }
      if (alto < g + 0.12 && !rescate) { if (d > 0.05 || !antesSuelo) { pisa(xa, za, pos.x, pos.z, 0.34 + 0.12 * suave(0.05, 0.3, g), 0.3 + 0.55 * suave(0.06, 0.2, g), 0.75);   /* (el surco del cuerpo: más hondo cuanta más nieve; las huellas, aparte) */ xa = pos.x; za = pos.z; }
        if (!antesSuelo && vy < -3) pisa(pos.x, pos.z, pos.x, pos.z, 0.75, 0.9, 1.3); antesSuelo = true; }
      else { if (d > 0.05) { if (enSuelo && !rescate) { pisa(xa, za, pos.x, pos.z, 0.25, 0.62, 0.7); PISA_U.pieA.value.set(pos.x, pos.y, pos.z); } xa = pos.x; za = pos.z; } if (enSuelo && vy < -3) pisa(pos.x, pos.z, pos.x, pos.z, 0.6, 0.95, 1.2); antesSuelo = alto < 0.3; }   /* (encima de rocas y pasarelas: su nieve también se marca) */
      vy = vel.y; if (nieblaLago.aparta > antesOnda + 0.5) pisa(pos.x, pos.z, pos.x, pos.z, 2.4, 0.6, 1.2); antesOnda = nieblaLago.aparta;
      mapa(dt);
    },
    huella(x, z, rumbo) { const a = Math.sin(rumbo) * 0.09, b = Math.cos(rumbo) * 0.09; pisa(x - a, z - b, x + a, z + b, 0.12, 1, 0.5); },
  };
})() : null;

// ─── Lo que tapa la vista ──────────────────────────────────────────────────
// Rocas, pilastras y vigas que quedan muy cerca de la cámara, entre ella y Blizzard: se ocultan
// (antes, al acercarse, ya se ven desenfocadas). Esfera de cada pieza para descartar rápido; rayo solo
// con las que quedan.
const tapadores = [];
const registrarTapador = o => { if (tapadores.some(t => t.o === o)) return; const caja = new THREE.Box3().setFromObject(o), e = caja.getBoundingSphere(new THREE.Sphere()); tapadores.push({ o, e, caja, oculto: false }); };
scene.traverse(o => { if (o.userData.tapa) registrarTapador(o); });
function nieveSueloCueva() {   /* (tras la segunda pared, el suelo de la cueva son bloques de hielo del editor: se veían grises por arriba; un manto de nieve, de bordes difuminados, que sigue sus escalones) */
  const dist = (x, z) => Math.hypot((x - 4.5) / 8, (z + 1549.5) / 19.5) * (1 + 0.1 * Math.sin(x * 0.8 + z * 0.37) + 0.06 * Math.sin(x * 2.1 - z * 1.4));
  const base = matNieveHielo(), mA = base.clone(); mA.onBeforeCompile = base.onBeforeCompile; mA.customProgramCacheKey = base.customProgramCacheKey; mA.color.setHex(0xd6dfec); mA.emissive.setHex(0x2b3343);   /* (nieve de la cueva: azulada) */
  void dist;   /* (el suelo de acceso tras la segunda pared es ahora la sima: sin manto) */
  { const mB = new THREE.MeshStandardMaterial({ color: 0xd2dbe8, emissive: 0x283040, roughness: 1, bumpMap: texGranoNieve(), bumpScale: 0.03, side: THREE.DoubleSide });   /* (los bloques que hacen de suelo, nevados: por los cortes del manto en sus bordes asomaba el hielo oscuro, a rayas) */
    for (const id of ["pmw3qlolsddcu", "pmw3qmkcgaqau", "pmw3qz2lbzvrp"]) { const e = escenaEd.get(id); if (e && e.g) e.g.traverse(o => { if (o.isMesh) o.material = mB; }); } }
  { const C = CUEVA7, dS = (x, z) => Math.hypot((x - C.x) / 27, (z - (C.z - 4)) / 34) * (1 + 0.06 * Math.sin(x * 0.7 + z * 0.3));   /* (y en toda la sala y hasta la segunda pared: el terreno solo, gris, no parecía nieve) */
    ventisquero(C.x, C.z - 4, 56, 70, 0.14, { dist: dS, R: 1, sueloEn: (x, z) => alturaTerreno(x, z), celda: 0.35, mat: mA, salto: 0.45 }, true); } }   /* (la sala es terreno: su altura directa, mucho más rápido al cargar) */   /* (salto: no tiende triángulos sobre los escalones de los bloques: hacían dientes) */
function tapadoresHielo() {   /* (en la zona de hielo, los icebergs y bloques puestos en el editor también se apartan de la vista si tapan al protagonista) */
  for (const { g } of escenaEd.values()) { if (!g || !g.isObject3D || g.userData.inst || !g.parent) continue; const p = g.position; if (p.z > HIELO.desde + 15 || p.z < -1700 || g === PLATAFORMA7.obj) continue; g.userData.hieloTapa = true; registrarTapador(g); }
  for (const g of bloquesPaso) registrarTapador(g); }   /* (y los pilares de salto: al saltar de uno a otro, la cámara quedaba dentro del anterior) */
const _rayoT = new THREE.Raycaster(), _ojoT = new THREE.Vector3(), _hastaT = new THREE.Vector3();
let _turnoT = 0;
const _cajaT = new THREE.Vector3();
function ocultarTapadores() {
  if (++_turnoT % 4) return;                                    // cada 4 fotogramas basta (el rayo contra las mallas es caro)
  _ojoT.copy(camara.position); _hastaT.copy(pos).add(new THREE.Vector3(0, 1.1, 0));
  const largo = _ojoT.distanceTo(_hastaT), dir = _hastaT.clone().sub(_ojoT).normalize();
  // Con la cámara girada a mano, se oculta todo lo que tape el centro de la imagen (lo que corta la línea
  // hasta Blizzard, a cualquier distancia); si no, solo lo que está pegado a la cámara.
  const alcance = Math.abs(giroCam) > 0.12 || tactil ? largo - 0.5 : 4.5;   /* (en el hielo, como en todo el juego: apartar todo lo de en medio hacía aparecer y desaparecer piezas al avanzar) */   /* (en el hielo, siempre: hay muchos bloques grandes entre la cámara y el protagonista) */   // (en móvil, siempre: la pantalla es pequeña)
  _rayoT.set(_ojoT, dir); _rayoT.far = largo;
  for (const t of tapadores) {
    let tapa = false;
    const dc = t.e.center.distanceTo(_ojoT);
    if (dc - t.e.radius < alcance) {
      const proy = clamp(_hastaT.clone().sub(_ojoT).dot(t.e.center.clone().sub(_ojoT)) / (largo * largo), 0, 1);
      const cerca = _ojoT.clone().lerp(_hastaT, proy).distanceTo(t.e.center) < t.e.radius;
      // Primero, contra su caja (barato); solo si la toca cerca de la cámara, el rayo contra la malla.
      const enCaja = cerca && (t.caja.containsPoint(_ojoT) || (_rayoT.ray.intersectBox(t.caja, _cajaT) && _cajaT.distanceTo(_ojoT) < Math.min(alcance, largo - 0.6)));   /* (con la cámara dentro de la caja de una pieza grande, también cuenta) */
      if (enCaja) { const g = _rayoT.intersectObject(t.o, true)[0]; tapa = !!g && g.distance < Math.min(alcance, largo - 0.6); t.o.visible = !tapa; }   /* (antes se volvía a mostrar para el rayo y, si seguía tapando, ya no se ocultaba: el rayo no mira si se ve) */
    }
    if (tapa !== t.oculto) { t.oculto = tapa; t.o.visible = !tapa; }
  }
}

// ─── Bucle ─────────────────────────────────────────────────────────────────
function ajustar() {
  const w = GIRO.w, h = GIRO.h;
  renderer.setSize(w, h, false);
  if (avanzado) avanzado.ajustar(w, h); if (desenfoque && !avanzado) desenfoque.ajustar(w, h);
  camara.aspect = w / h;
  camara.updateProjectionMatrix();
}
addEventListener("resize", ajustar);
ajustar();
camara.position.set(0, pos.y + 3.6, pos.z + 7.2);

// Sombreado facetado de la nieve: para cada punto, el triángulo (de una rejilla de vértices desplazados al
// azar: sin líneas rectas) que lo contiene; su inclinación, sacada de las alturas, es la normal de la luz.
// Donde la superficie no está a la altura del suelo (nieve sobre un muro…) o el triángulo cruza un desnivel
// (borde de un abismo), la normal de siempre.
function facetarNieve(m) {
  const F = FACETA_NIEVE, S = 0.5, prev = m.onBeforeCompile, ck = m.customProgramCacheKey(), f = v => v.toFixed(3);
  m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.altFaceta = { value: F.t };
    sh.vertexShader = "varying vec3 vMundoF;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vMundoF = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = `varying vec3 vMundoF; uniform sampler2D altFaceta;
      float hF(vec2 xz) { vec2 c = (xz - vec2(${f(F.X0)}, ${f(F.Z0)})) / ${f(F.E)}, i = floor(c), q = c - i, t = vec2(${F.NX}.0, ${F.NZ}.0);
        float a = texture2D(altFaceta, (i + 0.5) / t).r, b = texture2D(altFaceta, (i + vec2(1.5, 0.5)) / t).r, d = texture2D(altFaceta, (i + vec2(0.5, 1.5)) / t).r, e = texture2D(altFaceta, (i + 1.5) / t).r;
        return mix(mix(a, b, q.x), mix(d, e, q.x), q.y); }
      float acF(vec2 xz) { return texture2D(altFaceta, (xz - vec2(${f(F.X0)}, ${f(F.Z0)})) / ${f(F.E)} / vec2(${F.NX}.0, ${F.NZ}.0) + 0.5 / vec2(${F.NX}.0, ${F.NZ}.0)).g; }
      float hsF(vec2 p) { vec3 q = fract(vec3(mod(p.xyx, 289.0)) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }   /* (sin seno: en las GPU de los móviles, sin() de números grandes salía a ruido) */
      vec2 jpF(vec2 c) { return c * ${f(S)} + (vec2(hsF(c), hsF(c + 17.3)) - 0.5) * ${f(S * 0.6)}; }
      float ladoF(vec2 p, vec2 a, vec2 b) { return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); }
      bool dentroF(vec2 p, vec2 a, vec2 b, vec2 c) { float d1 = ladoF(p, a, b), d2 = ladoF(p, b, c), d3 = ladoF(p, c, a), e = 1e-3; return !((d1 < -e || d2 < -e || d3 < -e) && (d1 > e || d2 > e || d3 > e)); }   /* (con holgura en los bordes: sin rendijas entre triángulos) */
      float tonoF = 1.0;
      vec4 normalFaceta(vec2 xz) { vec2 c0 = floor(xz / ${f(S)}), A = jpF(c0), B = A, C = A; bool hay = false;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { if (hay) continue; vec2 c = c0 + vec2(float(dx), float(dy));
          vec2 p00 = jpF(c), p10 = jpF(c + vec2(1.0, 0.0)), p01 = jpF(c + vec2(0.0, 1.0)), p11 = jpF(c + 1.0);
          if (hsF(c + 3.7) > 0.5) { if (dentroF(xz, p00, p10, p11)) { A = p00; B = p10; C = p11; hay = true; } else if (dentroF(xz, p00, p11, p01)) { A = p00; B = p11; C = p01; hay = true; } }
          else { if (dentroF(xz, p00, p10, p01)) { A = p00; B = p10; C = p01; hay = true; } else if (dentroF(xz, p10, p11, p01)) { A = p10; B = p11; C = p01; hay = true; } } }
        vec3 a3 = vec3(A.x, hF(A), A.y), b3 = vec3(B.x, hF(B), B.y), c3 = vec3(C.x, hF(C), C.y);
        vec3 n = cross(c3 - a3, b3 - a3); float ln = length(n); if (!hay || ln < 1e-5) return vec4(0.0, 1.0, 0.0, 0.0);   /* (sin triángulo: la normal de siempre, nunca un valor inválido) */
        n /= ln; if (n.y < 0.0) n = -n; n.xz *= 1.35; tonoF = 0.965 + 0.04 * hsF(floor((A + B + C) * 3.333));
        float salto = max(max(a3.y, b3.y), c3.y) - min(min(a3.y, b3.y), c3.y);
        return vec4(normalize(n), 1.0 - smoothstep(0.9, 1.6, salto)); }
` + sh.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz); vec4 nF = normalFaceta(vMundoF.xz);
        float k = smoothstep(0.55, 0.75, nW.y) * nF.w * (1.0 - smoothstep(0.35, 0.7, abs(vMundoF.y - hF(vMundoF.xz)))) * (1.0 - 0.55 * smoothstep(0.05, 0.4, acF(vMundoF.xz)));   /* (sobre la nieve acumulada, más leve) */
        vec3 nM = mix(normal, (viewMatrix * vec4(nF.xyz, 0.0)).xyz, k); if (dot(nM, nM) > 1e-6) normal = normalize(nM); diffuseColor.rgb *= mix(1.0, tonoF, k); }`); };
  m.customProgramCacheKey = () => ck + "|facetaNieve"; m.needsUpdate = true;
}
// ─── Nieve al pie, veladura y sombra de contacto ───────────────────────────
// Como en los acantilados: la nieve sube un poco por la base de rocas, pilastras, piedras móviles y
// por los pies de Blizzard, con el borde irregular. Para saber dónde está el suelo bajo cada punto,
// un mapa de alturas del terreno (1 m por celda) que el sombreado lee.
{
  const X0 = -90, Z0 = -1385, NX = 181, NZ = 1526, alt = new Float32Array(NX * NZ * 4);   // RGBA: vale también en WebGL 1
  for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) alt[(iz * NX + ix) * 4] = alturaTerreno(X0 + ix, Z0 + iz);
  // En el verde, cuánto cambia la altura del suelo alrededor (1 m a cada lado): junto a una pared es
  // mucho. Precalculado aquí, el sombreado lo lee de una vez (antes, con cuatro lecturas más por píxel).
  for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
    const h = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => alt[(Math.min(NZ - 1, Math.max(0, iz + b)) * NX + Math.min(NX - 1, Math.max(0, ix + a))) * 4]);
    alt[(iz * NX + ix) * 4 + 1] = Math.max(...h) - Math.min(...h);
  }
  // En el alfa, cuánto cambia el suelo en 3 m alrededor: cerca de una pared, la niebla baja se apaga (si
  // no, corta las rocas del pie de las paredes en rayas).
  for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
    let m = 0;
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) m = Math.max(m, alt[(Math.min(NZ - 1, Math.max(0, iz + b)) * NX + Math.min(NX - 1, Math.max(0, ix + a))) * 4 + 1]);
    alt[(iz * NX + ix) * 4 + 3] = m;
  }
  // Y junto a las rocas, columnas y piedras (lo que tiene choque): la niebla baja tampoco las corta.
  for (const c of colisiones) {
    if (!(c.r > 0.4) || c.rampa || c.borde || c.soloSuelo) continue;
    const R = c.r + 1.2;
    for (let iz = Math.floor(c.z - R - Z0); iz <= Math.ceil(c.z + R - Z0); iz++) for (let ix = Math.floor(c.x - R - X0); ix <= Math.ceil(c.x + R - X0); ix++) {
      if (ix < 0 || iz < 0 || ix >= NX || iz >= NZ) continue;
      const d = Math.hypot(X0 + ix - c.x, Z0 + iz - c.z), k = (iz * NX + ix) * 4 + 3;
      if (d < R) alt[k] = Math.max(alt[k], 3 * Math.min(1, (R - d) / 1.2 + 0.5));
    }
  }
  // En el azul, lo que alzan los montones y el manto de nieve sobre el suelo (para que la niebla baja
  // pase por encima y no los corte en rayas).
  for (const v of ventisqueros) {
    const P = v.geo.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const ix = Math.round(P.getX(i) - X0), iz = Math.round(P.getZ(i) - Z0);
      if (ix < 0 || iz < 0 || ix >= NX || iz >= NZ || v.base[i] <= 0) continue;
      const k = (iz * NX + ix) * 4 + 2; alt[k] = Math.max(alt[k], v.base[i]);
    }
  }
  // En las laderas de la nieve acumulada (suelo + montón cambia deprisa), la niebla baja también se apaga:
  // se suma al alfa (precalculado aquí: el sombreado de la niebla no lee más).
  { const hT = (ix, iz) => { const k = (Math.min(NZ - 1, Math.max(0, iz)) * NX + Math.min(NX - 1, Math.max(0, ix))) * 4; return alt[k] + alt[k + 2] * 1.15; };
    for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
      const h = [hT(ix + 1, iz), hT(ix - 1, iz), hT(ix, iz + 1), hT(ix, iz - 1)], k = (iz * NX + ix) * 4 + 3;
      alt[k] = Math.max(alt[k], (Math.max(...h) - Math.min(...h)) * 4);
    } }
  if (FACETA_NIEVE) {   // la nieve acumulada, sumada a las alturas de las facetas; y su sombreado, a los materiales de la nieve
    const F = FACETA_NIEVE;
    for (const v of ventisqueros) { const P = v.geo.attributes.position;
      for (let i = 0; i < P.count; i++) { if (v.base[i] <= 0) continue; const ix = Math.round((P.getX(i) - F.X0) / F.E), iz = Math.round((P.getZ(i) - F.Z0) / F.E);
        if (ix < 0 || iz < 0 || ix >= F.NX || iz >= F.NZ) continue; const k = (iz * F.NX + ix) * 4; F.alt[k] = Math.max(F.alt[k], v.suelo[i] + v.base[i]); F.alt[k + 1] = Math.max(F.alt[k + 1], v.base[i]); }   /* (en g, el grosor de la nieve acumulada) */ }
    F.t.needsUpdate = true; const mats = new Set([MAT_SUELO]); for (const v of ventisqueros) if (v.malla && v.malla.material) mats.add(v.malla.material);
    for (const m of mats) facetarNieve(m);
  }
  const mapaAlturas = new THREE.DataTexture(alt, NX, NZ, THREE.RGBAFormat, THREE.FloatType);
  mapaAlturas.magFilter = mapaAlturas.minFilter = THREE.NearestFilter; mapaAlturas.needsUpdate = true;
  const texNieve = new THREE.TextureLoader().load("texturas/nieve.jpg"); texNieve.wrapS = texNieve.wrapT = THREE.MirroredRepeatWrapping;
  // Niebla a ras de suelo: una capa fina que sigue a Blizzard, entre 30 y 60 cm sobre la nieve, ondulante
  // y a jirones que arrastra el viento. Cada vértice lee la altura del suelo del mismo mapa (sin coste en
  // la CPU); se apaga junto a la cámara, en el borde de la capa y sobre los abismos.
  {
    const L = 72, N = TACTIL ? 64 : 104, geo = new THREE.PlaneGeometry(L, L, N, N);   /* (en el móvil, menos fina: pesaba) */ geo.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: { capa: { value: 0 }, mapa: { value: mapaAlturas }, tiempo: { value: 0 }, color: { value: scene.fog.color }, centro: { value: new THREE.Vector3() }, ojo: { value: new THREE.Vector3() }, jugador: { value: new THREE.Vector3() } },
      vertexShader: `uniform sampler2D mapa; uniform float tiempo; uniform float capa; varying vec3 vP; varying float vSuelo; varying float vRango; varying float vMonton; varying float vPared;
        float suelo(vec2 xz) {
          vec2 c = xz - vec2(${X0}.0, ${Z0}.0), i = floor(c), f = c - i, t = vec2(${NX}.0, ${NZ}.0);
          vec4 r = mix(mix(texture2D(mapa, (i + 0.5) / t), texture2D(mapa, (i + vec2(1.5, 0.5)) / t), f.x), mix(texture2D(mapa, (i + vec2(0.5, 1.5)) / t), texture2D(mapa, (i + 1.5) / t), f.x), f.y);
          vRango = r.y; vPared = r.w; vMonton = r.z; return r.x;
        }
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          float s = suelo(w.xz); vSuelo = s;
          float onda = 0.5 + 0.25 * sin(w.x * 0.21 + tiempo * 0.5) * sin(w.z * 0.17 - tiempo * 0.37) + 0.25 * sin((w.x + w.z) * 0.09 + tiempo * 0.23);
          w.y = s + vMonton * 1.15 + 0.04 + capa * (0.3 + 0.3 * onda);   // la capa de arriba, entre 30 y 60 cm (sobre los montones)
          vP = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `uniform float tiempo; uniform float capa; uniform vec3 color; uniform vec3 centro; uniform vec3 ojo; uniform vec3 jugador; varying vec3 vP; varying float vSuelo; varying float vRango; varying float vMonton; varying float vPared;
        float ruido(vec2 p) { return sin(p.x) * sin(p.y * 1.3 + sin(p.x * 0.7)) * 0.5 + 0.5; }
        void main() {
          vec2 q = vP.xz * 0.16 + vec2(tiempo * 0.12, tiempo * 0.04);
          float n = ruido(q) * 0.55 + ruido(q * 2.1 + 3.7) * 0.3 + ruido(q * 4.3 - 1.3) * 0.15;
          float a = smoothstep(0.2, 0.8, n) * 0.11 * (1.0 - capa * 0.85);   // tenue en cada lámina, y menos cuanto más alta: se degrada hacia arriba
          a *= smoothstep(1.2, 4.0, distance(vP, ojo));                 // nada pegado a la cámara
          a *= 1.0 - smoothstep(24.0, 34.0, distance(vP.xz, centro.xz));  // borde de la capa
          a *= step(-20.0, vSuelo);                                     // sobre los abismos, no
          a *= 1.0 - smoothstep(0.35, 0.9, vRango);                     // ni en laderas empinadas (cortaría el suelo en rayas)
          a *= 1.0 - smoothstep(1.2, 2.5, vPared);
          a *= 1.0 - step(-1160.0, vP.z) * step(vP.z, -1100.0);   // (junto al acantilado, no: lo rayaba)                      // ni junto a las paredes ni a las rocas (las cortaría)
          a *= 1.0 + 0.9 * (smoothstep(-554.0, -570.0, vP.z) * (1.0 - smoothstep(-770.0, -782.0, vP.z)) + smoothstep(-968.0, -980.0, vP.z));   // en las dunas, más
          a *= smoothstep(0.5, 1.6, distance(vP.xz, jugador.xz));       // se aparta de Blizzard (no lo corta con una raya)
          gl_FragColor = vec4(mix(color, vec3(1.0), 0.18), a);
        }`,
      transparent: true, depthWrite: false,
    });
    // Cinco láminas muy tenues apiladas (de ras de suelo a la altura de arriba): sumadas dan una niebla
    // que se degrada hacia arriba sin que se vea ninguna línea donde cortan una roca o a Blizzard.
    const capas = (TACTIL ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((k, i) => {   /* (en el móvil, tres capas en vez de cinco) */
      const m = mat.clone(); m.uniforms = { ...mat.uniforms, capa: { value: k } };
      const c = new THREE.Mesh(geo, m); c.frustumCulled = false; c.renderOrder = 2 + i; scene.add(c); return c;
    });
    capaNiebla = dt => {
      mat.uniforms.tiempo.value += dt;
      const x = Math.round(pos.x / 2) * 2, z = Math.round(pos.z / 2) * 2;   // a saltos de 2 m (el dibujo va en coordenadas del mundo)
      for (const c of capas) { c.position.set(x, 0, z); c.visible = !(avanzado && calidad.nivel < 4); }   /* (con la niebla de fluido, estas láminas sobran) */
      mat.uniforms.centro.value.set(x, 0, z); mat.uniforms.ojo.value.copy(camara.position); mat.uniforms.jugador.value.copy(pos);
    };
  }
  const DE_KIT = new Set([nieveFina, ...[kitRocas, kitRuinas, kitPilares].flatMap(K => K.map(P => P.material))]);
  for (const P of PLATAFORMAS) if (P.obj) P.obj.traverse(o => { if (o.isMesh && !Array.isArray(o.material)) o.material.userData.sinSube = true; });   /* (las plataformas, a la vista: la nieve no sube por ellas) */
  const uni = { piesY: uPies, mapaAlturas: { value: mapaAlturas }, texNievePie: { value: texNieve }, tonoNievePie: { value: new THREE.Color(TONO_NIEVE) }, veloPie: { value: scene.fog.color } };   // el velo sigue al color de la niebla (rosado al amanecer)
  // alto: hasta dónde sube la nieve (m); velo: cuánto se funde con el color del cielo.
  // amarilloVelo: velo de más solo en lo amarillo (capucha, capa), que se mantiene apagado.
  // polvo: nieve fina en lo que mira hacia arriba (hombros); fuerza: cuánto cubre la de la base.
  // piedra: lleva la textura al gris azulado común de toda la piedra (sin tocar la nieve que ya trae).
  // niebla: cuánta niebla recibe (el personaje, menos: a la distancia de la cámara quedaba lavado).
  const nevar = (mat, alto, velo = 0, amarilloVelo = 0, polvo = 0, fuerza = 1, piedra = false, apagar = 1, niebla = 1) => {
    const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => clave + "|pie" + [alto, velo, amarilloVelo, polvo, fuerza, piedra, apagar, niebla].join("|");
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = "varying vec3 vMundoPie; varying vec3 vLocalPie;\n" + sh.vertexShader.replace("#include <skinning_vertex>", "#include <skinning_vertex>\n vMundoPie = (MATMUNDO * vec4(transformed, 1.0)).xyz; vLocalPie = position;");
      sh.fragmentShader = `varying vec3 vLocalPie; uniform vec3 piesY; uniform sampler2D mapaAlturas; uniform sampler2D texNievePie; uniform vec3 tonoNievePie; uniform vec3 veloPie; varying vec3 vMundoPie;
        vec2 sueloPie(vec2 xz) {                                    // (x: altura del suelo; y: cuánto cambia alrededor)
          vec2 c = xz - vec2(${X0}.0, ${Z0}.0), i = floor(c), f = c - i, t = vec2(${NX}.0, ${NZ}.0);
          vec2 a = texture2D(mapaAlturas, (i + 0.5) / t).rg, b = texture2D(mapaAlturas, (i + vec2(1.5, 0.5)) / t).rg;
          vec2 d = texture2D(mapaAlturas, (i + vec2(0.5, 1.5)) / t).rg, e = texture2D(mapaAlturas, (i + 1.5) / t).rg;
          return mix(mix(a, b, f.x), mix(d, e, f.x), f.y);
        }
` + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        ${piedra === true && AAA && DE_KIT.has(mat) ? `#if defined(USE_FOG) && defined(STANDARD)
        if (vCapa.y > 0.5) { float bN = smoothstep(0.46, 0.64, dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))), dN = texture2DLodEXT(texRuidoA, vDetP.xz * 0.21 + vDetP.y * vec2(0.3, 0.17), 1.0).b; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.39, 0.45) * (0.7 + 0.6 * dN), bN); }   /* (la nieve pintada en la textura del modelo, fuera: hacía bultos blancos con aristas; la nieve la pone la capa de encima) */
        #endif` : ""}${AAA && mat.userData.sinSube ? `#if defined(USE_FOG) && defined(STANDARD)
        { float bP = smoothstep(0.42, 0.62, dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))) * smoothstep(0.36, 0.5, texture2DLodEXT(texRuidoA, vDetP.xz * 0.075 + 0.3, 2.0).b * 0.65 + texture2DLodEXT(texRuidoA, vDetP.xz * 0.31, 2.0).b * 0.35); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.37, 0.4, 0.46) * (0.7 + 0.6 * texture2DLodEXT(texRuidoA, vDetP.xz * 0.4, 1.0).b), bP * 0.9); }   /* (plataformas: la nieve, a trozos; la piedra se lee desde lejos) */
        #endif` : ""}`).replace("#include <emissivemap_fragment>", `
        ${piedra && piedra !== "runas" && piedra !== "pista" ? `{
          float lumU = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          ${piedra === "arco" ? `diffuseColor.rgb = vec3(0.46, 0.5, 0.58) / 0.49 * mix(0.42, lumU, 0.12);   // arcos: un solo tono para todas sus piezas (la textura de cada una apenas cuenta)` : `
          vec3 unida = vec3(0.46, 0.5, 0.58) / 0.49 * mix(0.4, lumU, 0.6);   // mismo tono; brillo acercado a uno común
          diffuseColor.rgb = mix(unida, diffuseColor.rgb, smoothstep(0.58, 0.78, lumU));`}
        }` : ""}
        ${alto > 0 ? `{
          vec2 sueloP = sueloPie(vMundoPie.xz);
          float hP = vMundoPie.y - sueloP.x; float subeP = 0.0;
          #ifndef USE_SKINNING
          ${piedra === true && !mat.userData.sinSube && nieveViva && AAA ? `subeP = 1.0; hP -= (0.22 + 0.34 * smoothstep(0.34, 0.66, texture2DLodEXT(texRuidoA, vMundoPie.xz * 0.085, 4.3).b) + 0.3 * (texture2DLodEXT(texRuidoA, vec2(vMundoPie.x + vMundoPie.z, vMundoPie.y * 1.3) * 0.4, 2.0).b - 0.5));` : ""}   /* (la nieve amontonada del suelo ya llega hasta ahí: desde ella, la de la roca sigue subiendo) */
          #endif
          if (subeP > 0.5) hP += 0.34 * (1.0 - smoothstep(0.1, 0.6, (vec4(normal, 0.0) * viewMatrix).y));   /* (en las caras verticales sube menos: si no, los bajos salían como bloques blancos) */
          vec3 nvP = texture2D(texNievePie, vMundoPie.xz * 0.28 + vMundoPie.y * 0.15).rgb;
          float ruidoP = texture2D(texNievePie, vMundoPie.xz * 1.1 + vec2(vMundoPie.y * 0.7)).r;
          float grandeP = texture2D(texNievePie, vMundoPie.xz * 0.045 + vec2(0.37, 0.11)).r, granoP = texture2D(texNievePie, vMundoPie.xz * 3.1 + vMundoPie.y * 2.3).g;
          float altoP = ${(mat.userData.sinSube ? 0.22 : alto).toFixed(3)} * (mix(0.25, 0.42, subeP) + mix(1.6, 0.6, subeP) * smoothstep(0.35, 0.75, grandeP));   // unas apenas, otras bien cubiertas
          float cubreP = 1.0 - smoothstep(altoP * 0.3, altoP, hP + (ruidoP - 0.5) * altoP * 1.2 + (granoP - 0.5) * 0.12);
          // Junto a una pared (el suelo alrededor cambia mucho de altura) la roca no se cubre de nieve por
          // abajo: el degradado subiría por la cara pegada a la pared.
          float pared = smoothstep(0.9, 1.8, sueloP.y);
          cubreP *= 1.0 - pared;
          #if defined(USE_FOG) && defined(STANDARD)
          if (subeP > 0.5) cubreP *= 1.0 - 0.95 * libreA(vDetP) * smoothstep(-0.1, 0.15, hP + 0.1);
          #endif
          diffuseColor.rgb = mix(diffuseColor.rgb, tonoNievePie * nvP, cubreP * 0.96 * ${fuerza.toFixed(3)});
          if (subeP > 0.5) { vec3 arribaP = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); normal = normalize(mix(normal, arribaP, cubreP * 0.62)); }   /* (con la luz de una rampa, no de una pared) */
          // Y en los primeros centímetros, donde toca la nieve, casi del todo cubierto.
          float pegadoP = 1.0 - smoothstep(0.015, 0.1, hP + (granoP - 0.5) * 0.05 + (ruidoP - 0.5) * 0.03);
          diffuseColor.rgb = mix(diffuseColor.rgb, tonoNievePie * nvP * 1.04, pegadoP * (1.0 - pared) * 0.97 * ${fuerza.toFixed(3)});
        }` : ""}
        ${apagar < 1 ? `diffuseColor.rgb *= mix(${apagar.toFixed(3)}, 0.64, smoothstep(0.08, 0.2, diffuseColor.r - diffuseColor.b));` : ""}
        ${polvo > 0 ? `{
          vec3 nWP = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
          float motasP = texture2D(texNievePie, vMundoPie.xz * 2.3 + vMundoPie.y * 1.7).r;
          ${piedra ? `diffuseColor.rgb = mix(diffuseColor.rgb, tonoNievePie * texture2D(texNievePie, vMundoPie.xz * 0.28).rgb${piedra === "arco" ? " * vec3(0.985, 0.992, 1.008)" : ""}, smoothstep(${piedra === "pista" ? "0.8, 0.95" : "0.35, 0.7"}, nWP.y + (motasP - 0.5) * ${piedra === "pista" ? "0.15" : "0.5"}) * ${polvo.toFixed(3)}${piedra === "arco" ? " * smoothstep(0.32, 0.6, motasP)" : ""});` : ""}
          if (${piedra || apagar >= 1 ? "false" : "true"}) {   // hombros, brazo de arriba y pantorrillas: motas finas y apagadas, también sobre el traje negro
            // (manchas suaves y juntas, no motas cuadradas: de la textura de la nieve, estirada a 0-1)
            float m1 = clamp((texture2D(texNievePie, vLocalPie.xz * 0.07 + vLocalPie.y * 0.05).r - 0.9) / 0.05, 0.0, 1.0), m2 = clamp((texture2D(texNievePie, vLocalPie.xz * 0.015 + vLocalPie.yx * 0.012 + 0.3).g - 0.9) / 0.05, 0.0, 1.0);   // (pegadas a la ropa: en coordenadas del modelo, no resbalan al moverse)
            float hb = vMundoPie.y - piesY.y, lat = length(vMundoPie.xz - piesY.xz), granoH = smoothstep(0.63, 0.78, m1 * 0.6 + m2 * 0.5);
            float hombro = smoothstep(1.05, 1.2, hb) * (1.0 - smoothstep(1.42, 1.56, hb)) * smoothstep(0.35, 0.8, nWP.y);
            float brazo = smoothstep(0.88, 1.0, hb) * (1.0 - smoothstep(1.3, 1.42, hb)) * smoothstep(0.17, 0.24, lat) * smoothstep(-0.35, 0.25, nWP.y) * 0.75;
            float pant = smoothstep(0.1, 0.18, hb) * (1.0 - smoothstep(0.45, 0.58, hb)) * smoothstep(-0.45, 0.15, nWP.y) * 0.7;
            diffuseColor.rgb = mix(diffuseColor.rgb, tonoNievePie * 0.72, max(hombro, max(brazo, pant * 0.5)) * granoH * 0.5);
          }
          if (${piedra ? "false" : "true"}) diffuseColor.rgb = mix(diffuseColor.rgb, tonoNievePie * 0.95, smoothstep(0.3, 0.8, nWP.y) * smoothstep(0.5, 0.85, motasP) * ${polvo.toFixed(3)} * ${apagar < 1 ? "smoothstep(0.06, 0.16, diffuseColor.r - diffuseColor.b)" : "1.0"});   // en el cuerpo, solo sobre lo amarillo (en el traje negro brillaba)
        }` : ""}
        #include <emissivemap_fragment>`).replace("#include <fog_fragment>", `${velo > 0 ? `gl_FragColor.rgb = mix(gl_FragColor.rgb, veloPie, ${velo.toFixed(3)} + ${amarilloVelo.toFixed(3)} * smoothstep(0.08, 0.2, gl_FragColor.r - gl_FragColor.b));` : ""}
        ${niebla < 1 ? `#ifdef USE_FOG
          gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, max(smoothstep(fogNear, fogFar, fogDepth) * mix(${niebla.toFixed(3)}, 1.0, smoothstep(9.0, 15.0, fogDepth)), nieblaBaja(fogDepth)));
        #endif` : "#include <fog_fragment>"}`);
    };
    mat.needsUpdate = true;
  };
  // Personaje (los pies y una ligera veladura), su capa y su esclavina (solo la veladura).
  const hechos = new Set();
  figura.traverse(o => { if (o.isSkinnedMesh && o !== esclavina.malla && !hechos.has(o.material)) { hechos.add(o.material); o.material.roughness = 1; nevar(o.material, 0.16, 0.2, 0.06, 0.6, 1, false, 0.42, 0.3); } });
  hechos.add(esclavina.malla.material); nevar(esclavina.malla.material, 0, 0.2, 0, 0.75, 1, false, 0.99, 0.3);    // nieve fina sobre los hombros
  hechos.add(capaTela.malla.material); nevar(capaTela.malla.material, 0.8, 0.2, 0, 0, 0.55, false, 0.99, 0.3);   // sin motas: en la tela brillaban   // y suave abajo, junto al suelo
  baston.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial && !hechos.has(o.material)) { hechos.add(o.material); o.material.roughness = 0.5; o.material.metalness = 0.15; nevar(o.material, 0.3, 0.08); } });   // con un ligero brillo; poca veladura (se veía muy claro)
  // Rocas, pilastras, ruinas, plataformas y piedras móviles: todo lo de piedra con material estándar.
  scene.traverse(o => {
    // Los bloques de runas llevan un material por cara: cada uno, como una roca móvil.
    if (o.isMesh && Array.isArray(o.material) && o.material.every(m => m.userData.nevada) && !o.material.some(m => m.userData.sinNieve)) { for (const m of o.material) if (!hechos.has(m)) { hechos.add(m); nevar(m, m.userData.pista ? 0 : 1.05, 0, 0, 0.95, 1, m.userData.pista ? "pista" : "runas"); } return; }   // (sin igualar el tono: el suyo; las pistas, sin nieve al pie: están medio enterradas)
    if (!o.isMesh || Array.isArray(o.material) || hechos.has(o.material) || !o.material.isMeshStandardMaterial || o.material.userData.suelo || o.material.userData.sinNieve) return;
    hechos.add(o.material); nevar(o.material, o.material.userData.polvo ? 0 : 1.05, 0, 0, o.material.userData.nevada ? 0.95 : o.material.userData.polvo || 0, 1, o.material.userData.arco || o.material.userData.polvo ? "arco" : true);   // arcos y escalones: tono de piedra liso   // las que se mueven, con nieve encima
  });
}
// Sombra de contacto: una mancha suave bajo los pies, que se aclara y encoge al subir.
const sombraPies = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "rgba(40,50,70,0.32)"); d.addColorStop(0.45, "rgba(40,50,70,0.14)"); d.addColorStop(1, "rgba(40,50,70,0)");
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; scene.add(m);
  return m;
})();

let nieblaCaida = 0;
const _camD = new THREE.Vector3(), _camQ = new THREE.Vector3();
let anterior = performance.now(), camaraFija = null;   // solo para pruebas
// Contador de fotogramas (tecla F, en ordenador): para saber cuánto va de lento y dónde.
const medidor = document.createElement("div");
medidor.style.cssText = "position:fixed;right:12px;bottom:10px;z-index:9;font:12px/1.3 system-ui,sans-serif;color:#1f2a3d;background:rgba(240,245,252,.75);padding:4px 8px;border-radius:6px;pointer-events:none";
medidor.hidden = true; document.body.appendChild(medidor);
let medFotos = 0, medDesde = performance.now(), medPeor = 0;
// Calidad automática: si el juego va por debajo de 45 fps durante dos tramos seguidos (de unos 2 s), baja
// un escalón: 1) resolución interna 1x; 2) sin el desenfoque de cerca y de lejos; 3) resolución 0,8x.
// Nunca vuelve a subir (para no oscilar). En un equipo que vaya bien no cambia nada.
const calidad = { nivel: 0, desenfoque: true, suma: 0, n: 0, malas: 0, desde: 0 };
function vigilarCalidad(ms) {
  if (navigator.webdriver) return;                              // (en las pruebas automáticas, sin tocar)
  if (estado === "portada" || estado === "intro" || document.hidden) { calidad.desde = 0; calidad.suma = calidad.n = 0; return; }
  const ahora = performance.now();
  if (!calidad.desde) calidad.desde = ahora;
  if (ahora - calidad.desde < 4000 || calidad.nivel >= (AAA ? 5 : 3)) return;   // los primeros segundos, aún preparando sombreados
  calidad.suma += Math.min(ms, 100); calidad.n++;
  if (calidad.suma < 2000) return;
  const fps = 1000 * calidad.n / calidad.suma; calidad.suma = calidad.n = 0;
  calidad.malas = fps < 45 ? calidad.malas + 1 : 0;
  if (calidad.malas < 2) return;
  calidad.malas = 0; calidad.nivel++;
  if (calidad.nivel === 1) renderer.setPixelRatio(Math.min(1, window.devicePixelRatio || 1));
  if (calidad.nivel === 2) calidad.desenfoque = false;
  if (calidad.nivel === (AAA ? 5 : 3)) renderer.setPixelRatio(0.8);   /* (con la imagen avanzada: 3, sin oclusión; 4, la imagen sencilla; y solo al final, menos resolución) */
  ajustar();   /* (las texturas de la imagen, al nuevo tamaño) */
  ajustar();
}
addEventListener("keydown", e => { if (e.code === "KeyF" && !e.repeat) medidor.hidden = !medidor.hidden; });
// Lo que queda del todo dentro de la niebla no se ve (es del color del cielo): no se dibuja.
let trasNiebla = null;
function esconderTrasNiebla() {
  if (!trasNiebla) { trasNiebla = []; scene.traverse(o => { if (o.userData.trasNiebla) trasNiebla.push(o); }); }
  const lejos = scene.fog ? scene.fog.far * 1.15 + 6 : Infinity, c = camara.position;
  for (const o of trasNiebla) { const s = o.geometry.boundingSphere; o.visible = s.center.distanceTo(c) - s.radius < lejos; }
}
// Piezas muy detalladas (rocas de hielo, icebergs, ruinas…): de lejos, entre la niebla, el detalle no se ve y
// costaba millones de triángulos por fotograma. Más allá de LOD_LEJOS se dibuja una versión simplificada
// (agrupando vértices cercanos); de cerca, la de siempre. La versión simplificada se hace una vez por modelo.
const LOD_LEJOS = 42, LOD_MUY_LEJOS = 70, _lodCache = new Map(), _lodPiezas = [], _lodS = new THREE.Sphere(); let _lodRevisa = 0, _lodI = 0;
function simplificarGeo(geo, div = 34) {
  const ck = _lodCache.get(geo) || {}; _lodCache.set(geo, ck); if (div in ck) return ck[div];
  let out = null;
  const at = Object.keys(geo.attributes);
  if (geo.index && at.every(k => k === "position" || k === "normal" || k === "uv") && geo.attributes.normal && !Object.keys(geo.morphAttributes).length && geo.groups.length <= 1) {
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, I = geo.index.array;
    geo.computeBoundingBox(); const bb = geo.boundingBox, cel = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) / div || 1;
    const clave = new Map(), nuevo = new Int32Array(P.count), sp = [], sn = [], su = [], cu = [];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      const nb = ax >= ay && ax >= az ? (nx > 0 ? 0 : 1) : ay >= az ? (ny > 0 ? 2 : 3) : (nz > 0 ? 4 : 5);   // (por cara dominante: no se funden las dos caras de un canto)
      const k = ((nb * 64 + Math.floor((x - bb.min.x) / cel)) * 64 + Math.floor((y - bb.min.y) / cel)) * 64 + Math.floor((z - bb.min.z) / cel);
      let j = clave.get(k); if (j === undefined) { j = cu.length; clave.set(k, j); cu.push(0); sp.push(0, 0, 0); sn.push(0, 0, 0); if (U) su.push(U.getX(i), U.getY(i)); }
      nuevo[i] = j; cu[j]++; sp[j * 3] += x; sp[j * 3 + 1] += y; sp[j * 3 + 2] += z; sn[j * 3] += nx; sn[j * 3 + 1] += ny; sn[j * 3 + 2] += nz;
    }
    const idx = [];
    for (let t = 0; t < I.length; t += 3) { const a = nuevo[I[t]], b = nuevo[I[t + 1]], c = nuevo[I[t + 2]]; if (a !== b && b !== c && a !== c) idx.push(a, b, c); }
    if (idx.length < I.length * 0.6) {
      for (let j = 0; j < cu.length; j++) { for (let e = 0; e < 3; e++) sp[j * 3 + e] /= cu[j]; const l = Math.hypot(sn[j * 3], sn[j * 3 + 1], sn[j * 3 + 2]) || 1; for (let e = 0; e < 3; e++) sn[j * 3 + e] /= l; }
      out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); out.setAttribute("normal", new THREE.Float32BufferAttribute(sn, 3)); if (U) out.setAttribute("uv", new THREE.Float32BufferAttribute(su, 2));
      out.setIndex(cu.length > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); out.boundingSphere = geo.boundingSphere || (geo.computeBoundingSphere(), geo.boundingSphere); out.boundingBox = bb;
    }
  }
  ck[div] = out; return out;
}
// ─── Rocas con volumen: capas, cortes y repisas de verdad ──────────────────
// Cada pieza de piedra se parte por superficies algo onduladas —las capas del terreno y unas cuantas fracturas de
// arriba abajo— y cada trozo se mete hacia dentro lo suyo: quedan bloques salientes, hendiduras y repisas donde se
// apoya la nieve. Solo se quita piedra (nada sale de la forma de antes: lo que choca o se pisa sigue valiendo), y lo
// que mira arriba apenas baja. Las piezas se colocan y chocan con su forma de siempre: la tallada se pone de cerca (lodPiezas).
function tallarRoca(geo, { semilla = 1, capas = 4, cortes = 2, prof = 0.09, malla = 0.2, pie = false } = {}) {
  const A = geo.attributes, P = A.position, ix = geo.index ? geo.index.array : null, N0 = ix ? ix.length : P.count, uvA = A.uv, nA = A.normal, oA = A.oscuroF, bruta = A.capaN ? A.capaN.getW(0) : 1;
  let s = semilla * 7919 + 13; const azar = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; for (let i = 0; i < 5; i++) azar();
  const b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < N0; i++) b.expandByPoint(v.fromBufferAttribute(P, ix ? ix[i] : i)); const c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()), H = t.y, W = Math.min(t.x, t.z, H * 1.5);
  // Superficies de corte: [nx, ny, nz, d, tipo]. Tipo 0, capa; tipo k > 0, las dos caras de la hendidura k.
  const F = [], nInc = 0.1 + azar() * 0.12, aInc = azar() * 6.28; let y = b.min.y + H * (0.1 + azar() * 0.12);
  for (let k = 0; k < capas; k++) { F.push([Math.cos(aInc) * nInc, 1, Math.sin(aInc) * nInc, y, 0]); y += H * 0.86 / capas * (0.55 + azar() * 0.9); }
  let az = azar() * 3.14; for (let k = 1; k <= cortes; k++) { az += 3.14 / cortes * (0.8 + azar() * 0.4); const ny = (azar() - 0.5) * 0.5, l = Math.hypot(1, ny), n = [Math.cos(az) / l, ny / l, Math.sin(az) / l], d = n[0] * c.x + n[1] * c.y + n[2] * c.z + (azar() - 0.5) * W * 0.42, an = W * (0.03 + azar() * 0.045); F.push([...n, d - an / 2, k], [...n, d + an / 2, k]); }
  const K = F.length, f1 = 5.2 / W, fa = azar() * 9, fb = azar() * 9, onda = (x, y, z, q) => Math.sin(x * f1 + fa + q * 1.7) * Math.sin(z * f1 * 1.13 + fb - q) + 0.55 * Math.sin((x + y) * f1 * 2.3 + q * 2.1 + fb) * Math.sin((z - y) * f1 * 1.9 + fa);
  // Vértice: 0-2 sitio, 3-5 normal, 6 oscuro, 7-8 uv, 9… distancia a cada superficie.
  const L = 9 + K, vert = i => { const q = ix ? ix[i] : i, a = new Float32Array(L); a[0] = P.getX(q); a[1] = P.getY(q); a[2] = P.getZ(q); a[3] = nA.getX(q); a[4] = nA.getY(q); a[5] = nA.getZ(q); a[6] = oA ? oA.getX(q) : 0; if (uvA) { a[7] = uvA.getX(q); a[8] = uvA.getY(q); } dist(a); return a; };
  const dist = a => { for (let k = 0; k < K; k++) { const f = F[k]; a[9 + k] = f[0] * a[0] + f[1] * a[1] + f[2] * a[2] - f[3] + onda(a[0], a[1], a[2], f[4] ? 3 + f[4] : k * 0.6) * W * (f[4] ? 0.035 : 0.045); } };
  const mezcla = (p, q, u) => { const a = new Float32Array(L); for (let k = 0; k < L; k++) a[k] = p[k] + (q[k] - p[k]) * u; return a; }, medio = (p, q) => { const a = mezcla(p, q, 0.5); dist(a); return a; };
  let T = []; for (let i = 0; i < N0; i += 3) T.push([vert(i), vert(i + 1), vert(i + 2)]);
  const lim = (malla * W) ** 2, larga = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 > lim;
  for (let n = 0; n < 3; n++) { const R = []; let hubo = false; for (const [p, q, r] of T) { const a = larga(p, q), bb = larga(q, r), d = larga(r, p), k = a + bb + d; if (!k) { R.push([p, q, r]); continue; } hubo = true; const pq = a && medio(p, q), qr = bb && medio(q, r), rp = d && medio(r, p);
      if (k === 3) R.push([p, pq, rp], [pq, q, qr], [rp, qr, r], [pq, qr, rp]); else if (k === 1) { if (a) R.push([p, pq, r], [pq, q, r]); else if (bb) R.push([p, q, qr], [p, qr, r]); else R.push([p, q, rp], [rp, q, r]); }
      else if (!d) R.push([pq, q, qr], [p, pq, qr], [p, qr, r]); else if (!a) R.push([qr, r, rp], [p, q, qr], [p, qr, rp]); else R.push([p, pq, rp], [pq, q, r], [pq, r, rp]); } T = R; if (!hubo) break; }
  // Cuánto se mete cada trozo: el suyo, algo inclinado, y un relieve suave común a toda la piedra.
  const hs = (a, q) => { const x = Math.sin(a * 127.1 + q * 311.7 + semilla * 74.7) * 43758.5453; return x - Math.floor(x); }, memo = new Map();
  const trozo = lados => { let m = memo.get(lados); if (m) return m; let capa = 0, llav = 0, hend = 0; for (let k = 0; k < K; k++) if (!F[k][4] && lados >> k & 1) capa++;
    for (let k = 0; k < K; k++) if (F[k][4] && F[k + 1] && F[k + 1][4] === F[k][4]) { const g = F[k][4], hay = hs(capa + 1, g * 5) < 0.8, u = lados >> k & 1, w = lados >> (k + 1) & 1; if (hay) { if (u && !w) hend = 1; llav += (w ? 1 : 0) * 3 ** g; } }
    const r = hs(capa + 1, 2 + llav), base = r < 0.3 ? 0 : 0.25 + (r - 0.3) * 1.15; m = [hend ? 1.5 : base, hend ? 0 : (hs(capa, 7 + llav) - 0.5) * 0.9, hend ? 0 : (hs(capa, 11 + llav) - 0.5) * 0.7, hend ? 0 : (hs(capa, 13 + llav) - 0.5) * 0.9, hend]; memo.set(lados, m); return m; };
  const mete = (a, m) => (pie ? THREE.MathUtils.smoothstep(a[1], b.min.y + H * 0.06, b.min.y + H * 0.24) : 1) * Math.min(m[4] ? 0.34 : 0.23, 2 * prof * Math.max(0, m[0] + (m[1] * (a[0] - c.x) / t.x + m[2] * (a[1] - c.y) / H + m[3] * (a[2] - c.z) / t.z) * (m[0] > 0 ? 1 : 0.4) + 0.3 * (0.5 + 0.32 * onda(a[0] * 1.6, a[1] * 1.6, a[2] * 1.6, 9))));   // (fracción que se encoge hacia el eje de la pieza: así las caras nunca se cruzan)
  const kY = 0.3 * Math.min(1, W / H), sal = [], pone = (a, d, n, osc) => { sal.push([a, d, n, osc]); };
  const parte = (pol, bor, k, lados) => {   // (bor[i]: superficie en la que está el lado que sale del punto i, o −1)
    if (pol.length < 3) return; if (k === K) { const m = trozo(lados), D = pol.map(a => mete(a, m)), oc = m[4] ? 0.5 : 0.16 * Math.min(1, m[0]); for (let i = 1; i + 1 < pol.length; i++) { pone(pol[0], D[0], null, oc); pone(pol[i], D[i], null, oc); pone(pol[i + 1], D[i + 1], null, oc); }
      for (let i = 0; i < pol.length; i++) { const f = bor[i]; if (f < 0 || lados >> f & 1) continue; const p = pol[i], q = pol[(i + 1) % pol.length], m2 = trozo(lados | 1 << f), p1 = D[i], q1 = D[(i + 1) % pol.length], p2 = mete(p, m2), q2 = mete(q, m2); if (Math.abs(p1 - p2) + Math.abs(q1 - q2) < 2e-4) continue;
        const vuela = !F[f][4] && p1 + q1 > p2 + q2, n = true, o = vuela ? 0.5 : m2[4] || m[4] ? 0.4 : 0.05;   /* (el lado de abajo de lo que sale, en sombra) */ for (const [a, d] of [[q, q1], [p, p1], [p, p2], [q, q1], [p, p2], [q, q2]]) pone(a, d, n, o); } return; }
    const D = pol.map(a => a[9 + k]); if (D.every(d => d <= 0)) return parte(pol, bor, k + 1, lados); if (D.every(d => d >= 0)) return parte(pol, bor, k + 1, lados | 1 << k);
    const A1 = [], B1 = [], A2 = [], B2 = []; for (let i = 0; i < pol.length; i++) { const j = (i + 1) % pol.length, p = pol[i], q = pol[j], dp = D[i], dq = D[j];
      if (dp <= 0) { A1.push(p); B1.push(bor[i]); } if (dp >= 0) { A2.push(p); B2.push(bor[i]); }
      if (dp === 0) { if (dq > 0) B1[B1.length - 1] = k; else if (dq < 0) B2[B2.length - 1] = k; }
      if (dp < 0 && dq > 0 || dp > 0 && dq < 0) { const m = dp < 0 ? mezcla(p, q, dp / (dp - dq)) : mezcla(q, p, dq / (dq - dp)); m[9 + k] = 0; A1.push(m); B1.push(dp < 0 ? k : bor[i]); A2.push(m); B2.push(dp > 0 ? k : bor[i]); } }
    parte(A1, B1, k + 1, lados); parte(A2, B2, k + 1, lados | 1 << k); };
  for (const q of T) parte(q, [-1, -1, -1], 0, 0);
  const N = sal.length, p0 = new Float32Array(N * 3), p1 = new Float32Array(N * 3), uv = uvA && new Float32Array(N * 2), osc = new Float32Array(N), ns = new Float32Array(N * 4), nn = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const [a, d, , o] = sal[i]; for (let k = 0; k < 3; k++) p0[i * 3 + k] = a[k]; p1[i * 3] = a[0] - (a[0] - c.x) * d; p1[i * 3 + 1] = a[1] - (a[1] - b.min.y) * d * kY; p1[i * 3 + 2] = a[2] - (a[2] - c.z) * d; if (uv) { uv[i * 2] = a[7]; uv[i * 2 + 1] = a[8]; } osc[i] = Math.max(a[6], o); }
  // La normal: la del modelo más lo que ha girado la cara al tallarla; en las repisas, la suya.
  const g0 = new THREE.BufferGeometry(), g1 = new THREE.BufferGeometry(); g0.setAttribute("position", new THREE.BufferAttribute(p0, 3)); g1.setAttribute("position", new THREE.BufferAttribute(p1, 3)); suavizarCaras(g0); suavizarCaras(g1); const u0 = g0.attributes.normal.array, u1 = g1.attributes.normal.array;
  for (let i = 0; i < N; i++) { const [a, , n] = sal[i], j = i * 3; let x = u1[j], y = u1[j + 1], z = u1[j + 2]; if (!n) { x += a[3] - u0[j]; y += a[4] - u0[j + 1]; z += a[5] - u0[j + 2]; } const l = Math.hypot(x, y, z) || 1; nn[j] = ns[i * 4] = x / l; nn[j + 1] = ns[i * 4 + 1] = y / l; nn[j + 2] = ns[i * 4 + 2] = z / l; }
  const antes = N0; geo.dispose(); for (const k in A) geo.deleteAttribute(k); geo.setAttribute("position", new THREE.BufferAttribute(p1, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); if (uv) geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setAttribute("oscuroF", new THREE.BufferAttribute(osc, 1)); geo.setAttribute("normalS", new THREE.BufferAttribute(ns, 4)); geo.setIndex(Array.from({ length: N }, (_, i) => i)); geo.userData = Object.assign({}, geo.userData, { nFirma: geo.userData.nFirma || antes });
  capaNieve(geo, bruta); geo.computeBoundingSphere(); return geo;
}
const TALLADAS = new Map(), LOD_TALLA = 52;   // forma de siempre → tallada
if (AAA && !window.BLIZZARD_EDITOR) for (const [K, op] of [[kitRocas.slice(1, 5), { capas: 3, prof: 0.12, pie: true }], [kitPilares, { capas: 5, prof: 0.13 }], [TALLAR_MAS, { capas: 4, prof: 0.12 }]]) for (const P of K) { const g = P.geo.clone(); g.userData = {}; TALLADAS.set(P.geo, () => { const t = tallarRoca(g, Object.assign({ semilla: semillaTalla(P) }, op)); TALLADAS.set(P.geo, t); return t; }); }
function semillaTalla(P) { return 1 + kitRocas.indexOf(P) + (kitPilares.indexOf(P) + 1) * 7 + (TALLAR_MAS.indexOf(P) + 1) * 13; }
// ─── Lo que se pisa, tal como se ve ────────────────────────────────────────
// Alturas vistas desde arriba: vuelca los triángulos de una pieza en una rejilla (se queda con lo más alto bajo un tope).
const _rA = new THREE.Vector3(), _rB = new THREE.Vector3(), _rC = new THREE.Vector3();
function volcarAlturas(geo, M, R, t0 = 0, t1 = Infinity) {   // R: { nu, nv, c, de(v) → u, v en celdas e y, h, tope(u, v), dueño, quien }
  const P = geo.attributes.position, ix = geo.index, n = ix ? ix.count : P.count, fin = Math.min(n, t1 * 3);
  for (let t = t0 * 3; t + 2 < fin; t += 3) {
    _rA.fromBufferAttribute(P, ix ? ix.getX(t) : t).applyMatrix4(M); _rB.fromBufferAttribute(P, ix ? ix.getX(t + 1) : t + 1).applyMatrix4(M); _rC.fromBufferAttribute(P, ix ? ix.getX(t + 2) : t + 2).applyMatrix4(M); R.de(_rA); R.de(_rB); R.de(_rC);
    const u0 = Math.max(0, Math.ceil(Math.min(_rA.x, _rB.x, _rC.x))), u1 = Math.min(R.nu - 1, Math.floor(Math.max(_rA.x, _rB.x, _rC.x))); if (u0 > u1) continue; const v0 = Math.max(0, Math.ceil(Math.min(_rA.z, _rB.z, _rC.z))), v1 = Math.min(R.nv - 1, Math.floor(Math.max(_rA.z, _rB.z, _rC.z))); if (v0 > v1) continue;
    const den = (_rB.z - _rC.z) * (_rA.x - _rC.x) + (_rC.x - _rB.x) * (_rA.z - _rC.z); if (Math.abs(den) < 1e-9) continue;
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const a = ((_rB.z - _rC.z) * (u - _rC.x) + (_rC.x - _rB.x) * (v - _rC.z)) / den, b = ((_rC.z - _rA.z) * (u - _rC.x) + (_rA.x - _rC.x) * (v - _rC.z)) / den, c = 1 - a - b; if (a < -1e-4 || b < -1e-4 || c < -1e-4) continue;
      const y = a * _rA.y + b * _rB.y + c * _rC.y, k = v * R.nu + u; if (y > R.h[k] && y < R.tope(u, v)) { R.h[k] = y; if (R.dueno) R.dueno[k] = R.quien; } } }
  return fin >= n; }
// Pasarelas de roca nevadas: la roca se arrima a la línea por la que se anda y encima va un manto de nieve de verdad, que
// llega justo a los pies, cae por los lados y se hunde al pisarlo. (Se hace al final de la carga: con la roca ya tallada.)
let _matManto = null;
const matManto = () => { if (_matManto) return _matManto; const m = MAT_SUELO.clone(); m.vertexColors = false; m.color.set(TONO_NIEVE); m.userData.suelo = true;
  m.onBeforeCompile = (sh, r) => { MAT_SUELO.onBeforeCompile(sh, r); sh.uniforms.nvRadio = { value: -1e4 }; Object.assign(sh.uniforms, PISA_U);
    sh.vertexShader = "attribute float cuerpo; varying float vCuerpo; uniform highp sampler2D texPisaA; uniform vec3 pieA;\n" + sh.vertexShader.replace("vNormalS = objectNormal;", `vNormalS = objectNormal; vNevado = 1.0; vCuerpo = cuerpo;
      { vec3 dP = position - pieA; vec2 ps = texture2D(texPisaA, position.xz / 24.0).rg * (1.0 - smoothstep(8.5, 10.5, length(dP.xz))) * (1.0 - smoothstep(1.2, 2.0, abs(dP.y))); transformed.y += cuerpo * (0.3 * ps.g - 0.85 * min(ps.r, 1.0)); }`);
    sh.fragmentShader = "varying float vCuerpo;\n" + sh.fragmentShader.replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>
      { vec3 dP = vMundo - pieA; float ve = (1.0 - smoothstep(8.5, 10.5, length(dP.xz))) * (1.0 - smoothstep(1.2, 2.0, abs(dP.y))); vec2 q = vMundo.xz / 24.0; const float e = 0.0035;
        vec2 c0 = texture2D(texPisaA, q).rg, x1 = texture2D(texPisaA, q + vec2(e, 0.0)).rg, x2 = texture2D(texPisaA, q - vec2(e, 0.0)).rg, z1 = texture2D(texPisaA, q + vec2(0.0, e)).rg, z2 = texture2D(texPisaA, q - vec2(0.0, e)).rg;
        vec2 pd = vec2((x2.r - x1.r) * 0.85 + (x1.g - x2.g) * 0.3, (z2.r - z1.r) * 0.85 + (z1.g - z2.g) * 0.3) * max(vCuerpo, 0.12) * 1.5 * ve / (2.0 * e * 24.0); vec3 nw = normalize(vNormalS); nw /= max(nw.y, 0.25); nw = normalize(vec3(nw.x - clamp(pd.x, -1.5, 1.5), nw.y, nw.z - clamp(pd.y, -1.5, 1.5))); normal = normalize((viewMatrix * vec4(nw, 0.0)).xyz); geometryNormal = normal;
        float ho = clamp(c0.r, 0.0, 1.0) * ve * smoothstep(0.02, 0.12, vCuerpo); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.71, 0.86), ho * 0.75); }`); };
  m.customProgramCacheKey = () => "manto"; return (_matManto = m); };
// pasosNevados: { A, B, ancho, piezas (las suyas, que se arriman), otras (las que hay al lado) }
function nevarPaso(W) {
  const A = W.A, B = W.B, C = 0.15, L = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, ext = W.ext ?? 0.5, nu = Math.ceil((L + 2 * ext) / C) + 1, nv = Math.ceil(W.ancho * 1.3 / C) + 1, vm = (nv - 1) / 2, sem = Math.abs(Math.round(A.z * 7)) % 97;
  const rui = (a, b) => 0.5 + 0.25 * (Math.sin(a * 1.7 + sem + Math.sin(b * 1.3 + sem * 2) * 1.4) + Math.sin(a * 0.63 - b * 2.1 + sem * 3)), anda = u => lerp(A.y, B.y, clamp((u * C - ext) / L, 0, 1));
  const de = p => { const x = p.x - A.x, z = p.z - A.z; p.x = (x * dx + z * dz + ext) / C; p.z = (-x * dz + z * dx) / C + vm; };
  const mira = (gs, tope) => { const R = { nu, nv, h: new Float32Array(nu * nv).fill(-1e3), de, tope: u => anda(u) + tope }; for (const g of gs) { g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; let q = TALLADAS.get(o.geometry) || o.geometry; if (typeof q === "function") q = q(); volcarAlturas(q, o.matrixWorld, R); if (q !== o.geometry) volcarAlturas(o.geometry, o.matrixWorld, R); }); } return R.h; };   /* (las dos formas de la piedra, la de cerca y la de lejos: ninguna asoma) */
  if (W.piezas.length) { const h = mira(W.piezas, 3), d = []; for (let u = Math.ceil(ext / C); u < nu - ext / C; u++) for (let v = 0; v < nv; v++) if (Math.abs(v - vm) * C < W.ancho * 0.24 && h[v * nu + u] > -900) d.push(anda(u) - h[v * nu + u]); d.sort((a, b) => a - b);
    if (d.length > 8) { const s = clamp(d[Math.floor(d.length * 0.06)] - 0.26, -1.2, 1.2); for (const g of W.piezas) { if (g.matrixAutoUpdate) g.position.y += s; else g.matrix.elements[13] += s; g.updateMatrixWorld(true); } } }   /* (lo más alto de la roca, un palmo por debajo de los pies: el manto lo cubre) */
  const r = mira([...W.piezas, ...(W.otras || [])], 0.55).map(v => v > -900 ? v + 0.1 : v), pt = W.puntas || [true, true];
  // El manto se teje a lo largo y a lo ancho de una línea de borde suave (no en cuadrícula: así el canto no sale en dientes).
  const lados = [-1, 1].map(sg => { const e = new Float32Array(nu); for (let u = 0; u < nu; u++) { const w = anda(u), max = W.ancho * 0.5 * (1.0 + 0.36 * rui(u * C * 1.6, sg < 0 ? 3 : 9)); let m = W.ancho * 0.34, hueco = 0; for (let d = m; d < max; d += C) { const v = Math.round(vm + sg * d / C); if (v < 0 || v >= nv) break; let q = -1e3; for (let j = -2; j <= 2; j++) if (u + j >= 0 && u + j < nu) q = Math.max(q, r[v * nu + u + j]); if (q > w - 0.8) { m = d; hueco = 0; } else if (++hueco > 2) break; } e[u] = Math.min(m + 0.08, max); }
    for (let it = 0; it < 10; it++) { const z = e.slice(); for (let u = 0; u < nu; u++) e[u] = (z[Math.max(0, u - 1)] + 2 * z[u] + z[Math.min(nu - 1, u + 1)]) / 4; }
    for (let u = 0; u < nu; u++) { const x = u * C, f = clamp(Math.max(pt[0] ? ext + 0.55 - x : 0, pt[1] ? x - L - ext + 0.55 : 0, 0) / (ext + 0.55), 0, 1); e[u] = Math.max(0.05, e[u] * Math.sqrt(Math.max(0, 1 - f * f))); } return e; });
  const nm = Math.ceil(W.ancho / 0.13) | 1, nt = nm + 4, Y = new Float32Array(nu * nt), R = new Float32Array(nu * nt), Q = new Float32Array(nu * nt), cen = (nt - 1) / 2;   /* (nm a lo ancho, y dos más por lado para el canto) */
  for (let u = 0; u < nu; u++) for (let t = 0; t < nt; t++) { const k = t * nu + u, x = u * C, w = anda(u), f = clamp((t - 2) / (nm - 1) * 2 - 1, -1, 1), li = lados[f < 0 ? 0 : 1][u], q = f * li, d = Math.abs(q), vv = Math.round(vm + q / C); let m = -1e3; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = u + i, c = vv + j; if (a >= 0 && c >= 0 && a < nu && c < nv) m = Math.max(m, r[c * nu + a]); }
    const c = suave(W.ancho * 0.48, W.ancho * 0.2, d) * (pt[0] && x < ext || pt[1] && x > L + ext ? 0.6 : 1), roca = Math.max(m, w - 0.42); Q[k] = q; R[k] = Math.min(m, w + 0.5); Y[k] = Math.max(R[k] + 0.03, lerp(roca + 0.05 + 0.14 * rui(x * 2.3, q * 2.7), w + 0.035 * (rui(x * 3.1, q * 4.7) - 0.5), c)); }
  for (let it = 0; it < 5; it++) { const Z = Y.slice(); for (let t = 2; t < nt - 2; t++) for (let u = 0; u < nu; u++) { const k = t * nu + u, a = t > 2 ? k - nu : k, b = t < nt - 3 ? k + nu : k; Y[k] = Math.max((Z[k] * 2 + Z[a] + Z[b] + Z[u ? k - 1 : k] + Z[u < nu - 1 ? k + 1 : k]) / 6, R[k] + 0.02); } }
  for (let u = 0; u < nu; u++) { const x = u * C, fin = Math.max(pt[0] ? 0 : ext - x, pt[1] ? 0 : x - L - ext, 0) * 0.4;   /* (en las juntas, cada manto se hunde bajo el de al lado) */
    for (let t = 2; t < nt - 2; t++) { const k = t * nu + u, e = 1 - clamp((lados[t < cen ? 0 : 1][u] - Math.abs(Q[k])) / 0.24, 0, 1); Y[k] = Math.max(Y[k] - fin - 0.13 * (1 - Math.sqrt(1 - e * e * 0.98)), t > 2 && t < nt - 3 ? R[k] - 0.05 : -1e3); }   /* (r lleva 0,1 de más: la piedra queda siempre tapada) */
    for (const [t0, sg] of [[2, -1], [nt - 3, 1]]) { const k = t0 * nu + u, k1 = k + sg * nu, k2 = k1 + sg * nu, q = Q[k]; Q[k1] = q + sg * 0.03; Y[k1] = Y[k] - 0.12; Q[k2] = q - sg * 0.1; Y[k2] = Y[k] - 0.24 - 0.2 * rui(x * 2.6, sg * 5); } }
  const p = [], cu = [], uvs = [], ix = []; for (let t = 0; t < nt; t++) for (let u = 0; u < nu; u++) { const k = t * nu + u, x0 = u * C - ext, q = Q[k], x = A.x + dx * x0 - dz * q, z = A.z + dz * x0 + dx * q; p.push(x, Y[k], z); cu.push(t < 2 || t > nt - 3 ? 0 : clamp(Y[k] - (R[k] > -900 ? R[k] : Y[k] - 0.3), 0, 0.3) * suave(0, 0.2, lados[t < cen ? 0 : 1][u] - Math.abs(q))); uvs.push((x + 160) / 320, (80 - z) / 560); }
  for (let t = 0; t < nt - 1; t++) for (let u = 0; u < nu - 1; u++) { const a = t * nu + u, c = a + nu; if (Math.abs(Y[a + 1] + Y[c + 1] - Y[a] - Y[c]) < 1.2) ix.push(a, c, c + 1, a, c + 1, a + 1); }
  if (!ix.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute("cuerpo", new THREE.Float32BufferAttribute(cu, 1)); g.setAttribute("grueso", new THREE.Float32BufferAttribute(new Float32Array(p.length / 3).fill(1), 1)); g.setIndex(ix); g.computeVertexNormals();
  if (g.attributes.normal.getY((nt >> 1) * nu + (nu >> 1)) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.setIndex(ix); g.computeVertexNormals(); }
  const m = new THREE.Mesh(g, matManto()); m.receiveShadow = true; m.userData.sinTape = true; m.userData.manto = true; scene.add(m); return m; }
if (!window.BLIZZARD_EDITOR) for (const W of pasosNevados) try { nevarPaso(W); } catch (e) { console.warn("paso nevado", e); }
// Los pies, en lo que se ve: encima de rocas y ruinas (su altura para andar es aproximada: un disco o una línea) se mide la
// piedra o la nieve que hay debajo y el cuerpo baja hasta ella. Se calcula por partes alrededor, y solo al estar encima de algo.
const apoyo = (() => {
  const N = 52, C = 0.15, h = new Float32Array(N * N), dueno = new Int16Array(N * N), h2 = new Float32Array(N * N), dueno2 = new Int16Array(N * N); let x0 = 0, z0 = 0, y0 = 0, xa = 0, za = 0, listo = false, cola = null, tri = 0, piezas = [], sig = [], valor = 0, xn = 0, zn = 0, yn = 0;
  const R = { nu: N, nv: N, h: h2, dueno: dueno2, quien: 0, de: p => { p.x = (p.x - xn) / C; p.z = (p.z - zn) / C; }, tope: () => yn + 0.32 }, s = new THREE.Sphere();
  function empezar() { xn = pos.x - N / 2 * C; zn = pos.z - N / 2 * C; yn = pos.y; h2.fill(-1e3); cola = []; tri = 0; sig = [];
    const mira = o => { if (!o.visible || o === blizzard || o === SUELO_TROZOS || o === cascotes || (nieveViva && o === nieveViva.malla) || o.isPoints || o.isSprite) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.attributes.position && o.material && !(o.material.transparent && !o.material.depthWrite) && o.material !== MAT_SUELO) { const L = o.userData.lod, g = L && L.lejos ? L.full : L ? L.low : o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (Math.hypot(s.center.x - pos.x, s.center.z - pos.z) < s.radius + 4 && s.center.y - s.radius < pos.y + 0.4 && s.center.y + s.radius > pos.y - 1.2) cola.push([o, g]); } for (const q of o.children) mira(q); };
    for (const o of scene.children) mira(o); }
  function sigue() { let queda = TACTIL ? 9000 : 30000; while (cola.length && queda > 0) { const [o, g] = cola[0], n = Math.min(queda, 9000); if (!tri) sig.push([o, o.matrixWorld.elements[13] - (g.attributes.capaN ? 0.08 : 0)]); R.quien = sig.length - 1; queda -= n; if (volcarAlturas(g, o.matrixWorld, R, tri, tri + n)) { cola.shift(); tri = 0; } else tri += n; }
    if (!cola.length) { cola = null; h.set(h2); dueno.set(dueno2); piezas = sig; x0 = xn; z0 = zn; y0 = yn; xa = x0 + N / 2 * C; za = z0 + N / 2 * C; listo = true; } }
  return { get valor() { return valor; }, actualizar(dt) {
    const encima = enSuelo && !rescate && pos.y - alturaTerreno(pos.x, pos.z) > 0.1 && !PLATAFORMAS.some(P => Math.hypot(pos.x - P.x, pos.z - P.z) < P.r + 0.3); let q = 0;
    if (encima) { if (!cola && (!listo || Math.hypot(pos.x - xa, pos.z - za) > 2.2 || Math.abs(pos.y - y0) > 0.28)) empezar(); if (cola) sigue();
      if (listo && Math.abs(pos.y - y0) < 0.6) { const u = Math.round((pos.x - x0) / C), v = Math.round((pos.z - z0) / C); let m = -1e3; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = u + i, b = v + j; if (a < 0 || b < 0 || a >= N || b >= N) continue; const k = b * N + a; if (h[k] < -900) continue; const O = piezas[dueno[k]]; m = Math.max(m, h[k] + (O ? O[0].matrixWorld.elements[13] - O[1] : 0)); } if (m > pos.y - 1.7) q = clamp(m - pos.y + 0.01, -1.1, 0); if (q > -0.05) q = 0; } }
    valor = lerp(valor, q, 1 - Math.exp(-dt * (enSuelo ? 14 : 5))); return valor; } };
})();
function lodPiezas() {
  if (window.BLIZZARD_EDITOR) return;
  if (--_lodRevisa <= 0) {   // de vez en cuando, las piezas nuevas (la escena se carga a trozos)
    _lodRevisa = 180;
    scene.traverse(o => { if (!o.isMesh || !o.castShadow || o.isSkinnedMesh || o.userData.salida !== undefined) return; o.userData.salida = true; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); _lodS.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
      if (_lodS.radius > 5 && _lodS.center.z < SALIDA_CUEVA_Z + 25 && _lodS.center.z > SALIDA_CUEVA_Z - 30 && Math.abs(_lodS.center.x + 15) < 45) o.castShadow = false; });   /* (las rocas grandes de la boca de la cueva no echan su sombra sobre la salida) */
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.userData.lod !== undefined || o.userData.conRuna || o.userData.sinTalla || !TALLADAS.has(o.geometry)) return; let t = TALLADAS.get(o.geometry); if (typeof t === "function") t = t(); o.userData.lod = { full: t, low: o.geometry, muy: o.geometry, lejos: LOD_TALLA }; _lodPiezas.push(o); });
    scene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.lod !== undefined || !o.geometry.index || o.geometry.index.count < 36000) return;
      const low = simplificarGeo(o.geometry), muyLejos = low && simplificarGeo(o.geometry, 18); o.userData.lod = low ? { full: o.geometry, low, muy: muyLejos || low } : null; if (low) _lodPiezas.push(o); });
  }
  const c = camara.position, n = Math.min(_lodPiezas.length, 40);   // (unas cuantas por fotograma: sin picos)
  for (let k = 0; k < n; k++) {
    const o = _lodPiezas[_lodI = (_lodI + 1) % _lodPiezas.length], L = o.userData.lod;
    _lodS.copy(L.full.boundingSphere).applyMatrix4(o.matrixWorld);
    const d = _lodS.center.distanceTo(c) - _lodS.radius, g = d > LOD_MUY_LEJOS ? L.muy : d > (L.lejos || LOD_LEJOS) ? L.low : L.full; if (o.geometry !== g) o.geometry = g;
  }
}
function bucle(ahora) {
  const anterior0 = anterior;
  medFotos++; medPeor = Math.max(medPeor, ahora - anterior);
  if (ahora - medDesde > 500) { if (!medidor.hidden) medidor.textContent = `${Math.round(medFotos * 1000 / (ahora - medDesde))} fps · peor ${Math.round(medPeor)} ms · z ${Math.round(pos.z)} · calidad ${(AAA ? 5 : 3) - calidad.nivel}/${AAA ? 5 : 3}`; medFotos = 0; medDesde = ahora; medPeor = 0; }
  const dt = clamp((ahora - anterior) / 1000, 0, 0.05);           // nunca negativo (el primer fotograma tras cargar)
  anterior = ahora;
  if (!camaraFija && !window.BLIZZARD_EDITOR) { actualizar(dt); trazo.actualizar(dt); }   // (en el editor, la cámara la lleva el editor)   // con la cámara fija de pruebas, el mundo queda congelado
  if (camaraFija) { camara.position.fromArray(camaraFija, 0); camara.lookAt(camaraFija[3], camaraFija[4], camaraFija[5]); }
  if (!window.BLIZZARD_EDITOR) ocultarTapadores();
  if (!window.BLIZZARD_EDITOR) vigilarCalidad(ahora - anterior0);
  if (!window.BLIZZARD_EDITOR) esconderTrasNiebla(); lodPiezas();
  if (mapaNieblaSucio) rehacerMapaNiebla();
  if (!window.BLIZZARD_EDITOR) escalarPaseantes();   // (con la cámara de este fotograma)
  if (window.BLIZZARD_EDITOR) NIEBLA_U.nieblaLagoK.value = scene.fog && scene.fog.far > 1e4 ? 0 : 1;   // (en el editor, sin niebla, el lago se ve)
  if (window.BLIZZARD_EDITOR && window.__edRender && !window.__edRender()) {}   // (el editor dibuja solo cuando algo cambia)
  else if (avanzado && calidad.nivel < 4) avanzado.dibujar(); else if (desenfoque && !avanzado && calidad.desenfoque && !window.BLIZZARD_EDITOR) desenfoque.dibujar(); else renderer.render(scene, camara);   // (en el editor, nítido y a resolución completa)
  if (SUAVE && !window.BLIZZARD_EDITOR && !suavizado.hecho) suavizar();
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);
// Gancho de pruebas: simula segundos de juego con teclas mantenidas, sin esperar al render.
// ─── Escena colocada a mano (desde el editor): objetos, nieblas y notas ───
const MODELOS = { rocas: gRocas, ruinas: gRuinas, pilares: gPilares, plataforma: gPlataforma, plataforma_simple: gPlatSimple, plataforma_antigua: gPlatAntigua, muro: gMuro, ladrillos: gLadrillos, escudo: gEscudo, anillo_piedra: gAnilloP,
  acantilado: gAcantilado, esfera: gEsfera, escalinata: gEscalinata, ruina_alta: gRuinaAlta, puente_grande: gPuente, arco: gArcoRuina, camino: gCamino, hielo_bloque: gHieloA, hielo_azul: gHieloB, iceberg: gIceberg, bloques: gBloques, cristal: gCristal, ruina_antigua: gRuinaAntigua, portal: gPortalRuina, plataforma_escalinata: gPlataformaRuina, escalera_roca: gEscaleraPiedra, golem_piedra: gGolemPiedra, golem_roca: gGolemRoca, ruina_piedra: gRuinaPiedra, plataforma_flotante: gPlatFlotante, roca_brillante: gRocaBrillante, arco_roca: gArcoRoca, golem: gGolemAnim, golem_grande: gGolemGrande };
for (const n of EXTRAS) Object.defineProperty(MODELOS, n, { get: () => gExtras[n], enumerable: true });   // (los modelos añadidos: en cuanto estén bajados)
const KITS = { rocas: kitRocas, ruinas: kitRuinas, pilares: kitPilares, "pilastra hielo": kitHielo, "cubo hielo": kitCubosHielo, "bloque piedra": kitBloques };
const escenaEd = new Map(), rodantesEd = [], golemsEd = [], esferasEd = [];
// Clonar un modelo con esqueleto (cada copia, sus propios huesos), como SkeletonUtils.clone.
// El gólem de la plataforma arcana: sale al llegar (antes de la runa), va hacia Blizzard y lo empuja hacia el borde;
// cada onda lo hace retroceder; si pasa del borde, cae a la sima. Hasta entonces no se puede trazar la runa.
const golemP7 = { g: null, mix: null, andar: null, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, golpeT: 0, cae: false, caido: false, caeT: 0, avisado: false, pica: -1, picaCada: 2.5, anillo: null, anilloT: -1, cuerpo: null };
function anilloGolem(x, y, z) { const G = golemP7; if (!G.anillo) { G.anillo = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), new THREE.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false })); G.anillo.rotation.x = -Math.PI / 2; G.anillo.renderOrder = 6; scene.add(G.anillo); }
  G.anillo.position.set(x, y + 0.15, z); G.anilloT = 0; G.anillo.visible = true; G.anilloEmp = false; }
function moverAnilloGolem(dt) { const G = golemP7; if (G.anilloT < 0) return; G.anilloT += dt; const t = G.anilloT, R = 0.5 + t * 11; G.anillo.scale.setScalar(R); G.anillo.material.opacity = 0.75 * (1 - suave(0.3, 0.9, t));
  const dx = pos.x - G.anillo.position.x, dz = pos.z - G.anillo.position.z, d = Math.hypot(dx, dz);
  if (!G.anilloEmp && !rescate && enSuelo && Math.abs(d - R) < 1.0 && R < 10) { G.anilloEmp = true; G.golpes = (G.golpes || 0) + 1; const P = PLATAFORMA7, borde = Math.hypot(pos.x - P.x, pos.z - P.z) > P.r - 3.5; lanzarFuera(G, G.golpes >= 2 || borde); if (G.golpes >= 2) G.golpes = 0; }   /* (dos golpes te echan; uno, si estás cerca del borde) */   /* (la onda del golpe te lanza hacia fuera, hacia el borde) */
  if (t > 1) { G.anilloT = -1; G.anillo.visible = false; } }
// Los ataques con tus animaciones (golpe al suelo y barrido): el instante del impacto se mide en la propia animación.
let _impactosGolem = null;
function prepararAtaques(G) { G.ataques = true; if (!gGolemAnims || G.at) return; const clips = gGolemAnims.animations, slam = clips.find(c => /Ground_Slam/i.test(c.name)), barr = clips.find(c => /Sweep/i.test(c.name)); if (!slam) return;
  if (!_impactosGolem) { const GA = gGolemGrande || gGolemAnim, d2 = clonarConEsqueleto(GA.scene), m2 = new THREE.AnimationMixer(d2), v = new THREE.Vector3(), v0 = new THREE.Vector3(); let manoD = null, manoI = null; d2.traverse(o => { if (/RightHand$/.test(o.name)) manoD = o; if (/LeftHand$/.test(o.name)) manoI = o; });
    const mide = (clip, modo) => { const a = m2.clipAction(clip); a.reset().play(); let mejor = clip.duration * 0.5, val = -Infinity, prev = null; for (let t = 0; t <= clip.duration; t += 0.04) { m2.setTime(t); d2.updateMatrixWorld(true); if (!manoD) break; const y = Math.min(manoD.getWorldPosition(v).y, manoI ? manoI.getWorldPosition(v0).y : Infinity);
        if (modo === "bajo") { if (prev !== null) { const dv = prev - y; if (dv > val) { val = dv; mejor = t; } } prev = y; }   /* (el golpe: cuando la mano baja más deprisa) */ else { manoD.getWorldPosition(v); if (prev) { const s = v.distanceTo(prev); if (s > val) { val = s; mejor = t; } } prev = v.clone(); } } a.stop(); return mejor; };
    _impactosGolem = { golpe: mide(slam, "bajo"), barrido: barr ? mide(barr, "rapido") : 1 }; }
  const hacer = (clip, golpe) => { const ac = G.mix.clipAction(clip); ac.setLoop(THREE.LoopOnce, 1); ac.clampWhenFinished = true; return { accion: ac, dura: clip.duration, golpe }; };
  G.at = { golpe: hacer(slam, _impactosGolem.golpe), barrido: barr ? hacer(barr, _impactosGolem.barrido) : null }; }
function lanzarFuera(G, fuerte, k) { const P = PLATAFORMA7, rx = pos.x - P.x, rz = pos.z - P.z, rl = Math.hypot(rx, rz) || 1, gx = pos.x - G.x, gz = pos.z - G.z, gl = Math.hypot(gx, gz) || 1;
  let nx = rx / rl * 0.6 + gx / gl * 0.4, nz = rz / rl * 0.6 + gz / gl * 0.4; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const v = (fuerte ? 19 : 10) * (k || 1); vel.x = nx * v; vel.z = nz * v; vel.y = Math.max(vel.y, fuerte ? 6 : 4.5); enSuelo = false; }   /* (más fuerte) */   /* (fuerte: fuera de la plataforma) */
function ondaAlGolem() { const G = golemP7; if (!G.g || G.cae || G.caido) return; const dx = G.x - pos.x, dz = G.z - pos.z, d = Math.hypot(dx, dz); if (d > 11) return;
  const f = 13 - d * 0.4; G.vx += dx / (d || 1) * f;   /* (desde el centro hacen falta unas tres ondas para echarlo) */ G.vz += dz / (d || 1) * f; G.golpeT = 1.4; musica.golpe(0.4); }   /* (la onda lo empuja lejos de Blizzard) */
// Los ojos del gólem (los ámbar de su textura): apagados mientras espera; al despertar, se iluminan un poco.
function crearOjos(G) {
  G.uOjos = { value: 0 };
  G.d.traverse(o => { if (!o.isMesh || !o.material.map) return; const m = o.material; m.onBeforeCompile = sh => { sh.uniforms.uOjos = G.uOjos; sh.fragmentShader = "uniform float uOjos;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { float lG = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lG), 0.7 * smoothstep(0.0, 0.12, diffuseColor.b - diffuseColor.r)); }   /* (sin los tonos cian de la textura) */
      { vec4 tO = texture2D(map, vUv); float ojo = smoothstep(0.22, 0.45, tO.r - tO.b) * smoothstep(0.35, 0.6, tO.r);   /* (solo el ámbar de los ojos) */
        diffuseColor.rgb *= 1.0 - ojo * 0.55 * (1.0 - uOjos); totalEmissiveRadiance += vec3(1.0, 0.6, 0.22) * ojo * uOjos * 2.4; }`); }; m.customProgramCacheKey = () => "golemOjos"; m.needsUpdate = true; });
}
function moverOjos(G, luz) { if (G.uOjos) G.uOjos.value = luz * (0.9 + 0.1 * Math.sin(reloj * 5)); }
// La franja entre las dos grietas de las dunas: un gólem a cada lado (se elige ir por la izquierda o por la
// derecha). Si Blizzard pisa la franja, va a por él y lo empuja hacia las grietas; con la onda se le echa a él.
const golemsIsla = []; let avisoIsla = false;
function crearGolemsIsla() {
  const GA = gGolemAnim; if (!GA) return;
  for (const x0 of [-48, 12]) { const d = clonarConEsqueleto(GA.scene); d.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material = o.material.clone(); if (m.color) m.color.multiplyScalar(2.1); m.emissive = new THREE.Color(0x3c3d40); } });   /* (más claros, como el de la plataforma) */
    const t = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3()); d.scale.setScalar(3.4 / t.y); const g = new THREE.Group(); g.add(d); scene.add(g);
    const mix = new THREE.AnimationMixer(d), clip = GA.animations.find(a => /Walk/i.test(a.name)) || GA.animations[0], andar = mix.clipAction(clip); andar.play();
    const y = alturaTerreno(x0, ISLA_Z); g.position.set(x0, y, ISLA_Z); golemsIsla.push({ g, mix, andar, x: x0, z: ISLA_Z, x0, y, vx: 0, vz: 0, vy: 0, golpeT: 0, cae: false, caeT: 0, fin: false }); }
}
function ondaAGolemsIsla() { for (const G of golemsIsla) { if (G.cae || G.fin) continue; const dx = G.x - pos.x, dz = G.z - pos.z, d = Math.hypot(dx, dz); if (d > 14) continue;   /* (desde la orilla, antes de saltar, también lo alcanza) */
  const f = 14.2 - d * 0.45; G.vx += dx / (d || 1) * f; G.vz += dz / (d || 1) * f; G.golpeT = 1.4; musica.golpe(0.4); } }
function moverGolemsIsla(dt) {
  if (!CON_GRIETAS_D) return;   /* (sin las grietas, sin sus gólems) */
  if (!golemsIsla.length) { if (gGolemAnim && !window.BLIZZARD_EDITOR && Math.abs(pos.z - ISLA_Z) < 110) crearGolemsIsla(); return; }
  const zN = GRIETA_D.hasta, zS = GRIETA_D2.desde, enIsla = !rescate && pos.z < zN + 0.3 && pos.z > zS - 0.3;
  for (const G of golemsIsla) {
    if (G.fin) continue;
    if (G.cae) { G.caeT += dt; G.vy -= 9.8 * dt; G.x += G.vx * dt * 0.5; G.z += G.vz * dt * 0.5; G.y += G.vy * dt; G.g.rotation.x += dt * 1.1; G.g.position.set(G.x, G.y, G.z); G.mix.update(dt * 0.3); if (G.caeT > 4) { G.fin = true; G.g.visible = false; } continue; }
    G.golpeT = Math.max(0, G.golpeT - dt);
    const dx = pos.x - G.x, dz = pos.z - G.z, d = Math.hypot(dx, dz), persigue = enIsla && d < 14;
    if (d < 12 && !rescate && !avisoIsla && estado === "juego") { avisoIsla = true; rotular(tactil ? "Un gólem guarda el paso.\nÉchalo a la grieta con la onda: mantén ◇." : "Un gólem guarda el paso.\nÉchalo a la grieta con la onda: mantén E.", 5); }
    const tx = persigue ? pos.x : G.x0, tz = persigue ? pos.z : ISLA_Z, ex = tx - G.x, ez = tz - G.z, el = Math.hypot(ex, ez), v = G.golpeT > 0 ? 0 : persigue ? 1.6 : 1.0;
    if (el > (persigue ? 1.9 : 0.3)) { G.x += ex / el * v * dt; G.z += ez / el * v * dt; }
    G.x += G.vx * dt; G.z += G.vz * dt; const fr = Math.exp(-dt * 1.6); G.vx *= fr; G.vz *= fr;
    if (Math.hypot(G.vx, G.vz) < 0.6) G.z = clamp(G.z, zS + 1.4, zN - 1.4);   /* (andando no se acerca al borde; solo cae si lo echan) */
    if (G.z > zN - 0.2 || G.z < zS + 0.2) { G.cae = true; G.caeT = 0; G.vy = 0; musica.rocas(0.8); rotular("El gólem cae a la grieta.", 3); continue; }
    G.y = lerp(G.y, alturaTerreno(G.x, G.z), 1 - Math.exp(-dt * 8)); G.g.position.set(G.x, G.y, G.z);
    const mira = Math.atan2(persigue ? dx : ex, persigue ? dz : ez); if (persigue || el > 0.3) G.g.rotation.y = lerpAngulo(G.g.rotation.y, mira, 1 - Math.exp(-dt * 4));
    G.andar.timeScale = clamp(v / 1.4 + Math.hypot(G.vx, G.vz) * 0.1, 0.1, 1.2); G.mix.update(dt);
    // el empujón: hacia la grieta más cercana (y lejos de él)
    if (!rescate && d < 2.1 && Math.abs(pos.y - G.y) < 3 && G.golpeT <= 0) { const n = new THREE.Vector3(dx / (d || 1), 0, dz / (d || 1)).multiplyScalar(0.55).add(new THREE.Vector3(0, 0, Math.sign(pos.z - ISLA_Z) || 1)).normalize();
      pos.x = G.x + dx / (d || 1) * 2.15; pos.z = G.z + dz / (d || 1) * 2.15; vel.x = n.x * 9; vel.z = n.z * 9; vel.y = Math.max(vel.y, 4.5); enSuelo = false; G.golpeT = 1.3; musica.rocas(0.5); }
  }
}
// El gólem de la puerta final: quieto ante la sima hasta que llega Blizzard; se le encienden los ojos, va a por él
// y lo empuja. Con la onda se le echa a la sima, y la puerta queda libre.
const golemPuerta = { g: null, fin: false, cae: false };
function ondaAGolemPuerta() { const G = golemPuerta; if (!G.g || G.dormido || G.cae || G.fin) return; const dx = G.x - pos.x, dz = G.z - pos.z, d = Math.hypot(dx, dz); if (d > 12) return;
  const f = 10 - d * 0.4; G.vx += dx / (d || 1) * f; G.vz += dz / (d || 1) * f; G.golpeT = 1.4; musica.golpe(0.4); }   /* (cuesta: de cerca, casi una grieta de un golpe; de lejos, hace falta más de uno) */
// Los gólems de la zona de pozos (los puso el editor como siluetas): quietos hasta que llega Blizzard; entonces van a por él
// y lo empujan. Con la onda se les echa a los pozos. Andando, nunca se meten solos en uno.
/* (los gólems de los pozos y de la arena: declarados arriba, con la zona nueva) */   /* (y uno en la arena tras los acantilados) */
function ondaAGolemsPozos() { for (const G of golemsPozos) { if (!G.g || G.dormido || G.cae || G.fin) continue; const dx = G.x - pos.x, dz = G.z - pos.z, d = Math.hypot(dx, dz); if (d > 12) continue;
  const f = 10 - d * 0.4; G.vx += dx / (d || 1) * f; G.vz += dz / (d || 1) * f; G.golpeT = 1.4; musica.golpe(0.4); } }
// Tras los acantilados: esferas que bajan rodando hacia Blizzard, salientes de la pared que empujan al vacío, esferas que cruzan.
const montes = { listo: false, t: 0, esf: [], sal: [], rod: [], sig: 0, avisos: {} };
function bolaMonte(R) { const g = encajar(gEsfera, 0, 0, 0, 2 * R, 2 * R, 2 * R), d = g.children[0], giro = new THREE.Group(); g.remove(d); d.position.y -= R; giro.add(d); giro.position.y = R; g.add(giro); g.visible = false; return { g, giro, R }; }
function empujarBlizzard(vx, vz, vy) { vel.x = vx; vel.z = vz; vel.y = Math.max(vel.y, vy); enSuelo = false; musica.rocas(0.5); temblorCam = Math.max(temblorCam, 0.3); }
// La sima de la columna que cae (santuario de la revelación): no se cruza de un salto mágico; solo por la columna, cuando cae.
const barreraSima4 = []; let barreraSima4Puesta = false;
function barreraSima4Paso() {
  if (!barreraSima4Puesta) { barreraSima4Puesta = true; if (puzle.col4.t >= 0) return; const z = SIMA4.desde + 0.45, cx = caminoX(z); for (let x = cx - 16; x <= cx + 16; x += 1.1) { const c = { x, z, r: 0.75, techo: 99 }; barreraSima4.push(c); colisiones.push(c); } }
  if (barreraSima4.length && puzle.col4.t >= 1.2) { for (const c of barreraSima4) { const k = colisiones.indexOf(c); if (k >= 0) colisiones.splice(k, 1); } barreraSima4.length = 0; } }
// La cueva de ámbar: cada vez más oscura; las rocas de las paredes se encienden en ámbar y el bastón da luz.
const _grisLluvia = new THREE.Color(0x5f6874), _oscuroCueva = new THREE.Color(0x0b0d12), _horaAzul = new THREE.Color(0x0c1430), oscCueva = () => window.BLIZZARD_EDITOR || !ZONA_NUEVA ? 0 : suave(CUEVA_A.desde - 8, CUEVA_A.desde - 150, pos.z) * (1 - suave(CUEVA_A.fin - 4, VALLE_AZUL.desde - 6, pos.z)), horaAzul = () => window.BLIZZARD_EDITOR || !ZONA_NUEVA ? 0 : suave(CUEVA_A.fin - 4, VALLE_AZUL.desde - 8, pos.z);
const cuevaA = { listo: false, t: 0, tablas: [], rocas: [], ambar: [], luces: [], luzB: null, mat: null };
function crearCuevaA() { cuevaA.listo = true; const E = 20, n0 = scene.children.length, rC = generador(6262);
  const techo = new THREE.Mesh(new THREE.BoxGeometry(70, 4, CUEVA_A.desde - CUEVA_A.fin + 10), new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: 1 })); techo.position.set(0, E + 19, (CUEVA_A.desde + CUEVA_A.fin) / 2 - 2); scene.add(techo);   /* (el techo: no entra la luz) */
  { const fondo = new THREE.Mesh(new THREE.PlaneGeometry(90, CUEVA_A.desde - CUEVA_A.fin + 10), new THREE.MeshBasicMaterial({ color: 0x050608, fog: false })); fondo.rotation.x = -Math.PI / 2; fondo.position.set(0, E - 9, (CUEVA_A.desde + CUEVA_A.fin) / 2 - 2); scene.add(fondo); }   /* (bajo las simas de la cueva, oscuridad) */
  for (let z = CUEVA_A.desde - 1; z > CUEVA_A.fin; z -= 1.6) { const cx = caminoX(z), W = anchoCueva(z), b1 = enZ(z, CUEVA_A.borde1), b2 = enZ(z, CUEVA_A.borde2);
    colisiones.push({ x: cx - (b1 ? 2.6 : W) - 1.2, z, r: 1.3, techo: 99 }, { x: cx + (b2 ? 2.6 : W) + 1.2, z, r: 1.3, techo: 99 }); }
  for (let x = -24; x <= 24; x += 2) if (Math.abs(x) > 4) colisiones.push({ x: caminoX(CUEVA_A.fin) + x, z: CUEVA_A.fin - 1.5, r: 1.3, techo: 99 });
  { const puerta = new THREE.Mesh(new THREE.BoxGeometry(8.6, 11, 2.2), matHexPozo()); puerta.position.set(caminoX(CUEVA_A.fin), E + 5.5, CUEVA_A.fin - 1.2); scene.add(puerta); cuevaA.puerta = puerta; cuevaA.colsP = []; for (let x = -3.5; x <= 3.5; x += 1.4) { const c = { x: caminoX(CUEVA_A.fin) + x, z: CUEVA_A.fin - 1.2, r: 1.1, techo: 99 }; colisiones.push(c); cuevaA.colsP.push(c); } }   /* (la puerta de roca: se abre con la runa) */
  for (let z = CUEVA_A.fin - 2; z > VALLE_AZUL.fin; z -= 1.6) { const W = z > VALLE_AZUL.desde ? 4 : 28; colisiones.push({ x: caminoX(z) - W - 1.2, z, r: 1.3, techo: 99 }, { x: caminoX(z) + W + 1.2, z, r: 1.3, techo: 99 }); }
  for (let x = -30; x <= 30; x += 2) colisiones.push({ x: caminoX(VALLE_AZUL.fin) + x, z: VALLE_AZUL.fin - 1.5, r: 1.3, techo: 99 });
  const matT = matHexPozo();
  for (const [z0, z1] of [CUEVA_A.puente1, CUEVA_A.puente2]) for (let z = z0 + 0.8; z > z1 - 0.8; z -= 1.5) { const cx = caminoX(z), m = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 1.35), matT); m.position.set(cx, E - 0.22, z); m.rotation.y = (Math.random() - 0.5) * 0.08; m.castShadow = m.receiveShadow = true; scene.add(m);   /* (los tablones del puente que cae) */
    const col = { x: cx, z, r: 1.15, techo: E, plataforma: true, fija: true }; colisiones.push(col); cuevaA.tablas.push({ m, col, z, x: cx, t: -1, y0: E - 0.22 }); }
  for (let k = 0, z = CUEVA_A.rocas[0] - 3; z > CUEVA_A.rocas[1] + 2; z -= 4.6, k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 3.2), matT); m.castShadow = m.receiveShadow = true; scene.add(m); const col = { x: 0, z, r: 1.7, techo: E, plataforma: true, fija: true }; colisiones.push(col); cuevaA.rocas.push({ m, col, z, fase: k * 0.55, x: caminoX(z) }); }   /* (rocas que van y vienen sobre la sima) */
  { const tP = new THREE.TextureLoader().load("texturas/piedra.jpg"); tP.wrapS = tP.wrapT = THREE.RepeatWrapping; cuevaA.mat = new THREE.MeshStandardMaterial({ color: 0x8a8378, map: tP, roughness: 0.55, emissive: new THREE.Color(0xff9a3a), emissiveIntensity: 0 });
    /* (cristal de ámbar: cuerpo translúcido facetado, vetas que brillan desde dentro, nieve encima) */
    cuevaA.mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWA; varying vec3 vNA; varying vec3 vLA;")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWA = (modelMatrix * vec4(transformed, 1.0)).xyz; vNA = normalize(mat3(modelMatrix) * objectNormal); vLA = transformed * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vWA; varying vec3 vNA; varying vec3 vLA;
vec3 hA(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }
float vnA(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); float a = mix(mix(hA(i).x, hA(i+vec3(1,0,0)).x, f.x), mix(hA(i+vec3(0,1,0)).x, hA(i+vec3(1,1,0)).x, f.x), f.y), b = mix(mix(hA(i+vec3(0,0,1)).x, hA(i+vec3(1,0,1)).x, f.x), mix(hA(i+vec3(0,1,1)).x, hA(i+vec3(1,1,1)).x, f.x), f.y); return mix(a, b, f.z); }
vec2 vorA(vec3 p){ vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int x=-1;x<=1;x++) for (int y=-1;y<=1;y++) for (int z=-1;z<=1;z++){ vec3 g = vec3(float(x),float(y),float(z)); vec3 r = g + hA(i+g) - f; float d = dot(r,r); if (d < d1){ d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return vec2(sqrt(d1), sqrt(d2)); }`)
      .replace("#include <map_fragment>", `vec3 nA = normalize(vNA);
vec2 v1 = vorA(vLA * 0.55), v2 = vorA(vLA * 1.7 + 3.1);
float mk = vnA(vLA*0.6+7.3); float veta = (1.0 - smoothstep(0.0, 0.09, v1.y - v1.x)) * smoothstep(0.3, 0.45, mk); float veta2 = (1.0 - smoothstep(0.0, 0.06, v2.y - v2.x)) * smoothstep(0.55, 0.7, vnA(vLA*1.1+2.1));
float nieveA = smoothstep(0.55, 0.8, nA.y + (hA(floor(vLA*3.0)).x - 0.5) * 0.25);
vec3 cuerpo = mix(vec3(0.78, 0.6, 0.4), vec3(0.95, 0.82, 0.62), vnA(vLA*0.35+0.5));   /* (ópalo de ámbar: lechoso, claro) */
diffuseColor.rgb = mix(cuerpo, vec3(0.93, 0.96, 1.0), nieveA);
float fres = pow(1.0 - abs(dot(nA, normalize(cameraPosition - vWA))), 2.0);
float brillo = (0.45 + 0.55 * vnA(vLA*0.3+1.7)) * (0.55 + 0.45 * smoothstep(0.05, 0.5, v1.y - v1.x)) * (0.8 + 0.4 * abs(nA.x));`)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= (1.0 - nieveA * 0.92) * (brillo * 1.45 + veta * 0.22 + veta2 * 0.05 + fres * 0.5);   /* (luz suave: más el cuerpo que las grietas) */\n{ float eL = dot(totalEmissiveRadiance, vec3(0.33)); vec3 iri = mix(vec3(1.0, 0.86, 0.7), mix(vec3(1.0, 0.8, 0.86), vec3(0.82, 0.9, 1.0), vnA(vLA * 0.8 + 4.0)), smoothstep(0.1, 0.8, fres)); totalEmissiveRadiance = mix(totalEmissiveRadiance, eL * 1.5 * iri, 0.35 + 0.35 * fres); }   /* (opalino: en los bordes, irisado rosa y azul) */");
    };
  }   /* (piedra que se enciende desde dentro) */
  const rA = generador(3131); for (let z = CUEVA_A.desde - 10; z > CUEVA_A.fin + 4; z -= 9 + rA() * 6) for (const lado of [-1, 1]) { if (rA() < 0.35) continue; const W = enZ(z, CUEVA_A.borde1) && lado > 0 || enZ(z, CUEVA_A.borde2) && lado < 0 ? null : (lado < 0 && enZ(z, CUEVA_A.borde1)) || (lado > 0 && enZ(z, CUEVA_A.borde2)) ? 2.6 : anchoCueva(z); if (W === null) continue;
    const pz = kitRocas[1 + Math.floor(rA() * 3)], m = new THREE.Mesh(pz.geo, cuevaA.mat), s2 = (0.9 + rA() * 1.4) / pz.alto; m.scale.setScalar(s2); m.position.copy(pz.desplaza).multiplyScalar(s2).add(new THREE.Vector3(caminoX(z) + lado * (W + 0.6), E - 0.3, z)); m.rotation.y = rA() * 6; scene.add(m); cuevaA.ambar.push(m); }   /* (rocas de ámbar al pie de las paredes) */
  { const rW = generador(9393), E = 20, cubre = g => g.traverse(o => { if (o.isMesh) { o.material = cuevaA.mat; o.castShadow = o.receiveShadow = true; } });   /* (el valle azul: paredes de acantilado, ruinas y un arco, toda la piedra prendida en ámbar) */
    for (let z = VALLE_AZUL.desde - 6; z > VALLE_AZUL.fin + 4; z -= 10 + rW() * 5) for (const l of [-1, 1]) { cubre(encajar(gAcantilado, caminoX(z) + l * (30 + rW() * 5), E - 4, z, 13 + rW() * 5, 26 + rW() * 24, 8, l * Math.PI / 2 + (rW() - 0.5) * 0.5)); }
    [[VALLE_AZUL.desde - 30, -1, gRuinaAlta, 11, 15, 9], [VALLE_AZUL.desde - 55, 1, gRuinaAntigua, 13, 9, 11], [VALLE_AZUL.desde - 85, -1, gPortalRuina, 12, 12, 4], [VALLE_AZUL.desde - 100, 1, gRuinaPiedra, 11, 10, 10]].forEach(([z, l, G, ax, ay, az]) => cubre(encajar(G, caminoX(z) + l * 19, E - ay * 0.15, z, ax, ay, az, l * Math.PI / 2)));
    { const z = VALLE_AZUL.desde - 16, t = new THREE.Box3().setFromObject(gArcoRuina.scene).getSize(new THREE.Vector3()), g90 = t.z > t.x, W = 9; cubre(encajar(gArcoRuina, caminoX(z), E - 0.5, z, g90 ? 3.5 : 2 * W + 5, 15, g90 ? 2 * W + 5 : 3.5, g90 ? Math.PI / 2 : 0)); for (const l of [-1, 1]) colisiones.push({ x: caminoX(z) + l * (W + 1.6), z, r: 1.6, techo: 99 }); } }
  { const rV = generador(8383); for (let k = 0; k < 34; k++) { const z = VALLE_AZUL.desde - 6 - rV() * (VALLE_AZUL.desde - VALLE_AZUL.fin - 14), lado = rV() < 0.5 ? -1 : 1, x = caminoX(z) + lado * (4 + rV() * 22);   /* (el valle de la hora azul: rocas y pilares de piedra, encendidos) */
      if (rV() < 0.7) { const pz = kitRocas[1 + Math.floor(rV() * 3)], m = new THREE.Mesh(pz.geo, cuevaA.mat), s2 = (1 + rV() * 2.5) / pz.alto; m.scale.setScalar(s2); m.position.copy(pz.desplaza).multiplyScalar(s2).add(new THREE.Vector3(x, E - 0.3, z)); m.rotation.y = rV() * 6; scene.add(m); cuevaA.ambar.push(m); colisiones.push({ x, z, r: 1.2 * s2 * pz.radio / pz.alto * pz.alto * 0.5 + 0.6, techo: E + 2 }); }
      else { const pz = kitPilares[3 + Math.floor(rV() * 3)], h = 5 + rV() * 7, s2 = h / pz.alto, m = new THREE.Mesh(pz.geo, cuevaA.mat); m.scale.setScalar(s2); m.position.copy(pz.desplaza).multiplyScalar(s2).add(new THREE.Vector3(x, E - 0.5, z)); m.rotation.y = rV() * 6; scene.add(m); cuevaA.ambar.push(m); colisiones.push({ x, z, r: pz.ancho * s2 * 0.45, techo: E + h }); } } }
  for (let k = 0; k < 4; k++) { const L = new THREE.PointLight(0xffa850, 0, 22, 1.6); scene.add(L); cuevaA.luces.push(L); }
  cuevaA.luzB = new THREE.PointLight(0xffc070, 0, 13, 2); baston.add(cuevaA.luzB); cuevaA.luzB.position.set(0, 1.6, 0);
  // Paredes de la cueva y del valle: grandes acantilados modelados y pilastras de piedra rectangular, de pared a pared alguna caída por encima.
  const abiertoC = (z, l) => (l > 0 && enZ(z, CUEVA_A.borde1)) || (l < 0 && enZ(z, CUEVA_A.borde2)), anchoC = (z, l) => (l < 0 && enZ(z, CUEVA_A.borde1)) || (l > 0 && enZ(z, CUEVA_A.borde2)) ? 2.6 : z < CUEVA_A.fin ? (z > VALLE_AZUL.desde ? 4 : 28) : anchoCueva(z);
  for (let z = CUEVA_A.desde - 4; z > VALLE_AZUL.fin + 3; z -= 9 + rC() * 4) for (const l of [-1, 1]) { if (abiertoC(z, l)) continue; const g = encajar(gAcantilado, caminoX(z) + l * (anchoC(z, l) + 4 + rC() * 2), E - 8, z, 13 + rC() * 5, 40 + rC() * 25, 9, l * Math.PI / 2 + (rC() - 0.5) * 0.5); g.traverse(q => { if (q.isMesh) q.castShadow = false; }); }
  for (let z = CUEVA_A.desde - 3; z > VALLE_AZUL.fin + 3; z -= 4 + rC() * 2.5) for (const l of [-1, 1]) { if (abiertoC(z, l)) continue; const w = 2 + rC() * 1.6, h = 10 + rC() * (z < CUEVA_A.fin ? 26 : 12), x = caminoX(z) + l * (anchoC(z, l) + 0.8 + w / 2 + rC() * 1.2);
    pilarTallado(kitPilares[3 + Math.floor(rC() * 3)], new THREE.Vector3(x, E - 1, z), new THREE.Vector3(x + (rC() - 0.5) * 0.6, E + h, z + (rC() - 0.5) * 0.6), w, rC() * 6); colisiones.push({ x, z, r: w * 0.55, techo: E + h }); }
  for (let z = CUEVA_A.desde - 20; z > VALLE_AZUL.fin + 10; z -= 30 + rC() * 18) { const W = z < CUEVA_A.fin && z < VALLE_AZUL.desde ? 28 : 9, cx = caminoX(z), y = E + 9 + rC() * 5, dz = (rC() - 0.5) * 6; pilarTallado(kitPilares[3 + Math.floor(rC() * 3)], new THREE.Vector3(cx - W - 6, y, z - dz), new THREE.Vector3(cx + W + 6, y + rC() * 2, z + dz), 2.8 + rC(), rC() * 6); }
  // Toda la piedra de la cueva y del valle (lo que no es nieve): ámbar helado, que con la runa da una luz amarillenta suave.
  for (let i = n0; i < scene.children.length; i++) scene.children[i].traverse(q => { if (!q.isMesh || !q.material || Array.isArray(q.material) || q.material.isMeshBasicMaterial || q.material.transparent || q.material === cuevaA.mat) return; q.material = cuevaA.mat; });
  { const S = PLAT_MONT[2]; if (S.obj) S.obj.traverse(q => { if (q.isMesh) q.material = cuevaA.mat; }); } }   /* (la luz del bastón) */
// Al salir de la cueva profunda, de noche: estrellas y luna.
const nocheV = { listo: false };
function moverNoche() {
  const k = horaAzul(); if (!nocheV.listo) { if (k <= 0) return; nocheV.listo = true;
    const n = 1400, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * Math.PI * 2, v = Math.acos(1 - Math.random() * 0.95); a.set([Math.sin(v) * Math.cos(u) * 420, Math.cos(v) * 420, Math.sin(v) * Math.sin(u) * 420], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); nocheV.est = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 1.6, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false })); nocheV.est.frustumCulled = false; scene.add(nocheV.est);
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,252,240,1)"); gr.addColorStop(0.22, "rgba(250,248,235,1)"); gr.addColorStop(0.3, "rgba(200,215,255,0.35)"); gr.addColorStop(1, "rgba(150,170,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    nocheV.luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, fog: false })); nocheV.luna.scale.set(70, 70, 1); scene.add(nocheV.luna); }
  nocheV.est.material.opacity = 0.9 * k; nocheV.luna.material.opacity = k; nocheV.est.visible = nocheV.luna.visible = k > 0.01;
  nocheV.est.position.copy(camara.position); nocheV.luna.position.set(camara.position.x + 120, camara.position.y + 230, camara.position.z - 330); }
function moverCuevaA(dt) { if (!ZONA_NUEVA) return; moverNoche();
  if (window.BLIZZARD_EDITOR || pos.z > CUEVA_A.desde + 40) { if (cuevaA.luzB) cuevaA.luzB.intensity = 0; return; } if (cuevaA.listo && horaAzul() > 0.5 && !cuevaA.runa) { cuevaA.runa = true; cuevaA.k = 1; } if (!cuevaA.listo) crearCuevaA(); cuevaA.t += dt; const E = 20, o = oscCueva();
  { const S = PLAT_MONT[2]; if (!cuevaA.runa) { if (!rescate && Math.hypot(pos.x - S.x, pos.z - S.z) < 3.5 && pos.y > S.techo - 0.5) { if (!cuevaA.avisoR) { cuevaA.avisoR = true; rotular(tactil ? "La runa de la cueva.\nMantén ◇ sobre ella." : "La runa de la cueva.\nMantén E sobre ella.", 5); } cuevaA.carga = (teclas.has("KeyE") || teclas.has("KeyJ")) ? (cuevaA.carga || 0) + dt : 0; efectoEspiral = Math.max(efectoEspiral, cuevaA.carga * 0.6);
        if (cuevaA.carga > 1.4) { cuevaA.runa = true; cuevaA.k = 0; musica.impulso(); temblorCam = 0.6; rotular("La runa despierta: la piedra se enciende.", 5); } } else cuevaA.carga = 0; } }   /* (resolver la runa de la cueva: todo se enciende y la puerta se abre) */
  if (cuevaA.runa) { cuevaA.k = Math.min(1, cuevaA.k + dt * 0.5); if (cuevaA.colsP.length && cuevaA.k > 0.2) { for (const c of cuevaA.colsP) { const i = colisiones.indexOf(c); if (i >= 0) colisiones.splice(i, 1); } cuevaA.colsP.length = 0; musica.rocas(0.8); } cuevaA.puerta.position.y = E + 5.5 + 12 * suave(0.2, 1, cuevaA.k); }
  const kR = cuevaA.runa ? cuevaA.k : 0; cuevaA.mat.emissiveIntensity = 0.02 + 1.0 * kR;
  if (cuevaA.runa && !cuevaA.halos) { cuevaA.halos = []; const c = document.createElement("canvas"); c.width = c.height = 64; const x2 = c.getContext("2d"), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,150,60,1)"); gr.addColorStop(0.45, "rgba(255,130,50,0.45)"); gr.addColorStop(1, "rgba(255,140,60,0)"); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64); const tx = new THREE.CanvasTexture(c);
    for (const m of cuevaA.ambar) { const g = m.geometry, b = new THREE.Box3(), v = new THREE.Vector3(), pa = g.attributes.position, ix = g.index ? g.index.array : null; if (ix) for (let i = 0; i < ix.length; i += 3) b.expandByPoint(v.fromBufferAttribute(pa, ix[i])); else b.setFromBufferAttribute(pa); m.updateMatrixWorld(true); b.applyMatrix4(m.matrixWorld); const ce = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()), r = Math.min(7, Math.max(t.x, t.z) * 1.4 + 2);
      const h = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); h.rotation.x = -Math.PI / 2; h.position.set(ce.x, Math.max(alturaTerreno(ce.x, ce.z), b.min.y) + 0.08, ce.z); h.renderOrder = 2; scene.add(h); cuevaA.halos.push(h); } }   /* (cada roca de ámbar alumbra el suelo a su alrededor: un resplandor suave) */
  if (cuevaA.halos) for (const h of cuevaA.halos) h.material.opacity = 0.95 * kR; cuevaA.luzB.intensity = 1.8 * kR;   /* (el bastón solo se vuelve de ámbar y da luz cuando se encienden las rocas) */   /* (resuelta la runa, el bastón se queda de ámbar y da luz) */
  if (cuevaA.runa && !cuevaA.bastonAmbar) { cuevaA.bastonAmbar = true; baston.traverse(q => { if (q.isMesh && q.material && q.material.isMeshStandardMaterial) { q.material.color.setHex(0xc98a3c); q.material.emissive = new THREE.Color(0xff9a3a); q.material.roughness = 0.35; cuevaA.matB = cuevaA.matB || []; cuevaA.matB.push(q.material); } }); }
  if (cuevaA.matB) for (const m of cuevaA.matB) m.emissiveIntensity = 0.9 * kR;
  { const cen = m => m.userData.cen || (m.userData.cen = (() => { const g = m.geometry, b = new THREE.Box3(), v = new THREE.Vector3(), pa = g.attributes.position, ix = g.index ? g.index.array : null; if (ix) for (let i = 0; i < ix.length; i += 3) b.expandByPoint(v.fromBufferAttribute(pa, ix[i])); else b.setFromBufferAttribute(pa); m.updateMatrixWorld(true); b.applyMatrix4(m.matrixWorld); const _b = b, c = _b.getCenter(new THREE.Vector3()), t = _b.getSize(new THREE.Vector3()); c.y = _b.min.y + Math.min(t.y * 0.5, 2.5); return c; })());   /* (la luz, dentro de la roca de verdad: con la posición de la pieza quedaba lejos y salían focos en el suelo vacío) */
    const cerca = cuevaA.ambar.map(m => [m, Math.abs(cen(m).z - pos.z) + Math.abs(cen(m).x - pos.x) * 0.5]).sort((a, b) => a[1] - b[1]); cuevaA.luces.forEach((L, i) => { const c = cerca[i]; if (!c) { L.intensity = 0; return; } L.position.copy(cen(c[0])); L.intensity = 2.6 * kR; }); }
  for (const T of cuevaA.tablas) { if (T.t < 0 && !rescate && Math.hypot(pos.x - T.x, pos.z - T.z) < 1.3 && Math.abs(pos.y - E) < 0.4) { T.t = 0; musica.rocas(0.2); }   /* (al pisarlo, cruje y al poco cae) */
    if (T.t >= 0) { T.t += dt; if (T.t > 0.55) { const k = colisiones.indexOf(T.col); if (k >= 0) colisiones.splice(k, 1); T.m.position.y = T.y0 - (T.t - 0.55) ** 2 * 9; T.m.rotation.x += dt * 1.2; } else T.m.position.y = T.y0 - Math.sin(T.t * 60) * 0.03; } }
  if (rescate) for (const T of cuevaA.tablas) if (T.t >= 0) { T.t = -1; T.m.position.y = T.y0; T.m.rotation.x = 0; if (!colisiones.includes(T.col)) colisiones.push(T.col); }   /* (al caer Blizzard, el puente vuelve) */
  {   /* (en los pasos por el borde: piedras que caen del techo; donde golpean, una onda que te echa hacia el vacío) */
    const enB = enZ(pos.z, CUEVA_A.borde1) ? 1 : enZ(pos.z, CUEVA_A.borde2) ? -1 : 0; cuevaA.caen = cuevaA.caen || [];
    if (!cuevaA.caen.length) for (let k = 0; k < 3; k++) { const pz = kitRocas[1 + k], m = new THREE.Mesh(pz.geo, cuevaA.mat); m.scale.setScalar(1.7 / pz.alto); m.visible = false; m.castShadow = true; scene.add(m);
      const sm = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sm.rotation.x = -Math.PI / 2; sm.visible = false; scene.add(sm); cuevaA.caen.push({ m, sm, t: -1, x: 0, z: 0 }); }
    if (enB && !rescate && estado === "juego") { if (!cuevaA.avisoCae) { cuevaA.avisoCae = true; rotular("Caen piedras del techo.\nDonde brilla el suelo, ¡apártate!", 4); }
      if ((cuevaA.sigCae = (cuevaA.sigCae ?? 1) - dt) <= 0) { const C = cuevaA.caen.find(c => c.t < 0); if (C) { cuevaA.sigCae = 1.6 + Math.random() * 1.2; C.t = 0; C.z = pos.z - 2.5 - Math.random() * 4; C.x = pos.x + (Math.random() - 0.5) * 1.6; C.sm.visible = true; C.sm.position.set(C.x, E + 0.03, C.z); C.lado = enB; } } }
    for (const C of cuevaA.caen) { if (C.t < 0) continue; C.t += dt; const T0 = 1.1;
      if (C.t < T0) { C.sm.material.opacity = 0.15 + 0.4 * C.t / T0; C.sm.scale.setScalar(0.6 + 0.4 * C.t / T0); const y = E + 17 - Math.max(0, C.t - T0 + 0.75) ** 2 * 30; C.m.visible = C.t > T0 - 0.75; C.m.position.set(C.x, y, C.z); C.m.rotation.x += dt * 3; }
      else if (!C.golpe) { C.golpe = true; C.m.position.y = E - 0.4; temblorCam = Math.max(temblorCam, 0.55); musica.rocas(0.7); const d = Math.hypot(pos.x - C.x, pos.z - C.z);
        if (!rescate && d < 3.4 && pos.y < E + 1.5) { const f = (3.4 - d) / 3.4; empujarBlizzard(C.lado * (5 + 5 * f) + (pos.x - C.x) * 1.5, (pos.z - C.z) * 2, 5 + 2 * f); } }   /* (la onda del golpe: hacia el vacío) */
      else { C.sm.material.opacity = Math.max(0, C.sm.material.opacity - dt * 0.6); C.m.position.y -= dt * 0.25; if (C.t > T0 + 2) { C.t = -1; C.golpe = false; C.m.visible = C.sm.visible = false; } } } }
  for (const R of cuevaA.rocas) { const xa = R.col.x, x = R.x + Math.sin(cuevaA.t * 0.75 + R.fase) * 2.6;   /* (menos recorrido y más acompasadas: el cruce se puede hacer) */ R.col.x = x; R.m.position.set(x, E - 0.7, R.z); if (!rescate && enSuelo && Math.abs(pos.z - R.z) < 1.7 && Math.abs(pos.x - xa) < 1.8 && Math.abs(pos.y - E) < 0.4) pos.x += x - xa; }   /* (subido a una, te lleva) */
}
// En el cementerio de huesos: gólems hechos bola que cruzan rodando de lado a lado.
const rodCem = { listo: false, t: 0, L: [] };
function moverRodantesCem(dt) {
  if (true || window.BLIZZARD_EDITOR || pos.z > -1790 || pos.z < -2010) return;
  if (!rodCem.listo) { rodCem.listo = true; [[-1872, 0, 14], [-1945, 2.2, 16], [-1995, 4.1, 12]].forEach(([z, fase, amp]) => { const R = 1.15, g = new THREE.Group(), giro = new THREE.Group(), d = encajar(gEsfera, 0, -R, 0, 2 * R, 2 * R, 2 * R, 0); scene.remove(d); giro.add(d);   /* (una bola de piedra agrietada: el gólem encogido, no un gólem entero dando vueltas) */ giro.position.y = R; g.add(giro); scene.add(g);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; const m = o.material = o.material.clone(); m.onBeforeCompile = sh => nieveFinaBase(sh); m.customProgramCacheKey = () => "nevarPieza"; } }); espolvoreoMapa(g); rodCem.L.push({ g, giro, R, z, fase, amp, x: caminoX(z) }); }); }   /* (el gólem, encogido en bola) */
  rodCem.t += dt;
  for (const Q of rodCem.L) { const cx = caminoX(Q.z), xa = Q.x; Q.x = cx + Math.sin(rodCem.t * 0.55 + Q.fase) * Q.amp; const y = alturaTerreno(Q.x, Q.z); Q.g.position.set(Q.x, y, Q.z); Q.giro.rotation.z -= (Q.x - xa) / Q.R;
    if (Math.abs(Q.x - Q.hx0) > 1.2 && Math.abs(Q.z - pos.z) < 35) { Q.hx0 = Q.x; surcoEnNieve(Q.x, Q.z, 0.9, 0.22); } else if (Q.hx0 === undefined) Q.hx0 = Q.x;   /* (un surco cada metro y algo, y solo cerca: en cada fotograma hacía ir lento el cementerio) */   /* (deja su rastro en la nieve) */
    if (!rescate && Math.hypot(pos.x - Q.x, pos.z - Q.z) < Q.R + 0.5 && pos.y < y + 2 * Q.R + 0.3) empujarBlizzard(Math.sign(Q.x - xa || 1) * 12, (pos.z > Q.z ? 1 : -1) * 4, 5); }
}
function moverZonaNueva(dt) {   // las plataformas de la arena: van y vienen, y llevan encima a Blizzard y a los gólems
  if (!ZONA_NUEVA || window.BLIZZARD_EDITOR || !zonaN.mp.length || pos.z > -2620 || pos.z < -2820) return; zonaN.t = (zonaN.t || 0) + dt;
  zonaN.mp.forEach((M, iM) => { const s = 0.5 - 0.5 * Math.cos(zonaN.t * M.vel + M.fase), x = lerp(M.a.x, M.b.x, s), z = lerp(M.a.z, M.b.z, s), dx = x - M.x, dz = z - M.z;
    if (!rescate && enSuelo && Math.abs(pos.y - M.col.techo) < 0.5 && Math.hypot(pos.x - M.x, pos.z - M.z) < M.col.r + 0.2) { pos.x += dx; pos.z += dz; }
    for (const G of golemsPozos) if (G.g && !G.cae && !G.fin && (G.mp === iM || (Math.abs(G.y - M.col.techo) < 0.6 && Math.hypot(G.x - M.x, G.z - M.z) < M.col.r))) { G.x += dx; G.z += dz; G.x0 += dx; G.z0 += dz; }
    M.x = x; M.z = z; M.col.x = x; M.col.z = z; M.m.position.set(x, M.col.techo - 0.7, z); }); }
function moverMontes(dt) {
  if (!ZONA_NUEVA || window.BLIZZARD_EDITOR || pos.z > -2300 || pos.z < -2400) return; const E = 20;
  { const S = PLAT_MONT[0]; if (!planea && Math.hypot(pos.x - S.x, pos.z - S.z) < S.r && pos.y > S.techo - 0.5) { planea = true; musica.impulso(); rotular(tactil ? "Aprendes a planear.\nTras el salto mágico, mantén ◇." : "Aprendes a planear.\nTras el salto mágico, mantén E.", 6); } }   /* (en el santuario de las cumbres se aprende a planear) */
  return;   /* (los peligros de antes —esferas, salientes, rodantes— ya no están: la zona se ha rehecho) */
  if (!montes.listo) { montes.listo = true; for (let k = 0; k < 4; k++) montes.esf.push({ ...bolaMonte(1.3), activa: false });
    for (let z = MONT.borde3[0] - 4; z > MONT.borde3[1] + 3; z -= 6.5) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 3.6), matHexPozo()); m.castShadow = m.receiveShadow = true; scene.add(m); montes.sal.push({ m, z, fase: montes.sal.length * 1.25, ext: 0 }); }
    for (let k = 0; k < 3; k++) { const b = bolaMonte(1.4); b.g.visible = true; montes.rod.push({ ...b, z: MONT.rodantes[0] - 8 - k * 14, fase: k * 2.1, x: 0 }); } }
  montes.t += dt; const avisa = (k, t) => { if (!montes.avisos[k]) { montes.avisos[k] = true; rotular(t, 4); } };
  // esferas que te tiran
  { const [e0, e1] = MONT.esferas; if (pos.z < e0 + 6 && pos.z > e1 - 4 && !rescate) { avisa("esf", "Esferas: apártate o salta."); if ((montes.sig -= dt) <= 0) { const E2 = montes.esf.find(e => !e.activa); if (E2) { montes.sig = 2.4; E2.activa = true; E2.x = caminoX(e1) + (Math.random() - 0.5) * 9; E2.z = e1 - 3; E2.g.visible = true; musica.rocas(0.25); } } }
    for (const S of montes.esf) { if (!S.activa) continue; S.z += 9 * dt; const y = alturaTerreno(S.x, S.z); S.g.position.set(S.x, y, S.z); S.giro.rotation.x += 9 * dt / S.R; if (S.z > e0 + 10) { S.activa = false; S.g.visible = false; continue; }
      if (!rescate && Math.hypot(pos.x - S.x, pos.z - S.z) < S.R + 0.5 && pos.y < y + 2 * S.R + 0.3) empujarBlizzard(Math.sign(pos.x - S.x || 1) * 5, 13, 6); } }
  // salientes que empujan al vacío
  for (const Q of montes.sal) { const cx = caminoX(Q.z), ant = Q.ext; Q.ext = clamp(Math.sin(montes.t * 1.5 + Q.fase) * 1.4 + 0.4, 0, 1); const bx = cx - 1.6 - 1.4 + Q.ext * 2.6; Q.m.position.set(bx, E + 1.6, Q.z);
    if (!rescate && Math.abs(pos.z - Q.z) < 2.2 && pos.x < bx + 1.85 && pos.y < E + 3.4) { pos.x = bx + 1.85; if (Q.ext > ant) empujarBlizzard(11, 0, 3); }
    if (Math.abs(pos.z - Q.z) < 20) avisa("sal", "La pared empuja: pasa cuando se retire."); }
  // esferas que cruzan
  for (const R of montes.rod) { const cx = caminoX(R.z), xa = R.x; R.x = cx + Math.sin(montes.t * 0.9 + R.fase) * 6.5; const y = alturaTerreno(R.x, R.z); R.g.position.set(R.x, y, R.z); R.giro.rotation.z -= (R.x - xa) / R.R;
    if (!rescate && Math.hypot(pos.x - R.x, pos.z - R.z) < R.R + 0.5 && pos.y < y + 2 * R.R + 0.3) empujarBlizzard(Math.sign(R.x - xa || 1) * 12, (pos.z > R.z ? 1 : -1) * 4, 5); }
}
function sueloGolem(x, z, pies) { if (!abismoZN(z)) return alturaTerreno(x, z); let h = alturaTerreno(x, z); for (const c of colisiones) if (c.plataforma && c.techo <= pies + 0.6 && Math.abs(c.x - x) < c.r + 0.2 && Math.abs(c.z - z) < c.r + 0.2 && Math.hypot(c.x - x, c.z - z) < c.r + 0.2) h = Math.max(h, c.techo); return h; }   /* (en el vacío: la isla o la plataforma bajo sus pies) */
function golemChoca(x, z, y) {   // (los gólems no se meten dentro de las piezas: ruinas, rocas, columnas)
  for (const c of colisiones) { if (c.soloSuelo || c.plataforma || c.rampa || !c.r || c.r > 15) continue; if (y !== undefined && c.techo < y + 1.2) continue; if (Math.abs(c.x - x) < c.r + 1.4 && Math.abs(c.z - z) < c.r + 1.4 && Math.hypot(c.x - x, c.z - z) < c.r + 1.3) return true; } return false; }
function moverGolemsPozos(dt) {
  const GA = gGolemGrande || gGolemAnim; if (!GA || window.BLIZZARD_EDITOR || !golemsPozos.length || pos.z > -1600 || (pos.z < -1830 && pos.z > -2640) || pos.z < -2820) return;
  for (const G of golemsPozos) { if (G.fin) continue;
    if (!G.g) { const d = clonarConEsqueleto(GA.scene); d.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material = o.material.clone(); if (m.color) m.color.multiplyScalar(1.75); m.emissive = new THREE.Color(0x2a2b2e);   /* (claros, como los de la plataforma) */ } });
      const t = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3()); d.scale.setScalar(4.6 / t.y); G.g = new THREE.Group(); G.g.add(d); scene.add(G.g); G.d = d;
      G.mix = new THREE.AnimationMixer(d); G.andar = G.mix.clipAction(GA.animations.find(a => /Walk/i.test(a.name)) || GA.animations[0]); const idle = GA.animations.find(a => /Idle/i.test(a.name)); if (idle) { G.quieto = G.mix.clipAction(idle); G.quieto.play(); G.quieto.timeScale = 0; } G.mix.update(0);
      if (G.mp !== undefined) { const M = zonaN.mp[G.mp]; G.x0 = M.x; G.z0 = M.z; } G.x = G.x0; G.z = G.z0; G.y = sueloGolem(G.x, G.z, 40); G.vx = G.vz = 0; G.golpeT = 0; G.empT = 0; G.dormido = true; G.desp = -1; G.g.position.set(G.x, G.y, G.z); G.g.rotation.y = G.ry; crearOjos(G); }
    const dx = pos.x - G.x, dz = pos.z - G.z, d = Math.hypot(dx, dz);
    if (G.cae) { G.caeT += dt; G.vy = (G.vy || 0) + dt * 14; G.y -= G.vy * dt; G.g.rotation.x += dt * 0.8; G.g.position.set(G.x, G.y, G.z); G.mix.update(dt * 0.3); moverOjos(G, Math.max(0, 1 - G.caeT)); if (G.caeT > 3.5) { G.fin = true; G.g.visible = false; } continue; }
    if (G.dormido) { if (G.desp < 0 && !rescate && d < 30) { G.desp = 0; musica.golpe(0.35); }   /* (despiertan en cuanto te ven) */
      if (G.desp >= 0) { G.desp += dt; if (G.desp > 0.9 && !G.ruge) { G.ruge = true; temblorCam = 0.5; musica.rocas(0.6); if (G.quieto) G.quieto.timeScale = 1; if (!avisoPozos) { avisoPozos = true; rotular(G.z < -2600 ? (tactil ? "Gólems en las plataformas.\nÉchalos al vacío con la onda: mantén ◇." : "Gólems en las plataformas.\nÉchalos al vacío con la onda: mantén E.") : tactil ? "Gólems.\nÉchalos a los pozos con la onda: mantén ◇." : "Gólems.\nÉchalos a los pozos con la onda: mantén E.", 6); } }
        if (G.desp > 1.6) { G.dormido = false; if (G.quieto) G.quieto.fadeOut(0.4); G.andar.reset().fadeIn(0.4).play(); } }
      G.mix.update(dt); moverOjos(G, G.desp >= 0 ? suave(0, 0.8, G.desp) : 0); continue; }
    G.golpeT = Math.max(0, G.golpeT - dt);
    if (!G.at && gGolemAnims) prepararAtaques(G);   /* (como el de la plataforma: golpe al suelo y barrido con los codos) */
    if (G.at) { const A = G.atq;
      if (!A) { G.picaCada = (G.picaCada ?? 1.5) - dt; if (G.picaCada <= 0 && !rescate && d < 6 && G.golpeT <= 0) { const tipo = d < 3.6 && G.at.barrido && Math.random() < 0.6 ? "barrido" : "golpe", X = G.at[tipo]; G.atq = { tipo, X, t: 0, hecho: false, ts: tipo === "barrido" ? 1.55 : 1.3 }; G.andar.fadeOut(0.2); X.accion.reset().setEffectiveWeight(1).fadeIn(0.2).play(); X.accion.timeScale = G.atq.ts; } }
      else { A.t += dt * A.ts; if (!A.hecho && A.t >= A.X.golpe) { A.hecho = true; const ok = !rescate && Math.abs(pos.y - G.y) < 3, nx = dx / (d || 1), nz = dz / (d || 1);
          if (A.tipo === "golpe") { temblorCam = 1; musica.golpe(0.9); musica.rocas(0.7); surcoEnNieve(G.x + Math.sin(G.g.rotation.y) * 2, G.z + Math.cos(G.g.rotation.y) * 2, 1.6, 0.4); if (ok && d < 6.5 && enSuelo) empujarBlizzard(nx * (14 - d * 1.4), nz * (14 - d * 1.4), 6); }   /* (golpe al suelo: la onda te echa) */
          else { temblorCam = 0.45; musica.golpe(0.5); if (ok && d < 4.2) empujarBlizzard(nx * 13, nz * 13, 5); } }   /* (el codazo: de lado) */
        if (A.t >= A.X.dura - 0.3) { A.X.accion.fadeOut(0.3); G.andar.reset().fadeIn(0.3).play(); G.atq = null; G.picaCada = 1.6 + Math.random() * 1.2; }
        G.g.rotation.y = lerpAngulo(G.g.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-dt * 3)); G.mix.update(dt); moverOjos(G, 1); continue; } }
    const casa = Math.hypot(G.x - G.x0, G.z - G.z0), cerca = !rescate && d < 16 && Math.hypot(pos.x - G.x0, pos.z - G.z0) < 22, hx = cerca ? dx : G.x0 - G.x, hz = cerca ? dz : G.z0 - G.z, hd = Math.hypot(hx, hz), v = G.golpeT <= 0 && (cerca ? d > 1.9 : casa > 0.6) ? 2.3 : 0;   /* (rápidos; lejos de su sitio, vuelve) */
    if (v && hd > 0.01) { const nx = G.x + hx / hd * v * dt, nz = G.z + hz / hd * v * dt; if (!enPozoHex(nx, nz, -1.4) && !golemChoca(nx, nz, G.y) && !(abismoZN(nz) && sueloGolem(nx, nz, G.y + 1.5) < 10)) { G.x = nx; G.z = nz; }   /* (andando, no se tira solo al vacío) */ }   /* (andando, nunca se mete solo en un pozo) */
    G.x += G.vx * dt; G.z += G.vz * dt; const fr = Math.exp(-dt * 1.6); G.vx *= fr; G.vz *= fr;
    { const ux = G.x - (G.hx ?? G.x0), uz = G.z - (G.hz ?? G.z0), du = Math.hypot(ux, uz); if (du > 0.9) { G.pie = -(G.pie || 1); const px = -uz / du * 0.55 * G.pie, pz = ux / du * 0.55 * G.pie; surcoEnNieve(G.x + px, G.z + pz, 0.55, 0.28); G.hx = G.x; G.hz = G.z; } }   /* (sus pisadas: hunden la nieve acumulada, un pie y otro) */
    if (enPozoHex(G.x, G.z, 0.5) || (abismoZN(G.z) && sueloGolem(G.x, G.z, G.y + 1.5) < 10)) { G.cae = true; G.caeT = 0; G.vy = 0; musica.rocas(0.9); temblorCam = 0.7; continue; }
    G.y = lerp(G.y, sueloGolem(G.x, G.z, G.y + 1.5), 1 - Math.exp(-dt * 8)); G.g.position.set(G.x, G.y, G.z);
    G.g.rotation.y = lerpAngulo(G.g.rotation.y, Math.atan2(hx, hz), 1 - Math.exp(-dt * 4)); G.andar.timeScale = clamp(v / 1.6 + Math.hypot(G.vx, G.vz) * 0.1, 0.15, 1.2); G.mix.update(dt); moverOjos(G, 1);
    G.empT = !rescate && d < 2.4 && Math.abs(pos.y - G.y) < 3 && G.golpeT <= 0 ? G.empT + dt : 0;   /* (antes de empujar, medio segundo) */
    if (G.empT > 0.5) { G.empT = 0; const nx = dx / (d || 1), nz = dz / (d || 1); pos.x = G.x + nx * 2.35; pos.z = G.z + nz * 2.35; vel.x = nx * 11; vel.z = nz * 11; vel.y = Math.max(vel.y, 5); enSuelo = false; G.golpeT = 1.2; musica.rocas(0.5); } }
}
function moverGolemPuerta(dt) {
  const G = golemPuerta, A = ARENA_P, GA = gGolemGrande || gGolemAnim; if (!CON_GOLEM_PUERTA || G.fin || !GA || window.BLIZZARD_EDITOR) return;
  if (!G.g) { if (Math.hypot(pos.x - A.cx, pos.z - A.cz) > 70) return;
    const d = clonarConEsqueleto(GA.scene); d.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material = o.material.clone(); if (m.color) m.color.multiplyScalar(1.95); m.emissive = new THREE.Color(0x3a3b3e); } });
    const t = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3()); d.scale.setScalar(4.6 / t.y); G.g = new THREE.Group(); G.g.add(d); scene.add(G.g); G.d = d;
    G.mix = new THREE.AnimationMixer(d); G.andar = G.mix.clipAction(GA.animations.find(a => /Walk/i.test(a.name)) || GA.animations[0]); const idle = GA.animations.find(a => /Idle/i.test(a.name)); if (idle) { G.quieto = G.mix.clipAction(idle); G.quieto.play(); G.quieto.timeScale = 0; } G.mix.update(0);
    G.x = ARENA_P.cx; G.z = (GRIETA_D.hasta + GRIETA_D2.desde) / 2 - 0.6;   /* (tras el arco, en medio de la franja) */ G.y = alturaTerreno(G.x, G.z); G.vx = G.vz = 0; G.golpeT = 0; G.dormido = true; G.desp = -1; G.g.position.set(G.x, G.y, G.z); G.g.rotation.y = 0; crearOjos(G);
    G.colD = { x: G.x, z: G.z, r: 1.6, techo: G.y + 4.6 }; colisiones.push(G.colD); }
  const dx = pos.x - G.x, dz = pos.z - G.z, d = Math.hypot(dx, dz);
  if (G.cae) { G.caeT += dt; G.y -= dt * (2 + G.caeT * 6); G.g.rotation.x += dt * 0.8; G.g.position.set(G.x, G.y, G.z); G.mix.update(dt * 0.3); moverOjos(G, Math.max(0, 1 - G.caeT)); if (G.caeT > 3.5) { G.fin = true; G.g.visible = false; } return; }
  if (G.dormido) { if (G.desp < 0 && !rescate && (d < 9 || pos.z < GRIETA_D.desde)) { G.desp = 0; musica.golpe(0.35); }
    if (G.desp >= 0) { G.desp += dt; if (G.desp > 0.9 && !G.ruge) { G.ruge = true; temblorCam = 0.6; musica.rocas(0.7); if (G.quieto) G.quieto.timeScale = 1; rotular(tactil ? "Un gólem guarda la puerta.\nÉchalo a una grieta con la onda: mantén ◇." : "Un gólem guarda la puerta.\nÉchalo a una grieta con la onda: mantén E.", 6); }
      if (G.desp > 1.6) { G.dormido = false; const i = colisiones.indexOf(G.colD); if (i >= 0) colisiones.splice(i, 1); if (G.quieto) G.quieto.fadeOut(0.4); G.andar.reset().fadeIn(0.4).play(); } }
    G.mix.update(dt); moverOjos(G, G.desp >= 0 ? suave(0, 0.8, G.desp) : 0); return; }
  G.golpeT = Math.max(0, G.golpeT - dt);
  const dentro = !rescate && pos.z < GRIETA_D.desde + 6 && pos.z > GRIETA_D2.hasta - 2, v = dentro && G.golpeT <= 0 && d > 1.9 ? 1.05 : 0;
  if (v) { const nx = G.x + dx / d * v * dt, nz = G.z + dz / d * v * dt; G.x = nx; if (nz < GRIETA_D.hasta - 1.2 && nz > GRIETA_D2.desde + 1.2) G.z = nz; }   /* (andando, no se mete él solo en las grietas) */
  G.x += G.vx * dt; G.z += G.vz * dt; const fr = Math.exp(-dt * 1.6); G.vx *= fr; G.vz *= fr;
  if (G.x < GRIETA_D.x0 + 3 || G.x > GRIETA_D.x1 - 3) { G.x = clamp(G.x, GRIETA_D.x0 + 3, GRIETA_D.x1 - 3); G.vx *= 0.3; }   /* (los muros de los lados lo retienen) */
  if (enGrietaPuerta(G.x, G.z, 0.6)) { G.cae = true; G.caeT = 0; musica.rocas(0.9); temblorCam = 0.8; rotular("El gólem cae a la grieta. La puerta queda libre.", 4); return; }
  G.y = lerp(G.y, alturaTerreno(G.x, G.z), 1 - Math.exp(-dt * 8)); G.g.position.set(G.x, G.y, G.z);
  G.g.rotation.y = lerpAngulo(G.g.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-dt * 4)); G.andar.timeScale = clamp(v / 1.4 + Math.hypot(G.vx, G.vz) * 0.1, 0.15, 1.2); G.mix.update(dt); moverOjos(G, 1);
  G.empT = !rescate && d < 2.4 && Math.abs(pos.y - G.y) < 3 && G.golpeT <= 0 ? (G.empT || 0) + dt : 0;   /* (antes de empujar, medio segundo: da tiempo a soltar la onda) */
  if (G.empT > 0.5) { G.empT = 0; const nx = dx / (d || 1), nz = dz / (d || 1); pos.x = G.x + nx * 2.35; pos.z = G.z + nz * 2.35; vel.x = nx * 11; vel.z = nz * 11; vel.y = Math.max(vel.y, 5); enSuelo = false; G.golpeT = 1.2; musica.rocas(0.5); }   /* (el empujón: lejos de él) */
}
function moverGolemP7(dt) {
  const G = golemP7, P = PLATAFORMA7, GA = gGolemGrande || gGolemAnim; if (G.anillo) moverAnilloGolem(dt); if (G.caido || !GA || !P.rejilla || giraAspas) { if (G.g && G.caido) { G.g.visible = false; } return; }
  const enPlat = Math.hypot(pos.x - P.x, pos.z - P.z) < P.r * 0.95 && pos.y > (P.techo ?? 0) - 1.5;
  if (!G.g) { if (Math.hypot(pos.x - P.x, pos.z - P.z) > 80) return;   /* (quieto en la plataforma, como una estatua, hasta que Blizzard se acerca) */
    const d = clonarConEsqueleto(GA.scene); d.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material = o.material.clone(); if (m.color) m.color.multiplyScalar(1.95); m.emissive = new THREE.Color(0x3a3b3e); } }); const t = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3()); d.scale.setScalar(4.6 / t.y);   /* (el gólem grande, más claro) */
    G.g = new THREE.Group(); G.cuerpo = new THREE.Group(); G.cuerpo.add(d); G.g.add(G.cuerpo); scene.add(G.g); G.mix = new THREE.AnimationMixer(d); const clip = GA.animations.find(a => /Walk/i.test(a.name)) || GA.animations[0]; G.andar = G.mix.clipAction(clip); G.andar.play(); G.picaCada = 1.6; G.d = d; prepararAtaques(G);
    let ex = 0, ez = 1, dm = Infinity; for (const b of bloquesPaso) { const q = b.position; if (q.z < P.z) continue; const dd = Math.hypot(q.x - P.x, q.z - P.z); if (dd < dm) { dm = dd; ex = (q.x - P.x) / dd; ez = (q.z - P.z) / dd; } }
    G.bordeR = [];   /* (el borde real del suelo en cada dirección: el anillo que no puede cruzar salvo por la entrada) */
    for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); let r = P.r * 0.3, hueco = 0; for (let q = P.r * 0.3; q < P.r * 1.1; q += 0.25) { const h = alturaPlatDe(P, P.x + c * q, P.z + sn * q); if (Math.abs(h - P.techo) < 1.0) { r = q; hueco = 0; } else if ((hueco += 0.25) > 1.6) break; } G.bordeR.push(r); }   /* (las grietas pequeñas del suelo no cuentan como borde) */
    { const binDe = (x, z) => ((Math.round(Math.atan2(z - P.z, x - P.x) / (Math.PI * 2) * 72) % 72) + 72) % 72, pil = G.bordeR.map((_, k) => { const a = k / 72 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); for (let q = P.r * 0.6; q < P.r * 1.08; q += 0.3) if (alturaPlatDe(P, P.x + c * q, P.z + sn * q) > P.techo + 1.0) return true; return false; });   /* (dónde hay pilastras junto al borde: en el suelo del modelo y en sus choques) */
      for (const c of colisiones) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (c.r < 2 && c.techo > P.techo + 1 && d > P.r * 0.5 && d < P.r * 1.15) pil[binDe(c.x, c.z)] = true; }
      G.pilastra = pil.map((_, k) => pil[(k + 71) % 72] || pil[k] || pil[(k + 1) % 72]);   /* (con el ancho del gólem: un sector a cada lado) */
      { const mB = P.muesca && P.muesca.length ? ((Math.round((90 - P.muesca.reduce((a, b) => a + b, 0) / P.muesca.length) / 5) % 72) + 72) % 72 : null; G.abierto = G.bordeR.map(() => false);   /* (todo el lado del triángulo, de pilastra a pilastra: hasta un grupo de pilastras de verdad, de 15° o más) */
        if (mB !== null) for (const sg of [1, -1]) for (let k = 0; k < 36; k++) { const b = (mB + sg * k + 72) % 72; if (pil[b] && pil[(b + sg + 72) % 72] && pil[(b + 2 * sg + 72) % 72]) break; G.abierto[b] = true; } } }
    G.entX = ex; G.entZ = ez; G.x = P.x; G.z = P.z;   /* (en el centro del círculo) */ G.y = P.techo; G.vx = G.vz = G.vy = 0; G.g.position.set(G.x, G.y, G.z); G.g.rotation.y = Math.atan2(ex, ez);   /* (mira hacia la entrada, a la espera) */
    G.dormido = true; G.desp = -1; crearOjos(G); const idle = GA.animations.find(a => /Idle/i.test(a.name)); if (idle) { G.quieto = G.mix.clipAction(idle); G.quieto.play(); G.quieto.timeScale = 0; } G.andar.stop(); G.mix.update(0);
    G.colD = { x: G.x, z: G.z, r: 1.6, techo: P.techo + 4.6 }; colisiones.push(G.colD); }
  if (G.dormido) {   /* (al acercarse Blizzard, se le encienden los ojos y se pone en marcha) */
    G.g.visible = true; G.g.position.set(G.x, G.y, G.z);
    if (G.desp < 0 && enPlat && onda && !rescate && Math.hypot(pos.x - G.x, pos.z - G.z) < 9) { G.desp = 0; musica.golpe(0.35); }
    if (G.desp >= 0) { G.desp += dt; if (G.desp > 0.9 && !G.ruge) { G.ruge = true; temblorCam = 0.6; musica.rocas(0.7); if (G.quieto) G.quieto.timeScale = 1; }
      if (G.desp > 1.6) { G.dormido = false; const i = colisiones.indexOf(G.colD); if (i >= 0) colisiones.splice(i, 1); if (G.quieto) G.quieto.fadeOut(0.4); G.andar.reset().fadeIn(0.4).play(); } }
    G.mix.update(dt); moverOjos(G, G.desp >= 0 ? suave(0, 0.8, G.desp) : 0); if (G.dormido) return; }
  moverOjos(G, G.cae ? Math.max(0, 1 - G.caeT) : 1);
  if (!G.avisado && estado === "juego") { G.avisado = true; rotular(tactil ? "Un gólem guarda la plataforma.\nEmpújalo con la onda (mantén ◇) al vacío, por la muesca del suelo." : "Un gólem guarda la plataforma.\nEmpújalo con la onda (mantén E) al vacío, por la muesca del suelo.", 7); }
  G.g.visible = true; G.golpeT = Math.max(0, G.golpeT - dt);
  if (G.cae) { G.caeT += dt; G.vy -= 9.8 * dt; G.x += G.vx * dt; G.z += G.vz * dt; G.y += G.vy * dt; G.g.rotation.x += dt * 1.2; G.g.position.set(G.x, G.y, G.z); G.mix.update(dt * 0.3); if (G.caeT > 4) { G.caido = true; G.g.visible = false; } return; }
  // anda hacia Blizzard (si está en la plataforma), sin salirse solo del borde
  // el golpe al suelo: se alza, echa el cuerpo atrás y descarga; tiembla la pantalla y sale una onda que empuja
  if (!G.at && G.ataques && gGolemAnims) prepararAtaques(G);
  if (G.at) { const A = G.atq; if (!A) { G.picaCada -= dt; if (G.picaCada <= 0 && Math.hypot(pos.x - G.x, pos.z - G.z) < 10 && G.golpeT <= 0) { const cerca = Math.hypot(pos.x - G.x, pos.z - G.z) < 5.5, tipo = cerca && G.at.barrido && (G.ultimo !== "barrido" || Math.random() < 0.65) ? "barrido" : "golpe";   /* (sobre todo con los codos) */ G.ultimo = tipo; const X = G.at[tipo];
        G.atq = { tipo, X, t: 0, hecho: false, ts: tipo === "barrido" ? 1.55 : 1.3 }; G.andar.fadeOut(0.2); X.accion.reset().setEffectiveWeight(1).fadeIn(0.2).play(); X.accion.timeScale = G.atq.ts; } }   /* (más rápido) */
      else { A.t += dt * (A.ts || 1); if (!A.hecho && A.t >= A.X.golpe) { A.hecho = true;
          if (A.tipo === "golpe") { temblorCam = 1; musica.golpe(0.9); musica.rocas(0.7); anilloGolem(G.x, G.y, G.z); }   /* (golpe al suelo: tiembla y sale la onda) */
          else { temblorCam = 0.45; musica.golpe(0.5); const dx = pos.x - G.x, dz = pos.z - G.z, d = Math.hypot(dx, dz); if (!rescate && d < 5.8 && Math.abs(pos.y - G.y) < 3) lanzarFuera(G, true, 1.2); } }   /* (el barrido de codos te echa directamente) */   /* (el barrido: te lanza de lado) */
        if (A.t >= A.X.dura - 0.3) { A.X.accion.fadeOut(0.3); G.andar.reset().fadeIn(0.3).play(); G.atq = null; G.picaCada = 1.1 + Math.random() * 0.9; } } }
  else if (G.pica < 0) { G.picaCada -= dt; if (G.picaCada <= 0 && Math.hypot(pos.x - G.x, pos.z - G.z) < 10 && G.golpeT <= 0) G.pica = 0; }
  if (!G.at && G.pica >= 0) { G.pica += dt; const t = G.pica, sube = t < 0.7 ? suave(0, 0.7, t) : 1 - suave(0.7, 0.82, t);
    G.cuerpo.position.y = 0.7 * sube; G.cuerpo.rotation.x = t < 0.7 ? -0.35 * suave(0, 0.7, t) : lerp(-0.35, 0.3, suave(0.7, 0.82, t)) * (1 - suave(1.0, 1.4, t));
    if (t >= 0.82 && !G.golpeado) { G.golpeado = true; temblorCam = 1; musica.golpe(0.9); musica.rocas(0.7); anilloGolem(G.x, G.y, G.z); }
    if (t > 1.4) { G.pica = -1; G.golpeado = false; G.picaCada = 2.2 + Math.random() * 1.6; G.cuerpo.position.y = 0; G.cuerpo.rotation.x = 0; } }
  const dx = pos.x - G.x, dz = pos.z - G.z, d = Math.hypot(dx, dz), sigue = enPlat && !rescate && G.golpeT <= 0 && G.pica < 0 && !G.atq && d > 1.8, v = sigue ? 1.4 : 0;
  if (sigue) { const nx = G.x + dx / d * v * dt, nz = G.z + dz / d * v * dt; if (Math.hypot(nx - P.x, nz - P.z) < P.r * 0.85) { G.x = nx; G.z = nz; } }
  G.x += G.vx * dt; G.z += G.vz * dt; const fr = Math.exp(-dt * 1.6); G.vx *= fr; G.vz *= fr;
  { let nx = 0, nz = 0; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); if (alturaPlatDe(P, G.x + c * 1.25, G.z + s * 1.25) > P.techo + 2.5) { nx += c; nz += s; } }   /* (contra los pilares, se aparta y resbala por su lado: no se mete dentro) */
    const l = Math.hypot(nx, nz); if (l > 0) { nx /= l; nz /= l; G.x -= nx * Math.min(0.25, 6 * dt); G.z -= nz * Math.min(0.25, 6 * dt); const dv = G.vx * nx + G.vz * nz; if (dv > 0) { G.vx -= dv * nx * 1.2; G.vz -= dv * nz * 1.2; } } }
  const rG = Math.hypot(G.x - P.x, G.z - P.z), binG = ((Math.round(Math.atan2(G.z - P.z, G.x - P.x) / (Math.PI * 2) * 72) % 72) + 72) % 72, bordeG = G.bordeR ? G.bordeR[binG] : P.r * 0.95, porEntrada = rG > 0.01 && (G.abierto ? G.abierto[binG] : ((G.x - P.x) * G.entX + (G.z - P.z) * G.entZ) / rG > Math.cos(0.8));   /* (por toda la franja sin pilastras en pie) */
  if (!porEntrada && rG > bordeG - 1.5) { const nx = (G.x - P.x) / rG, nz = (G.z - P.z) / rG, dv = G.vx * nx + G.vz * nz, lim = Math.max(1, bordeG - 1.5); G.x = P.x + nx * lim; G.z = P.z + nz * lim; if (dv > 0) { G.vx -= dv * nx * 1.3; G.vz -= dv * nz * 1.3; } }   /* (por los demás lados, las columnas y el reborde lo frenan: solo cae por donde se llega) */
  else if (porEntrada && rG > bordeG - 1.6) { vueltaPlat = 0; vueltaPlatA0 = Math.atan2(camara.position.x - P.x, camara.position.z - P.z); G.cae = true; G.caeT = 0; G.vy = 0; musica.rocas(0.8); rotular("El gólem cae al vacío.", 4); return; }
  G.y = lerp(G.y, alturaPlatDe(P, G.x, G.z) > -1e3 ? Math.min(P.techo + 0.3, alturaPlatDe(P, G.x, G.z)) : P.techo, 1 - Math.exp(-dt * 8));
  const mira = Math.atan2(sigue || d < 6 || G.atq ? dx : G.vx, sigue || d < 6 || G.atq ? dz : G.vz); G.g.rotation.y = lerpAngulo(G.g.rotation.y, mira, 1 - Math.exp(-dt * 4)); G.g.position.set(G.x, G.y, G.z);
  G.andar.timeScale = clamp(v / 1.5 + Math.hypot(G.vx, G.vz) * 0.1, 0.15, 1.2); if (G.atq) G.andar.timeScale = 1; G.mix.update(dt);
  // el empujón: hacia fuera, lejos del gólem
  if (!rescate && d < 2.2 && Math.abs(pos.y - G.y) < 3) { const nx = dx / (d || 1), nz = dz / (d || 1); pos.x = G.x + nx * 2.25; pos.z = G.z + nz * 2.25; if (G.golpeT <= 0) { vel.x = nx * 9; vel.z = nz * 9; vel.y = Math.max(vel.y, 4); enSuelo = false; G.golpeT = 1.1; musica.rocas(0.5); } }
}
// Un puente grande de piedra, nevado, de A a B (alturas incluidas): se camina por su tablero.
// Choques que siguen la forma de una pieza grande: una rejilla de columnas donde su malla se alza sobre el suelo
// (un solo círculo la tapaba entera, también sus pasos).
function colisionesDeMalla(g, paso) {
  g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), ray = new THREE.Raycaster(), o = new THREE.Vector3(), abajo = new THREE.Vector3(0, -1, 0), mallas = []; g.traverse(m => { if (m.isMesh) mallas.push(m); });
  for (let x = b.min.x + paso / 2; x < b.max.x; x += paso) for (let z = b.min.z + paso / 2; z < b.max.z; z += paso) {
    ray.set(o.set(x, b.max.y + 1, z), abajo); ray.far = b.max.y - b.min.y + 2; const h = ray.intersectObjects(mallas, false)[0]; if (!h) continue;
    const suelo = alturaTerreno(x, z); if (h.point.y > suelo + 1.2) colisiones.push({ x, z, r: paso * 0.72, techo: h.point.y }); }
}
function puenteNevado(A, B) {
          const dh = new THREE.Vector3(B.x - A.x, 0, B.z - A.z), Lh = dh.length(), L = Lh + 3.4, inc = Math.atan2(B.y - A.y, Lh), giro = Math.atan2(-dh.z, dh.x), mid = A.clone().add(B).multiplyScalar(0.5);
          const pu = encajar(gPuente, mid.x, mid.y - 2.8, mid.z, L, 3.1, 5.2, giro); pu.rotateZ(inc);
          pu.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material.clone(); if (m.color) m.color.multiplyScalar(1.6);   /* (más clara: como las columnas) */ m.onBeforeCompile = sh => { nieveFinaBase(sh); sh.uniforms.tonoNieve = { value: new THREE.Color(0xf2f5fa) }; sh.fragmentShader = sh.fragmentShader.replace("float cubre = smoothstep(0.5, 0.78,", "float cubre = smoothstep(0.3, 0.62,").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += tonoNieve * cubre * 0.28;"); }; espolvorear(m, 0.5, "puenteNevado", true);   /* (la nieve, como la de los puentes nuevos: no tan blanca) */ o.material = m; });   /* (nevado por arriba) */
          const V = t => A.clone().lerp(B, t).add(new THREE.Vector3(0, 0.05, 0)); colisiones.push({ x: mid.x, z: mid.z, r: L / 2 + 1, techo: Math.max(A.y, B.y) + 0.1, rampa: { a: V(-0.08), b: V(1.06), ancho: 2.1 } }); }
function clonarConEsqueleto(src) {
  const c = src.clone(), deS = new Map(), deC = new Map(); const par = (a, b) => { deS.set(b, a); deC.set(a, b); for (let i = 0; i < a.children.length; i++) par(a.children[i], b.children[i]); }; par(src, c);
  c.traverse(n => { if (!n.isSkinnedMesh) return; const o = deS.get(n); n.skeleton = o.skeleton.clone(); n.bindMatrix.copy(o.bindMatrix); n.skeleton.bones = o.skeleton.bones.map(b => deC.get(b)); n.bind(n.skeleton, n.bindMatrix); });
  return c;
}
const texNieblaEd = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
// Material retocado en el editor (color, brillo, metal, luz propia, transparencia), sobre una copia del original.
function aplicarMatEd(g, it) {
  const M = it.mat, T = it.tinte;
  g.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; if (!(o.userData.matOrig && o.userData.matOrig.isMaterial)) o.userData.matOrig = o.material;   /* (al clonar una pieza, three pasa userData por JSON: el material guardado llegaba como texto, roto) */ const base = o.userData.matOrig;
    if ((!M && !T) || Array.isArray(base)) { o.material = base; return; }
    const m = base.clone(); m.onBeforeCompile = base.onBeforeCompile; if (base.customProgramCacheKey) m.customProgramCacheKey = base.customProgramCacheKey;
    if (T && m.color) m.color = new THREE.Color(T);
    if (M) { if (M.brillo != null && m.roughness !== undefined) m.roughness = 1 - M.brillo; if (M.metal != null && m.metalness !== undefined) m.metalness = M.metal;
      if (M.luzI && m.emissive) { m.emissive = new THREE.Color(M.luz || "#ffffff"); m.emissiveIntensity = M.luzI; }
      if (M.opac != null && M.opac < 1) { m.transparent = true; m.opacity = M.opac; m.depthWrite = M.opac > 0.6; } }
    o.material = m; });
}
// Trazos pintados con el pincel del editor: nieve, nieve acumulada (montones que guardan las huellas),
// nieve espolvoreada y niebla (con su movimiento). Cada trazo, una lista de puntos sobre el terreno.
const texPolvoEd = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); for (let i = 0; i < 3800; i++) { const r = Math.random() < 0.85 ? 0.6 + Math.random() * 1.3 : 1.8 + Math.random() * 3; x.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.6})`; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, r, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const texNieveEd = (() => { const t = new THREE.TextureLoader().load("texturas/nieve.jpg"); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const nieblasMovEd = [];
function rehacerMapaNiebla() {   // el mapa de la niebla: el lago helado y lo pintado con el editor
  mapaNieblaSucio = false; const M = NIEBLA_MAPA, D = M.datos; D.fill(0);
  const techoB = y => Math.max(0, Math.min(255, Math.round((y + 60) * 2)));
  const sello = (x, z, r, dens, techo, mov, canal) => { const R = r + 4, i0 = Math.max(0, Math.floor((x - R - M.x0) / M.paso)), i1 = Math.min(M.nx - 1, Math.ceil((x + R - M.x0) / M.paso)), k0 = Math.max(0, Math.floor((z - R - M.z0) / M.paso)), k1 = Math.min(M.nz - 1, Math.ceil((z + R - M.z0) / M.paso));
    for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(M.x0 + i * M.paso - x, M.z0 + k * M.paso - z); if (d > R) continue; const c = (k * M.nx + i) * 4;
      D[c + 1] = Math.max(D[c + 1], techoB(techo)); const a = Math.round(255 * dens * suave(r + M.paso, r * 0.4, d)); if (a > D[c + canal]) D[c + canal] = a; if (a > 0) D[c + 2] = Math.max(D[c + 2], Math.round(255 * clamp(mov, 0, 1))); } };
  // El lago helado: niebla baja muy densa, de rodillas a cintura, en todo su ancho.
  if (false) { const y0 = nieblaLago.u.base.value, za = HIELO.desde + 18, zb = HIELO.hasta - 30;
    for (let k = 0; k < M.nz; k++) { const z = M.z0 + k * M.paso; if (z > za || z < zb) continue; const dens = 0.94 * suave(za, HIELO.desde + 6, z) * suave(zb, HIELO.hasta - 10, z);
      for (let i = 0; i < M.nx; i++) { const c = (k * M.nx + i) * 4; D[c + 3] = Math.round(255 * dens); D[c + 1] = Math.max(D[c + 1], techoB(y0 + 1.5)); D[c + 2] = Math.max(D[c + 2], 60); } } }
  for (const { it } of escenaEd.values()) {
    if (!it || it.oculto) continue; const P = it.p || [0, 0, 0];
    if (it.tipo === "trazo" && it.clase === "niebla") { const I = it.i ?? 0.6; for (const [x0, y, z0] of it.puntos || []) { const x = x0 + P[0], z = z0 + P[2], y0 = sobrePieza(x0, y, z0) ? y + P[1] : alturaSuelo(x, z); sello(x, z, it.r || 2, 0.35 + 0.6 * I, y0 + 0.6 + 2 * I, it.mov || 0, 0); } }
    else if (it.tipo === "niebla") sello(P[0], P[2], it.radio || 8, Math.min(0.95, 0.3 + 0.7 * (it.densidad ?? 0.5)), P[1] + (it.alto || 1.5), 0.3, 0);
  }
  M.tex.needsUpdate = true;
}
function puntosTrazo(it) { const P = it.puntos || [], r = it.r || 3, paso = Math.max(0.4, r * 0.7), out = []; if (!P.length) return out; out.push(P[0]);
  for (let k = 1; k < P.length; k++) { const a = out[out.length - 1], b = P[k], d = Math.hypot(b[0] - a[0], b[2] - a[2]); if (d >= paso) { const n = Math.floor(d / paso); for (let j = 1; j <= n; j++) { const t = j * paso / d; out.push([a[0] + (b[0] - a[0]) * t, (a[1] ?? 0) + ((b[1] ?? 0) - (a[1] ?? 0)) * t, a[2] + (b[2] - a[2]) * t]); } } }
  return out; }
const sobrePieza = (x, y, z) => y != null && y > alturaSuelo(x, z) + 0.4;   // (pintado encima de una roca o pieza: plano a esa altura)
// En la zona de hielo y la cueva, la nieve pintada que quedó en el aire (pintada sobre algo que ya no está) se quita.
function quitarNieveFlotante() {
  const ray = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), objs = [], b = new THREE.Box3(), c = new THREE.Vector3(); let n = 0;
  escenaEd.forEach(e => { if (e.g && e.it && e.it.tipo === "objeto") objs.push(e.g); });
  if (PLATAFORMA7.obj) objs.push(PLATAFORMA7.obj);
  escenaEd.forEach(e => { const it = e.it; if (!e.g || !it || it.tipo !== "trazo" || !/nieve|espolvoreada|acumulada/.test(it.clase || "")) return;
    for (const m of [...e.g.children]) { b.setFromObject(m); if (b.isEmpty()) continue; b.getCenter(c); if (c.z > HIELO.desde + 5) continue; if (c.z < HIELO.hasta + 4 && c.z > -1700) { e.g.remove(m); n++; continue; }   /* (en la cueva de la plataforma, sin nieve pintada) */
      let suelo = alturaTerreno(c.x, c.z); if (losasHielo.y0 !== undefined && c.z < HIELO.desde + 1 && c.z > HIELO.hasta - 1) suelo = Math.max(suelo, losasHielo.y0);
      ray.set(o.set(c.x, b.min.y + 0.3, c.z), abajo); const hit = ray.intersectObjects(objs, true)[0]; if (hit) suelo = Math.max(suelo, hit.point.y);
      if (b.min.y - suelo > 0.6) { e.g.remove(m); n++; } } });
  if (n) console.log("nieve pintada flotante quitada:", n);
}
function mantoPintado(x, z, r, mat, alto, yFijo = null) {   // un disco que se pega al terreno, de borde difuminado
  const N = 18, g = new THREE.PlaneGeometry(2 * r, 2 * r, N, N); g.rotateX(-Math.PI / 2); const P = g.attributes.position, c = new Float32Array(P.count * 4), uv = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const px = x + P.getX(i), pz = z + P.getZ(i), d = Math.hypot(P.getX(i), P.getZ(i)) / r; P.setXYZ(i, px, (yFijo ?? alturaSuelo(px, pz)) + alto, pz); uv.setXY(i, px / 6, pz / 6);
    const a = Math.pow(clamp(1 - d, 0, 1), 0.8) * (0.85 + 0.15 * Math.sin(px * 1.7 + pz * 2.3)); c.set([1, 1, 1, a], i * 4); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 4)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.renderOrder = 2; m.receiveShadow = true; return m; }
function crearTrazoEd(it, g) {
  const r = it.r || 3, I = it.i ?? 0.6, pts = puntosTrazo(it), clase = it.clase;
  if (window.BLIZZARD_EDITOR && pts.length) {   // (en el editor, el trazo se marca con una línea de color y su anchura, para verlo desde arriba)
    const col = { nieve: 0x5aa0ff, acumulada: 0x2f6bd8, espolvoreada: 0x8fd0ff, niebla: 0xff7ac8 }[clase] || 0xffffff, alto = (x, z, y) => (sobrePieza(x, y, z) ? y : alturaSuelo(x, z)) + 0.4;
    const linea = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(([x, y, z]) => new THREE.Vector3(x, alto(x, z, y), z))), new THREE.LineBasicMaterial({ color: col, depthTest: false, transparent: true }));
    linea.renderOrder = 998; g.add(linea);
    const anillo = new THREE.RingGeometry(r * 0.94, r, 40); anillo.rotateX(-Math.PI / 2); const ma = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthTest: false, side: THREE.DoubleSide });
    pts.forEach(([x, y, z], k) => { if (k % 2 && k !== pts.length - 1) return; const m = new THREE.Mesh(anillo, ma); m.position.set(x, alto(x, z, y), z); m.renderOrder = 998; g.add(m); });
  }
  if (clase === "acumulada") { g.userData.ventis = [];
    const uniforme = pts.length && pts.reduce((s, q) => s + q[2], 0) / pts.length < HIELO.desde + 5;   /* (en la zona de hielo, la cueva y su paso: un manto continuo y uniforme, sin montoncitos) */
    if (uniforme) {   /* (una sola malla por trazo: grosor igual a lo largo, bordes suaves que siguen el trazo) */
      let ult = null; const Q = pts.filter((q, k) => { if (k === pts.length - 1 || !ult || Math.hypot(q[0] - ult[0], q[2] - ult[2]) > 0.5) { ult = q; return true; } return false; }).map(([x, z]) => ({ x, z, y: null }));   /* (en la zona de hielo, siempre sobre el suelo real: nada flotando) */
      const R = 1.2 * r, dist = (x, z) => { let m = Infinity; for (let k = 0; k < Q.length; k++) { const a = Q[k], b = Q[Math.min(k + 1, Q.length - 1)], vx = b.x - a.x, vz = b.z - a.z, l2 = vx * vx + vz * vz, t = l2 ? clamp(((x - a.x) * vx + (z - a.z) * vz) / l2, 0, 1) : 0, dx = x - a.x - vx * t, dz = z - a.z - vz * t; m = Math.min(m, dx * dx + dz * dz); } return Math.sqrt(m); };
      const sueloEn = (x, z) => { let t = alturaTerreno(x, z); if (t < -5 && losasHielo.y0 !== undefined && z < HIELO.desde + 1 && z > HIELO.hasta - 1) t = losasHielo.y0;   /* (sobre el lago: el hielo) */
        let sw = 0, sy = 0; for (const q of Q) { const d2 = (x - q.x) ** 2 + (z - q.z) ** 2; if (d2 > 6) continue; const w = 1 / (0.3 + d2) ** 2; sw += w; sy += w * (q.y ?? t); } return sw ? sy / sw : t; };   /* (solo los puntos cercanos del trazo: nada de nieve flotando) */
      const xs = Q.map(q => q.x), zs = Q.map(q => q.z), x0 = Math.min(...xs) - R, x1 = Math.max(...xs) + R, z0 = Math.min(...zs) - R, z1 = Math.max(...zs) + R;
      const v = ventisquero((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, Math.min(0.12 + 0.5 * I, 0.2), { dist, R, sueloEn, celda: 0.25, blanca: true }, true);   /* (fina: los pies apenas se hunden) */
      if (v) { v.enPieza = true; scene.remove(v.malla); g.add(v.malla); g.userData.ventis.push(v); }
    }
    for (const [x, y, z] of (uniforme ? [] : pts)) { const v = ventisquero(x, z, 2.4 * r, 2.4 * r,   /* (un 20 % más de superficie que lo pintado) */ 0.12 + 0.5 * I, null, true, sobrePieza(x, y, z) ? y : null); if (v && nieveViva && !sobrePieza(x, y, z)) continue;   /* (en el juego, la pintada sobre el suelo pasa a la nieve continua: como placas sueltas se le veía el borde) */ if (v) { v.enPieza = true; scene.remove(v.malla); g.add(v.malla); g.userData.ventis.push(v); } } }
  else if (clase === "nieve" || clase === "espolvoreada") {
    const mat = clase === "nieve" ? new THREE.MeshStandardMaterial({ map: texNieveEd, color: 0xeef2f8, roughness: 1, transparent: true, depthWrite: false, vertexColors: true, opacity: 0.35 + 0.65 * I })
      : new THREE.MeshStandardMaterial({ map: texPolvoEd, color: 0xf2f5fa, emissive: 0x3a3a48, roughness: 1, transparent: true, depthWrite: false, vertexColors: true, opacity: 0.2 + 0.7 * I });
    if (pts.some(p => p[2] < HIELO.desde + 20 && p[2] > -1700)) { g.visible = false; mat.stencilWrite = true; mat.stencilRef = clase === "nieve" ? 2 : 3; mat.stencilFunc = THREE.NotEqualStencilFunc; mat.stencilZPass = THREE.ReplaceStencilOp; mat.alphaTest = 0.08; }   /* (en la zona de hielo, una sola capa de cada clase en cada punto: los discos superpuestos de los trazos se sumaban en manchas de bordes marcados) */
    for (const [x, y, z] of pts) g.add(mantoPintado(x, z, r, mat, clase === "nieve" ? 0.05 : 0.03, sobrePieza(x, y, z) ? y : null)); }
  else if (clase === "niebla") {
    const mat = new THREE.MeshBasicMaterial({ map: texNieblaEd, color: new THREE.Color("#efe6ee"), transparent: true, depthWrite: false, opacity: 0.22 * I, side: THREE.DoubleSide, fog: false });
    mapaNieblaSucio = true; }   // (la niebla pintada va en el mapa de la niebla: sin capas planas)
}
function moverNieblasEd(dt) { const t = reloj; for (const N of nieblasMovEd) { if (!N.g.parent) continue; for (const m of N.g.children) { const b = m.userData.base, f = m.userData.fase; m.position.x = b.x + Math.sin(t * 0.35 * (0.5 + N.mov) + f) * N.r * 0.35 * N.mov; m.position.z = b.z + Math.cos(t * 0.28 * (0.5 + N.mov) + f * 1.3) * N.r * 0.25 * N.mov; m.rotation.z += dt * 0.15 * N.mov; } } }
const HIELOS_ED = new Set(["hielo_bloque", "hielo_azul", "iceberg", "cristal", "pilastra hielo", "cubo hielo"]);
function hielosSalida() {   // a la salida de la cueva, rocas de hielo a los lados: estrechan el paso (sin cerrarlo) y tapan donde la nieve del puente se junta con la de fuera
  const rH = generador(4141);
  for (const [dz, l, a] of [[0.5, -1, 4.2], [0.2, 1, 3.8], [-1.6, -1, 3], [-2.2, 1, 4.4], [-4, -1, 2.6], [-4.6, 1, 3.2]]) { const z = -1654 + dz, cx = -13.5, x = cx + l * (3.4 + rH() * 0.6 + a * 0.2), y = alturaTerreno(x, z);   /* (donde el puente de las columnas llega a tierra) */
    const g = encajar(gIceberg, x, y - 0.6, z, a * 0.8, a, a * 0.7, rH() * 6); hieloClaroEd(g, {}); colisiones.push({ x, z, r: a * 0.32, techo: y + a - 0.6 }); } }
function hieloClaroEd(g, it) {   // el hielo puesto en el editor, con el mismo acabado que el del lago (claro, azulado y con reflejo)
  g.traverse(o => { if (!o.isMesh) return; const m = o.material.clone(); m.color = new THREE.Color(0xe8f0f8); m.emissive = new THREE.Color(0x1c2834); m.roughness = 0.85; m.metalness = 0; m.envMap = cieloRefHielo; m.envMapIntensity = 0.08; m.onBeforeCompile = hieloPalidoNieve; o.material = m; }); }
const FORMA_ED = new Set(["iceberg", "cubo hielo"]);   // (se choca con su forma real: deja ver los huecos entre ellos)
// Lo que el editor dejó cruzando los pozos de la zona de pozos se ve roto: no se dibuja sobre ellos.
let _matHexPozo = null;
let _matEscalera = null; const matEscalera = () => _matEscalera || (_matEscalera = hexPiedra(true));   /* (la escalera de acceso a la cueva: la misma piedra, más clara, con la nieve blanca) */
const matHexPozo = () => { if (!_matHexPozo) { _matHexPozo = hexPiedra(false); _matHexPozo.defines = Object.assign({ STANDARD: "" }, _matHexPozo.defines, { SIN_CAPA: "" }); } return _matHexPozo; };   /* (sin capa de nieve encima) */
function hexPiedra(claro) { return (() => {   // la piedra de las paredes de los pozos (la del suelo cortado), con nieve encima
  const t = new THREE.TextureLoader().load("texturas/piedra.jpg"); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  m.onBeforeCompile = sh => { sh.uniforms.piedraH = { value: t }; sh.uniforms.tonoN = { value: new THREE.Color(TONO_NIEVE) };
    sh.vertexShader = "varying vec3 vWH;\nvarying vec3 vNH;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vWH = (modelMatrix * vec4(transformed, 1.0)).xyz; vNH = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = "uniform sampler2D piedraH;\nuniform vec3 tonoN;\nvarying vec3 vWH;\nvarying vec3 vNH;\n" + sh.fragmentShader.replace("#include <map_fragment>", `
      vec3 nH = normalize(vNH); vec2 uvR = (abs(nH.x) > abs(nH.z) ? vWH.zy : vWH.xy) * vec2(0.16, 0.22); if (abs(nH.y) > 0.7) uvR = vWH.xz * 0.16;
      vec3 pr = texture2D(piedraH, uvR).rgb, pr2 = texture2D(piedraH, uvR * 0.37 + 0.5).rgb;
      pr = clamp((pr * 0.6 + pr2 * 0.4 - 0.62) * 3.0 + 0.62, 0.0, 1.0); pr = vec3(dot(pr, vec3(0.3, 0.45, 0.25)));   /* (gris: sin el amarillo de la textura) */ pr *= (CLARO > 0.5 ? vec3(1.08, 1.13, 1.22) : vec3(0.8, 0.84, 0.92));   /* (más clara) */
      float nieveH = smoothstep(0.55, 0.8, nH.y + (pr2.r - 0.6) * 0.3);
      diffuseColor.rgb *= mix(pr, CLARO > 0.5 ? vec3(1.0) : tonoN, nieveH);`).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.93, 0.95, 0.98) * nieveH * 0.32 * CLARO;"); sh.fragmentShader = "#define CLARO " + (claro ? "1.0" : "0.0") + "\n" + sh.fragmentShader; };
  m.customProgramCacheKey = () => claro ? "hexPozoClaro" : "hexPozo"; return m; })(); }
// Puentes y escalinatas del editor: del tono del puente de acceso (más claros), y la escalinata se sube (una rampa por
// encima de sus peldaños, medida con rayos sobre su forma real).
function pasoDelEditor(it, g) {
  const esc = it.modelo === "gltf:escalinata", zC = g.position.z < -1500 && g.position.z > -1660;
  if (!esc && it.modelo !== "gltf:puente_grande" && g.position.z < -1655 && g.position.z > -1800 && /ruina|arco|cupula|portal/.test(it.modelo || "")) { const osc = /arco|portal/.test(it.modelo || ""); g.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.color) { o.material = o.material.clone(); o.material.color.multiplyScalar(osc ? 0.8 : 1.4); } }); }   /* (los arcos de puerta, más oscuros) */   /* (la cúpula y las ruinas de la zona de pozos, más claras) */
  if (zC && /^kit:pilares/.test(it.modelo || "")) g.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.color) { const m0 = o.material, m = o.material = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; m.customProgramCacheKey = m0.customProgramCacheKey; m.color.multiplyScalar(1.7); } });   /* (las columnas bajo los puentes de la cueva, más claras) */
  if (!esc && it.modelo !== "gltf:puente_grande") { if (zC && it.nieve) g.traverse(o => { if (!o.isMesh) return; const m0 = o.material; if (Array.isArray(m0)) return; const prev = m0.onBeforeCompile, k0 = m0.customProgramCacheKey ? m0.customProgramCacheKey() : "", m = o.material = m0.clone();   /* (en la cueva, la nieve de las rocas, más clara) */
      m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m0, sh, r); if (sh.fragmentShader.includes("float cubre")) sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.95, 0.96, 0.98) * cubre * 0.3;"); }; m.customProgramCacheKey = () => k0 + "|nieveCueva"; }); return; }
  g.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (m.color) m.color.multiplyScalar(esc ? 2.1 : (zC ? 1.9 : 1.5)); }); });   /* (en la cueva, más claros) */   /* (como el puente de acceso: ×1,3) */
  if (!esc) { g.traverse(o => { if (!o.isMesh) return; const m0 = o.material, prev = m0.onBeforeCompile, m = o.material = m0.clone(); m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m0, sh, r); if (!sh.fragmentShader.includes("float cubre")) nieveFinaBase(sh); sh.uniforms.tonoNieve = { value: new THREE.Color(0xf2f5fa) }; sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += tonoNieve * cubre * " + "0.28" + ";"); }; m.customProgramCacheKey = () => zC ? "puenteEdNieveC" : "puenteEdNieve"; }); return; }   /* (los puentes del editor: nieve clara, como el de acceso) */
  g.traverse(o => { if (o.isMesh) { o.material = matEscalera(); o.material.userData.esp = true; } }); if (false) g.traverse(o => { if (!o.isMesh) return; const m = o.material = o.material.clone(); m.onBeforeCompile = sh => { nieveFinaBase(sh); sh.uniforms.tonoNieve = { value: new THREE.Color(0xf2f5fa) }; sh.fragmentShader = sh.fragmentShader.replace("float cubre = smoothstep(0.5, 0.78,", "float cubre = smoothstep(0.25, 0.55,").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += tonoNieve * cubre * 0.4;"); }; m.customProgramCacheKey = () => "escalinataNieve"; });   /* (nieve bien blanca) */   /* (nevada por arriba) */
  escalinatasEd.push(g); }
const escalinatasEd = [];
function unirPuentesCueva() {   // de la escalera a la plataforma, por los puentes del editor: donde el paso se corta o da un escalón, una pasarela nevada
  const objs = [...escenaEd.values()].filter(e => e.g && e.it && (e.it.modelo === "gltf:puente_grande" || e.it.modelo === "gltf:escalinata") && e.g.position.z < -1520 && e.g.position.z > -1600).map(e => e.g).concat(bloquesPaso.filter(g => g.parent && g.position.z < -1580 && g.position.z > PLATAFORMA7.z));
  if (!objs.length) return; const xs = objs.filter(g => g.position.z > -1590).map(g => g.position.x), xm = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length), rc = new THREE.Raycaster(), ab = new THREE.Vector3(0, -1, 0); let prev = null;
  for (let z = -1532; z > PLATAFORMA7.z + PLATAFORMA7.r - 1; z -= 0.4) { let mejor = null; for (const dx of [0, -1.2, 1.2]) { rc.set(new THREE.Vector3(xm + dx, 70, z), ab); const h = rc.intersectObjects(objs, true)[0]; if (h && (!mejor || (prev && Math.abs(h.point.y - prev.y) < Math.abs(mejor.y - prev.y)))) mejor = h.point.clone(); }
    if (!mejor && PLATAFORMA7.techo !== undefined && Math.hypot(xm - PLATAFORMA7.x, z - PLATAFORMA7.z) < PLATAFORMA7.r - 0.5) mejor = new THREE.Vector3(xm, PLATAFORMA7.techo, z);
    if (!mejor) continue; if (prev && (prev.z - mejor.z > 1.0 || Math.abs(mejor.y - prev.y) > 0.7)) { const a = prev.clone(), b = mejor.clone(); puenteNevado(a.add(new THREE.Vector3(0, 0, 0.6)), b.add(new THREE.Vector3(0, 0, -0.8))); }
    prev = mejor; } }
function rampasEscalinatas() { for (const g of escalinatasEd) {
  g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), rc = new THREE.Raycaster(), ab = new THREE.Vector3(0, -1, 0);
  const alto = (x, z) => { rc.set(new THREE.Vector3(x, b.max.y + 5, z), ab); const h = rc.intersectObject(g, true); return h.length ? h[0].point.y : null; };
  let mejor = null; for (const [ex, ez, L] of [[1, 0, b.max.x - b.min.x], [0, 1, b.max.z - b.min.z]]) { const pts = []; for (let t = -0.47; t <= 0.471; t += 0.047) { const x = c.x + ex * t * L, z = c.z + ez * t * L, y = alto(x, z); if (y !== null) pts.push(new THREE.Vector3(x, y, z)); }
    if (pts.length > 4) { const A = pts[0], B = pts[pts.length - 1], dif = Math.abs(B.y - A.y); if (!mejor || dif > mejor.dif) mejor = { A, B, dif, ancho: (ex ? b.max.z - b.min.z : b.max.x - b.min.x) }; } }
  if (!mejor || mejor.dif < 0.8) continue; const lo = mejor.A.y < mejor.B.y ? mejor.A : mejor.B; let hi = lo === mejor.A ? mejor.B : mejor.A; g.userData.pie = { p: lo.clone(), d: hi.clone().sub(lo).setY(0).normalize(), cima: hi.clone() };   /* (el pie de la escalera: ahí se empieza en el santuario del puente) */
  const hiTop = hi.clone();
  { const d = hi.clone().sub(lo); for (let t = 0.05; t <= 1; t += 0.02) { const q = lo.clone().addScaledVector(d, t), c = colisiones.find(c => !c.rampa && !c.soloSuelo && c.techo > q.y + 0.4 && c.techo < hi.y + 1.5 && Math.hypot(c.x - q.x, c.z - q.z) < c.r + 0.3 && !(c.bajo > q.y + 2));   /* (si arriba hay un pilar o un suelo más bajo que su final, la rampa acaba en lo alto de él) */
      if (c) { hi = q.clone(); hi.y = c.techo; break; } } }
  { const dir = hiTop.clone().sub(lo).setY(0).normalize(), puentes = [...escenaEd.values()].filter(e => e.g && e.it && e.it.modelo === "gltf:puente_grande").map(e => e.g); let B = null;   /* (si entre lo alto de la escalera y el primer puente queda hueco, una pasarela nevada lo cierra) */
    for (let t = 0.4; t < 14 && !B && puentes.length; t += 0.4) { const q = hiTop.clone().addScaledVector(dir, t); rc.set(new THREE.Vector3(q.x, hiTop.y + 6, q.z), ab); const h = rc.intersectObjects(puentes, true).find(h => Math.abs(h.point.y - hiTop.y) < 6); if (h) B = h.point.clone(); }
    if (false && B && B.distanceTo(hiTop) > 0.8) puenteNevado(hiTop.clone().addScaledVector(dir, -0.6), B.addScaledVector(dir, 0.8)); }
  const M = lo.clone().add(hi).multiplyScalar(0.5), cB = b.getCenter(new THREE.Vector3());
  colisiones.push({ x: cB.x, z: cB.z, r: Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2, techo: b.max.y, obj: g, soloSuelo: true });   /* (y por encima, sus peldaños de verdad) */
  colisiones.push({ x: M.x, z: M.z, r: lo.distanceTo(hi) / 2 + 1, techo: hi.y + 0.1, rampa: { a: lo.clone().add(new THREE.Vector3(0, 0.05, 0)), b: hi.clone().add(new THREE.Vector3(0, 0.05, 0)), ancho: mejor.ancho * 0.4 } }); } }
// Espolvoreado de nieve por encima de la textura propia de cada objeto (un mapa en coordenadas de mundo, como el de los hexágonos de los pozos).
let _texEsp = null;
function espolvoreoMapa(g, fuerza = 0.85, cache = null) {
  if (!_texEsp) { _texEsp = new THREE.TextureLoader().load("texturas/piedra.jpg"); _texEsp.wrapS = _texEsp.wrapT = THREE.MirroredRepeatWrapping; }
  g.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.material.isMeshStandardMaterial || o.material.transparent || o.material.userData.suelo || o.material.userData.esp || o.material.userData.nieblaP) return;   /* (nada del personaje: ni la capa ni la esclavina) */ _mallasEsp.push(o); if (cache && cache.has(o.material)) { o.material = cache.get(o.material); return; } const m0 = o.material, prev = m0.onBeforeCompile, k0 = m0.customProgramCacheKey ? m0.customProgramCacheKey() : "", m = o.material = m0.clone(); m.userData.esp = true; m.userData.uEsp = { value: new THREE.Matrix4() }; m.userData.uUsaEsp = { value: 0 }; if (cache) cache.set(m0, m);
    m.onBeforeCompile = function (sh, r) { if (prev) prev.call(m0, sh, r); sh.uniforms.texEsp = { value: _texEsp }; const uD = this.userData; if (!uD.uEsp || !(uD.uEsp.value instanceof THREE.Matrix4)) { uD.uEsp = { value: new THREE.Matrix4() }; uD.uUsaEsp = { value: 0 }; } sh.uniforms.mEsp = uD.uEsp; sh.uniforms.usaEsp = uD.uUsaEsp;
      sh.vertexShader = "uniform mat4 mEsp;\nuniform float usaEsp;\nvarying vec3 vWE;\nvarying vec3 vNE;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vec4 pE = vec4(transformed, 1.0); vec3 nE0 = objectNormal;\n#ifdef USE_INSTANCING\n pE = instanceMatrix * pE; nE0 = mat3(instanceMatrix) * nE0;\n#endif\n mat4 mE = usaEsp > 0.5 ? mEsp : modelMatrix; vWE = (mE * pE).xyz; vNE = normalize(mat3(mE) * nE0);");   /* (en lo que se mueve, el espolvoreado va pegado a la pieza: con la posición que tenía al empezar) */
      const anclaE = sh.fragmentShader.includes("#include <map_fragment>") ? "#include <map_fragment>" : "#include <emissivemap_fragment>";   /* (si otro sombreador ya cambió el mapa, el espolvoreado va igual) */
      sh.fragmentShader = "uniform sampler2D texEsp;\nvarying vec3 vWE;\nvarying vec3 vNE;\n" + sh.fragmentShader.replace(anclaE, `${anclaE}
      { vec3 nE = normalize(vNE), wT = pow(abs(nE), vec3(4.0)); wT /= wT.x + wT.y + wT.z;
        float a = texture2D(texEsp, vWE.zy * 0.16).r * wT.x + texture2D(texEsp, vWE.xz * 0.16).r * wT.y + texture2D(texEsp, vWE.xy * 0.16).r * wT.z;
        float b = texture2D(texEsp, vWE.xz * 0.059 + 0.5).g * wT.y + texture2D(texEsp, (vWE.zy + vWE.xy) * 0.059 + 0.5).g * (1.0 - wT.y);
        float c = clamp((a * 0.6 + b * 0.4 - 0.62) * 3.0 + 0.62, 0.0, 1.0);
        float zE = texture2D(texEsp, vWE.xz * 0.0035 + 0.27).b * 0.6 + texture2D(texEsp, vWE.xz * 0.0011 + 0.61).r * 0.4, umE = mix(0.5, 0.72, smoothstep(0.38, 0.66, zE)) + (texture2D(texEsp, (vWE.xz + vWE.zy) * 0.023 + 0.13).b - 0.5) * 0.18;   /* (y a manchas: no igual en toda la superficie) */   // (por zonas: en unas, más; en otras, menos)
        float zE2 = texture2D(texEsp, vWE.xz * 0.031 + vWE.zy * 0.017 + 0.71).g; float esp = smoothstep(umE, umE + 0.08, c) * (0.45 + 0.55 * smoothstep(-0.2, 0.7, nE.y)) * smoothstep(0.38, 0.6, zE2) * (0.7 + 0.6 * smoothstep(0.6, 0.8, zE2));   /* (a zonas, y zonas sin) */
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.98), esp * ${fuerza.toFixed(2)}${AAA ? " * (1.0 - 0.94 * step(0.01, vCapa.w))" : ""}); }`); };
    m.customProgramCacheKey = () => k0 + "|espMapa"; }); }
var _mallasEsp = [], _fotoEsp = null, _vistasEsp = 0;
function revisarEsp() {   // la primera vez que una pieza espolvoreada se mueve, su espolvoreado se queda pegado a ella
  if (!_fotoEsp) { _fotoEsp = new Map(); _vistasEsp = 0; } for (; _vistasEsp < _mallasEsp.length; _vistasEsp++) { const o = _mallasEsp[_vistasEsp]; if (o.material && o.material.precision === undefined) { o.material.precision = null; o.material.needsUpdate = true; } o.updateMatrixWorld(true); _fotoEsp.set(o, o.matrixWorld.clone()); }
  for (const [o, foto] of _fotoEsp) if (!o.matrixWorld.equals(foto)) { const m0 = o.material, m = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; m.customProgramCacheKey = m0.customProgramCacheKey; m.userData.uEsp = { value: foto };   /* (la foto de su sitio al empezar: antes se pasaba el material por error y el espolvoreado resbalaba por la pieza) */ m.userData.uUsaEsp = { value: 1 }; o.material = m; _fotoEsp.delete(o); } }
function arreglarPrecision(raiz = scene) {   // materiales con la precisión sin definir: three los compila en baja precisión y en el móvil las texturas salen a rayas y rectángulos
  raiz.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.precision === undefined) { m.precision = null; m.needsUpdate = true; } }); }
function espolvorearTodo() {   // el espolvoreado, por encima de rocas, ruinas, pilares, puentes… de todo el juego (no el suelo, ni Blizzard, ni los gólems, ni lo transparente)
  const cache = new Map(), fuera = new Set(); [blizzard, typeof baston !== "undefined" ? baston : null, typeof capaTela !== "undefined" && capaTela ? capaTela.malla : null, ...ventisqueros.map(v => v.malla)].forEach(o => o && o.traverse(q => fuera.add(q)));   /* (ni los mantos de nieve: salían manchas de tono en el suelo) */
  for (const o of scene.children) { if (fuera.has(o) || o.isSprite || o.isPoints) continue; if (o.isMesh && o.geometry && o.geometry.type === "PlaneGeometry") continue; let tiene = false; o.traverse(q => { if (q.isSkinnedMesh) tiene = true; }); if (tiene) continue; espolvoreoMapa(o, 0.85, cache); }
  setTimeout(() => setInterval(revisarEsp, 400), 2500); }
function alargarHexagono(it, g) {   // el hexágono de un pozo sigue hacia abajo: copias de su pieza, una bajo otra, de roca (sin nieve), hasta lo oscuro
  const [k, nombre, i] = (it.modelo || "").split(":"); if (k !== "kit" || nombre !== "bloque piedra" || !KITS[nombre] || !KITS[nombre][+i]) return;
  const P = POZOS_HEX.find(P => Math.hypot(g.position.x - P.x, g.position.z - P.z) < 2); if (!P) return;
  const pz = KITS[nombre][+i], m = g.children.find(o => o.isMesh && o.geometry === pz.geo); if (!m) return; if (!pz.geo.boundingBox) pz.geo.computeBoundingBox();
  m.material = matHexPozo(); g.updateMatrixWorld(true); const hL = pz.geo.boundingBox.max.y - pz.geo.boundingBox.min.y, hW = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()).y, fondoY = alturaTerreno(P.x + P.ro + 0.5, P.z) - 22;
  if (!window.BLIZZARD_EDITOR) {   /* (una sola pieza, estirada hacia abajo hasta lo oscuro, con lo de arriba casi a ras del suelo: ni bloques que sobresalen ni copias dobladas) */
    const b = new THREE.Box3(), v = new THREE.Vector3(), pa = pz.geo.attributes.position, ix = pz.geo.index.array; for (let i = 0; i < ix.length; i++) b.expandByPoint(v.fromBufferAttribute(pa, ix[i]).applyMatrix4(m.matrixWorld));
    const borde = alturaTerreno(P.x + P.ro + 0.6, P.z), T = borde + 0.35, B = borde - 24, k = (T - B) / Math.max(0.5, b.max.y - b.min.y);
    g.scale.y *= k; g.updateMatrixWorld(true); const b2 = new THREE.Box3(); for (let i = 0; i < ix.length; i++) b2.expandByPoint(v.fromBufferAttribute(pa, ix[i]).applyMatrix4(m.matrixWorld)); g.position.y += T - b2.max.y; g.updateMatrixWorld(true); }
  let bajo = new THREE.Box3().setFromObject(m).min.y;
  for (let c = 1; false && c < 12 && bajo > fondoY; c++) {   /* (sin copias: se cortaban con las paredes) */ const m2 = new THREE.Mesh(pz.geo, matHexPozo()); m2.position.copy(m.position).add(new THREE.Vector3(0, -c * hL * 0.97, 0)); m2.quaternion.copy(m.quaternion); m2.receiveShadow = true; g.add(m2); bajo -= hW * 0.97; }
}
function recortarPozo(g) {
  const b = new THREE.Box3().setFromObject(g); if (Math.max(b.max.x - b.min.x, b.max.z - b.min.z) > 40) return;   /* (los muros, enteros) */
  const P = POZOS_HEX.filter(P => Math.hypot(Math.max(b.min.x - P.x, 0, P.x - b.max.x), Math.max(b.min.z - P.z, 0, P.z - b.max.z)) < P.ro && !(b.max.x - b.min.x < 2 * P.rh + 1.5 && Math.hypot((b.min.x + b.max.x) / 2 - P.x, (b.min.z + b.max.z) / 2 - P.z) < 1)); if (!P.length) return;   /* (el hexágono mismo, no) */
  const f = v => v.toFixed(2), corte = P.map(P => `{ float d = length(w - vec2(${f(P.x)}, ${f(P.z)})); if (d > ${f(P.ri)} && d < ${f(P.ro)} && vPozoW.y < ${f(alturaTerreno(P.x + P.ro + 0.6, P.z) - 0.2)}) discard; }`).join(" ");   /* (solo lo que queda dentro del hueco, bajo el borde: lo de arriba, entero)*/
  g.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material], nuevos = ms.map(m0 => { const m = m0.clone(), prev = m0.onBeforeCompile, clave = m0.customProgramCacheKey ? m0.customProgramCacheKey() : "";
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.vertexShader = "varying vec3 vPozoW;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vec4 pzW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n pzW = instanceMatrix * pzW;\n#endif\n vPozoW = (modelMatrix * pzW).xyz;");
      sh.fragmentShader = "varying vec3 vPozoW;\n" + sh.fragmentShader.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n { vec2 w = vPozoW.xz; " + corte + " }"); };
    m.customProgramCacheKey = () => clave + "|pozosHex" + P.length; return m; });
    o.material = Array.isArray(o.material) ? nuevos : nuevos[0]; });
}
function colisionPorForma(g, lo, hi, techo, C = 0.4) {   // círculos pequeños donde la malla corta la franja por la que se anda (sus paredes, no su caja)
  const celdas = new Set(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Vector3();
  const sueloC = new Map(), local = C > 0.5;   /* (las piezas grandes: la franja, sobre el suelo de cada sitio; su base a ras de suelo no es pared) */
  const marca = v => { const k = Math.floor(v.x / C) + "," + Math.floor(v.z / C);
    if (local) { let s0 = sueloC.get(k); if (s0 === undefined) { s0 = alturaTerreno((Math.floor(v.x / C) + 0.5) * C, (Math.floor(v.z / C) + 0.5) * C); sueloC.set(k, s0); } const dy = v.y - s0; if (dy >= 1.1 && dy <= 2.0) celdas.add(k); }
    else if (v.y >= lo && v.y <= hi) celdas.add(k); };
  g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; const P = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : P.count, M = o.matrixWorld;
    for (let k = 0; k < n; k += 3) { const i0 = ix ? ix.getX(k) : k, i1 = ix ? ix.getX(k + 1) : k + 1, i2 = ix ? ix.getX(k + 2) : k + 2;
      a.fromBufferAttribute(P, i0).applyMatrix4(M); b.fromBufferAttribute(P, i1).applyMatrix4(M); c.fromBufferAttribute(P, i2).applyMatrix4(M);
      if (!local && (Math.max(a.y, b.y, c.y) < lo || Math.min(a.y, b.y, c.y) > hi)) continue; if (local && (Math.max(a.y, b.y, c.y) < lo - 12 || Math.min(a.y, b.y, c.y) > hi + 12)) continue;
      const m = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (C * 0.5)));
      for (let u = 0; u <= m; u++) for (let w = 0; w <= m - u; w++) marca(q.set(0, 0, 0).addScaledVector(a, u / m).addScaledVector(b, w / m).addScaledVector(c, 1 - (u + w) / m)); } });
  const alzada = lo - 1.1 > alturaSuelo(g.position.x, g.position.z) + 1.5, rc = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), lados = []; if (alzada) g.traverse(o => { if (o.isMesh) { lados.push([o.material, o.material.side]); o.material.side = THREE.DoubleSide; } });
  const res = [...celdas].map(k => { const [i, j] = k.split(",").map(Number), x = (i + 0.5) * C, z = (j + 0.5) * C, c = { x, z, r: C * 0.62, techo };
    if (alzada) { rc.set(q.set(x, lo - 0.05, z), abajo); rc.far = 400; const hs = rc.intersectObject(g, true), bajoP = hs.length ? hs[hs.length - 1].point.y : lo - 0.3; if (bajoP - alturaSuelo(x, z) > 2.3) c.bajo = bajoP; }   /* (solo las piezas alzadas o colgantes: en todas, al cargar, tardaba un minuto en el móvil) */   /* (si por debajo de la franja no hay nada de la pieza en esa columna, es techo: por debajo se pasa; antes, un techo o un iceberg colgante del editor chocaba hasta el suelo) */
    return c; });
  for (const [m, s] of lados) m.side = s; return res;
}
// Golems a lo lejos: siluetas en la niebla que pasan andando, lejos del camino (no se llega a ellos: si te acercas, se desvanecen).
// Los grandes, muy lentos y más lejos; los pequeños, más cerca y más rápidos.
const PASEANTES = [   // (en tramos donde pueden andar sin atravesar nada: medidos; separados entre sí)
  { z: -100, grande: true, huellas: true },   // (al principio, antes del bastón: el que dejó las huellas gigantes; sigue su diagonal y se pierde en la niebla)
  { z: -928, lado: -1, d: 12, grande: false, dir: -1 },   /* (los de las dunas y el del hielo, fuera: se ponen con el editor) */
  /* (el de tras el santuario de la onda, quitado) */   /* (en la explanada tras el santuario de la onda: grande, por el centro, alejándose) */];   // (dentro del alcance de la cámara: con niebla densa, unos 45 m)
let paseantes = null; const siluetasEd = [];   // (golems silueta puestos con el editor: dónde, hacia dónde andan, su tamaño y su tono)
function pasoGolem(x, z, yP, rad, alto = 1.5) {   // ¿puede pisar ahí un golem? (ni rocas ni piezas, ni santuarios, ni simas ni agua, ni escalones)
  const y = alturaTerreno(x, z); if (y < -5 || (yP !== null && Math.abs(y - yP) > 1.2)) return null;
  if (PLATAFORMAS.some(Q => Math.hypot(x - Q.x, z - Q.z) < Q.r + rad + 1.5) || ARCANOS.some(A => Math.hypot(x - A.x, z - A.z) < A.r + rad)) return null;   // (ni sobre un santuario, ni por un aro arcano)
  if (ruedas.some(w => Math.abs(z - w.z) < (w.R || 2) + rad + 1) || ruedasAbismo.some(W => Math.abs(z - W.g.position.z) < 4 + rad) || rodantesEd.some(W => Math.abs(z - W.g.position.z) < W.R + rad + 1)) return null;   // (ni por donde ruedan las ruedas)
  if (colisiones.some(c => !c.rampa && c.techo > y + alto && Math.hypot(c.x - x, c.z - z) < c.r + rad)) return null;
  return y;
}
function rutaRecta(P, maxL) {   // metros libres del camino que sigue andando recto
  const rad = P.blando ? 1.5 : P.grande ? 2.6 : 1.3; let yP = null, L = 0;   // (blando: las rocas bajas no le cortan el paso; lo tapan un poco)
  for (; L < maxL; L += 1) { const z = P.zS - L, y = pasoGolem(caminoX(z) + P.xS, z, yP, rad, P.blando || P.lejos ? 3 : 1.5); if (y === null) break; yP = y; }
  return L;
}
function cruceLibre(z0, alto = 2) {   // ¿puede un golem grande cruzar de lado a lado (36 m) a esa altura del camino sin atravesar nada?
  const cx = caminoX(z0), y0 = alturaTerreno(cx, z0); if (y0 < -5) return false;   // (sobre el agua del lago, no)
  let yP = alturaTerreno(cx - 18, z0);
  for (let d = -18; d <= 18; d += 1.5) { const x = cx + d, y = alturaTerreno(x, z0);
    if (y < y0 - 5 || Math.abs(y - yP) > 1.3) return false; yP = y;   // (simas o paredes; las cuestas suaves de las dunas, sí)
    if (colisiones.some(c => !c.rampa && c.techo > y + alto && Math.hypot(c.x - x, c.z - z0) < c.r + 2.6) || PLATAFORMAS.some(Q => Math.hypot(x - Q.x, z0 - Q.z) < Q.r + 4) || ARCANOS.some(A => Math.hypot(x - A.x, z0 - A.z) < A.r + 2.6)) return false; }   // (rocas, acantilados, santuarios)
  return true;
} const _siluetaG = new THREE.Color(0x56606e);
let _texGrietaM = null, _espejoMuro = null, _cuadroMuro = 0; let ondaN = 0;
function soltarTrozo(q) { const i = penascos.findIndex(p => p.g === q); if (i < 0) return false; const P = penascos[i]; if (P.estado !== "suelo") return false; const k = colisiones.indexOf(P.col); if (k >= 0) colisiones.splice(k, 1); penascos.splice(i, 1); return true; }
function ondaTrozo(M, q) {   /* (la onda alcanza un trozo del muro ya caído: los grandes se parten en trozos pequeños; todos salen despedidos, lejos del camino) */
  if (!soltarTrozo(q)) return; const U = q.userData, dx = q.position.x - pos.x, dz = q.position.z - pos.z, d = Math.hypot(dx, dz) || 1, lado = Math.sign(q.position.x - (caminoPasoX ? caminoPasoX(q.position.z) : M.x)) || (Math.random() < 0.5 ? -1 : 1);
  const lanza = (o, f) => { o.userData.v = new THREE.Vector3(dx / d * 3 * f + lado * (3 + Math.random() * 3), 2.5 + Math.random() * 2.5, dz / d * 3 * f); o.userData.w = new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 6); o.userData.quieto = false; o.userData.t = 0; o.userData.onda = ondaN; };
  if (U.peq) { lanza(q, 1); return; }
  musica.rocas(0.35); fx.nube(q.position.x, q.position.y, q.position.z, 1.3, 8, 0.8); cascotes.romper(q.position.x, q.position.y, q.position.z, { n: 6, tipo: "hielo", tam: 0.2, abre: 0.8, fuerza: 3.5, dx: dx / d * 2, dz: dz / d * 2 }); const b = cajaReal(q), t = b.getSize(new THREE.Vector3()), n = 4 + (t.x * t.y * t.z > 30 ? 1 : 0); scene.remove(q); M.trozos.splice(M.trozos.indexOf(q), 1);
  for (let k = 0; k < n; k++) { const f = M.bloque(1.0 + Math.random() * 1.3, 0.9 + Math.random() * 1.3, 0.8 + Math.random() * 1.0); f.position.set(b.min.x + Math.random() * t.x, b.min.y + 0.6 + Math.random() * t.y * 0.7, b.min.z + Math.random() * t.z); f.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28); scene.add(f); hieloCaido(f); f.userData.peq = true; lanza(f, 1.2); M.trozos.push(f); } }
// Hielo ópalo (muros de hielo y sus trozos): blanco azulado lechoso, algo translúcido, con un brillo de colores tenue en los bordes.
function matOpalo() {
  if (_matOpalo) return _matOpalo;
  const m = new THREE.MeshStandardMaterial({ color: 0xd9e6f0, emissive: 0x18222e, roughness: 0.22, metalness: 0, transparent: true, opacity: 0.93, envMap: cieloRefHielo, envMapIntensity: 0.55 });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <tonemapping_fragment>", `{ float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); vec3 iri = 0.5 + 0.5 * cos(6.2832 * (fr * 1.3 + vec3(0.0, 0.33, 0.67)));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.85 + iri * 0.2, fr * fr * 0.55) + vec3(0.03, 0.05, 0.07) * (1.0 - fr); }\n#include <tonemapping_fragment>`); };
  m.customProgramCacheKey = () => "opalo"; return (_matOpalo = m);
}
function romperMuro(M, yaRoto = false) {   // la pared de hielo: se agrieta (la estrella del hielo del suelo), tiembla y cae a trozos que se hunden
  if (M.roto || M.grieta) return;
  if (yaRoto) { M.roto = true; M.m.visible = false; for (const c of M.cols) { const i = colisiones.indexOf(c); if (i >= 0) colisiones.splice(i, 1); }
    M.trozos = []; let k = 0; for (const q of [...M.m.children]) { scene.attach(q); q.userData.empuja = true; hieloCaido(q); const lado = k++ % 2 ? 1 : -1;   /* (ya rotas: sus bloques, en el suelo a los lados) */
      q.position.set(M.x + lado * (3 + Math.random() * 5), 0, M.z + (Math.random() - 0.5) * 8); q.rotation.set((Math.random() - 0.5) * 0.4, Math.random() * 6.28, (Math.random() - 0.5) * 0.4); q.updateMatrixWorld(true); const bq = cajaReal(q); q.position.y += alturaTerreno(q.position.x, q.position.z) - bq.min.y; q.userData.quieto = true; M.trozos.push(q); aPenasco(q, M); }
    /* (solo los bloques grandes) */
    return; }
  caerMuro(M);   /* (sin grieta: se rompe en trozos grandes que caen) */
}
function tramoPuente(H) {   // un tramo de hielo ópalo en el hueco: se pisa
  const g = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 6.3), matOpalo()); g.position.set(H.x, H.y - 0.55, H.z); g.castShadow = g.receiveShadow = true; scene.add(g);
  for (let k = -2; k <= 2; k++) colisiones.push({ x: H.x, z: H.z + k * 1.35, r: 1.45, techo: H.y, plataforma: true, fija: true });
}
function aPenasco(q, M) {   // un trozo de hielo del muro, ya en el suelo: se puede alzar y llevar como las rocas
  const b = cajaReal(q, new THREE.Box3()), t = b.getSize(new THREE.Vector3()), alto = t.y, R = Math.max(t.x, t.z) / 2 * 0.85, medio = q.position.y - b.min.y;   /* (con su caja real: la de three salía enorme) */   /* (tal como ha quedado) */
  const movible = !!q.userData.peq;   /* (solo las pequeñas se pueden mover) */
  if (M && caminoPasoX && (movible || q.userData.empuja)) { const minD = (movible ? 1.9 : 3.2) + R * 0.9, x0 = q.position.x;   /* (las grandes recién caídas se quedan donde caen: tapan el paso hasta que se rompen con otra onda) */   /* (las grandes, bien fuera del camino, mirando todo lo que ocupan a lo largo: si no, no se podía pasar) */
    for (let it = 0; it < 6; it++) { let dm = Infinity, sg = 1; for (let z = q.position.z - R - 1.5; z <= q.position.z + R + 1.5; z += 0.5) { const d = q.position.x - caminoPasoX(z); if (Math.abs(d) < dm) { dm = Math.abs(d); sg = Math.sign(d) || 1; } } if (dm >= minD) break; q.position.x += sg * (minD - dm + 0.05); } q.position.y += alturaTerreno(q.position.x, q.position.z) - alturaTerreno(x0, q.position.z); }
  const col = { x: q.position.x, z: q.position.z, r: R * 0.9, techo: q.position.y - medio + alto + 1.6, deRoca: true }; colisiones.push(col);
  penascos.push({ g: q, col, alto, medio, R, estado: "suelo", vy: 0, vx: 0, vz: 0, eje: new THREE.Vector3(1, 0, 0), rodado: 0, volcada: 0, alto0: alto, movible, hielo: true });
  if (!movible) registrarTapador(q);   /* (los trozos grandes, si quedan entre la cámara y el protagonista, se apartan de la vista) */
}
let _matHieloCaido = null;
function hieloCaido(q) {   /* (los bloques ya caídos, del mismo hielo pálido nevado que las paredes del paso: con el ópalo de la pared, desentonaban) */
  if (!_matHieloCaido) { const m = new THREE.MeshStandardMaterial({ color: 0xe8f0f8, emissive: 0x1c2834, roughness: 0.85, metalness: 0, envMap: cieloRefHielo, envMapIntensity: 0.08 }); m.onBeforeCompile = hieloPalidoNieve; m.customProgramCacheKey = () => "hieloCaido"; _matHieloCaido = m; }
  q.traverse(o => { if (o.isMesh) o.material = matOpalo(); }); }   /* (con el mismo hielo ópalo que la pared entera: tono y brillo iguales) */
function caerMuro(M) {
  M.roto = true; M.m.visible = false; for (const c of M.cols) { const i = colisiones.indexOf(c); if (i >= 0) colisiones.splice(i, 1); }
  musica.golpe(0.55); musica.rocas(0.5); for (let k = -1; k <= 1; k++) { fx.nube(M.x + k * M.W * 0.3, M.y, M.z, 1.8, 10, 1.2); cascotes.romper(M.x + k * M.W * 0.3, M.y + 0.4, M.z, { n: 6, tipo: "hielo", tam: 0.24, abre: 1.3, fuerza: 4, dz: (Math.sign(M.z - pos.z) || -1) * 3 }); } M.trozos = []; const sale = Math.sign(M.z - pos.z) || -1;
  for (const q of [...M.m.children]) { scene.attach(q); hieloCaido(q); const fx = (q.position.x - M.x) / (M.W / 2), alto = (q.position.y - M.y) / M.H;   /* (los bloques de la pared caen, cada uno con su peso: los de arriba, más lejos) */
    q.userData.v = new THREE.Vector3(fx * (2 + Math.random() * 3), 1.5 + Math.random() * 2.5, sale * (2.5 + (alto + 0.5) * 3 + Math.random() * 2)); q.userData.w = new THREE.Vector3((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 3); q.userData.quieto = false; q.userData.t = 0; M.trozos.push(q); }   /* (todos salen despedidos: los de abajo también) */
  /* (al romperse, solo los bloques grandes: los pequeños salen cuando el jugador vuelve a lanzar la onda sobre ellos) */
  M.t = 0;
}
// Sobre la plataforma flotante: un haz de sol que entra por el hueco de arriba de la cueva, y copos que caen despacio.
let solPlat = null;
function crearSolPlat() {
  const P = PLATAFORMA7, arriba = new THREE.Vector3(P.x + 7, 66, P.z + 5), abajo = new THREE.Vector3(P.x, P.techo ?? 37, P.z), L = arriba.distanceTo(abajo);
  const geo = new THREE.CylinderGeometry(2.2, 6.5, L, 32, 12, true); geo.translate(0, -L / 2, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: { t: nieblaLago.u.t },
    vertexShader: "varying vec2 vUv; varying vec3 vN, vV; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform float t; varying vec2 vUv; varying vec3 vN, vV; void main() { float borde = pow(abs(dot(vN, vV)), 1.6); float alto = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.7, vUv.y); float rayas = 0.75 + 0.25 * sin(vUv.x * 40.0 + t * 0.4) * sin(vUv.x * 13.0 - t * 0.25); gl_FragColor = vec4(vec3(1.0, 0.95, 0.85) * 0.09 * borde * alto * rayas, 1.0); }" });
  const haz = new THREE.Mesh(geo, mat); haz.position.copy(arriba); haz.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), abajo.clone().sub(arriba).normalize()); haz.renderOrder = 5; haz.raycast = () => {}; scene.add(haz);
  const foco = new THREE.SpotLight(0xfff1dc, 0.6, 70, 0.2, 0.6, 1.2); foco.position.copy(arriba); foco.target.position.copy(abajo); scene.add(foco, foco.target);
  const N = 260, pos3 = new Float32Array(N * 3), g = new THREE.BufferGeometry();
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 9; pos3.set([P.x + Math.cos(a) * r, (P.techo ?? 37) + Math.random() * 22, P.z + Math.sin(a) * r], i * 3); }
  g.setAttribute("position", new THREE.BufferAttribute(pos3, 3));
  const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const motas = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.11, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.85, depthWrite: false }));
  motas.frustumCulled = false; scene.add(motas); solPlat = { haz, foco, motas, N, arriba, abajo };
}
function moverSolPlat(dt) {
  const P = PLATAFORMA7; if (!P.rejilla) return; if (!solPlat) crearSolPlat();
  if (Math.abs(pos.z - CUEVA7.z) < 90) { const t = nieblaLago.u.t.value; for (const N of nubesCueva) { N.m.position.x = N.x0 + Math.sin(t * 0.25 * N.v + N.f) * 3.5; N.m.position.z = N.z0 + Math.cos(t * 0.2 * N.v + N.f) * 2; N.m.position.y = N.y0 + Math.sin(t * 0.8 + N.f * 2) * 0.25; const sc = N.s0 * (1 + 0.12 * Math.sin(t * 0.6 + N.f)); N.m.scale.set(sc, sc * 0.55, 1); N.m.material.rotation += 0.03 * N.v * (N.f > 3 ? 1 : -1) / 60; } }   /* (la niebla de la cueva ondea despacio) */
  if (Math.abs(pos.z - P.z) < 120) { const t = nieblaLago.u.t.value; for (const N of nubesSima) { N.m.position.x = N.x0 + Math.sin(t * 0.3 * N.v + N.f) * 6; N.m.position.z = N.z0 + Math.cos(t * 0.24 * N.v + N.f) * 3; N.m.position.y = N.y0 + Math.sin(t * 0.9 + N.f * 2) * 0.9; const sc = N.s0 * (1 + 0.15 * Math.sin(t * 0.7 + N.f)); N.m.scale.set(sc, sc * 0.55, 1); N.m.material.rotation += 0.05 * N.v * dt;   /* (ondea: sube y baja, y respira) */
      if (solPlat) { const A = solPlat.arriba, B = solPlat.abajo, k = (N.m.position.y - A.y) / (B.y - A.y), ax = A.x + (B.x - A.x) * k, az = A.z + (B.z - A.z) * k, luz = suave(10, 3, Math.hypot(N.m.position.x - ax, N.m.position.z - az));   /* (donde la toca el sol del hueco del techo, la niebla se aclara y brilla un poco) */
        if (N.c0 === undefined) { N.c0 = N.m.material.color.clone(); N.o0 = N.m.material.opacity; } N.m.material.color.copy(N.c0).lerp(_nieblaSol, luz * 0.85); N.m.material.opacity = N.o0 * (1 + 0.35 * luz); } } }   /* (la niebla del precipicio, a la deriva) */
  if (P.puentePil) for (const Q of P.puentePil) {   /* (las pilastras del puente: la onda las tumba hacia las vigas) */
    if (Q.t < 0 && ondaT >= 0 && Math.hypot(Q.x - pos.x, Q.z - pos.z) < 1 + ondaT * 14.5) { Q.t = 0; musica.rocas(0.5); const i = colisiones.indexOf(Q.col); if (i >= 0) colisiones.splice(i, 1); }
    if (Q.t >= 0 && Q.t < 1.6 + Q.d) { Q.t += dt; const k = clamp((Q.t - Q.d) / 1.4, 0, 1); Q.piv.rotation.x = -Math.PI / 2 * k * k;
      if (k >= 1 && !Q.tendida) { Q.tendida = true; musica.golpe(0.6); fx.nube(Q.x, Q.base + 0.4, Q.z - Q.r - Q.H * 0.6, 1.5, 12, 1.2); cascotes.romper(Q.x, Q.base + 0.8, Q.z - Q.r - Q.H * 0.4, { n: 7, tam: 0.26, abre: 1.2 }); for (let s = 0; s < Q.H; s += 0.7) colisiones.push({ x: Q.x, z: Q.z - Q.r - s, r: Q.r + 0.25, techo: Q.base + 2 * Q.r, plataforma: true, fija: true }); } } }
  const cerca = Math.hypot(pos.x - P.x, pos.z - P.z) < 90; solPlat.haz.visible = solPlat.motas.visible = cerca; solPlat.foco.intensity = cerca ? 0.6 : 0; if (!cerca) return;
  const a = solPlat.motas.geometry.attributes.position.array, base = P.techo ?? 37, t = nieblaLago.u.t.value;
  for (let i = 0; i < solPlat.N; i++) { const k = i * 3; a[k + 1] -= dt * (0.5 + (i % 5) * 0.12); a[k] += Math.sin(t * 0.7 + i) * 0.35 * dt; a[k + 2] += Math.cos(t * 0.5 + i * 1.3) * 0.3 * dt;
    if (a[k + 1] < base) { const an = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 9; a[k] = P.x + Math.cos(an) * r; a[k + 2] = P.z + Math.sin(an) * r; a[k + 1] = base + 20 + Math.random() * 2; } }
  solPlat.motas.geometry.attributes.position.needsUpdate = true;
}
function moverMurosYAspas(dt) {
  moverSolPlat(dt);
  _cuadroMuro++;
  for (const M of murosHielo) { const dM = Math.hypot(M.x - pos.x, M.z - pos.z);
    if (M.roto && !M.avisoTrozos && dM < 12 && estado === "juego" && M.trozos && M.trozos.some(q => q.userData.quieto && !q.userData.peq && !q.userData.empuja && penascos.some(P => P.g === q))) { M.avisoTrozos = true; rotular(tactil ? "Los bloques de hielo cierran el paso.\nRómpelos con otra onda: mantén ◇." : "Los bloques de hielo cierran el paso.\nRómpelos con otra onda: mantén E.", 5); }
    if (!M.roto && !M.avisado && dM < 9 && estado === "juego") { M.avisado = true; rotular(onda ? (tactil ? "Una pared de hielo.\nRómpela con la onda: mantén ◇." : "Una pared de hielo.\nRómpela con la onda: mantén E.") : "Una pared de hielo.", 5); }   /* (en cada pared) */
    if (!M.roto && M.m.visible && dM < 40) {   /* (palpita: una luz azulada que va y viene; y refleja un poco lo que tiene delante, al protagonista también) */
      const mats = M.mats || (M.mats = []); if (!mats.length) { M.m.traverse(o => { if (o.isMesh) { mats.push(o.material); o.material.roughness = 0.22; o.material.metalness = 0.15; } }); for (const m of mats) m.emissive.setRGB(0.06, 0.09, 0.13); }   /* (fija, sin latir: menos luz propia) */
      if (false && dM < 14 && _cuadroMuro % 4 === 0) { if (!_espejoMuro) { const rt = new THREE.WebGLCubeRenderTarget(128, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); _espejoMuro = new THREE.CubeCamera(0.3, 40, rt); }
        const lado = Math.sign(pos.z - M.z) || 1; _espejoMuro.position.set(M.x, pos.y + 1.2, M.z + lado * 1.2); M.m.visible = false; _espejoMuro.update(renderer, scene); M.m.visible = true; for (const m of mats) { if (m.envMap !== _espejoMuro.renderTarget.texture) { m.envMap = _espejoMuro.renderTarget.texture; m.needsUpdate = true; } } } }
    if (M.grieta) { const G = M.grieta; G.t += dt; G.d.material.opacity = 0.55 * Math.min(1, G.t * 3); M.m.position.x = M.x + Math.sin(G.t * 60) * 0.03 * Math.min(1, G.t * 2);   /* (se agrieta y tiembla, como el hielo del suelo) */
      if (G.t > 0.9) { scene.remove(G.d); M.grieta = null; M.m.position.x = M.x; caerMuro(M); } }
    if (M.trozos) { for (const q of M.trozos) { const U = q.userData; if (U.quieto) continue; const v = U.v;   /* (caen, rebotan un poco, ruedan y se quedan apoyados en el suelo) */
        U.t = (U.t || 0) + dt; v.y -= 9.8 * dt; q.position.addScaledVector(v, dt); q.rotation.x += U.w.x * dt; q.rotation.y += U.w.y * dt; q.rotation.z += U.w.z * dt;
        const bq = cajaReal(q), yS = alturaTerreno(q.position.x, q.position.z);
        if (bq.min.y < yS) { q.position.y += yS - bq.min.y; if (v.y < -1.5) { v.y = -v.y * 0.25; musica.golpe(0.15); } else v.y = 0; v.x *= 0.55; v.z *= 0.55; U.w.multiplyScalar(0.5); if (Math.hypot(v.x, v.y, v.z) < 0.25 && U.t > 1.5) { U.quieto = true; aPenasco(q, M); } } } } }
  if (!aspas.length) return;
  if (!aspas.ajustadas) { aspas.ajustadas = true; const t = PLATAFORMA7.techo ?? -Infinity; if (!PLATAFORMA7.rejilla) aspas.ajustadas = false; else if (t > -5) for (const A of aspas) { A.g.position.y += t - A.top; A.pil.position.y += t - A.top; A.top = t; } }   // (las vigas, a ras de la plataforma)
  for (const A of aspas) { const d = A.objetivo - A.ang; if (Math.abs(d) > 1e-4) { A.ang += clamp(d, -dt * 2.2, dt * 2.2); A.g.rotation.y = A.ang; } A.mat.emissive.setRGB(0, 0, 0); }
  { const manten = (teclas.has("KeyE") || teclas.has("KeyJ")) && giraAspas;   /* (la viga cercana gira mientras se mantiene la magia; al soltar, se queda; si queda casi alineada, encaja) */
    for (const A of aspas) { if (A.girando && manten && aspaCerca() === A) { A.objetivo = A.ang + dt * 1.2; if ((A.sonT = (A.sonT || 0) + dt) > 0.6) { A.sonT = 0; musica.rocas(0.18); } }
      else if (A.girando) { A.girando = false; const k = Math.round(A.ang / Math.PI); A.objetivo = Math.abs(A.ang - k * Math.PI) < 0.2 ? k * Math.PI : A.ang; } } }
  if (giraAspas && (estado === "juego" || estado === "empujando")) { const A = aspaCerca(); if (A) { espiralEn = _espAspa.set(A.x, A.top + 0.4, A.z); espiralTam = { r: 1.7, alto: 1.2 }; efectoEspiral = Math.max(efectoEspiral, 0.6); A.mat.emissive.setRGB(0.12, 0.16, 0.22).multiplyScalar(0.6 + 0.4 * Math.sin(reloj * 5)); } }
}
const _espAspa = new THREE.Vector3();
function aspaCerca() { let m = null, dm = 6.5; for (const A of aspas) { const d = Math.hypot(pos.x - A.x, pos.z - A.z); if (d < dm && !(dentroAspa(A, pos.x, pos.z) && Math.abs(pos.y - A.top) < 0.7)) { dm = d; m = A; } } return m; }   // (la más cercana, si no se está encima de ella)
const aspaAlineada = A => { const k = A.objetivo / Math.PI; return Math.abs(k - Math.round(k)) < 0.02; };   // (la viga, a lo largo del camino)
function escalarPaseantes() {   // se dibuja a escala en el borde de la niebla: lo tapa solo lo que se ve, no las colinas ya borradas por la niebla
  if (!paseantes) return; const c = camara.position;
  for (const P of paseantes) { if (!P.g || !P.g.visible || !P.real) continue; const dd = P.real.distanceTo(c), D = Math.min(dd, scene.fog.far + 0.5), k2 = D / dd;
    P.g.position.copy(P.real).sub(c).multiplyScalar(k2).add(c); P.g.scale.setScalar(P.esc * k2); P.uBase.value = P.g.position.y + (P.lejos ? 3 * k2 : 0);   /* (lejos: entre las columnas, las piernas del todo en la bruma hasta 3 m) */ P.uAlto.value = (P.alto || (P.grande ? 10 : 5)) * k2 * (P.grande ? 1.5 : 1); }   // (los grandes, más niebla en la parte baja)
}
function moverPaseantes(dt) {
  if (window.BLIZZARD_EDITOR) return;
  if (!paseantes) { if (!escenaLista) return; paseantes = PASEANTES.concat(siluetasEd).map(P => ({ ...P, g: null, t: Math.random() * 30 })); }   // (y los puestos con el editor)
  for (const P of paseantes) {
    // Una aparición por visita: al acercarse a su zona, cruza despacio de un lado a otro por delante (a unos 25-30 m,
    // siguiendo al jugador para no quedarse atrás en segundos) y se pierde en la niebla.
    const dz = P.ed ? Math.hypot(pos.x - P.ini.x, pos.z - P.ini.z) : Math.abs(pos.z - P.z);
    if (dz > 110) { P.hecho = false; P.activo = false; }   // (lejos: la próxima vez que se pase, vuelve a aparecer)
    if (P.ed) { if (!P.activo && !P.hecho && dz < 40) { let yP = null, L = 0; for (; L < 45; L += 1) { const x = P.ini.x + P.dir.x * L, z = P.ini.z + P.dir.z * L, y = alturaTerreno(x, z);   // (puesto con el editor: anda hacia donde mira, hasta toparse con algo alto)
          if (y >= -5) { if ((yP !== null && Math.abs(y - yP) > 1.5) || colisiones.some(c => !c.rampa && c.techo > y + 3 && Math.hypot(c.x - x, c.z - z) < c.r + 1)) break; yP = y; } }
        P.T = Math.max(4, L / P.v); P.hecho = true; P.activo = true; P.t = 0; P.tapado = 0; P.recto = true; } }
    else if (P.huellas) { if (!P.activo && !P.hecho && !tieneBaston && pos.z < -70 && pos.z > -98) { const H = huellasGigantes(), a = H[0], e = H[H.length - 1], dx = e.x - a.x, dz2 = e.z - a.z, L0 = Math.hypot(dx, dz2);
        let mejor = 0;   // (en medio, más allá de las huellas, alejándose de frente; las rocas bajas no cuentan: lo tapan un poco, como debe ser)
        const libre = (x, z, yP) => { const y = alturaTerreno(x, z); if (y < -5) return yP;   /* (la grieta: un gigante pasa por encima) */ if (yP !== null && Math.abs(y - yP) > 1.5) return null; if (PLATAFORMAS.some(Q => Math.hypot(x - Q.x, z - Q.z) < Q.r + 3) || ARCANOS.some(A => Math.hypot(x - A.x, z - A.z) < A.r + 1.5)) return null;
          return colisiones.some(c => !c.rampa && c.techo > y + 3 && Math.hypot(c.x - x, c.z - z) < c.r + 1.5) ? null : y; };
        let nota = -1e9;   // (ante la grieta hay poco sitio: mejor al otro lado; lo más de frente posible)
        for (const [ox, oz] of [[0, -110], [1, -110], [-1, -110], [0, -113]]) for (const da of [0, 0.12, -0.12, 0.25, -0.25]) { const d = { x: Math.sin(Math.PI + da), z: Math.cos(Math.PI + da) }, sx = caminoX(oz) + ox; let yP = null, L = 0; for (; L < 50; L += 1) { const y = libre(sx + d.x * L, oz + d.z * L, yP); if (y === null) break; yP = y; } const n = Math.min(L, 30) - 12 * Math.abs(da); if (L >= 12 && n > nota) { nota = n; mejor = L; P.dir = d; P.ini = { x: sx, z: oz }; } }
        mejor = Math.min(mejor, 45);
        P.T = (mejor - 2) / 2.1;   /* (más despacio: visible unos 2 s más) */ P.hecho = true; P.activo = P.T > 3; P.t = 0; P.tapado = 0; P.recto = true; } }
    else if (!P.activo && !P.hecho && dz < 40 && (!P.trasOnda || pos.z < PLATAFORMA6.z - PLATAFORMA6.r - 3)) {   /* (trasOnda: en cuanto se abren las pilastras y se pasa por encima) */ P.activo = true; P.hecho = true; P.t = 0; P.zA = pos.z - (P.lejos ? 42 : 30); P.zS = pos.z - (P.lejos ? 34 : 22); P.xS = (Math.random() - 0.5) * 3; P.tapado = 0;
      P.recto = P.lejos || !P.grande || !cruceLibre(P.zA, 2);
      if (P.lejos) { let mejorL = -1, mejorX = 0; for (let xs = -24; xs <= 24; xs += 2) { P.xS = xs; const L = rutaRecta(P, 80); if (L > mejorL + 2 || (L > mejorL - 2 && Math.abs(xs) < Math.abs(mejorX))) { mejorL = L; mejorX = xs; } } P.xS = mejorX; }   /* (lejos: el carril más libre entre las columnas, para no cruzar ninguna) */
      if (P.recto) { const v = P.grande ? 3.6 : 4.5, L = rutaRecta(P, v * (P.grande ? 22 : 10)); P.T = (L - 3) / v; if (P.T < 4) { P.activo = false; } } else P.T = 15; }   // (recto: solo el tramo libre; si es corto, no aparece)   // (con acantilados, rocas, simas o agua de por medio no cruza: anda recto por el camino)
    if (!P.activo) { if (P.g) P.g.visible = false; continue; }
    if (!P.g && !(P.grande ? gGolemGrande : gGolemAnim)) continue;   /* (aún bajándose: sale en cuanto llegue) */
    if (!P.g) { const GA = P.grande ? gGolemGrande : gGolemAnim, d = clonarConEsqueleto(GA.scene), t = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3());
      P.mat = new THREE.MeshBasicMaterial({ color: 0x777777, fog: false, skinning: true }); P.uBase = { value: 0 }; P.uAlto = { value: 1 }; P.uNiebla = { value: scene.fog.color };   // (opaco: sin solapes de transparencia)
      P.mat.onBeforeCompile = sh => { sh.uniforms.uBase = P.uBase; sh.uniforms.uAlto = P.uAlto; sh.uniforms.uNiebla = P.uNiebla;   // (las piernas se pierden en la bruma baja: no parece que floten)
        sh.vertexShader = "varying float vSilY;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vSilY = (modelMatrix * vec4(transformed, 1.0)).y;");
        sh.fragmentShader = "varying float vSilY; uniform float uBase, uAlto; uniform vec3 uNiebla;\n" + sh.fragmentShader.replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\n diffuseColor.rgb = mix(uNiebla, diffuseColor.rgb, smoothstep(uBase + uAlto * 0.05, uBase + uAlto * 0.55, vSilY));"); };   /* (las piernas se funden con el color de la niebla, sin transparencia: todo el perfil del mismo tono) */
      d.traverse(o => { if (o.isMesh) { o.material = P.mat; o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } });
      P.g = new THREE.Group(); P.g.add(d); P.esc = P.escEd || (P.grande ? 10 : 5) / Math.max(t.y, 0.001); P.alto = t.y * P.esc; P.g.scale.setScalar(P.esc); scene.add(P.g);
      P.mix = new THREE.AnimationMixer(d); const clip = GA.animations.find(a => /Walk/i.test(a.name)) || GA.animations[0], A = P.mix.clipAction(clip); A.timeScale = P.grande ? 1.15 : 1.9; A.play(); }
    // Grandes: cruzan de lado a lado por delante (a unos 30 m), muy despacio: pasan por el centro de la imagen (también en el móvil).
    // Pequeños: aparecen en medio de la imagen, sobre el camino (a unos 22 m), y se alejan hasta perderse en la niebla o tras una roca.
    const T = P.T; P.t += dt; if (P.t >= T) { P.activo = false; P.g.visible = false; continue; }
    let x, z; if (P.ed) { x = P.ini.x + P.dir.x * P.v * P.t; z = P.ini.z + P.dir.z * P.v * P.t; }
    else if (P.huellas) { x = P.ini.x + P.dir.x * 2.1 * P.t; z = P.ini.z + P.dir.z * 2.1 * P.t; }
    else if (!P.recto) { P.zA = lerp(P.zA, pos.z - 30, 1 - Math.exp(-dt * 0.6)); z = P.zA; x = caminoX(z) + lerp(P.lado * 18, -P.lado * 18, P.t / T); }
    else { z = P.zS - (P.grande ? 3.6 : 4.5) * P.t; x = caminoX(z) + P.xS; }
    { const yS = alturaTerreno(x, z); if (P.tapado > 0 || colisiones.some(c => !c.rampa && c.techo > yS + (P.lejos ? 3 : 2) && Math.hypot(c.x - x, c.z - z) < c.r + (P.lejos ? 1.2 : 0.6))) P.tapado += dt; }   // (si se topa con una roca, se pierde tras ella: no la atraviesa)
    const dj = Math.hypot(x - pos.x, z - pos.z);
    const op = Math.min(1, P.t / 2.5, (T - P.t) / 2.5) * suave(10, 16, dj) * (1 - (P.huellas || P.lejos ? suave(30, 62, dj) : suave(16, 46, dj))) * (1 - (P.lejos ? suave(52, 62, dj) : suave(34, 44, dj))) * (1 - Math.min(1, P.tapado * 2));   // (aparece y se va en la niebla; nunca a menos de 10 m)
    P.g.visible = op > 0.02; if (!P.g.visible) continue;
    { const rp = P.grande ? 1.6 : 0.8, alturaEn = (xx, zz) => { const h = Math.max(alturaSuelo(xx, zz), alturaSuelo(xx + rp, zz), alturaSuelo(xx - rp, zz), alturaSuelo(xx, zz + rp), alturaSuelo(xx, zz - rp)); return h < -5 ? null : h; };
      if (P.t <= dt * 1.01 || P.yS === undefined) P.yS = alturaEn(x, z) ?? pos.y - 0.6;   // (al aparecer, su altura)
      const yN = alturaEn(x, z); if (yN !== null) P.yS += clamp(yN - P.yS, -dt * 1.2, dt * 1.2);   // (luego la sigue despacio, como mucho 1,2 m/s: nunca de golpe)
      P.real = (P.real || new THREE.Vector3()).set(x, P.yS - 0.15, z); P.g.position.copy(P.real); }
    // (la escala hacia el borde de la niebla se aplica justo antes de dibujar, con la cámara ya colocada: escalarPaseantes)
    P.g.rotation.y = P.huellas || P.ed ? Math.atan2(P.dir.x, P.dir.z) : P.recto ? Math.PI : P.lado > 0 ? -Math.PI / 2 : Math.PI / 2;   // (mira hacia donde anda)
    P.mix.update(dt);   // (anda de verdad: sus pasos van con lo que avanza)
    P.mat.color.copy(scene.fog.color).lerp(_siluetaG, (P.ed ? 0.45 * P.tono : P.huellas ? 0.27 : P.grande ? 0.2 : 0.23) * op);   // (el de las huellas, más presente)   // (no transparente: al alejarse se aclara hacia el tono de la niebla y se pierde en ella)
  }
}
// Golems esfera: al acercarse Blizzard (por delante de ellos), cruzan rodando en diagonal a unos 5 m por delante,
// dejan surco en la nieve acumulada y se pierden: no vuelven a aparecer.
const _ejeE = new THREE.Vector3(), _qE = new THREE.Quaternion();
const esferaPalida = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), 0.7);"); };   // (desaturada)
// Su surco en la nieve: una franja continua del tono de las huellas, de bordes suaves y grosor cambiante (se queda).
const matSurcoE = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 4; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, "#000"); g.addColorStop(0.22, "#666"); g.addColorStop(0.5, "#fff"); g.addColorStop(0.78, "#666"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 64, 4);
  return new THREE.MeshBasicMaterial({ color: "#5f7192", alphaMap: new THREE.CanvasTexture(c), transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); })();
function surcoEsfera(E) {
  if (!E.surco) { const N = 200, geo = new THREE.BufferGeometry(), ix = []; geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3)); const uv = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) uv.set([0, i * 0.1, 1, i * 0.1], i * 4); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setIndex(ix); geo.setDrawRange(0, 0);
    const m = new THREE.Mesh(geo, matSurcoE); m.frustumCulled = false; m.renderOrder = 2; m.raycast = () => {}; scene.add(m); E.surco = { m, n: 0, N, fase: Math.random() * 6 }; }
  const S = E.surco; if (S.n >= S.N) return; const g = E.g, x = g.position.x, z = g.position.z, y = alturaTerreno(x, z) + 0.035, s = S.n * 0.3;
  const w = E.R * (0.62 + 0.22 * Math.sin(s * 0.9 + S.fase) + 0.12 * Math.sin(s * 2.3 + S.fase * 2)) * Math.min(1, (S.n + 1) / 4), px = -E.dir.z * w, pz = E.dir.x * w;   // (grosor que va cambiando)
  S.m.geometry.attributes.position.array.set([x + px, y, z + pz, x - px, y, z - pz], S.n * 6); S.m.geometry.attributes.position.needsUpdate = true; S.n++;
  if (S.n > 1) S.m.geometry.setDrawRange(0, (S.n - 1) * 6);
}
// Material de los golems esfera: la piedra de las rocas que se colocan, proyectada desde los tres ejes (uniforme, sin
// costuras del modelo), y una capa de nieve encima, en su lado de arriba al aparecer; al rodar gira con ella y se suelta.
let _texNieveE = null, _texPiedraE = null;
function materialEsfera(o, uNieve) {
  const m = kitRocas[1].material.clone(); if (!_texPiedraE) { _texPiedraE = new THREE.TextureLoader().load("texturas/piedra.jpg"); _texPiedraE.wrapS = _texPiedraE.wrapT = THREE.RepeatWrapping; } m.map = _texPiedraE; m.color.setRGB(0.82, 0.85, 0.9);   /* (piedra lisa: la textura de las rocas trae nieve pintada) */ m.transparent = false; m.opacity = 1; m.normalMap = null; m.roughnessMap = null; m.metalnessMap = null; m.aoMap = null;
  if (!_texNieveE) { _texNieveE = new THREE.TextureLoader().load("texturas/nieve.jpg"); _texNieveE.wrapS = _texNieveE.wrapT = THREE.RepeatWrapping; }
  o.geometry.computeBoundingSphere(); const rL = o.geometry.boundingSphere.radius || 1, cL = o.geometry.boundingSphere.center.clone();
  const arriba = new THREE.Vector3(0, 1, 0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize();
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uNieveE: uNieve, uNieveTex: { value: _texNieveE }, uArribaE: { value: arriba }, uCentroE: { value: cL }, uEscE: { value: 0.7 / rL }, uTonoE: { value: new THREE.Color(TONO_NIEVE) } });
    sh.vertexShader = "varying vec3 vObjP;\nvarying vec3 vObjN;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vObjP = position; vObjN = objectNormal;");
    sh.fragmentShader = "uniform float uNieveE;\nuniform sampler2D uNieveTex;\nuniform vec3 uArribaE;\nuniform vec3 uCentroE;\nuniform float uEscE;\nuniform vec3 uTonoE;\nvarying vec3 vObjP;\nvarying vec3 vObjN;\n" + sh.fragmentShader.replace("#include <map_fragment>", `
      vec3 nO = normalize(vObjN), q = (vObjP - uCentroE) * uEscE, tw = pow(abs(nO), vec3(4.0)); tw /= tw.x + tw.y + tw.z;
      vec4 tri = texture2D(map, q.yz) * tw.x + texture2D(map, q.xz) * tw.y + texture2D(map, q.xy) * tw.z;
      diffuseColor *= mapTexelToLinear(tri);
      float grano = texture2D(uNieveTex, q.xz * 2.3 + q.y).r;
      float cubre = smoothstep(0.5, 0.78, dot(nO, normalize(uArribaE)) + (grano - 0.5) * 0.45) * uNieveE;
      diffuseColor.rgb = mix(diffuseColor.rgb, uTonoE * texture2D(uNieveTex, q.xz * 0.6).rgb * 0.97, cubre * 0.98);`);
  };
  m.customProgramCacheKey = () => "esferaRoca";
  return m;
}
let esferasRepartidas = false;
function recorridoLibre(E, d, maxL) {   // metros que puede rodar en esa dirección sin chocar con nada, sin simas ni escalones bruscos
  let x = E.g.position.x, z = E.g.position.z, y = alturaSuelo(x, z), L = 0; const cercaR = colisiones.filter(c => c !== E.col && !c.rampa && Math.hypot(c.x - x, c.z - z) < maxL + c.r + 3);   /* (solo las de alrededor: con recorridos largos, mirarlas todas costaba mucho) */
  while (L < maxL) { const nx = x + d.x * 0.3, nz = z + d.z * 0.3, ny = alturaSuelo(nx, nz);
    if (ny < -5 || Math.abs(ny - y) > 0.3 || PLATAFORMAS.some(Q => Math.hypot(nx - Q.x, nz - Q.z) < Q.r + 3 + E.R) || ARCANOS.some(A => Math.hypot(nx - A.x, nz - A.z) < A.r + E.R)) break;   // (ni simas, ni escalones, ni los santuarios con su aro)
    if (cercaR.some(c => c.techo > ny + 0.3 && Math.hypot(c.x - nx, c.z - nz) < c.r + E.R * 1.2 + 0.15)) break;
    x = nx; z = nz; y = ny; L += 0.3; }
  return L;
}
function repartirEsferas() {   // unas 6 por tramo entre santuarios, a un lado del camino y en zonas abiertas (además de las puestas en el editor)
  const rE = generador(9393);
  const abierto = (x, z, yC, rr) => { const y = alturaSuelo(x, z); if (y < -5 || Math.abs(y - yC) > 1.6) return false;
    if (ARENAS.some(A => Math.abs(z - A.z) < A.largo / 2 + 2)) return false;
    for (let a = 0; a < 8; a++) { const xx = x + Math.cos(a * 0.785) * rr, zz = z + Math.sin(a * 0.785) * rr; if (alturaSuelo(xx, zz) < -5 || Math.abs(alturaSuelo(xx, zz) - y) > 1.2) return false; }   // (llano alrededor, sin simas)
    return !colisiones.some(c => !c.rampa && c.techo > y + 0.5 && Math.hypot(c.x - x, c.z - z) < c.r + rr * 0.6 + 0.6); };
  tramosChispas().forEach(([zA, zB], k) => {
    const paso = (zA - zB) / 6;
    for (let i = 0; i < 6; i++) {
      for (let t = 0; t < 40; t++) { const ancho = t < 20, z = zA - paso * (i + 0.5) + (rE() - 0.5) * paso * 0.8, lado = (i + k + t) % 2 ? 1 : -1, cx = caminoX(z), x = cx + lado * (ancho ? 5 + rE() * 5 : 3 + rE() * 2.5), yC = alturaSuelo(cx, z);   /* (si no hay sitio, algo más cerca del camino) */
        if (yC < -5 || z < HIELO.desde + 25 || !abierto(x, z, yC, ancho ? 3 : 1.8)) continue;   /* (en la zona de hielo, ninguna) */
        crearPiezaEd({ id: "esf" + k + "_" + i, tipo: "objeto", modelo: "gltf:roca_brillante", p: [x, alturaSuelo(x, z) - 0.2, z], r: [0, rE() * 360, -30], s: [0.698, 0.698, 0.698] });
        break; }
    } });
  // Nieve acumulada donde ruedan: unos montones desde cada bola hacia el camino (por donde cruzan), para que dejen su surco hundido.
  for (const E of esferasEd) { const x0 = E.g.position.x, z0 = E.g.position.z, cx = caminoX(z0), s = Math.abs(cx - x0) > 0.8 ? Math.sign(cx - x0) : (rE() < 0.5 ? 1 : -1);
    for (const k of [2.6, 5.8, 9]) { const x = x0 + s * k + (rE() - 0.5), z = z0 - k * 0.5 + (rE() - 0.5); if (alturaSuelo(x, z) < -5) continue; ventisquero(x, z, 4.8 + rE() * 1.6, 4.8 + rE() * 1.6, 0.3 + rE() * 0.15, null, true); } }
}
function moverEsferas(dt) {
  if (!esferasRepartidas && escenaLista && !window.BLIZZARD_EDITOR) { esferasRepartidas = true; repartirEsferas(); }
  let son = 0;
  for (const E of esferasEd) {
    if (E.estado === 5) { E.t += dt; E.vy = (E.vy || 0) + dt * 18; E.g.position.y -= E.vy * dt; E.g.rotation.x += dt * 2; if (E.t > 2.5) { E.estado = 2; E.g.visible = false; } continue; }   /* (cae al pozo) */
    if (E.estado === 4) { E.t += dt; const g = E.g; g.position.y -= dt * E.R * 1.3; g.scale.multiplyScalar(1 - dt * 0.6); if (E.t > 1.6) { E.estado = 2; g.visible = false; } continue; }
    if (E.estado >= 2) continue; const g = E.g;
    if (E.estado === 0) {
      const dzJ = pos.z - g.position.z, dJ = Math.hypot(g.position.x - pos.x, dzJ); if (rescate || ((dzJ > 6.5 || dzJ < 3.5 || Math.abs(g.position.x - pos.x) > 24) && dJ > 6)) continue;   /* (cuando queda a unos 5 m por delante) */   // (cuando queda unos 5-8 m por delante, o si Blizzard se acerca por donde sea)
      const cx = caminoX(g.position.z), lado = g.position.x - cx > 0.5 ? 1 : g.position.x - cx < -0.5 ? -1 : (Math.random() < 0.5 ? 1 : -1);
      // Nunca atraviesa nada: prueba varias diagonales hacia el otro lado y se queda con la de recorrido libre más largo.
      const quiere = Math.abs(g.position.x - cx) * (lado * (g.position.x - cx) > 0 ? 1 : -1) + 14, base = Math.atan2(-0.62, -lado);
      // Siempre se aleja de Blizzard: de 16 direcciones, la libre que más lo aleje (mejor la diagonal por delante).
      const ax = g.position.x - pos.x, az = g.position.z - pos.z, aL = Math.hypot(ax, az) || 1; let mejor = null, dM = 0, sM = -1e9;
      for (let q = 0; q < 16; q++) { const a = base + q * Math.PI / 8, d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), lejos = (d.x * ax + d.z * az) / aL; if (lejos < 0.2) continue;
        const L = recorridoLibre(E, d, 48); if (L < 6) continue; const sc = Math.min(L, 48) * 0.6 + 9 * lejos + 3 * Math.cos(q * Math.PI / 8);   /* (recorridos largos, alejándose de Blizzard) */ if (sc > sM) { sM = sc; dM = L; mejor = d; } }
      if (!mejor) { E.estado = 4; E.t = 0; const k = colisiones.indexOf(E.col); if (k >= 0) colisiones.splice(k, 1); continue; }   // (sin salida: se hunde en la nieve y desaparece)
      { g.updateMatrixWorld(true); const cW = cajaReal(g).getCenter(new THREE.Vector3()), cL = cW.clone().applyMatrix4(new THREE.Matrix4().copy(g.matrixWorld).invert());   // (gira sobre su centro: sobre la base daba botes)
        g.children.forEach(ch => ch.position.sub(cL)); g.position.copy(cW); g.updateMatrixWorld(true); E.y0 = g.position.y - alturaSuelo(g.position.x, g.position.z); }
      E.dir = mejor; E.largo = dM; E.recorrido = 0; E.estado = 1; E.t = 0; E.v = 4.5 + Math.random() * 1.5; E.va = 0; E.y = g.position.y; E.son2 = false;
      const k = colisiones.indexOf(E.col); if (k >= 0) colisiones.splice(k, 1); musica.rocas(0.28);
    }
    E.t += dt; if (E.uNieve && E.t > E.retraso) E.uNieve.value = Math.max(0, E.uNieve.value - dt * 0.8);   /* (al rodar, la nieve se le va soltando) */ if (!E.son2 && E.t > E.retraso + 1.1) { E.son2 = true; musica.rocas(0.13); }   // (un segundo golpe, más suave: ya se alejan)
    if (E.t < E.retraso) continue;
    { const dj0 = Math.hypot(g.position.x - pos.x, g.position.z - pos.z); E.va = Math.min(E.v * (dj0 < 4 ? 1.6 : 1), E.va + dt * (dj0 < 4 ? 7 : 3.5)); }   // (arranca poco a poco; si Blizzard la alcanza, acelera: nunca se deja tocar)
    const paso = Math.min(E.va * dt, E.largo - E.recorrido); E.recorrido += paso;
    { const a = E.curva * paso / 3, ca = Math.cos(a), sa = Math.sin(a), dx = E.dir.x * ca - E.dir.z * sa; E.dir.z = E.dir.x * sa + E.dir.z * ca; E.dir.x = dx; }   // (nunca recta: siempre va girando un poco)
    { const nx = g.position.x + E.dir.x * (paso + E.R), nz = g.position.z + E.dir.z * (paso + E.R), ny = alturaSuelo(nx, nz);   // (si la curva la lleva contra algo, se hunde en la nieve)
      if (enPozoHex(g.position.x + E.dir.x * paso, g.position.z + E.dir.z * paso, -E.R * 0.2)) { E.estado = 5; E.t = 0; E.vy = 0; musica.rocas(0.3); continue; }   /* (al llegar a un pozo, cae dentro) */
      if (ny < -5 || Math.abs(ny - alturaSuelo(g.position.x, g.position.z)) > 0.4 || PLATAFORMAS.some(Q => Math.hypot(nx - Q.x, nz - Q.z) < Q.r + 3 + E.R) || ARCANOS.some(A => Math.hypot(nx - A.x, nz - A.z) < A.r + E.R) || colisiones.some(c => !c.rampa && c.techo > ny + 0.3 && Math.hypot(c.x - nx, c.z - nz) < c.r + E.R * 0.9)) { E.estado = 4; E.t = 0; continue; } }
    g.position.x += E.dir.x * paso; g.position.z += E.dir.z * paso;
    { const sup = alturaSuelo(g.position.x, g.position.z) + E.y0; E.y = Math.max(lerp(E.y, sup, 1 - Math.exp(-dt * 3)), sup - 0.04); g.position.y = E.y; }   // (la altura, suavizada, pero nunca por debajo del suelo: no se mete en las cuestas)
    _ejeE.set(E.dir.z, 0, -E.dir.x); g.quaternion.premultiply(_qE.setFromAxisAngle(_ejeE, paso / Math.max(E.R, 0.2)));   // (rueda hacia donde va)
    if ((E.surcoD = (E.surcoD || 0) + paso) > 0.3) { E.surcoD = 0; surcoEsfera(E); }   // (surco continuo también en la nieve normal)
    if ((E.huella += paso) > 0.4) { E.huella = 0; hundirNieve(g.position.x, g.position.z, E.R * 0.9); }   // (su surco en la nieve acumulada: tan ancho como la esfera)
    const dj = Math.hypot(g.position.x - pos.x, g.position.z - pos.z); son = Math.max(son, clamp(1 - dj / 25, 0, 1));
    const fin = E.largo - E.recorrido; if (fin < 4) g.scale.setScalar(g.scale.x * (1 - dt * 1.5));   // (al final se pierde en la niebla)
    if (fin <= 0.01) { E.estado = 2; g.visible = false; }
  }
  musica.bucle("esferas", son * son * 0.28, 1);   // (rodar continuo y suave)
}
function crearPiezaEd(it) {
  if (it.tipo === "trazo") { const g = new THREE.Group(); crearTrazoEd(it, g); g.position.fromArray(it.p || [0, 0, 0]); g.userData.trazo = true; scene.add(g); g.updateMatrixWorld(true); return { g, col: null }; }
  if (it.tipo === "chispa") {   // una chispa del recorrido, movida u oculta: en el juego, solo cambia su sitio
    chispaEd.set(it.id, it); aplicarChispaEd(it); if (!window.BLIZZARD_EDITOR) return { g: null };
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: it.oculto ? 0.25 : 0.95, fog: false })),
      halo = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: it.oculto ? 0.06 : 0.22, depthWrite: false, fog: false }));
    g.add(m, halo); g.position.fromArray(it.p || [0, 0, 0]); g.userData.chispa = true; scene.add(g); g.updateMatrixWorld(true); return { g, col: null };
  }
  const g = new THREE.Group(), p = it.p || [0, 0, 0];
  if (it.tipo === "niebla") {   // capas de niebla apiladas, de borde suave
    const n = 10, alto = it.alto || 1.5, radio = it.radio || 8, d = it.densidad ?? 0.5;
    mapaNieblaSucio = true;   // (va en el mapa de la niebla; aquí, solo su marca en el editor)
    if (window.BLIZZARD_EDITOR) { const m = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, alto, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.y = alto / 2; g.add(m); }
    g.position.fromArray(p); g.userData.niebla = true;
  } else if (it.tipo === "nota") {
    if (!window.BLIZZARD_EDITOR) return { g: null };
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), new THREE.MeshBasicMaterial({ color: 0xffb020 })), bola = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffb020 }));
    palo.position.y = 1.2; bola.position.y = 2.6; g.add(palo, bola); g.position.fromArray(p);
  } else {
    const [k, nombre, i] = (it.modelo || "").split(":");
    if (k === "kit" && KITS[nombre] && KITS[nombre][+i]) { const P = KITS[nombre][+i], m = new THREE.Mesh(P.geo, it.nieve ? nieveFina : P.material); m.position.copy(P.desplaza); m.castShadow = m.receiveShadow = true; g.add(m); }
    else if (k === "silueta" && !window.BLIZZARD_EDITOR && p[2] < -1650 && p[2] > -1790) { golemsPozos.push({ x0: (() => { const xm = lerp(p[0], caminoX(p[2]), 0.55); return enPozoHex(xm, p[2]) || golemChoca(xm, p[2]) ? p[0] : xm; })(), z0: p[2], ry: (it.r || [0, 0, 0])[1] * Math.PI / 180 }); return { g: null }; }   /* (en la zona de pozos, las siluetas son gólems de verdad) */
    else if (k === "silueta" && !window.BLIZZARD_EDITOR) {   // golem silueta (editor): en el juego no es una pieza, sino un paseante en la niebla
      const ry = (it.r || [0, 0, 0])[1] * Math.PI / 180, grande = nombre !== "mediano";
      siluetasEd.push({ ed: true, grande, ini: { x: p[0], z: p[2] }, dir: { x: Math.sin(ry), z: Math.cos(ry) }, escEd: (it.s || [1, 1, 1])[1], tono: it.mat && it.mat.opac != null ? it.mat.opac : 0.5, v: grande ? 2.6 : 4.5, z: p[2] });
      return { g: null };
    }
    else if (k === "silueta") {   // en el editor: el golem quieto y una flecha hacia donde andará
      const GA = nombre === "mediano" ? gGolemAnim : gGolemGrande, d = clonarConEsqueleto(GA.scene); d.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); g.add(d);
      const mix = new THREE.AnimationMixer(d), idle = GA.animations.find(a => /Idle/i.test(a.name)) || GA.animations[0]; mix.clipAction(idle).play(); mix.update(0.01);
      const t = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3()), fl = new THREE.Mesh(new THREE.ConeGeometry(t.y * 0.12, t.y * 0.4, 12), new THREE.MeshBasicMaterial({ color: 0x3b82f6, depthTest: false, transparent: true, opacity: 0.85 }));
      fl.rotation.x = Math.PI / 2; fl.position.set(0, t.y * 0.15, t.y * 0.7); fl.renderOrder = 999; g.add(fl);
    }
    else if (k === "gltf" && (nombre === "golem" || nombre === "golem_grande")) { const GA = nombre === "golem" ? gGolemAnim : gGolemGrande; if (!GA) return { g: null };   // el golem: con su esqueleto y sus animaciones; anda de un lado a otro y empuja
      const d = clonarConEsqueleto(GA.scene); d.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); g.add(d);
      const mix = new THREE.AnimationMixer(d), clip = GA.animations.find(a => /Walk/i.test(a.name)) || GA.animations[0], idle = GA.animations.find(a => /Idle/i.test(a.name));
      const andar = mix.clipAction(clip); andar.play(); if (window.BLIZZARD_EDITOR && idle) { andar.stop(); mix.clipAction(idle).play(); } mix.update(0.01);
      g.userData.golem = { mix, andar };
    }
    else if (k === "gltf" && MODELOS[nombre]) { const d = MODELOS[nombre].scene.clone(); d.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (it.nieve) { o.material = o.material.clone(); o.material.onBeforeCompile = nieveFina.onBeforeCompile; } } }); g.add(d); }
    else return { g: null };
    if (HIELOS_ED.has(nombre)) hieloClaroEd(g, it);
    aplicarMatEd(g, it);
    g.position.fromArray(p); const r = it.r || [0, 0, 0]; g.rotation.set(r[0] * Math.PI / 180, r[1] * Math.PI / 180, r[2] * Math.PI / 180); g.scale.fromArray(it.s || [1, 1, 1]);
  }
  scene.add(g); g.updateMatrixWorld(true);
  let col = null; const rueda = it.rodar && !window.BLIZZARD_EDITOR;
  if (rueda) { const bb = cajaReal(g), off = (bb.min.y + bb.max.y) / 2 - g.position.y; g.position.y += off; g.children.forEach(ch => ch.position.y -= off / g.scale.y); g.updateMatrixWorld(true); }   /* (gira sobre su centro) */
  let cols = null;
  alargarHexagono(it, g); recortarPozo(g); if (!window.BLIZZARD_EDITOR) pasoDelEditor(it, g);
  if (it.modelo === "gltf:plataforma_flotante" && !PLATAFORMA7.obj && Math.hypot(g.position.x - PLATAFORMA7.x, g.position.z - PLATAFORMA7.z) < 20) { usarPlataforma7(g); return { g, col: null }; }   /* (la del santuario 7: se anda por ella como por las otras plataformas) */
  if ((it.golemEsfera || it.modelo === "gltf:roca_brillante") && !window.BLIZZARD_EDITOR) {   /* (todas las rocas brillantes son golems esfera) */   // golem esfera: quieto hasta que llega Blizzard; entonces cruza rodando por delante y no vuelve
    const b = cajaReal(g), t = b.getSize(new THREE.Vector3()), R = Math.max(t.x, t.z) / 2; col = { x: g.position.x, z: g.position.z, r: R * 0.9, techo: b.max.y }; colisiones.push(col);
    const uNieve = { value: 0 };   /* (sin nieve: solo la piedra) */ g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh) o.material = materialEsfera(o, uNieve); });   /* (la piedra de las rocas, uniforme) */
    esferasEd.push({ g, col, R, uNieve, y0: g.position.y - alturaTerreno(g.position.x, g.position.z), estado: 0, t: 0, retraso: Math.random() * 0.7, huella: 0, curva: (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.16) });
    return { g, col };
  }
  if (g.userData.golem) {   // (su choque va con él: lo mueve el bucle de los golems)
    const b = cajaReal(g), t = b.getSize(new THREE.Vector3()); col = { x: g.position.x, z: g.position.z, r: Math.max(t.x, t.z) * 0.34, techo: b.max.y }; colisiones.push(col);
    if (!window.BLIZZARD_EDITOR) golemsEd.push({ g, col, x0: g.position.x, z0: g.position.z, giro0: g.rotation.y, t: Math.random() * 6, mira: g.rotation.y, golpeT: 0 });
    return { g, col };
  }
  if (it.tipo !== "niebla" && it.tipo !== "nota" && it.colision !== false) { const b = cajaReal(g), t = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); col = { x: c.x, z: c.z, r: Math.min(t.x, t.z) * 0.45, techo: b.max.y };
    // Las piezas alargadas y giradas (un trozo de acantilado): su caja en el mundo es casi cuadrada y un solo círculo
    // tapaba el paso; se mide la pieza sin su giro y se ponen círculos a lo largo de su eje mayor.
    if (!rueda) { const ry = g.rotation.y; g.rotation.y = 0; g.updateMatrixWorld(true); const b0 = cajaReal(g), t0 = b0.getSize(new THREE.Vector3()), c0 = b0.getCenter(new THREE.Vector3()).sub(g.position); g.rotation.y = ry; g.updateMatrixWorld(true);
      const largo = Math.max(t0.x, t0.z), ancho = Math.min(t0.x, t0.z);
      if (ancho < largo * 0.6) { const ex = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry)), ez = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), cen = g.position.clone().add(ex.clone().multiplyScalar(c0.x)).add(ez.clone().multiplyScalar(c0.z)), eje = t0.x >= t0.z ? ex : ez, r = ancho * 0.38, n = Math.max(2, Math.ceil((largo - 2 * r) / (r * 1.2)) + 1);
        cols = []; for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) - 0.5 : 0, q = cen.clone().addScaledVector(eje, f * (largo - 2 * r)); cols.push({ x: q.x, z: q.z, r, techo: b.max.y }); }
        col = cols[0]; } }
    const porForma = FORMA_ED.has((it.modelo || "").split(":")[1]);   /* (y las piezas muy grandes: un solo círculo tapaba sus pasos) */
    if ((porForma || Math.max(t.x, t.z) > 16) && !rueda) { const y0 = Math.max(p[1], alturaSuelo(p[0], p[2])), cf = colisionPorForma(g, y0 + 1.1, y0 + 2.0, b.max.y, porForma ? 0.4 : 1.0); if (cf.length) { cols = cf; col = cf[0]; } { cols = cols || (col ? [col] : []); col = col || null; cols.push({ x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, r: Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2, techo: b.max.y, obj: g, soloSuelo: true }); if (porForma) g.traverse(m => { if (m.isMesh) m.material.side = THREE.DoubleSide; }); if (!col) col = cols[0]; } }   /* (por las dos caras: el bloque volcado, con el hueco arriba, se ve cerrado y se pisa) */   /* (y se puede pisar por encima: su superficie real, con un rayo) */   // (con cueva o arco: se choca con su forma real, y se puede pasar por dentro)
    if (!rueda && b.min.y > Math.max(alturaSuelo(g.position.x, g.position.z), alturaSuelo(b.min.x, b.min.z), alturaSuelo(b.max.x, b.min.z), alturaSuelo(b.min.x, b.max.z), alturaSuelo(b.max.x, b.max.z)) + 1.5) for (const c of (cols || [col])) if (c) c.bajo = b.min.y;   /* (lo que cuelga, como los icebergs del techo de la cueva: por debajo se pasa) */
    if (!window.BLIZZARD_EDITOR && it.modelo === "gltf:escalinata") { cols = []; col = null; }
    if (!window.BLIZZARD_EDITOR && /^gltf:(puente_grande|escalera_ruina)$/.test(it.modelo || "") && cols) { cols = cols.filter(c => c.soloSuelo); col = cols[0] || null; }   /* (los puentes: se pisa su superficie real; los círculos de su eje, con el techo de su punto más alto, cerraban el paso al subir) */   /* (la escalinata: sin paredes; se sube por su rampa, ver pasoDelEditor) */
    for (const c of (cols || [col])) if (c) c.de = it.id;   /* (de qué pieza es: para saber qué cierra un paso) */
    if (cols) colisiones.push(...cols); else colisiones.push(col); if (rueda) rodantesEd.push({ g, col, x0: g.position.x, cx: caminoX(g.position.z), R: t.y / 2, fase: rodantesEd.length * 1.7, x: g.position.x }); }   /* (las ruedas que rueden: cruzan el paso de lado a lado) */
  return { g, col, cols };
}
// Piezas que ya estaban en el mundo: se reconocen por su forma (vértices) y el centro de su caja; se mueven con
// un pivote en ese centro, y sus choques se desplazan con ellas.
// La caja de verdad: las piezas de los kits comparten los vértices de todo su modelo y solo dibujan los suyos.
const _vCR = new THREE.Vector3(), _bCR = new THREE.Box3();
function cajaReal(o) { o.updateMatrixWorld(true); const b = new THREE.Box3();
  o.traverse(m => { if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return; const g = m.geometry, P = g.attributes.position;
    if (m.isInstancedMesh) { b.union(_bCR.setFromObject(m)); return; }
    if (g.index && g.index.count < P.count * 3) { const ix = g.index.array, paso = Math.max(1, Math.floor(ix.length / 4000)); for (let i = 0; i < ix.length; i += paso) b.expandByPoint(_vCR.fromBufferAttribute(P, ix[i]).applyMatrix4(m.matrixWorld)); }
    else { if (!g.boundingBox) g.computeBoundingBox(); b.union(_bCR.copy(g.boundingBox).applyMatrix4(m.matrixWorld)); } });
  return b; }
const firmaDe = o => { let n = 0; o.traverse(m => { if (m.geometry && m.geometry.attributes && m.geometry.attributes.position) n += m.geometry.userData.nFirma || (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count); }); const b = cajaReal(o), c = b.getCenter(new THREE.Vector3()); return { n, c: c.toArray().map(v => +v.toFixed(1)) }; };
const pivotesEd = new Map(); let indiceMundo = null;
// Las unidades que se pueden tocar: cada objeto suelto; dentro de un grupo grande, sus piezas; y en las mallas
// instanciadas, cada copia (malla + índice).
const _tCR = new THREE.Vector3(), _mI = new THREE.Matrix4(), _mI2 = new THREE.Matrix4();
let unidadesCache = null;
function unidadesMundo() {
  if (unidadesCache) return unidadesCache; const L = [];
  const ver = (o, prof) => { if (o.isLight || o.isCamera || o.isPoints || o.isSprite || o.userData.pivoteEd) return;
    if (o.isInstancedMesh) { L.push(o); return; }
    const hijos = o.children.filter(c => !c.isLight);
    if (prof < 3 && hijos.length > 1 && !o.isMesh && Math.max(...cajaReal(o).getSize(_tCR).toArray()) > 30) { hijos.forEach(c => ver(c, prof + 1)); return; }
    L.push(o); };
  scene.children.forEach(o => ver(o, 0)); return (unidadesCache = L);
}
const cuentaGeo = g => g.userData.nFirma ? g.userData.nFirma : g.index ? g.index.count : g.attributes.position.count;
function cajaInstancia(m, i) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.getMatrixAt(i, _mI); return new THREE.Box3().copy(m.geometry.boundingBox).applyMatrix4(_mI2.multiplyMatrices(m.matrixWorld, _mI)); }
const firmaInstancia = (m, i) => ({ inst: true, n: cuentaGeo(m.geometry), c: cajaInstancia(m, i).getCenter(new THREE.Vector3()).toArray().map(v => +v.toFixed(1)) });
function buscarMundo(f, todos) {
  if (f.inst) { for (const m of unidadesMundo()) { if (!m.isInstancedMesh || cuentaGeo(m.geometry) !== f.n) continue; for (let i = 0; i < m.count; i++) { const c = cajaInstancia(m, i).getCenter(_tCR); if (Math.hypot(c.x - f.c[0], c.z - f.c[2]) < 0.6 && Math.abs(c.y - f.c[1]) < 8) return { m, i }; } } return null; }
  if (!indiceMundo) { indiceMundo = new Map(); for (const o of unidadesMundo()) { if (o.isInstancedMesh) continue; const g = firmaDe(o); if (!g.n) continue; if (!indiceMundo.has(g.n)) indiceMundo.set(g.n, []); indiceMundo.get(g.n).push({ o, c: g.c }); } }
  const L = indiceMundo.get(f.n) || []; let mejor = null, dm = 0.8; for (const e of L) { const d = Math.hypot(e.c[0] - f.c[0], e.c[2] - f.c[2]); if (d < dm && Math.abs(e.c[1] - f.c[1]) < 26 &&   /* (por su sitio en planta: si la pieza del juego se asienta o se hunde, se sigue encontrando) */ (todos || !e.o.userData.enPivote)) { dm = d; mejor = e.o; } } return mejor;
}
const matrizInst = (m, i) => { const M = new THREE.Matrix4(); m.getMatrixAt(i, M); return M; };   // (en r128, getMatrixAt no devuelve la matriz: solo la rellena)
function ajustarMundo(it, objeto) {
  let P = pivotesEd.get(it.id);
  if (!P && it.id[0] === "p") {   // una copia («Duplicar») de una pieza del mundo: un clon nuevo en su sitio original
    const c = it.firma.c, T = new THREE.Matrix4().makeTranslation(-c[0], -c[1], -c[2]); let k, cols0 = null;
    if (it.firma.inst) { const ref = buscarMundo(it.firma); if (!ref) return null; let base = null; for (const Q of pivotesEd.values()) if (Q.userData.inst && Q.userData.inst.m === ref.m && Q.userData.inst.i === ref.i) { base = Q.userData.inst.base; cols0 = Q.userData; }
      if (!base) base = new THREE.Matrix4().multiplyMatrices(ref.m.matrixWorld, matrizInst(ref.m, ref.i)); k = new THREE.InstancedMesh(ref.m.geometry, ref.m.material, 1); k.setMatrixAt(0, new THREE.Matrix4()); if (ref.m.instanceColor) { const cI = new THREE.Color(); ref.m.getColorAt(ref.i, cI); k.setColorAt(0, cI); } k.castShadow = ref.m.castShadow; k.receiveShadow = ref.m.receiveShadow; new THREE.Matrix4().multiplyMatrices(T, base).decompose(k.position, k.quaternion, k.scale); }   /* (instanciada de una sola copia: su material usa la matriz de instancia; como malla normal no se dibujaba) */
    else { const o = buscarMundo(it.firma, true); if (!o) return null; o.updateMatrixWorld(true); const Q = o.parent && o.parent.userData.pivoteEd ? o.parent : null; if (Q) cols0 = Q.userData;
      const w = Q ? new THREE.Matrix4().makeTranslation(...(Q.userData.c0 || c)).multiply(o.matrix) : o.matrixWorld.clone(); k = o.clone(); new THREE.Matrix4().multiplyMatrices(T, w).decompose(k.position, k.quaternion, k.scale); }
    P = new THREE.Group(); P.position.fromArray(c); P.add(k); scene.add(P); P.updateMatrixWorld(true); P.userData.pivoteEd = true; P.userData.copiaEd = true; const b = cajaReal(k);
    const fuente = cols0 ? cols0.cols.map((q, i) => ({ ...q, x: cols0.cols0[i][0], z: cols0.cols0[i][1] })) : colisiones.filter(q => !q.rampa && !q.fija && q.x > b.min.x - 0.3 && q.x < b.max.x + 0.3 && q.z > b.min.z - 0.3 && q.z < b.max.z + 0.3).map(q => ({ ...q }));
    P.userData.cols = fuente; P.userData.cols0 = fuente.map(q => [q.x, q.z]); pivotesEd.set(it.id, P); }
  if (!P && it.firma.inst) {   // una copia de una malla instanciada: un pivote vacío que lleva su matriz
    const ref = objeto || buscarMundo(it.firma); if (!ref) return null; const { m, i } = ref, b = cajaInstancia(m, i);
    P = new THREE.Group(); P.position.fromArray(it.firma.c); scene.add(P); P.updateMatrixWorld(true); P.userData.pivoteEd = true; P.userData.inst = { m, i, base: new THREE.Matrix4().multiplyMatrices(m.matrixWorld, matrizInst(m, i)), p0: P.matrixWorld.clone() };
    P.userData.cols = colisiones.filter(c => !c.rampa && !c.fija && c.x > b.min.x - 0.3 && c.x < b.max.x + 0.3 && c.z > b.min.z - 0.3 && c.z < b.max.z + 0.3); P.userData.cols0 = P.userData.cols.map(c => [c.x, c.z]); pivotesEd.set(it.id, P); }
  if (!P) { const o = objeto || buscarMundo(it.firma); if (!o) return null; const b = cajaReal(o);
    P = new THREE.Group(); P.position.fromArray(it.firma.c); scene.add(P); P.updateMatrixWorld(true); P.attach(o); o.userData.enPivote = true; P.userData.pivoteEd = true; P.userData.c0 = it.firma.c;
    P.userData.cols = colisiones.filter(c => !c.rampa && !c.fija && c.x > b.min.x - 0.3 && c.x < b.max.x + 0.3 && c.z > b.min.z - 0.3 && c.z < b.max.z + 0.3); P.userData.cols0 = P.userData.cols.map(c => [c.x, c.z]); pivotesEd.set(it.id, P); }
  const c0 = it.firma.c, p = it.p || c0, r = it.r || [0, 0, 0];
  P.position.fromArray(p); P.rotation.set(r[0] * Math.PI / 180, r[1] * Math.PI / 180, r[2] * Math.PI / 180); P.scale.fromArray(it.s || [1, 1, 1]); P.visible = !it.oculto; P.updateMatrixWorld(true);
  if (P.userData.inst) { const I = P.userData.inst, w = new THREE.Matrix4().multiplyMatrices(P.matrixWorld, new THREE.Matrix4().copy(I.p0).invert()).multiply(I.base);
    if (it.oculto) w.scale(new THREE.Vector3(0, 0, 0)); I.m.setMatrixAt(I.i, new THREE.Matrix4().copy(I.m.matrixWorld).invert().multiply(w)); I.m.instanceMatrix.needsUpdate = true; }
  const giraCol = p[2] < -1600, gy = giraCol ? P.rotation.y : 0, cg = Math.cos(gy), sg = Math.sin(gy), es = giraCol ? (it.s || [1, 1, 1])[0] : 1;   /* (solo en la zona de la cueva y los pozos: en el resto, como siempre) */   /* (los choques giran y escalan con la pieza, no solo se trasladan) */
  P.userData.cols.forEach((c, i) => { const ox = (P.userData.cols0[i][0] - c0[0]) * es, oz = (P.userData.cols0[i][1] - c0[2]) * es; c.x = p[0] + ox * cg + oz * sg; c.z = p[2] - ox * sg + oz * cg; if (c.r0 === undefined) c.r0 = c.r; c.r = c.r0 * es; if (c.techo0 === undefined) c.techo0 = c.techo; c.techo = c.techo0 + p[1] - c0[1]; const k = colisiones.indexOf(c); if (it.oculto && k >= 0) colisiones.splice(k, 1); if (!it.oculto && k < 0) colisiones.push(c); });
  return P;
}
function quitarEd(id) { const e = escenaEd.get(id); if (!e) return; if (e.it && (e.it.tipo === "niebla" || e.it.clase === "niebla")) mapaNieblaSucio = true; if (e.it && e.it.tipo === "chispa" && !escenaEd._poniendo) { chispaEd.delete(id); aplicarChispaEd({ id }); } if (e.it && e.it.tipo === "mundo" && e.it.id[0] === "p") { const P = pivotesEd.get(id); if (P) { scene.remove(P); for (const c of P.userData.cols) { const k = colisiones.indexOf(c); if (k >= 0) colisiones.splice(k, 1); } pivotesEd.delete(id); } escenaEd.delete(id); return; } if (e.it && e.it.tipo === "mundo") { ajustarMundo({ ...e.it, p: e.it.firma.c, r: [0, 0, 0], s: [1, 1, 1], oculto: false }); escenaEd.delete(id); return; }   /* (vuelve a su sitio) */ if (e.g) { scene.remove(e.g); const gi = golemsEd.findIndex(G => G.g === e.g); if (gi >= 0) golemsEd.splice(gi, 1); for (const v of e.g.userData.ventis || []) { const vi = ventisqueros.indexOf(v); if (vi >= 0) ventisqueros.splice(vi, 1); } const ni = nieblasMovEd.findIndex(N => N.g === e.g); if (ni >= 0) nieblasMovEd.splice(ni, 1); } for (const k of e.cols || (e.col ? [e.col] : [])) { const i = colisiones.indexOf(k); if (i >= 0) colisiones.splice(i, 1); } escenaEd.delete(id); }
function ponerEd(it, objeto) { if (it.tipo === "mundo") { const g = ajustarMundo(it, objeto); if (g) { escenaEd.set(it.id, { it, g }); if (!g.userData.inst) aplicarMatEd(g, it); } return g; } escenaEd._poniendo = true; quitarEd(it.id); escenaEd._poniendo = false; const r = crearPiezaEd(it); escenaEd.set(it.id, { it, ...r }); return r.g; }
buscarMundo({ n: -1, c: [0, 0, 0] });   // (el índice de piezas del mundo, con sus sitios de origen: antes de mover nada)
{ // Las dos agujas de roca a los lados del camino justo antes del bastón: fuera (y su choque).
  const quitar = [[5.6, -92], [-11, -94]];
  for (const o of [...scene.children]) { if (!o.userData.tapa || !o.isGroup) continue; const b = cajaReal(o); if (b.isEmpty()) continue; const c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
    if (t.y < 10 || !quitar.some(([x, z]) => Math.hypot(c.x - x, c.z - z) < 1.5)) continue;
    o.visible = false; for (let i = colisiones.length - 1; i >= 0; i--) { const k = colisiones[i]; if (k.obj === o || (!k.rampa && k.x > b.min.x - 0.2 && k.x < b.max.x + 0.2 && k.z > b.min.z - 0.2 && k.z < b.max.z + 0.2 && k.techo > b.max.y - 1)) colisiones.splice(i, 1); } } }
{ // Zona de las ruedas, ya allanada: lo que quedó en el aire baja al suelo; lo que caía sobre la grieta, fuera.
  const ruedasG = new Set(ruedasAbismo.map(W => W.g)), b0 = new THREE.Box3(), c = new THREE.Vector3();
  for (const o of [...scene.children]) {
    if (o.isLight || o.isCamera || o.isInstancedMesh || o.isPoints || o.isSprite || ruedasG.has(o)) continue;
    let suelo = false; o.traverse(m => { if (m.material === MAT_SUELO) suelo = true; }); if (suelo) continue;
    b0.setFromObject(o); if (b0.isEmpty()) continue; b0.getCenter(c);
    const cerca = (o.position.z < RUEDAS_Z.desde + 8 && o.position.z > RUEDAS_Z.hasta - 8) || (c.z < RUEDAS_Z.desde + 8 && c.z > RUEDAS_Z.hasta - 8); if (!cerca) continue;
    const b = cajaReal(o); if (b.isEmpty()) continue; b.getCenter(c); const t = b.getSize(new THREE.Vector3());
    if (c.z > RUEDAS_Z.desde || c.z < RUEDAS_Z.hasta || Math.max(t.x, t.z) > 20) continue;
    const d = Math.abs(c.x - caminoX(c.z)); if (d > 16.5) continue;
    const dentro = cc => cc.x > b.min.x - 0.3 && cc.x < b.max.x + 0.3 && cc.z > b.min.z - 0.3 && cc.z < b.max.z + 0.3 && !cc.rampa;
    if (d > 10.8) { o.visible = false; for (let i = colisiones.length - 1; i >= 0; i--) if (dentro(colisiones[i])) colisiones.splice(i, 1); }
    else if (b.min.y > 2.6) { const dy = b.min.y - 2.45; o.position.y -= dy; o.updateMatrixWorld(true); for (const cc of colisiones) if (dentro(cc) && isFinite(cc.techo) && cc.techo < 90) cc.techo -= dy; }
  } }
if (!window.BLIZZARD_EDITOR) fetch("escena.json?v=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(async j => { if (j && j.items) { if (j.items.some(it => EXTRAS.includes((it.modelo || "").slice(5)))) await extrasListos;   /* (si la escena usa modelos añadidos, se espera a que estén) */ let t0 = performance.now(); for (const it of j.items) { try { ponerEd(it); } catch (e) { console.warn("escena: no se pudo poner", it.id, e); } if (performance.now() - t0 > 30) { await new Promise(r => setTimeout(r, 0)); t0 = performance.now(); } } }   /* (a tandas cortas: la página sigue respondiendo a los botones mientras se colocan las piezas) */ _lodRevisa = 0;   /* (y las rocas recién puestas, talladas) */ try { rampasEscalinatas(); } catch (e) { console.warn("escalinatas", e); } try { hielosSalida(); } catch (e) { console.warn("hielos salida", e); } try { arreglarPrecision(); espolvorearTodo(); } catch (e) { console.warn("escalinatas", e); } try { quitarNieveFlotante(); despejarPaso(); tapadoresHielo(); nieveSueloCueva(); } catch (e) { console.warn("nieve flotante", e); } }).catch(() => {}).finally(() => { escenaLista = true; setTimeout(() => { try { renderer.compile(scene, camara); precalentar(); } catch (e) { } golemsListos.catch(() => {}).finally(() => { preparado = true; }); }, 300); });   /* (los sombreadores, preparados de antemano —al llegar a una zona nueva el juego se paraba a prepararlos—; y hasta entonces el viaje no empieza: si no, la cámara del principio daba tirones) */   // (una pieza que falle no corta las demás)   // (lo colocado en el editor, ya fijado en el juego)
// Nieve suave en lo que mira hacia arriba en el mundo (no en la pieza): sigue arriba aunque la pieza gire o se tumbe.
function nieveMundo(m) {
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vNMu; varying vec3 vWMu;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvNMu = normalize(mat3(modelMatrix) * objectNormal); vWMu = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vNMu; varying vec3 vWMu;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float rr = fract(sin(dot(floor(vWMu * 6.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453); float nm = smoothstep(0.62, 0.86, normalize(vNMu).y + (rr - 0.5) * 0.18); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.83, 0.88), nm * 0.85); totalEmissiveRadiance *= 1.0 - nm * 0.7; }");
  };
  m.customProgramCacheKey = () => (prevKey ? prevKey.call(m) : "") + "|nieveMundo";
  m.needsUpdate = true; return m;
}

window.__blizzard = { golems: () => !!(gGolemAnim && gGolemGrande), aspas: () => aspas, baseLago: () => nieblaLago.u.base.value, pasoG: (x, z, yP, r) => pasoGolem(x, z, yP, r), huellasG: () => huellasGigantes(), rutaGolem: (z, grande) => rutaRecta({ zS: z, xS: 0, grande }, 80), chispas: () => chispas, esferas: () => esferasEd, paseantes: () => paseantes, hundidos: () => ventisqueros.reduce((a, v) => a + (v.fijo ? v.fijo.filter(f => f > 0.1).length : 0), 0), trazo, figuras: FIGURAS, ed: { chispasBase: () => { if (!chispas) chispas = crearChispas(); return chispas.map(c => ({ id: c.id, tramo: c.tramo, p: c.base.map(v => +v.toFixed(2)) })); }, MODELOS, KITS, aplicarMatEd, ponerEd, quitarEd, crearPiezaEd, firmaDe, cajaReal, unidadesMundo, cajaInstancia, firmaInstancia, sueloMat: () => MAT_SUELO, escenaEd, camara, renderer, scene, alturaTerreno, caminoX, nieblaLago, coposBajos, santuarios: [PLATAFORMA, PLATAFORMA2, PLATAFORMA3, PLATAFORMA4, PLATAFORMA5, PLATAFORMA6].map(P => P.z), hielo: HIELO, cuevaZ: PLATAFORMA7.z }, centroLago, colis: () => colisiones, hielos: () => losasHielo, TRAS, puzle, vel, pozoEn, guia: () => [guia.modo, +guia.t.toFixed(1), guia.p.toArray().map(v => +v.toFixed(1)), guia.cola[guia.cola.length - 1].p.toArray().map(v => +v.toFixed(1))], bolas: () => bolas.map(b => b.g.visible ? b.g.position.z : null), medir: () => { const t0 = performance.now(); actualizar(1 / 60); const t1 = performance.now(); ocultarTapadores(); const t2 = performance.now(); renderer.info.autoReset = false; renderer.info.reset(); if (avanzado) avanzado.dibujar(); else if (desenfoque) desenfoque.dibujar(); else renderer.render(scene, camara); renderer.getContext().finish(); const t3 = performance.now(); const r = { logica: +(t1 - t0).toFixed(2), tapadores: +(t2 - t1).toFixed(2), dibujo: +(t3 - t2).toFixed(1), llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles, geometrias: renderer.info.memory.geometries }; renderer.info.autoReset = true; return r; }, irSantuario: n => empezarEnSantuario(n), get giraBloques() { return giraBloques; }, get estadoJuego() { return estado; }, ventis: () => ventisqueros.map(v => [+v.cx.toFixed(1), +v.cz.toFixed(1), +v.ancho.toFixed(1)]), monticulos: () => MONTICULOS.map(m => [+m.x.toFixed(1), +m.z.toFixed(1), +m.r.toFixed(1)]), verCapa: (a, b) => { capaTela.malla.visible = a; esclavina.malla.visible = b; esclavina.malla.material.color.set(b === 2 ? 0xff00ff : 0xb88521); }, huesoMundo: n => { blizzard.updateMatrixWorld(true); return enMundo(n).toArray().map(v => +v.toFixed(3)); }, capaEstado: () => capaTela.estado(), capaRed: () => [0, 5, 66, 126, 131].map(k => [k, capaTela.P[k].toArray().map(v => +v.toFixed(2)), capaTela.A[k].toArray().map(v => +v.toFixed(2))]), capaDatos: () => { const a = capaTela.malla.geometry.attributes.position.array; return [a.length, Array.from(a.slice(0, 6)).map(v => +v.toFixed(2)), Array.from(a.slice(-3)).map(v => +v.toFixed(2)), capaTela.malla.visible, !!capaTela.malla.parent]; }, huesos: () => { blizzard.updateMatrixWorld(true); return ["Hips","Spine2","Neck","LeftShoulder","LeftArm","RightArm","LeftUpLeg","LeftFoot"].map(n => [n, ...enMundo(n).toArray().map(v => +v.toFixed(3))]); }, efectos: () => [+efectoEspiral.toFixed(2), +rachaViento.toFixed(2), !!espiralEn, estado, !!rescate], forzarAnim: n => { animForzada = n; }, pasosSalto: () => ZONA_PILASTRAS.map((z, i) => [caminoX(z) + PASO_SALTO[i], z]), rutaBosque: () => RUTA_BOSQUE.slice(), saltosBosque: () => SALTOS_BOSQUE.slice(), losas: () => losas.map(L => L.estado[0]).join(""), saltosLosas: () => SALTOS_LOSAS.slice(), pilares: () => PILARES.map(([x, z, r]) => [caminoX(z) + x, z, r]), get abrePuertas() { return abrePuertas; }, niebla: f => { NIEBLA_LEJOS = f; }, scene, probarRodilla: () => { escalonDura = 0.45; escalonAlto = 0.5; escalon = 0.3; blizzard.updateMatrixWorld(true); const a = blizzard.worldToLocal(enMundo("RightFoot")); gestoEscalon(); blizzard.updateMatrixWorld(true); const b = blizzard.worldToLocal(enMundo("RightFoot")); escalon = 0; return [a.toArray(), b.toArray()].map(v => v.map(x => +x.toFixed(2))); }, manos: () => { blizzard.updateMatrixWorld(true); const c = enMundo("Hips"); return ["LeftHand", "RightHand"].map(n => { const p = enMundo(n); return +Math.hypot(p.x - c.x, p.z - c.z).toFixed(3); }).concat([+pesoReposo.toFixed(2)]); }, camara, verEspiral: t => { efectoEspiral = t; }, baston: () => baston.position.toArray().map(v => +v.toFixed(2)).concat([bastonEnMano]), colisionesCerca: (x, z) => colisiones.filter(c => Math.hypot(c.x - x, c.z - z) < c.r + 3).map(c => [+c.x.toFixed(1), +c.z.toFixed(1), +c.r.toFixed(2), +c.techo.toFixed(2), !!c.plataforma]), suelo: (x, z) => +alturaTerreno(x, z).toFixed(2),
  pos, get estado() { return estado; }, get animacion() { return accion && accion.getClip().name; },
  saltarIntro() { if (estado === "intro") { tIntro = INTRO_DURA; actualizar(1 / 60); } }, get tieneBaston() { return tieneBaston; }, get muevePiedras() { return muevePiedras; }, kitsObj: () => ({ kitRocas, kitRuinas }), fijarCamara: v => { camaraFija = v; }, penascos: () => penascos.map(p => p.estado + " " + p.g.position.x.toFixed(1) + "," + p.g.position.z.toFixed(1)), get rescatando() { return !!rescate; },
  secciones: () => [3, 4, 6].map(i => [i, kitRuinas[i].radio, kitRuinas[i].ancho, seccion(kitRuinas[i], 0.5)]),
  bordes: () => colisiones.filter(c => c.borde).map(c => [c.z, c.borde.map(v => +v.toFixed(2)).join(" ")]),
  alturasPenascos: () => penascos.map(p => +p.g.position.y.toFixed(2)),
  soltarSobre: (i, j, dx = 0.3) => { const p = penascos[i], q = penascos[j]; if (p.estado === "suelo") colisiones.splice(colisiones.indexOf(p.col), 1); p.g.position.set(q.g.position.x + dx, q.g.position.y + q.alto + 1, q.g.position.z); p.estado = "cayendo"; p.vy = p.vx = p.vz = 0; p.enCanto = false; },
  inclinacion: () => penascos.map(p => +(Math.acos(clamp(new THREE.Vector3(0, 1, 0).applyQuaternion(p.g.quaternion).y, -1, 1)) * 57.3).toFixed(0)),
  espiralCentro: () => espiralEn ? espiralEn.toArray().map(v => +v.toFixed(1)) : null,
  alzarPenasco: i => { const p = penascos[i]; colisiones.splice(colisiones.indexOf(p.col), 1); p.estado = "llevada"; llevando = p; p.rodado = p.volcada = 0; p.giroY = undefined; p.medio = p.alto0 / 2 - 0.2; p.alto = p.alto0; },
  separaciones: i => penascos.map(q => q === penascos[i] ? null : +(Math.hypot(q.g.position.x - penascos[i].g.position.x, q.g.position.z - penascos[i].g.position.z) - q.R - penascos[i].R).toFixed(2)),
  autoTrazo: false, completarTrazo: () => trazo.completar(), LARGO, caminoX, get trazando() { return trazo.activo; }, get faseTrazo() { return trazo.fase; },
  simular(segundos, mantenidas = [], alInicio = []) {
    mantenidas.forEach(k => teclas.add(k)); alInicio.forEach(k => pulsadas.add(k));
    for (let t = 0; t < segundos; t += 1 / 60) {
      if (this.autoTrazo && trazo.activo) trazo.completar();
      trazo.actualizar(1 / 60);
      if (t > 0.3) alInicio.forEach(k => { if (!pulsadas.has(k) && Math.abs(vel.y) < 0.6 && !enSuelo) pulsadas.add(k); });
      actualizar(1 / 60);
    }
    mantenidas.forEach(k => teclas.delete(k));
  },
};
})();
