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
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) { m.suelo[j * m.gw + i] = 0; } // sin manchas de tierra anaranjada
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
function camino(m, pts, ancho, t = 4) { t = 4; // todos los caminos de empedrado beige (sin arena anaranjada)
  for (let k = 0; k < pts.length - 1; k++) {
    const [a, b] = [pts[k], pts[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0; s <= d; s += 1) { const x = a[0] + (b[0] - a[0]) * s / d, z = a[1] + (b[1] - a[1]) * s / d; pintar(m, x, z, ancho / 2, t); }
  }
}
// río: baja el terreno bajo el nivel del agua y pinta agua; 'vados' quedan someros (pantano)
const ORILLAS = [];
// Piedras pequeñas en las orillas (se colocan al final para no tapar puentes ni vados).
function piedrasOrilla(m) {
  const tipos = ['roca_tipo_b_01', 'roca_tipo_b_02', 'roca_tipo_b_03', 'roca_tipo_b_04', 'roca_ipo_b_05', 'rocas_normal'];
  const puentes = m.objetos.filter(o => o.t.startsWith('puente'));
  for (const { pts, ancho, vados } of ORILLAS) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [a, b] = [pts[k], pts[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
      for (let s = 0; s < L; s += 2.5 + rnd() * 3) {
        for (const lado of [-1, 1]) {
          if (rnd() < 0.35) continue;
          const d = ancho / 2 + 0.3 + rnd() * 2.2;
          const x = a[0] + ux * s - uz * d * lado, z = a[1] + uz * s + ux * d * lado;
          if (x < 3 || z < 3 || x > m.ancho - 3 || z > m.alto - 3) continue;
          if (puentes.some(p => Math.hypot(p.x - x, p.z - z) < 9) || vados.some(v => Math.hypot(v[0] - x, v[1] - z) < v[2] + 3)) continue;
          m.objetos.push({ t: tipos[Math.floor(rnd() * tipos.length)], x, z, r: rnd() * 6.28, s: 0.1 + rnd() * 0.1, orilla: true });
        }
      }
    }
  }
  ORILLAS.length = 0;
}
function rio(m, pts, ancho, vados = [], lava = false) {
  if (!lava) ORILLAS.push({ pts, ancho, vados });
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    const x = i * CELDA, z = j * CELDA; let dmin = Infinity;
    for (let k = 0; k < pts.length - 1; k++) dmin = Math.min(dmin, distSeg(x, z, pts[k], pts[k + 1]));
    const k = m.idxV(i, j);
    const enVado = vados.some(v => Math.hypot(x - v[0], z - v[1]) < v[2]);
    if (dmin < ancho / 2) m.alturas[k] = enVado ? m.nivelAgua + 0.25 : lava ? m.nivelAgua - 0.2 : m.nivelAgua - 1.6;
    else if (dmin < ancho / 2 + 6) m.alturas[k] = Math.min(m.alturas[k], m.nivelAgua + 0.3 + (dmin - ancho / 2) * 0.35);
  }
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const x = (i + 0.5) * CELDA, z = (j + 0.5) * CELDA; let dmin = Infinity;
    for (let k = 0; k < pts.length - 1; k++) dmin = Math.min(dmin, distSeg(x, z, pts[k], pts[k + 1]));
    const enVado = vados.some(v => Math.hypot(x - v[0], z - v[1]) < v[2]);
    if (dmin < ancho / 2) m.suelo[j * m.gw + i] = enVado ? (lava ? 5 : 6) : (lava ? 8 : 7);
    else if (dmin < ancho / 2 + 3) m.suelo[j * m.gw + i] = lava ? 5 : 2; // orillas de arena (o de roca junto a la lava)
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
  const ANCHO_RAMPA = opciones.anchoRampa || 8, LARGO_RAMPA = alto * 1.15; // rampa empinada (pendiente justo por debajo del límite), excavada hacia dentro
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
    if (ra && dist > -LARGO_RAMPA - 1) {
      // la rampa se excava en la meseta: empieza al pie del acantilado y sube hacia dentro,
      // así no invade el terreno de abajo ni corta el paso
      f = Math.min(1, Math.max(0, (1 - dist) / LARGO_RAMPA));
      const lateral = Math.max(0, ra.lat - ANCHO_RAMPA / 2) / 1.5; // bordes de la rampa: también acantilado
      const fc = dist < 0 ? 1 : dist < 1.6 ? 1 - dist / 1.6 : 0;
      f = f * (1 - Math.min(1, lateral)) + fc * Math.min(1, lateral);
    } else f = dist < 0 ? 1 : dist < 1.6 ? 1 - dist / 1.6 : 0; // acantilado casi vertical
    m.alturas[k] = Math.max(m.alturas[k], (opciones.base ?? 0) + alto * f + (f >= 1 ? (ruidoBorde(px / 9, pz / 9) - 0.5) * 0.8 : 0));
  }
  // las rampas se pavimentan en piedra beige para que se vea claro por dónde se sube
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const px = (i + 0.5) * CELDA, pz = (j + 0.5) * CELDA, dx = (px - x) / rx, dz = (pz - z) / rz;
    const ang = Math.atan2(dz, dx), rr = 1 + (ruidoBorde(Math.cos(ang) * 2 + 5, Math.sin(ang) * 2 + 5) - 0.5) * 0.25;
    const dist = (Math.hypot(dx, dz) / rr - 1) * Math.min(rx, rz);
    const ra = enRampa(px, pz);
    if (ra && ra.lat < ANCHO_RAMPA / 2 - 0.5 && dist < 1.5 && dist > 1 - LARGO_RAMPA) m.suelo[j * m.gw + i] = 4;
  }
  MESETAS.push({ x, z, rx, rz, alto, rampas, ANCHO_RAMPA, LARGO_RAMPA });
}
// Pinta de roca los acantilados y pone rocas de desfiladero a lo largo del borde (sin tapar las rampas).
function acantilados(m, tipos = ['rocas_desfiladero', 'roca_alta', 'rocas_media', 'roca_alta_02']) {
  const w = m.gw + 1, A = m.alturas;
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const h = [A[j * w + i], A[j * w + i + 1], A[(j + 1) * w + i], A[(j + 1) * w + i + 1]];
    if (Math.max(...h) - Math.min(...h) > PENDIENTE_MAX * 0.8 && m.suelo[j * m.gw + i] < 7) m.suelo[j * m.gw + i] = 5;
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
// Cierra el perímetro del mapa con tramos de rocas, árboles y ruinas, a profundidad irregular
// (entrantes y salientes) para que el borde no parezca una línea recta.
// Borde del mapa: sin filas de rocas. Algunos grupos sueltos e irregulares cerca del límite,
// para que el campo se funda con el bosque exterior (el límite se marca con una línea blanca).
function perimetro(m, estilos = ['rocas', 'arboles']) {
  const lados = [[0, 0, 1, 0, m.ancho], [m.ancho, 0, 0, 1, m.alto], [m.ancho, m.alto, -1, 0, m.ancho], [0, m.alto, 0, -1, m.alto]];
  for (const [x0, z0, dx, dz, L] of lados) {
    const nx = -dz, nz = dx;
    for (let s = 8 + rnd() * 10; s < L - 6; s += 14 + rnd() * 22) {
      const est = estilos[Math.floor(rnd() * estilos.length)], n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const prof = 1 + rnd() * 6, x = x0 + dx * (s + (rnd() - 0.5) * 6) + nx * prof, z = z0 + dz * (s + (rnd() - 0.5) * 6) + nz * prof;
        const t = est === 'arboles' ? ARBOL : ROCA;
        m.objetos.push({ t, x, z, r: rnd() * 6.28, s: (est === 'arboles' ? 0.85 : 0.5) + rnd() * 0.4 });
      }
    }
  }
}
// Puente de piedra centrado en (x, z) que cruza un río cuya corriente lleva el ángulo 'a'.
function puenteEn(m, x, z, a, s = 0.8, t = 'puente_01') { m.objetos.push({ t, x, z, r: -(a + Math.PI / 2), s }); }
// Puente + camino alineado: el camino sale recto por los dos extremos del puente (eje perpendicular
// a la corriente) y luego sigue hasta los destinos dados.
function puenteConCamino(m, x, z, a, destA, destB, s = 0.85) {
  puenteEn(m, x, z, a, s);
  const ex = -Math.sin(a), ez = Math.cos(a), L = 16 * s / 2;
  const e1 = [x + ex * L, z + ez * L], e2 = [x - ex * L, z - ez * L];
  const f1 = [x + ex * (L + 8), z + ez * (L + 8)], f2 = [x - ex * (L + 8), z - ez * (L + 8)];
  const [ida, vuelta] = ez > 0 ? [destA, destB] : [destB, destA];
  camino(m, [e1, f1, ida], 4, 4); camino(m, [e2, f2, vuelta], 4, 4);
}
// Pueblo decorativo fuera del campo de juego (en una esquina): no se puede pisar.
function pueblo(m, x, z, casas) { return; /* casas quitadas por ahora */ (m.pueblo ||= []).push({ x, z, r: 16, casas: casas.map(([t, dx, dz, r, s]) => ({ t, x: x + dx, z: z + dz, r, s })) }); }

let semilla = 1;
const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
let ARBOL = 'arbol_normal_01'; // un único tipo de árbol por mapa
let ROCA = 'roca_alta'; // y un único tipo de roca
const ARBOLES = { get length() { return 1; }, 0: null };
function bosque(m, x, z, r, n) {
  const tipos = [ARBOL];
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

// Tierra firme siempre por encima del agua (solo las celdas de agua quedan por debajo).
function secar(m) {
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    let agua = false;
    for (let dj = -1; dj <= 0; dj++) for (let di = -1; di <= 0; di++) { const a = i + di, b = j + dj; if (m.dentro(a, b) && m.suelo[b * m.gw + a] >= 7) agua = true; }
    const k = m.idxV(i, j);
    if (!agua) m.alturas[k] = Math.max(m.alturas[k], m.nivelAgua + 0.35);
  }
}

// ---------------- Tierras Orcas: río de lava con dos pasos de roca ----------------
function orco() {
  semilla = 91; ARBOL = 'arbol_roto'; ROCA = 'roca_orca_oscura';
  const m = new Mapa(130, 96);
  m.tono = 'volcanico';
  m.nombre = 'Tierras Orcas'; m.descripcion = 'Páramo orco cruzado por un río de lava. Solo se pasa por dos lenguas de roca; mesetas oscuras a cada lado.';
  base(m, 63, 1.8);
  for (let k = 0; k < m.suelo.length; k++) m.suelo[k] = 2; // páramo de arena
  meseta(m, 24, 72, 12, 9, 6, [0]); meseta(m, 106, 24, 12, 9, 6, [Math.PI]);
  meseta(m, 98, 74, 9, 7, 4, [Math.PI, -Math.PI / 2]); meseta(m, 32, 22, 9, 7, 4, [0, Math.PI / 2]);
  rio(m, [[0, 44], [24, 52], [48, 42], [72, 52], [100, 44], [130, 50]], 7, [[34, 47, 5], [90, 48, 5]], true);
  camino(m, [[34, 90], [34, 47], [34, 6]], 4); camino(m, [[90, 90], [90, 48], [90, 6]], 4);
  for (const [x, z] of [[60, 70], [70, 26], [14, 40], [118, 60], [50, 82], [80, 14]]) obj(m, ROCA, x, z, rnd() * 6, 0.6 + rnd() * 0.3);
  zonasC(m, 16);
  acantilados(m, ['roca_orca_oscura']); perimetro(m, ['orcas', 'rocas']);
  return m;
}

// ======== ESCENARIOS COMPACTOS (estilo diorama: todo el campo cabe casi en una pantalla) ========
function zonasC(m, prof = 20, margen = 14) {
  m.zonas = {
    despliegue: [{ x: margen, z: m.alto - prof - 6, w: m.ancho - margen * 2, h: prof }, { x: margen, z: 6, w: m.ancho - margen * 2, h: prof }],
    base: [{ x: m.ancho / 2, z: m.alto - 10 }, { x: m.ancho / 2, z: 10 }],
  };
}

// ---------------- 0. Tierras del Reino (territorio humano) ----------------
function reino() {
  semilla = 77; ARBOL = 'arbol_normal_01'; ROCA = 'roca_alta'; const m = new Mapa(130, 96);
  m.nombre = 'Tierras del Reino'; m.descripcion = 'Territorio humano: un río ancho atraviesa el campo de lado a lado y solo se cruza por tres puentes de piedra. Mesetas con rampas a cada lado.';
  base(m, 41, 1.6);
  meseta(m, 22, 72, 12, 10, 6, [0, -Math.PI / 2]);          // meseta suroeste (lado del jugador)
  meseta(m, 108, 24, 12, 10, 6, [Math.PI, Math.PI / 2]);    // meseta noreste (lado rival)
  // río en S que cruza todo el mapa
  const R = [[0, 36], [22, 50], [46, 42], [70, 54], [94, 44], [116, 56], [130, 50]];
  rio(m, R, 8);
  // tres puentes de piedra
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // caminos hacia los puentes
  const pu = [1, 3, 4].map(k => mid(R[k], R[k + 1]));
  [1, 3, 4].forEach((k, n) => { const [x, z] = pu[n]; puenteConCamino(m, x, z, ang(R[k], R[k + 1]), [x + (65 - x) * 0.3, 84], [x + (65 - x) * 0.3, 12]); });
  camino(m, [[20, 84], [110, 84]], 4, 3); camino(m, [[20, 12], [110, 12]], 4, 3);
  // aldea humana al sur
  pueblo(m, -9, m.alto + 2, [['casa_humana', 0, 0, 0.6, 0.8], ['casa_humana_01', 3, -11, 1.2, 0.75]]);
  pueblo(m, m.ancho + 9, m.alto + 2, [['casa_humana_03', 0, 0, -0.6, 0.8], ['casa_humana_02', -3, -11, -1.2, 0.75]]);
  pueblo(m, -9, -2, [['casa_humana_02', 0, 0, 2.4, 0.8], ['casa_humana', 3, 11, 2, 0.75]]);
  pueblo(m, m.ancho + 9, -2, [['casa_humana_01', 0, 0, -2.4, 0.8], ['casa_humana_03', -3, 11, -2, 0.75]]);
  // ruinas en las mesetas y junto al río
  for (const [x, z, t] of [[38, 62, 'roca_tipo_b_01'], [92, 64, 'roca_tipo_b_02'], [36, 30, 'roca_tipo_b_03'], [86, 34, 'rocas_normal'], [56, 60, 'roca_tipo_c_pack'], [76, 38, 'roca_tipo_b_04']])
    obj(m, t, x, z, rnd() * 6, 0.85);
  bosque(m, 46, 66, 5, 5); bosque(m, 86, 26, 5, 5); bosque(m, 30, 22, 5, 5); bosque(m, 100, 70, 5, 5);
  obj(m, 'casa_ruina', 16, 30, 0.6, 1);
  m.zonas = { despliegue: [{ x: 36, z: 72, w: 60, h: 16 }, { x: 34, z: 8, w: 60, h: 16 }], base: [{ x: 66, z: 86 }, { x: 64, z: 10 }] };
  aplanar(m, 66, 86, 7); aplanar(m, 64, 10, 7);
  piedrasOrilla(m); acantilados(m); perimetro(m, ['rocas', 'arboles', 'rocas']);
  return m;
}

// ---------------- 1. Valle del Cruce ----------------
function valle() {
  semilla = 11; ARBOL = 'arbol_normal_03'; ROCA = 'rocas_media'; const m = new Mapa(120, 90);
  m.nombre = 'Valle del Cruce'; m.descripcion = 'Un río cruza el valle: un puente, un vado y dos colinas rocosas con rampas.';
  base(m, 3, 1.8);
  meseta(m, 24, 46, 12, 10, 6, [0, Math.PI / 2]); meseta(m, 98, 42, 12, 10, 6, [Math.PI, -Math.PI / 2]);
  rio(m, [[0, 46], [40, 42], [70, 48], [120, 44]], 6, [[88, 46, 4]]);
  camino(m, [[60, 90], [60, 0]], 4, 3);
  obj(m, 'puente_01', 60, 46, Math.PI / 2, 0.7);
  bosque(m, 40, 70, 7, 8); bosque(m, 82, 20, 7, 8); bosque(m, 24, 44, 5, 4);
  pueblo(m, -12, m.alto + 8, [['casa_humana_01', 0, 0, 0.5, 0.8], ['casa_humana_02', 12, 6, 0.2, 0.75]]);
  obj(m, 'rocas_media', 78, 66, 1, 0.8);
  zonasC(m, 18); piedrasOrilla(m); acantilados(m); perimetro(m, ['arboles', 'rocas', 'arboles']);
  return m;
}

// ---------------- 2. Abadía en Ruinas (captura de bandera) ----------------
function abadia() {
  semilla = 23; ARBOL = 'arbol_normal_01'; ROCA = 'roca_alta_02'; const m = new Mapa(128, 100);
  m.nombre = 'Abadía en Ruinas'; m.descripcion = 'La abadía en una meseta central con cuatro rampas; bosque al oeste y arroyo con vado al este. Ideal para la captura de bandera.';
  base(m, 9, 1.6);
  meseta(m, 64, 50, 18, 14, 5, [Math.PI / 2, -Math.PI / 2, 0, Math.PI]); pintar(m, 64, 50, 12, 4);
  obj(m, 'ruina_grande', 62, 46, 0, 1); obj(m, 'columnata_ruina', 70, 57, 0.2, 0.8); obj(m, 'muro_ruina', 30, 76, 0.4, 1); obj(m, 'arco_ruina', 96, 76, -0.3, 1); obj(m, 'esquina_ruina', 30, 24, 2.2, 1);
  bosque(m, 18, 50, 12, 18);
  rio(m, [[106, 0], [102, 34], [108, 60], [104, 100]], 6, [[104, 48, 4]]);
  obj(m, 'rocas_pico', 90, 66, 0, 0.7); obj(m, 'roca_alta_02', 88, 32, 0, 0.7);
  camino(m, [[64, 100], [64, 0]], 4, 4);
  zonasC(m, 18); m.zonas.base = [{ x: 64, z: 92 }, { x: 64, z: 8 }];
  pueblo(m, -12, m.alto + 8, [['casa_humana', 0, 0, 0.6, 0.8], ['casa_humana_03', 12, 6, 0.2, 0.75]]); pueblo(m, m.ancho + 12, -8, [['casa_humana_02', 0, 0, 2.6, 0.8], ['casa_humana_01', -12, -6, 3, 0.75]]);
  piedrasOrilla(m); acantilados(m); perimetro(m, ['arboles', 'rocas']);
  return m;
}

// ---------------- 3. Paso del Desfiladero ----------------
function desfiladero() {
  semilla = 37; ARBOL = 'arbol_normal_03'; ROCA = 'rocas_pico'; const m = new Mapa(120, 96);
  m.nombre = 'Paso del Desfiladero'; m.descripcion = 'Dos mesetas separadas por un cañón rocoso; se baja por tres rampas. Altura y emboscadas.';
  base(m, 5, 1.5);
  meseta(m, 60, 82, 52, 14, 6, [-Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6, -Math.PI / 2]);
  meseta(m, 60, 14, 52, 14, 6, [Math.PI / 2 - 0.6, Math.PI / 2 + 0.6, Math.PI / 2]);
  pintar(m, 60, 48, 18, 0);
  obj(m, 'roca_alta', 40, 48, 0, 0.7); obj(m, 'rocas_media', 82, 46, 0.5, 0.6); obj(m, 'rocas_normal', 60, 40, 1, 0.7); obj(m, 'rocas_pico', 60, 58, 0, 0.6);
  bosque(m, 20, 80, 6, 6); bosque(m, 100, 16, 6, 6);
  zonasC(m, 16);
  piedrasOrilla(m); acantilados(m); perimetro(m, ['rocas', 'arboles']);
  return m;
}

// ---------------- 4. Llanura de Hierba ----------------
function llanura() {
  semilla = 51; ARBOL = 'arbol_normal_01'; ROCA = 'rocas_normal'; const m = new Mapa(100, 76);
  m.nombre = 'Llanura de Hierba'; m.descripcion = 'Campo abierto y pequeño para batallas rápidas, con un montículo en el centro.';
  base(m, 21, 1.4);
  meseta(m, 50, 38, 8, 6, 3, [0, Math.PI]);
  bosque(m, 14, 38, 6, 6); bosque(m, 86, 38, 6, 6);
  obj(m, 'roca_tipo_c_pack', 34, 30, 0, 0.8); obj(m, 'roca_tipo_b_01', 66, 46, 0, 1);
  zonasC(m, 16, 10); piedrasOrilla(m); acantilados(m); perimetro(m, ['arboles', 'rocas']);
  return m;
}


// ======== UN TERRITORIO PARA CADA RAZA ========
function lago(m, x, z, rx, rz) {
  for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) {
    const d = Math.hypot((i * CELDA - x) / rx, (j * CELDA - z) / rz), k = m.idxV(i, j);
    if (d < 1) m.alturas[k] = m.nivelAgua - 1.6 * (1 - d * 0.6);
    else if (d < 1.35) m.alturas[k] = Math.min(m.alturas[k], m.nivelAgua + 0.3 + (d - 1) * 3);
  }
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const d = Math.hypot(((i + 0.5) * CELDA - x) / rx, ((j + 0.5) * CELDA - z) / rz);
    if (d < 1) m.suelo[j * m.gw + i] = 7; else if (d < 1.25) m.suelo[j * m.gw + i] = 2;
  }
}
// Enanos: Fortaleza de Piedra — todo gris, mucho desnivel: cañón central con dos grandes bastiones y terrazas
function enanos() {
  semilla = 131; ARBOL = 'arbol_normal_03'; ROCA = 'rocas_media';
  const m = new Mapa(130, 96); m.tono = 'piedra';
  m.nombre = 'Fortaleza de Piedra'; m.descripcion = 'Territorio enano: roca gris, bastiones altos y terrazas escalonadas a ambos lados de un cañón central.';
  base(m, 17, 2.4);
  for (let k = 0; k < m.suelo.length; k++) m.suelo[k] = 2; // suelo de piedra (el tono del mapa lo vuelve gris)
  meseta(m, 22, 48, 14, 22, 9, [0]); meseta(m, 108, 48, 14, 22, 9, [Math.PI]);      // bastiones laterales
  meseta(m, 65, 22, 16, 9, 5, [Math.PI / 2, 0, Math.PI]); meseta(m, 65, 74, 16, 9, 5, [-Math.PI / 2, 0, Math.PI]); // terrazas
  meseta(m, 65, 48, 7, 6, 3, [Math.PI / 2, -Math.PI / 2]);                            // otero central
  for (const [x, z] of [[40, 34], [90, 62], [44, 66], [86, 30], [64, 6], [64, 90], [12, 84], [118, 12]]) obj(m, ROCA, x, z, rnd() * 6, 0.9 + rnd() * 0.6);
  obj(m, 'plataforma_cuadrada', 46, 50, 0.3, 1);
  zonasC(m, 14);
  acantilados(m, [ROCA]); perimetro(m, ['rocas']);
  return m;
}
// Silvanos: Bosque Ancestral — bosque profundo con un lago central y un claro elevado
function silvanos() {
  semilla = 151; ARBOL = 'arbol_tipo_c_01'; ROCA = 'rocas_normal';
  const m = new Mapa(130, 96); m.tono = 'bosque';
  m.nombre = 'Bosque Ancestral'; m.descripcion = 'Territorio silvano: bosque profundo alrededor de un lago central. Claros estrechos y una loma con rampa.';
  base(m, 23, 1.4);
  for (let k = 0; k < m.suelo.length; k++) m.suelo[k] = 1;
  lago(m, 65, 48, 17, 11);
  meseta(m, 108, 70, 10, 8, 5, [Math.PI, -Math.PI / 2]); meseta(m, 22, 26, 10, 8, 5, [0, Math.PI / 2]);
  for (const [x, z, r, n] of [[22, 52, 11, 26], [108, 44, 11, 26], [44, 20, 8, 14], [86, 76, 8, 14], [40, 74, 6, 9], [92, 22, 6, 9], [65, 30, 5, 6], [65, 66, 5, 6]]) bosque(m, x, z, r, n);
  for (let k = 0; k < m.suelo.length; k++) if (m.suelo[k] === 0) m.suelo[k] = 1;
  lago(m, 65, 48, 17, 11); // se vuelve a marcar el agua después de los bosques
  zonasC(m, 14);
  acantilados(m); perimetro(m, ['arboles']);
  return m;
}
// Bestiales: Colinas Salvajes — sierra montañosa al este, colinas y bosquetes dispersos
function bestiales() {
  semilla = 171; ARBOL = 'arbol_tipo_c_01'; ROCA = 'roca_alta_02';
  const m = new Mapa(130, 96);
  m.nombre = 'Colinas Salvajes'; m.descripcion = 'Territorio bestial: dos colinas en los extremos y una tercera hacia el centro, entre bosquetes donde emboscar.';
  base(m, 29, 2.8);
  // composición a tercios: dos colinas en los extremos y una tercera hacia el centro, sin estar en él
  meseta(m, 20, 40, 13, 14, 9, [0, -Math.PI / 2]);           // extremo oeste
  meseta(m, 110, 56, 13, 14, 9, [Math.PI, Math.PI / 2]);     // extremo este
  meseta(m, 78, 36, 11, 10, 7, [Math.PI, Math.PI / 2]);      // tercera, en el tercio derecho
  elevar(m, 46, 60, 14, 2.5); elevar(m, 60, 26, 10, 2);
  for (const [x, z, r, n] of [[44, 62, 7, 10], [92, 76, 6, 8], [36, 20, 6, 8], [62, 50, 5, 6], [104, 22, 6, 8], [16, 70, 6, 8]]) bosque(m, x, z, r, n);
  for (const [x, z] of [[58, 42], [94, 52], [30, 58]]) obj(m, ROCA, x, z, rnd() * 6, 1 + rnd() * 0.4);
  zonasC(m, 14);
  acantilados(m, [ROCA]); perimetro(m, ['arboles', 'rocas']);
  return m;
}
// Elfos: Agujas de Plata — prado verde con agujas de roca altas y pocos árboles
function elfos() {
  semilla = 191; ARBOL = 'arbol_normal_02'; ROCA = 'rocas_pico';
  const m = new Mapa(130, 96); m.rocasExt = 0.45;
  m.nombre = 'Prados del Alba'; m.descripcion = 'Territorio elfo: un prado abierto salpicado de rocas altas y un gran mirador elevado en el centro.';
  base(m, 37, 1.2);
  meseta(m, 65, 48, 24, 16, 6, [Math.PI / 2, -Math.PI / 2]);
  for (let k = 0; k < 16; k++) { const x = 12 + rnd() * 106, z = 26 + rnd() * 44; if (Math.hypot((x - 65) / 1.5, z - 48) > 22) obj(m, ROCA, x, z, rnd() * 6, 1.2 + rnd() * 0.7); }
  for (const [x, z] of [[30, 30], [100, 66], [20, 66]]) bosque(m, x, z, 3, 2);
  zonasC(m, 14);
  acantilados(m, [ROCA]); perimetro(m, ['rocas', 'arboles']);
  return m;
}
// Gnomos: Llanos de Arena — tierra beige, formaciones de roca beige en rejilla, sin árboles ni agua
function gnomos() {
  semilla = 211; ARBOL = 'arbol_normal_01'; ROCA = 'rocas_media';
  const m = new Mapa(130, 96); m.tono = 'arena';
  m.nombre = 'Llanos de Arena'; m.descripcion = 'Territorio gnomo: tierra beige sin agua ni árboles, con mesetas bajas en escalera y formaciones de roca ordenadas.';
  base(m, 43, 1.6);
  for (let k = 0; k < m.suelo.length; k++) m.suelo[k] = 2;
  meseta(m, 32, 48, 10, 12, 4, [0, Math.PI / 2]); meseta(m, 98, 48, 10, 12, 4, [Math.PI, -Math.PI / 2]); meseta(m, 65, 48, 6, 6, 7, [Math.PI / 2, -Math.PI / 2]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) obj(m, ROCA, 20 + i * 30 + (j ? 15 : 0), 30 + j * 36, rnd() * 6, 0.9 + rnd() * 0.3);
  camino(m, [[10, 48], [120, 48]], 4);
  obj(m, 'plataforma_redonda', 98, 26, 0, 1);
  zonasC(m, 14);
  acantilados(m, [ROCA]); perimetro(m, ['rocas']);
  return m;
}

// Desierto: Valle de las Agujas — cañón de arena entre dos paredes altas cubiertas de agujas de roca
function desierto() {
  semilla = 263; ARBOL = 'arbol_roto'; ROCA = 'roca_alta';
  const m = new Mapa(130, 96); m.tono = 'arena'; m.rocasExt = 1;
  m.nombre = 'Valle de las Agujas'; m.descripcion = 'Desierto: un valle de arena encajonado entre dos paredes de roca alta, con un estrechamiento en el centro.';
  base(m, 59, 1.4);
  for (let k = 0; k < m.suelo.length; k++) m.suelo[k] = 2;
  meseta(m, 4, 48, 26, 56, 11, [0]); meseta(m, 126, 48, 26, 56, 11, [Math.PI]);          // paredes del valle
  meseta(m, 65, 48, 10, 9, 7, []);                                                        // peñón central: divide el valle en dos pasos
  for (let k = 0; k < 26; k++) { const izq = k % 2, x = izq ? 4 + rnd() * 22 : 104 + rnd() * 22, z = 6 + rnd() * 84; obj(m, ROCA, x, z, rnd() * 6, 1.1 + rnd() * 0.8); }
  for (const [x, z] of [[65, 48]]) for (let k = 0; k < 4; k++) obj(m, ROCA, x + (rnd() - 0.5) * 8, z + (rnd() - 0.5) * 8, rnd() * 6, 1 + rnd() * 0.5);
  for (const [x, z] of [[52, 30], [78, 66], [44, 58], [86, 38], [60, 72], [70, 24]]) obj(m, ROCA, x, z, rnd() * 6, 0.9 + rnd() * 0.5);
  zonasC(m, 14, 34);
  acantilados(m, [ROCA]); perimetro(m, ['rocas']);
  return m;
}

const dir = new URL('../maps/', import.meta.url);
const lista = [];
const RAZA_MAPA = { reino: 'humanos', orco: 'orcos', enanos: 'enanos', silvanos: 'silvanos', bestiales: 'bestiales', elfos: 'elfos', gnomos: 'gnomos', desierto: null };
for (const [id, fn] of [['reino', reino], ['elfos', elfos], ['enanos', enanos], ['orco', orco], ['gnomos', gnomos], ['bestiales', bestiales], ['silvanos', silvanos], ['desierto', desierto]].filter(([id]) => !process.env.SOLO || process.env.SOLO.split(',').includes(id))) {
  const m = fn(); m.arbol = ARBOL; m.roca = ROCA; secar(m);
  // todas las rocas del mapa con el mismo modelo
  for (const o of m.objetos) if (/^roca/.test(o.t)) o.t = ROCA;
  // nada de rocas, plantas ni árboles sobre caminos, empedrados o rampas
  const enCamino = (x, z, r) => { for (let a = 0; a < 6; a++) for (const d of [0, r]) { const [i, j] = m.celdaDe(x + Math.cos(a) * d, z + Math.sin(a) * d); if (m.dentro(i, j) && (m.suelo[j * m.gw + i] === 3 || m.suelo[j * m.gw + i] === 4)) return true; } return false; };
  m.objetos = m.objetos.filter(o => o.t.startsWith('puente') || /ruina/.test(o.t) || !enCamino(o.x, o.z, 1.2));
  m.objetos = m.objetos.filter(o => { const [i, j] = m.celdaDe(o.x, o.z); return o.t.startsWith('puente') || !m.dentro(i, j) || m.suelo[j * m.gw + i] < 7; }); // nada dentro del agua
  m.calcularBloqueo();
  writeFileSync(new URL(id + '.json', dir), JSON.stringify(m.aJSON()));
  lista.push({ id, raza: RAZA_MAPA[id], archivo: id + '.json', nombre: m.nombre, descripcion: m.descripcion, ancho: m.ancho, alto: m.alto });
  console.log(id, m.objetos.length, 'objetos');
}
if (process.env.SOLO) { // solo algunos mapas: se actualizan en el índice existente sin tocar los demás
  const prev = JSON.parse((await import('fs')).readFileSync(new URL('indice.json', dir), 'utf8'));
  for (const e of lista) { const k = prev.findIndex(p => p.id === e.id); if (k >= 0) prev[k] = e; else prev.push(e); }
  writeFileSync(new URL('indice.json', dir), JSON.stringify(prev, null, 1));
} else writeFileSync(new URL('indice.json', dir), JSON.stringify(lista, null, 1));
