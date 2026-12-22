// Ruinas de cada raza, hechas como la casa en ruinas del reino: muros de sillares sueltos (cada bloque se ve),
// con la corona rota a distinta altura, huecos de puertas y ventanas, vigas caídas, escombro al pie y algo
// de musgo. Cada raza tiene su planta (rectangular, redonda, torre, arco, círculo de piedras), su piedra y sus
// restos propios (tejas, columnas, runas, estacas, pieles, engranajes, raíces).
import * as THREE from 'three';
import { PROCEDURALES } from './activos.js';
import { Casa } from './casas.js';

const K = 1.6; // misma escala que la casa en ruinas en el juego
const hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const MUSGO = [0.28, 0.4, 0.17];

// piedra, piedra oscura, madera, sillar [largo, alto, grueso], musgo y materiales propios de cada raza
const RAZA = {
  humana: { p: [0.5, 0.45, 0.39], po: [0.36, 0.33, 0.29], m: [0.22, 0.14, 0.09], b: [0.7, 0.5, 0.6], musgo: 0.08, teja: [0.56, 0.24, 0.15] },
  elfa: { p: [0.74, 0.72, 0.68], po: [0.58, 0.57, 0.6], m: [0.36, 0.28, 0.2], b: [0.8, 0.42, 0.5], musgo: 0.22, teja: [0.5, 0.38, 0.62] },
  enana: { p: [0.42, 0.42, 0.44], po: [0.29, 0.29, 0.31], m: [0.24, 0.16, 0.1], b: [1.0, 0.62, 0.85], musgo: 0.05, oro: [0.72, 0.55, 0.22] },
  orca: { p: [0.131, 0.091, 0.06], po: [0.096, 0.066, 0.045], m: [0.071, 0.054, 0.044], b: [0.75, 0.45, 0.6], musgo: 0, rojo: [0.468, 0.102, 0.068], hueso: [0.585, 0.544, 0.449], tronco: [0.124, 0.091, 0.062], piel: [0.136, 0.085, 0.045], pielO: [0.103, 0.059, 0.032], gris: [0.111, 0.091, 0.072], carbon: [0.09, 0.075, 0.065] },
  bestial: { p: [0.44, 0.39, 0.32], po: [0.33, 0.29, 0.24], m: [0.3, 0.22, 0.15], b: [0.75, 0.48, 0.65], musgo: 0.06, piel: [0.45, 0.33, 0.2], pelo: [0.27, 0.21, 0.16], ocre: [0.7, 0.42, 0.18], rojo: [0.55, 0.12, 0.08], hueso: [0.86, 0.8, 0.66], carbon: [0.09, 0.075, 0.065] },
  gnoma: { p: [0.6, 0.33, 0.22], po: [0.45, 0.24, 0.17], m: [0.3, 0.2, 0.12], b: [0.46, 0.26, 0.5], musgo: 0.05, laton: [0.72, 0.56, 0.26], cobre: [0.3, 0.5, 0.42] },
  silvana: { p: [0.46, 0.48, 0.4], po: [0.33, 0.36, 0.3], m: [0.3, 0.22, 0.14], b: [0.85, 0.55, 0.7], musgo: 0.4, seta: [0.62, 0.16, 0.12], blanco: [0.86, 0.82, 0.72] },
};

class Ruina extends Casa {
  constructor(sem, raza) { super(sem); this.R = RAZA[raza]; }
  tono(y, top) { // piedra clara u oscura; musgo en la corona y en las hiladas bajas
    const R = this.R, r = this.r; let c = r() < 0.3 ? R.po : R.p;
    if ((top - y < 0.7 && r() < R.musgo * 2.2) || (y < 0.6 && r() < R.musgo)) c = mezcla(c, MUSGO, 0.45 + r() * 0.3);
    return c;
  }
  // muro de sillares a lo largo de un camino recto o curvo; corona(u) = altura que queda en pie en la abscisa u;
  // huecos: [u centro, ancho, y0, y1]. Empieza bajo el suelo: en ladera no queda en el aire
  muro(cam, corona, huecos = [], o = {}) {
    const r = this.r, [bl, bh, bg] = o.b || this.R.b, L = cam.L;
    for (let f = 0, y = -0.5; f < 40; f++, y += bh) {
      let algo = false;
      for (let u = -(f % 2) * bl * 0.5; u < L - 0.05; ) {
        const w = bl * (0.75 + r() * 0.5), a = Math.max(0, u), b = Math.min(L, u + w); u += w;
        if (b - a < bl * 0.3) continue;
        const m = (a + b) / 2, top = corona(m) + (hash(Math.floor(m * 3), f) - 0.5) * bh * 1.2; // corona dentada
        if (y + bh * 0.5 > top) continue; algo = true;
        if (huecos.some(([hc, hw, h0, h1]) => Math.abs(m - hc) < hw / 2 && y + bh / 2 > h0 && y + bh / 2 < h1)) continue;
        const [x, z, ry] = cam.en(m), suelto = y + bh > top - bh && r() < 0.35 ? (r() - 0.5) * 0.3 : 0; // los de arriba, algo movidos
        this.caja((b - a) * (cam.curvo ? 1.06 : 1) - 0.05, bh - 0.04, bg, x, y + bh / 2, z, this.tono(y, top), { ry: ry + suelto, tor: o.tor ?? 0.06, varia: 0.2 });
      }
      if (!algo) break;
    }
  }
  recto(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0); return { L, en: u => [x0 + (x1 - x0) * u / L, z0 + (z1 - z0) * u / L, ry] }; }
  curvo(cx, cz, rad, a0, a1) { const L = rad * Math.abs(a1 - a0); return { L, curvo: true, en: u => { const a = a0 + (a1 - a0) * u / L; return [cx + Math.cos(a) * rad, cz + Math.sin(a) * rad, -a + Math.PI / 2]; } }; }
  // arco de dovelas (de medio punto o apuntado) sobre un hueco; rota: fracción que queda
  arco(x, z, ry, ancho, y0, apuntado = false, rota = 1) {
    const n = 7, rad = ancho / 2 + 0.17;
    for (let k = 0; k <= n; k++) {
      if (k / n > rota) break;
      const a = Math.PI - k / n * Math.PI, lx = Math.cos(a) * rad, ly = Math.sin(a) * rad * (apuntado ? 1.35 * (1 - Math.abs(Math.cos(a)) * 0.25) : 1);
      this.caja(0.34, 0.44, this.R.b[2] + 0.04, x + Math.cos(ry) * lx, y0 + ly, z - Math.sin(ry) * lx, this.R.p, { ry, rz: a - Math.PI / 2, tor: 0.05, varia: 0.2 });
    }
  }
  columna(x, z, alto, rad = 0.32) { // tambores apilados sobre su basa
    const n = Math.max(1, Math.round(alto / 0.55));
    this.prisma(8, rad + 0.12, rad + 0.16, 0.3, x, 0.05, z, this.R.po, { tor: 0.04 });
    for (let k = 0; k < n; k++) this.prisma(8, rad, rad, 0.5, x + (this.r() - 0.5) * 0.05, 0.45 + k * 0.55, z + (this.r() - 0.5) * 0.05, this.R.p, { ry: this.r(), tor: 0.03, varia: 0.15 });
  }
  caida(x, z, ry, n, rad = 0.3) { // columna caída: tambores en el suelo, algo separados
    for (let k = 0; k < n; k++) this.prisma(8, rad, rad, 0.5, x + Math.cos(ry) * k * 0.6 + (this.r() - 0.5) * 0.2, rad * 0.9, z - Math.sin(ry) * k * 0.6 + (this.r() - 0.5) * 0.2, this.R.p, { rz: Math.PI / 2, ry: ry + (this.r() - 0.5) * 0.3, tor: 0.04 });
  }
  viga(x, y, z, L, ry, rz = 0, color = this.R.m, g = 0.22) { this.caja(L, g, g, x, y, z, color, { ry, rz, tor: 0.03 }); }
  escombro(rx, rz, n) { // sillares sueltos alrededor y dentro
    const [bl, bh, bg] = this.R.b;
    for (let k = 0; k < n; k++) {
      const a = this.r() * 6.28, d = 0.4 + Math.sqrt(this.r()) * 0.8, s = 0.55 + this.r() * 0.5;
      this.caja(bl * s, bh * s, bg * s, Math.cos(a) * rx * d, bh * s * 0.3, Math.sin(a) * rz * d, this.tono(0, 9), { ry: this.r() * 6.28, rx: (this.r() - 0.5) * 0.7, rz: (this.r() - 0.5) * 0.7, tor: 0.1, varia: 0.25 });
    }
  }
  hilera(x, z, ry, n) { // tramo de muro caído: sillares en fila sobre el suelo
    const [bl, bh, bg] = this.R.b;
    for (let k = 0; k < n; k++) this.caja(bl * 0.95, bh * 0.9, bg * 1.1, x + Math.cos(ry) * k * bl, bh * 0.35, z - Math.sin(ry) * k * bl, this.tono(0, 9), { ry: ry + (this.r() - 0.5) * 0.35, rx: (this.r() - 0.5) * 0.3, tor: 0.08, varia: 0.22 });
  }
  losas(w, d, gris = [0.46, 0.46, 0.48]) { // suelo de losas de piedra a trozos: rotas, alguna levantada y huecos de tierra
    const t = 0.85, nx = Math.round(w / t), nz = Math.round(d / t);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (this.r() < 0.22) continue; // hueco
      const x = -w / 2 + (i + 0.5) * w / nx, z = -d / 2 + (j + 0.5) * d / nz, k = 0.78 + this.r() * 0.34, c = this.r() < 0.12 ? mezcla(gris, MUSGO, 0.35) : gris.map(v => v * k);
      const partes = this.r() < 0.35 ? 2 : 1; // algunas, partidas en dos
      for (let q = 0; q < partes; q++) {
        const sx = (w / nx - 0.08) / partes, ox = partes > 1 ? (q - 0.5) * (sx + 0.05) : 0;
        this.caja(sx - 0.04, 0.1, d / nz - 0.08 - this.r() * 0.08, x + ox, 0.07 + this.r() * 0.03, z, c, { ry: (this.r() - 0.5) * 0.12, rx: (this.r() - 0.5) * 0.08, rz: this.r() < 0.1 ? 0.18 : (this.r() - 0.5) * 0.06, tor: 0.05, varia: 0.12 });
      }
    }
  }
  suelo(w, d, osc = 1) { this.losas(w, d, mezcla([0.46, 0.46, 0.48], this.R.p, 0.3).map(v => v * osc)); } // gris con algo del tono de la raza
  tejas(x, y, z, filas, ancho, ry, inc, color) { // trozo de tejado colgado o en el suelo
    for (let f = 0; f < filas; f++) for (let u = 0; u < ancho - f * 0.4; u += 0.52) {
      if (this.r() < 0.15) continue; const k = 0.8 + this.r() * 0.3, lx = u - ancho / 2, lz = f * 0.45;
      this.caja(0.48, 0.09, 0.62, x + Math.cos(ry) * lx + Math.sin(ry) * lz, y + f * Math.sin(inc) * 0.45, z - Math.sin(ry) * lx + Math.cos(ry) * lz, color.map(v => v * k), { ry, rx: -inc + (this.r() - 0.5) * 0.15, tor: 0.04 });
    }
  }
  estaca(x, z, alto, rz = 0, color = this.R.m) { // poste afilado, algo inclinado
    this.prisma(6, 0.15, 0.18, alto, x + Math.sin(-rz) * alto / 2, alto / 2, z, color, { rz, tor: 0.04 });
    this.prisma(6, 0, 0.15, 0.5, x + Math.sin(-rz) * (alto + 0.25), alto + 0.25 * Math.cos(rz), z, color, { rz });
  }
  palo(x0, y0, z0, x1, y1, z1, rad, color) { // tronco o palo de un punto a otro
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.hypot(dx, dy, dz);
    this.prisma(6, rad * 0.85, rad, L, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, color, { rx: Math.acos(Math.max(-1, Math.min(1, dy / L))), ry: Math.atan2(dx, dz), tor: 0.04 });
  }
  tocon(x, z, alto, rad, rz = 0, rx = 0) { // tronco partido y quemado por arriba: astillas negras
    const R = this.R; this.prisma(6, rad * 0.95, rad, alto, x, alto / 2 - 0.1, z, R.tronco || R.m, { rz, rx, tor: 0.04 });
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + this.r(); this.prisma(4, 0, rad * 0.45, 0.25 + this.r() * 0.4, x + Math.cos(a) * rad * 0.45 + Math.sin(-rz) * alto, alto - 0.05, z + Math.sin(a) * rad * 0.45 + Math.sin(rx) * alto, R.carbon, { rz, rx }); }
  }
  piel(x, y, z, w, d, ry, color = this.R.piel, alto = 0.06) { this.caja(w, alto, d, x, y, z, color, { ry, rx: (this.r() - 0.5) * 0.12, tor: 0.22, varia: 0.2 }); } // piel o cuero arrugado en el suelo
  ceniza(x, z, rad) { this.prisma(9, rad * 0.9, rad, 0.06, x, 0.03, z, this.R.carbon, { tor: 0.15, varia: 0.3 }); }
  craneo(x, y, z, t, cuernos = false) { const H = this.R.hueso; this.bola(t, x, y, z, H, { sx: 0.9, sz: 1.15 }); this.caja(t * 0.9, t * 0.5, t * 0.8, x, y - t * 0.45, z + t * 0.55, H);
    for (const l of [-1, 1]) this.caja(t * 0.25, t * 0.22, 0.05, x + l * t * 0.38, y + t * 0.05, z + t * 1.05, [0.06, 0.05, 0.05], { varia: 0 });
    if (cuernos) for (const l of [-1, 1]) this.prisma(6, 0.03, t * 0.3, t * 2.2, x + l * t * 1.3, y + t * 0.9, z, H, { rz: -l * 0.9 }); }
  cara(x, y, z, rz, ry, color) { // bloque tallado del tótem orco: ceño rojo, boca negra y colmillos
    const o = { rz, ry, tor: 0.1 }, en = (lx, ly, lz) => { const v = new THREE.Vector3(lx, ly, lz).applyEuler(new THREE.Euler(0, ry, rz, 'YXZ')); return [x + v.x, y + v.y, z + v.z]; };
    this.caja(1.4, 1.2, 1.3, x, y, z, color, o);
    this.caja(0.9, 0.2, 0.1, ...en(0, 0.25, 0.67), this.R.rojo, { ...o, varia: 0, tor: 0 }); this.caja(0.8, 0.25, 0.1, ...en(0, -0.35, 0.67), [0.06, 0.05, 0.05], { ...o, varia: 0, tor: 0 });
    for (const l of [-1, 1]) this.prisma(4, 0.01, 0.1, 0.45, ...en(l * 0.3, -0.2, 0.7), this.R.hueso, { ...o, rx: 0.3, tor: 0 });
  }
  fin() { for (let i = 0; i < this.pos.length; i++) this.pos[i] *= K; const p = this.partes(); for (const q of p) q.mat.side = 2; return p; }
}

const ondas = (base, a, f, fase = 0) => u => base + Math.sin(u * f + fase) * a + Math.sin(u * f * 2.7 + fase * 2) * a * 0.45;
// cuatro muros con su corona; caidos: fracción de altura que queda de cada muro
function casaRect(c, W, D, alto, huecos = {}, caidos = {}) {
  const hb = W / 2, hd = D / 2, bg = c.R.b[2] / 2;
  const co = (k, f) => u => Math.max(0, f(u)) * (caidos[k] ?? 1);
  c.muro(c.recto(-hb, hd - bg, hb, hd - bg), co('n', ondas(alto, alto * 0.22, 0.9, 1)), huecos.n);
  c.muro(c.recto(hb, -hd + bg, -hb, -hd + bg), co('s', ondas(alto * 0.85, alto * 0.28, 1.1, 2)), huecos.s);
  c.muro(c.recto(hb - bg, hd - bg * 2, hb - bg, -hd + bg * 2), co('e', ondas(alto * 1.1, alto * 0.25, 1.3, 3)), huecos.e);
  c.muro(c.recto(-hb + bg, -hd + bg * 2, -hb + bg, hd - bg * 2), co('o', ondas(alto * 0.7, alto * 0.3, 1.2, 4)), huecos.o);
}
// muro redondo con una brecha (ángulo) por donde se ha derrumbado
function redonda(c, rad, alto, brecha, huecos = [], o = {}) {
  c.muro(c.curvo(0, 0, rad, 0, 6.283), u => { const a = u / rad, db = Math.abs(((a - brecha + 3.1416) % 6.283 + 6.283) % 6.283 - 3.1416); return alto * (0.78 + 0.22 * Math.sin(a * 2.3)) * Math.min(1, 0.12 + db / 1.3); }, huecos, o);
}

const RUINAS = {
  // ---------- humanos ----------
  ruina_humana: () => { const c = new Ruina(3, 'humana');
    casaRect(c, 6.2, 4.8, 2.7, { n: [[3.1, 1.2, 0, 2.2], [1.2, 0.8, 1.1, 2.0], [5.0, 0.8, 1.1, 2.0]], e: [[2.2, 0.8, 1.1, 2.0]] }, { o: 0.55 });
    c.arco(0, 2.25, 0, 1.2, 2.25); c.suelo(5.2, 3.8); c.escombro(4.2, 3.6, 22);
    for (const [x, z, h] of [[2.8, 2.1, 3.6], [2.8, -2.1, 4.4], [-2.8, -2.1, 2.2]]) c.caja(0.26, h, 0.26, x, h / 2, z, c.R.m, { rz: (c.r() - 0.5) * 0.1 });
    c.viga(1.6, 3.9, -2.1, 2.8, 0, 0.08); c.viga(-0.8, 0.4, 0.6, 3.2, 0.6, 0.2); c.viga(1.2, 0.3, -0.9, 2.2, -0.4, -0.1);
    c.tejas(1.2, 3.4, -2.6, 4, 3.4, 0, 0.7, c.R.teja); return c.fin(); },
  ruina_humana_02: () => { const c = new Ruina(5, 'humana'); // una esquina en pie y el resto hundido
    casaRect(c, 6.6, 5.2, 3.2, { n: [[1.6, 1.2, 0, 2.2]], e: [[2.6, 0.8, 1.2, 2.1]] }, { s: 0.35, o: 0.3 });
    c.arco(-1.7, 2.3, 0, 1.2, 2.25, false, 0.6); c.suelo(5.6, 4.2); c.escombro(4.4, 3.8, 30); c.hilera(-4.4, -1.5, 0.3, 5);
    c.viga(0.5, 0.35, 0.2, 4.2, 0.9, 0.1); c.viga(-1, 0.6, -1.2, 3, -0.3, 0.3); c.tejas(-0.8, 0.25, -0.6, 3, 3.2, 0.5, 0.15, c.R.teja);
    return c.fin(); },
  ruina_humana_03: () => { const c = new Ruina(9, 'humana'); c.R = { ...c.R, p: [0.38, 0.34, 0.3], po: [0.2, 0.18, 0.16], musgo: 0.02 }; // quemada
    const Q = [0.1, 0.08, 0.07];
    casaRect(c, 5.6, 5.0, 3.0, { n: [[2.8, 1.2, 0, 2.2]], o: [[2.5, 0.8, 1.1, 2.0]], s: [[1.4, 0.8, 1.1, 2.0]] }, { e: 0.6 });
    c.chimenea(-2.0, -1.3, 0, 4.6); c.suelo(4.6, 4, 0.55); c.escombro(3.8, 3.6, 20);
    for (const [x, z, h, rz] of [[2.5, 2.2, 3.4, 0.15], [2.5, -2.2, 2.6, -0.2], [0, -2.2, 3.8, 0.05]]) c.caja(0.24, h, 0.24, x, h / 2, z, Q, { rz });
    c.viga(0.8, 0.4, 0.4, 3.6, 0.7, 0.15, Q); c.viga(-0.6, 0.3, -1, 2.6, -0.5, 0, Q);
    return c.fin(); },
  // ---------- elfos ----------
  ruina_elfa: () => { const c = new Ruina(11, 'elfa'); // sala de columnas
    casaRect(c, 6.4, 4.4, 1.6, { n: [[3.2, 1.4, 0, 3]] }, { s: 0.5 });
    for (const [x, h] of [[-2.2, 4.2], [0, 1.6], [2.2, 3.3]]) c.columna(x, 0, h);
    c.caida(-1.6, -1.2, 0.2, 5); c.caida(0.6, 1.0, -0.4, 3);
    c.caja(2.8, 0.35, 0.6, -1.0, 4.4, 0, c.R.p, { rz: -0.32, tor: 0.05 });
    c.suelo(5.6, 3.6); c.escombro(4.2, 3.2, 18); return c.fin(); },
  ruina_elfa_02: () => { const c = new Ruina(13, 'elfa'); // torre esbelta rota
    redonda(c, 1.5, 6.5, 2.4, [[1.6, 1.0, 0, 2.4], [5.5, 0.6, 3.2, 4.4]]);
    c.escombro(3.2, 3.2, 20); c.hilera(1.5, 1.2, 0.6, 3); c.tejas(-2.4, 0.2, 1.4, 3, 2.6, 1.1, 0.1, c.R.teja); return c.fin(); },
  ruina_elfa_03: () => { const c = new Ruina(17, 'elfa'); // casa con ventanas apuntadas
    casaRect(c, 5.8, 4.6, 2.6, { n: [[2.9, 1.1, 0, 2.6], [1.1, 0.7, 1.0, 2.2], [4.7, 0.7, 1.0, 2.2]], e: [[2.3, 0.7, 1.0, 2.2]] }, { o: 0.45 });
    c.arco(0, 2.1, 0, 1.1, 2.6, true); c.arco(-1.8, 2.1, 0, 0.7, 2.2, true, 0.7); c.arco(1.8, 2.1, 0, 0.7, 2.2, true);
    c.columna(-2.6, 2.4, 3.4, 0.22); c.suelo(5, 3.8); c.escombro(3.8, 3.4, 18); c.tejas(-3.4, 0.2, -1, 3, 3, 1.6, 0.12, c.R.teja); return c.fin(); },
  ruina_elfa_04: () => { const c = new Ruina(19, 'elfa'); // arco
    for (const x of [-1.25, 1.25]) c.muro(c.recto(x - 0.45, 0, x + 0.45, 0), () => x < 0 ? 3.0 : 2.3, [], { b: [0.45, 0.45, 0.6] });
    c.arco(0, 0, 0, 1.6, 3.0, true, 0.6); c.escombro(2.2, 1.6, 12); return c.fin(); },
  // ---------- enanos ----------
  ruina_enana: () => { const c = new Ruina(23, 'enana');
    casaRect(c, 6.4, 5.4, 2.6, { n: [[3.2, 1.5, 0, 2.4]], e: [[2.7, 0.7, 1.2, 1.9]] }, { s: 0.5 });
    c.caja(2.6, 0.6, 1.1, 0, 2.7, 2.25, c.R.po, { rz: 0.06, tor: 0.04 }); c.caja(0.9, 0.4, 0.08, 0, 2.7, 2.84, c.R.oro, { varia: 0.1 }); // dintel con runa
    c.losas(5.2, 4.2); c.escombro(4.4, 3.8, 18); c.hilera(-4.6, -2.2, 0.2, 4); return c.fin(); },
  ruina_enana_02: () => { const c = new Ruina(29, 'enana'); // torre cuadrada con contrafuertes
    casaRect(c, 3.8, 3.8, 5.2, { n: [[1.9, 1.1, 0, 2.2]] }, { o: 0.45, s: 0.7 });
    for (const [x, z, h] of [[-2.3, 2.3, 2.6], [2.3, 2.3, 1.6], [2.3, -2.3, 2.2], [-2.3, -2.3, 1.1]]) c.muro(c.recto(x - 0.5, z, x + 0.5, z), () => h, [], { b: [1.0, 0.62, 1.0] });
    c.escombro(3.4, 3.4, 22); return c.fin(); },
  ruina_enana_03: () => { const c = new Ruina(31, 'enana'); // forja
    casaRect(c, 7.2, 5.6, 2.0, { n: [[3.6, 2.4, 0, 2.6]] }, { e: 0.4 });
    c.chimenea(-2.4, -1.8, 0, 5.4); c.caja(1.0, 0.25, 0.5, 0.8, 0.72, 0, [0.16, 0.16, 0.18], { tor: 0.02 }); c.caja(0.5, 0.6, 0.4, 0.8, 0.3, 0, c.R.po); // yunque
    c.losas(6, 4.4, [0.4, 0.4, 0.42]); c.escombro(4.6, 3.8, 20); return c.fin(); },
  // ---------- orcos: restos de sus chozas de barro y troncos, atalayas de troncos y tótems de madera ----------
  ruina_orca: () => { const c = new Ruina(37, 'orca'); // choza quemada: murete de barro, empalizada a medio quemar y el techo de pieles hundido
    redonda(c, 2.3, 1.2, 0.9, [[0, 1.3, 0, 2]], { tor: 0.14 });
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.28 + 0.15; if (Math.abs(a - 4.71) < 0.35) continue; // hueco de la puerta
      const x = Math.cos(a) * 2.75, z = Math.sin(a) * 2.75, q = c.r(), rz = (c.r() - 0.5) * 0.35, rx = (c.r() - 0.5) * 0.35;
      if (q < 0.15) continue;
      if (q < 0.55) c.tocon(x, z, 0.5 + c.r() * 1.1, 0.14, rz, rx); // quemadas y partidas
      else c.estaca(x, z, 1.9 + c.r() * 1.1, rz, c.r() < 0.5 ? c.R.m : c.R.tronco); }
    c.palo(-0.2, 0, 0.3, 1.3, 3.4, -0.5, 0.17, c.R.tronco); // poste central, ladeado
    const top = [1.3, 3.4, -0.5]; // el lado del techo que aún aguanta: paños de piel del poste al murete
    for (let k = 0; k < 4; k++) { const a0 = -0.9 + k * 0.55, a1 = a0 + 0.55, R = 2.5, y = 1.15 + c.r() * 0.2;
      const P0 = [Math.cos(a0) * R, y, Math.sin(a0) * R], P1 = [Math.cos(a1) * R, y, Math.sin(a1) * R], col = [c.R.piel, c.R.pielO, [0.32, 0.22, 0.12]][k % 3];
      c.tri(P0, top, P1, col); c.tri(P1, top, P0, c.R.pielO); }
    for (const [x, z, ry, w, d] of [[-0.9, 0.9, 0.4, 2.2, 1.6], [0.2, 1.6, -0.6, 1.6, 1.2], [-1.4, -0.6, 1.2, 1.4, 1.3]]) c.piel(x, 0.12, z, w, d, ry); // el resto, caído dentro
    c.ceniza(0.3, 0.2, 1.1); for (let k = 0; k < 3; k++) c.palo(-0.6 + k * 0.5, 0.1, -0.8 + c.r(), 0.7 + k * 0.4, 0.15, 0.6 - c.r(), 0.1, c.R.carbon);
    for (let k = 0; k < 4; k++) { const a = 0.6 + k * 1.3; c.prisma(5, 0.02, 0.15, 1.1, Math.cos(a) * 2.55, 1.6, Math.sin(a) * 2.55, c.R.hueso, { rz: -Math.cos(a) * 0.9, rx: Math.sin(a) * 0.9, varia: 0.05 }); } // colmillos del alero
    c.estaca(0.9, -3.0, 2.2, 0.1, c.R.tronco); c.craneo(0.9 - 0.22, 2.55, -3.0, 0.32); // calavera ensartada junto a la puerta
    c.escombro(3.2, 3.2, 10); return c.fin(); },
  ruina_orca_02: () => { const c = new Ruina(41, 'orca'); // atalaya de troncos caída: dos postes en pie, uno partido, uno en el suelo y la plataforma volcada
    c.palo(-1.4, -0.3, -1.4, -1.25, 5.6, -1.3, 0.24, c.R.tronco); c.palo(1.4, -0.3, -1.4, 1.2, 5.1, -1.2, 0.24, c.R.tronco);
    c.tocon(1.4, 1.4, 1.6, 0.24, 0.05, -0.1); c.palo(-1.4, 0.25, 1.4, -2.4, 0.3, 6.2, 0.24, c.R.tronco); // partido y caído
    for (const y of [1.6, 3.6]) c.palo(-1.35, y, -1.4, 1.3, y + 1.5, -1.35, 0.11, c.R.tronco); // aspas entre los que siguen en pie
    c.palo(-1.3, 4.4, -1.35, 1.2, 4.6, -1.25, 0.12, c.R.m);
    for (let k = 0; k < 8; k++) c.caja(4.0, 0.12, 0.5, 0.3 + k * 0.08, 0.6 + k * 0.42, 0.9 + k * 0.05 - k * 0.06, c.R.gris, { ry: 0.15 + (c.r() - 0.5) * 0.12, rx: 1.0, rz: 0.08, tor: 0.05 }); // tablones de la plataforma, volcada contra los postes
    for (let k = 0; k < 6; k++) c.prisma(5, 0.02, 0.13, 1.4, -1.6 + k * 0.7, 0.35 + (c.r() - 0.5) * 0.2, 2.6, c.R.tronco, { rx: 1.2 + (c.r() - 0.5) * 0.4 }); // pinchos de su borde
    c.palo(-1.25, 5.5, -1.3, -1.2, 7.0, -1.3, 0.05, c.R.m); c.caja(0.04, 0.8, 1.1, -1.2, 6.5, -0.75, c.R.rojo, { rx: 0.25, tor: 0.15 }); // jirón de estandarte
    for (let k = 0; k < 4; k++) c.caja(1.0, 0.12, 0.3, 2.4 + k * 0.15, 0.1, -0.3 + k * 0.7, c.R.tronco, { ry: 0.3 + (c.r() - 0.5) * 0.6 }); // peldaños de la escalera
    c.piel(-2.4, 0.15, -1.0, 2.0, 1.8, 0.7); c.craneo(2.0, 0.28, 1.5, 0.3);
    c.escombro(2.8, 2.8, 8); return c.fin(); },
  ruina_orca_03: () => { const c = new Ruina(43, 'orca'); // empalizada rota del campamento: troncos afilados en arco, una brecha con los troncos caídos hacia fuera y travesaños colgando
    const R = c.R, P = (u) => { const a = -1.1 + u * 2.2; return [Math.sin(a) * 4.2, -Math.cos(a) * 4.2 + 3.2, a]; }; // arco de la empalizada
    const N = 15;
    for (let k = 0; k < N; k++) { const u = k / (N - 1), [x, z, a] = P(u), q = c.r();
      if (k >= 6 && k <= 8) { // la brecha: troncos tumbados hacia fuera, en abanico
        const L = 2.6 + c.r() * 0.9, da = a + (k - 7) * 0.35 + (c.r() - 0.5) * 0.2;
        c.palo(x, 0.22, z, x + Math.sin(da) * L, 0.25, z - Math.cos(da) * L, 0.2, k === 7 ? R.carbon : R.tronco);
        c.tocon(x, z, 0.35 + c.r() * 0.3, 0.21, 0, 0); continue; }
      const h = q < 0.3 ? 0.6 + c.r() * 0.9 : 2.4 + c.r() * 1.2, rz = (c.r() - 0.5) * 0.12, rx = (k < 6 ? 0.05 : 0) + (c.r() - 0.5) * 0.12;
      if (q < 0.3) c.tocon(x, z, h, 0.22, rz, rx); // quemados y partidos
      else { c.prisma(6, 0.2, 0.25, h, x, h / 2 - 0.1, z, R.tronco, { rz, rx, tor: 0.06, varia: 0.15 }); c.prisma(6, 0.02, 0.2, 0.65, x - Math.sin(rz) * h, h + 0.22, z + Math.sin(rx) * h, k % 3 ? R.gris : R.carbon, { rz, rx }); }
    }
    // travesaños: enteros a un lado, partidos y colgando junto a la brecha
    for (const y of [0.9, 1.9]) { const [x0, z0] = P(0.02), [x1, z1] = P(0.36); c.palo(x0, y, z0 + 0.25, x1, y + 0.05, z1 + 0.25, 0.08, R.gris); }
    { const [x0, z0] = P(0.64), [x1, z1] = P(0.98); c.palo(x0, 1.9, z0 + 0.25, x1, 1.95, z1 + 0.25, 0.08, R.gris); }
    { const [x, z] = P(0.38); c.palo(x, 1.9, z + 0.25, x + 0.9, 0.15, z + 0.9, 0.08, R.gris); }
    { const [x, z] = P(0.62); c.palo(x, 0.9, z + 0.25, x - 1.1, 0.12, z + 0.4, 0.08, R.carbon); }
    // trofeos: calavera en un poste, escudo de cuero caído y un jirón rojo
    { const [x, z] = P(0.86); c.estaca(x + 0.1, z + 0.55, 2.2, 0.05, R.tronco); c.craneo(x - 0.01, 2.5, z + 0.55, 0.26); }
    c.prisma(8, 0.55, 0.55, 0.1, 1.6, 0.1, -2.1, R.piel, { rx: 0.1, tor: 0.08 }); c.bola(0.13, 1.6, 0.17, -2.1, R.gris);
    { const [x, z] = P(0.25); c.caja(0.04, 0.7, 0.6, x + 0.2, 2.1, z + 0.3, R.rojo, { ry: 0.6, rx: 0.2, tor: 0.15 }); }
    c.ceniza(0.3, 0.9, 1.0); c.ceniza(-1.3, -2.4, 0.5);
    for (let k = 0; k < 5; k++) { const x = (c.r() - 0.5) * 3, z = -0.6 - c.r() * 2; c.palo(x, 0.1, z, x + (c.r() - 0.5) * 1.6, 0.12, z + (c.r() - 0.5) * 1.2, 0.07, c.r() < 0.5 ? R.carbon : R.tronco); } // astillas
    c.craneo(-0.8, 0.2, -2.6, 0.24);
    return c.fin(); },
  // ---------- bestiales: restos de sus tiendas de cuero, tótems de cráneos y hogueras ----------
  ruina_bestial: () => { const c = new Ruina(47, 'bestial'); // tienda caída: piedras del borde, palos ladeados, cuero rasgado y la piel del techo por el suelo
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; if (c.r() < 0.2) continue; c.bola(0.3 + c.r() * 0.12, Math.cos(a) * 2.6, 0.15, Math.sin(a) * 2.6, c.r() < 0.4 ? c.R.po : c.R.p, { sy: 0.65 }); }
    const cima = [0.7, 3.2, 0.5];
    for (const a of [0.5, 2.3, 3.9]) c.palo(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4, cima[0] + (c.r() - 0.5) * 0.3, cima[1], cima[2] + (c.r() - 0.5) * 0.3, 0.09, c.R.m);
    c.palo(-2.2, 0.1, 0.9, 0.6, 0.15, 2.6, 0.09, c.R.m); // un palo caído
    for (let k = 0; k < 5; k++) { const a = 0.2 + k * 0.5, x = Math.cos(a) * 2.45, z = Math.sin(a) * 2.45, h = 0.6 + c.r() * 1.3; // lienzos de cuero que siguen en pie, rotos a distinta altura
      c.caja(0.1, h, 0.62, x, h / 2, z, k % 2 ? c.R.ocre : c.R.piel, { ry: -a, rz: (c.r() - 0.5) * 0.2, tor: 0.06, varia: 0.12 }); }
    c.piel(-0.8, 0.12, -0.4, 3.0, 2.4, 0.5, c.R.pelo, 0.12); c.piel(-0.5, 0.3, -0.2, 1.4, 1.1, 0.9, c.R.pelo, 0.2); c.piel(1.2, 0.18, -1.4, 1.6, 1.2, -0.4, c.R.pelo); c.piel(-1.6, 0.14, 1.2, 1.4, 1.0, 1.0, c.R.piel);
    for (const l of [-1, 1]) c.prisma(5, 0.02, 0.18, 1.3, 0.4 + l * 0.6, 0.2, -2.9, c.R.hueso, { rz: l * 1.3, ry: 0.4 }); // los cuernos de la entrada, caídos
    c.craneo(0.4, 0.3, -3.1, 0.34); return c.fin(); },
  ruina_bestial_02: () => { const c = new Ruina(53, 'bestial'); // tótem roto: poste muy ladeado y el gran cráneo cornudo a sus pies
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; c.bola(0.28 + c.r() * 0.15, Math.cos(a) * 0.65, 0.2 + (k % 3) * 0.08, Math.sin(a) * 0.65, k % 2 ? c.R.po : c.R.p, { sy: 0.8 }); } // pila de piedras al pie
    c.palo(0, 0, 0, 2.0, 4.2, 0.6, 0.3, c.R.m);
    c.palo(1.0, 2.6, -0.5, 1.6, 2.2, 1.0, 0.08, c.R.m); // travesaño suelto
    for (let k = 0; k < 4; k++) c.caja(0.18, 0.9, 0.04, 1.2 + k * 0.12, 2.0 + k * 0.25, 0.45, [c.R.ocre, c.R.rojo, [0.9, 0.9, 0.85]][k % 3], { rz: 0.4 + (c.r() - 0.5) * 0.3 }); // cintas
    c.craneo(-1.3, 0.55, 0.9, 0.7, true); for (const s of [-1, 1]) c.prisma(6, 0.03, 0.2, 1.5, -1.3 + s * 0.95, 0.75, 0.9 + s * 0.2, c.R.hueso, { rz: -s * 1.2, rx: 0.3 });
    for (let k = 0; k < 3; k++) c.prisma(4, 0.01, 0.08, 0.9, -0.4 + k * 0.5, 0.06, -1.1 + c.r() * 0.4, [0.9, 0.9, 0.85], { rz: 1.5, ry: c.r() * 3 }); // plumas
    return c.fin(); },
  ruina_bestial_03: () => { const c = new Ruina(59, 'bestial'); // campamento abandonado: hoguera apagada, secadero caído y huesos
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; c.bola(0.32, Math.cos(a) * 1.3, 0.18, Math.sin(a) * 1.3, k % 2 ? c.R.p : c.R.po, { sy: 0.7 }); }
    c.ceniza(0, 0, 1.0); for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + 0.4; c.palo(Math.cos(a) * 0.9, 0.12, Math.sin(a) * 0.9, -Math.cos(a) * 0.2, 0.15, -Math.sin(a) * 0.2, 0.12, c.R.carbon); }
    c.palo(-1.9, 0, 2.2, -1.9, 2.0, 2.2, 0.09, c.R.m); c.palo(1.8, 0.1, 2.0, 0.2, 0.15, 3.4, 0.09, c.R.m); // secadero: un poste en pie y otro caído
    c.palo(-1.9, 1.9, 2.2, 0.4, 0.2, 2.6, 0.07, c.R.m); c.caja(0.05, 1.2, 1.0, -1.2, 1.1, 2.3, c.R.piel, { rz: 0.6, tor: 0.15 }); // travesaño y una piel aún colgada
    c.piel(2.4, 0.13, -1.2, 1.8, 1.4, 0.3, c.R.piel); c.piel(-2.4, 0.13, -0.8, 1.3, 1.1, -0.5, c.R.pelo);
    for (let k = 0; k < 6; k++) c.prisma(5, 0.06, 0.08, 0.9, 1.6 + c.r() * 1.4, 0.07, 0.6 + c.r() * 1.2, c.R.hueso, { rz: 1.57, ry: c.r() * 3 }); // huesos
    c.craneo(2.2, 0.25, 1.4, 0.3); c.estaca(-2.6, 0.8, 1.6, 0.25, c.R.hueso); return c.fin(); },
  // ---------- gnomos ----------
  ruina_gnoma: () => { const c = new Ruina(61, 'gnoma'); // casa redonda de ladrillo con su ojo de buey
    redonda(c, 2.2, 2.6, 4.0, [[2.0, 1.0, 0, 2], [8.0, 0.8, 1.2, 2.0]]);
    const a = 8 / 2.2; c.aro(0.45, 0.08, Math.cos(a) * 2.32, 1.6, Math.sin(a) * 2.32, c.R.laton, { ry: -a + Math.PI / 2 });
    c.tejas(-1.6, 0.25, -2.6, 3, 2.6, 0.6, 0.2, c.R.cobre); c.suelo(3.4, 3.4); c.escombro(3.2, 3.2, 20); return c.fin(); },
  ruina_gnoma_02: () => { const c = new Ruina(67, 'gnoma'); // torre de ladrillo con un engranaje caído
    redonda(c, 1.6, 5.2, 1.0, [[3.4, 0.9, 0, 2]]);
    c.aro(0.7, 0.12, 2.3, 0.15, 1.4, c.R.laton, { rx: Math.PI / 2, n: 12 });
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; c.caja(0.22, 0.12, 0.2, 2.3 + Math.cos(a) * 0.86, 0.15, 1.4 + Math.sin(a) * 0.86, c.R.laton, { ry: -a }); }
    c.escombro(3, 3, 20); return c.fin(); },
  ruina_gnoma_03: () => { const c = new Ruina(71, 'gnoma'); // pilar con engranajes
    c.muro(c.curvo(0, 0, 0.9, 0, 6.283), u => 4.2 + Math.sin(u * 2.4) * 1.1);
    for (const [y, rd] of [[3.0, 0.75], [1.6, 0.55]]) { c.aro(rd, 0.12, 0, y, 1.1, c.R.laton, { n: 14 }); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; c.caja(0.16, 0.16, 0.14, Math.cos(a) * (rd + 0.14), y + Math.sin(a) * (rd + 0.14), 1.1, c.R.laton, { rz: a }); } }
    c.aro(0.6, 0.12, 1.6, 0.15, -0.6, c.R.cobre, { rx: Math.PI / 2, n: 12 }); c.escombro(2.2, 2.2, 14); return c.fin(); },
  // ---------- silvanos ----------
  ruina_silvana: () => { const c = new Ruina(73, 'silvana'); // tronco muerto en un círculo de piedras
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + 0.2, h = 0.8 + c.r() * 2.2, x = Math.cos(a) * 2.6, z = Math.sin(a) * 2.6; c.muro(c.recto(x + Math.sin(a) * 0.35, z - Math.cos(a) * 0.35, x - Math.sin(a) * 0.35, z + Math.cos(a) * 0.35), () => h, [], { b: [0.7, 0.5, 0.6] }); }
    c.prisma(7, 0.5, 0.75, 3.4, 0, 1.6, 0, c.R.m, { tor: 0.15 }); c.prisma(6, 0, 0.5, 1.0, 0.1, 3.8, 0, c.R.m, { rz: 0.3, tor: 0.1 });
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; c.viga(Math.cos(a) * 1.1, 0.25, Math.sin(a) * 1.1, 1.6, -a, -0.25, c.R.m, 0.2); }
    c.escombro(3, 3, 10); return c.fin(); },
  ruina_silvana_02: () => { const c = new Ruina(79, 'silvana'); // casa seta hundida
    redonda(c, 2.0, 1.8, 3.2, [[1.0, 1.0, 0, 1.8]]);
    for (const [x, z, s] of [[1.4, -1.0, 1.2], [-0.6, 1.0, 0.8]]) { c.bola(s, x, 0.3, z, c.R.seta, { sy: 0.35, tor: 0.15 }); c.bola(0.18, x + 0.3, 0.3 + s * 0.3, z, c.R.blanco, {}); }
    c.prisma(7, 0.45, 0.55, 1.6, -0.4, 0.8, -0.4, c.R.blanco, { tor: 0.1, rz: 0.12 }); c.escombro(3, 3, 14); return c.fin(); },
  ruina_silvana_03: () => { const c = new Ruina(83, 'silvana'); // muro curvo cubierto de raíces
    c.muro(c.curvo(0, 0, 2.4, -0.4, 3.6), u => 2.6 + Math.sin(u * 0.9) * 0.9, [[4.4, 1.1, 0, 2.1]]);
    for (let k = 0; k < 6; k++) { const a = -0.2 + k * 0.65; c.viga(Math.cos(a) * 2.7, 1.0 + c.r() * 1.2, Math.sin(a) * 2.7, 2.6, -a + Math.PI / 2, 1.2 + (c.r() - 0.5) * 0.5, c.R.m, 0.16); }
    c.hilera(1.2, -2.0, -0.6, 4); c.escombro(3.2, 3.2, 12); return c.fin(); },
};
for (const [k, f] of Object.entries(RUINAS)) PROCEDURALES[k] = f;
