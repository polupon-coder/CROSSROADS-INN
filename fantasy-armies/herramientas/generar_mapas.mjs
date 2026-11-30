// Genera los escenarios incluidos en el juego (maps/*.json).
// Uso: node herramientas/generar_mapas.mjs
import { writeFileSync } from 'fs';
import { Mapa, CELDA } from '../js/mapa.js';

function ruido(seed) {
  const p = new Uint8Array(512); let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const perm = [...Array(256).keys()].sort(() => r() - 0.5);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const g = (i, j) => p[p[i & 255] + (j & 255)] / 255;
  const sm = t => t * t * (3 - 2 * t);
  const v = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), w = sm(y - j);
    return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w; };
  return (x, y, oct = 4) => { let a = 0, f = 1, amp = 1, t = 0; for (let o = 0; o < oct; o++) { a += v(x * f, y * f) * amp; t += amp; f *= 2; amp *= 0.5; } return a / t; };
}

function base(m, seed, relieve = 4) {
  const n = ruido(seed);
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) m.alturas[m.idxV(i, j)] = (n(i / 18, j / 18) - 0.5) * relieve * 2;
  const n2 = ruido(seed + 7);
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) { const v = n2(i / 10, j / 10); m.suelo[j * m.gw + i] = v > 0.62 ? 2 : 0; }
}
const setS = (m, x, z, t) => { const [i, j] = m.celdaDe(x, z); if (m.dentro(i, j)) m.suelo[j * m.gw + i] = t; };
function pintar(m, x, z, r, t) { for (let dz = -r; dz <= r; dz += 1) for (let dx = -r; dx <= r; dx += 1) if (dx * dx + dz * dz <= r * r) setS(m, x + dx, z + dz, t); }
function elevar(m, x, z, r, h, plano = false) {
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    const d = Math.hypot(i * CELDA - x, j * CELDA - z); if (d > r) continue;
    const k = m.idxV(i, j), f = plano ? Math.min(1, (r - d) / (r * 0.35)) : 0.5 + 0.5 * Math.cos(Math.PI * d / r);
    m.alturas[k] += h * f;
  }
}
function camino(m, pts, ancho, t = 3) {
  for (let k = 0; k < pts.length - 1; k++) {
    const [a, b] = [pts[k], pts[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0; s <= d; s += 1) { const x = a[0] + (b[0] - a[0]) * s / d, z = a[1] + (b[1] - a[1]) * s / d; pintar(m, x, z, ancho / 2, t); }
  }
}
// río: baja el terreno bajo el nivel del agua y pinta agua; 'vados' quedan someros (pantano)
function rio(m, pts, ancho, vados = []) {
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    const x = i * CELDA, z = j * CELDA; let dmin = Infinity;
    for (let k = 0; k < pts.length - 1; k++) dmin = Math.min(dmin, distSeg(x, z, pts[k], pts[k + 1]));
    const k = m.idxV(i, j);
    const enVado = vados.some(v => Math.hypot(x - v[0], z - v[1]) < v[2]);
    if (dmin < ancho / 2) m.alturas[k] = enVado ? m.nivelAgua + 0.25 : m.nivelAgua - 1.6;
    else if (dmin < ancho / 2 + 6) m.alturas[k] = Math.min(m.alturas[k], m.nivelAgua + 0.3 + (dmin - ancho / 2) * 0.35);
  }
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const x = (i + 0.5) * CELDA, z = (j + 0.5) * CELDA; let dmin = Infinity;
    for (let k = 0; k < pts.length - 1; k++) dmin = Math.min(dmin, distSeg(x, z, pts[k], pts[k + 1]));
    const enVado = vados.some(v => Math.hypot(x - v[0], z - v[1]) < v[2]);
    if (dmin < ancho / 2) m.suelo[j * m.gw + i] = enVado ? 6 : 7;
    else if (dmin < ancho / 2 + 3) m.suelo[j * m.gw + i] = 6;
  }
}
function distSeg(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
  let t = l ? ((x - a[0]) * dx + (z - a[1]) * dz) / l : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}
let semilla = 1;
const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const ARBOLES = ['arbol_normal_01', 'arbol_normal_02', 'arbol_normal_03', 'arbol_tipo_b_01', 'arbol_tipo_c_01'];
function bosque(m, x, z, r, n, tipos = ARBOLES) {
  pintar(m, x, z, r, 1);
  for (let k = 0; k < n; k++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    m.objetos.push({ t: tipos[Math.floor(rnd() * tipos.length)], x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, r: rnd() * 6.28, s: 0.8 + rnd() * 0.5 });
  }
  for (let k = 0; k < n / 3; k++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    m.objetos.push({ t: ['planta_base', 'planta_01', 'planta_flor_01'][k % 3], x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, r: rnd() * 6.28, s: 0.8 + rnd() * 0.6 });
  }
}
const obj = (m, t, x, z, r = 0, s = 1) => m.objetos.push({ t, x, z, r, s });
function zonas(m, prof = 30) {
  m.zonas = {
    despliegue: [{ x: 18, z: m.alto - prof - 6, w: m.ancho - 36, h: prof }, { x: 18, z: 6, w: m.ancho - 36, h: prof }],
    base: [{ x: m.ancho / 2, z: m.alto - 12 }, { x: m.ancho / 2, z: 12 }],
  };
}
function aplanar(m, x, z, r) { const h = m.altura(x, z); for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) { const d = Math.hypot(i * CELDA - x, j * CELDA - z); if (d < r) { const k = m.idxV(i, j); const f = Math.min(1, (r - d) / 4); m.alturas[k] = m.alturas[k] * (1 - f) + h * f; } } }

// ---------------- 1. Valle del Cruce ----------------
function valle() {
  semilla = 11; const m = new Mapa(200, 140);
  m.nombre = 'Valle del Cruce'; m.descripcion = 'Un río cruza el valle. Dos puentes, un vado y colinas boscosas a los lados.';
  base(m, 3, 3);
  elevar(m, 40, 70, 26, 7); elevar(m, 165, 64, 24, 6);
  rio(m, [[0, 74], [60, 66], [110, 76], [150, 68], [200, 72]], 10, [[150, 68, 7]]);
  camino(m, [[100, 140], [100, 96], [88, 74], [96, 40], [100, 0]], 5);
  camino(m, [[20, 120], [44, 96], [44, 50], [24, 20]], 4);
  bosque(m, 40, 66, 18, 38); bosque(m, 172, 100, 16, 26); bosque(m, 160, 36, 14, 22); bosque(m, 70, 112, 10, 12); bosque(m, 128, 30, 10, 12);
  obj(m, 'puente_01', 88, 71, Math.PI / 2 - 0.15, 1); obj(m, 'puente_02', 44, 68, Math.PI / 2 + 0.1, 0.9);
  obj(m, 'roca_alta', 120, 100, 0.5, 1); obj(m, 'rocas_media', 130, 104, 1, 1); obj(m, 'rocas_normal', 62, 34, 2, 1);
  obj(m, 'ruinas_torre', 124, 52, 0.3, 0.9); obj(m, 'ruinas_muro', 112, 56, 0.1, 1); obj(m, 'casa_humana_01', 80, 122, 0.2, 1); obj(m, 'casa_humana_02', 120, 124, -0.3, 1);
  zonas(m); aplanar(m, 100, 128, 10); aplanar(m, 100, 12, 10);
  return m;
}

// ---------------- 2. Abadía en Ruinas (pensado para captura de bandera) ----------------
function abadia() {
  semilla = 23; const m = new Mapa(220, 160);
  m.nombre = 'Abadía en Ruinas'; m.descripcion = 'Tres rutas: la abadía en el centro, un bosque al oeste y un arroyo con vado al este. Ideal para la captura de bandera.';
  base(m, 9, 2.5);
  // centro: abadía elevada con ruinas
  elevar(m, 110, 80, 30, 3.5, true); pintar(m, 110, 80, 20, 4);
  obj(m, 'ruinas_zona', 110, 80, 0, 1); obj(m, 'ruinas_arcos', 96, 76, Math.PI / 2, 1); obj(m, 'ruinas_torre', 124, 70, 0, 1);
  obj(m, 'ruinas_muro', 100, 94, 0, 1); obj(m, 'ruinas_muro_03', 122, 92, 0.2, 1); obj(m, 'ruinas_pilares', 110, 66, 0, 1); obj(m, 'ruinas_muro_02', 92, 64, 1.2, 1);
  // oeste: bosque denso
  bosque(m, 38, 80, 24, 60); bosque(m, 58, 50, 10, 14); bosque(m, 54, 116, 10, 14);
  // este: arroyo norte-sur con vado
  rio(m, [[178, 0], [172, 50], [182, 90], [176, 160]], 9, [[176, 70, 6], [180, 112, 5]]);
  obj(m, 'puente_03', 175, 40, 0, 0.8);
  // pasos estrechos con rocas
  obj(m, 'rocas_desfiladero', 74, 80, Math.PI / 2, 1); obj(m, 'roca_alta_02', 146, 82, 0, 1); obj(m, 'rocas_pico', 150, 60, 0, 1); obj(m, 'rocas_media', 148, 104, 0, 1);
  camino(m, [[110, 160], [110, 0]], 5); camino(m, [[110, 140], [60, 120], [30, 80], [60, 40], [110, 20]], 3, 2);
  // bases con casas
  zonas(m, 30); m.zonas.base = [{ x: 110, z: 146 }, { x: 110, z: 14 }];
  aplanar(m, 110, 146, 14); aplanar(m, 110, 14, 14); pintar(m, 110, 146, 8, 4); pintar(m, 110, 14, 8, 4);
  obj(m, 'casa_humana', 84, 150, 0, 0.9); obj(m, 'casa_humana_03', 136, 150, 0, 0.9); obj(m, 'orcos_edificio_01', 140, 10, Math.PI, 0.8); obj(m, 'casa_humana_02', 80, 10, Math.PI, 0.9);
  return m;
}

// ---------------- 3. Paso del Desfiladero ----------------
function desfiladero() {
  semilla = 37; const m = new Mapa(200, 150);
  m.nombre = 'Paso del Desfiladero'; m.descripcion = 'Dos mesetas separadas por un cañón rocoso con tres pasos. Altura y emboscadas.';
  base(m, 5, 2);
  // mesetas
  elevar(m, 100, 125, 70, 4, true); elevar(m, 100, 25, 70, 4, true);
  // cañón: crestas de roca con pasos
  for (const x of [8, 24, 40, 58, 142, 160, 176, 192]) { obj(m, x % 2 ? 'roca_orca_desfiladero' : 'rocas_desfiladero', x, 75 + (x % 3) * 2, 0, 1); }
  for (const x of [80, 120]) obj(m, 'roca_orca_grande', x, 75, 0.3, 1);
  pintar(m, 30, 75, 12, 5); pintar(m, 170, 75, 12, 5);
  obj(m, 'roca_orca_alta_02', 100, 62, 0, 0.8); obj(m, 'roca_orca_normal', 92, 90, 1, 1); obj(m, 'roca_orca_plana', 112, 86, 0.5, 1);
  obj(m, 'roca_orca_especial', 60, 100, 0, 1); obj(m, 'roca_orca_especial', 140, 50, 2, 1);
  bosque(m, 30, 112, 14, 18, ['arbol_roto', 'arbol_roto_02', 'arbol_tipo_c_01', 'arbol_diferente']); bosque(m, 170, 40, 14, 18, ['arbol_roto', 'arbol_roto_02', 'arbol_tipo_c_01', 'arbol_diferente_02']);
  pintar(m, 100, 75, 26, 2); camino(m, [[100, 150], [100, 0]], 4, 3); camino(m, [[100, 112], [150, 75], [100, 38]], 3, 3); camino(m, [[100, 112], [50, 75], [100, 38]], 3, 3);
  zonas(m, 32);
  return m;
}

// ---------------- 4. Llanura de Hierba ----------------
function llanura() {
  semilla = 51; const m = new Mapa(170, 120);
  m.nombre = 'Llanura de Hierba'; m.descripcion = 'Campo abierto y pequeño para batallas rápidas. Pocas coberturas.';
  base(m, 21, 1.5);
  elevar(m, 85, 60, 22, 3);
  bosque(m, 25, 60, 9, 10); bosque(m, 145, 60, 9, 10);
  obj(m, 'roca_tipo_c_pack', 60, 50, 0, 1); obj(m, 'roca_tipo_b_01', 110, 70, 0, 1.4); obj(m, 'monticulo_verde', 85, 60, 0, 1);
  obj(m, 'planta_palmera', 70, 80, 0, 0.8); obj(m, 'casa_arbol', 150, 20, 0, 0.9);
  zonas(m, 26);
  return m;
}

// Tierra firme siempre por encima del agua (solo las celdas de agua quedan por debajo).
function secar(m) {
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    let agua = false;
    for (let dj = -1; dj <= 0; dj++) for (let di = -1; di <= 0; di++) { const a = i + di, b = j + dj; if (m.dentro(a, b) && m.suelo[b * m.gw + a] === 7) agua = true; }
    const k = m.idxV(i, j);
    if (!agua) m.alturas[k] = Math.max(m.alturas[k], m.nivelAgua + 0.35);
  }
}

// ---------------- 0. Tierras del Reino (territorio humano) ----------------
function reino() {
  semilla = 77; const m = new Mapa(220, 160);
  m.nombre = 'Tierras del Reino'; m.descripcion = 'Territorio humano: aldea con casas y caminos empedrados, un arroyo con puentes, colinas rocosas y las ruinas de una vieja fortaleza en el centro.';
  base(m, 41, 2.2);
  // colinas rocosas a los lados
  elevar(m, 34, 80, 26, 6); elevar(m, 188, 74, 24, 7); elevar(m, 110, 78, 20, 2.5, true);
  pintar(m, 34, 80, 14, 5); pintar(m, 188, 74, 12, 5);
  // arroyo que cruza de oeste a este por el tercio sur, con vado
  rio(m, [[0, 112], [50, 104], [96, 114], [140, 106], [220, 112]], 8, [[170, 108, 6]]);
  // caminos empedrados y de tierra
  camino(m, [[110, 160], [110, 128], [104, 110], [110, 80], [110, 0]], 6, 4);
  camino(m, [[110, 140], [60, 136], [24, 124]], 4, 3); camino(m, [[110, 140], [160, 138], [200, 128]], 4, 3);
  camino(m, [[110, 80], [60, 60], [40, 30]], 3, 3); camino(m, [[110, 80], [160, 56], [186, 28]], 3, 3);
  // aldea humana al sur (lado del jugador)
  pintar(m, 110, 140, 10, 4);
  obj(m, 'casa_humana', 88, 132, 0.15, 1); obj(m, 'casa_humana_01', 132, 132, -0.2, 1); obj(m, 'casa_humana_02', 74, 148, 0.4, 0.95);
  obj(m, 'casa_humana_03', 148, 150, -0.5, 0.95); obj(m, 'casa_humana', 58, 126, 1.2, 0.85); obj(m, 'casa_humana_02', 168, 128, -1.1, 0.85);
  // puentes sobre el arroyo
  obj(m, 'puente_01', 104, 112, Math.PI / 2 - 0.1, 1); obj(m, 'puente_02', 52, 105, Math.PI / 2 + 0.15, 0.85);
  // ruinas de la fortaleza en el centro
  pintar(m, 110, 78, 16, 4);
  obj(m, 'ruinas_zona', 110, 78, 0.1, 1); obj(m, 'ruinas_torre', 96, 68, 0, 1); obj(m, 'ruinas_torre', 126, 90, 2, 0.9);
  obj(m, 'ruinas_muro', 92, 84, Math.PI / 2, 1); obj(m, 'ruinas_muro_02', 128, 70, Math.PI / 2, 1); obj(m, 'ruinas_muro_03', 112, 64, 0, 1);
  obj(m, 'ruinas_arcos', 120, 94, 0, 1); obj(m, 'ruinas_pilares', 100, 92, 0.3, 1);
  obj(m, 'ruinas_varias', 150, 40, 0.4, 1); obj(m, 'ruinas_arcos', 62, 44, 1.2, 0.9); obj(m, 'ruinas_pilares', 70, 50, 0, 0.9);
  // rocas
  obj(m, 'roca_alta', 30, 74, 0.2, 1); obj(m, 'roca_alta_02', 40, 88, 1.4, 0.9); obj(m, 'rocas_pico', 24, 90, 0, 0.8); obj(m, 'rocas_media', 46, 70, 2, 1);
  obj(m, 'rocas_desfiladero', 190, 66, 1.4, 1); obj(m, 'roca_alta', 194, 84, 2.5, 1.1); obj(m, 'rocas_normal', 178, 80, 0.8, 1);
  for (const [x, z, t] of [[140, 60, 'roca_tipo_b_01'], [80, 60, 'roca_tipo_b_02'], [150, 96, 'roca_tipo_b_03'], [70, 98, 'roca_tipo_b_04'], [118, 40, 'roca_ipo_b_05'], [96, 30, 'rocas_normal'], [160, 20, 'rocas_media'], [60, 18, 'roca_tipo_c_pack']])
    obj(m, t, x, z, rnd() * 6, 1 + rnd() * 0.4);
  // bosquecillos
  bosque(m, 168, 92, 9, 10); bosque(m, 60, 84, 8, 8); bosque(m, 20, 40, 12, 14); bosque(m, 200, 40, 12, 14); bosque(m, 196, 146, 10, 10); bosque(m, 22, 148, 10, 10);
  zonas(m, 26); m.zonas.despliegue[0].z = 120; m.zonas.despliegue[0].h = 32;
  m.zonas.base = [{ x: 110, z: 150 }, { x: 110, z: 12 }];
  aplanar(m, 110, 12, 10);
  return m;
}

const dir = new URL('../maps/', import.meta.url);
const lista = [];
for (const [id, fn] of [['reino', reino], ['valle', valle], ['abadia', abadia], ['desfiladero', desfiladero], ['llanura', llanura]]) {
  const m = fn(); secar(m); m.calcularBloqueo();
  writeFileSync(new URL(id + '.json', dir), JSON.stringify(m.aJSON()));
  lista.push({ id, archivo: id + '.json', nombre: m.nombre, descripcion: m.descripcion, ancho: m.ancho, alto: m.alto });
  console.log(id, m.objetos.length, 'objetos');
}
writeFileSync(new URL('indice.json', dir), JSON.stringify(lista, null, 1));
