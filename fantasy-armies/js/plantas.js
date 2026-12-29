// Plantas bajas propias (sustituyen a los modelos de planta_01, planta_base y planta_flor_01), facetadas como las
// palmeras y las casas: lirios, matorral en roseta y mata con flores.
import * as THREE from 'three';
import { PROCEDURALES } from './activos.js';
import { Casa } from './casas.js';

const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const esc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
// material propio de las plantas: cada triángulo con su tono (se lee la triangulación), las dos caras de cada
// lámina y normales de follaje (hacia fuera del centro de la mata y hacia arriba), para que las hojas que dan
// de lado no se vuelvan negras ni las de arriba se quemen; sin el grano de piedra de las casas
function fin(c, k = 0.36) {
  const P = c.pos, C = c.col, n = P.length / 3; let hy = 0; for (let i = 1; i < P.length; i += 3) hy = Math.max(hy, P[i]);
  const pos = new Float32Array(n * 6), col = new Float32Array(n * 6), nor = new Float32Array(n * 6), v = new THREE.Vector3();
  for (let t = 0; t < n; t += 3) for (let j = 0; j < 3; j++) {
    const i = t + j, i2 = n + t + (j === 0 ? 0 : 3 - j); // la cara de atrás: mismo triángulo con el giro al revés
    v.set(P[i * 3], P[i * 3 + 1] - hy * 0.35, P[i * 3 + 2]).normalize().multiplyScalar(0.55).add(new THREE.Vector3(0, 0.8, 0)).normalize();
    const lum = (C[i * 3] * 0.3 + C[i * 3 + 1] * 0.59 + C[i * 3 + 2] * 0.11);
    for (const q of [i, i2]) { for (let e = 0; e < 3; e++) { pos[q * 3 + e] = P[i * 3 + e]; col[q * 3 + e] = Math.max(0.005, lum + (C[i * 3 + e] - lum) * 1.55) * k; } /* más saturado que la paleta de las casas */ nor[q * 3] = v.x; nor[q * 3 + 1] = v.y; nor[q * 3 + 2] = v.z; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return [{ geo: g, mat: Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 }), { userData: { apagado: true } }) }]; // apagado: sin el oscurecido que llevaba el helecho antiguo
}

// lámina de hoja: nervio que sale de o hacia (ang, inclinación) y se curva hacia abajo; plegada en V; dos caras
let PASO = 1; // tramos por hoja: en el campo de batalla («_mid», «_lod») la mitad, que de lejos no se nota y pesa la mitad
function lamina(c, o, ang, L, { alza = 1, caida = 0.4, ancho = 0.12, pliegue = 0.3, n = 6, base = [0.2, 0.4, 0.15], punta = [0.4, 0.55, 0.2], forma = 'lanza', giro = 0 } = {}) {
  const dx = Math.cos(ang), dz = Math.sin(ang), px = -dz, pz = dx;
  const k = 1 / Math.sqrt(1 + alza * alza); // largo real de la hoja, se alce lo que se alce
  const nervio = t => [o[0] + dx * L * k * t, Math.max(0.02, o[1] + alza * L * k * t - caida * L * t * t), o[2] + dz * L * k * t];
  const ancho_t = t => forma === 'oval' ? Math.sin(Math.PI * Math.min(1, t)) * ancho : forma === 'espada' ? ancho * (1 - t * 0.85) : ancho * Math.sin(Math.PI * Math.pow(t, 0.7)) * (1 - t * 0.3);
  const borde = (t, s) => { const p = nervio(t), w = ancho_t(t), tw = giro * t; return [p[0] + (px * Math.cos(tw)) * s * w, p[1] - pliegue * w + Math.sin(tw) * s * w * 0.5, p[2] + (pz * Math.cos(tw)) * s * w]; };
  const d = (a, b, q, col) => c.tri(a, b, q, col); // una sola cara: el material es de doble cara
  n = Math.max(2, Math.round(n * PASO));
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, col = mezcla(base, punta, (t0 + t1) / 2).map(v => v * (0.9 + c.r() * 0.18));
    for (const s of [-1, 1]) {
      d(nervio(t0), borde(t0, s), borde(t1, s), esc(col, s < 0 ? 0.88 : 1));
      d(nervio(t0), borde(t1, s), nervio(t1), esc(col, s < 0 ? 0.92 : 1.05));
    }
  }
  return nervio(1);
}

// 1 · lirios: hojas en espada y tres varas con flores lilas (tres pétalos caídos y tres alzados)
function lirios(sem) {
  const c = new Casa(sem), r = (c.sinBordes = true, c.r), V = [0.36, 0.56, 0.26], VC = [0.58, 0.72, 0.34];
  for (let k = 0; k < 11; k++) { const a = k / 11 * 6.28 + r() * 0.5; lamina(c, [Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08], a, 0.75 + r() * 0.4, { alza: 3.2, caida: 0.3 + r() * 0.4, ancho: 0.085, pliegue: 0.25, forma: 'espada', base: V, punta: VC, n: 5 }); }
  const LILA = [0.74, 0.62, 0.92], LILA_O = [0.56, 0.42, 0.8], AMAR = [0.95, 0.8, 0.3];
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + r(), x = Math.cos(a) * 0.15, z = Math.sin(a) * 0.15, h = 0.95 + r() * 0.3, tx = x + Math.cos(a) * 0.12, tz = z + Math.sin(a) * 0.12;
    c.prisma(4, 0.015, 0.022, h, (x + tx) / 2, h / 2, (z + tz) / 2, V, { rz: -Math.cos(a) * 0.1, rx: Math.sin(a) * 0.1 });
    c.prisma(5, 0.02, 0.05, 0.18, tx, h - 0.05, tz, [0.2, 0.36, 0.16]); // capullo verde
    for (let p = 0; p < 3; p++) { const b = p * 2.094 + r() * 0.3; lamina(c, [tx, h, tz], b, 0.3, { alza: 0.5, caida: 1.4, ancho: 0.1, pliegue: -0.1, forma: 'oval', base: LILA_O, punta: LILA, n: 3 });
      c.prisma(3, 0.004, 0.016, 0.09, tx + Math.cos(b) * 0.08, h + 0.02, tz + Math.sin(b) * 0.08, AMAR, { rz: -Math.cos(b) * 1.2, rx: Math.sin(b) * 1.2 }); } // barba amarilla
    for (let p = 0; p < 3; p++) { const b = p * 2.094 + 1.05 + r() * 0.3; lamina(c, [tx, h, tz], b, 0.26, { alza: 2.6, caida: 1.2, ancho: 0.08, pliegue: -0.15, forma: 'oval', base: LILA, punta: mezcla(LILA, [0.7, 0.6, 0.85], 0.4), n: 3 }); }
  }
  return fin(c);
}

// 2 · matorral en roseta: hojas largas y carnosas que se abren desde el centro, verde grisáceo, puntas más secas
function matorral(sem) {
  const c = new Casa(sem), r = (c.sinBordes = true, c.r), G = [0.4, 0.6, 0.36], GC = [0.58, 0.74, 0.42], SECA = [0.66, 0.6, 0.38];
  const pisos = [[12, 0.8, 0.8, 0.45], [10, 1.5, 0.85, 0.4], [7, 2.4, 0.7, 0.3]]; // n, alza, largo, caída
  pisos.forEach(([n, alza, L, caida], j) => {
    for (let k = 0; k < n; k++) { const a = k / n * 6.28 + j * 0.4 + r() * 0.3;
      lamina(c, [0, 0.05 + j * 0.06, 0], a, L * (0.85 + r() * 0.3), { alza, caida: caida * (0.8 + r() * 0.4), ancho: 0.11 - j * 0.015, pliegue: 0.45, forma: 'lanza', base: esc(G, 0.8 + j * 0.1), punta: r() < 0.12 ? SECA : GC, n: 6, giro: (r() - 0.5) * 0.8 }); }
  });
  for (let k = 0; k < 4; k++) { const a = r() * 6.28; c.bola(0.07, Math.cos(a) * 0.5, 0.03, Math.sin(a) * 0.5, [0.38, 0.33, 0.26], { sy: 0.5 }); } // guijarros
  return fin(c);
}

// 3 · mata con flores: montón de hojas anchas en cúpula, flores blancas de cinco pétalos y piedras al pie
function mata(sem) {
  const c = new Casa(sem), r = (c.sinBordes = true, c.r), V = [0.3, 0.54, 0.18], VC = [0.52, 0.74, 0.26];
  for (let k = 0; k < 44; k++) { // hojas repartidas por una cúpula, cada una apuntando hacia fuera de la superficie
    const u = (k + 0.5) / 44, el = Math.acos(1 - u * 0.92), a = k * 2.39996 + r() * 0.4, R = 0.42 + r() * 0.06;
    const cx = Math.sin(el) * Math.cos(a) * R, cy = Math.cos(el) * R * 1.5 + 0.12, cz = Math.sin(el) * Math.sin(a) * R;
    lamina(c, [cx * 0.7, cy * 0.8, cz * 0.7], a + (r() - 0.5) * 0.5, 0.38 + r() * 0.1, { alza: Math.cos(el) / Math.max(0.3, Math.sin(el)) * 1.2 + 0.3, caida: 0.35, ancho: 0.13, pliegue: 0.25, forma: 'oval', base: esc(V, 0.85 + r() * 0.35), punta: VC, n: 4 });
  }
  const B = [0.97, 0.96, 0.92], AM = [0.95, 0.78, 0.2];
  for (let k = 0; k < 9; k++) {
    const a = k * 2.39996 + 0.7, el = 0.25 + (k / 9) * 0.9, fx = Math.sin(el) * Math.cos(a) * 0.55, fy = Math.cos(el) * 0.6 + 0.2, fz = Math.sin(el) * Math.sin(a) * 0.55;
    for (let p = 0; p < 5; p++) lamina(c, [fx, fy, fz], p * 1.2566 + a, 0.13, { alza: 0.3, caida: 0.1, ancho: 0.075, pliegue: -0.05, forma: 'oval', base: B, punta: esc(B, 1.04), n: 2 });
    c.bola(0.028, fx, fy + 0.035, fz, AM, {});
  }
  for (const [x, z, s] of [[0.45, 0.25, 0.14], [-0.35, 0.4, 0.1], [0.1, -0.5, 0.12]]) c.bola(s, x, s * 0.3, z, [0.45, 0.43, 0.4], { sy: 0.6, tor: 0.03 });
  return fin(c);
}

// el mismo modelo para el campo («_mid») y para las matas pequeñas («_lod»)
for (const [t, f] of [['planta_01', () => lirios(401)], ['planta_base', () => matorral(409)], ['planta_flor_01', () => mata(419)]])
  for (const v of ['', '_mid', '_lod']) PROCEDURALES[t + v] = () => { PASO = v ? 0.5 : 1; try { return f(); } finally { PASO = 1; } };
