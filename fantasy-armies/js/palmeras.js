// Palmeras propias, hechas por código en el estilo facetado de las casas y ruinas: tronco curvado de anillos
// (cada uno algo más ancho abajo y de un tono distinto), penacho de hojas largas que se arquean hacia abajo con
// el borde dentado de los folíolos, alguna hoja seca colgando y un racimo de cocos.
import * as THREE from 'three';
import { PROCEDURALES } from './activos.js';
import { Casa } from './casas.js';

const ARRIBA = new THREE.Vector3(0, 1, 0);
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const TRONCO = [0.42, 0.33, 0.22], TRONCO_O = [0.3, 0.23, 0.15];
const HOJA = [0.15, 0.32, 0.1], HOJA_C = [0.36, 0.5, 0.14], SECA = [0.55, 0.45, 0.24], COCO = [0.32, 0.22, 0.1];

// tramo de tronco entre dos puntos (prisma de 7 lados, algo más ancho abajo)
function tramo(c, a, b, rA, rB, rgb) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  const g = new THREE.CylinderGeometry(rB, rA, L * 1.04, 7, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(ARRIBA, d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  c.meter(g, 0, 0, 0, rgb, { varia: 0.14 });
}

// una hoja: nervio que sale de la copa y se arquea; a cada lado los folíolos en dientes de sierra,
// plegados en V hacia arriba. Se ve por las dos caras.
function hoja(c, o, ang, largo, alza, caida, ancho, rgb, puntaRgb) {
  const dx = Math.cos(ang), dz = Math.sin(ang), n = 9;
  const nervio = t => [o.x + dx * largo * t, o.y + alza * largo * t - caida * largo * t * t, o.z + dz * largo * t];
  const px = -dz, pz = dx; // lado
  const lado = (t, s, w, baja) => { const p = nervio(t); return [p[0] + px * s * w, p[1] - baja, p[2] + pz * s * w]; };
  const doble = (a, b, q, col) => { c.tri(a, b, q, col); c.tri(a, q, b, col); };
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, tm = (t0 + t1) / 2;
    const w0 = ancho * Math.sin(Math.PI * Math.min(1, t0 * 1.15 + 0.05)), w1 = ancho * Math.sin(Math.PI * Math.min(1, t1 * 1.15 + 0.05));
    const col = mezcla(rgb, puntaRgb, tm) .map(v => v * (0.92 + c.r() * 0.16));
    for (const s of [-1, 1]) {
      const pico = lado(tm + 0.04, s, Math.max(w0, w1) * 1.12, 0.12 + tm * 0.25); // diente del folíolo, algo caído
      doble(nervio(t0), lado(t0, s, w0 * 0.55, 0.05), pico, col);
      doble(nervio(t0), pico, nervio(t1), col.map(v => v * 0.9));
      doble(pico, lado(t1, s, w1 * 0.55, 0.05), nervio(t1), col.map(v => v * 1.04));
    }
  }
}

function palmera(sem, { alto = 8, curva = 1.3, hojas = 11, largo = 3.6, secas = 2, cocos = 4, anillos = 11 } = {}) {
  const c = new Casa(sem), r = (c.sinBordes = true, c.r);
  const giro = r() * 6.28, lx = Math.cos(giro), lz = Math.sin(giro);
  // tronco curvado: se inclina poco abajo y más arriba, con un leve zigzag
  const pts = [];
  for (let i = 0; i <= anillos; i++) {
    const t = i / anillos, desv = curva * t * t + Math.sin(t * 5 + sem) * 0.06;
    pts.push(new THREE.Vector3(lx * desv, alto * t, lz * desv));
  }
  for (let i = 0; i < anillos; i++) {
    const t = i / anillos, rA = 0.3 - t * 0.12 + (i === 0 ? 0.12 : 0), rB = 0.3 - (i + 1) / anillos * 0.12;
    tramo(c, pts[i], pts[i + 1], rA, rB * 0.86, i % 2 ? TRONCO : TRONCO_O); // el estrechamiento marca cada anillo
    tramo(c, pts[i + 1].clone().add(new THREE.Vector3(0, -0.12, 0)), pts[i + 1].clone().add(new THREE.Vector3(0, 0.02, 0)), rB * 0.86, rB * 1.02, TRONCO_O);
  }
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + r(); c.prisma(4, 0.05, 0.16, 0.5, Math.cos(a) * 0.38, 0.12, Math.sin(a) * 0.38, TRONCO_O, { rz: Math.cos(a) * 0.9, rx: -Math.sin(a) * 0.9 }); } // raíces al pie
  const cima = pts[anillos];
  c.bola(0.36, cima.x, cima.y + 0.05, cima.z, mezcla(TRONCO, HOJA, 0.4), { sy: 0.8 });
  // hojas: dos pisos, las de arriba más alzadas
  for (let k = 0; k < hojas; k++) {
    const a = k / hojas * 6.28 + (r() - 0.5) * 0.35, alta = k % 2 === 0;
    const L = largo * (0.82 + r() * 0.3) * (alta ? 0.9 : 1.05);
    hoja(c, cima, a, L, alta ? 0.75 : 0.3, alta ? 0.72 : 0.82, 0.48 + r() * 0.1, k % 4 === 3 ? mezcla(HOJA, HOJA_C, 0.4) : HOJA, HOJA_C);
  }
  for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + r(); hoja(c, cima, a, largo * 0.45, 1.6, 0.9, 0.3, mezcla(HOJA, HOJA_C, 0.5), HOJA_C); } // hojas jóvenes que salen hacia arriba
  for (let k = 0; k < secas; k++) { const a = r() * 6.28; hoja(c, cima.clone().add(new THREE.Vector3(0, -0.25, 0)), a, largo * 0.7, -0.5, 0.9, 0.3, SECA, mezcla(SECA, [0.4, 0.3, 0.18], 0.6)); }
  for (let k = 0; k < cocos; k++) { const a = k / cocos * 6.28 + r(); c.bola(0.26 + r() * 0.05, cima.x + Math.cos(a) * 0.32, cima.y - 0.3 - r() * 0.15, cima.z + Math.sin(a) * 0.32, COCO, { det: 0 }); }
  // la caja del modelo se centra en el pie del tronco, no en la copa (un triángulo nulo al otro lado)
  const R = largo * 1.3 + Math.abs(curva) + 0.5, q = [-lx * R, 0.01, -lz * R];
  c.tri(q, q, q, HOJA);
  return c.partes();
}

PROCEDURALES.planta_palmera = () => palmera(301, { alto: 8, curva: 1.4 });
PROCEDURALES.planta_palmera_02 = () => palmera(307, { alto: 10, curva: 0.6, hojas: 12, largo: 3.9, anillos: 13, cocos: 5 });
PROCEDURALES.planta_palmera_03 = () => palmera(311, { alto: 4.2, curva: 0.9, hojas: 9, largo: 3.0, anillos: 7, secas: 1, cocos: 2 });
