// Dibujo del escenario: malla de terreno con mezcla de 8 texturas de suelo, agua y objetos.
// Lo comparten el juego y el editor de mapas.
import * as THREE from 'three';
import { SUELOS, OBJETO } from './datos.js';
import { textura, modelo, urlActivo } from './activos.js';
import './ruinas.js';
import { NIEVE_CASAS } from './casas.js';
import { puentesPropios, manchar, aclarar } from './render/puentes.js';
import { orillas } from './render/orillas.js';
import './pueblos.js';
import './ruinas_raza.js';
import './arcano.js';
import './palmeras.js';
import './plantas.js';
import { CELDA } from './mapa.js';
import { listoLOD, geometriaLejana } from './render/lod.js';

// ---------- mapas de desplazamiento (relieve fino) ----------
const DESPL = {};
let promDespl = null;
// tono por bloques triangulares de ~2,5 m (rejilla oblicua): nunca casillas cuadradas a la vista
function bloqueTri(x, z, e = 2.5) {
  const qx = x / e, qz = z / e, s = (qx + qz) * 0.3660254, sx = qx + s, sz = qz + s, ix = Math.floor(sx), iz = Math.floor(sz), up = sx - ix > sz - iz ? 1 : 0;
  return Math.sin((ix + up * 0.53) * 91.3 + (iz + up * 0.21) * 47.9) * 43758.5453;
}
function cargarDesplazamientos() {
  if (promDespl) return promDespl;
  const leer = ruta => new Promise(ok => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data, v = new Float32Array(c.width * c.height);
      for (let k = 0; k < v.length; k++) v[k] = d[k * 4] / 255 - 0.5; ok({ w: c.width, h: c.height, v }); };
    img.onerror = () => ok(null);
    img.src = urlActivo(ruta);
  });
  promDespl = Promise.all([leer('tex/disp_pavimento_piedra.png'), leer('tex/disp_camino_arena.png'), leer('tex/disp_granito.png'), leer('tex/disp_cesped.png'), leer('tex/disp_arena.png')]).then(([p, c, g, h, a]) => { DESPL.piedra = p; DESPL.camino = c; DESPL.granito = g; DESPL.cesped = h; DESPL.arena = a; });
  return promDespl;
}
function muestraDespl(D, u, v) {
  const x = ((u % 1) + 1) % 1 * D.w, y = ((v % 1) + 1) % 1 * D.h;
  return D.v[(Math.floor(y) % D.h) * D.w + (Math.floor(x) % D.w)];
}
// zonas de césped a otra escala (variedad): grandes manchas irregulares (interior y exterior)
const zonaVarSuelo = (x, z) => (Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.052 - 0.7) + 0.6 * Math.sin((x + z) * 0.031 + 2.1) + 0.35 * Math.sin(x * 0.11 - z * 0.09)) > 0.25 ? 10 : 0;
function ruidoSuave(x, z) { return 0.5 * Math.sin(x * 1.7 + Math.sin(z * 1.3)) * Math.cos(z * 1.9 - x * 0.4) + 0.25 * Math.sin(x * 3.1 + z * 2.3); }

export class Terreno3D {
  constructor(mapa, escena) {
    this.uCuadricula = { value: 0 }; // sin cuadrícula
    this.mapa = mapa; this.escena = escena;
    this.grupo = new THREE.Group(); escena.add(this.grupo);
    this.crearMalla();
    this.crearAgua();
    this.objetos = new THREE.Group(); this.grupo.add(this.objetos);
    this.crearEntorno();
  }

  // Exterior decorativo: colinas con bosque y rocas alrededor del campo de batalla (no se puede pisar).
  crearEntorno() {
    // el suelo exterior llega lejos y se funde con el fondo; en los mapas ampliados (más ejércitos) el exterior crece con ellos
    const M = this.mapa, kE = Math.max(1, Math.max(M.ancho, M.alto) / 180), OSC = 60 * kE + 10 * (kE - 1), BOSQUE = Math.round(100 * kE);
    const B = Math.round(150 * kE);
    const RC = 24 * kE; // banda cercana: ahí el exterior es como el interior; más allá se va simplificando
    let sem = 12345; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    const ruido = (x, z) => Math.sin(x * 0.11) * Math.cos(z * 0.093) + 0.5 * Math.sin(x * 0.23 + z * 0.17) + 0.25 * Math.cos(x * 0.41 - z * 0.37);
    const fuera = (x, z) => { const dx = Math.max(0, -x, x - M.ancho), dz = Math.max(0, -z, z - M.alto); return Math.hypot(dx, dz); };
    // ríos, lagos y lava que tocan el borde continúan fuera del mapa serpenteando
    const fluidoEn = (x, z) => { const bx = Math.min(Math.max(x, 0.5), M.ancho - 0.5), bz = Math.min(Math.max(z, 0.5), M.alto - 0.5); const t = M.suelo[Math.floor(bz / CELDA) * M.gw + Math.floor(bx / CELDA)]; return t === 7 || t === 8 ? t : 0; };
    const desvio = (x, z) => { const d = fuera(x, z), ex = x < 0 || x > M.ancho ? 0 : 1, ez = z < 0 || z > M.alto ? 0 : 1; const o = Math.sin(d * 0.07 + (ex ? z : x) * 0.013) * 11 * Math.min(1, d / 14); return [x - ex * o, z - ez * o]; };
    const fluidoDesv = (x, z) => { const [a, b] = desvio(x, z); return fluidoEn(a, b); };
    const cauce = (x, z) => { // 0..1: cuánto cauce hay en la proyección sobre el borde (orillas suaves)
      if (fuera(x, z) === 0 || fuera(x, z) > 90) return 0;
      const ex = x < 0 || x > M.ancho ? 0 : 1, ez = z < 0 || z > M.alto ? 0 : 1; // dirección a lo largo del borde
      const [sx, sz] = desvio(x, z); // se desvía a un lado y a otro al alejarse
      let n = 0; for (let k = -4; k <= 4; k++) if (fluidoEn(sx + ex * k * 2, sz + ez * k * 2)) n++;
      return n / 9; // orillas suaves pero sin ensanchar el cauce
    };
    this.cauceExterior = cauce;
    // distancia (a lo largo del borde) al agua o lava más cercana: el valle del cauce se ensancha al alejarse (laderas suaves, sin paredes)
    const aCauce = (x, z) => {
      const d = fuera(x, z); if (d === 0 || d > 100) return 99;
      const ex = x < 0 || x > M.ancho ? 0 : 1, ez = z < 0 || z > M.alto ? 0 : 1, [sx, sz] = desvio(x, z);
      if (fluidoEn(sx, sz)) return 0;
      for (let k = 1; k <= 12; k++) for (const sg of [-1, 1]) if (fluidoEn(sx + ex * sg * k * 3, sz + ez * sg * k * 3)) return k * 3 - 1.5;
      return 99;
    };
    const cauceAgua = (x, z) => { // como cauce, pero solo agua (no lava)
      if (fuera(x, z) === 0 || fuera(x, z) > 90) return 0;
      const ex = x < 0 || x > M.ancho ? 0 : 1, ez = z < 0 || z > M.alto ? 0 : 1, [sx, sz] = desvio(x, z);
      let n = 0; for (let k = -4; k <= 4; k++) if (fluidoEn(sx + ex * k * 2, sz + ez * k * 2) === 7) n++;
      return n / 9;
    };
    // relieve del mapa → altura de los montículos exteriores
    let hm = 0, hm2 = 0; for (const v of M.alturas) { hm += v; hm2 += v * v; } hm /= M.alturas.length; const MONTES = 4 + Math.sqrt(Math.max(0, hm2 / M.alturas.length - hm * hm)) * 5;
    // relieve fino del interior junto al borde (desviación respecto a su entorno): el exterior cercano lo imita
    let rv = 0, rn = 0;
    for (let z = 2; z < M.alto - 2; z += 3) for (let x = 2; x < M.ancho - 2; x += 3) {
      if (Math.min(x, z, M.ancho - x, M.alto - z) > RC) continue;
      const h = M.altura(x, z), md = (M.altura(Math.max(0, x - 6), z) + M.altura(Math.min(M.ancho, x + 6), z) + M.altura(x, Math.max(0, z - 6)) + M.altura(x, Math.min(M.alto, z + 6))) / 4;
      rv += (h - md) * (h - md); rn++;
    }
    const RELIEVE = Math.min(1.1, Math.max(0.18, Math.sqrt(rv / Math.max(1, rn)) * 1.4));
    const altura = (x, z) => {
      const d = fuera(x, z);
      const bx = Math.min(Math.max(x, 0), M.ancho), bz = Math.min(Math.max(z, 0), M.alto);
      // los primeros metros, con el relieve fino del mapa; después las colinas suben
      const dr = Math.max(0, d - RC * 0.45);
      let sube = Math.min(1, dr / 12) * (2 + dr * 0.12 + ruido(x, z) * 2.5);
      sube += Math.min(1, dr / 10) * Math.max(0, ruido(x * 0.6 + 40, z * 0.6 - 25) - 0.55) * MONTES; // montículos como los del mapa
      sube += Math.min(1, d / 5) * (ruidoSuave(x * 0.16, z * 0.16) + 0.5 * ruidoSuave(x * 0.37 + 3, z * 0.37 - 7)) * RELIEVE * 1.6;
      const cc = cauce(x, z), aleja = Math.min(1, Math.max(0, (96 - d) / 30)); // lejos, el agua se acaba y el terreno sube poco a poco (sin pared)
      { const t = Math.min(1, aCauce(x, z) / (5 + d * 0.32)); sube *= 1 - (1 - t * t * (3 - 2 * t)) * aleja; } // valle con laderas suaves
      if (cc > 0) { // el lecho toma la hondura del cauce desviado (no la del borde recto): sin playas sobre el agua
        const [sx, sz] = desvio(x, z), hc = M.altura(Math.min(Math.max(sx, 0), M.ancho), Math.min(Math.max(sz, 0), M.alto));
        const lecho = fluidoDesv(x, z) === 8 ? Math.min(hc, M.altura(bx, bz)) : Math.min(hc, M.nivelAgua - 1.2);
        const w = Math.min(1, cc * 2) * aleja; return lecho * w + (M.altura(bx, bz) + sube) * (1 - w);
      }
      for (const p of M.pueblo || []) { const dp = Math.hypot(x - p.x, z - p.z); if (dp < p.r + 8) sube *= Math.min(1, Math.max(0, (dp - p.r) / 8)) * 0.8 + 0.2; }
      // al alejarse, la altura del borde se suaviza (los escalones y terraplenes no se alargan fuera en bandas rectas)
      const k = Math.min(1, d / 22), ex = bx === x ? 1 : 0, ez = bz === z ? 1 : 0;
      let hb = M.altura(bx, bz);
      if (k > 0) { let sm = 0; for (let t = -4; t <= 4; t++) sm += M.altura(Math.min(Math.max(bx + ex * t * 3, 0), M.ancho), Math.min(Math.max(bz + ez * t * 3, 0), M.alto)); hb = hb * (1 - k) + sm / 9 * k; }
      return hb + sube - 0.3 * Math.min(1, d / 6); // en el borde, a ras del campo (sin escalón)
    };
    this.alturaEntorno = altura;
    // El exterior continúa el suelo del mapa: cada triángulo toma el suelo del borde más cercano
    // (ondulado como dentro) y, lejos, el suelo dominante del borde. Usa el mismo material que el campo.
    const cuentaB = new Array(9).fill(0);
    for (let cj = 0; cj < M.gh; cj++) for (let ci = 0; ci < M.gw; ci++) {
      if (Math.min(ci, cj, M.gw - 1 - ci, M.gh - 1 - cj) > 3) continue;
      const t = M.suelo[cj * M.gw + ci]; if (t !== 7 && t !== 8 && t !== 3) cuentaB[t]++;
    }
    const orden = cuentaB.map((c, t) => [c, t]).sort((a, b) => b[0] - a[0]);
    const dom = orden[0][0] ? orden[0][1] : 0, seg = orden[1] && orden[1][0] > orden[0][0] * 0.15 ? orden[1][1] : dom;
    const sueloBordeCrudo = (x, z) => { // suelo del borde más cercano (límite ondulado)
      const wx = Math.sin(z * 0.15 + Math.sin(x * 0.07) * 2) * 4, wz = Math.cos(x * 0.13 + Math.cos(z * 0.06) * 2) * 4;
      const bx = Math.min(Math.max(x + wx, 0.5), M.ancho - 0.5), bz = Math.min(Math.max(z + wz, 0.5), M.alto - 0.5);
      return M.suelo[Math.floor(bz / CELDA) * M.gw + Math.floor(bx / CELDA)];
    };
    // proporciones de suelo en la franja interior junto al borde: el exterior cercano las repite en manchas propias
    const cuentaN = new Array(9).fill(0); let totN = 0;
    for (let cj = 0; cj < M.gh; cj++) for (let ci = 0; ci < M.gw; ci++) {
      if (Math.min(ci, cj, M.gw - 1 - ci, M.gh - 1 - cj) * CELDA > RC) continue;
      const t = M.suelo[cj * M.gw + ci]; if (t === 7 || t === 8 || t === 3 || t === 4) continue; cuentaN[t]++; totN++;
    }
    const props = cuentaN.map((c, t) => [c / Math.max(1, totN), t]).filter(p => p[0] > 0.015 && p[1] !== dom).sort((a, b) => b[0] - a[0]).slice(0, 4);
    const ruidoT = (k, x, z) => Math.sin(x * (0.11 + k * 0.023) + Math.sin(z * (0.083 + k * 0.017) + k) * 1.9 + k * 2.1) * Math.cos(z * (0.097 - k * 0.011) - x * 0.04 + k * 1.3)
      + 0.45 * Math.sin((x * 0.7 - z * 0.5) * (0.21 + k * 0.03) + k * 4.7) + 0.25 * ruidoSuave(x * 0.3 + k * 9, z * 0.3 - k * 5);
    const umbral = props.map((p, k) => { // umbral del ruido de cada tipo para cubrir una fracción dada (calibrado muestreándolo)
      const v = []; for (let q = 0; q < 2500; q++) v.push(ruidoT(k, (q % 50) * 7.3 + k * 31, Math.floor(q / 50) * 6.1 - k * 17));
      v.sort((a, b) => a - b); return f => v[Math.min(2499, Math.max(0, Math.floor((1 - f) * 2500)))];
    });
    const pierdeEn = d => Math.min(1, Math.max(0, (d - RC * 0.8) / (45 * kE))); // 0 junto al mapa → 1 lejos (solo el suelo dominante)
    const manchas = (x, z, d) => {
      const pd = pierdeEn(d);
      const wx = x + Math.sin(z * 0.21 + Math.sin(x * 0.13) * 1.7) * 2.6 + Math.sin(z * 0.9 + x * 0.5) * 0.7, wz = z + Math.cos(x * 0.19 + Math.cos(z * 0.11) * 1.7) * 2.6 + Math.cos(x * 0.8 - z * 0.6) * 0.7;
      let resto = 1;
      for (let k = 0; k < props.length; k++) {
        const fk = props[k][0] * (1 - pd), f = fk / resto;
        if (f > 0.005 && ruidoT(k, wx, wz) > umbral[k](Math.min(0.95, f))) return props[k][1];
        resto = Math.max(0.05, resto - fk);
      }
      return pd > 0.4 && ruido(x * 0.35, z * 0.35) > 0.9 ? seg : dom;
    };
    const sueloFuera = (x, z) => {
      const d = fuera(x, z);
      if (d > 0 && d < 90) { const fl = fluidoDesv(x, z); if (fl && cauce(x, z) > 0.45) return fl; }
      const n = ruido(x * 0.9, z * 0.9), tb = sueloBordeCrudo(x, z);
      if ((tb === 3 || tb === 4) && d < RC * 0.85 + n * 5) return tb; // los caminos que salen del mapa siguen un trecho y se pierden
      if (d < 3 + n * 1.5) return tb === 7 || tb === 8 || tb === 3 || tb === 4 ? dom : tb; // pegado al borde, el mismo suelo
      return manchas(x, z, d);
    };
    // exterior completamente cubierto de copas de árboles, con algunas rocas
    const tipoArbol = ['arbol_normal_01', 'arbol_normal_02', 'arbol_normal_03', 'arbol_diferente_02', 'arbol_diferente', 'arbol_tipo_b_01', 'arbol_tipo_c_01'].includes(M.arbol) ? M.arbol : 'arbol_normal_01';
    // el exterior usa los mismos árboles y rocas que hay dentro del mapa (también en los mapas creados con el editor)
    const CON_LOD = new Set(['arbol_normal_01', 'arbol_normal_02', 'arbol_normal_03', 'arbol_diferente_02', 'arbol_diferente', 'arbol_tipo_b_01', 'arbol_tipo_c_01']);
    const masUsados = re => { const c = {}; for (const o of M.objetos) if (re.test(o.t)) c[o.t] = (c[o.t] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]); };
    const enMapaA = masUsados(/^arbol/), enMapaR = masUsados(/^roca|^rocas|^piedra_/);
    // tamaño medio con que aparece cada tipo dentro del mapa: el exterior usa la misma proporción
    const escalaMedia = t => { const l = M.objetos.filter(o => o.t === t); return l.length ? l.reduce((a, o) => a + (o.s || 1), 0) / l.length : null; };
    const tiposA = enMapaA.length ? enMapaA : [tipoArbol], tiposR = enMapaR.length ? enMapaR : [M.roca || 'roca_alta'];
    const arboles = tiposA.map(t => CON_LOD.has(t) ? t + '_lod' : t);
    const rocas = tiposR.map(t => versionLigera(t, 'lod'));
    const escA = tiposA.map(t => escalaMedia(t)), escR = tiposR.map(t => escalaMedia(t));
    const syMedia = t => { const l = M.objetos.filter(o => o.t === t && o.sy); return l.length ? l.reduce((a, o) => a + o.sy, 0) / l.length : null; }, syR = tiposR.map(syMedia); // agujas estiradas, también fuera
    const lista = [], sep = 5.5;
    // el exterior imita al mapa: misma proporción de rocas y árboles y densidad parecida
    const nR = M.objetos.filter(o => /^roca|^rocas|piedra/.test(o.t)).length, nA = M.objetos.filter(o => /^arbol/.test(o.t)).length;
    const densidad = (nR + nA) / (M.ancho * M.alto / (sep * sep)), conserva = M.densidadExt ?? Math.min(1, 0.22 + densidad * 4), consR = M.densidadExt ?? Math.min(conserva, 0.2 + densidad * 1.6);
    const frMapa = nR + nA ? nR / (nR + nA) : null;
    // cristales sueltos (no los grandes monumentos): fuera aparecen con la misma frecuencia que dentro
    const tiposC = masUsados(/^cristal_(?!arcano)/), cristales = tiposC.map(t => versionLigera(t, 'lod')), escC = tiposC.map(t => escalaMedia(t));
    const nC = M.objetos.filter(o => /^cristal_(?!arcano)/.test(o.t)).length, frC = Math.min(0.6, nC / (M.ancho * M.alto / (sep * sep)));
    // banda cercana: los mismos objetos que el interior junto al borde (tipos, tamaños, densidad y grupos), cada vez menos al alejarse
    const DECOR = /^(arbol|planta|roca|rocas|piedra_|cristal_(?!arcano)|seco_)/;
    const decorI = M.objetos.filter(o => DECOR.test(o.t)), bandaI = decorI.filter(o => Math.min(o.x, M.ancho - o.x, o.z, M.alto - o.z) < 30);
    const areaBI = M.ancho * M.alto - Math.max(0, M.ancho - 60) * Math.max(0, M.alto - 60);
    const plantilla = bandaI.length >= 8 ? bandaI : decorI, densI = bandaI.length >= 8 ? bandaI.length / areaBI : decorI.length / (M.ancho * M.alto);
    const RO = RC * 1.25, nCerca = Math.round(densI * ((M.ancho + 2 * RO) * (M.alto + 2 * RO) - M.ancho * M.alto));
    const cerca = [];
    for (let intento = 0; plantilla.length && cerca.length < nCerca && intento < nCerca * 8; intento++) {
      let px, pz;
      if (cerca.length && rnd() < 0.35) { const o = cerca[Math.floor(rnd() * cerca.length)], a = rnd() * 6.28, r = 2 + rnd() * 3.5; px = o.x + Math.cos(a) * r; pz = o.z + Math.sin(a) * r; } // en grupos, como dentro
      else { px = -RO + rnd() * (M.ancho + 2 * RO); pz = -RO + rnd() * (M.alto + 2 * RO); }
      const d = fuera(px, pz); if (d < 0.8 || d > RO) continue;
      if (rnd() < Math.max(0, (d - RC * 0.45) / (RO - RC * 0.45))) continue; // menos objetos al alejarse
      if (cauce(px, pz) > 0.05 || fluidoDesv(px, pz)) continue;
      const ts = sueloFuera(px, pz); if (ts === 3 || ts === 4 || ts === 7 || ts === 8) continue;
      if (cerca.some(o => Math.hypot(o.x - px, o.z - pz) < 1.6)) continue;
      const o = plantilla[Math.floor(rnd() * plantilla.length)];
      cerca.push({ t: o.t, x: px, z: pz, r: rnd() * 6.28, s: (o.s || 1) * (0.88 + rnd() * 0.24), ...(o.sy ? { sy: o.sy * (0.9 + rnd() * 0.2) } : {}) });
    }
    lista.push(...cerca);
    for (let z = -BOSQUE; z < M.alto + BOSQUE; z += sep) for (let x = -BOSQUE; x < M.ancho + BOSQUE; x += sep) {
      const px = x + (rnd() - 0.5) * sep * 0.9, pz = z + (rnd() - 0.5) * sep * 0.9;
      const d = fuera(px, pz), dq = Math.max(0, -px, px - M.ancho, -pz, pz - M.alto); // dq: hasta las esquinas (el bosque llega a cubrirlas)
      const lejano = dq > 50 * kE; if (lejano && rnd() < 0.6) continue; // lejos, menos copas pero más grandes: cubren igual con menos objetos
      if (d < RC * 0.6) continue; // junto al mapa, los objetos imitan al interior (abajo)
      if (d < RC * 1.4 && rnd() > (d - RC * 0.6) / (RC * 0.8)) continue; // el bosque se espesa poco a poco
      if (dq > BOSQUE - 18 && rnd() < (dq - BOSQUE + 18) / 18) continue; // el bosque se aclara hacia lo lejos
      if (d > 0 && cauce(px, pz) > 0.15) continue; // nada sobre el cauce exterior
      { const rc = lejano ? 6.5 : 3.8; let moja = false; // ni copas que tapen el agua: se mira alrededor del tronco
        for (let a = 0; a < 6 && !moja; a++) { const qx = px + Math.cos(a * 1.047) * rc, qz = pz + Math.sin(a * 1.047) * rc; moja = fuera(qx, qz) > 0 ? cauce(qx, qz) > 0.1 : !!M.tipoSuelo(qx, qz).agua && !M.tipoSuelo(qx, qz).lava; }
        if (moja) continue; }
      if ((M.pueblo || []).some(p => Math.hypot(px - p.x, pz - p.z) < p.r || p.casas.some(c => Math.hypot(px - c.x, pz - c.z) < 9))) continue;
      if (cristales.length && rnd() < frC) { const k = Math.floor(rnd() * cristales.length), base = escC[k]; // cristales como los del mapa
        lista.push({ t: cristales[k], x: px, z: pz, r: rnd() * 6.28, s: base ? base * (0.8 + rnd() * 0.5) : 0.8 + rnd() * 0.5 }); continue; }
      const fr = M.rocasExt ?? frMapa ?? ({ volcanico: 1, piedra: 1, arena: 1, nieve: 1, bosque: 0.02, otono: 0.02, selva: 0 }[M.tono] ?? 0.07);
      const esRoca = rnd() < fr;
      if (rnd() > (esRoca ? consR : conserva)) continue; // tan despejado como el propio mapa; las rocas, sin formar muralla
      if (esRoca && rnd() > Math.min(1, Math.max(0, 0.45 + ruido(px * 0.06 + 11, pz * 0.06 - 5)))) continue; // rocas en grupos, con claros
      // en los mapas de agujas, las rocas exteriores crecen con la distancia hasta parecer montañas
      const crece = M.montanasExt ? 1 + Math.min(2.6, Math.max(0, d - 3) / 9) : 1; // montañas solo en el valle del desierto
      const alta = ['roca_alta', 'roca_alta_02', 'rocas_pico'].includes(M.roca), grande = !alta && d > 14 && rnd() < 0.15;
      if (esRoca) { const k = Math.floor(rnd() * rocas.length), base = escR[k];
        lista.push({ t: rocas[k], x: px, z: pz, r: rnd() * 6.28, s: (base ? base * (0.85 + rnd() * 0.4) : (0.7 + rnd() * 0.6) * (alta && crece === 1 ? 0.65 : 1)) * crece * (grande ? 2.2 + rnd() * 1.2 : 1) * (M.escalaRocasExt || 1), ...(syR[k] ? { sy: syR[k] * (0.85 + rnd() * 0.3) } : {}) }); } // algunas rocas mucho mayores
      else if (/roto/.test(tiposA[0]) && rnd() < 0.85) { const k = Math.floor(rnd() * rocas.length), base = escR[k]; // tocones: solo unos pocos fuera; el resto, rocas
        lista.push({ t: rocas[k], x: px, z: pz, r: rnd() * 6.28, s: base ? base * (0.85 + rnd() * 0.4) : 0.7 + rnd() * 0.6 }); }
      else { const k = Math.floor(rnd() * arboles.length), base = escA[k];
        lista.push({ t: arboles[k] + (lejano ? '|lejos' : ''), x: px, z: pz, r: rnd() * 6.28, s: (base ? base * (0.9 + rnd() * 0.45) : 1.1 + rnd() * 0.6) * (lejano ? 1.55 : 1) }); }
    }
    for (const p of M.pueblo || []) for (const c of p.casas) lista.push({ ...c });
    this.decorado = lista;
    // ---- malla: triángulos finos junto al mapa (como los del interior) y cada vez más grandes al alejarse ----
    const fino = 1.25 * Math.min(1.4, kE), grueso = 3.6 * Math.min(1.6, kE);
    // por los lados donde sale un río o una lava, la banda fina llega más lejos: el cauce se ve igual que dentro
    const salida = ld => { for (let k = 0; k < (ld < 2 ? M.gh : M.gw); k++) { const ci = ld === 0 ? 0 : ld === 1 ? M.gw - 1 : k, cj = ld < 2 ? k : ld === 2 ? 0 : M.gh - 1, t = M.suelo[cj * M.gw + ci]; if (t === 7 || t === 8) return 70; } return RC; };
    const tramos = hasta => { const fu = []; let p = 0, st = fino; while (p < B) { p += st; fu.push(p); if (p > hasta) st = Math.min(grueso, st * 1.12); } return fu; };
    const eje = (L, ldA, ldB) => {
      const n0 = Math.max(1, Math.round(L / fino)), fa = tramos(salida(ldA)), fb = tramos(salida(ldB));
      const a = []; for (let i = fa.length - 1; i >= 0; i--) a.push(-fa[i]);
      for (let i = 0; i <= n0; i++) a.push(i === n0 ? L : i * L / n0); for (const v of fb) a.push(L + v);
      return { a, i0: fa.length, i1: fa.length + n0 };
    };
    const EX = eje(M.ancho, 0, 1), EZ = eje(M.alto, 2, 3), XS = EX.a, ZS = EZ.a, nx = XS.length - 1, nz = ZS.length - 1, W1 = nx + 1;
    const VX = new Float32Array(W1 * (nz + 1)), VZ = new Float32Array(W1 * (nz + 1)), H = new Float32Array(W1 * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      let x = XS[i], z = ZS[j];
      // vértices algo desplazados (fijos), como en el campo: triángulos irregulares; el contorno del mapa queda recto
      const h1 = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, h2 = Math.sin(i * 269.5 + j * 183.3) * 43758.5453;
      if (i > 0 && i < nx && i !== EX.i0 && i !== EX.i1) x += (h1 - Math.floor(h1) - 0.5) * 0.62 * Math.min(XS[i] - XS[i - 1], XS[i + 1] - XS[i]);
      if (j > 0 && j < nz && j !== EZ.i0 && j !== EZ.i1) z += (h2 - Math.floor(h2) - 0.5) * 0.62 * Math.min(ZS[j] - ZS[j - 1], ZS[j + 1] - ZS[j]);
      const q = j * W1 + i; VX[q] = x; VZ[q] = z; H[q] = altura(x, z);
    }
    // objetos junto al borde (los de fuera y los del interior pegados a él): sombra, matices y contacto en el suelo, como dentro
    const CB = 8, cubo = new Map(), clave = (a, b) => (a + 512) * 4096 + (b + 512);
    for (const o of [...cerca, ...M.objetos.filter(o => DECOR.test(o.t) && Math.min(o.x, M.ancho - o.x, o.z, M.alto - o.z) < 9)]) {
      const k = clave(Math.floor(o.x / CB), Math.floor(o.z / CB)); if (!cubo.has(k)) cubo.set(k, []); cubo.get(k).push(o);
    }
    const baseMatiz = M.fortaleza ? 0.6 : 0.16;
    const pos = [], tip = [], osc = [], hnd = [], fue = [], luzA = [], cen = [], cnt = [], tipB = [];
    const oscuro = (x, z) => Math.min(1, Math.max(0, (fuera(x, z) - OSC) / (40 * kE))); // se funde con el fondo oscuro al alejarse
    const TV = new Uint8Array(W1 * (nz + 1)).fill(255); // suelo en cada vértice (para los límites), calculado al pedirlo
    const tvEn = (x, z) => { const u = sueloFuera(x, z); return u === 0 || u === 1 ? u + zonaVarSuelo(x, z) : u; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (XS[i] >= fino * 0.99 && ZS[j] >= fino * 0.99 && XS[i + 1] <= M.ancho - fino * 0.99 && ZS[j + 1] <= M.alto - fino * 0.99) continue; // hueco: el mapa
      const q = [j * W1 + i, j * W1 + i + 1, (j + 1) * W1 + i, (j + 1) * W1 + i + 1];
      const tris = (i + j) % 2 ? [[0, 2, 1], [1, 2, 3]] : [[0, 2, 3], [0, 3, 1]];
      for (const tr of tris) {
        const A = q[tr[0]], Bq = q[tr[1]], C = q[tr[2]];
        const cx = (VX[A] + VX[Bq] + VX[C]) / 3, cz = (VZ[A] + VZ[Bq] + VZ[C]) / 3, d = fuera(cx, cz), pd = pierdeEn(d);
        const t = sueloFuera(cx, cz), tv = t === 0 || t === 1 ? t + zonaVarSuelo(cx, cz) : t;
        const hl = t === 8 ? Math.min(1, Math.max(0, (cauce(cx, cz) - 0.45) / 0.5)) : 0; // lava exterior: costra en las orillas del cauce
        // matices por triángulo, manchas claras/oscuras y contacto con objetos, como en el campo (se suavizan al alejarse)
        const hh = Math.sin(cx * 127.1 + cz * 311.7) * 43758.5453, hb = bloqueTri(cx, cz);
        const azar = ((hb - Math.floor(hb)) * 2 - 1) * 0.7 + ((hh - Math.floor(hh)) * 2 - 1) * 0.3;
        const dh = (Math.max(H[A], H[Bq], H[C]) - Math.min(H[A], H[Bq], H[C])) * (1 - 0.7 * pd);
        let cm = 0, sm = 0, ck = 0, cs = 0;
        if (d < RO + 8) {
          const bi = Math.floor(cx / CB), bj = Math.floor(cz / CB);
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of cubo.get(clave(bi + a, bj + b)) || []) {
            const arbol = /^arbol|^seco/.test(o.t), planta = /^planta/.test(o.t), bl = (OBJETO[o.t]?.bloqueo || 1) * (o.s || 1), r = Math.hypot(cx - o.x, cz - o.z);
            if (planta) continue;
            const R1 = bl + 3.5; if (r < R1) cm = Math.max(cm, (1 - r / R1) * (arbol ? 0.9 : 1));
            const R2 = arbol ? bl * 2.4 + 2 : bl + 1.6; if (r < R2) sm = Math.max(sm, Math.min(1, (1 - r / R2) * 1.6) * (arbol ? 1 : 0.6));
            const r0 = arbol ? Math.min(bl, 1.2) * 0.6 : bl * 0.75, bd = arbol ? 3.2 + bl * 0.8 : 1.6 + bl * 0.35, v = Math.min(1, 1 - (r - r0) / bd);
            if (v > cs) { cs = v; ck = arbol ? 2 : 1; }
          }
        }
        if (t !== 7 && t !== 8 && d > 0 && cauceAgua(cx, cz) > 0) { // orilla: distancia al agua más cercana
          let da = 99;
          for (let r = 0.75; r <= 4.5 && da === 99; r += 0.75) for (let a = 0; a < 8; a++) {
            const px = cx + Math.cos(a * 0.785) * r, pz = cz + Math.sin(a * 0.785) * r;
            if ((fuera(px, pz) > 0 ? sueloFuera(px, pz) : M.suelo[Math.min(M.gh - 1, Math.floor(pz / CELDA)) * M.gw + Math.min(M.gw - 1, Math.floor(px / CELDA))]) === 7) { da = r; break; }
          }
          if (da < 99) { cm = Math.max(cm, 1 - (da + 1) / 5); const v = Math.min(1, 1 - (da - 0.2) / 3.2); if (v > cs) { cs = v; ck = 4; } }
        }
        const m = t === 8 ? hl : t === 7 ? 0 : Math.min(1, Math.max(baseMatiz * (1 - 0.6 * pd), cm, Math.min(1, dh / 1.4))) * azar;
        const zn = Math.sin(cx * 0.06 + Math.sin(cz * 0.045) * 2.2) * Math.cos(cz * 0.055 - cx * 0.03) + 0.5 * Math.sin((cx - cz) * 0.11 + 1.7);
        const l = t === 7 || t === 8 ? 0 : Math.max(-1, Math.min(1, Math.round(zn * 2) / 2 * 0.45 * (1 - 0.6 * pd) - sm * 0.85));
        let cc = 0, ca = 0;
        if (ck && cs > 0 && t !== 7 && t !== 8) {
          const r1 = Math.sin(cx * 63.7 + cz * 157.3) * 9631.17, r2 = Math.sin(cx * 211.9 - cz * 83.1) * 7351.29, hA = r1 - Math.floor(r1), hB = r2 - Math.floor(r2);
          if (cs > 0.6 + 0.3 * hA) { cc = ck * 4 + 1; ca = 0.45 + 0.4 * cs; }
          else if (hB < cs * 0.5) { cc = ck * 4 + 2; ca = 0.55 + 0.35 * hA; }
          else if ((ck === 2 || ck === 4) && hB > 1 - cs * 0.3) { cc = ck * 4 + 3; ca = 0.6 + 0.3 * hA; }
        }
        let tvB = 0; // límite entre suelos roto en triángulos finos al acercar (solo cerca)
        if (d < RC * 2 && t !== 7 && t !== 8) for (const v of [A, Bq, C]) {
          if (TV[v] === 255) TV[v] = tvEn(VX[v], VZ[v]);
          const u = TV[v]; if (u === 7 || u === 8) continue; if (u !== tv) { tvB = u + 1; break; }
        }
        const fz = 0; // textura a la misma escala que en el campo
        for (const v of [A, Bq, C]) { pos.push(VX[v], H[v], VZ[v]); tip.push(tv); osc.push(oscuro(VX[v], VZ[v])); hnd.push(m); fue.push(fz); luzA.push(l); cen.push(cx, cz); cnt.push(cc, ca); tipB.push(tvB); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('tipo', new THREE.Float32BufferAttribute(tip, 1));
    g.setAttribute('aOscuro', new THREE.Float32BufferAttribute(osc, 1));
    g.setAttribute('aMatiz', new THREE.Float32BufferAttribute(hnd, 1));
    g.setAttribute('aFuera', new THREE.Float32BufferAttribute(fue, 1));
    g.setAttribute('aLuz', new THREE.Float32BufferAttribute(luzA, 1));
    g.setAttribute('aCentro', new THREE.Float32BufferAttribute(cen, 2));
    g.setAttribute('aCont', new THREE.Float32BufferAttribute(cnt, 2));
    g.setAttribute('aTipoB', new THREE.Float32BufferAttribute(tipB, 1));
    g.computeVertexNormals();
    const malla = new THREE.Mesh(g, this.malla.material);
    malla.receiveShadow = true; malla.position.y = -0.02;
    // el agua exterior es la misma malla que la del campo (mismos tonos, transparencia en la orilla y facetas), extendida por los cauces
    if (this.agua) {
      let hay = false; for (let ci = 0; ci < M.gw && !hay; ci++) for (const cj of [0, M.gh - 1]) if (M.suelo[cj * M.gw + ci] === 7) hay = true;
      for (let cj = 0; cj < M.gh && !hay; cj++) for (const ci of [0, M.gw - 1]) if (M.suelo[cj * M.gw + ci] === 7) hay = true;
      this.aguaExterior = hay ? { E: 90, altura, agua: (x, z) => cauceAgua(x, z) > 0, lava: (x, z) => fluidoDesv(x, z) === 8 } : null;
      this.actualizarAgua();
    }
    this.grupo.add(malla); this.entorno = malla;
  }
  async construirDecorado() {
    const porTipo = new Map();
    for (const o of this.decorado) { if (!porTipo.has(o.t)) porTipo.set(o.t, []); porTipo.get(o.t).push(o); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    await Promise.all([...porTipo].map(async ([t, l]) => {
      const lejos = t.endsWith('|lejos'); t = t.replace('|lejos', ''); // banda más alejada del exterior: aún más ligera
      const mod = await modeloObjeto(t), fr = /^roca/.test(t) && !/_lod$/.test(t) ? 0.2 : lejos ? 0.4 : 0, ligera = fr && await listoLOD; // rocas sin versión ligera: simplificadas (solo se ven de lejos)
      for (const p of mod.partes) {
        const matT = matPorTono(this.mapa, t, p.mat);
        const im = new THREE.InstancedMesh((ligera && geometriaLejana(p.geo, fr, lejos ? 0.12 : 0.05)) || p.geo, matT, l.length);
        im.castShadow = false; im.receiveShadow = false; im.userData.tipo = t + ' (exterior)';
        l.forEach((o, k) => { q.setFromAxisAngle(up, o.r);
          if (o.pu) { const tab = (mod.cubierta || mod.tam.y * 0.6) * 0.45 * o.s; m4.compose(new THREE.Vector3(o.x, o.pu.y0 + o.pu.alto - tab + 0.05, o.z), q, new THREE.Vector3(o.s, o.s * 0.45, o.s)); im.setMatrixAt(k, m4); return; }
          let ye = this.alturaEntorno(o.x, o.z); if (/^arbol/.test(t)) for (let a = 0; a < 6.28; a += 1.047) ye = Math.min(ye, this.alturaEntorno(o.x + Math.cos(a) * 1.6 * o.s, o.z + Math.sin(a) * 1.6 * o.s)); // en ladera: por el lado bajo, sin raíces al aire
          if (/^roca/.test(t)) { const rb = Math.min(6, Math.max(mod.tam.x, mod.tam.z) * 0.45 * o.s); for (let a = 0; a < 6.28; a += 0.785) ye = Math.min(ye, this.alturaEntorno(o.x + Math.cos(a) * rb, o.z + Math.sin(a) * rb)); }
          m4.compose(new THREE.Vector3(o.x, ye - (/^roca/.test(t) ? mod.tam.y * 0.34 * o.s * (o.sy || 1) : /^arbol/.test(t) ? Math.max(0.3, mod.tam.y * 0.12) * o.s : 0.3), o.z), q, new THREE.Vector3(o.s, o.s * (o.sy || 1), o.s)); im.setMatrixAt(k, m4); });
        for (const c of trocear(im, 60)) this.grupo.add(c); // por trozos: fuera de la vista no se dibujan
      }
    }));
  }

  // ---------------- terreno ----------------
  // Malla facetada (estilo low-poly) a 1 m: cada triángulo tiene un único tipo de suelo, así que los
  // límites entre suelos siguen la triangulación, sin degradados. El relieve fino sale de los mapas
  // de desplazamiento (empedrado y camino) y de un ruido suave en el resto.
  crearMalla() {
    const texs = SUELOS.map(s => textura(s.tex));
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, flatShading: true });
    mat.onBeforeCompile = sh => {
      texs.forEach((t, k) => sh.uniforms['tx' + k] = { value: t });
      sh.uniforms.uCuadricula = this.uCuadricula;
      sh.uniforms.uHuella = { value: this.texHuella() }; sh.uniforms.uMapa = { value: new THREE.Vector2(this.mapa.ancho, this.mapa.alto) };
      sh.uniforms.uViento = VIENTO;
      sh.uniforms.uVolcan = { value: this.mapa.tono === 'volcanico' ? 1 : 0 };
      sh.uniforms.uTono = { value: { piedra: 1, arena: 2, bosque: 3, nieve: 4, selva: 5, otono: 6, ceniza: 7 }[this.mapa.tono] || 0 };
      sh.uniforms.uContraste = { value: this.mapa.contraste ?? 1 };
      sh.uniforms.uMatices = { value: this.mapa.matices === true ? 1 : +this.mapa.matices || 0 }; sh.uniforms.uCaminoVerde = { value: this.mapa.caminosVerdes ? 1 : 0 };
      sh.uniforms.uLuzSuelo = { value: this.mapa.luzSuelo ?? 1 };
      sh.uniforms.uAbismoOsc = { value: this.mapa.abismoOscuro ?? 0 }; // 0: el fondo de la grieta se ve azulado · 1: se pierde en negro
      sh.uniforms.uAbismo = { value: this.mapa.abismo ?? -1e4 }; // grietas profundas: el fondo se pierde en la oscuridad
      sh.uniforms.uLavaSutil = { value: this.mapa.lavaSutil ?? 0 }; // 0: lava encendida · 1: escoria oscura que apenas brilla
      sh.uniforms.uDanoSutil = { value: this.mapa.danoSutil ?? 0 }; // 0: brasas del terreno dañino encendidas · 1: apenas brillan
      sh.uniforms.uComplejo = { value: this.mapa.complejidad ?? 1 }; // intensidad del mosaico de matices a media escala
      // la lava brilla por sí misma y late despacio
      sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\nif (uAbismoOsc > 0.0 && uTono == 4) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.018, 0.016, 0.022), uAbismoOsc * smoothstep(uAbismo + 0.2, uAbismo - 7.0, vWPos.y)); // grietas nevadas sin fondo: ni la niebla las aclara');
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (uAbismo > -1000.0 && uTono != 4) { vec3 nW = normalize(cross(dFdx(vWPos), dFdy(vWPos))); reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(1.22, 0.98, 0.74), step(abs(nW.y), 0.72)); } // paredes en sombra: rebote cálido, no gris\nif (uTono == 4 && vWPos.y < uAbismo + 0.3) reflectedLight.directDiffuse *= mix(0.1, 1.0, smoothstep(uAbismo - 2.5, uAbismo + 0.3, vWPos.y)); // dentro de la grieta no da el sol: sin columnas de luz');
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (int(vTipo + 0.5) == 8) {
  vec2 lc = vCentro == vec2(0.0) ? floor(vWPos.xz * 0.8) : vCentro; float lk = lavaK(lc, vMatiz);
  totalEmissiveRadiance += lavaColor(lc, lk) * (0.1 + 0.4 * lk * lk) * (1.0 - 0.75 * uLavaSutil); // brilla más en el corazón; la costra apenas
}
if (vDan > 0.1) totalEmissiveRadiance += uVolcan > 0.5 ? vec3(0.3, 0.07, 0.014) * brasa(vCentro) * (1.0 - 0.7 * uDanoSutil) : vec3(0.22, 0.04, 0.16) * step(0.85, vDan) * (0.55 + 0.45 * sin(uViento * 0.6 + vCentro.x * 0.7 + vCentro.y * 0.5)); // destellos: se nota que hace daño
`);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float tipo; attribute float aOscuro; attribute float aFuera; attribute float aMatiz; attribute float aLuz; attribute vec2 aCentro; attribute float aDan; attribute vec2 aCont; attribute float aTipoB;\nflat varying vec2 vCont; flat varying float vTipoB; flat varying float vDan; flat varying vec2 vCentro; flat varying float vTipo; varying vec3 vWPos; varying float vOscuro; varying float vFuera; varying float vMatiz; varying float vLuz;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vTipo = tipo; vOscuro = aOscuro; vFuera = aFuera; vMatiz = aMatiz; vLuz = aLuz; vCentro = aCentro; vDan = aDan; vCont = aCont; vTipoB = aTipoB;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
flat varying vec2 vCont; flat varying float vTipoB; flat varying float vDan; flat varying vec2 vCentro; flat varying float vTipo; varying vec3 vWPos; varying float vOscuro; varying float vFuera; varying float vMatiz; varying float vLuz;
uniform float uCuadricula; uniform sampler2D uHuella; uniform vec2 uMapa;
uniform sampler2D tx0, tx1, tx2, tx3, tx4, tx5, tx6, tx7, tx8;
uniform float uViento; uniform float uVolcan; uniform float uLavaSutil; uniform float uDanoSutil; uniform int uTono; uniform float uComplejo; uniform float uAbismo; uniform float uAbismoOsc; uniform float uContraste; uniform float uMatices; uniform float uLuzSuelo; uniform float uCaminoVerde;
float azarC(vec2 c, float k) { return fract(sin(dot(c, vec2(12.99 + k, 78.23 - k))) * 43758.5); }
// lava facetada como el agua: tono según la distancia a la orilla (costra oscura → corazón encendido), en escalones
// suaves y con un matiz propio por triángulo que respira despacio
float lavaK(vec2 c, float hond) {
  float h = azarC(c, 0.0), fl = sin(uViento * 0.2 + c.x * 0.3 + c.y * 0.22 + h * 6.0);
  return clamp(floor(hond * 7.0 + 0.5) / 7.0 + (h - 0.5) * 0.2 + fl * 0.05, 0.0, 1.0);
}
vec3 lavaColor(vec2 c, float k) {
  vec3 col = k < 0.5 ? mix(vec3(0.26, 0.065, 0.03), vec3(0.6, 0.17, 0.035), k * 2.0) : mix(vec3(0.6, 0.17, 0.035), vec3(0.86, 0.36, 0.05), k * 2.0 - 1.0);
  vec3 esc = mix(vec3(0.075, 0.045, 0.035), vec3(0.15, 0.06, 0.03), smoothstep(0.35, 1.0, k)) + vec3(0.18, 0.05, 0.01) * step(0.82, k) * step(0.6, azarC(c, 4.7)); // escoria: costra casi negra con alguna grieta encendida
  return mix(col, esc, uLavaSutil) * (0.93 + 0.14 * azarC(c, 2.3));
}
// brasas del terreno dañino volcánico: rescoldo suave en todos los triángulos, cada uno con su intensidad, que late despacio
float brasa(vec2 c) {
  float h = azarC(c, 3.1), h2 = azarC(c, 7.7), on = 0.5 + 0.5 * sin(uViento * (0.18 + h * 0.35) + h * 40.0);
  return (0.15 + 0.85 * h2 * h2) * (0.3 + 0.7 * on * on);
}
// mezcla a tres escalas con un peso que varía por el terreno: rompe la repetición
vec3 muestra(sampler2D t, vec2 p) {
  float w1 = 0.5 + 0.5 * sin(p.x * 0.9 + sin(p.y * 0.7) * 2.0), w2 = 0.5 + 0.5 * cos(p.y * 0.6 - p.x * 0.4);
  vec3 a = texture2D(t, p).rgb, b = texture2D(t, p * 0.43 + vec2(0.37, 0.71)).rgb, c = texture2D(t, p * 2.1 + vec2(0.13, 0.29)).rgb;
  return mix(mix(a, b, 0.25 + 0.5 * w1), c, 0.15 + 0.2 * w2);
}`)
        .replace('#include <map_fragment>', `
vec2 tp = vWPos.xz / 7.0 * 0.55 * (1.0 + 0.45 * vFuera); // texturas a escala grande (menos repetición)
int t = int(vTipo + 0.5);
if (vTipoB > 0.5) { // al acercar, el límite entre suelos se rompe en triángulos finos de uno y otro tipo (trama irregular)
  vec2 wb = vec2(sin(vWPos.z * 0.83 + vWPos.x * 0.21), cos(vWPos.x * 0.77 - vWPos.z * 0.19)) * 0.3, qb = (vWPos.xz + wb) * 2.2;
  float pxb = 1.0 / max(1e-4, max(fwidth(qb.x), fwidth(qb.y)));
  vec2 skb = qb + (qb.x + qb.y) * 0.3660254, idb = floor(skb), fb = skb - idb; float upb = step(fb.y, fb.x);
  float hb = fract(sin(dot(idb + upb * vec2(0.37, 0.11), vec2(41.3, 289.1))) * 23758.5453);
  if (hb < 0.38 * smoothstep(3.0, 8.0, pxb)) t = int(vTipoB + 0.5) - 1;
}
bool variante = t >= 10; if (variante) t -= 10;
vec3 cs;
if (t == 0) cs = variante ? muestra(tx0, tp * 0.33) * vec3(1.06, 1.04, 0.92) : muestra(tx0, tp * 0.6); else if (t == 1) cs = (variante ? muestra(tx1, tp * 0.33) * vec3(1.06, 1.04, 0.92) : muestra(tx1, tp * 0.6)) * 0.9; else if (t == 2) cs = muestra(tx2, tp * 0.18);
else if (t == 3) cs = muestra(tx3, tp * 0.085); else if (t == 4) cs = muestra(tx4, tp * 0.07) * vec3(1.12, 0.99, 0.8); else if (t == 5) cs = muestra(tx5, tp * 0.075) * vec3(1.1, 0.97, 0.78); // texturas grandes en caminos y roca
else if (t == 6) cs = muestra(tx6, tp); else if (t == 8) cs = texture2D(tx8, tp * 1.6 + vec2(uViento * 0.045, uViento * 0.026)).rgb * vec3(0.9, 0.42, 0.2); /* la lava fluye */ else cs = muestra(tx7, tp);
// acantilados: los triángulos muy inclinados son de roca (normal plana: borde nítido)
vec3 nrm = normalize(cross(dFdx(vWPos), dFdy(vWPos)));
float roca = (t == 7 || t == 8) ? 0.0 : step(abs(nrm.y), 0.72); if (uTono != 4 && vWPos.y < uAbismo - 0.5) roca = 1.0; // grietas en tierra: de arriba abajo la misma pared facetada // el lecho del agua y la lava nunca son roca (sin facetas claras en sus orillas)
vec2 pc = abs(nrm.x) > abs(nrm.z) ? vWPos.zy : vWPos.xy; // proyección según la cara: sin estiramientos
vec3 cr = muestra(tx4, pc / 78.0) * vec3(1.16, 1.0, 0.77); // mismo tono que las rocas // desfiladeros de granito beige
// variación amplia de tono (manchas de decenas de metros) para que caminos y acantilados no se vean iguales
float var1 = sin(vWPos.x * 0.043 + sin(vWPos.z * 0.031) * 2.3) * cos(vWPos.z * 0.037 - vWPos.x * 0.019);
vec3 tinteVar = mix(vec3(0.86, 0.84, 0.8), vec3(1.1, 1.06, 0.98), 0.5 + 0.5 * var1);
cs = (t >= 2 && t <= 5) ? cs * tinteVar : cs; cr *= mix(vec3(0.82, 0.8, 0.78), vec3(1.12, 1.08, 1.0), 0.5 + 0.5 * var1);
diffuseColor.rgb *= mix(cs * 1.12, cr * 0.95, roca);
// paredes de roca: estratos (vetas horizontales que ondulan, unas más claras y cálidas, otras más oscuras y frías)
if (roca > 0.5 && uTono != 4) { float ond = sin(vWPos.x * 0.07 + vWPos.z * 0.05) * 1.6 + sin(vWPos.z * 0.13 - vWPos.x * 0.04) * 0.6;
  float e1 = 0.5 + 0.5 * sin(vWPos.y * 1.15 + ond), e2 = 0.5 + 0.5 * sin(vWPos.y * 0.37 + ond * 0.5 + 1.7);
  diffuseColor.rgb *= mix(vec3(0.84, 0.85, 0.9), vec3(1.08, 1.04, 0.97), e1 * 0.65 + e2 * 0.35); }
if (t == 7) diffuseColor.rgb = max(diffuseColor.rgb, vec3(0.38, 0.33, 0.24)); // orillas del lecho claras (sin borde negro)
// junto a rocas, árboles y agua: cada triángulo con su matiz (más oscuro y verdoso o más claro y cálido)
{ float mz = vMatiz * uContraste * mix(1.0, 0.35, roca), lz = vLuz * uContraste; // contraste propio del mapa (en las paredes verticales, suave)
if (roca > 0.5) lz = max(lz, -0.2);
diffuseColor.rgb *= mz < 0.0 ? mix(vec3(1.0), roca > 0.5 ? vec3(0.74, 0.7, 0.66) : vec3(0.42, 0.54, 0.42), -mz) : mix(vec3(1.0), vec3(1.5, 1.4, 1.02), mz);
diffuseColor.rgb *= lz < 0.0 ? 1.0 + lz * 0.62 : 1.0 + lz * 0.55; } // zonas claras/oscuras y sombra bajo árboles
{ int cc = int(vCont.x + 0.5), ck = cc / 4, cv = cc - ck * 4; // contacto con rocas (1), árboles (2), edificios (3) y orillas (4)
  if (cv > 0 && t != 7 && t != 8) { vec3 c = diffuseColor.rgb, r; float lc = min(0.56, dot(c, vec3(0.3, 0.59, 0.11)));
    if (cv == 1) r = c * (ck == 1 ? vec3(0.52, 0.51, 0.53) : ck == 2 ? vec3(0.5, 0.6, 0.38) : ck == 3 ? vec3(0.6, 0.5, 0.4) : vec3(0.56, 0.64, 0.5)); // pegado: roca y tierra húmeda oscuras
    else if (cv == 2) r = vec3(lc) * (ck == 1 ? vec3(1.38, 1.34, 1.24) : ck == 2 ? vec3(1.05, 0.78, 0.42) : ck == 3 ? vec3(1.3, 1.05, 0.72) : vec3(0.0)); // grava, hojarasca, tierra pisada
    if (cv == 2 && ck == 4) r = c * vec3(0.74, 0.84, 0.66); // orilla: el mismo suelo, húmedo (sin franja de arena clara)
    else r = ck == 2 ? vec3(lc) * vec3(1.3, 1.08, 0.45) : c * vec3(0.66, 0.92, 0.5); // hojas secas / juncos
    diffuseColor.rgb = mix(c, r, vCont.y * (roca > 0.5 ? 0.35 : 1.0)); } }
// detalle al acercar: dos capas de triángulos más finos (0,45 m y 0,2 m) que aparecen según su tamaño en pantalla
if (t != 7 && t != 8) { vec2 w = vec2(sin(vWPos.z * 0.83 + vWPos.x * 0.21), cos(vWPos.x * 0.77 - vWPos.z * 0.19)) * 0.3;
  for (int capa = 0; capa < 2; capa++) {
    vec2 q = (vWPos.xz + w * (capa == 0 ? 1.0 : 0.5)) * (capa == 0 ? 2.2 : 5.0) + (capa == 0 ? vec2(0.0) : vec2(17.3, 5.1));
    float px = 1.0 / max(1e-4, max(fwidth(q.x), fwidth(q.y))); // píxeles por triángulo
    float fz = smoothstep(4.0, 11.0, px); if (fz <= 0.0) continue;
    vec2 sk = q + (q.x + q.y) * 0.3660254, id = floor(sk), f = sk - id; float up = step(f.y, f.x);
    float h1 = fract(sin(dot(id + up * vec2(0.37, 0.11), vec2(127.1, 311.7))) * 43758.5453), h2 = fract(h1 * 17.13 + 0.31);
    vec3 ti = mix(vec3(0.86, 0.89, 0.84), vec3(1.12, 1.1, 1.0), h1); // más claro / más oscuro
    if (h2 > 0.86) ti *= t <= 1 ? vec3(1.12, 1.04, 0.72) : vec3(1.05, 0.98, 0.9); // briznas secas / granos cálidos
    else if (h2 < 0.1) ti *= vec3(0.8, 0.86, 0.82); // huecos en sombra
    diffuseColor.rgb *= mix(vec3(1.0), ti, fz * (capa == 0 ? 1.0 : 0.75) * (roca > 0.5 ? 0.7 : 1.0));
  } }
// terreno volcánico: todo negro-marrón (menos la lava, que brilla)
if (t != 7 && t != 8) {
  float lt = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  if (uTono == 1) diffuseColor.rgb = vec3(lt) * vec3(0.86, 0.87, 0.92) * 0.72; // enanos: todo piedra gris
  else if (uTono == 2 && t <= 1) diffuseColor.rgb = vec3(lt) * vec3(1.25, 1.05, 0.78); // gnomos: tierra beige
  else if (uTono == 3 && t <= 1) diffuseColor.rgb *= vec3(0.72, 0.88, 0.66); // silvanos: verde profundo
  else if (uTono == 5 && t <= 1) diffuseColor.rgb *= vec3(0.28, 0.45, 0.27); // selva: verde oscuro
  else if (uCaminoVerde > 0.5 && t >= 2 && t <= 4) diffuseColor.rgb = vec3(lt) * vec3(0.66, 0.98, 0.42); // caminos de hierba clara
  else if (uTono == 7) diffuseColor.rgb = vec3(lt) * vec3(0.4, 0.4, 0.45) * (t == 7 ? 1.6 : 0.4) + vec3(0.012, 0.011, 0.016); // ceniza: gris negro
  else if (uTono == 6 && t <= 1) { float on = 0.5 + 0.5 * sin(vWPos.x * 0.11 + sin(vWPos.z * 0.09) * 2.0) * cos(vWPos.z * 0.08 - vWPos.x * 0.05); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lt) * mix(vec3(1.8, 0.6, 0.2), vec3(1.75, 1.3, 0.3), on) * (t == 1 ? 0.85 : 1.0), 0.92); } // otoño: hojarasca anaranjada, rojiza y amarilla a manchas
  else if (uTono == 4) { // nieve: llano blanco con ventisqueros azulados; acantilados de roca fría facetada con manchas de nieve
    float ond = sin(vWPos.x * 0.23 + sin(vWPos.z * 0.11) * 3.0 + vWPos.z * 0.09) * 0.5 + 0.5, mota = fract(sin(dot(floor(vWPos.xz * 1.3), vec2(12.9898, 78.233))) * 43758.5453);
    vec3 blanco = vec3(0.8, 0.85, 0.93) * (0.9 + 0.25 * lt) * mix(vec3(0.84, 0.89, 1.0), vec3(1.03, 1.03, 1.02), smoothstep(0.25, 0.75, ond * 0.7 + 0.3 * (0.5 + 0.5 * var1))) * (0.97 + 0.06 * mota);
    vec3 gris = vec3(lt) * vec3(0.8, 0.84, 0.92);
    if (roca > 0.5) { // roca facetada: cada triángulo con su tono, vetas suaves y manchas de nieve sueltas en algunos salientes
      float hf = fract(sin(dot(vCentro * 3.17, vec2(12.9898, 78.233))) * 43758.5453); // un valor por triángulo
      float veta = 0.5 + 0.5 * sin(vWPos.y * 0.7 + var1 * 2.5 + pc.x * 0.08);
      gris *= (0.82 + 0.3 * hf) * mix(0.9, 1.06, veta);
      gris = mix(gris, vec3(0.58, 0.64, 0.74) * (0.85 + 0.25 * lt), 0.18); // frío
      gris = mix(gris, blanco * 0.92, step(0.8, hf) * smoothstep(0.15, 0.45, abs(nrm.y)) * 0.85); // nieve posada en caras algo tendidas
    }
    diffuseColor.rgb = (roca < 0.5 && t != 4 && t != 5) ? (t == 3 ? vec3(0.56, 0.58, 0.62) * (0.9 + 0.25 * lt) : blanco) : mix(gris, blanco, smoothstep(0.5, 0.8, nrm.y) * (t == 5 || t == 4 ? 1.0 : 0.6)); }
}
if (uVolcan > 0.5 && t != 8) { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec3 bv = vec3(0.11, 0.042, 0.028);
  if (uMatices > 0.0) { vec3 bv0 = bv; // suelo con matices: manchas tostadas y ocres, caminos más claros, ceniza oscura en las pozas (uMatices: intensidad)
    float on = 0.5 + 0.5 * sin(vWPos.x * 0.07 + sin(vWPos.z * 0.05) * 2.3) * cos(vWPos.z * 0.06 - vWPos.x * 0.04);
    vec2 qg = vWPos.xz * 0.35, sg = qg + (qg.x + qg.y) * 0.3660254, ig = floor(sg); float gr = azarC(ig + step(sg.y - ig.y, sg.x - ig.x) * vec2(0.53, 0.21), 3.0); // manchas por triángulo, no por casilla
    bv = mix(vec3(0.1, 0.036, 0.024), vec3(0.17, 0.09, 0.05), on) * (0.85 + 0.3 * gr);
    if (t == 2 || t == 3) bv = mix(bv, vec3(0.2, 0.13, 0.08), 0.65);
    else if (t == 6) bv = mix(bv, vec3(0.065, 0.055, 0.05), 0.6);
    else if (t == 5) bv *= 0.78;
    bv *= 1.0 + vMatiz * 0.6;
    bv = mix(bv0 * (1.0 + vMatiz * 0.6), bv, uMatices);
  }
  diffuseColor.rgb = bv * (0.6 + l * 0.8) * (0.9 + 0.2 * roca) * uLuzSuelo; } // rojizo como la roca orca // marrón negro de la roca orca
if (t == 8) { vec2 lc = vCentro == vec2(0.0) ? floor(vWPos.xz * 0.8) : vCentro; float lt = dot(cs, vec3(0.5, 0.35, 0.15)); diffuseColor.rgb = lavaColor(lc, lavaK(lc, vMatiz)) * mix(1.0, clamp(lt * 2.2, 0.75, 1.2), 0.35); } // matices suaves de la textura
// terreno dañino: espinos y tierra maldita (hielo cortante en la nieve, brasas en lo volcánico), facetado en dos tonos
if (vDan > 0.1) {
  vec3 dc = uTono == 4 ? vec3(0.2, 0.36, 0.62) : uVolcan > 0.5 ? vec3(0.15, 0.045, 0.022) * (0.85 + 0.3 * azarC(vCentro, 5.0)) : vec3(0.3, 0.13, 0.24);
  diffuseColor.rgb = mix(diffuseColor.rgb, dc * (0.55 + 0.6 * vDan), 0.82);
}
// complejidad a media escala (visible a cualquier distancia): mosaico de triángulos de unos 6 m y 2,5 m con matices propios,
// más marcado en unas zonas que en otras; tras los tonos de cada mapa para que ningún suelo quede de un color plano
if (t != 7 && t != 8 && uComplejo > 0.0) {
  float zona = 0.5 + 0.5 * sin(vWPos.x * 0.021 + sin(vWPos.z * 0.017) * 2.0) * cos(vWPos.z * 0.024 - vWPos.x * 0.013);
  for (int capa = 0; capa < 2; capa++) {
    vec2 q = vWPos.xz * (capa == 0 ? 0.16 : 0.4) + (capa == 0 ? vec2(3.1, 7.7) : vec2(11.3, 2.9));
    vec2 sk = q + (q.x + q.y) * 0.3660254, id = floor(sk), f = sk - id; float up = step(f.y, f.x);
    float h1 = fract(sin(dot(id + up * vec2(0.53, 0.21), vec2(269.5, 183.3))) * 43758.5453), h2 = fract(h1 * 23.7 + 0.17);
    float a = (capa == 0 ? 0.15 : 0.08) * uComplejo * mix(0.45, 1.25, zona);
    vec3 ti = vec3(1.0 + (h1 - 0.5) * 2.0 * a); // más claro / más oscuro
    vec3 calido = uVolcan > 0.5 ? vec3(1.3, 0.98, 0.74) : uTono == 4 ? vec3(0.95, 0.98, 1.05) : uTono == 7 ? vec3(1.06, 1.0, 1.12) : uTono == 1 ? vec3(1.05, 1.03, 0.98) : vec3(1.08, 1.02, 0.84);
    vec3 frio = uVolcan > 0.5 ? vec3(0.78, 0.8, 0.84) : uTono == 4 ? vec3(0.9, 0.94, 1.0) : vec3(0.9, 0.93, 0.96);
    if (h2 > 0.78) ti *= mix(vec3(1.0), calido, min(1.0, a * 4.5)); // ocre / tostado
    else if (h2 < 0.16) ti *= mix(vec3(1.0), frio, min(1.0, a * 4.5)); // ceniza / frío
    diffuseColor.rgb *= mix(vec3(1.0), ti, roca > 0.5 ? 0.6 : 1.0);
  }
}
if (uTono == 4 && vWPos.y < uAbismo + 0.3) { // grieta honda (nieve): roca continua en estratos (sin columnas por faceta) y, hacia el fondo, sombra fría que se va apagando
  float capa = floor(vWPos.y * 0.75 + sin(vWPos.x * 0.23 + vWPos.z * 0.17) * 0.9 + sin(vWPos.z * 0.61 - vWPos.x * 0.43) * 0.25), est = fract(sin(capa * 12.9898 + 3.1) * 43758.5453);
  float k = smoothstep(uAbismo - 16.0, uAbismo + 0.3, vWPos.y);
  if (uTono == 4) { // nieve: roca fría que se apaga
    vec3 roc = vec3(0.4, 0.43, 0.48) * (0.84 + 0.2 * est);
    diffuseColor.rgb = mix(roc, diffuseColor.rgb, smoothstep(uAbismo - 1.2, uAbismo + 0.3, vWPos.y));
    diffuseColor.rgb *= mix(vec3(0.34, 0.42, 0.56), vec3(1.0), k * k);
    diffuseColor.rgb *= mix(1.0, 0.03, uAbismoOsc * smoothstep(uAbismo + 0.2, uAbismo - 7.0, vWPos.y)); // sin fondo a la vista
  }
}
// rastro de las tropas (r), quemaduras (g) y manchas mágicas (b): escalonados, sin degradados suaves
if (t != 7 && t != 8 && vWPos.x > 0.0 && vWPos.z > 0.0 && vWPos.x < uMapa.x && vWPos.z < uMapa.y) {
  vec2 jit = fract(sin(vec2(dot(vCentro, vec2(12.99, 78.23)), dot(vCentro, vec2(39.35, 11.13)))) * 43758.5) - 0.5;
  vec3 hv = texture2D(uHuella, (vCentro + jit * 1.6) / uMapa).rgb; // un valor por triángulo: manchas trianguladas
  float pis = floor(hv.r * 5.0 + 0.3) / 5.0, qm = floor(hv.g * 4.0 + 0.3) / 4.0, mg = floor(hv.b * 4.0 + 0.3) / 4.0;
  diffuseColor.rgb = mix(diffuseColor.rgb, uTono == 4 ? diffuseColor.rgb * vec3(0.66, 0.72, 0.84) : diffuseColor.rgb * vec3(0.6, 0.55, 0.42) + vec3(0.05, 0.04, 0.02), pis); // en nieve, pisado gris azulado
  diffuseColor.rgb = mix(diffuseColor.rgb, uTono == 4 ? vec3(0.09, 0.095, 0.11) : vec3(0.075, 0.058, 0.045), qm * 0.88);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.72, 1.25) + vec3(0.05, 0.09, 0.2), mg * 0.85);
}
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.055, 0.05, 0.042), vOscuro); // exterior: se funde con el fondo
// cuadrícula de casillas de 4 m
if (uCuadricula > 0.0) {
  vec2 gp = vWPos.xz / 4.0;
  vec2 gd = abs(fract(gp - 0.5) - 0.5) / (fwidth(gp) * 1.4);
  float linea = 1.0 - min(min(gd.x, gd.y), 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45 + vec3(0.07, 0.06, 0.03), linea * uCuadricula * (1.0 - roca));
}
`);
      this.shader = sh;
    };
    this.uAlturas = { value: null }; this.uAltInfo = { value: new THREE.Vector4(1, 1, 1, 0) }; // relieve dibujado (lo usan los anillos de las tropas)
    this.malla = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    this.malla.receiveShadow = true;
    this.malla.name = 'terreno';
    this.grupo.add(this.malla);
    this.reconstruir();
    cargarDesplazamientos().then(() => this.reconstruir());
  }

  // Altura dibujada en (x, z): la del mapa más el relieve fino según el suelo.
  alturaDibujo(x, z, tipo) {
    const h = this.mapa.altura(x, z);
    if (tipo === 7 || tipo === 8) return h;
    let d = 0;
    const D = DESPL;
    if (tipo === 4 && D.granito) d = muestraDespl(D.granito, x / 30, z / 30) * 0.45;
    else if ((tipo === 2 || tipo === 3) && D.arena) d = (muestraDespl(D.arena, x / 31, z / 31) * 0.7 + muestraDespl(D.arena, x / 13, z / 13) * 0.3) * 0.3;
    else if (tipo === 5 && D.granito) d = muestraDespl(D.granito, x / 26, z / 26) * 0.6;
    else if ((tipo === 0 || tipo === 1) && D.cesped) d = (muestraDespl(D.cesped, x / 27, z / 27) * 0.7 + muestraDespl(D.cesped, x / 11, z / 11) * 0.3) * 0.26;
    else d = ruidoSuave(x * 0.55, z * 0.55) * 0.28;
    // los bordes del agua y los puentes quedan sin relieve
    const [ci, cj] = this.mapa.celdaDe(x, z);
    if (this.mapa.esPuente && this.mapa.dentro(ci, cj) && this.mapa.esPuente[cj * this.mapa.gw + ci]) d *= 0.2;
    return h + d;
  }

  reconstruir() {
    const M = this.mapa, nCeldas = M.gw * M.gh, sub = nCeldas > 12000 ? 2 : nCeldas > 6500 ? 3 : 4, paso = CELDA / sub; // triángulos de 0,5 m en los límites (0,67 m en los mapas grandes)
    const nx = M.gw * sub, nz = M.gh * sub;
    // tipo en cada nodo: el más frecuente entre las celdas que lo tocan
    const tipoNodo = new Uint8Array((nx + 1) * (nz + 1)), cuenta = new Uint8Array(9);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      cuenta.fill(0);
      const x = i * paso, z = j * paso;
      for (const [dx, dz] of [[-0.9, -0.9], [0, -0.9], [0.9, -0.9], [-0.9, 0], [0, 0], [0.9, 0], [-0.9, 0.9], [0, 0.9], [0.9, 0.9]]) { // muestreo alrededor del nodo: bordes más finos
        const ci = Math.floor((x + dx) / CELDA), cj = Math.floor((z + dz) / CELDA);
        if (M.dentro(ci, cj)) cuenta[M.suelo[cj * M.gw + ci]]++;
      }
      let mejor = 0; for (let t = 1; t < 9; t++) if (cuenta[t] > cuenta[mejor]) mejor = t;
      tipoNodo[j * (nx + 1) + i] = mejor;
    }
    const altN = new Float32Array((nx + 1) * (nz + 1));
    // vértices algo desplazados en el plano (fijos): triángulos irregulares, nunca una cuadrícula a la vista
    const nodo = (i, j) => {
      if (i <= 0 || j <= 0 || i >= nx || j >= nz) return [i * paso, j * paso, j * (nx + 1) + i];
      const h1 = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, h2 = Math.sin(i * 269.5 + j * 183.3) * 43758.5453;
      return [(i + ((h1 - Math.floor(h1)) - 0.5) * 0.62) * paso, (j + ((h2 - Math.floor(h2)) - 0.5) * 0.62) * paso, j * (nx + 1) + i];
    };
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const n = nodo(i, j); altN[n[2]] = this.alturaDibujo(n[0], n[1], tipoNodo[n[2]]); }
    if (M.tono === 'nieve') { // acantilados nevados: el borde no sigue la cuadrícula (se muestrea la altura algo desplazada donde hay mucho desnivel)
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const [x, z] = nodo(i, j), g = Math.max(Math.abs(M.altura(x + 1, z) - M.altura(x - 1, z)), Math.abs(M.altura(x, z + 1) - M.altura(x, z - 1))) / 2;
        const k = Math.min(1, Math.max(0, (g - 0.5) / 1.2)); if (!k) continue;
        const jx = (ruidoSuave(x * 0.45, z * 0.45) + 0.5 * ruidoSuave(x * 1.3 + 7, z * 1.3 - 3)) * 1.5 * k, jz = (ruidoSuave(x * 0.45 + 31, z * 0.45 - 17) + 0.5 * ruidoSuave(x * 1.3 - 11, z * 1.3 + 5)) * 1.5 * k;
        altN[j * (nx + 1) + i] = this.alturaDibujo(Math.min(M.ancho, Math.max(0, x + jx)), Math.min(M.alto, Math.max(0, z + jz)), tipoNodo[j * (nx + 1) + i]) + ruidoSuave(x * 0.9, z * 0.9) * 0.5 * k;
      }
    }
    { // el lecho sigue la línea del agua (alturas suavizadas), no las casillas: sin franja de lecho en seco ni escalones
      const nvA = M.nivelAgua ?? -99, W1 = nx + 1;
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = j * W1 + i, t = tipoNodo[k];
        if (t === 7 && altN[k] > nvA + 0.08) {
          const x = i * paso, z = j * paso; cuenta.fill(0);
          for (const [dx, dz] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2], [-2, 2], [2, -2], [-4, 0], [4, 0], [0, -4], [0, 4]]) { const ci = Math.floor((x + dx) / CELDA), cj = Math.floor((z + dz) / CELDA); if (M.dentro(ci, cj)) cuenta[M.suelo[cj * M.gw + ci]]++; }
          cuenta[7] = 0; cuenta[8] = 0; let mejor = 0; for (let q = 1; q < 7; q++) if (cuenta[q] > cuenta[mejor]) mejor = q; tipoNodo[k] = mejor;
        } else if (t !== 7 && t !== 8 && altN[k] < nvA - 0.3) { const [ci, cj] = M.celdaDe(i * paso, j * paso); if (!(M.esPuente && M.dentro(ci, cj) && M.esPuente[cj * M.gw + ci])) tipoNodo[k] = 7; }
      }
    }
    const ntri = nx * nz * 2;
    const pos = new Float32Array(ntri * 9), tip = new Float32Array(ntri * 3);
    const crudo = (x, z) => { const ci = Math.min(M.gw - 1, Math.max(0, Math.floor(x / CELDA))), cj = Math.min(M.gh - 1, Math.max(0, Math.floor(z / CELDA))); return M.suelo[cj * M.gw + ci]; };
    const tipoOrganico = (x, z) => {
      const t0 = crudo(x, z); if (t0 === 7) return t0; // el agua conserva su borde (la lava se ondula también)
      // desplazamiento por ruido: los límites se ondulan y se mezclan a dos escalas
      const wx = Math.sin(z * 0.55 + Math.sin(x * 0.21) * 2) * 1.3 + Math.sin(z * 1.7 + x * 0.9) * 0.55;
      const wz = Math.cos(x * 0.5 + Math.cos(z * 0.23) * 2) * 1.3 + Math.cos(x * 1.6 - z * 0.8) * 0.55;
      const t1 = crudo(x + wx, z + wz);
      return t1 === 7 ? t0 : t1;
    };
    // zonas de césped a otra escala (variedad): grandes manchas irregulares, con borde por triángulos
    const zonaVar = zonaVarSuelo;
    // contacto con rocas, árboles y agua: ahí el suelo se rompe en matices de tono triangulados
    const cont = new Float32Array(nx * nz), sumar = (x0, z0, R, f) => {
      for (let j = Math.max(0, Math.floor((z0 - R) / paso)); j <= Math.min(nz - 1, Math.floor((z0 + R) / paso)); j++)
        for (let i = Math.max(0, Math.floor((x0 - R) / paso)); i <= Math.min(nx - 1, Math.floor((x0 + R) / paso)); i++) {
          const d = Math.hypot((i + 0.5) * paso - x0, (j + 0.5) * paso - z0), v = (1 - d / R) * f;
          if (v > cont[j * nx + i]) cont[j * nx + i] = v;
        }
    };
    for (const o of M.objetos) {
      if (!/^(roca|piedra|arbol|casa|rocas|ruina|torre|muro|estatua|plataforma)/.test(o.t)) continue;
      const b = (OBJETO[o.t]?.bloqueo || 1) * (o.s || 1);
      sumar(o.x, o.z, b + 3.5, /^arbol|^casa_arbol/.test(o.t) ? 0.9 : 1);
    }
    for (let cj = 0; cj < M.gh; cj++) for (let ci = 0; ci < M.gw; ci++) {
      if (M.suelo[cj * M.gw + ci] !== 7) continue;
      let orilla = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = ci + a, v = cj + b; if (M.dentro(u, v) && M.suelo[v * M.gw + u] !== 7) orilla = true; }
      if (orilla) sumar((ci + 0.5) * CELDA, (cj + 0.5) * CELDA, 5, 1);
    }
    // contacto por tipo de objeto: 1 roca, 2 árbol, 3 edificio, 4 orilla (cada celda guarda el más cercano)
    const cK = new Uint8Array(nx * nz), cF = new Float32Array(nx * nz);
    const contacto = (x0, z0, r0, banda, tipo) => {
      const R = r0 + banda;
      for (let j = Math.max(0, Math.floor((z0 - R) / paso)); j <= Math.min(nz - 1, Math.floor((z0 + R) / paso)); j++)
        for (let i = Math.max(0, Math.floor((x0 - R) / paso)); i <= Math.min(nx - 1, Math.floor((x0 + R) / paso)); i++) {
          const v = Math.min(1, 1 - (Math.hypot((i + 0.5) * paso - x0, (j + 0.5) * paso - z0) - r0) / banda);
          if (v > cF[j * nx + i]) { cF[j * nx + i] = v; cK[j * nx + i] = tipo; }
        }
    };
    for (const o of M.objetos) {
      const def = OBJETO[o.t]; if (!def || /^(puente|planta_0|planta_base|planta_flor|circulo|arco_elfo|ruinas_zona|monticulo)/.test(o.t)) continue;
      const e = o.s || 1, b = (def.bloqueo || 0.5) * e;
      if (/^(arbol|seco|planta_palmera|casa_arbol)/.test(o.t)) contacto(o.x, o.z, Math.min(b, 1.2) * 0.6, 3.2 + b * 0.8, 2);
      else if (/^(roca|rocas|piedra|cristal|obelisco|ruina|ruinas|muro_ruina|esquina_ruina|arco_ruina|columnata)/.test(o.t)) contacto(o.x, o.z, b * 0.75, 1.6 + b * 0.35, 1);
      else contacto(o.x, o.z, b * 0.8, 2.6, 3);
    }
    for (let cj = 0; cj < M.gh; cj++) for (let ci = 0; ci < M.gw; ci++) {
      if (M.suelo[cj * M.gw + ci] !== 7) continue;
      let orilla = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const u = ci + a, v = cj + b; if (M.dentro(u, v) && M.suelo[v * M.gw + u] !== 7) orilla = true; }
      if (orilla) contacto((ci + 0.5) * CELDA, (cj + 0.5) * CELDA, CELDA * 0.5, 3.2, 4);
    }
    const aCont = new Float32Array(ntri * 6); const tipB = new Float32Array(ntri * 3);
    // sombra bajo las copas (y algo junto a otros objetos): zonas más oscuras fijas en el suelo
    const somb = new Float32Array(nx * nz);
    for (const o of M.objetos) {
      const arbol = /^arbol|^casa_arbol/.test(o.t), otro = /^(roca|rocas|casa|ruina|torre|muro|piedra)/.test(o.t); if (!arbol && !otro) continue;
      const R = arbol ? (OBJETO[o.t]?.bloqueo || 1) * (o.s || 1) * 2.4 + 2 : (OBJETO[o.t]?.bloqueo || 1) * (o.s || 1) + 1.6, f = arbol ? 1 : 0.6;
      for (let j = Math.max(0, Math.floor((o.z - R) / paso)); j <= Math.min(nz - 1, Math.floor((o.z + R) / paso)); j++)
        for (let i = Math.max(0, Math.floor((o.x - R) / paso)); i <= Math.min(nx - 1, Math.floor((o.x + R) / paso)); i++) {
          const v = Math.min(1, (1 - Math.hypot((i + 0.5) * paso - o.x, (j + 0.5) * paso - o.z) / R) * 1.6) * f;
          if (v > somb[j * nx + i]) somb[j * nx + i] = v;
        }
    }
    // lava: distancia a la orilla de cada celda (costra en el borde, encendida hacia el centro, como la hondura del agua)
    const dLava = new Float32Array(M.gw * M.gh).fill(0), colaL = [];
    for (let q = 0; q < M.gw * M.gh; q++) if (M.suelo[q] === 8) dLava[q] = 99; else colaL.push(q);
    for (let h = 0; h < colaL.length; h++) {
      const q = colaL[h], i = q % M.gw, j = (q - i) / M.gw, d = dLava[q] + CELDA;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < M.gw && b < M.gh && dLava[b * M.gw + a] > d) { dLava[b * M.gw + a] = d; colaL.push(b * M.gw + a); }
    }
    for (let q = 0; q < M.gw * M.gh; q++) if (dLava[q] === 99) dLava[q] = 12; // lava que toca el borde del mapa: sigue fuera
    const hondLava = (x, z) => { // 0 orilla → 1 corazón; interpolado entre celdas y con vetas, como el agua
      const u = Math.min(M.gw - 1.001, Math.max(0, x / CELDA - 0.5)), v = Math.min(M.gh - 1.001, Math.max(0, z / CELDA - 0.5)), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
      const g = (a, b) => dLava[Math.min(M.gh - 1, b) * M.gw + Math.min(M.gw - 1, a)];
      const d = (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv - CELDA * 0.5;
      const veta = 0.16 * Math.sin(x * 0.09 + Math.sin(z * 0.07) * 2) * Math.cos(z * 0.08 - x * 0.04) + 0.07 * Math.sin(x * 0.31 - z * 0.27);
      return Math.min(1, Math.max(0, d / 7 + veta * Math.min(1, d / 3)));
    };
    const baseMatiz = M.fortaleza ? 0.6 : 0.16; // las fortalezas tienen campos llanos y abiertos: el facetado tiene que venir de aquí
    const luz = new Float32Array(ntri * 3), cen = new Float32Array(ntri * 6), dan = new Float32Array(ntri * 3);
    const mat = new Float32Array(ntri * 3);
    let k = 0;
    const tri = (a, b, c) => {
      const ta = tipoNodo[a[2]], tb = tipoNodo[b[2]], tc = tipoNodo[c[2]];
      const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[1] + b[1] + c[1]) / 3;
      let t = tipoOrganico(cx, cz); // borde ondulado e irregular entre suelos (sin dientes de sierra)
      { const hc = (altN[a[2]] + altN[b[2]] + altN[c[2]]) / 3, nvA = M.nivelAgua ?? -99; // el lecho sigue la línea del agua, no las casillas
        if (t === 7 && hc > nvA + 0.08) t = [ta, tb, tc].find(q => q !== 7 && q !== 8) ?? 0;
        else if (t !== 7 && t !== 8 && hc < nvA - 0.3 && [ta, tb, tc].includes(7)) t = 7; }
      const tv = (t === 0 || t === 1) ? t + zonaVar((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3) : t;
      const ci = Math.min(nx - 1, Math.floor(cx / paso)), cj = Math.min(nz - 1, Math.floor(cz / paso));
      const h = Math.sin(cx * 127.1 + cz * 311.7) * 43758.5453, hb = bloqueTri(cx, cz);
      const azar = ((hb - Math.floor(hb)) * 2 - 1) * 0.7 + ((h - Math.floor(h)) * 2 - 1) * 0.3; // tono por bloques de ~2,5 m (como el exterior) y algo por triángulo
      const dh = Math.max(altN[a[2]], altN[b[2]], altN[c[2]]) - Math.min(altN[a[2]], altN[b[2]], altN[c[2]]); // cambio de nivel
      const m = t === 8 ? hondLava(cx, cz) : t === 7 ? 0 : Math.min(1, Math.max(baseMatiz, cont[cj * nx + ci], Math.min(1, dh / 1.4))) * azar; // un poco en todo el campo, mucho junto a objetos, agua y desniveles
      // manchas grandes más claras u oscuras por el campo (zonas intermedias) y sombra bajo árboles y objetos
      const zn = Math.sin(cx * 0.06 + Math.sin(cz * 0.045) * 2.2) * Math.cos(cz * 0.055 - cx * 0.03) + 0.5 * Math.sin((cx - cz) * 0.11 + 1.7);
      const l = t === 7 || t === 8 ? 0 : Math.max(-1, Math.min(1, Math.round(zn * 2) / 2 * 0.45 - somb[cj * nx + ci] * 0.85));
      const dn = t !== 7 && t !== 8 && M.danoEn(cx + Math.sin(cz * 1.3 + cx * 0.4) * 0.9, cz + Math.cos(cx * 1.1 - cz * 0.3) * 0.9) ? 0.55 + 0.45 * Math.abs(azar) : 0; // terreno dañino
      // contacto: triángulo oscuro pegado al objeto, o claro/de otro color salpicado alrededor
      let cc = 0, ca = 0; const ck = cK[cj * nx + ci], cs = cF[cj * nx + ci];
      if (ck && cs > 0 && t !== 7 && t !== 8) {
        const r1 = Math.sin(cx * 63.7 + cz * 157.3) * 9631.17, r2 = Math.sin(cx * 211.9 - cz * 83.1) * 7351.29, hA = r1 - Math.floor(r1), hB = r2 - Math.floor(r2);
        if (cs > 0.6 + 0.3 * hA) { cc = ck * 4 + 1; ca = 0.45 + 0.4 * cs; }
        else if (hB < cs * 0.5) { cc = ck * 4 + 2; ca = 0.55 + 0.35 * hA; }
        else if ((ck === 2 || ck === 4) && hB > 1 - cs * 0.3) { cc = ck * 4 + 3; ca = 0.6 + 0.3 * hA; }
      }
      // borde entre suelos: el tipo vecino (si lo hay) para mezclarlo en triángulos finos al acercar
      let tvB = 0;
      if (t !== 7 && t !== 8) for (const [px, pz] of [[a[0], a[1]], [b[0], b[1]], [c[0], c[1]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]]) {
        const u = tipoOrganico(px, pz); if (u === 7 || u === 8) continue;
        const uv = (u === 0 || u === 1) ? u + zonaVar(px, pz) : u; if (uv !== tv) { tvB = uv + 1; break; }
      }
      for (const v of [a, b, c]) { tipB[k] = tvB; aCont[k * 2] = cc; aCont[k * 2 + 1] = ca; dan[k] = dn; pos[k * 3] = v[0]; pos[k * 3 + 1] = altN[v[2]]; pos[k * 3 + 2] = v[1]; tip[k] = tv; mat[k] = m; luz[k] = l; cen[k * 2] = cx; cen[k * 2 + 1] = cz; k++; }
    };
    // altura dibujada en una rejilla regular de medio paso (para que los anillos de las tropas se apoyen en el relieve)
    const sp = paso / 2, ax = 2 * nx + 1, az = 2 * nz + 1, hR = new Float32Array(ax * az).fill(NaN);
    const rast = (a, b, c) => {
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-9) return;
      const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) / sp - 1e-6)), x1 = Math.min(ax - 1, Math.floor(Math.max(a[0], b[0], c[0]) / sp + 1e-6));
      const z0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) / sp - 1e-6)), z1 = Math.min(az - 1, Math.floor(Math.max(a[1], b[1], c[1]) / sp + 1e-6));
      for (let zj = z0; zj <= z1; zj++) for (let xi = x0; xi <= x1; xi++) {
        const x = xi * sp, z = zj * sp;
        const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (z - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (z - c[1])) / d, w = 1 - u - v;
        if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
        hR[zj * ax + xi] = u * altN[a[2]] + v * altN[b[2]] + w * altN[c[2]];
      }
    };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const A = nodo(i, j), B = nodo(i + 1, j), C = nodo(i, j + 1), D = nodo(i + 1, j + 1);
      // diagonal alterna para que el facetado no sea monótono
      if ((i + j) % 2) { tri(A, C, B); tri(B, C, D); rast(A, C, B); rast(B, C, D); } else { tri(A, C, D); tri(A, D, B); rast(A, C, D); rast(A, D, B); }
    }
    for (let zj = 0; zj < az; zj++) for (let xi = 0; xi < ax; xi++) if (Number.isNaN(hR[zj * ax + xi])) hR[zj * ax + xi] = altN[Math.min(nz, Math.round(zj / 2)) * (nx + 1) + Math.min(nx, Math.round(xi / 2))];
    const tAlt = new THREE.DataTexture(hR, ax, az, THREE.RedFormat, THREE.FloatType); tAlt.needsUpdate = true;
    this.uAlturas.value?.dispose(); this.uAlturas.value = tAlt; this.uAltInfo.value.set(sp, ax, az, 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('tipo', new THREE.BufferAttribute(tip, 1));
    g.setAttribute('aMatiz', new THREE.BufferAttribute(mat, 1));
    g.setAttribute('aLuz', new THREE.BufferAttribute(luz, 1)); g.setAttribute('aCentro', new THREE.BufferAttribute(cen, 2)); g.setAttribute('aDan', new THREE.BufferAttribute(dan, 1));
    g.setAttribute('aCont', new THREE.BufferAttribute(aCont, 2));
    g.setAttribute('aTipoB', new THREE.BufferAttribute(tipB, 1));
    g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    this.malla.geometry.dispose(); this.malla.geometry = g;
    this.geo = g;
    if (this.borde) { this.grupo.remove(this.borde); this.borde.geometry.dispose(); }
    let hmin = Infinity; for (const v of M.alturas) hmin = Math.min(hmin, v);
    this.grupo.add(this.borde = this.faldon(hmin - 40));
    if (this.agua) this.actualizarAgua();
  }
  // (el editor llama a estas dos al pintar; se agrupan para no rehacer la malla en cada movimiento)
  actualizarAlturas() { this.programar(); }
  actualizarSuelo() { this.programar(); }
  programar() {
    if (this.tRec) return;
    this.tRec = setTimeout(() => { this.tRec = null; this.reconstruir(); }, 90);
  }

  // ---------------- agua ----------------
  // Lámina de agua solo sobre el cauce; su opacidad crece con la profundidad (orillas transparentes).
  crearAgua() {
    const norm = textura('tex/pbr_agua_n.webp'); norm.colorSpace = THREE.NoColorSpace;
    const col = textura('tex/agua_rio.webp');
    const lila = this.mapa.agua === 'lila';
    const mat = new THREE.MeshStandardMaterial({ color: 0xa6d6f2, map: col, normalMap: norm, normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.5, metalness: 0.05, transparent: true, vertexColors: true, depthWrite: false });
    mat.onBeforeCompile = sh => {
      sh.uniforms.uViento = VIENTO;
      // un solo punto de textura por triángulo: se lee una versión suavizada (mipmap bajo) para que, al correr el agua, cada faceta cambie de tono poco a poco y no parpadee como ruido
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'textureLod( map, vMapUv, 4.5 )'))
        // relieve con ejes fijos: el marco tangente que deduce three de la variación de la UV no existe aquí (UV igual en los tres vértices) y daba un brillo al azar en cada píxel (ruido)
        .replace('#include <normal_fragment_maps>', `{ vec3 mapN = textureLod( normalMap, vNormalMapUv, 4.5 ).xyz * 2.0 - 1.0; mapN.xy *= normalScale;
  vec3 Tv = (viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz; Tv = normalize(Tv - normal * dot(normal, Tv)); vec3 Bv = cross(normal, Tv);
  normal = normalize(mat3(Tv, Bv, normal) * mapN); }`);
      sh.uniforms.uCieloAgua = CIELO_AGUA;
      // espuma en las orillas: franjas que llegan y se retiran, faceta a faceta; y el cielo se refleja más cuanto más rasante se mira
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uViento; uniform vec3 uCieloAgua; varying vec2 vEsp;')
        .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
{ float cerca = 1.0 - smoothstep(0.0, 1.7, vEsp.x), ola = step(0.5, fract(vEsp.x * 0.55 - uViento * 0.22 + vEsp.y * 0.35));
  float e = cerca * (0.35 + 0.65 * ola) * step(0.3, vEsp.y + cerca * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), e * 0.7); diffuseColor.a = max(diffuseColor.a, e * 0.65); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float fr = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0); totalEmissiveRadiance += uCieloAgua * fr * 0.28; diffuseColor.a = min(1.0, diffuseColor.a + fr * 0.25);
  float dest = smoothstep(0.975, 1.0, fract(vEsp.y * 37.0 + uViento * 0.3)) * smoothstep(1.2, 3.0, vEsp.x); totalEmissiveRadiance += vec3(1.0, 0.97, 0.88) * dest * 0.32; } // destellos: alguna faceta brilla un instante`);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uViento; attribute vec2 aEsp; varying vec2 vEsp;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  vEsp = aEsp;
  transformed.y += sin(position.x * 0.7 + uViento * 2.2) * 0.06 + cos(position.z * 0.9 - uViento * 1.7) * 0.05 + sin(position.x * 2.3 - position.z * 1.9 + uViento * 3.1) * 0.035;`);
      if (lila) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float lw = dot(diffuseColor.rgb, vec3(0.3, 0.45, 0.25)); diffuseColor.rgb = vec3(0.3, 0.13, 0.42) * (0.55 + min(lw, 0.7) * 0.85); diffuseColor.a = smoothstep(0.0, 0.22, diffuseColor.a); }'); // agua lila opaca: no deja ver el fondo
    };
    mat.customProgramCacheKey = () => lila ? 'aguaLila5' : 'aguaSuave5';
    this.agua = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    this.agua.renderOrder = 2;
    this.grupo.add(this.agua);
    this.actualizarAgua();
  }
  actualizarAgua() {
    const M = this.mapa, paso = 1, y = M.nivelAgua, EX = this.aguaExterior, E = EX ? EX.E : 0, x0 = -E, z0 = -E;
    const nx = Math.round((M.ancho + 2 * E) / paso), nz = Math.round((M.alto + 2 * E) / paso);
    const enMapa = (x, z) => x >= 0 && z >= 0 && x <= M.ancho && z <= M.alto;
    const hAt = (x, z) => enMapa(x, z) ? M.altura(x, z) : EX.agua(x, z) ? EX.altura(x, z) : y + 5; // fuera, solo los cauces
    const pos = [], colr = [], uv = [], nor = [], esp = [], idx = [], id = new Int32Array((nx + 1) * (nz + 1)).fill(-1);
    // distancia a la orilla de cada nodo: aunque el fondo sea plano, el agua se oscurece hacia el centro
    const W1 = nx + 1, orilla = new Float32Array(W1 * (nz + 1)).fill(99), cola = [], HN = new Float32Array(W1 * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) HN[j * W1 + i] = hAt(x0 + i * paso, z0 + j * paso);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) if (y - HN[j * W1 + i] <= 0.05) { orilla[j * W1 + i] = 0; cola.push(j * W1 + i); }
    for (let h = 0; h < cola.length; h++) {
      const q = cola[h], i = q % W1, j = (q - i) / W1, d = orilla[q] + paso; if (d > 24) continue;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a <= nx && b <= nz && orilla[b * W1 + a] > d) { orilla[b * W1 + a] = d; cola.push(b * W1 + a); }
    }
    // valores por nodo: alfa (transparente en la orilla) y hondura de tono k
    const nodo = (i, j) => {
      const q = j * (nx + 1) + i; if (id[q] >= 0) return id[q];
      const h1 = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, h2 = Math.sin(i * 269.5 + j * 183.3) * 43758.5453, borde = i <= 0 || j <= 0 || i >= nx || j >= nz;
      const x = x0 + (i + (borde ? 0 : (h1 - Math.floor(h1) - 0.5) * 0.62)) * paso, z = z0 + (j + (borde ? 0 : (h2 - Math.floor(h2) - 0.5) * 0.62)) * paso, prof = y - hAt(x, z), dor = orilla[q]; // triángulos irregulares
      const ondula = 0.16 * Math.sin(x * 0.09 + Math.sin(z * 0.07) * 2) * Math.cos(z * 0.08 - x * 0.04) + 0.07 * Math.sin(x * 0.31 - z * 0.27); // vetas de distinta profundidad
      const a = Math.min(0.9, Math.max(0, prof / 1.4, Math.min(0.85, dor / 4) * Math.min(1, prof / 0.3))); // 0 en la orilla → 0,9 en lo hondo
      const k = Math.min(1, Math.max(0, Math.max(prof / 2.4, Math.min(0.95, dor / 8)) + ondula * Math.min(1, dor / 3))); // turquesa claro en lo somero → azul oscuro en lo hondo
      id[q] = nod.length; nod.push([x, z, a, k, dor]); return id[q];
    };
    const nod = [];
    // cada triángulo con un solo tono (escalonado y con un matiz propio): agua facetada, no degradada
    const tri = (A, B, C) => {
      const P = [nod[A], nod[B], nod[C]], cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cz = (P[0][1] + P[1][1] + P[2][1]) / 3;
      const h = Math.sin(cx * 127.1 + cz * 311.7) * 43758.5453, hb = bloqueTri(cx, cz, 1.6), az = ((hb - Math.floor(hb)) * 2 - 1) * 0.7 + ((h - Math.floor(h)) * 2 - 1) * 0.3; // manchas por bloques triangulares (~1,6 m), como las del suelo pero más finas, y algo por triángulo
      let k = (P[0][3] + P[1][3] + P[2][3]) / 3; k = Math.min(1, Math.max(0, Math.round(k * 7) / 7 + az * 0.11));
      const r = 1.12 - k * 0.78, g = 1.2 - k * 0.64, b = 1.06 - k * 0.24, br = 1 + az * 0.12; // agua lila en el mundo de cristales
      const h2 = Math.sin(cx * 269.5 + cz * 183.3) * 43758.5453, tx = (h2 - Math.floor(h2) - 0.5) * 0.32, tz = az * 0.16, ln = Math.hypot(tx, 1, tz); // cada faceta algo inclinada: brillos triangulados
      const dm = (P[0][4] + P[1][4] + P[2][4]) / 3, he = h2 - Math.floor(h2); // espuma: distancia a la orilla de la faceta entera
      for (const v of P) { esp.push(dm, he); pos.push(v[0], y, v[1]); nor.push(tx / ln, 1 / ln, tz / ln); colr.push(r * br, g * br, b * br, v[2]); uv.push(cx / 10, cz / 10); } // textura y normal de un solo punto por triángulo: agua triangulada
    };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * paso, z = z0 + j * paso;
      const hmin = Math.min(HN[j * W1 + i], HN[j * W1 + i + 1], HN[(j + 1) * W1 + i], HN[(j + 1) * W1 + i + 1]);
      if (hmin > y + 0.02) continue;
      const cx = x + paso / 2, cz = z + paso / 2;
      if (enMapa(cx, cz) ? M.tipoSuelo(cx, cz).lava : EX.lava(cx, cz)) continue; // sin agua encima de la lava
      const a = nodo(i, j), b = nodo(i + 1, j), c = nodo(i, j + 1), d = nodo(i + 1, j + 1);
      if ((i + j) % 2) { tri(a, c, b); tri(b, c, d); } else { tri(a, c, d); tri(a, d, b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 4));
    g.setAttribute('aEsp', new THREE.Float32BufferAttribute(esp, 2));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    this.agua.geometry.dispose(); this.agua.geometry = g;
  }
  cuadricula(v) { this.uCuadricula.value = v ? 0.85 : 0; try { localStorage.setItem('fa_cuadricula', v ? '1' : '0'); } catch (e) {} }
  get conCuadricula() { return this.uCuadricula.value > 0; }
  // Huellas en el suelo: 1 píxel por metro. r = pisado por las tropas, g = quemado, b = magia
  texHuella() {
    if (this.huella) return this.huella.tex;
    const W = Math.ceil(this.mapa.ancho), H = Math.ceil(this.mapa.alto), datos = new Uint8Array(W * H * 4);
    const tex = new THREE.DataTexture(datos, W, H, THREE.RGBAFormat); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    this.huella = { W, H, datos, tex, r: new Float32Array(W * H), g: new Float32Array(W * H), b: new Float32Array(W * H), t: 0, sucio: false };
    return tex;
  }
  actualizarHuellas(dt, mundo) {
    const h = this.huella; if (!h || !mundo) return;
    if ((h.t += dt) < 0.25) return; h.t = 0;
    for (const f of mundo.formaciones) for (const m of f.miembros) {
      const mov = m._hx === undefined ? 0 : Math.abs(m.x - m._hx) + Math.abs(m.z - m._hz); m._hx = m.x; m._hz = m.z;
      if (!m.vivo || mov < 0.12) continue;
      const i = Math.floor(m.x), j = Math.floor(m.z); if (i < 0 || j < 0 || i >= h.W || j >= h.H) continue;
      const pesa = f.cat === 'colosos' || f.cat === 'caballeria' || f.cat === 'artilleria' ? 0.3 : 0.16;
      for (const [di, dj, w] of [[0, 0, 1], [1, 0, 0.4], [0, 1, 0.4], [-1, 0, 0.4], [0, -1, 0.4]]) { const q = (j + dj) * h.W + i + di; if (q >= 0 && q < h.r.length) h.r[q] = Math.min(1, h.r[q] + pesa * w); }
      h.sucio = true;
    }
    if (!h.sucio) return;
    let vivo = false;
    for (let q = 0; q < h.r.length; q++) {
      if (h.r[q] > 0) { h.r[q] = Math.max(0, h.r[q] * 0.9985 - 0.0004); vivo = true; } // el rastro se borra poco a poco
      if (h.g[q] > 0) { h.g[q] = Math.max(0, h.g[q] - 0.00025); vivo = true; }
      if (h.b[q] > 0) { h.b[q] = Math.max(0, h.b[q] - 0.0004); vivo = true; }
      h.datos[q * 4] = h.r[q] * 255; h.datos[q * 4 + 1] = h.g[q] * 255; h.datos[q * 4 + 2] = h.b[q] * 255;
    }
    h.tex.needsUpdate = true; h.sucio = vivo;
  }
  // mancha irregular (polígono) en el suelo tras un ataque especial o una explosión
  mancha(x, z, r, tipo = 'fuego') {
    const h = this.huella; if (!h) return;
    const canal = tipo === 'magia' ? h.b : h.g, ph = Math.random() * 6.28, n = 6 + Math.floor(Math.random() * 4);
    const pol = esc => Array.from({ length: n }, (_, k) => { const a = ph + k / n * 6.283 + (Math.random() - 0.5) * 0.5, rr = r * esc * (0.7 + Math.random() * 0.45); return [x + Math.cos(a) * rr, z + Math.sin(a) * rr]; });
    const ext = pol(1), int = pol(0.55);
    const dentro = (P, px, pz) => { let c = false; for (let k = 0, l = P.length - 1; k < P.length; l = k++) { const [xi, zi] = P[k], [xj, zj] = P[l]; if ((zi > pz) !== (zj > pz) && px < (xj - xi) * (pz - zi) / (zj - zi) + xi) c = !c; } return c; };
    for (let j = Math.max(0, Math.floor(z - r * 1.2)); j <= Math.min(h.H - 1, Math.ceil(z + r * 1.2)); j++)
      for (let i = Math.max(0, Math.floor(x - r * 1.2)); i <= Math.min(h.W - 1, Math.ceil(x + r * 1.2)); i++) {
        const px = i + 0.5, pz = j + 0.5, v = dentro(int, px, pz) ? 1 : dentro(ext, px, pz) ? 0.55 : 0;
        if (v) { const q = j * h.W + i; canal[q] = Math.max(canal[q], v); }
      }
    h.sucio = true;
  }
  animar(t) {
    VIENTO.value = t;
    if (this.caidas?.length) this.animarCaidas(t);
    if (this.agua) { const m = this.agua.material; m.normalMap.offset.set(t * 0.06, t * 0.035); m.map.offset.set(t * 0.025, -t * 0.012); }
  }

  // (fuera del mapa todo es negro: no hay plano exterior)
  crearAlrededores() {
    const { ancho, alto } = this.mapa;
    const borde = 400;
    const g = new THREE.PlaneGeometry(ancho + borde * 2, alto + borde * 2); g.rotateX(-Math.PI / 2); g.translate(ancho / 2, 0, alto / 2);
    const t = textura('tex/prado.webp').clone(); t.needsUpdate = true; t.repeat.set((ancho + borde * 2) / 10, (alto + borde * 2) / 10);
    const m = new THREE.MeshStandardMaterial({ map: t, color: 0x8a9a7a, roughness: 1 });
    this.fuera = new THREE.Mesh(g, m); this.fuera.receiveShadow = true;
    // el plano exterior queda por debajo del terreno; un faldón une el borde del mapa con él
    let hmin = Infinity; for (const v of this.mapa.alturas) hmin = Math.min(hmin, v);
    this.fuera.position.y = Math.min(hmin, this.mapa.nivelAgua) - 2.5;
    this.grupo.add(this.faldon(this.fuera.position.y));
    this.grupo.add(this.fuera);
  }

  faldon(y0) {
    const { gw, gh } = this.mapa, pts = [], tip = [];
    for (let i = 0; i <= gw; i++) pts.push([i, 0]);
    for (let j = 0; j <= gh; j++) pts.push([gw, j]);
    for (let i = gw; i >= 0; i--) pts.push([i, gh]);
    for (let j = gh; j >= 0; j--) pts.push([0, j]);
    const pos = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const [a, b] = [pts[k], pts[k + 1]];
      const ha = this.mapa.alturas[this.mapa.idxV(a[0], a[1])], hb = this.mapa.alturas[this.mapa.idxV(b[0], b[1])];
      const ax = a[0] * CELDA, az = a[1] * CELDA, bx = b[0] * CELDA, bz = b[1] * CELDA;
      pos.push(ax, ha, az, bx, hb, bz, ax, y0, az, bx, hb, bz, bx, y0, bz, ax, y0, az);
      const ci = Math.min(gw - 1, Math.min(a[0], b[0])), cj = Math.min(gh - 1, Math.min(a[1], b[1]));
      const t = this.mapa.suelo[cj * gw + ci]; for (let q = 0; q < 6; q++) tip.push(t === 7 ? 6 : t);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tipo', new THREE.Float32BufferAttribute(tip, 1)); g.computeVertexNormals();
    // faldón con el mismo suelo que el borde (tapa los huecos donde el cauce sale del mapa, sin verse negro)
    const f = new THREE.Mesh(g, this.malla.material);
    return f;
  }

  // Dibuja los objetos del mapa agrupados por tipo en mallas instanciadas.
  async construirObjetos() {
    const porTipo = new Map();
    const M = this.mapa, objs = [];
    for (const o of M.objetos) {
      objs.push(o);
      if (!/^planta_(base|01)$/.test(o.t)) continue;
      // helechos en grupos de dos o tres (decorado; simétrico respecto al centro del mapa)
      const dx = o.x - M.ancho / 2, dz = o.z - M.alto / 2, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl;
      const h = Math.sin(dl * 91.7 + 3.1) * 43758.55, az = h - Math.floor(h), n = az < 0.5 ? 2 : 3;
      for (let c = 0; c < n; c++) {
        const ang = az * 40 + c * 2.4, r = 0.9 + ((az * 7 + c * 0.37) % 1) * 0.9, lx = Math.cos(ang) * r, lz = Math.sin(ang) * r;
        const x = o.x + ux * lx - uz * lz, z = o.z + uz * lx + ux * lz;
        if (x < 0.5 || z < 0.5 || x > M.ancho - 0.5 || z > M.alto - 0.5) continue;
        const [ci, cj] = M.celdaDe(x, z); if (!M.dentro(ci, cj) || M.suelo[cj * M.gw + ci] === 7) continue;
        objs.push({ t: o.t, x, z, r: (o.r || 0) + ang, s: (o.s || 1) * (0.65 + ((az * 13 + c * 0.5) % 1) * 0.3) });
      }
    }
    for (const o of objs) { if (M.puentesPropios && OBJETO[o.t]?.puente) continue; const k = versionLigera(o.t, (o.s || 1) < 0.3 ? 'lod' : 'mid'); if (!porTipo.has(k)) porTipo.set(k, []); porTipo.get(k).push(o); }
    const nuevo = new THREE.Group();
    if (M.puentesPropios && M.puentes?.length) { const conEstilo = M.puentes.some(p => p.estilo); nuevo.add(conEstilo ? puentesPropios(M) : puentesDePiedra(M)); }
    for (const m of orillas(M, VIENTO)) nuevo.add(m); // juncos, nenúfares y rocas con espuma en los ríos
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const grande = (mod, t) => M.copasGrandes && /^arbol/.test(t) ? copaGrande(mod) : mod;
    // plantas del mismo verde que las copas: se toma el color del árbol más abundante del mapa
    let copaRef = null;
    if (M.plantasComoCopas) { const t = [...porTipo].filter(([k]) => /^arbol/.test(k)).sort((a, b) => b[1].length - a[1].length)[0]?.[0];
      if (t) { const mod = await modeloObjeto(t); copaRef = (mod.partes.find(p => p.mat.userData.copaLisa) || mod.partes.find(p => p.mat.map) || mod.partes[0]).mat; } }
    await Promise.all([...porTipo].map(async ([t, lista]) => {
      const mod = grande(await modeloObjeto(t), t), piedra = /^piedra_/.test(t) && await listoLOD; // piedras: pocas caras grandes, muy poligonales
      for (const p of mod.partes) {
        const matT = copaRef && /^planta/.test(t) ? matPlantaCopa(matPorTono(this.mapa, t, p.mat), copaRef) : matPorTono(this.mapa, t, p.mat);
        const im = new THREE.InstancedMesh((piedra && geometriaLejana(p.geo, 0.12, 0.06)) || p.geo, matT, lista.length);
        im.castShadow = true; im.receiveShadow = true;
        lista.forEach((o, k) => {
          const def = OBJETO[o.t];
          let y = this.mapa.altura(o.x, o.z);
          let ey = o.sy || 1; // estirado en vertical (picos de roca altos)
          if (def.puente) {
            // puente aplanado: el tablero queda a ras de las orillas, sin escalón al subir
            const pu = (this.mapa.puentes || []).find(b => Math.abs(b.x - o.x) < 0.01 && Math.abs(b.z - o.z) < 0.01);
            ey = 0.45;
            const tablero = (mod.cubierta || mod.tam.y * 0.6) * ey * (o.s || 1);
            y = (pu ? pu.y0 + pu.alto : Math.max(y, this.mapa.nivelAgua) + 0.3) - tablero + 0.05;
          }
          else {
            // en pendiente, se apoya en el punto más bajo bajo su base para que no asome la peana
            const roca = /^roca|^piedra/.test(o.t), rb = Math.min(roca ? 6 : 3, Math.max(mod.tam.x, mod.tam.z) * (roca ? 0.45 : 0.35) * (o.s || 1));
            for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; y = Math.min(y, this.mapa.altura(o.x + Math.cos(a) * rb, o.z + Math.sin(a) * rb)); }
            y -= (roca ? Math.max(0.35, mod.tam.y * 0.34 * ey) : /^arbol|^casa_arbol/.test(o.t) ? Math.max(0.25, mod.tam.y * 0.12) : /^planta/.test(o.t) ? 0.2 : 0.15) * (o.s || 1); // base hundida
          }
          q.setFromAxisAngle(up, o.r || 0); e.set(o.s || 1, (o.s || 1) * ey, o.s || 1);
          m4.compose(new THREE.Vector3(o.x, y, o.z), q, e);
          im.setMatrixAt(k, m4);
        });
        im.userData.tipo = t; im.userData.lista = lista;
        nuevo.add(im);
        if (/^planta/.test(t)) im.castShadow = false; // matas pequeñas: su sombra apenas se ve y cuesta mucha geometría
      }
      // árboles del campo: de cerca se ven con el modelo completo y de lejos con su versión ligera, que es también
      // la que proyecta la sombra siempre (de cerca, como silueta invisible: sin color ni profundidad)
      if (/^arbol/.test(t) && ARBOLES_LOD.has(t)) {
        const lig = grande(await modeloObjeto(t + '_lod'), t), base = nuevo.children.filter(c => c.userData.tipo === t);
        if (base.length) {
          for (const c of base) { c.castShadow = false; c.userData.lodCerca = true; }
          const m4b = new THREE.Matrix4(), soloSombra = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
          for (const p of lig.partes) for (const lejos of [false, true]) {
            const im = new THREE.InstancedMesh(p.geo, lejos ? matPorTono(this.mapa, t, p.mat) : soloSombra, lista.length);
            for (let k = 0; k < lista.length; k++) { base[0].getMatrixAt(k, m4b); im.setMatrixAt(k, m4b); }
            im.castShadow = true; im.receiveShadow = lejos;
            im.userData.tipo = t; im.userData.lista = lista; im.userData[lejos ? 'lodLejos' : 'lodCerca'] = true; im.visible = !lejos;
            nuevo.add(im);
          }
        }
      }
    }));
    for (const im of [...nuevo.children]) { if (!im.isInstancedMesh) continue; const t = trocear(im, 48); if (t[0] !== im) { nuevo.remove(im); for (const c of t) nuevo.add(c); } } // por trozos: fuera de la vista no se dibujan
    this.grupo.remove(this.objetos);
    this.objetos.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
    this.objetos = nuevo; this.grupo.add(nuevo); this._lodLejos = undefined;
  }
  // Árboles del campo: modelo completo con la cámara cerca, versión ligera con la cámara lejos
  ajustarLOD(dist) {
    const lejos = this._lodLejos ? dist > 95 : dist > 110; // con margen para no parpadear en el límite
    if (lejos === this._lodLejos || !this.objetos) return; this._lodLejos = lejos;
    for (const im of this.objetos.children) { if (im.userData.lodCerca) im.visible = !lejos; else if (im.userData.lodLejos) im.visible = lejos; }
  }
  // Una explosión cerca derriba casas (se hunden y se inclinan) y árboles (caen de lado). Devuelve los puntos derribados.
  romperCerca(x, z, r) {
    if (!this.objetos) return [];
    const t0 = VIENTO.value, rotos = [], m4 = new THREE.Matrix4();
    for (const im of this.objetos.children) {
      const tipo = im.userData.tipo || '', lista = im.userData.lista; if (!lista) continue;
      const casa = /^(casa|choza|tienda|granero|molino|forja|hogar_silvano|ruina_casa)/.test(tipo), arbol = /^(arbol|seco)/.test(tipo);
      if (!casa && !arbol) continue;
      const def = OBJETO[tipo.replace(/_(lod|mid)$/, '')] || {};
      lista.forEach((o, k) => {
        const alcance = r + (casa ? (def.bloqueo || 3) * 0.7 : 1) * (o.s || 1);
        if (Math.hypot(o.x - x, o.z - z) > alcance) return;
        if (!o.roto) { o.roto = { t0, casa, dir: Math.atan2(o.z - z, o.x - x) }; rotos.push({ x: o.x, z: o.z, casa }); }
        if (o.roto.t0 === t0) { im.getMatrixAt(k, m4); (this.caidas ||= []).push({ im, k, base: m4.clone(), o }); }
      });
    }
    return rotos;
  }
  animarCaidas(t) {
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3(), giro = new THREE.Quaternion(), eje = new THREE.Vector3();
    const tocados = new Set();
    this.caidas = this.caidas.filter(c => {
      const R = c.o.roto, u = Math.min(1, (t - R.t0) / (R.casa ? 0.9 : 1.1)), f = u * u;
      c.base.decompose(p, q, e);
      if (R.casa) { e.y *= 1 - 0.72 * f; eje.set(Math.sin(R.dir), 0, -Math.cos(R.dir)); giro.setFromAxisAngle(eje, 0.22 * f); q.premultiply(giro); p.y -= 0.4 * f; }
      else { eje.set(Math.sin(R.dir), 0, -Math.cos(R.dir)); giro.setFromAxisAngle(eje, -1.45 * f); q.premultiply(giro); }
      m.compose(p, q, e); c.im.setMatrixAt(c.k, m); tocados.add(c.im);
      return u < 1;
    });
    for (const im of tocados) { im.instanceMatrix.needsUpdate = true; im.boundingSphere = null; } // al caer asoman fuera de su trozo: se recalcula el volumen para no recortarlas
  }
}

// Árboles de follaje oscuro: se aclaran para que todos tengan el mismo verde claro.
// Rocas en el mismo beige que el puente de piedra
const BEIGE = [1.02, 0.9, 0.72], BEIGE_OSC = [0.86, 0.76, 0.6];
const TINTE = { roca_orca_oscura: [0.42, 0.38, 0.4], roca_alta: BEIGE, roca_alta_02: BEIGE, rocas_media: BEIGE, rocas_normal: BEIGE, rocas_pico: BEIGE, rocas_desfiladero: BEIGE, roca_tipo_c_pack: BEIGE, piedra_01: BEIGE, piedra_02: BEIGE, piedra_03: BEIGE, piedra_04: BEIGE, piedra_05: BEIGE, piedra_06: BEIGE, piedra_07: BEIGE, piedra_08: BEIGE, piedra_09: BEIGE, piedra_10: BEIGE, piedra_11: BEIGE, piedra_12: BEIGE, piedra_13: BEIGE, piedra_14: BEIGE, piedra_15: BEIGE, piedra_16: BEIGE,
  arbol_normal_01: [0.64, 0.84, 0.52], arbol_normal_03: [0.88, 0.97, 0.7], // copas hacia el verde del césped arbol_normal_02: [1.15, 1.0, 0.7], arbol_diferente_02: [1.15, 1.0, 0.7], arbol_tipo_b_01: [1.45, 1.5, 0.85], arbol_tipo_c_01: [1.45, 1.5, 0.85], arbol_diferente: [1.4, 1.45, 0.85], casa_arbol: [1.2, 1.25, 0.9],
  // piedras pequeñas de orilla: el modelo es muy claro; se apagan un poco
  roca_tipo_b_01: BEIGE_OSC, roca_tipo_b_02: BEIGE_OSC, roca_tipo_b_03: BEIGE_OSC, roca_tipo_b_04: BEIGE_OSC, roca_ipo_b_05: BEIGE_OSC, };
const tintados = new Set();
// Viento: las copas de los árboles se mecen ligeramente.
export const VIENTO = { value: 0 };
// color del cielo que se refleja en el agua (lo pone el clima)
export const CIELO_AGUA = { value: new THREE.Color(0.85, 0.9, 1.0) };
// Estilo común con los modelos hechos por código: la textura pintada se lee con menos detalle
// (mipmap más bajo), como manchas de color por cara, en lugar del pincelado fino del asset.
// Parte una malla instanciada grande en trozos por zonas del mapa (mismas instancias, geometría y material).
// Así la cámara deja de dibujar los trozos que quedan fuera de la vista; la imagen es idéntica.
// Cada trozo lleva su parte de la lista de objetos (userData.lista), con los mismos índices que sus instancias.
function trocear(im, lado) {
  const g = im.geometry, tri = (g.index ? g.index.count : g.attributes.position.count) / 3;
  if (im.count < 6 || tri * im.count < 15000 || (im.material && im.material.transparent)) return [im];
  const m4 = new THREE.Matrix4(), cubos = new Map();
  for (let k = 0; k < im.count; k++) {
    im.getMatrixAt(k, m4);
    const clave = Math.floor(m4.elements[12] / lado) + ',' + Math.floor(m4.elements[14] / lado);
    if (!cubos.has(clave)) cubos.set(clave, []); cubos.get(clave).push(k);
  }
  if (cubos.size < 2) return [im];
  const lista = im.userData.lista;
  return [...cubos.values()].map(idx => {
    const c = new THREE.InstancedMesh(g, im.material, idx.length);
    idx.forEach((k, j) => { im.getMatrixAt(k, m4); c.setMatrixAt(j, m4); if (im.instanceColor) { const col = new THREE.Color(); im.getColorAt(k, col); c.setColorAt(j, col); } });
    c.castShadow = im.castShadow; c.receiveShadow = im.receiveShadow; c.visible = im.visible; c.renderOrder = im.renderOrder; c.frustumCulled = im.frustumCulled;
    c.name = im.name; c.userData = { ...im.userData, ...(lista ? { lista: idx.map(k => lista[k]) } : {}) };
    c.computeBoundingSphere();
    return c;
  });
}

function suavizarTextura(mat, bias) {
  if (!mat.map || mat.userData.estilo) return; mat.userData.estilo = true;
  const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#undef texture2D
#define texture2D(s, uv) texture(s, uv, ${bias.toFixed(1)})
#include <map_fragment>
#undef texture2D
#define texture2D texture`);
  };
  mat.customProgramCacheKey = () => k0 + '|est' + bias;
  mat.needsUpdate = true;
}
function mecer(mat, planta = false) {
  if (mat.userData.mece) return; mat.userData.mece = true;
  mat.onBeforeCompile = sh => {
    sh.uniforms.uViento = VIENTO;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uViento;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec2 ip = instanceMatrix[3].xz;
#else
  vec2 ip = vec2(0.0);
#endif
  // rachas: el viento sopla más fuerte a ratos y la racha recorre el campo como una ola
  float racha = 0.75 + 0.45 * sin(uViento * 0.55 - ip.x * 0.045 - ip.y * 0.03) * sin(uViento * 0.23 + ip.y * 0.02);
  float mv = ${planta ? 'max(0.0, transformed.y - 0.08) * 0.085' : 'max(0.0, transformed.y - 1.0) * 0.026'} * racha;
  transformed.x += (sin(uViento * ${planta ? '2.3' : '1.4'} + ip.x * 0.35 + ip.y * 0.21) + 0.6) * mv;
  transformed.z += cos(uViento * ${planta ? '1.9' : '1.1'} + ip.x * 0.27 - ip.y * 0.3) * mv * 0.7;`);
  };
  mat.customProgramCacheKey = () => planta ? 'mecePl' : 'mece2';
}
const ARBOLES_LOD = new Set(['arbol_normal_01', 'arbol_normal_02', 'arbol_normal_03', 'arbol_diferente_02', 'arbol_diferente', 'arbol_tipo_b_01', 'arbol_tipo_c_01']);
// Versiones ligeras: «_mid» para el campo de batalla y «_lod» para el exterior y las piedras pequeñas.
const LIGEROS = new Set(['roca_orca_oscura', 'roca_orca_grande', 'roca_alta', 'roca_alta_02', 'rocas_media', 'rocas_pico', 'rocas_normal', 'arbol_normal_01', 'arbol_normal_02', 'arbol_normal_03', 'arbol_diferente_02', 'planta_01', 'planta_base', 'planta_flor_01']);
export function versionLigera(t, nivel) {
  if (/^arbol/.test(t) && nivel === 'mid') return t; // árboles del campo: modelo completo
  return LIGEROS.has(t) ? `${t}_${nivel}` : t;
}
// Material de un objeto según el tono del mapa (roca gris en piedra, roca fría en nieve, plataforma rojiza en volcánico)
const TINTE_TONO = { piedra: [/^roca/, [0.93, 0.95, 1.0]], nieve: [/^roca|^rocas|^piedra_/, [0.9, 0.95, 1.06]], volcanico: [/^plataforma/, [0.8, 0.68, 0.62]], selva: [/^arbol|^planta/, [0.54, 0.74, 0.38]] };
const GRISES = new WeakMap();
function matGris(mat, nieve) { // en nieve: piedra, puentes y ruinas en gris frío (sin beige)
  const k = GRISES.get(mat) || {}; GRISES.set(mat, k); let m = k[nieve ? 1 : 0]; if (m) return m;
  m = mat.clone(); m.color.setRGB(1, 1, 1);
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))) * vec3(0.86, 0.9, 0.97);')
    .replace('#include <normal_fragment_maps>', nieve ? '#include <normal_fragment_maps>\n  { vec3 nw = normalize((vec4(normal, 0.0) * viewMatrix).xyz); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.98), smoothstep(0.35, 0.7, nw.y)); }' : '#include <normal_fragment_maps>'); };
  m.customProgramCacheKey = () => nieve ? 'grisNieve' : 'gris'; k[nieve ? 1 : 0] = m; return m;
}
const OTONO = new WeakMap();
function matOtono(mat) { // copas y hojas en ocres, naranjas y rojos (cada árbol con su tono)
  let m = OTONO.get(mat); if (m) return m;
  m = mat.clone(); const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vOto;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec3 ipO = instanceMatrix[3].xyz;
#else
  vec3 ipO = modelMatrix[3].xyz;
#endif
  vOto = fract(sin(dot(ipO.xz, vec2(12.9898, 78.233))) * 43758.5453);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOto;').replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
  { vec3 c = diffuseColor.rgb; float verde = smoothstep(0.0, 0.05, c.g - max(c.r, c.b) * 0.92); float lt = dot(c, vec3(0.3, 0.59, 0.11));
    vec3 oc = vOto < 0.4 ? mix(vec3(0.72, 0.14, 0.05), vec3(0.85, 0.34, 0.06), vOto / 0.4) : mix(vec3(0.85, 0.34, 0.06), vec3(0.78, 0.55, 0.1), (vOto - 0.4) / 0.6);
    diffuseColor.rgb = mix(c, oc * (0.18 + lt * 1.05), verde); }`);
  };
  m.customProgramCacheKey = () => 'otono' + clave; OTONO.set(mat, m); return m;
}
const SECAS = new WeakMap();
function matSeca(mat) { // plantas secas (sabana): las hojas verdes pasan a paja, ocre y verde agostado (cada mata con su tono)
  let m = SECAS.get(mat); if (m) return m;
  m = mat.clone(); const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSec;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec3 ipS = instanceMatrix[3].xyz;
#else
  vec3 ipS = modelMatrix[3].xyz;
#endif
  vSec = fract(sin(dot(ipS.xz, vec2(12.9898, 78.233))) * 43758.5453);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSec;').replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
  { vec3 c = diffuseColor.rgb; float verde = smoothstep(0.0, 0.04, c.g - max(c.r, c.b) * 0.92); float lt = dot(c, vec3(0.3, 0.59, 0.11));
    vec3 sc = vSec < 0.45 ? mix(vec3(0.86, 0.72, 0.34), vec3(0.78, 0.6, 0.26), vSec / 0.45) : mix(vec3(0.78, 0.6, 0.26), vec3(0.68, 0.64, 0.3), (vSec - 0.45) / 0.55);
    diffuseColor.rgb = mix(c, sc * (0.3 + lt * 1.5), verde); }`);
  };
  m.customProgramCacheKey = () => 'seca' + clave; SECAS.set(mat, m); return m;
}
const COPAS = new WeakMap();
function matCopa(mat, alto = 9) { // copas con matices: cada árbol con su verde, cada faceta con su tono, manchas de luz y la copa más oscura por debajo
  const k = COPAS.get(mat) || {}; COPAS.set(mat, k); let m = k[alto]; if (m) return m;
  m = mat.clone(); const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCop; varying float vAltC; varying vec3 vWPC;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec3 ipC = instanceMatrix[3].xyz; float escC = length(instanceMatrix[1].xyz);
  vWPC = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vec3 ipC = modelMatrix[3].xyz; float escC = 1.0;
  vWPC = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
  vAltC = transformed.y / ${alto.toFixed(2)}; // 0 al pie … 1 en lo alto de la copa
  vCop = fract(sin(dot(ipC.xz, vec2(39.346, 11.135))) * 24634.6345);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCop; varying float vAltC; varying vec3 vWPC;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 c = diffuseColor.rgb; float verde = smoothstep(0.0, 0.06, c.g - max(c.r, c.b) * 0.95);
    vec3 nw = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
    float f = fract(sin(dot(floor(nw * 10.0 + 0.5), vec3(12.989, 78.233, 37.719))) * 43758.545) * 2.0 - 1.0; f *= ${mat.userData.copaLisa ? '0.45' : '1.0'}; // tono por faceta
    vec3 arbol = mix(vec3(0.86, 1.0, 1.08), vec3(1.14, 1.04, 0.78), vCop); // verde azulado … verde amarillento
    vec3 faceta = f < 0.0 ? mix(vec3(1.0), vec3(0.66, 0.8, 0.74), -f) : mix(vec3(1.0), vec3(1.28, 1.22, 0.8), f);
    // manchas de unos 3 m: hojas nuevas más amarillas o zonas más hondas y azuladas (como las del terreno)
    // por triángulos de ~2,5 m (la misma rejilla oblicua que el suelo), en capas de altura: nunca cubos ni casillas
    vec2 qc = vWPC.xz * 0.4 + vec2(vCop * 7.0), skc = qc + (qc.x + qc.y) * 0.3660254, idc = floor(skc); float upc = step(skc.y - idc.y, skc.x - idc.x);
    vec3 cel = vec3(idc + upc * vec2(0.53, 0.21), floor(vWPC.y * 0.34 + vCop * 3.0));
    float mch = fract(sin(dot(cel, vec3(27.17, 61.73, 13.91))) * 15731.743);
    vec3 mancha = mch > 0.66 ? vec3(1.22, 1.16, 0.68) : mch < 0.3 ? vec3(0.74, 0.9, 0.92) : vec3(1.0);
    // volumen: el interior y la parte baja de la copa, en sombra; la cima, más clara; las caras que miran al suelo, más oscuras
    float alt = smoothstep(0.28, 1.0, vAltC), abajo = smoothstep(0.1, -0.6, nw.y);
    vec3 vol = vec3(mix(0.74, 1.12, alt) * (1.0 - 0.18 * abajo));
    diffuseColor.rgb = mix(c, c * arbol * faceta * mancha * vol, verde); }`);
  };
  m.customProgramCacheKey = () => 'copa' + alto + clave; k[alto] = m; return m;
}
// Planta teñida como las copas de los árboles: el mismo verde liso y los mismos matices por faceta
const PLANTAS_COPA = new Map();
function verdeHojas(mat) { // color medio de las hojas de una textura (solo los píxeles verdes)
  const img = mat.map && mat.map.image, col = new THREE.Color(0.2, 0.32, 0.1);
  if (!img || typeof document === 'undefined') return col;
  try { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.drawImage(img, 0, 0, 64, 64);
    const d = x.getImageData(0, 0, 64, 64).data; let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 1] > Math.max(d[i], d[i + 2]) * 1.05) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    if (n) col.setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace);
  } catch (e) { /* imagen no legible: verde por defecto */ }
  return col;
}
function matPlantaCopa(mat, ref) {
  const kk = mat.uuid + ref.uuid; let m = PLANTAS_COPA.get(kk); if (m) return m;
  const c = mat.clone(), lisa = !!ref.userData.copaLisa; c.color.copy(ref.color); c.userData = { ...mat.userData, copaLisa: true };
  if (!lisa) c.color.multiply(verdeHojas(ref)).multiplyScalar(1.35); // copa con textura: el verde medio de sus hojas (las copas reciben más luz)
  const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  c.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / max(0.001, dot(diffuse, vec3(0.3, 0.59, 0.11)));
    diffuseColor.rgb = ${lisa ? 'vec3(0.118, 0.226, 0.026) * ' : ''}diffuse * (0.92 + 0.16 * smoothstep(0.03, 0.25, l)); }`); };
  c.customProgramCacheKey = () => clave + '|plantaCopa' + lisa; c.needsUpdate = true;
  m = matCopa(c, 1.1); PLANTAS_COPA.set(kk, m); return m; // altura corta: la mata entera se ve como la parte alta (iluminada) de una copa
}
const SUAVES = new Map();
function matSuave(mat, k) { // menos contraste: el color final se acerca a un verde medio
  const kk = mat.uuid + k; let m = SUAVES.get(kk); if (m) return m;
  m = mat.clone(); const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(vec3(0.3, 0.44, 0.2), gl_FragColor.rgb, ' + k.toFixed(2) + ');'); };
  m.customProgramCacheKey = () => clave + '|suave' + k; SUAVES.set(kk, m); return m;
}
const SATS = new Map();
function matSat(mat, k) { // color final algo desaturado (hacia su propio gris)
  const kk = mat.uuid + 's' + k; let m = SATS.get(kk); if (m) return m;
  m = mat.clone(); const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r); sh.fragmentShader = sh.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11))), gl_FragColor.rgb, ' + k.toFixed(2) + ');\n}'); }; // al final: después de cualquier otro ajuste
  m.customProgramCacheKey = () => clave + '|sat' + k; SATS.set(kk, m); return m;
}
const MATICES = new Map();
function matMatiz(mat, sombra = true, plano = false) { // ruinas y edificios de modelo: manchas de tono por triángulos en el mundo (como el suelo), según la cara
  const id = mat.uuid + (sombra ? 's' : '') + (plano ? 'p' : ''); let m = MATICES.get(id); if (m) return m;
  m = mat.clone(); if (plano) m.flatShading = true; /* piedras: caras planas, facetadas */ const prev = mat.onBeforeCompile, clave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.uniforms.uNieve = NIEVE_CASAS;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWMz;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vWMz = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vWMz = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWMz; uniform float uNieve;').replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 nM = abs(normalize(cross(dFdx(vWMz), dFdy(vWMz)))); float cara = nM.x > nM.y && nM.x > nM.z ? 1.0 : nM.y > nM.z ? 2.0 : 3.0;
  vec2 qM = (cara == 1.0 ? vWMz.zy : cara == 2.0 ? vWMz.xz : vWMz.xy) * 0.55, skM = qM + (qM.x + qM.y) * 0.3660254, idM = floor(skM); float upM = step(skM.y - idM.y, skM.x - idM.x);
  float rM = fract(sin(dot(idM + upM * vec2(0.53, 0.21), vec2(12.9898, 78.233)) + cara * 7.13) * 43758.5453);
  diffuseColor.rgb *= rM > 0.7 ? vec3(1.1, 1.06, 0.97) : rM < 0.3 ? vec3(0.87, 0.89, 0.94) : vec3(1.0); }
{ vec3 vWN = vWMz;  vec3 nN = normalize(cross(dFdx(vWN), dFdy(vWN))); float sN = uNieve * smoothstep(0.5, 0.78, nN.y);
  vec2 qN = vWN.xz * 1.3, skN = qN + (qN.x + qN.y) * 0.3660254, idN = floor(skN); float upN = step(skN.y - idN.y, skN.x - idN.x);
  float hN = fract(sin(dot(idN + upN * vec2(0.53, 0.21), vec2(41.3, 289.1))) * 23758.5453);
  sN *= step(0.12, hN) * (0.86 + 0.14 * hN); // nieve por triángulos, con algún hueco
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.98) * (0.94 + 0.08 * hN), sN); }`);
    if (sombra) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= 1.06; reflectedLight.indirectDiffuse *= 0.72;'); // caras en sombra más marcadas
  };
  m.customProgramCacheKey = () => clave + (sombra ? '|matizS' : '|matiz') + (plano ? 'P' : ''); MATICES.set(id, m); return m;
}
const CON_MATIZ = /^(ruina|ruinas|casa_(?!arbol)|torre|muro|esquina|arco_ruina|columnata|estatua|obelisco|plataforma|edificio|pueblo)/;
const ROCAS_MATIZ = /^(roca|rocas|piedra|risco|pena|peñasco)/;
function matPorTono(M, t, mat) {
  const r = matPorTono3(M, t, mat);
  if (mat.userData.suave || r.userData.suave) return r; // las casas y ruinas propias ya llevan sus matices
  return CON_MATIZ.test(t) ? matMatiz(r) : ROCAS_MATIZ.test(t) ? matMatiz(r, false, /^piedra_/.test(t)) : r;
}
function matPorTono3(M, t, mat) {
  if (mat.userData.comoArbol) t = mat.userData.comoArbol; // copa de árbol dentro de otro modelo: se tiñe como los árboles
  if (M.satArboles && /^(arbol|planta|casa_arbol|seco)/.test(t)) return matSat(matPorTono1(M, t, mat), M.satArboles);
  return matPorTono1(M, t, mat);
}
function matPorTono1(M, t, mat) {
  if (M.contrasteArboles && /^(arbol|planta|casa_arbol)/.test(t)) return matSuave(matPorTono0(M, t, mat), M.contrasteArboles);
  return matPorTono0(M, t, mat);
}
function matPorTono0(M, t, mat) {
  if (/^(arbol|casa_arbol)/.test(t) && M.tono !== 'otono') return matCopa(matPorTono2(M, t, mat), (OBJETO[t.replace(/_(lod|mid)$/, '')] || {}).alto || 9);
  return matPorTono2(M, t, mat);
}
function matPorTono2(M, t, mat) {
  if (M.tono === 'otono' && /^(arbol|planta)/.test(t)) return matOtono(mat);
  if (M.plantasSecas && /^planta/.test(t) && !/palmera/.test(t)) return matSeca(mat);
  if (M.tono === 'nieve' && !/^(arbol|planta|casa_arbol)/.test(t)) return matGris(mat, !/^puente/.test(t));
  if (M.tinteRocas && /^roca|^rocas/.test(t)) { const m = mat.clone(); m.color.setRGB(...M.tinteRocas, THREE.SRGBColorSpace); return m; } // tinte propio del mapa
  const r = TINTE_TONO[M.tono]; let m = mat;
  if (r && r[0].test(t)) { m = mat.clone(); m.color.setRGB(...r[1], THREE.SRGBColorSpace); }
  if (M.tinteArboles && /^(arbol|seco)/.test(t)) { m = m === mat ? mat.clone() : m; m.color.multiply(new THREE.Color(...M.tinteArboles)); } // árboles más oscuros o claros según el mapa
  return m;
}
// Árbol hogar: lleva encima la copa del árbol del bosque (arbol_tipo_c_01), para que se confunda con los de alrededor
async function copaDeArbol(mod) {
  mod.conCopa = true;
  const arb = await modeloObjeto('arbol_tipo_c_01'), H = mod.tam.y, hA = arb.tam.y;
  const esc = (H * 0.95) / Math.max(arb.tam.x, arb.tam.z), dy = H * 0.5 - hA * 0.42 * esc;
  for (const p of arb.partes) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone(), a = g.attributes.position, keep = [];
    for (let i = 0; i < a.count; i += 3) if ((a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3 > hA * 0.42) keep.push(i);
    if (!keep.length) continue;
    const ng = new THREE.BufferGeometry();
    for (const [nom, at] of Object.entries(g.attributes)) {
      const k = at.itemSize, arr = new Float32Array(keep.length * 3 * k);
      keep.forEach((i, n) => { for (let v = 0; v < 3; v++) for (let c = 0; c < k; c++) arr[(n * 3 + v) * k + c] = at.getComponent(i + v, c); });
      ng.setAttribute(nom, new THREE.BufferAttribute(arr, k));
    }
    ng.applyMatrix4(new THREE.Matrix4().makeTranslation(0, dy, 0).multiply(new THREE.Matrix4().makeScale(esc, esc, esc)));
    ng.computeBoundingBox(); ng.computeBoundingSphere();
    p.mat.userData.comoArbol = 'arbol_tipo_c_01'; // mismo material que el árbol (mecido, luz de copa y tinte del mapa)
    mod.partes.push({ geo: ng, mat: p.mat });
  }
}
// Copa de facetas grandes (como la del árbol hogar, que es la misma copa ampliada): los vértices de la copa se agrupan
// en celdas y cada grupo se junta en un solo punto; quedan menos triángulos y más grandes. El tronco no se toca.
const COPAS_GRANDES = new WeakMap();
function copaGrande(mod) {
  let r = COPAS_GRANDES.get(mod); if (r) return r;
  const H = mod.tam.y, celda = H / 7.5, y0 = H * 0.4;
  const partes = mod.partes.map(p => {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone(), P = g.attributes.position, n = P.count;
    const clave = new Array(n), suma = new Map();
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      const k = y > y0 ? Math.floor(x / celda) + ',' + Math.floor(y / celda) + ',' + Math.floor(z / celda) : 'v' + i;
      clave[i] = k; const a = suma.get(k) || [0, 0, 0, 0]; a[0] += x; a[1] += y; a[2] += z; a[3]++; suma.set(k, a);
    }
    const keep = [];
    for (let i = 0; i < n; i += 3) if (clave[i] !== clave[i + 1] && clave[i] !== clave[i + 2] && clave[i + 1] !== clave[i + 2]) keep.push(i);
    const ng = new THREE.BufferGeometry();
    for (const [nom, at] of Object.entries(g.attributes)) {
      if (nom === 'normal') continue;
      const k = at.itemSize, arr = new Float32Array(keep.length * 3 * k);
      keep.forEach((i, m) => { for (let v = 0; v < 3; v++) {
        if (nom === 'position') { const a = suma.get(clave[i + v]); arr.set([a[0] / a[3], a[1] / a[3], a[2] / a[3]], (m * 3 + v) * 3); }
        else if (nom === 'uv' && clave[i][0] !== 'v') for (let c = 0; c < k; c++) arr[(m * 3 + v) * k + c] = (at.getComponent(i, c) + at.getComponent(i + 1, c) + at.getComponent(i + 2, c)) / 3; // un solo tono por faceta (sin las rayas de la textura de hojas)
        else for (let c = 0; c < k; c++) arr[(m * 3 + v) * k + c] = at.getComponent(i + v, c); } });
      ng.setAttribute(nom, new THREE.BufferAttribute(arr, k));
    }
    ng.computeVertexNormals(); ng.computeBoundingBox(); ng.computeBoundingSphere();
    return { ...p, geo: ng };
  });
  r = { ...mod, partes }; COPAS_GRANDES.set(mod, r); return r;
}
export async function modeloObjeto(t) {
  const def = OBJETO[t] || OBJETO[t.replace(/_(lod|mid)$/, '')];
  const op = { carpeta: 'props' };
  if (def.puente) op.largo = def.largo || 16;
  else if (def.ancho) op.ancho = def.ancho;
  else if (def.escala) op.escala = def.escala;
  else op.altura = def.alto || 4;
  const mod = await modelo(def.modelo ? t.replace(def.id, def.modelo) : t, op);
  if (/^hogar_silvano/.test(t) && !mod.conCopa) await copaDeArbol(mod);
  if (/^(arbol|planta|casa_arbol)/.test(t)) for (const p of mod.partes) mecer(p.mat, /^planta/.test(t));
  if (/^(roca|arbol)/.test(t)) for (const p of mod.partes) { p.mat.flatShading = true; p.mat.needsUpdate = true; } // se lee el facetado
  if (/^(roca|rocas|arbol|planta)/.test(t)) for (const p of mod.partes) suavizarTextura(p.mat, /^(arbol|planta)/.test(t) ? 1.6 : 0.9); // mismo estilo que los modelos propios
  if (/^arbol_diferente(_lod|_mid)?$/.test(t)) for (const p of mod.partes) if (p.mat.map && !p.mat.userData.copaLisa) { // copa lisa, como la del árbol hogar (sin el moteado de hojas)
    p.mat.userData.copaLisa = true; const prev = p.mat.onBeforeCompile, k0 = p.mat.customProgramCacheKey ? p.mat.customProgramCacheKey() : '';
    p.mat.onBeforeCompile = (sh, rr) => { if (prev) prev.call(p.mat, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
  { vec3 bl = texture(map, vMapUv, 5.0).rgb; float copa = smoothstep(0.0, 0.05, bl.g - max(bl.r, bl.b) * 0.95);
    float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / max(0.001, dot(diffuse, vec3(0.3, 0.59, 0.11)));
    vec3 liso = vec3(0.118, 0.226, 0.026) * diffuse * (0.92 + 0.16 * smoothstep(0.08, 0.4, l));
    diffuseColor.rgb = mix(diffuseColor.rgb, liso, copa); }
#endif`); };
    p.mat.customProgramCacheKey = () => k0 + '|lisa'; p.mat.needsUpdate = true;
  }
  if (/^planta_(base|01)/.test(t)) for (const p of mod.partes) { if (p.mat.userData.apagado) continue; p.mat.color.multiplyScalar(0.62); p.mat.color.lerp(new THREE.Color(0.3, 0.38, 0.22), 0.25); if (p.mat.emissive) p.mat.emissive.setRGB(0, 0, 0); p.mat.roughness = 1; p.mat.needsUpdate = true;
    if (!p.mat.userData.apagado) { p.mat.userData.apagado = true; const prev = p.mat.onBeforeCompile, k0 = p.mat.customProgramCacheKey ? p.mat.customProgramCacheKey() : '';
      p.mat.onBeforeCompile = (sh, rr) => { if (prev) prev.call(p.mat, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(0.24, 0.3, 0.17), mix(vec3(l), c, 0.6), 0.5); }'); };
      p.mat.customProgramCacheKey = () => k0 + '|apagado'; } } // helecho: menos brillo y contraste
  if (/^roca|^piedra_/.test(t) && !/orca/.test(t)) for (const p of mod.partes) {
    // rocas con la misma piedra y tono que caminos y acantilados (granito beige)
    const tg = textura('tex/granito_claro.webp').clone(); tg.repeat.set(0.22, 0.22); tg.needsUpdate = true; // textura más grande en las rocas
    p.mat.map = tg; p.mat.color.setRGB(1.12, 0.99, 0.8, THREE.SRGBColorSpace); p.mat.needsUpdate = true;
  }
  if (def.puente && mod.cubierta === undefined) {
    // altura del tablero en el centro del puente (sin contar barandillas)
    let ymax = 0; const zl = mod.tam.z * 0.2;
    for (const p of mod.partes) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i)) < 1.5 && Math.abs(a.getZ(i)) < zl) ymax = Math.max(ymax, a.getY(i)); }
    mod.cubierta = ymax || mod.tam.y * 0.6;
  }
  // casas: colores más suaves (menos saturación y contraste) para que no destaquen sobre el campo
  if (/^casa_(humana|ruina)/.test(t)) for (const p of mod.partes) if (!p.mat.userData.suave) {
    p.mat.userData.suave = true;
    p.mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float lt = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(lt), diffuseColor.rgb, 0.92) * 0.92 + 0.1; }'); };
  }
  // árboles: las caras que reciben el sol algo más claras, para remarcar el volumen de las copas
  if (/^arbol|^casa_arbol/.test(t)) for (const p of mod.partes) if (!p.mat.userData.luzCopa) {
    p.mat.userData.luzCopa = true;
    p.mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= 1.38; reflectedLight.indirectDiffuse *= 0.74;') /* caras en sombra más en sombra */.replace('#include <color_fragment>', '#include <color_fragment>\n{ float lt = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(lt), diffuseColor.rgb, 0.8); }'); };
    if (/^arbol_tipo_c/.test(t)) { // tronco más claro: los tonos marrones (no verdes) se aclaran
      const prev = p.mat.onBeforeCompile;
      p.mat.onBeforeCompile = sh => { prev(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 c = diffuseColor.rgb; float verde = c.g - max(c.r, c.b) * 0.92; float tronco = 1.0 - smoothstep(0.01, 0.06, verde); diffuseColor.rgb = mix(c, vec3(0.5, 0.37, 0.25) * (0.8 + 2.4 * dot(c, vec3(0.33))), tronco); }'); };
    }
    p.mat.customProgramCacheKey = () => 'luzCopa' + (/^arbol_tipo_c/.test(t) ? 'c' : ''); p.mat.needsUpdate = true;
  }
  const tk = TINTE[t] ? t : t.replace(/_(lod|mid)$/, '');
  if (TINTE[tk] && !(/^roca/.test(tk) && !/orca/.test(tk)) && !tintados.has(mod)) { tintados.add(mod); for (const p of mod.partes) p.mat.color.setRGB(...TINTE[tk]); }
  return mod;
}

// Puentes propios: camino de tierra sobre un arco de piedra (sin modelo). Siguen la altura de paso del
// mapa (suben en arco y se apoyan en las orillas); bajo el tablero, muros con un arco y pilares hasta el suelo.
function puentesDePiedra(M) {
  const pos = [], col = [];
  let semilla = 11; const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const quad = (a, b, c, d, rgb) => { // a-b-c-d en orden; un tono por cara (facetado)
    const v = 0.9 + rnd() * 0.2;
    for (const p of [a, b, c, a, c, d]) { pos.push(p[0], p[1], p[2]); col.push(rgb[0] * v, rgb[1] * v, rgb[2] * v); }
  };
  const PIEDRA = [0.47, 0.41, 0.35], CAMINO = [0.58, 0.45, 0.3], BORDE = [0.4, 0.36, 0.31], BAJO = [0.26, 0.23, 0.2];
  for (const p of M.puentes) {
    const c = Math.cos(p.r), s = Math.sin(p.r), L = p.largo + 1.2, W = p.ancho, N = 14;
    const mundo = (lx, lz, y) => [p.x + lx * c + lz * s, y, p.z - lx * s + lz * c];
    const cotas = [], suelo = [];
    for (let i = 0; i <= N; i++) { const lx = -L / 2 + L * i / N, [x, , z] = mundo(lx, 0, 0); cotas.push(M.alturaPaso(x, z) + 0.05); suelo.push(Math.min(M.altura(x, z), ...[-W / 2, W / 2].map(lz => { const q = mundo(lx, lz, 0); return M.altura(q[0], q[2]); }))); }
    const gmin = Math.min(...suelo) - 0.8, esp = 0.55, techo = Math.min(...cotas.slice(3, N - 2)) - esp - 0.5;
    const arco = lx => { const u = lx / (L * 0.36); return Math.abs(u) >= 1 ? gmin : gmin + Math.max(0, techo - gmin) * Math.sqrt(1 - u * u); };
    for (let i = 0; i < N; i++) {
      const l0 = -L / 2 + L * i / N, l1 = -L / 2 + L * (i + 1) / N, y0 = cotas[i], y1 = cotas[i + 1];
      // tablero: camino de tierra entre dos pretiles bajos
      const b = W / 2, pr = 0.35, alto = 0.45;
      quad(mundo(l0, -b + pr, y0), mundo(l0, b - pr, y0), mundo(l1, b - pr, y1), mundo(l1, -b + pr, y1), CAMINO);
      for (const sg of [-1, 1]) {
        const e = sg * b, i0 = sg * (b - pr);
        quad(mundo(l0, i0, y0 + alto), mundo(l0, e, y0 + alto), mundo(l1, e, y1 + alto), mundo(l1, i0, y1 + alto), BORDE); // remate del pretil
        quad(mundo(l1, i0, y1), mundo(l1, i0, y1 + alto), mundo(l0, i0, y0 + alto), mundo(l0, i0, y0), PIEDRA); // cara interior
        // cara exterior: desde el pretil hasta el arco (o el pilar)
        const a0 = Math.min(arco(l0 + (l1 - l0) * 0.0), y0 - esp), a1 = Math.min(arco(l1), y1 - esp);
        quad(mundo(l0, e, a0), mundo(l1, e, a1), mundo(l1, e, y1 + alto), mundo(l0, e, y0 + alto), PIEDRA);
      }
      // intradós: la cara de abajo del arco
      const a0 = Math.min(arco(l0), y0 - esp), a1 = Math.min(arco(l1), y1 - esp);
      quad(mundo(l0, -b, a0), mundo(l0, b, a0), mundo(l1, b, a1), mundo(l1, -b, a1), BAJO);
    }
    // testeros en los extremos
    for (const [lx, y, sg] of [[-L / 2, cotas[0], -1], [L / 2, cotas[N], 1]]) quad(mundo(lx, -W / 2, gmin), mundo(lx, W / 2, gmin), mundo(lx, W / 2, y + 0.45), mundo(lx, -W / 2, y + 0.45), PIEDRA);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); manchar(g, M); aclarar(g, M);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true; return m;
}
