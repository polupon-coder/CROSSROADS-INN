// Ruinas de cada raza, hechas como la casa en ruinas del reino: muros de sillares sueltos (cada bloque se ve),
// con la corona rota a distinta altura, huecos de puertas y ventanas, vigas caídas, escombro al pie y algo
// de musgo. Cada raza tiene su planta (rectangular, redonda, torre, arco, círculo de piedras), su piedra y sus
// restos propios (tejas, columnas, runas, estacas, pieles, engranajes, raíces).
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
  orca: { p: [0.42, 0.31, 0.25], po: [0.29, 0.2, 0.16], m: [0.2, 0.13, 0.08], b: [0.8, 0.55, 0.7], musgo: 0.03, rojo: [0.5, 0.12, 0.08], hueso: [0.8, 0.75, 0.62] },
  bestial: { p: [0.56, 0.51, 0.42], po: [0.4, 0.36, 0.3], m: [0.32, 0.22, 0.13], b: [0.75, 0.48, 0.65], musgo: 0.06, piel: [0.5, 0.35, 0.21], hueso: [0.84, 0.79, 0.66] },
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
  // ---------- orcos ----------
  ruina_orca: () => { const c = new Ruina(37, 'orca'); // choza redonda con estacas
    redonda(c, 2.3, 1.9, 0.8, [[0, 1.2, 0, 2]]);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + 0.3; if (c.r() < 0.25) continue; c.estaca(Math.cos(a) * 3.1, Math.sin(a) * 3.1, 1.4 + c.r() * 1.8, (c.r() - 0.5) * 0.4); }
    c.viga(0.4, 0.4, 0.3, 3.6, 0.5, 0.15); c.bola(0.3, -1.0, 2.2, -1.9, c.R.hueso, { sy: 1.2 });
    c.escombro(3.6, 3.6, 16); return c.fin(); },
  ruina_orca_02: () => { const c = new Ruina(41, 'orca'); // atalaya
    casaRect(c, 3.4, 3.4, 2.6, {}, { n: 0.5 });
    for (const [x, z, rz] of [[-1.6, -1.6, 0.12], [1.6, -1.6, -0.08], [1.6, 1.6, 0.25]]) c.caja(0.3, 5.2, 0.3, x, 2.6, z, c.R.m, { rz, tor: 0.05 });
    c.viga(0, 4.6, -1.6, 3.6, 0, 0.1); c.viga(0.4, 0.4, 2.6, 3.4, 0.3, 0.1); c.caja(0.05, 1.0, 1.2, 1.78, 3.5, 0.2, c.R.rojo, { rx: 0.2 }); // jirón de estandarte
    c.escombro(3.2, 3.2, 20); return c.fin(); },
  ruina_orca_03: () => { const c = new Ruina(43, 'orca'); // tótem de piedra roto
    c.muro(c.curvo(0, 0, 0.55, 0, 6.283), u => 2.6 + Math.sin(u * 3) * 0.6, [], { b: [0.7, 0.55, 0.5] });
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; c.estaca(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 1.2 + c.r(), (c.r() - 0.5) * 0.4, c.R.hueso); }
    c.hilera(0.8, 0.4, -0.5, 3); c.escombro(1.8, 1.8, 8); return c.fin(); },
  // ---------- bestiales ----------
  ruina_bestial: () => { const c = new Ruina(47, 'bestial'); // círculo de piedra seca con los palos de la tienda
    redonda(c, 2.3, 1.3, 2.0);
    for (const [a, inc] of [[0.4, 0.6], [2.2, 0.75], [4.1, 0.5]]) { const L = 4.2; c.viga(Math.cos(a) * 1.0, Math.sin(inc) * L / 2, Math.sin(a) * 1.0, L, -a, inc, c.R.m, 0.16); }
    c.caja(2.0, 0.06, 1.6, 0.6, 0.15, -0.8, c.R.piel, { ry: 0.5, rx: 0.1, tor: 0.2 }); c.escombro(3.2, 3.2, 14); return c.fin(); },
  ruina_bestial_02: () => { const c = new Ruina(53, 'bestial'); // menhir con cuernos
    c.muro(c.recto(-0.5, 0, 0.5, 0), () => 3.6, [], { b: [0.5, 0.7, 0.7] });
    for (const s of [-1, 1]) c.prisma(5, 0, 0.16, 1.3, s * 0.62, 3.75, 0, c.R.hueso, { rz: -s * 0.55 });
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; c.caja(0.5, 0.4, 0.5, Math.cos(a) * 1.4, 0.15, Math.sin(a) * 1.4, c.tono(0, 9), { ry: a, tor: 0.1 }); }
    c.escombro(1.6, 1.6, 6); return c.fin(); },
  ruina_bestial_03: () => { const c = new Ruina(59, 'bestial'); // campamento: corrales de piedra y hoguera
    for (const [x, z, rd] of [[-1.6, 0.6, 1.4], [1.8, -0.8, 1.2]]) c.muro(c.curvo(x, z, rd, 0.3, 5.6), u => 0.9 + Math.sin(u * 2) * 0.3);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; c.caja(0.35, 0.3, 0.35, 0.3 + Math.cos(a) * 0.6, 0.1, 2.2 + Math.sin(a) * 0.6, c.R.po, { ry: a }); }
    c.viga(0.3, 0.2, 2.2, 1.2, 0.4, 0, [0.12, 0.1, 0.08], 0.14); c.caja(1.6, 0.05, 1.2, -1.6, 0.95, 0.6, c.R.piel, { rx: 0.3, tor: 0.2 });
    c.estaca(3.0, 1.6, 1.8, 0.3, c.R.hueso); c.escombro(3.4, 3.0, 10); return c.fin(); },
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
