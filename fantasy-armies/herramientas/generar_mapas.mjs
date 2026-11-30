// Genera los escenarios incluidos en el juego (maps/*.json).
// Uso: node herramientas/generar_mapas.mjs
import { writeFileSync } from 'fs';
import { Mapa, CELDA, PENDIENTE_MAX } from '../js/mapa.js';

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

// ---------- mesetas con acantilados y rampas ----------
// Meseta elíptica (centro x,z, semiejes rx,rz) elevada 'alto' metros. El borde es un acantilado
// infranqueable salvo en las rampas (ángulos en radianes, 0 = +x, PI/2 = +z), que bajan suavemente.
const MESETAS = [];
function meseta(m, x, z, rx, rz, alto, rampas = [], opciones = {}) {
  const ruidoBorde = ruido(Math.round(x * 7 + z * 13));
  const ANCHO_RAMPA = opciones.anchoRampa || 10, LARGO_RAMPA = alto * 3.4;
  const enRampa = (px, pz) => {
    for (const a of rampas) {
      const dx = px - x, dz = pz - z, ca = Math.cos(a), sa = Math.sin(a);
      const lon = dx * ca + dz * sa, lat = -dx * sa + dz * ca;
      if (lon > 0 && Math.abs(lat) < ANCHO_RAMPA / 2 + 1.5) return { lat: Math.abs(lat) };
    }
    return null;
  };
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    const px = i * CELDA, pz = j * CELDA, dx = (px - x) / rx, dz = (pz - z) / rz;
    const ang = Math.atan2(dz, dx), rr = 1 + (ruidoBorde(Math.cos(ang) * 2 + 5, Math.sin(ang) * 2 + 5) - 0.5) * 0.25;
    const R = Math.hypot(dx, dz) / rr; // 1 = borde
    const dist = (R - 1) * Math.min(rx, rz); // metros fuera del borde (negativo dentro)
    const k = m.idxV(i, j);
    const ra = enRampa(px, pz);
    let f;
    if (ra && dist > -2) {
      f = 1 - Math.min(1, Math.max(0, (dist + 2) / LARGO_RAMPA)); // rampa suave
      const lateral = Math.max(0, ra.lat - ANCHO_RAMPA / 2) / 1.5; // bordes de la rampa: también acantilado
      const fc = dist < 0 ? 1 : dist < 1.6 ? 1 - dist / 1.6 : 0;
      f = f * (1 - Math.min(1, lateral)) + fc * Math.min(1, lateral);
    } else f = dist < 0 ? 1 : dist < 1.6 ? 1 - dist / 1.6 : 0; // acantilado casi vertical
    m.alturas[k] = Math.max(m.alturas[k], (opciones.base ?? 0) + alto * f + (f >= 1 ? (ruidoBorde(px / 9, pz / 9) - 0.5) * 0.8 : 0));
  }
  MESETAS.push({ x, z, rx, rz, alto, rampas, ANCHO_RAMPA, LARGO_RAMPA });
}
// Pinta de roca los acantilados y pone rocas de desfiladero a lo largo del borde (sin tapar las rampas).
function acantilados(m, tipos = ['rocas_desfiladero', 'roca_alta', 'rocas_media', 'roca_alta_02']) {
  const w = m.gw + 1, A = m.alturas;
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const h = [A[j * w + i], A[j * w + i + 1], A[(j + 1) * w + i], A[(j + 1) * w + i + 1]];
    if (Math.max(...h) - Math.min(...h) > PENDIENTE_MAX * 0.8 && m.suelo[j * m.gw + i] !== 7) m.suelo[j * m.gw + i] = 5;
  }
  for (const me of MESETAS) {
    const per = Math.PI * (me.rx + me.rz), n = Math.floor(per / 8);
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + rnd() * 0.1;
      const px = me.x + Math.cos(a) * (me.rx + 1.5), pz = me.z + Math.sin(a) * (me.rz + 1.5);
      const libre = me.rampas.every(r => { const d = Math.abs(((a - r + Math.PI * 3) % (Math.PI * 2)) - Math.PI); return d * Math.min(me.rx, me.rz) > me.ANCHO_RAMPA / 2 + 7; });
      if (!libre || px < 4 || pz < 4 || px > m.ancho - 4 || pz > m.alto - 4) continue;
      const t = tipos[k % tipos.length];
      m.objetos.push({ t, x: px, z: pz, r: -a + Math.PI / 2 + (rnd() - 0.5) * 0.3, s: (t.includes('desfiladero') ? 0.55 : 0.75) + rnd() * 0.3 });
    }
  }
  MESETAS.length = 0;
}
// Cierra el perímetro del mapa con tramos de rocas, árboles y ruinas.
function perimetro(m, estilos = ['rocas', 'arboles', 'ruinas']) {
  const T = {
    rocas: ['roca_alta', 'rocas_media', 'rocas_pico', 'roca_alta_02', 'rocas_normal', 'rocas_desfiladero'],
    arboles: ['arbol_normal_01', 'arbol_normal_02', 'arbol_tipo_b_01', 'arbol_normal_03', 'arbol_tipo_c_01', 'arbol_roto'],
    ruinas: ['ruinas_muro', 'ruinas_muro_02', 'ruinas_pilares', 'ruinas_muro_03', 'ruinas_arcos', 'ruinas_torre'],
    orcas: ['roca_orca_grande', 'roca_orca_alta_02', 'roca_orca_normal', 'roca_orca_desfiladero'],
  };
  const lados = [[0, 0, 1, 0, m.ancho], [m.ancho, 0, 0, 1, m.alto], [m.ancho, m.alto, -1, 0, m.ancho], [0, m.alto, 0, -1, m.alto]];
  let tramo = 0;
  for (const [x0, z0, dx, dz, L] of lados) {
    const nx = -dz, nz = dx; // hacia dentro
    for (let s = 0; s < L; ) {
      if (s % 40 < 7) tramo = Math.floor(rnd() * estilos.length);
      const est = estilos[tramo], lista = T[est];
      const paso = est === 'arboles' ? 5 + rnd() * 2 : 8 + rnd() * 3;
      const prof = 2.5 + rnd() * 2;
      const x = x0 + dx * s + nx * prof, z = z0 + dz * s + nz * prof;
      const t = lista[Math.floor(rnd() * lista.length)];
      const giro = Math.atan2(dx, dz) + Math.PI / 2;
      m.objetos.push({ t, x, z, r: est === 'ruinas' || t.includes('desfiladero') ? giro : rnd() * 6.28, s: est === 'arboles' ? 0.9 + rnd() * 0.5 : 0.8 + rnd() * 0.4 });
      if (est === 'arboles' && rnd() < 0.6) m.objetos.push({ t: lista[Math.floor(rnd() * lista.length)], x: x + nx * 5 + dx * 2, z: z + nz * 5 + dz * 2, r: rnd() * 6.28, s: 0.8 + rnd() * 0.4 });
      s += paso;
    }
  }
  // franja exterior de bosque/roca y algo de relieve para que el borde se vea cerrado
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    const d = Math.min(i, j, m.gw - i, m.gh - j) * CELDA;
    if (d < 6) m.alturas[m.idxV(i, j)] += (6 - d) * 0.35;
  }
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const d = Math.min(i, j, m.gw - 1 - i, m.gh - 1 - j) * CELDA;
    if (d < 5 && m.suelo[j * m.gw + i] !== 7) m.suelo[j * m.gw + i] = d < 3 ? 5 : 1;
  }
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
  meseta(m, 150, 40, 16, 12, 5, [Math.PI, Math.PI / 2]); meseta(m, 60, 104, 14, 10, 5, [0, -Math.PI / 2]);
  zonas(m); aplanar(m, 100, 128, 10); aplanar(m, 100, 12, 10);
  acantilados(m); perimetro(m, ['arboles', 'rocas', 'arboles']);
  return m;
}

// ---------------- 2. Abadía en Ruinas (pensado para captura de bandera) ----------------
function abadia() {
  semilla = 23; const m = new Mapa(220, 160);
  m.nombre = 'Abadía en Ruinas'; m.descripcion = 'Tres rutas: la abadía en el centro, un bosque al oeste y un arroyo con vado al este. Ideal para la captura de bandera.';
  base(m, 9, 2.5);
  // centro: abadía elevada con ruinas
  meseta(m, 110, 80, 30, 24, 5, [Math.PI / 2, -Math.PI / 2, 0, Math.PI]); pintar(m, 110, 80, 20, 4);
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
  acantilados(m); perimetro(m, ['ruinas', 'arboles', 'rocas']);
  return m;
}

// ---------------- 3. Paso del Desfiladero ----------------
function desfiladero() {
  semilla = 37; const m = new Mapa(200, 150);
  m.nombre = 'Paso del Desfiladero'; m.descripcion = 'Dos mesetas separadas por un cañón rocoso con tres pasos. Altura y emboscadas.';
  base(m, 5, 2);
  // mesetas con rampas hacia el cañón
  meseta(m, 100, 128, 84, 20, 6, [-Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5, -Math.PI / 2]); meseta(m, 100, 22, 84, 20, 6, [Math.PI / 2 - 0.5, Math.PI / 2 + 0.5, Math.PI / 2]);
  // cañón: crestas de roca con pasos
  for (const x of [8, 24, 40, 58, 142, 160, 176, 192]) { obj(m, x % 2 ? 'roca_orca_desfiladero' : 'rocas_desfiladero', x, 75 + (x % 3) * 2, 0, 1); }
  for (const x of [80, 120]) obj(m, 'roca_orca_grande', x, 75, 0.3, 1);
  pintar(m, 30, 75, 12, 5); pintar(m, 170, 75, 12, 5);
  obj(m, 'roca_orca_alta_02', 100, 62, 0, 0.8); obj(m, 'roca_orca_normal', 92, 90, 1, 1); obj(m, 'roca_orca_plana', 112, 86, 0.5, 1);
  obj(m, 'roca_orca_especial', 60, 100, 0, 1); obj(m, 'roca_orca_especial', 140, 50, 2, 1);
  bosque(m, 30, 112, 14, 18, ['arbol_roto', 'arbol_roto_02', 'arbol_tipo_c_01', 'arbol_diferente']); bosque(m, 170, 40, 14, 18, ['arbol_roto', 'arbol_roto_02', 'arbol_tipo_c_01', 'arbol_diferente_02']);
  pintar(m, 100, 75, 26, 2); camino(m, [[100, 150], [100, 0]], 4, 3); camino(m, [[100, 112], [150, 75], [100, 38]], 3, 3); camino(m, [[100, 112], [50, 75], [100, 38]], 3, 3);
  zonas(m, 32); m.zonas.despliegue[0] = { x: 30, z: 112, w: 140, h: 28 }; m.zonas.despliegue[1] = { x: 30, z: 10, w: 140, h: 28 };
  acantilados(m, ['roca_orca_desfiladero', 'roca_orca_grande', 'roca_orca_alta_02']); perimetro(m, ['orcas', 'rocas']);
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
  acantilados(m); perimetro(m, ['arboles', 'rocas']);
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
  semilla = 77; const m = new Mapa(240, 180);
  m.nombre = 'Tierras del Reino'; m.descripcion = 'Territorio humano: aldea y caminos empedrados, un arroyo con puentes, mesetas rocosas con rampas y las ruinas de una vieja fortaleza en lo alto.';
  base(m, 41, 1.2);
  // mesetas con acantilados y rampas
  meseta(m, 120, 88, 30, 22, 8, [Math.PI / 2, -Math.PI / 2, Math.PI]);       // fortaleza en ruinas (centro)
  meseta(m, 40, 70, 24, 30, 10, [0, Math.PI / 2]);                              // oeste
  meseta(m, 202, 96, 22, 32, 10, [Math.PI, -Math.PI / 2]);                      // este
  meseta(m, 170, 34, 18, 14, 7, [Math.PI, Math.PI / 2]);                       // colina noreste
  // arroyo al sur con puentes y vado
  rio(m, [[0, 128], [60, 122], [104, 132], [150, 124], [240, 130]], 8, [[190, 126, 6]]);
  camino(m, [[120, 180], [120, 150], [118, 128], [120, 112]], 6, 4);
  camino(m, [[120, 64], [120, 10]], 5, 4);
  camino(m, [[120, 152], [70, 156], [30, 146]], 4, 3); camino(m, [[120, 152], [170, 158], [212, 146]], 4, 3);
  camino(m, [[90, 88], [64, 72]], 4, 3); camino(m, [[150, 30], [120, 30]], 3, 3);
  // aldea humana (lado del jugador)
  pintar(m, 120, 158, 10, 4);
  obj(m, 'casa_humana', 98, 150, 0.15, 1); obj(m, 'casa_humana_01', 144, 150, -0.2, 1); obj(m, 'casa_humana_02', 84, 166, 0.4, 0.95);
  obj(m, 'casa_humana_03', 160, 168, -0.5, 0.95); obj(m, 'casa_humana', 64, 146, 1.2, 0.85); obj(m, 'casa_humana_02', 182, 148, -1.1, 0.85);
  obj(m, 'puente_01', 118, 130, Math.PI / 2 - 0.1, 1); obj(m, 'puente_02', 62, 123, Math.PI / 2 + 0.15, 0.85);
  // ruinas de la fortaleza sobre la meseta central
  pintar(m, 120, 88, 18, 4);
  obj(m, 'ruinas_zona', 120, 88, 0.1, 1); obj(m, 'ruinas_torre', 106, 78, 0, 1); obj(m, 'ruinas_torre', 136, 98, 2, 0.9);
  obj(m, 'ruinas_muro', 102, 94, Math.PI / 2, 1); obj(m, 'ruinas_muro_02', 138, 78, Math.PI / 2, 1); obj(m, 'ruinas_arcos', 124, 100, 0, 0.9); obj(m, 'ruinas_pilares', 112, 100, 0.3, 0.9);
  obj(m, 'ruinas_varias', 170, 34, 0.4, 0.9); obj(m, 'ruinas_arcos', 40, 62, 1.2, 0.9); obj(m, 'ruinas_pilares', 48, 76, 0, 0.9);
  // rocas sueltas y bosquecillos
  for (const [x, z, t] of [[84, 110, 'roca_tipo_b_01'], [160, 112, 'roca_tipo_b_02'], [150, 60, 'roca_tipo_b_03'], [86, 50, 'roca_tipo_b_04'], [100, 30, 'roca_ipo_b_05'], [140, 46, 'rocas_normal'], [70, 26, 'roca_tipo_c_pack'], [200, 54, 'rocas_media']])
    obj(m, t, x, z, rnd() * 6, 1 + rnd() * 0.3);
  bosque(m, 40, 70, 10, 10); bosque(m, 206, 100, 9, 9); bosque(m, 80, 36, 9, 9); bosque(m, 190, 150, 9, 9); bosque(m, 46, 108, 8, 7);
  zonas(m, 26); m.zonas.despliegue[0] = { x: 50, z: 140, w: 140, h: 28 }; m.zonas.despliegue[1] = { x: 50, z: 10, w: 140, h: 28 };
  m.zonas.base = [{ x: 120, z: 166 }, { x: 120, z: 16 }];
  aplanar(m, 120, 16, 10);
  acantilados(m); perimetro(m, ['rocas', 'arboles', 'ruinas']);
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
