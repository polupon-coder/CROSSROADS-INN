// Fortaleza de los mapas de asalto, modelada por código con el estilo de cada raza (low-poly facetado,
// color por vértice, como los pueblos): tramos de muralla con almenas, torres, puertas con su arco y el
// torreón. Al derribarse, cada pieza se hunde y deja escombros (los de la muralla rellenan el foso).
import * as THREE from 'three';
import { Casa } from '../casas.js';
import { rellenoDe, angFuera } from '../fortaleza.js';
import { urlActivo } from '../activos.js';

// ---------- emblema de cada raza (recortado de su bandera) para los paños de la fortaleza ----------
// [x, y, ancho, alto] del emblema en ui/bandera_<raza>.webp y color del paño, que se vuelve transparente
const EMBLEMA = { humanos: [157, 49, 78, 76, [30, 50, 123]], elfos: [125, 45, 114, 122, [91, 33, 87]], enanos: [122, 50, 161, 92, [38, 42, 47]], orcos: [138, 46, 127, 114, [114, 33, 23]],
  gnomos: [147, 51, 96, 96, [8, 119, 108]], bestiales: [119, 43, 160, 126, [170, 65, 17]], silvanos: [156, 42, 89, 129, [74, 72, 23]] };
const cacheLogo = new Map();
export function logoRaza(raza) {
  if (!EMBLEMA[raza]) return null;
  if (cacheLogo.has(raza)) return cacheLogo.get(raza);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const L = { canvas: cv, tex, mat: new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.4, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }) };
  L.listo = new Promise(ok => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => {
      const [sx, sy, sw, sh, f] = EMBLEMA[raza], k = 120 / Math.max(sw, sh), w = sw * k, h = sh * k, x = cv.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, sx, sy, sw, sh, (128 - w) / 2, (128 - h) / 2, w, h);
      try { const d = x.getImageData(0, 0, 128, 128), q = d.data; for (let i = 0; i < q.length; i += 4) q[i + 3] *= Math.min(1, Math.max(0, (Math.hypot(q[i] - f[0], q[i + 1] - f[1], q[i + 2] - f[2]) - 60) / 50)); x.putImageData(d, 0, 0); } catch (e) { /* sin acceso a los píxeles: emblema con su fondo */ }
      tex.needsUpdate = true; ok(L);
    };
    im.onerror = () => ok(L); im.src = urlActivo(`ui/bandera_${raza}.webp`);
  });
  cacheLogo.set(raza, L); return L;
}
let logoActual = null; // emblema de la fortaleza que se está construyendo
// paño de tela con el emblema por las dos caras (k: tamaño respecto al lado corto; dy: desplazamiento vertical)
function conLogo(c, w, h, d, x, y, z, rgb, op = {}, k = 0.78, dy = 0) {
  c.caja(w, h, d, x, y, z, rgb, op);
  (c.logos ||= []).push({ s: Math.min(w, h) * k, d, x, y: y + dy, z, rx: op.rx || 0, ry: op.ry || 0, rz: op.rz || 0 });
}
function mallaLogos(logos) {
  const pos = [], uv = [], nor = [], v = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Matrix4();
  for (const l of logos) {
    m.makeRotationFromEuler(new THREE.Euler(l.rx, l.ry, l.rz, 'YXZ'));
    for (const sd of [1, -1]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      v.set(sd * a * l.s / 2, b * l.s / 2, sd * (l.d / 2 + 0.015)).applyMatrix4(m); pos.push(v.x + l.x, v.y + l.y, v.z + l.z);
      n.set(0, 0, sd).applyMatrix4(m); nor.push(n.x, n.y, n.z); uv.push((a + 1) / 2, (b + 1) / 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return new THREE.Mesh(g, logoActual.mat);
}

const PI = Math.PI, TAU = PI * 2;
const MAD = [0.3, 0.18, 0.1], MAD_C = [0.44, 0.29, 0.16], HIERRO = [0.2, 0.2, 0.22], HUECO = [0.05, 0.045, 0.04], HUESO = [0.86, 0.8, 0.66];
const ESTILO = {
  humanos:   { piedra: [0.66, 0.62, 0.55], piedraO: [0.5, 0.47, 0.42], techo: [0.55, 0.2, 0.12], forma: 'cono', bandera: [0.24, 0.38, 0.8], torreN: 10 },
  elfos:     { piedra: [0.88, 0.87, 0.82], piedraO: [0.74, 0.74, 0.72], techo: [0.42, 0.3, 0.64], forma: 'aguja', bandera: [0.55, 0.36, 0.85], remate: [0.85, 0.66, 0.26], torreN: 12 },
  enanos:    { piedra: [0.46, 0.44, 0.43], piedraO: [0.33, 0.31, 0.31], techo: [0.26, 0.28, 0.32], forma: 'plano', bandera: [0.17, 0.62, 0.68], remate: [0.62, 0.42, 0.18], torreN: 4 },
  orcos:     { piedra: [0.22, 0.19, 0.18], piedraO: [0.15, 0.13, 0.12], madera: [0.24, 0.16, 0.11], techo: [0.4, 0.11, 0.07], forma: 'puas', bandera: [0.7, 0.14, 0.1], empalizada: true, torreN: 8 },
  gnomos:    { piedra: [0.62, 0.36, 0.24], piedraO: [0.48, 0.27, 0.18], techo: [0.3, 0.55, 0.48], forma: 'cupula', bandera: [0.1, 0.6, 0.55], remate: [0.82, 0.66, 0.3], torreN: 4 },
  bestiales: { piedra: [0.52, 0.44, 0.33], piedraO: [0.4, 0.33, 0.24], madera: [0.42, 0.3, 0.18], techo: [0.45, 0.33, 0.2], forma: 'tienda', bandera: [0.85, 0.45, 0.12], empalizada: true, torreN: 8 },
  silvanos:  { piedra: [0.44, 0.47, 0.38], piedraO: [0.31, 0.33, 0.24], madera: [0.4, 0.28, 0.17], musgo: [0.1, 0.19, 0.06], techo: [0.08, 0.18, 0.05], verdes: [[0.08, 0.18, 0.05], [0.06, 0.15, 0.05], [0.11, 0.21, 0.06], [0.05, 0.13, 0.07], [0.13, 0.2, 0.05], [0.09, 0.16, 0.08]], forma: 'copa', bandera: [0.45, 0.6, 0.2], empalizada: true, arboles: true, torreN: 9 },
};
const tono = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
// verdes de hojas y musgo: con paleta propia (silvanos, los mismos tonos que el bosque) cada pieza toma uno distinto
let semH = 7; const rndH = () => (semH = (semH * 16807) % 2147483647) / 2147483647;
const hoja = (E, k = 1, base = E.techo) => E.verdes ? tono(E.verdes[Math.floor(rndH() * E.verdes.length)], k * (0.72 + rndH() * 0.6)) : tono(base, k);

// ---------- piezas ----------
// Paño de muralla a lo largo de X (centro en 0), cara exterior hacia +z, de alto H y grueso G.
function pano(c, L, H, G, E) {
  const r = c.r;
  if (E.empalizada) {
    c.caja(L, 1.6, G + 0.8, 0, 0.8, 0, E.piedraO, { tor: 0.15, varia: 0.25 }); // talud de tierra y piedra
    for (let u = -L / 2 + 0.3; u < L / 2; u += 0.62) { // troncos afilados
      const h = H - 0.6 + r() * 0.9, rr = 0.3 + r() * 0.06, col = tono(E.madera, 0.85 + r() * 0.3);
      c.prisma(6, rr, rr, h - 1.2, u, 1.6 + (h - 1.2) / 2 - 0.4, G / 2 - 0.25, col, { ry: r() * 3, tor: 0.05, varia: 0.15 });
      c.prisma(6, 0.02, rr, 0.9, u, 1.6 + h - 1.2 + 0.05, G / 2 - 0.25, tono(col, 1.15), { ry: r() * 3 });
    }
    for (const y of [2.6, H - 1.6]) c.caja(L, 0.22, 0.22, 0, y, G / 2 + 0.12, tono(E.madera, 0.7)); // traviesas
    c.caja(L, 0.25, G - 0.6, 0, H - 2.2, -0.3, MAD_C, { varia: 0.2 }); // adarve de tablas
    for (let u = -L / 2 + 1; u < L / 2; u += 2.4) c.caja(0.25, H - 3.7, 0.25, u, 1.6 + (H - 3.7) / 2, -G / 2 + 0.4, MAD);
    if (E.forma === 'puas') for (let u = -L / 2 + 0.8; u < L / 2; u += 1.6) c.prisma(5, 0.02, 0.16, 2.2, u, 1.2, G / 2 + 1.1, tono(E.madera, 1.2), { rx: 0.9, ry: r() }); // estacas hacia fuera
    else if (E.musgo) { // enredaderas y musgo sobre los troncos
      for (let u = -L / 2 + 0.6; u < L / 2; u += 1.3) c.caja(0.5, 1.2 + r() * 2.4, 0.12, u, H - 2.2 - r() * 1.2, G / 2 + 0.12, hoja(E, 0.75 + r() * 0.4, E.musgo), { rz: (r() - 0.5) * 0.3, varia: 0.2 });
      for (let k = 0; k < L / 2; k++) c.bola(0.45 + r() * 0.4, -L / 2 + r() * L, 1.5 + r() * 0.3, G / 2 + 0.2, hoja(E, 0.8 + r() * 0.4, E.musgo), { sy: 0.5 });
    } else for (let u = -L / 2 + 2; u < L / 2; u += 4.5) c.caja(1.1, 1.4, 0.06, u, H - 2.6, G / 2 + 0.3, hoja(E, 0.9 + r() * 0.2), { rz: (r() - 0.5) * 0.2, varia: 0.2 }); // pieles colgadas
    if (E.arboles) for (let u = -L / 2 + 2 + r() * 1.5; u < L / 2 - 1.5; u += 5 + r() * 2) arbolVivo(c, u, -G / 2 - 0.3, H + 2.5 + r() * 2.5, E); // árboles vivos tejidos en la empalizada
    return;
  }
  c.caja(L, H - 1.1, G - 0.5, 0, (H - 1.1) / 2, 0, E.piedraO, { varia: 0.05 }); // núcleo
  // sillares en las dos caras, por hiladas
  const filas = Math.round((H - 1.1) / 0.95), hh = (H - 1.1) / filas;
  for (const sz of [1, -1]) for (let f = 0; f < filas; f++) {
    let u = -L / 2 - (f % 2 ? 0.6 : 0);
    while (u < L / 2) {
      const w = 1.2 + r() * 1.1, a = Math.max(u, -L / 2), b = Math.min(u + w, L / 2);
      if (b - a > 0.3) c.caja(b - a - 0.06, hh - 0.06, 0.4, (a + b) / 2, hh * (f + 0.5), sz * (G / 2 - 0.12 + r() * 0.06), r() < 0.3 ? E.piedraO : E.piedra, { tor: 0.08, varia: 0.18 });
      u += w;
    }
  }
  c.caja(L, 1.0, 0.7, 0, 0.5, G / 2 + 0.15, E.piedraO, { tor: 0.1, varia: 0.2 }); // zócalo
  c.caja(L + 0.02, 0.35, G + 0.3, 0, H - 0.95, 0, E.piedra, { varia: 0.1 }); // cornisa y adarve
  for (let u = -L / 2 + 0.55; u < L / 2 - 0.3; u += 1.7) c.caja(0.95, 1.05, 0.55, u, H - 0.25, G / 2 - 0.12, r() < 0.3 ? E.piedraO : E.piedra, { tor: 0.06 }); // almenas
  c.caja(L, 0.55, 0.35, 0, H - 0.5, -G / 2 + 0.2, E.piedraO, { varia: 0.1 }); // pretil interior
  if (E.musgo) for (let k = 0; k < L / 2.5; k++) c.bola(0.5 + r() * 0.5, -L / 2 + r() * L, H - 0.7 + r() * 0.3, (r() - 0.5) * G, hoja(E, 0.8 + r() * 0.4, E.musgo), { sy: 0.45 });
}

// Árbol vivo: tronco retorcido que sube junto a la empalizada y copa de poliedros por encima del adarve
function arbolVivo(c, x, z, h, E) {
  const r = c.r;
  for (let k = 0; k < 4; k++) c.prisma(7, 0.62 - k * 0.1, 0.72 - k * 0.1, h / 4, x + Math.sin(k * 1.3) * 0.15, h / 8 + k * h / 4, z, tono(E.madera, 0.7 + (k % 2) * 0.15), { ry: k * 0.5, tor: 0.15, varia: 0.15 });
  for (const l of [-1, 1]) c.prisma(5, 0.15, 0.35, 2.4, x + l * 1.1, h - 1.6, z, tono(E.madera, 0.8), { rz: -l * 0.8, tor: 0.1 });
  const n = 4 + Math.floor(r() * 3);
  for (let k = 0; k < n; k++) { const a = k / n * TAU + r(); c.bola(1.5 + r() * 0.9, x + Math.cos(a) * 1.6, h + 0.6 + r() * 1.4, z + Math.sin(a) * 1.4, hoja(E, 0.8 + r() * 0.35), { det: 0 }); }
  c.bola(2.1, x, h + 2.1, z, hoja(E, 0.95), { det: 1, sy: 0.85 });
}

// Torre de radio R y alto H (base en 0).
function torre(c, R, H, E, alta = 1) {
  const r = c.r, n = E.torreN, giro = n === 4 ? PI / 4 : 0, Rn = n === 4 ? R * 1.25 : R;
  H *= alta;
  if (E.empalizada) {
    c.prisma(8, R + 0.4, R + 0.9, 1.8, 0, 0.9, 0, E.piedraO, { tor: 0.15, varia: 0.25 });
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, h = H - 0.5 + r() * 0.8, col = tono(E.madera, 0.85 + r() * 0.3); c.prisma(6, 0.34, 0.34, h, Math.cos(a) * R, h / 2 + 1, Math.sin(a) * R, col, { ry: r() * 3, tor: 0.05 }); c.prisma(6, 0.02, 0.34, 0.9, Math.cos(a) * R, h + 1.45, Math.sin(a) * R, tono(col, 1.15)); }
    c.prisma(8, R - 0.2, R - 0.2, H - 1, 0, (H - 1) / 2 + 1, 0, tono(E.madera, 0.6), { varia: 0.1 });
    c.prisma(8, R + 0.8, R + 0.8, 0.3, 0, H + 0.4, 0, MAD_C, { varia: 0.15 });
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.caja(0.28, 1.1, 0.28, Math.cos(a) * (R + 0.6), H + 1.1, Math.sin(a) * (R + 0.6), MAD); }
    if (E.forma === 'puas') { c.prisma(8, 0.05, R + 1.3, 2.6, 0, H + 2.9, 0, E.techo, { ry: 0.2, tor: 0.1 }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.prisma(5, 0.02, 0.14, 1.8, Math.cos(a) * (R + 0.9), H + 2.1, Math.sin(a) * (R + 0.9), HUESO, { rz: Math.cos(a) * 0.9, rx: -Math.sin(a) * 0.9 }); } }
    else if (E.forma === 'copa') { // el árbol de la torre: tronco central y copa por encima del puesto
      c.prisma(7, 0.7, 0.9, 4.5, 0, H + 2.2, 0, tono(E.madera, 0.75), { tor: 0.12 });
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; c.bola(1.6 + r() * 0.7, Math.cos(a) * (R * 0.75), H + 4.4 + r() * 1.2, Math.sin(a) * (R * 0.75), hoja(E, 0.82 + r() * 0.3), { det: 0 }); }
      c.bola(R * 0.95, 0, H + 6, 0, hoja(E), { det: 1, sy: 0.8 });
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.5; c.caja(0.05, 0.5, 0.05, Math.cos(a) * (R + 0.9), H + 0.0, Math.sin(a) * (R + 0.9), HIERRO); c.bola(0.26, Math.cos(a) * (R + 0.9), H - 0.4, Math.sin(a) * (R + 0.9), [1, 0.82, 0.42], { sy: 1.4 }); } // faroles
      for (let k = 0; k < 22; k++) { const a = k * 0.62, y = 1.6 + k * (H - 1.6) / 22; c.bola(0.32, Math.cos(a) * (R + 0.3), y, Math.sin(a) * (R + 0.3), hoja(E, 1.1, E.musgo), { sx: 0.6, sz: 0.3, ry: -a }); } // enredadera
      coronaHojas(c, E, 0, H + 1.5, 0, R * 1.6, 2.2, 9);
      bandera(c, R * 0.9, H + 0.6, 0, E);
      return;
    }
    else { c.prisma(8, 0.15, R + 1.2, 3.2, 0, H + 3.2, 0, E.techo, { ry: 0.3, tor: 0.12, varia: 0.25 }); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; c.prisma(5, 0.08, 0.1, 2.2, Math.cos(a) * 0.4, H + 5, Math.sin(a) * 0.4, MAD, { rz: Math.cos(a) * 0.4, rx: -Math.sin(a) * 0.4 }); } }
    bandera(c, 0, H + (E.forma === 'puas' ? 4.2 : 5.6), 0, E);
    return;
  }
  const filas = Math.round(H / 1.05), hh = H / filas;
  for (let f = 0; f < filas; f++) c.prisma(n, Rn - (f === 0 ? -0.25 : 0), Rn + (f === 0 ? 0.45 : 0), hh - 0.05, 0, hh * (f + 0.5), 0, f % 2 ? E.piedra : tono(E.piedra, 0.93), { ry: giro + (f % 2) * PI / n, tor: 0.07, varia: 0.14 });
  // aspilleras
  for (let f = 2; f < filas - 1; f += 3) for (let k = 0; k < 4; k++) { const a = n === 4 ? k / 4 * TAU + (f % 2) * 0 : k / 4 * TAU + f, rr = n === 4 ? Rn * Math.SQRT1_2 : Rn - 0.05; c.caja(0.28, 0.9, 0.3, Math.sin(a) * rr, hh * (f + 0.5), Math.cos(a) * rr, HUECO, { ry: a, varia: 0 }); } // en las cuadradas, en el centro de cada cara
  // matacanes y almenas
  c.prisma(n, Rn + 0.55, Rn + 0.1, 0.7, 0, H + 0.3, 0, E.piedraO, { ry: giro, tor: 0.05 });
  c.prisma(n, Rn + 0.6, Rn + 0.6, 0.3, 0, H + 0.8, 0, E.piedra, { ry: giro });
  const nm = Math.max(8, Math.round(Rn * 2.6));
  if (n === 4) almenasCuadradas(c, 0, 0, Rn + 0.6, H + 1.45, E, 1.0);
  else for (let k = 0; k < nm; k++) { const a = k / nm * TAU; c.caja(0.85, 1.0, 0.5, Math.sin(a) * (Rn + 0.35), H + 1.45, Math.cos(a) * (Rn + 0.35), k % 3 ? E.piedra : E.piedraO, { ry: a, tor: 0.05 }); }
  const y = H + 0.95;
  switch (E.forma) {
    case 'cono': c.prisma(n, 0.05, Rn + 0.45, 4.2, 0, y + 2.1, 0, E.techo, { ry: giro, tor: 0.08, varia: 0.2 }); bandera(c, 0, y + 4.2, 0, E); break;
    case 'aguja': c.prisma(n, 0.03, Rn + 0.3, 6.5, 0, y + 3.25, 0, E.techo, { ry: giro, tor: 0.05, varia: 0.15 }); c.bola(0.3, 0, y + 6.6, 0, E.remate); bandera(c, 0, y + 6.4, 0, E); break;
    case 'plano': c.prisma(n, Rn - 0.3, Rn - 0.3, 0.2, 0, y + 0.05, 0, E.techo, { ry: giro }); c.prisma(6, 0.6, 0.45, 0.8, 0, y + 0.5, 0, E.remate, { tor: 0.05 }); c.bola(0.5, 0, y + 1.1, 0, [1, 0.55, 0.15], { sy: 0.8 }); bandera(c, Rn * 0.5, y + 0.1, Rn * 0.5, E); break;
    case 'cupula': c.bola(Rn + 0.2, 0, y + 0.2, 0, E.techo, { det: 1, sy: 0.75 }); c.prisma(6, 0.1, 0.25, 1.5, 0, y + Rn * 0.75 + 0.8, 0, E.remate); bandera(c, 0, y + Rn * 0.75 + 1.4, 0, E); break;
    case 'copa': for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.bola(1.4 + r() * 0.6, Math.cos(a) * Rn * 0.6, y + 1.6 + r() * 0.8, Math.sin(a) * Rn * 0.6, hoja(E, 0.85 + r() * 0.3), { det: 0 }); } c.bola(Rn * 0.8, 0, y + 2.8, 0, hoja(E), { det: 1, sy: 0.8 }); break;
  }
  if (E.musgo) for (let k = 0; k < 8; k++) { const a = r() * TAU, yy = r() * H; c.bola(0.4 + r() * 0.5, Math.cos(a) * Rn, yy, Math.sin(a) * Rn, hoja(E, 0.8 + r() * 0.4, E.musgo), { sy: 0.5 }); }
}
function zocalo(c, R, E) { // base de rocas de una torre avanzada, para asentarla en el campo
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + c.r() * 0.3; c.caja(1.1 + c.r() * 0.8, 0.7 + c.r() * 0.5, 0.9 + c.r() * 0.6, Math.sin(a) * (R + 0.9), 0.15, Math.cos(a) * (R + 0.9), tono(E.piedraO, 0.85 + c.r() * 0.3), { ry: a, rx: c.r() * 0.4, tor: 0.15 }); }
}
// almenas sobre el borde de una planta cuadrada (prisma de 4 lados girado 45°, radio de esquina R)
function almenasCuadradas(c, x, z, R, y, E, alto) {
  const L = R * Math.SQRT2, m = Math.max(3, Math.round(L / 1.5));
  for (let q = 0; q < 4; q++) { const a = q * PI / 2; for (let u = 0; u < m; u++) { const t = -L / 2 + (u + 0.5) * L / m; c.caja(0.85, alto, 0.45, x + Math.sin(a) * (L / 2 - 0.22) + Math.cos(a) * t, y, z + Math.cos(a) * (L / 2 - 0.22) - Math.sin(a) * t, u % 3 ? E.piedra : E.piedraO, { ry: a, tor: 0.04 }); } }
}
function bandera(c, x, y, z, E) {
  c.caja(0.1, 2.2, 0.1, x, y + 1.1, z, MAD);
  conLogo(c, 1.3, 0.8, 0.05, x + 0.68, y + 1.75, z, E.bandera, { varia: 0.08 });
}

// Arco de la puerta (sin las hojas): pilares, dintel y, en la principal, el cuerpo alto entre las dos torres.
function arco(c, A, H, G, E, principal) {
  const r = c.r, hp = 4.6;
  if (E.empalizada) {
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) c.prisma(6, 0.42, 0.42, H + 1.2, s * (A / 2 + 0.4 + k * 0.7), (H + 1.2) / 2, G / 2 - 0.3 - k * 0.5, tono(E.madera, 0.8 + r() * 0.3), { tor: 0.05 });
    c.caja(A + 2.4, 0.9, 0.9, 0, hp + 0.6, G / 2 - 0.3, tono(E.madera, 0.75), { tor: 0.06 });
    if (principal) { c.caja(A + 2.4, 0.3, G + 0.6, 0, H - 2.2, 0, MAD_C); for (let u = -A / 2; u <= A / 2; u += 0.62) c.prisma(6, 0.3, 0.3, H - hp - 1, u, hp + 1 + (H - hp - 1) / 2, G / 2 - 0.25, tono(E.madera, 0.85 + r() * 0.3)); }
    for (let k = -1; k <= 1; k += 2) E.musgo ? c.bola(0.7, k * (A / 2 + 0.8), H + 0.9, G / 2, hoja(E), { det: 0 }) : c.bola(0.35, k * (A / 2 + 0.8), H + 0.8, G / 2, HUESO, { sy: 1.2 }); // calaveras / cuernos (hojas en los silvanos)
    return;
  }
  for (const s of [-1, 1]) c.caja(0.9, hp, G + 0.2, s * (A / 2 + 0.45), hp / 2, 0, E.piedraO, { tor: 0.05 });
  const n = 9;
  for (let k = 0; k <= n; k++) { const a = PI - k / n * PI, rr = A / 2 + 0.3; c.caja(0.75, 0.6, G + 0.3, Math.cos(a) * rr, hp + Math.sin(a) * rr * 0.55, 0, k % 2 ? E.piedra : E.piedraO, { rz: a - PI / 2, tor: 0.04 }); }
  if (principal) { // cuerpo de la puerta entre las torres, con almenas
    c.caja(A + 1.2, H + 1 - hp - A * 0.27, G, 0, (H + 1 + hp + A * 0.27) / 2, 0, E.piedra, { tor: 0.05, varia: 0.12 });
    for (let u = -A / 2; u <= A / 2; u += 1.7) c.caja(0.95, 1.05, 0.55, u, H + 1.5, G / 2 - 0.12, E.piedra, { tor: 0.05 });
    conLogo(c, A * 0.5, 0.6, 0.3, 0, hp + A * 0.3 + 0.9, G / 2 + 0.05, E.bandera, { varia: 0.05 }, 0.95); // escudo de armas
  } else {
    c.caja(A + 1.8, 1.0, G + 0.2, 0, hp + A * 0.3 + 0.6, 0, E.piedra, { tor: 0.05 });
  }
}
// Hoja s (-1 izquierda, 1 derecha) de la puerta, con el gozne en x = 0 (lo que se abre y se derriba)
function hojas(c, A, G, E, s) {
  const hp = 4.6, x0 = -s * A / 4;
  for (let u = -A / 4 + 0.22; u < A / 4; u += 0.44) c.caja(0.42, hp + (E.empalizada ? 0 : 0.6) - Math.abs(u + x0 + s * A / 2) * 0.1, 0.32, x0 + u, (hp + 0.4) / 2, 0, tono(MAD_C, 0.8 + c.r() * 0.35), { varia: 0.1 });
  for (const y of [1.0, 2.6, 4.0]) c.caja(A / 2 - 0.1, 0.16, 0.1, x0, y, 0.2, HIERRO);
  if (E.empalizada) c.caja(A / 2, 0.3, 0.2, x0, 2.3 + s * 0.25, 0.25, MAD, { rz: 0.5 });
}

// Escalera de subida al adarve, pegada a la cara interior (-z local); sube desde x = sx·run/2 hasta -sx·run/2
function escalera(c, run, H, G, sx, E, cx = 0) {
  const n = Math.max(6, Math.round(H / 0.55)), paso = run / n, z = -G / 2 - 0.85, ancho = 1.7;
  for (let k = 0; k < n; k++) {
    const h = (k + 1) * (H - 0.3) / n, x = cx + sx * (run / 2 - (k + 0.5) * paso);
    if (E.empalizada) { // de madera: zancas y peldaños
      c.caja(paso + 0.04, 0.16, ancho, x, h - 0.08, z, tono(MAD_C, 0.85 + c.r() * 0.3), { varia: 0.08 });
    } else c.caja(paso + 0.04, h + 1, ancho, x, (h - 1) / 2, z, k % 2 ? E.piedra : tono(E.piedra, 0.92), { varia: 0.06 });
  }
  if (E.empalizada) for (const dz of [-ancho / 2, ancho / 2]) {
    const L = Math.hypot(run, H), a = Math.atan2(H - 0.3, run);
    c.caja(L, 0.3, 0.22, cx, (H - 0.3) / 2 - 0.1, z + dz, E.madera || MAD, { rz: -sx * a });
  }
  // rellano arriba, contra el muro
  c.caja(1.6, 0.3, ancho, cx - sx * (run / 2 + 0.8), H - 0.45, z, E.piedraO || E.piedra);
  c.caja(0.3, 1.0, 0.3, cx - sx * (run / 2 + 1.5), H + 0.1, z - ancho / 2 + 0.15, E.empalizada ? MAD : E.piedraO);
}
// Marca dorada (pirámide invertida y aro) que flota sobre un tramo libre del adarve
function marcaAdarve() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffd75a, transparent: true, opacity: 0.92, depthTest: false });
  const p = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 4), m); p.rotation.x = Math.PI; g.add(p);
  const p2 = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.0, 4), m); p2.rotation.x = Math.PI; p2.position.y = 1.4; g.add(p2);
  g.renderOrder = 20; g.traverse(o => { o.renderOrder = 20; });
  return g;
}

// Torreón: cuerpo macizo W × D y alto H, torres de esquina embebidas, torre del homenaje encima y portada al sur (+z)
const LUZ_V = [1, 0.78, 0.38];
function remateRaza(c, x, y, z, R, E, alto = 1, n = E.torreN, conBandera = true) {
  const g = n === 4 ? PI / 4 : 0;
  switch (E.forma) {
    case 'cono': c.prisma(n, 0.05, R + 0.5, 4.6 * alto, x, y + 2.3 * alto, z, E.techo, { ry: g, tor: 0.06, varia: 0.18 }); if (conBandera) bandera(c, x, y + 4.5 * alto, z, E); break;
    case 'aguja': c.prisma(n, 0.03, R + 0.35, 7.5 * alto, x, y + 3.75 * alto, z, E.techo, { ry: g, tor: 0.04, varia: 0.14 }); c.aro(R * 0.7, 0.12, x, y + 1.6 * alto, z, E.remate, { rx: PI / 2, n: 12 }); c.bola(0.32, x, y + 7.6 * alto, z, E.remate); if (conBandera) bandera(c, x, y + 7.4 * alto, z, E); break;
    case 'plano': c.prisma(n, R - 0.2, R - 0.2, 0.25, x, y + 0.1, z, E.techo, { ry: g }); c.prisma(6, 0.7, 0.5, 1, x, y + 0.6, z, E.remate, { tor: 0.05 }); c.bola(0.55, x, y + 1.3, z, [1, 0.55, 0.15], { sy: 0.8 }); if (conBandera) bandera(c, x + R * 0.55, y + 0.1, z + R * 0.55, E); break;
    case 'cupula': c.bola(R + 0.25, x, y + 0.2, z, E.techo, { det: 1, sy: 0.8 }); c.prisma(6, 0.1, 0.3, 1.8 * alto, x, y + R * 0.8 + 1, z, E.remate); c.bola(0.28, x, y + R * 0.8 + 2, z, E.remate); if (conBandera) bandera(c, x, y + R * 0.8 + 1.7, z, E); break;
  }
}
// Almenado sobre un rectángulo (W × D) a la altura y, con su ménsula de matacanes
function almenado(c, W, D, y, E) {
  c.caja(W + 1.0, 0.55, D + 1.0, 0, y + 0.27, 0, E.piedraO, { tor: 0.03 });
  for (let u = -W / 2 + 0.2; u <= W / 2; u += 1.2) for (const s of [-1, 1]) c.caja(0.3, 0.5, 0.35, u, y - 0.2, s * (D / 2 + 0.3), E.piedraO, { varia: 0.08 }); // ménsulas
  for (let u = -D / 2 + 0.2; u <= D / 2; u += 1.2) for (const s of [-1, 1]) c.caja(0.35, 0.5, 0.3, s * (W / 2 + 0.3), y - 0.2, u, E.piedraO, { varia: 0.08 });
  c.caja(W + 1.2, 0.3, D + 1.2, 0, y + 0.7, 0, E.piedra, { tor: 0.02 });
  for (let u = -W / 2; u <= W / 2 + 0.01; u += 1.5) for (const s of [-1, 1]) c.caja(0.85, 1.0, 0.45, u, y + 1.35, s * (D / 2 + 0.38), E.piedra, { tor: 0.03 });
  for (let u = -D / 2 + 1.5; u < D / 2 - 0.2; u += 1.5) for (const s of [-1, 1]) c.caja(0.45, 1.0, 0.85, s * (W / 2 + 0.38), y + 1.35, u, E.piedra, { tor: 0.03 });
}
function ventanal(c, x, y, z, ry, E, w = 0.8, h = 1.7) { // ventana en arco con su luz y el marco
  const cs = Math.cos(ry), sn = Math.sin(ry), P = (u, v) => [x + u * cs + v * sn, -u * sn + v * cs + z];
  let q = P(0, 0.06); c.caja(w + 0.4, h + 0.35, 0.16, q[0], y, q[1], E.piedraO, { ry, varia: 0.05 });
  q = P(0, 0.12); c.caja(w, h, 0.12, q[0], y - 0.1, q[1], LUZ_V, { ry, varia: 0.1 });
  c.prisma(8, w / 2, w / 2, 0.14, q[0], y + h / 2 - 0.1, q[1], LUZ_V, { rx: PI / 2, ry, varia: 0.1 });
  q = P(0, 0.2); c.caja(0.1, h, 0.08, q[0], y - 0.1, q[1], HIERRO, { ry });
}
function torreon(c, W, D, H, E) {
  const r = c.r;
  if (E.empalizada && E.forma === 'copa') return torreonSilvano(c, W, D, H, E);
  if (E.empalizada) return torreonEmpalizada(c, W, D, H, E);
  const piedra2 = tono(E.piedra, 0.9);
  // zócalo en talud de dos escalones
  c.caja(W + 2.2, 1.0, D + 2.2, 0, 0.5, 0, E.piedraO, { tor: 0.04, varia: 0.15 });
  c.caja(W + 1.2, 1.0, D + 1.2, 0, 1.4, 0, tono(E.piedraO, 1.08), { tor: 0.03, varia: 0.12 });
  // cuerpo macizo con impostas y sillares de esquina
  const y0 = 1.9, hc = H - y0;
  c.caja(W, hc, D, 0, y0 + hc / 2, 0, E.piedra, { tor: 0.02, varia: 0.08 });
  for (const f of [0.38, 0.72]) c.caja(W + 0.35, 0.3, D + 0.35, 0, y0 + hc * f, 0, E.piedraO, { tor: 0.02 });
  for (let k = 0; k < 26; k++) { const cara = k % 4, u = (r() - 0.5) * (cara < 2 ? W - 2 : D - 2), y = y0 + 0.5 + r() * (hc - 1); const [x, z, ry] = cara === 0 ? [u, D / 2, 0] : cara === 1 ? [u, -D / 2, 0] : cara === 2 ? [W / 2, u, PI / 2] : [-W / 2, u, PI / 2]; c.caja(0.9 + r() * 0.8, 0.45, 0.16, x, y, z, k % 3 ? piedra2 : E.piedraO, { ry, varia: 0.1 }); } // sillares sueltos
  // contrafuertes en las caras largas
  for (const s of [-1, 1]) for (const u of [-W / 4, W / 4]) { c.caja(1.1, hc - 1.5, 0.9, u, y0 + (hc - 1.5) / 2, s * (D / 2 + 0.4), E.piedraO, { tor: 0.03 }); c.caja(1.1, 1.2, 0.9, u, y0 + hc - 1.2, s * (D / 2 + 0.2), E.piedraO, { rx: s * 0.6 }); }
  // ventanales iluminados en dos pisos
  for (const s of [-1, 1]) for (const u of [-W * 0.38, 0, W * 0.38]) for (const [f, hh] of [[0.55, 1.6], [0.86, 1.2]]) { if (s > 0 && u === 0 && f < 0.6) continue; ventanal(c, u, y0 + hc * f, s * D / 2, s > 0 ? 0 : PI, E, 0.75, hh); }
  for (const s of [-1, 1]) for (const u of [-D * 0.2, D * 0.2]) ventanal(c, s * W / 2, y0 + hc * 0.6, u, s * PI / 2, E, 0.7, 1.4);
  almenado(c, W, D, H, E);
  // portada: arco con dovelas, puerta, escalinata, braseros y estandartes
  const zf = D / 2;
  c.caja(5.2, 6.4, 1.0, 0, y0 + 3.2, zf + 0.4, E.piedraO, { tor: 0.03 });
  c.caja(3.0, 3.8, 0.3, 0, y0 + 1.9, zf + 0.95, tono(MAD_C, 0.85));
  c.prisma(10, 1.5, 1.5, 0.3, 0, y0 + 3.8, zf + 0.95, tono(MAD_C, 0.85), { rx: PI / 2 });
  for (let k = 0; k <= 8; k++) { const a = PI - k / 8 * PI; c.caja(0.6, 0.55, 1.1, Math.cos(a) * 1.85, y0 + 3.8 + Math.sin(a) * 1.85, zf + 0.5, k % 2 ? E.piedra : piedra2, { rz: a - PI / 2 }); }
  c.caja(1.0, 1.0, 0.2, 0, y0 + 5.9, zf + 0.98, E.bandera, { varia: 0.05 }); c.bola(0.3, 0, y0 + 5.9, zf + 1.1, E.remate || [0.82, 0.66, 0.3]);
  for (const y of [y0 + 0.9, y0 + 2.2, y0 + 3.4]) c.caja(2.8, 0.14, 0.1, 0, y, zf + 1.12, HIERRO);
  for (let k = 0; k < 4; k++) c.caja(6.4 - k * 0.6, 0.48, 1.4, 0, 0.24 + k * 0.48, zf + 1.1 + (3 - k) * 0.9 + 0.3, E.piedraO, { tor: 0.03 });
  for (const s of [-1, 1]) {
    c.prisma(6, 0.45, 0.3, 1.6, s * 3.4, 0.8, zf + 3.6, E.piedraO); c.prisma(6, 0.6, 0.35, 0.5, s * 3.4, 1.8, zf + 3.6, HIERRO); c.bola(0.45, s * 3.4, 2.3, zf + 3.6, [1, 0.6, 0.2], { sy: 1.4 }); // braseros
    conLogo(c, 1.4, 5.2, 0.1, s * 3.6, y0 + hc * 0.55, zf + 0.95, E.bandera, { varia: 0.06 }, 0.78, 1.95); c.caja(1.6, 0.18, 0.18, s * 3.6, y0 + hc * 0.55 + 2.65, zf + 0.98, E.remate || MAD); // estandartes
    c.prisma(3, 0.8, 0.8, 0.1, s * 3.6, y0 + hc * 0.55 - 2.6, zf + 0.95, E.bandera, { rx: PI / 2, rz: PI / 2 });
    c.bola(0.35, s * 3.6, y0 + hc * 0.55 + 0.9, zf + 1.02, E.remate || HUESO, { sz: 0.4 });
  }
  // torres de esquina embebidas en el cuerpo, más altas que el adarve
  const Rt = Math.min(2.6, Math.min(W, D) * 0.2), Ht = H + 4.2, n = E.torreN === 4 ? 4 : 10, g = n === 4 ? PI / 4 : 0, Rn = n === 4 ? Rt * 1.2 : Rt;
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) {
    c.prisma(n, Rn + 0.5, Rn + 1.1, 2.4, x, 1.2, z, E.piedraO, { ry: g, tor: 0.04 });
    c.prisma(n, Rn, Rn + 0.15, Ht, x, Ht / 2, z, E.piedra, { ry: g, tor: 0.02, varia: 0.1 });
    for (const f of [0.38, 0.72]) c.prisma(n, Rn + 0.18, Rn + 0.18, 0.3, x, y0 + hc * f, z, E.piedraO, { ry: g });
    c.prisma(n, Rn + 0.6, Rn + 0.1, 0.8, x, Ht + 0.3, z, E.piedraO, { ry: g, tor: 0.03 });
    if (n === 4) almenasCuadradas(c, x, z, Rn + 0.6, Ht + 1.15, E, 0.9);
    else { const nm = Math.max(6, Math.round(Rn * 2.6)); for (let k = 0; k < nm; k++) { const a = k / nm * TAU; c.caja(0.75, 0.9, 0.4, x + Math.sin(a) * (Rn + 0.35), Ht + 1.15, z + Math.cos(a) * (Rn + 0.35), E.piedra, { ry: a }); } }
    const ax = n === 4 ? (x > 0 ? PI / 2 : -PI / 2) : Math.atan2(x, z), rv = n === 4 ? Rn * Math.SQRT1_2 : Rn; ventanal(c, x + Math.sin(ax) * rv, Ht - 2.2, z + Math.cos(ax) * rv, ax, E, 0.5, 1.1);
    remateRaza(c, x, Ht + 0.7, z, Rn, E, 0.7, n, false);
    if (E.forma === 'plano') bandera(c, x, Ht + 0.7, z, E);
  }
  // torre del homenaje: segundo cuerpo encima con su remate y el gran estandarte
  const w2 = W * 0.46, d2 = D * 0.5, h2 = 6.5, yb = H + 0.4;
  c.caja(w2, h2, d2, 0, yb + h2 / 2, -D * 0.08, E.piedra, { tor: 0.02, varia: 0.08 });
  c.caja(w2 + 0.3, 0.3, d2 + 0.3, 0, yb + h2 * 0.5, -D * 0.08, E.piedraO);
  for (const s of [-1, 1]) { ventanal(c, s * w2 * 0.25, yb + h2 * 0.6, -D * 0.08 + d2 / 2, 0, E, 0.7, 1.5); ventanal(c, s * w2 / 2, yb + h2 * 0.6, -D * 0.08, s * PI / 2, E, 0.6, 1.3); }
  c.caja(w2 + 0.8, 0.5, d2 + 0.8, 0, yb + h2 + 0.25, -D * 0.08, E.piedraO);
  for (let u = -w2 / 2; u <= w2 / 2 + 0.01; u += 1.4) for (const s of [-1, 1]) c.caja(0.8, 0.9, 0.4, u, yb + h2 + 0.95, -D * 0.08 + s * (d2 / 2 + 0.25), E.piedra);
  for (let u = -d2 / 2 + 1.4; u < d2 / 2 - 0.2; u += 1.4) for (const s of [-1, 1]) c.caja(0.4, 0.9, 0.8, s * (w2 / 2 + 0.25), yb + h2 + 0.95, -D * 0.08 + u, E.piedra);
  const yt = yb + h2 + 0.5;
  if (E.forma === 'cono' || E.forma === 'aguja') { const alto = E.forma === 'aguja' ? 10 : 6.5; c.prisma(4, 0.05, Math.min(w2, d2) * 0.75, alto, 0, yt + alto / 2, -D * 0.08, E.techo, { ry: PI / 4, tor: 0.05, varia: 0.18 }); if (E.remate) c.bola(0.4, 0, yt + alto + 0.1, -D * 0.08, E.remate); bandera(c, 0, yt + alto - 0.2, -D * 0.08, E); conLogo(c, 2.4, 1.3, 0.06, 1.25, yt + alto + 1.5, -D * 0.08, E.bandera, { varia: 0.08 }); }
  else if (E.forma === 'cupula') { const R = Math.min(w2, d2) * 0.5; c.prisma(10, R, R, 1.2, 0, yt + 0.6, -D * 0.08, E.piedra); c.bola(R + 0.1, 0, yt + 1.2, -D * 0.08, E.techo, { det: 1, sy: 0.85 }); c.prisma(6, 0.1, 0.35, 2.6, 0, yt + R * 0.85 + 2.4, -D * 0.08, E.remate); c.aro(0.6, 0.1, 0, yt + R * 0.85 + 2.2, -D * 0.08, E.remate, { n: 8 }); bandera(c, 0, yt + R * 0.85 + 2.6, -D * 0.08, E); }
  else { c.prisma(8, 1.6, 2.0, 1.4, 0, yt + 0.7, -D * 0.08, E.remate); c.bola(1.3, 0, yt + 1.9, -D * 0.08, [1, 0.5, 0.12], { sy: 0.9 }); c.bola(0.7, 0, yt + 2.7, -D * 0.08, [1, 0.8, 0.35]); for (const s of [-1, 1]) bandera(c, s * (w2 / 2 - 0.4), yt, -D * 0.08 + d2 / 2 - 0.4, E); } // forja-faro enana
}
// Torreón de empalizada (orcos y bestiales): base de piedra, casa larga de troncos, adarve, torres de troncos en las esquinas y atalaya
function anilloTroncos(c, x, z, R, H, E, n = 12) {
  c.prisma(10, R - 0.25, R - 0.25, H, x, H / 2, z, tono(E.madera, 0.55), { varia: 0.1 });
  for (let k = 0; k < n; k++) { const a = k / n * TAU, h = H + (c.r() - 0.5) * 0.6; c.prisma(6, 0.33, 0.36, h, x + Math.cos(a) * R, h / 2, z + Math.sin(a) * R, tono(E.madera, 0.8 + c.r() * 0.35), { ry: c.r() * 3, tor: 0.04 }); c.prisma(5, 0.02, 0.33, 0.7, x + Math.cos(a) * R, h + 0.35, z + Math.sin(a) * R, tono(E.madera, 1.1)); }
}
function torreonEmpalizada(c, W, D, H, E) {
  const r = c.r, orco = E.forma === 'puas', MADO = tono(E.madera, 0.75);
  c.caja(W + 2.4, 2.2, D + 2.4, 0, 1.1, 0, E.piedraO, { tor: 0.1, varia: 0.22 });
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; c.caja(1 + r(), 0.8 + r() * 0.6, 0.9 + r() * 0.6, Math.cos(a) * (W / 2 + 1.3), 0.4, Math.sin(a) * (D / 2 + 1.3), tono(E.piedraO, 0.85 + r() * 0.3), { ry: r() * 3, tor: 0.15 }); }
  const y0 = 2.2, hc = H - 4;
  c.caja(W - 0.6, hc, D - 0.6, 0, y0 + hc / 2, 0, tono(E.madera, 0.6), { varia: 0.12 });
  for (let u = -W / 2 + 0.35; u < W / 2; u += 0.62) for (const s of [-1, 1]) { const h = hc + 0.6 + r() * 0.5; c.prisma(6, 0.31, 0.31, h, u, y0 + h / 2, s * (D / 2 - 0.3), tono(E.madera, 0.82 + r() * 0.3), { ry: r() * 3 }); }
  for (let u = -D / 2 + 0.35; u < D / 2; u += 0.62) for (const s of [-1, 1]) { const h = hc + 0.6 + r() * 0.5; c.prisma(6, 0.31, 0.31, h, s * (W / 2 - 0.3), y0 + h / 2, u, tono(E.madera, 0.82 + r() * 0.3), { ry: r() * 3 }); }
  for (const f of [0.3, 0.75]) { for (const s of [-1, 1]) { c.caja(W + 0.2, 0.28, 0.28, 0, y0 + hc * f, s * (D / 2 + 0.05), MADO); c.caja(0.28, 0.28, D + 0.2, s * (W / 2 + 0.05), y0 + hc * f, 0, MADO); } } // ataduras
  // adarve volado con barandilla de estacas
  const ya = y0 + hc;
  c.caja(W + 2.2, 0.35, D + 2.2, 0, ya + 0.2, 0, MAD_C, { varia: 0.15 });
  for (let u = -W / 2 - 1; u <= W / 2 + 1; u += 1.6) for (const s of [-1, 1]) c.caja(0.22, 1.1, 0.22, u, ya - 0.5, s * (D / 2 + 0.8), MAD, { rx: s * 0.6 }); // jabalcones
  for (let u = -W / 2 - 1; u <= W / 2 + 1; u += 0.7) for (const s of [-1, 1]) c.prisma(5, 0.02, 0.16, 1.4, u, ya + 1.0, s * (D / 2 + 1.0), tono(E.madera, 0.9 + r() * 0.3));
  for (let u = -D / 2 - 0.3; u <= D / 2 + 0.3; u += 0.7) for (const s of [-1, 1]) c.prisma(5, 0.02, 0.16, 1.4, s * (W / 2 + 1.0), ya + 1.0, u, tono(E.madera, 0.9 + r() * 0.3));
  // gran tejado a dos aguas
  const yr = ya + 0.4, hr = 4.2;
  for (const s of [-1, 1]) c.caja(W + 0.6, 0.35, Math.hypot(D / 2, hr) + 0.5, 0, yr + hr / 2, s * D / 4, E.techo, { rx: s * Math.atan2(hr, D / 2), tor: 0.06, varia: 0.22 });
  for (const s of [-1, 1]) c.tri([s * (W / 2 - 0.1), yr, -D / 2], [s * (W / 2 - 0.1), yr, D / 2], [s * (W / 2 - 0.1), yr + hr, 0], tono(E.madera, 0.7)), c.tri([s * (W / 2 - 0.1), yr, D / 2], [s * (W / 2 - 0.1), yr, -D / 2], [s * (W / 2 - 0.1), yr + hr, 0], tono(E.madera, 0.7));
  c.prisma(6, 0.3, 0.3, W + 1.4, 0, yr + hr + 0.1, 0, MAD, { rz: PI / 2 });
  for (const s of [-1, 1]) { c.prisma(5, 0.25, 0.25, 2.6, s * (W / 2 + 0.6), yr + hr + 0.6, 0.6, MAD, { rx: 0.5 }); c.prisma(5, 0.25, 0.25, 2.6, s * (W / 2 + 0.6), yr + hr + 0.6, -0.6, MAD, { rx: -0.5 }); } // cumbreras cruzadas
  // portada: hueco con dintel, colmillos o cuernos y antorchas
  const zf = D / 2;
  c.caja(3.0, 4.0, 0.4, 0, y0 + 2, zf + 0.05, HUECO, { varia: 0 });
  for (const s of [-1, 1]) c.prisma(6, 0.45, 0.45, 5.4, s * 1.9, y0 + 2.3, zf + 0.3, MAD, { tor: 0.04 });
  c.caja(5.0, 0.8, 0.8, 0, y0 + 4.6, zf + 0.35, MAD, { tor: 0.05 });
  for (let k = 0; k < 5; k++) c.prisma(5, 0.02, 0.2, 0.9, -1.2 + k * 0.6, y0 + 3.9, zf + 0.5, HUESO, { rx: PI }); // colmillos
  for (const s of [-1, 1]) { c.prisma(5, 0.02, 0.18, 2.4, s * 2.6, y0 + 5.4, zf + 0.5, HUESO, { rz: -s * 0.9, rx: -0.3 }); c.caja(0.12, 1.2, 0.12, s * 2.8, y0 + 2.6, zf + 0.6, MAD); c.bola(0.32, s * 2.8, y0 + 3.4, zf + 0.6, [1, 0.55, 0.15], { sy: 1.5 }); }
  c.bola(0.65, 0, y0 + 5.4, zf + 0.6, HUESO, { sy: 0.9 }); c.caja(0.5, 0.18, 0.1, 0, y0 + 5.35, zf + 1.2, HUECO);
  for (let k = 0; k < 3; k++) c.caja(5.6 - k * 0.8, 0.5, 1.2, 0, 2.45 + k * 0.5 - 1.5 + 1.5, zf + 1.6 - k * 0.6 + 0.6, MAD_C, { tor: 0.05 });
  // pieles y estandartes colgados
  for (const s of [-1, 1]) for (const u of [W * 0.32]) { conLogo(c, 1.6, 3.4, 0.08, s * u, y0 + hc * 0.55, zf + 0.15, s > 0 ? E.bandera : tono(E.techo, 1.3), { varia: 0.1 }, 0.72, 0.6); c.caja(1.9, 0.18, 0.18, s * u, y0 + hc * 0.55 + 1.75, zf + 0.2, MAD); }
  // torres de troncos en las esquinas, unidas al adarve
  const Rt = 2.0, Ht = H + 3.2;
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) {
    anilloTroncos(c, x, z, Rt, Ht, E, 13);
    c.prisma(10, Rt + 0.9, Rt + 0.9, 0.3, x, Ht + 0.2, z, MAD_C);
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; c.prisma(5, 0.02, 0.15, 1.3, x + Math.cos(a) * (Rt + 0.7), Ht + 0.95, z + Math.sin(a) * (Rt + 0.7), tono(E.madera, 1.05)); }
    if (orco) { for (let k = 0; k < 4; k++) c.caja(0.2, 2.2, 0.2, x + Math.cos(k * PI / 2) * Rt * 0.7, Ht + 1.4, z + Math.sin(k * PI / 2) * Rt * 0.7, MAD); c.prisma(8, 0.05, Rt + 1.3, 2.4, x, Ht + 3.6, z, E.techo, { ry: 0.3, tor: 0.08, varia: 0.2 }); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.prisma(5, 0.02, 0.12, 1.5, x + Math.cos(a) * (Rt + 1), Ht + 2.7, z + Math.sin(a) * (Rt + 1), HUESO, { rz: Math.cos(a) * 1.0, rx: -Math.sin(a) * 1.0 }); } }
    else { c.prisma(8, 0.1, Rt + 1.2, 3.4, x, Ht + 2.2, z, E.techo, { ry: 0.3, tor: 0.1, varia: 0.25 }); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; c.prisma(5, 0.08, 0.1, 2, x + Math.cos(a) * 0.35, Ht + 4, z + Math.sin(a) * 0.35, MAD, { rz: Math.cos(a) * 0.4, rx: -Math.sin(a) * 0.4 }); } }
    bandera(c, x, Ht + (orco ? 4.6 : 4.8), z, E);
  }
  // atalaya central sobre la cumbrera
  const yb = yr + hr - 1, ha = 6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) c.prisma(6, 0.3, 0.38, ha, sx * 1.6, yb + ha / 2, sz * 1.6, MAD, { rz: -sx * 0.06, rx: sz * 0.06 });
  for (const yy of [yb + 2, yb + 4]) for (const s of [-1, 1]) { c.caja(3.4, 0.2, 0.2, 0, yy, s * 1.6, MADO, { rz: 0.5 * s }); c.caja(0.2, 0.2, 3.4, s * 1.6, yy, 0, MADO, { rx: 0.5 * s }); }
  c.caja(4.6, 0.35, 4.6, 0, yb + ha, 0, MAD_C);
  for (let u = -2.1; u <= 2.1; u += 0.6) for (const s of [-1, 1]) { c.prisma(5, 0.02, 0.15, 1.3, u, yb + ha + 0.8, s * 2.2, tono(E.madera, 1.05)); c.prisma(5, 0.02, 0.15, 1.3, s * 2.2, yb + ha + 0.8, u, tono(E.madera, 1.05)); }
  if (orco) { c.prisma(4, 0.05, 3.4, 3, 0, yb + ha + 2.6, 0, E.techo, { ry: PI / 4, tor: 0.08, varia: 0.2 }); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + PI / 4; c.prisma(5, 0.02, 0.16, 2.2, Math.cos(a) * 2.6, yb + ha + 2.2, Math.sin(a) * 2.6, HUESO, { rz: Math.cos(a) * 1.1, rx: -Math.sin(a) * 1.1 }); } c.bola(0.6, 0, yb + ha + 4.4, 0, HUESO); }
  else { c.prisma(6, 0.1, 3.2, 4.2, 0, yb + ha + 2.6, 0, E.techo, { tor: 0.1, varia: 0.25 }); for (const s of [-1, 1]) c.prisma(5, 0.03, 0.25, 2.6, s * 0.7, yb + ha + 5.2, 0, HUESO, { rz: -s * 0.7 }); }
  c.caja(0.14, 4.4, 0.14, 0, yb + ha + 4.6 + 1.2, 0, MAD); conLogo(c, 2.8, 1.6, 0.06, 1.45, yb + ha + 6.6 + 1.2, 0, E.bandera, { varia: 0.08 });
}
// Hojas largas en corona (se cierran hacia arriba en punta, como los tejados de las moradas silvanas)
function coronaHojas(c, E, x, y, z, R, alto, n) {
  const r = c.r;
  for (let k = 0; k < n; k++) { const a = k / n * TAU + r() * 0.2; c.bola(1, x + Math.sin(a) * R * 0.55, y + alto * 0.32, z + Math.cos(a) * R * 0.55, hoja(E), { sx: R * 0.42, sy: alto * 0.62, sz: 0.16, ry: a, rx: -0.62 - r() * 0.1 }); }
}
// Torreón silvano: el Gran Roble. Terrazas de piedra con raíces, una sala ovalada de troncos con galería
// y faroles, cuatro torrecillas-árbol con tejado de hojas, y en el centro un roble enorme que la atraviesa.
function torreonSilvano(c, W, D, H, E) {
  const r = c.r, LUZ = [1, 0.82, 0.42], ORO = [0.86, 0.72, 0.34], MAD_V = tono(E.madera, 1.15), R0 = Math.min(W, D) / 2;
  // terrazas
  c.prisma(10, R0 + 0.6, R0 + 1.4, 1.2, 0, 0.6, 0, E.piedraO, { tor: 0.15, varia: 0.25 });
  c.prisma(10, R0 - 0.2, R0 + 0.4, 1.0, 0, 1.6, 0, E.piedra, { ry: 0.3, tor: 0.12, varia: 0.2 });
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.15; c.prisma(5, 0.15, 0.55, 3.6, Math.sin(a) * (R0 + 0.9), 1.3, Math.cos(a) * (R0 + 0.9), k % 2 ? tono(E.madera, 0.7) : E.madera, { ry: a, rx: 2.1, tor: 0.15 }); } // raíces
  // sala ovalada de troncos verticales
  const Rs = R0 - 0.9, hs = H - 3;
  c.prisma(12, Rs - 0.3, Rs - 0.3, hs, 0, 2.1 + hs / 2, 0, tono(E.madera, 0.6), { varia: 0.1 });
  for (let k = 0; k < 30; k++) { const a = k / 30 * TAU, h = hs + r() * 0.6; c.prisma(6, 0.32, 0.36, h, Math.sin(a) * Rs, 2.1 + h / 2, Math.cos(a) * Rs, tono(E.madera, 0.8 + r() * 0.35), { ry: r() * 3, tor: 0.05 }); }
  // galería a media altura con barandilla y faroles
  const yg = 2.1 + hs * 0.55;
  c.prisma(12, Rs + 1.3, Rs + 1.3, 0.3, 0, yg, 0, MAD_V, { varia: 0.15 });
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; c.caja(0.14, 0.9, 0.14, Math.sin(a) * (Rs + 1.2), yg + 0.6, Math.cos(a) * (Rs + 1.2), MAD); }
  c.aro(Rs + 1.2, 0.09, 0, yg + 1.05, 0, MAD_V, { rx: PI / 2, n: 24 });
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.26; const x = Math.sin(a) * (Rs + 1.25), z = Math.cos(a) * (Rs + 1.25); c.caja(0.05, 0.5, 0.05, x, yg - 0.4, z, HIERRO); c.bola(0.3, x, yg - 0.85, z, LUZ, { sy: 1.4 }); }
  // rendijas de luz y puerta ojival al sur
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.4; if (Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) > 0) continue; c.caja(0.4, 1.6, 0.2, Math.sin(a) * (Rs + 0.3), yg + 2.2, Math.cos(a) * (Rs + 0.3), LUZ, { ry: a, varia: 0 }); }
  c.caja(2.4, 3.2, 0.4, 0, 3.7, Rs + 0.25, HUECO, { varia: 0 }); c.caja(1.7, 1.7, 0.4, 0, 5.3, Rs + 0.25, HUECO, { rz: PI / 4, varia: 0 });
  for (const l of [-1, 1]) { c.caja(0.35, 3.6, 0.5, l * 1.4, 3.9, Rs + 0.4, ORO); c.caja(0.35, 1.9, 0.5, l * 0.65, 6.1, Rs + 0.42, ORO, { rz: l * 0.78 }); }
  for (let k = 0; k < 3; k++) c.caja(4.4 - k * 0.6, 0.3, 1.2, 0, 0.15 + k * 0.3 + 1.9, Rs + 1.0 + (2 - k) * 0.5, E.piedra, { tor: 0.04 });
  // tejado de hojas alrededor del tronco
  coronaHojas(c, E, 0, 2.1 + hs - 0.3, 0, Rs * 2.3, 5.5, 14);
  // el Gran Roble
  const hT = H + 11;
  for (let k = 0; k < 5; k++) c.prisma(8, 1.9 - k * 0.25, 2.2 - k * 0.25, hT / 5, Math.sin(k * 1.3) * 0.3, hT / 10 + k * hT / 5, Math.cos(k) * 0.2, tono(E.madera, 0.65 + (k % 2) * 0.12), { ry: k * 0.4, tor: 0.25, varia: 0.15 });
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3, l = 5 + r() * 2; c.prisma(6, 0.25, 0.6, l, Math.sin(a) * l * 0.42, hT - 2.5 + r(), Math.cos(a) * l * 0.42, tono(E.madera, 0.7), { ry: a, rx: 1.05, tor: 0.15 }); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + r() * 0.3, d = 3 + r() * 5.5; c.bola(2.2 + r() * 1.6, Math.sin(a) * d, hT + 0.5 + r() * 3 - d * 0.2, Math.cos(a) * d, hoja(E), { det: 0 }); }
  c.bola(4.2, 0, hT + 3.4, 0, hoja(E), { det: 1, sy: 0.75 });
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, d = 4 + r() * 4; c.bola(0.32, Math.sin(a) * d, hT - 1.2 - r(), Math.cos(a) * d, LUZ, { sy: 1.3 }); } // luciérnagas / faroles en las ramas
  // cuatro torrecillas-árbol
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) {
    const ht = H + 1.5;
    c.prisma(7, 1.1, 1.5, ht, x, ht / 2, z, tono(E.madera, 0.75), { tor: 0.15 });
    c.prisma(8, 1.9, 1.9, 0.25, x, ht - 1.2, z, MAD_V);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.caja(0.12, 0.8, 0.12, x + Math.sin(a) * 1.8, ht - 0.7, z + Math.cos(a) * 1.8, MAD); }
    coronaHojas(c, E, x, ht - 0.9, z, 3.6, 3.4, 8);
    c.prisma(5, 0.02, 0.16, 1.4, x, ht + 2.6, z, ORO);
    c.bola(0.28, x + 1.9, ht - 1.9, z, LUZ, { sy: 1.4 });
  }
  // enredaderas por la sala
  for (let k = 0; k < 40; k++) { const a = k * 0.55, y = 2.3 + (k % 20) * hs / 20; c.bola(0.28, Math.sin(a) * (Rs + 0.4), y, Math.cos(a) * (Rs + 0.4), hoja(E, 1.2, E.musgo), { sx: 0.6, sz: 0.3, ry: a }); }
  bandera(c, Rs + 1.2, yg + 1.2, 0, E);
}
function torreEsquina(c, x, z, H, E) {
  const R = 1.7, n = E.torreN === 4 ? 4 : 8, g = n === 4 ? PI / 4 : 0;
  if (E.empalizada) { c.prisma(6, R, R, H, x, H / 2, z, tono(E.madera, 0.7), { tor: 0.08 }); c.prisma(6, 0.05, R + 0.6, 2.2, x, H + 1.1, z, hoja(E), { tor: 0.08 }); return; }
  c.prisma(n, R, R + 0.2, H, x, H / 2, z, E.piedra, { ry: g, tor: 0.08, varia: 0.15 });
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.caja(0.6, 0.8, 0.4, x + Math.sin(a) * (R + 0.1), H + 0.4, z + Math.cos(a) * (R + 0.1), E.piedra, { ry: a }); }
  if (E.forma === 'cono') c.prisma(n, 0.05, R + 0.35, 3, x, H + 1.5, z, E.techo, { ry: g, varia: 0.2 });
  else if (E.forma === 'aguja') { c.prisma(n, 0.03, R + 0.25, 4.6, x, H + 2.3, z, E.techo, { ry: g }); c.bola(0.2, x, H + 4.7, z, E.remate); }
  else if (E.forma === 'cupula') c.bola(R + 0.1, x, H, z, E.techo, { det: 1, sy: 0.75 });
  else if (E.forma === 'copa') c.bola(R + 0.6, x, H + 1.2, z, hoja(E), { det: 0 });
}

// Escombros a lo largo de X (largo L, grueso G); con «relleno», un manto de piedras hacia +z que tapa el foso.
function escombros(c, L, G, E, relleno = 0, alto = 1.8) {
  const r = c.r, cols = E.empalizada ? [E.madera, tono(E.madera, 0.7), E.piedraO] : [E.piedra, E.piedraO, tono(E.piedra, 0.8)];
  const n = Math.round(L * G * 0.9);
  for (let k = 0; k < n; k++) {
    const u = (r() - 0.5) * L, v = (r() - 0.5) * (G + 2.5), h = alto * (1 - Math.abs(v) / (G + 2)) * (0.4 + r() * 0.7);
    if (E.empalizada && r() < 0.6) c.prisma(6, 0.28, 0.28, 2 + r() * 2, u, Math.max(0.3, h * 0.6), v, cols[k % 2], { rz: PI / 2 + (r() - 0.5) * 0.5, ry: r() * PI, tor: 0.04 });
    else c.caja(0.6 + r() * 0.9, 0.4 + r() * 0.5, 0.5 + r() * 0.8, u, Math.max(0.2, h), v, cols[k % 3], { rx: r() * 2, ry: r() * 3, rz: r() * 2, tor: 0.12, varia: 0.25 });
  }
  if (relleno) for (let k = 0; k < relleno * L * 0.55; k++) {
    const u = (r() - 0.5) * L * 0.9, v = G / 2 + r() * relleno;
    c.caja(0.7 + r() * 0.9, 0.5 + r() * 0.4, 0.6 + r() * 0.8, u, -0.1 + r() * 0.45, v, cols[k % 3], { rx: r() * 2, ry: r() * 3, rz: r() * 2, tor: 0.12, varia: 0.25 });
  }
}

function malla(c, sombra = true) {
  const [p] = c.partes(); const m = new THREE.Mesh(p.geo, p.mat);
  m.castShadow = sombra; m.receiveShadow = true;
  if (c.logos && logoActual) m.add(mallaLogos(c.logos)); // emblemas sobre los paños
  return m;
}

// ---------- la vista de la fortaleza en la batalla ----------
export class VistaFortaleza {
  constructor(escena, mundo) {
    this.E = escena; this.mundo = mundo; this.F = mundo.mapa.fortaleza;
    const F = this.F, E = this.est = ESTILO[F.raza] || ESTILO.humanos, T = escena.terreno;
    logoActual = logoRaza(ESTILO[F.raza] ? F.raza : 'humanos');
    this.grupo = new THREE.Group(); escena.escena.add(this.grupo);
    const suelo = (x, z) => (T.alturaDibujo ? T.alturaDibujo(x, z, 0) : mundo.mapa.altura(x, z)) - 0.25;
    let sem = 900;
    // orientación: la cara exterior (+z local) mira hacia fuera del recinto
    const fuera = e => angFuera(F, e);
    this.piezas = new Map();
    const poner = (e, mesh, extra = {}) => {
      const g = new THREE.Group(); g.position.set(e.x, suelo(e.x, e.z), e.z); g.rotation.y = extra.giro ?? fuera(e);
      g.add(mesh); this.grupo.add(g);
      this.piezas.set(e, { g, mesh, ...extra, base: g.position.y, roto: false, t: 0, temblor: 0 });
    };
    for (const e of F.muros) { const c = new Casa(sem++); pano(c, e.largo + 0.3, F.alto, F.grosor, E); poner(e, malla(c)); }
    // escaleras de subida al adarve (cara interior) y, encima, la marca de «tramo libre» para los tiradores
    this.marcas = new Map();
    const A = mundo.adarve;
    if (A) for (const e of A.tramosAdarve()) {
      const es = e.escalera, su = Math.sign(es.nz * es.ux - es.nx * es.uz) || 1;
      if (!es.sinEscalera) { const c = new Casa(sem++); escalera(c, es.run, F.alto, F.grosor, su * es.sg, E, su * es.tc); this.piezas.get(e).g.add(malla(c)); }
      const mk = marcaAdarve(); mk.position.set(e.x - es.nx * 0.2, suelo(e.x, e.z) + F.alto + 3.2, e.z - es.nz * 0.2); mk.visible = false;
      this.grupo.add(mk); this.marcas.set(e, mk);
    }
    this.tMarca = 0;
    for (const t of F.torres) { const c = new Casa(sem++); torre(c, t.r, t.avanzada ? 8.5 : F.alto + 3.5, E); if (t.avanzada) zocalo(c, t.r, E); poner(t, malla(c), { giro: 0 }); }
    for (const p of F.puertas) {
      const c = new Casa(sem++); arco(c, p.ancho, F.alto, F.grosor, E, p.principal);
      const hj = new THREE.Group(), goznes = [];
      for (const s of [-1, 1]) { const h = new Casa(sem++); hojas(h, p.ancho, F.grosor, E, s); const gz = new THREE.Group(); gz.position.x = s * p.ancho / 2; gz.add(malla(h)); hj.add(gz); goznes.push([gz, s]); }
      const fija = malla(c);
      poner(p, hj, { goznes, abre: 0 }); this.piezas.get(p).g.add(fija); this.piezas.get(p).arco = fija;
    }
    { const H = F.homenaje, c = new Casa(sem++); torreon(c, H.w, H.d, 13, E); const g = new THREE.Group(); g.position.set(H.x, suelo(H.x, H.z), H.z); g.add(malla(c)); this.grupo.add(g); }
    this.sem = sem;
    this.caidas = [];
  }
  // marcas doradas sobre los tramos libres (con tiradores propios seleccionados)
  marcasAdarve(visible, dt) {
    this.tMarca += dt;
    const A = this.mundo.adarve;
    for (const [e, mk] of this.marcas) {
      mk.visible = !!visible && A.libre(e);
      if (!mk.visible) continue;
      mk.userData.y0 ??= mk.position.y;
      mk.position.y = mk.userData.y0 + Math.sin(this.tMarca * 4) * 0.45;
      mk.rotation.y = this.tMarca * 1.6;
      const k = 1 + Math.sin(this.tMarca * 4) * 0.08; mk.scale.set(k, k, k);
    }
  }
  // golpe en una puerta o muro: tiembla un instante
  golpe(e) { const p = this.piezas.get(e); if (p && !p.roto) p.temblor = 0.22; }
  derribar(e) {
    const p = this.piezas.get(e); if (!p || p.roto) return;
    p.roto = true; p.t = 0;
    const F = this.F, E = this.est, c = new Casa(this.sem++);
    let largo = 0;
    if (e.tipo === 'muro') { const R = rellenoDe(F, e); largo = R && this.mundo.mapa.tipoSuelo(e.x + R.nx * 7, e.z + R.nz * 7).agua ? 11 : 0; escombros(c, e.largo, F.grosor, E, largo); }
    else if (e.tipo === 'torre') { escombros(c, e.r * 2.4, e.r * 2, E, 0, 2.4); torreMunon(c, e.r, E); }
    else escombros(c, e.ancho, 1.2, E, 0, 0.7);
    const resto = malla(c, false); resto.scale.setScalar(0.001);
    p.g.add(resto); p.resto = resto;
    // polvo, piedras y humo
    const x = e.x, z = e.z, y = p.base + 2, n = e.tipo === 'puerta' ? 10 : 22, col = E.empalizada ? 0x5a4030 : 0x8a8070;
    this.E.escombros(x, y + 2, z, n, col);
    this.E.humoOscuro(x, y, z, e.tipo === 'torre' ? 5 : 4, 0x6f665a, 14, 2.4);
    this.E.chispas(x, y + 3, z, 0xd8cbb0, 16, 7, 0.5, 0.8);
  }
  // ¿hay alguien de la guarnición junto a la puerta? (entonces se abre hacia dentro)
  hayGuarnicion(e) {
    const r2 = (e.ancho / 2 + 4) ** 2;
    for (const f of this.mundo.formaciones) {
      if (f.equipo !== 1 || f.fija || !f.viva || (f.centro.x - e.x) ** 2 + (f.centro.z - e.z) ** 2 > (f.anchura() / 2 + e.ancho + 8) ** 2) continue;
      for (const s of f.miembros) if (s.vivo && (s.x - e.x) ** 2 + (s.z - e.z) ** 2 < r2) return true;
    }
    return false;
  }
  actualizar(dt) {
    for (const [e, p] of this.piezas) {
      if (e.roto && !p.roto) this.derribar(e);
      if (p.goznes && !p.roto) {
        const obj = this.hayGuarnicion(e) ? 1 : 0;
        if (obj !== p.abre) { p.abre = obj > p.abre ? Math.min(1, p.abre + dt * 1.6) : Math.max(0, p.abre - dt * 0.9); const k = p.abre * p.abre * (3 - 2 * p.abre); for (const [gz, s] of p.goznes) gz.rotation.y = -s * k * 1.45; }
      }
      if (p.temblor > 0) { p.temblor = Math.max(0, p.temblor - dt); const k = p.temblor * 0.5; p.mesh.position.set((Math.random() - 0.5) * k, 0, (Math.random() - 0.5) * k); if (!p.temblor) p.mesh.position.set(0, 0, 0); }
      if (!p.roto || p.t > 1.6) continue;
      p.t += dt;
      const u = Math.min(1, p.t / 1.1), f = u * u;
      // la pieza se hunde e inclina; los escombros asoman
      p.mesh.position.y = -f * (e.tipo === 'torre' ? 9 : e.tipo === 'puerta' ? 3 : 6.5);
      p.mesh.rotation.x = f * 0.18; p.mesh.scale.y = 1 - f * 0.6;
      if (u >= 1) p.mesh.visible = false;
      if (p.resto) p.resto.scale.setScalar(Math.max(0.001, Math.min(1, (p.t - 0.35) / 0.6)));
    }
  }
}
function torreMunon(c, R, E) {
  if (E.empalizada) { for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, h = 1 + c.r() * 2; c.prisma(6, 0.34, 0.34, h, Math.cos(a) * R, h / 2, Math.sin(a) * R, tono(E.madera, 0.7)); } return; }
  const n = E.torreN;
  for (let k = 0; k < n; k++) { const a = k / n * TAU, h = 1.2 + c.r() * 2.6; c.caja(R * 0.9, h, 0.8, Math.sin(a) * R, h / 2, Math.cos(a) * R, k % 2 ? E.piedra : E.piedraO, { ry: a, tor: 0.15 }); }
}

// Pieza suelta para la miniatura del icono del modo (torre con su lienzo de muralla)
export function maquetaFortaleza(raza = 'humanos') {
  const E = ESTILO[raza], g = new THREE.Group(); logoActual = logoRaza(raza);
  const a = new Casa(5); pano(a, 12, 7, 3, E); const m1 = malla(a); m1.position.set(-7, 0, 0); g.add(m1);
  const b = new Casa(6); torre(b, 3.3, 10.5, E); g.add(malla(b));
  const c = new Casa(7); pano(c, 12, 7, 3, E); const m2 = malla(c); m2.position.set(7, 0, 0); g.add(m2);
  return g;
}
