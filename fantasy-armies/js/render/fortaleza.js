// Fortaleza de los mapas de asalto, modelada por código con el estilo de cada raza (low-poly facetado,
// color por vértice, como los pueblos): tramos de muralla con almenas, torres, puertas con su arco y el
// torreón. Al derribarse, cada pieza se hunde y deja escombros (los de la muralla rellenan el foso).
import * as THREE from 'three';
import { Casa } from '../casas.js';
import { rellenoDe, angFuera } from '../fortaleza.js';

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
  for (let f = 2; f < filas - 1; f += 3) for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + f; c.caja(0.28, 0.9, 0.3, Math.sin(a) * (Rn - 0.05), hh * (f + 0.5), Math.cos(a) * (Rn - 0.05), HUECO, { ry: a, varia: 0 }); }
  // matacanes y almenas
  c.prisma(n, Rn + 0.55, Rn + 0.1, 0.7, 0, H + 0.3, 0, E.piedraO, { ry: giro, tor: 0.05 });
  c.prisma(n, Rn + 0.6, Rn + 0.6, 0.3, 0, H + 0.8, 0, E.piedra, { ry: giro });
  const nm = Math.max(8, Math.round(Rn * 2.6));
  for (let k = 0; k < nm; k++) { const a = k / nm * TAU; c.caja(0.85, 1.0, 0.5, Math.sin(a) * (Rn + 0.35), H + 1.45, Math.cos(a) * (Rn + 0.35), k % 3 ? E.piedra : E.piedraO, { ry: a, tor: 0.05 }); }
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
function bandera(c, x, y, z, E) {
  c.caja(0.1, 2.2, 0.1, x, y + 1.1, z, MAD);
  c.caja(1.3, 0.8, 0.05, x + 0.68, y + 1.75, z, E.bandera, { varia: 0.08 });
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
    c.caja(A * 0.5, 0.6, 0.3, 0, hp + A * 0.3 + 0.9, G / 2 + 0.05, E.bandera, { varia: 0.05 }); // escudo de armas
  } else {
    c.caja(A + 1.8, 1.0, G + 0.2, 0, hp + A * 0.3 + 0.6, 0, E.piedra, { tor: 0.05 });
  }
}
// Hojas de la puerta (lo que se derriba)
function hojas(c, A, G, E) {
  const hp = 4.6;
  for (const s of [-1, 1]) {
    const x0 = s * A / 4;
    for (let u = -A / 4 + 0.22; u < A / 4; u += 0.44) c.caja(0.42, hp + (E.empalizada ? 0 : 0.6) - Math.abs(u + x0) * 0.1, 0.32, x0 + u, (hp + 0.4) / 2, 0, tono(MAD_C, 0.8 + c.r() * 0.35), { varia: 0.1 });
    for (const y of [1.0, 2.6, 4.0]) c.caja(A / 2 - 0.1, 0.16, 0.1, x0, y, 0.2, HIERRO);
  }
  if (E.empalizada) c.caja(A, 0.3, 0.2, 0, 2.3, 0.25, MAD, { rz: 0.5 });
}

// Torreón: cuerpo W × D y alto H, torrecillas en las esquinas y puerta al sur (+z)
function torreon(c, W, D, H, E) {
  const r = c.r;
  if (E.empalizada && E.forma === 'copa') return torreonSilvano(c, W, D, H, E);
  if (E.empalizada) {
    c.caja(W, 2.2, D, 0, 1.1, 0, E.piedraO, { tor: 0.12, varia: 0.25 });
    c.caja(W - 1, H - 4, D - 1, 0, 2.2 + (H - 4) / 2, 0, tono(E.madera, 0.75), { varia: 0.15 });
    for (let u = -W / 2 + 0.4; u < W / 2; u += 0.65) for (const s of [-1, 1]) c.prisma(6, 0.3, 0.3, H - 3.5, u, 2.2 + (H - 3.5) / 2, s * (D / 2 - 0.2), tono(E.madera, 0.85 + r() * 0.3), { ry: r() * 3 });
    for (let u = -D / 2 + 0.4; u < D / 2; u += 0.65) for (const s of [-1, 1]) c.prisma(6, 0.3, 0.3, H - 3.5, s * (W / 2 - 0.2), 2.2 + (H - 3.5) / 2, u, tono(E.madera, 0.85 + r() * 0.3), { ry: r() * 3 });
    // tejado a dos aguas de pieles / tablas
    for (const s of [-1, 1]) c.caja(W + 1.2, 0.3, D / 2 + 1.4, 0, H - 1.3 + 1.6, s * (D / 4 + 0.2), E.techo, { rx: s * 0.62, tor: 0.08, varia: 0.25 });
    c.caja(2.6, 3.4, 0.4, 0, 3.9, D / 2 + 0.1, HUECO, { varia: 0 });
    for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) torreEsquina(c, x, z, H + 2, E);
    bandera(c, 0, H + 2.6, 0, E);
    return;
  }
  const filas = Math.round(H / 1.1), hh = H / filas;
  for (let f = 0; f < filas; f++) c.caja(W - (f ? 0 : -0.6), hh - 0.05, D - (f ? 0 : -0.6), 0, hh * (f + 0.5), 0, f % 2 ? E.piedra : tono(E.piedra, 0.93), { tor: 0.1, varia: 0.12 });
  for (const s of [-1, 1]) for (let f = 2; f < filas - 1; f += 3) for (let u = -W / 2 + 2.5; u < W / 2 - 1.5; u += 4) c.caja(0.6, 1.2, 0.2, u, hh * (f + 0.5), s * (D / 2 + 0.05), HUECO, { varia: 0 });
  c.caja(W + 0.8, 0.5, D + 0.8, 0, H + 0.2, 0, E.piedraO, { tor: 0.05 });
  for (let u = -W / 2; u <= W / 2; u += 1.7) for (const s of [-1, 1]) c.caja(0.95, 1.05, 0.5, u, H + 0.95, s * (D / 2 + 0.3), E.piedra, { tor: 0.05 });
  for (let u = -D / 2 + 1.7; u < D / 2; u += 1.7) for (const s of [-1, 1]) c.caja(0.5, 1.05, 0.95, s * (W / 2 + 0.3), H + 0.95, u, E.piedra, { tor: 0.05 });
  // puerta del torreón y escalinata
  c.caja(2.8, 3.8, 0.3, 0, 1.9 + 0.5, D / 2 + 0.05, tono(MAD_C, 0.9));
  for (let k = 0; k < 3; k++) c.caja(4.4 - k * 0.5, 0.25, 1.2 - k * 0.3, 0, 0.12 + k * 0.25, D / 2 + 0.9 - k * 0.3, E.piedraO, { tor: 0.04 });
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) torreEsquina(c, x, z, H + 3, E);
  // tejado central según la raza
  const y = H + 0.45;
  if (E.forma === 'cono' || E.forma === 'aguja') { c.prisma(4, 0.05, Math.min(W, D) * 0.62, E.forma === 'aguja' ? 8 : 5, 0, y + (E.forma === 'aguja' ? 4 : 2.5), 0, E.techo, { ry: PI / 4, tor: 0.08, varia: 0.2 }); bandera(c, 0, y + (E.forma === 'aguja' ? 8 : 5), 0, E); }
  else if (E.forma === 'cupula') { c.bola(Math.min(W, D) * 0.4, 0, y, 0, E.techo, { det: 1, sy: 0.8 }); bandera(c, 0, y + Math.min(W, D) * 0.32, 0, E); }
  else if (E.forma === 'copa') { for (let k = 0; k < 7; k++) c.bola(2 + r(), (r() - 0.5) * W * 0.6, y + 1.5 + r(), (r() - 0.5) * D * 0.6, hoja(E, 0.85 + r() * 0.3)); }
  else bandera(c, 0, y, 0, E);
  if (E.musgo) for (let k = 0; k < 12; k++) c.bola(0.5 + r() * 0.6, (r() - 0.5) * W, r() * H, (r() < 0.5 ? -1 : 1) * D / 2, hoja(E, 0.8 + r() * 0.4, E.musgo), { sy: 0.5 });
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
  m.castShadow = sombra; m.receiveShadow = true; return m;
}

// ---------- la vista de la fortaleza en la batalla ----------
export class VistaFortaleza {
  constructor(escena, mundo) {
    this.E = escena; this.mundo = mundo; this.F = mundo.mapa.fortaleza;
    const F = this.F, E = this.est = ESTILO[F.raza] || ESTILO.humanos, T = escena.terreno;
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
    for (const t of F.torres) { const c = new Casa(sem++); torre(c, t.r, F.alto + 3.5, E); poner(t, malla(c), { giro: 0 }); }
    for (const p of F.puertas) {
      const c = new Casa(sem++); arco(c, p.ancho, F.alto, F.grosor, E, p.principal);
      const h = new Casa(sem++); hojas(h, p.ancho, F.grosor, E);
      const fija = malla(c), hj = malla(h);
      poner(p, hj); this.piezas.get(p).g.add(fija); this.piezas.get(p).arco = fija;
    }
    { const H = F.homenaje, c = new Casa(sem++); torreon(c, H.w, H.d, 13, E); const g = new THREE.Group(); g.position.set(H.x, suelo(H.x, H.z), H.z); g.add(malla(c)); this.grupo.add(g); }
    this.sem = sem;
    this.caidas = [];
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
  actualizar(dt) {
    for (const [e, p] of this.piezas) {
      if (e.roto && !p.roto) this.derribar(e);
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
  const E = ESTILO[raza], g = new THREE.Group();
  const a = new Casa(5); pano(a, 12, 7, 3, E); const m1 = malla(a); m1.position.set(-7, 0, 0); g.add(m1);
  const b = new Casa(6); torre(b, 3.3, 10.5, E); g.add(malla(b));
  const c = new Casa(7); pano(c, 12, 7, 3, E); const m2 = malla(c); m2.position.set(7, 0, 0); g.add(m2);
  return g;
}
