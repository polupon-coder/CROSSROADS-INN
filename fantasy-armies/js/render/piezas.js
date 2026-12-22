// Piezas de cada tropa a partir de su geometría (los modelos son una sola malla, sin esqueleto).
// Se voxeliza el modelo y se buscan sus partes:
//  · piernas: cortando por la cadera quedan dos bloques que tocan el suelo (cuatro en las monturas)
//  · brazo del arma y brazo contrario: lo que sobresale a cada lado del tronco y está unido al hombro,
//    con todo lo que empuña (la lanza entera hasta el suelo, la espada, el escudo, el arco o el bastón)
//  · cabeza y cola de la montura: delante de las patas delanteras y detrás de las traseras
//  · ruedas de las máquinas: discos verticales en los costados que tocan el suelo
//  · resto de la artillería (cañón, brazo, palas, virote, servidores): cajas por raza (ART_PIEZAS)
// Cada triángulo acaba entero en una pieza rígida (bloques por cambio de material, cortes cerrados con tapas)
// y cada vértice lleva el pivote sobre el que gira (cadera, hombro, cuello, eje de la rueda).
import * as THREE from 'three';

export const PZ = { CUERPO: 0, PIERNA_I: 1, PIERNA_D: 2, BRAZO_A: 3, BRAZO_E: 4, PATA_DI: 5, PATA_DD: 6, PATA_TI: 7, PATA_TD: 8, CABEZA: 9, COLA: 10, RUEDA: 11,
  ARMA: 12, PALA_I: 13, PALA_D: 14, PROYECTIL: 15, MANIVELA: 16, DOTACION: 17, CUERDA: 18 };

// Artillería: cada máquina entendida pieza a pieza, en coordenadas del modelo normalizadas por su altura
// (delante +z, arriba +y). Cada caja c = [x0, x1, y0, y1, z0, z1] reclama los triángulos cuyo centro cae
// dentro (la primera que coincide); luego cada cáscara de la malla (una pieza modelada aparte) va entera con
// la caja que tiene la mayor parte de su área, o se queda en el armazón. piv: articulación de la pieza.
//  plano [a, b]: solo por encima de y = a + b·z (un cañón inclinado);  fuera: cajas excluidas;  col: filtro de color;
//  grad [ux, uz, d0, L]: pieza flexible (palas del arco y su cuerda) con peso creciente desde el pivote
//  a lo largo de (ux, uz): se dobla en vez de girar rígida. Los servidores (DOTACION) pivotan en los pies.
// tipo: cómo se mueve el arma (ver movimientoTropa); eje: dirección del ánima (hacia la boca).
const S = (x0, x1, z0, z1, y1 = 1.1) => ({ p: 'DOTACION', c: [x0, x1, -0.05, y1, z0, z1], piv: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
export const ART_PIEZAS = {
  enanos: { tipo: 'canon', eje: [0, 0.08, 1], piezas: [
    { p: 'ARMA', c: [-0.15, 0.34, 0.44, 0.92, -0.38, 0.76], piv: [0.09, 0.53, 0.08] },
    { ...S(-1.2, -0.62, -0.7, -0.1), c: [-0.78, -0.58, 0.3, 1.05, -0.42, -0.12] }, // el atacador, con quien lo empuña
    S(0.38, 1.2, -0.3, 0.45), S(-0.64, -0.13, -0.62, -0.05), S(-1.2, -0.62, -0.7, -0.1)] },
  gnomos: { tipo: 'canon', eje: [0, 0.46, 0.89], piezas: [
    { p: 'MANIVELA', c: [-0.12, 0.02, 0.47, 0.74, -0.14, 0.16], piv: [-0.04, 0.59, 0] },
    { p: 'ARMA', c: [-0.12, 0.42, 0.53, 1.1, -0.26, 0.92], plano: [0.31, 0.52], fuera: [[0.26, 0.6, 0, 0.72, 0.44, 0.95]], piv: [0.18, 0.6, 0] },
    S(0.15, 0.62, 0.44, 0.95, 0.72), S(-0.62, -0.17, -0.95, -0.58), S(-0.36, 0.08, -0.62, -0.18)] },
  orcos: { tipo: 'trebuchet', piezas: [
    { p: 'ARMA', c: [-0.02, 0.24, 0.47, 1.08, -0.76, 0.8], fuera: [[-0.1, 0.03, 0, 2, -0.25, 0.35], [0.185, 0.3, 0, 2, -0.25, 0.35]], piv: [0.1, 0.71, 0.03] },
    S(0.28, 0.76, -0.76, -0.33), S(-0.7, -0.15, -0.22, 0.3), { ...S(-0.56, -0.12, 0.31, 0.8), giro: Math.PI, escala: 0.93 }] }, // el de brazos cruzados: mirando al frente y algo más bajo
  bestiales: { tipo: 'cuerno', eje: [0, 0, 1], piezas: [
    { p: 'ARMA', c: [-0.27, 0.27, 0.4, 1.06, -0.96, 0.56], fuera: [[0.09, 0.3, 0, 0.53, -0.76, -0.6], [-0.3, -0.09, 0, 0.53, -0.76, -0.6], [0.09, 0.3, 0, 0.53, -0.17, 0.05], [-0.3, -0.09, 0, 0.53, -0.17, 0.05]], piv: [0, 0.55, -0.1] },
    { p: 'CUERDA', c: [-0.6, 0.4, 0.2, 0.6, 0.3, 0.75], piv: [0, 0, 0], grad: [0, 1, 0.35, 0.35], voto: false },
    S(-0.1, 0.32, 0.6, 1.25), S(-0.55, -0.1, 0.6, 1.25), S(0.15, 0.62, -1.3, -0.68), S(-0.62, -0.15, -1.3, -0.68)] },
  silvanos: { tipo: 'arbol', piezas: [
    { p: 'ARMA', c: [-0.23, 0.43, 0.28, 1.12, -0.33, 0.35], piv: [0.1, 0.22, 0] },
    S(-0.86, -0.42, -0.46, 0.02), S(0.42, 0.84, -0.32, 0.1), S(-0.63, -0.24, 0, 0.36)] },
  humanos: { tipo: 'ballesta', piezas: [
    { p: 'PROYECTIL', c: [-0.35, -0.13, 0.5, 0.72, -0.4, 0.62], plano: [0.552, 0.155], piv: [-0.2, 0.6, 0.25] },
    { p: 'PROYECTIL', c: [-0.3, -0.1, 0.56, 0.76, 0.62, 0.98], piv: [-0.2, 0.6, 0.25] }, // la punta del virote
    { p: 'PALA_I', c: [-0.16, 0.46, 0.45, 0.8, 0.12, 0.64], col: 'pala', piv: [-0.19, 0.6, 0.49], grad: [1, 0, 0.05, 0.5], voto: false },
    { p: 'PALA_D', c: [-0.86, -0.22, 0.45, 0.8, 0.12, 0.64], col: 'pala', piv: [-0.19, 0.6, 0.49], grad: [-1, 0, 0.05, 0.55], voto: false },
    S(0.55, 0.86, -0.66, -0.08), S(0.1, 0.58, -0.3, 0.16), S(-0.42, 0.04, -0.96, -0.5)] },
  elfos: { tipo: 'ballesta', piezas: [
    { p: 'PALA_I', c: [0.3, 0.9, 0.45, 0.82, -0.42, 0.3], piv: [0.5, 0.62, 0.31], grad: [0.33, -0.94, 0.05, 0.6], voto: false },
    { p: 'PALA_D', c: [0.1, 0.8, 0.45, 0.82, 0.3, 1.0], piv: [0.5, 0.62, 0.31], grad: [-0.33, 0.94, 0.05, 0.6], voto: false },
    S(-0.48, 0.02, -1.0, -0.55), S(-0.2, 0.22, -0.5, -0.05), S(-0.82, -0.46, -0.46, 0.08)] },
};
const COLOR_ART = { // palas azules del arco y su cuerda clara (no la madera de la cureña)
  pala: (r, g, b) => b > r + 0.05 || (r > 0.7 && g > 0.62 && b > 0.45 && r - b < 0.35),
};


export function analizarPiezas(geo, H, cat, mapa, raza) {
  if (geo.userData.piezas) return geo.userData.piezas;
  const pos = geo.attributes.position, n = pos.count;
  geo.computeBoundingBox();
  const bb = geo.boundingBox, mn = bb.min.clone().divideScalar(H), mx = bb.max.clone().divideScalar(H);
  const res = Math.max(0.014, Math.max(mx.x - mn.x, mx.y - mn.y, mx.z - mn.z) / 90);
  const ox = mn.x - res, oy = mn.y - res, oz = mn.z - res;
  const NX = Math.ceil((mx.x - mn.x) / res) + 3, NY = Math.ceil((mx.y - mn.y) / res) + 3, NZ = Math.ceil((mx.z - mn.z) / res) + 3;
  const N = NX * NY * NZ, vox = new Uint8Array(N);
  const id = (i, j, k) => (k * NY + j) * NX + i;
  const vi = x => Math.floor((x - ox) / res), vj = y => Math.floor((y - oy) / res), vk = z => Math.floor((z - oz) / res);
  const X = c => c % NX, Y = c => Math.floor(c / NX) % NY, Z = c => Math.floor(c / (NX * NY));
  const xs = c => ox + (X(c) + 0.5) * res, ys = c => oy + (Y(c) + 0.5) * res, zs = c => oz + (Z(c) + 0.5) * res;
  // --- voxelizar: muestras sobre cada triángulo
  const ix = geo.index ? geo.index.array : null, nt = (ix ? ix.length : n) / 3;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < nt; t++) {
    a.fromBufferAttribute(pos, ix ? ix[t * 3] : t * 3).divideScalar(H); b.fromBufferAttribute(pos, ix ? ix[t * 3 + 1] : t * 3 + 1).divideScalar(H); c.fromBufferAttribute(pos, ix ? ix[t * 3 + 2] : t * 3 + 2).divideScalar(H);
    const m = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (res * 0.6)));
    for (let s = 0; s <= m; s++) for (let r = 0; r <= m - s; r++) {
      const u = s / m, v = r / m, w = 1 - u - v;
      vox[id(vi(a.x * w + b.x * u + c.x * v), vj(a.y * w + b.y * u + c.y * v), vk(a.z * w + b.z * u + c.z * v))] = 1;
    }
  }
  // rellenar el interior: todo lo que no se alcanza desde fuera es macizo
  { const fuera = new Uint8Array(N), cola = new Int32Array(N); let h = 0, t = 0;
    const sem = q => { if (!vox[q] && !fuera[q]) { fuera[q] = 1; cola[t++] = q; } };
    for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) { sem(id(0, j, k)); sem(id(NX - 1, j, k)); }
    for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { sem(id(i, 0, k)); sem(id(i, NY - 1, k)); }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { sem(id(i, j, 0)); sem(id(i, j, NZ - 1)); }
    while (h < t) { const q = cola[h++], i = q % NX, j = Math.floor(q / NX) % NY, k = Math.floor(q / (NX * NY));
      if (i > 0) sem(q - 1); if (i < NX - 1) sem(q + 1); if (j > 0) sem(q - NX); if (j < NY - 1) sem(q + NX); if (k > 0) sem(q - NX * NY); if (k < NZ - 1) sem(q + NX * NY); }
    for (let q = 0; q < N; q++) if (!fuera[q]) vox[q] = 1; }
  const vVox = new Int32Array(n);
  for (let i = 0; i < n; i++) vVox[i] = id(vi(pos.getX(i) / H), vj(pos.getY(i) / H), vk(pos.getZ(i) / H));
  const ocup = []; for (let q = 0; q < N; q++) if (vox[q]) ocup.push(q);
  const mediana = (arr) => { const s = arr.slice().sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : 0; };

  // componentes conexas de un conjunto de vóxeles (6 vecinos)
  const VEC = [1, -1, NX, -NX, NX * NY, -NX * NY];
  function componentes(mask) {
    const lab = new Int32Array(N).fill(-1), comps = [], cola = new Int32Array(N);
    for (const s of ocup) {
      if (!mask[s] || lab[s] >= 0) continue;
      const L = comps.length, o = { n: 0, celdas: [], minY: 1e9, maxY: -1e9, sx: 0, sz: 0 };
      let h = 0, tl = 0; cola[tl++] = s; lab[s] = L;
      while (h < tl) {
        const q = cola[h++]; o.celdas.push(q); o.n++; const y = ys(q); o.minY = Math.min(o.minY, y); o.maxY = Math.max(o.maxY, y); o.sx += xs(q); o.sz += zs(q);
        for (const d of VEC) { const r = q + d; if (r >= 0 && r < N && mask[r] && lab[r] < 0) { lab[r] = L; cola[tl++] = r; } }
      }
      o.cx = o.sx / o.n; o.cz = o.sz / o.n; comps.push(o);
    }
    return { lab, comps };
  }

  const pieza = new Uint8Array(N), peso = new Float32Array(N), piv = new Map(); // pivote por pieza
  const pivVox = new Int32Array(N).fill(-1), pivotes = []; // pivote propio por vóxel (ruedas, patas)
  const yMax = mx.y;
  const montura = cat === 'caballeria' || (cat === 'general' && (mx.z - mn.z) > 0.8);
  const info = { tipo: cat === 'artilleria' ? 'maquina' : montura ? 'montura' : cat === 'colosos' ? 'coloso' : 'humano', ruedas: 0, piernas: 0, brazos: 0 };

  // perfil de área por altura (para hallar la silla de la montura)
  const area = new Float32Array(NY); for (const q of ocup) area[Y(q)]++;

  // ---- piernas / patas: corte por la cadera
  function piernas(nPiernas, y0, y1, excl) {
    let mejor = null;
    const xsT = []; for (const q of ocup) { const y = ys(q); if (y > 0.4 && y < 0.65) xsT.push(xs(q)); } const cxT = mediana(xsT);
    for (let yc = y1; yc >= y0; yc -= res) {
      const mask = new Uint8Array(N); let tot = 0;
      for (const q of ocup) if (ys(q) < yc && !excl[q]) { mask[q] = 1; tot++; }
      const { comps } = componentes(mask);
      const grueso = o => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of o.celdas) { if (ys(q) > mn.y + 0.08) continue; const x = xs(q), z = zs(q); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return x1 - x0 > 0.06 && z1 - z0 > 0.06; }; // un asta no es una pierna
      let suelo = comps.filter(o => o.minY < mn.y + 0.05 && o.n > tot * (nPiernas === 2 ? 0.08 : 0.04) && o.maxY > yc - res * 1.5 && (nPiernas !== 2 || (grueso(o) && (info.tipo === 'coloso' || Math.abs(o.cx - cxT) < 0.24))));
      if (nPiernas === 2) { // las dos más cercanas al tronco, una a cada lado (no la cabeza de un martillo apoyado en el suelo)
        const iz = suelo.filter(o => o.cx < cxT).sort((p, q) => (cxT - p.cx) - (cxT - q.cx))[0], de = suelo.filter(o => o.cx >= cxT).sort((p, q) => (p.cx - cxT) - (q.cx - cxT))[0];
        if (!iz || !de || de.cx - iz.cx < 0.06 || Math.min(iz.n, de.n) < Math.max(iz.n, de.n) * 0.3 || iz.n < tot * 0.12 * 0.5 || de.n < tot * 0.12 * 0.5) continue; suelo = [iz, de];
      } else suelo = suelo.sort((p, q) => q.n - p.n).slice(0, nPiernas);
      if (suelo.length < nPiernas) continue;
      mejor = { yc, comps: suelo }; break;
    }
    return mejor;
  }
  function marcarPierna(o, idp, yc, cx) {
    // en cada altura, solo el trozo principal (no el asta o la hoja que pasa junto a la pierna)
    { const porJ = new Map(); for (const q of o.celdas) { const j = Y(q); if (!porJ.has(j)) porJ.set(j, []); porJ.get(j).push(q); }
      const fuera = new Set();
      for (const cel of porJ.values()) {
        const en = new Set(cel), vis = new Set(), grupos = [];
        for (const q of cel) { if (vis.has(q)) continue; const g = [], st = [q]; vis.add(q);
          while (st.length) { const a = st.pop(); g.push(a); for (const d of [1, -1, NX * NY, -NX * NY]) { const b = a + d; if (en.has(b) && !vis.has(b)) { vis.add(b); st.push(b); } } }
          grupos.push(g); }
        grupos.sort((a, b) => b.length - a.length);
        for (const g of grupos.slice(1)) if (g.length < grupos[0].length * 0.5) for (const q of g) fuera.add(q);
      }
      if (fuera.size) o = { ...o, celdas: o.celdas.filter(q => !fuera.has(q)) };
    }
    // arqueros elfos: el bajo de la túnica que roza la pierna se queda en el cuerpo: por encima del tobillo, lo que se aparta
    // mucho del eje de la espinilla no es pierna (si no, el faldón entero se balancea con el paso)
    if (raza === 'elfos' && cat === 'arqueros') {
      let ex = 0, ez = 0, en = 0; for (const q of o.celdas) { const y = ys(q); if (y > mn.y + 0.07 && y < mn.y + 0.13) { ex += xs(q); ez += zs(q); en++; } }
      if (en > 8) { ex /= en; ez /= en; const fuera = new Set();
        for (const q of o.celdas) if (ys(q) > mn.y + 0.09 && Math.hypot(xs(q) - ex, zs(q) - ez) > 0.1) fuera.add(q);
        if (fuera.size && fuera.size < o.celdas.length * 0.45) { o = { ...o, celdas: o.celdas.filter(q => !fuera.has(q)) }; info.faldon = (info.faldon || 0) + fuera.size; } }
    }
    // pivote: centro de la sección superior
    let sx = 0, sz = 0, k = 0; for (const q of o.celdas) if (ys(q) > yc - res * 2) { sx += xs(q); sz += zs(q); k++; }
    const p = [k ? sx / k : o.cx, yc, k ? sz / k : o.cz]; const pi = pivotes.push(p) - 1;
    for (const q of o.celdas) { pieza[q] = idp; peso[q] = 1; pivVox[q] = pi; }
    // transición por encima del corte: el muslo se dobla con suavidad hacia la cadera
    const lado = Math.sign(p[0] - cx);
    for (const q of ocup) { const y = ys(q); if (y >= yc && y < yc + res * 4 && !pieza[q] && Math.sign(xs(q) - cx) === lado && Math.abs(zs(q) - p[2]) < 0.12 && Math.abs(xs(q) - p[0]) < 0.12) { pieza[q] = idp; peso[q] = 1 - (y - yc) / (res * 4.5); pivVox[q] = pi; } }
    return p;
  }

  // ---- brazos: lo que sobresale a cada lado del tronco unido al hombro
  function brazos(yCin0, yCin1, yBr0, yBr1, ySuelo, excl) {
    const xsC = [], zsC = []; for (const q of ocup) { const y = ys(q); if (y > yCin0 && y < yBr1 && !excl[q]) { xsC.push(xs(q)); zsC.push(zs(q)); } }
    const cx = mediana(xsC), cz = mediana(zsC);
    // semiancho del tronco a la altura de la cintura: tramo continuo alrededor del centro en cada fila
    const anchos = [[], []];
    for (let j = vj(yCin0); j <= vj(yCin1); j++) for (let k = 0; k < NZ; k++) {
      const i0 = vi(cx); if (!vox[id(i0, j, k)]) continue;
      let iL = i0, iR = i0; while (iL > 0 && vox[id(iL - 1, j, k)]) iL--; while (iR < NX - 1 && vox[id(iR + 1, j, k)]) iR++;
      anchos[0].push(cx - (ox + iL * res)); anchos[1].push(ox + (iR + 1) * res - cx);
    }
    if (!anchos[0].length) return null;
    const pct = (arr, f) => { const v = arr.slice().sort((p, q) => p - q); return v[Math.min(v.length - 1, Math.floor(v.length * f))]; };
    const aL = Math.min(0.26, pct(anchos[0], 0.85)), aR = Math.min(0.26, pct(anchos[1], 0.85));
    const frentes = [];
    for (let j = vj(yCin0); j <= vj(yCin1); j++) for (let i = vi(cx - 0.05); i <= vi(cx + 0.05); i++) {
      const k0 = vk(cz); if (!vox[id(i, j, k0)]) continue; let kF = k0; while (kF < NZ - 1 && vox[id(i, j, kF + 1)]) kF++; frentes.push(oz + (kF + 1) * res - cz);
    }
    const dF = frentes.length ? Math.min(0.3, frentes.sort((p, q) => p - q)[Math.floor(frentes.length * 0.85)]) : 0.15;
    const out = { cx, cz };
    for (const [lado, aa, idb] of [[-1, aL, PZ.BRAZO_A], [1, aR, PZ.BRAZO_E]]) {
      const mask = new Uint8Array(N);
      const libre = q => !pieza[q] || ((pieza[q] === PZ.PIERNA_I || pieza[q] === PZ.PIERNA_D) && Math.hypot(xs(q) - pivotes[pivVox[q]][0], zs(q) - pivotes[pivVox[q]][2]) > 0.11); // lo que empuña junto a la pierna
      for (const q of ocup) if (!excl[q] && libre(q) && ys(q) > ySuelo && ((xs(q) - cx) * lado > aa + res || (zs(q) - cz > dF + res * 2 && (xs(q) - cx) * lado > 0.02)) && (info.tipo === 'coloso' || zs(q) > cz - 0.1)) mask[q] = 1; // lo de detrás (capa, carcaj) no es del brazo
      // por debajo de la cintura, las telas que cuelgan a los lados (túnica, capa) no son del brazo: su sección es larga de delante atrás
      for (let j = 0; j < (info.tipo === 'coloso' ? vj(yCin0) : NY); j++) {
        const lim = j < vj(yCin0) ? 0.15 : 0.26; // arriba solo las capas (muy hondas)
        const vis = new Uint8Array(NX * NZ);
        for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
          if (!mask[id(i, j, k)] || vis[k * NX + i]) continue;
          const cel = [], cola = [[i, k]]; vis[k * NX + i] = 1; let k0 = k, k1 = k;
          while (cola.length) { const [a, b] = cola.pop(); cel.push(id(a, j, b)); k0 = Math.min(k0, b); k1 = Math.max(k1, b);
            for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a2 = a + da, b2 = b + db; if (a2 >= 0 && b2 >= 0 && a2 < NX && b2 < NZ && !vis[b2 * NX + a2] && mask[id(a2, j, b2)]) { vis[b2 * NX + a2] = 1; cola.push([a2, b2]); } } }
          if ((k1 - k0 + 1) * res > lim) for (const q of cel) if (Math.abs(xs(q) - cx) < aa + 0.07) mask[q] = 0; // lo más exterior (el asta) se queda
        }
      }
      const { comps } = componentes(mask);
      const enHombro = comps.filter(o => o.celdas.some(q => { const y = ys(q); return y > yBr0 && y < yBr1 && Math.abs(xs(q) - cx) < aa + res * 3.5; })).sort((a, b) => b.n - a.n);
      // el brazo es el bloque mayor pegado al hombro; los sueltos (flecos, hojas del faldón) no; un asta larga empuñada junto al cuerpo, sí
      const brazo = comps.filter(o => o === enHombro[0] || (o.maxY - o.minY > 0.45 && o.n > 30));
      if (!brazo.length) continue;
      // un asta (bastón, lanza) se sigue hacia abajo hasta el suelo aunque roce la túnica
      let esAsta = () => false, cercaAsta = q => esAsta(q);
      { const sel = new Set(); for (const o of brazo) for (const q of o.celdas) sel.add(q);
        // columnas del asta: las que recorren en vertical más de media altura
        const ysCol = new Map(); for (const q of sel) { const c = Z(q) * NX + X(q); if (!ysCol.has(c)) ysCol.set(c, new Set()); ysCol.get(c).add(Y(q)); }
        const asta = new Set();
        for (const c of ysCol.keys()) { const u = new Set(); for (let di = -1; di <= 1; di++) for (let dk = -1; dk <= 1; dk++) { const v = ysCol.get(c + dk * NX + di); if (v) for (const y of v) u.add(y); } if (u.size * res > 0.55) asta.add(c); }
        esAsta = q => asta.has(Z(q) * NX + X(q));
        const colsA = [...asta].map(c => [ox + ((c % NX) + 0.5) * res, oz + (Math.floor(c / NX) + 0.5) * res]);
        if (info.tipo !== 'coloso') cercaAsta = q => { const x = xs(q), z = zs(q); for (const [a, b] of colsA) if (Math.hypot(x - a, z - b) < 0.12) return true; return false; }; // banderín, guarda
        if (cat === 'arcanistas') for (const q of [...sel]) if (Y(q) < vj(yCin0) && !esAsta(q)) sel.delete(q); // en los magos, por debajo de la cintura solo el bastón
        let jMin = NY; for (const q of sel) jMin = Math.min(jMin, Y(q));
        // la huella del asta en su sección más baja (si es fina) baja en vertical hasta el suelo
        const fila = [...sel].filter(q => Y(q) === jMin && esAsta(q));
        if (fila.length && fila.length < 14) {
          const huella = new Set(); for (const q of fila) for (let di = -2; di <= 2; di++) for (let dk = -2; dk <= 2; dk++) huella.add((Z(q) + dk) * NX + X(q) + di);
          for (let j = jMin - 1; j >= 0; j--) { let hay = false; for (const h of huella) { const r = (Math.floor(h / NX) * NY + j) * NX + (h % NX); if (r >= 0 && r < N && vox[r] && !excl[r]) { sel.add(r); hay = true; } } if (!hay) break; }
        }
        // el asta entera: su sección completa aunque una mitad quede detrás del cuerpo
        for (const q of [...sel]) if (esAsta(q)) for (let dk = -3; dk <= 3; dk++) for (let di = -2; di <= 2; di++) { const r = q + dk * NX * NY + di; if (r >= 0 && r < N && vox[r] && !pieza[r] && !excl[r] && Y(r) === Y(q)) sel.add(r); }
        brazo.length = 0; brazo.push({ celdas: [...sel] });
      }
      // hombro: lo más alto del brazo pegado al tronco
      let yS = -1, sz = 0, k = 0;
      let sx = 0; for (const o of brazo) for (const q of o.celdas) if (!cercaAsta(q) && Math.abs(xs(q) - cx) < aa + res * 3.5 && ys(q) < yBr1 + 0.04 && (info.tipo !== 'montura' || Math.abs(zs(q) - cz) < 0.14)) { yS = Math.max(yS, ys(q)); sz += zs(q); sx += xs(q); k++; }
      if (k && yS < yBr0 + (yBr1 - yBr0) * 0.45) { let at = 0, tt = 0; for (const o of brazo) for (const q of o.celdas) { tt++; if (zs(q) < cz) at++; } if (at > tt * 0.5) continue; } // no llega al hombro: es una capa o un faldón, no un brazo
      yS = Math.min(Math.max(yS - 0.06, yBr0 + 0.08), yBr1 - 0.04); // la articulación, algo por debajo de la hombrera
      { let mY = 1e9, MY = -1e9, nn = 0; for (const o of brazo) for (const q of o.celdas) { nn++; mY = Math.min(mY, ys(q)); MY = Math.max(MY, ys(q)); } if (mY > yBr1 - 0.04 || (cat === 'arqueros' && mY > yBr0 + (yBr1 - yBr0) * 0.5 && !brazo.some(o => o.celdas.some(esAsta))) || (info.tipo === 'humano' && (nn < 100 || MY - mY < 0.12) && !brazo.some(o => o.celdas.some(esAsta)))) continue; } // solo una punta de lanza o un trozo suelto
      let p;
      if (k < 40 && (info.tipo === 'montura' || cat === 'lanceros')) { // no llega al hombro (lo empuñado sin el brazo): gira en la mano, por el extremo bajo de lo que no es asta
        let mY = 1e9; const cel = []; for (const o of brazo) for (const q of o.celdas) if (!esAsta(q) && ys(q) > yCin0 - 0.25) { cel.push(q); mY = Math.min(mY, ys(q)); } // la mano, no el regatón del suelo
        if (!cel.length) for (const o of brazo) for (const q of o.celdas) { cel.push(q); mY = Math.min(mY, ys(q)); }
        let gx = 0, gy = 0, gz = 0, g = 0; for (const q of cel) if (ys(q) < mY + res * 3) { gx += xs(q); gy += ys(q); gz += zs(q); g++; }
        p = [gx / g, gy / g, gz / g, -1]; // w < 0: giro corto de muñeca
      } else p = [k ? sx / k : cx + lado * aa, k ? yS : yBr1 - 0.08, k ? sz / k : cz]; const pi = pivotes.push(p) - 1;
      const cola = [];
      for (const o of brazo) for (const q of o.celdas) {
        if (info.tipo === 'coloso' && ys(q) > yS + 0.05 && Math.abs(xs(q) - cx) < aa + 0.1) continue; // cuernos y hombreras junto a la cabeza se quedan
        pieza[q] = idb; peso[q] = 1; pivVox[q] = pi; cola.push(q);
      }
      // la unión con el hombro se dobla: el peso baja dentro del tronco en unos vóxeles
      let frente = cola, d = 0;
      while (frente.length && d < 3) {
        d++; const sig = [];
        for (const q of frente) for (const dd of VEC) { const r = q + dd; if (r >= 0 && r < N && vox[r] && !pieza[r] && !excl[r] && ys(r) > yBr0 - 0.05 && Math.hypot(xs(r) - p[0], ys(r) - p[1], zs(r) - p[2]) < 0.13) { pieza[r] = idb; peso[r] = 1 - d / 4; pivVox[r] = pi; sig.push(r); } }
        frente = sig;
      }
      info.brazos++; out[idb] = p;
    }
    return out;
  }

  const excl = new Uint8Array(N);
  if (info.tipo === 'maquina') {
    // ---- ruedas: en cada loncha vertical (eje x) se buscan discos que tocan el suelo
    const cand = [], occ = (i, y, z) => { const j = vj(y), k = vk(z); return j >= 0 && k >= 0 && j < NY && k < NZ && vox[id(i, j, k)]; };
    const NA = 36, cs = [], sn = []; for (let t = 0; t < NA; t++) { cs.push(Math.cos(t / NA * 6.283)); sn.push(Math.sin(t / NA * 6.283)); }
    for (let i = 1; i < NX - 1; i++) {
      let mejor = [];
      for (let r = 0.05; r <= 0.3; r += res) {
        const yc = mn.y + r;
        for (let k = 0; k < NZ; k++) {
          const zc = oz + (k + 0.5) * res;
          if (!occ(i, yc + r - res, zc) || !occ(i, mn.y + res * 0.5, zc)) continue; // arriba y abajo del disco
          let borde = 0, fuera = 0, nf = 0;
          for (let t = 0; t < NA; t++) {
            if (occ(i, yc + sn[t] * (r - res * 0.6), zc + cs[t] * (r - res * 0.6))) borde++;
            if (sn[t] > -0.5) { nf++; if (!occ(i, yc + sn[t] * (r + res * 1.6), zc + cs[t] * (r + res * 1.6))) fuera++; }
          }
          const p = borde / NA, q = fuera / nf;
          const encima = [1.6, 2.6, 3.6].filter(e => occ(i, yc + r + res * e, zc)).length; // sobre una bota sigue la pierna
          if (p > 0.8 && q > 0.62 && encima < 2) mejor.push({ i, y: yc, z: zc, r, sc: p + q + r * 2 });
        }
      }
      // en cada loncha, el mejor disco de cada zona
      mejor.sort((u, v) => v.sc - u.sc);
      const elegidos = []; for (const w of mejor) if (!elegidos.some(e => Math.abs(e.z - w.z) < e.r + w.r * 0.5)) elegidos.push(w);
      cand.push(...elegidos);
    }
    const ruedas = [];
    for (const w of cand) {
      const g = ruedas.find(o => o.i1 >= w.i - 2 && Math.abs(o.z - w.z) < 0.06 && Math.abs(o.r - w.r) < 0.25 * w.r);
      if (g) { g.i1 = w.i; g.n++; g.y = (g.y * (g.n - 1) + w.y) / g.n; g.z = (g.z * (g.n - 1) + w.z) / g.n; g.r = Math.max(g.r, w.r); }
      else ruedas.push({ i0: w.i, i1: w.i, n: 1, y: w.y, z: w.z, r: w.r });
    }
    for (const w of ruedas) {
      const grosor = (w.i1 - w.i0 + 1) * res;
      if (w.n < 2 || grosor > w.r * 0.8 || w.r < 0.09) continue; // las ruedas son finas; unas botas vistas de lado, no
      const x0 = ox + (w.i0 - 1) * res, x1 = ox + (w.i1 + 2) * res, p = [(x0 + x1) / 2, w.y, w.z, w.r]; const pi = pivotes.push(p) - 1;
      w.x0 = x0; w.x1 = x1; w.pi = pi; info.ruedas++;
    }
    info.listaRuedas = ruedas.filter(w => w.pi !== undefined);
  } else if (info.tipo === 'montura') {
    // silla: donde el área por altura cae tras el cuerpo de la montura
    let jMax = 0; for (let j = 0; j < NY; j++) if (area[j] > area[jMax]) jMax = j;
    let jS = jMax; while (jS < NY - 1 && area[jS] > area[jMax] * 0.45) jS++;
    const ySilla = oy + jS * res;
    const pat = piernas(4, mn.y + 0.06, Math.min(ySilla - 0.08, mn.y + 0.5), excl);
    if (pat) {
      const zm = mediana(pat.comps.map(o => o.cz)), xm = mediana(pat.comps.map(o => o.cx));
      const del = pat.comps.filter(o => o.cz >= zm).length === 2 ? pat.comps.filter(o => o.cz >= zm) : pat.comps.slice().sort((p, q) => q.cz - p.cz).slice(0, 2);
      const tra = pat.comps.filter(o => !del.includes(o));
      let zF = -1e9, zB = 1e9;
      // izquierda y derecha dentro de cada par (dos patas no pueden ser la misma)
      const lados = par => par.slice().sort((p, q) => p.cx - q.cx);
      lados(del).forEach((o, k) => { const p = marcarPierna(o, k ? PZ.PATA_DD : PZ.PATA_DI, pat.yc, xm); zF = Math.max(zF, p[2]); });
      lados(tra).forEach((o, k) => { const p = marcarPierna(o, k ? PZ.PATA_TD : PZ.PATA_TI, pat.yc, xm); zB = Math.min(zB, p[2]); });
      info.piernas = 4;
      // cabeza y cuello: delante de las patas delanteras, por debajo de la silla y del jinete
      const zC0 = zF + 0.05, zC1 = zF + 0.15;
      let yCb = 0, kC = 0; for (const q of ocup) { const z = zs(q); if (z > zC0 - res && z < zC0 + res && ys(q) > pat.yc) { yCb += ys(q); kC++; } }
      const pC = [xm, kC ? yCb / kC : ySilla, zC0]; const piC = pivotes.push(pC) - 1;
      { const mC = new Uint8Array(N); for (const q of ocup) { if (zs(q) > zC0 && !pieza[q] && ys(q) > pat.yc - 0.1) mC[q] = 1; }
        for (const o of componentes(mC).comps) { if (o.minY > ySilla - 0.02) continue; // lo suelto por arriba (la hoja del jinete) no es la cabeza
          for (const q of o.celdas) { pieza[q] = PZ.CABEZA; peso[q] = Math.min(1, (zs(q) - zC0) / (zC1 - zC0)); pivVox[q] = piC; } } }
      // cola: detrás de las patas traseras
      const zT = zB - 0.06; let yT = -1; for (const q of ocup) { const z = zs(q); if (z < zT + res && z > zT - res) yT = Math.max(yT, ys(q)); }
      const pT = [xm, yT - 0.03, zT]; const piT = pivotes.push(pT) - 1;
      for (const q of ocup) { const z = zs(q); if (z < zT && !pieza[q] && ys(q) > pat.yc - 0.2) { pieza[q] = PZ.COLA; peso[q] = Math.min(1, (zT - z) / 0.08); pivVox[q] = piT; } }
      for (const q of ocup) if (ys(q) < ySilla) excl[q] = 1; // el jinete empieza en la silla
    }
    brazos(ySilla + 0.06, ySilla + 0.1, ySilla + 0.08, Math.min(yMax, ySilla + 0.26), ySilla, excl);
    info.ySilla = +ySilla.toFixed(3);
  } else {
    // humanos, arqueros, magos y colosos: brazos primero (lo empuñado puede llegar al suelo), luego piernas
    const col = info.tipo === 'coloso';
    const pie = piernas(2, 0.12, col ? 0.4 : 0.38, excl);
    if (pie) { const cx = (pie.comps[0].cx + pie.comps[1].cx) / 2; for (const o of pie.comps) marcarPierna(o, o.cx < cx ? PZ.PIERNA_I : PZ.PIERNA_D, pie.yc, cx); info.piernas = 2; }
    brazos(0.4, col ? 0.48 : 0.47, col ? 0.35 : 0.42, col ? 0.85 : 0.78, mn.y - 1, excl);
  }

  // ---- atributos por vértice
  const aPieza = new Float32Array(n * 2), aPiv = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    let q = vVox[i], pz = pieza[q], w = peso[q], pi = pivVox[q];
    if (info.tipo === 'maquina') {
      const x = pos.getX(i) / H, y = pos.getY(i) / H, z = pos.getZ(i) / H;
      for (const r of info.listaRuedas) if (x >= r.x0 && x <= r.x1 && Math.hypot(y - r.y, z - r.z) < r.r + res) { pz = PZ.RUEDA; w = 1; pi = r.pi; }
    }
    aPieza[i * 2] = pz; aPieza[i * 2 + 1] = pz ? w : 0;
    if (pz && pi >= 0) { const p = pivotes[pi]; aPiv[i * 4] = p[0] * H; aPiv[i * 4 + 1] = p[1] * H; aPiv[i * 4 + 2] = p[2] * H; aPiv[i * 4 + 3] = (p[3] || 0) * H; }
  }
  delete info.listaRuedas;
  // ---- triángulos entre dos piezas lejos de la articulación (la mano apoyada en la cadera, el puño junto a la
  // rodilla, la punta del bastón en la túnica): se van enteros con una de las dos, duplicando sus vértices,
  // para que al moverse no se estiren en hilos. Junto a la articulación se dejan suaves (la malla se dobla).
  const iArr = geo.index ? Array.from(geo.index.array) : Array.from({ length: n }, (_, i) => i);
  // dueño de cada triángulo (pieza dominante con peso medio >= 0.5, si no el cuerpo)
  const NT = iArr.length / 3, dueno = new Uint8Array(NT), domT = new Uint8Array(NT), areaT = new Float32Array(NT);
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
  for (let t = 0; t < NT; t++) {
    const v = [iArr[t * 3], iArr[t * 3 + 1], iArr[t * 3 + 2]], suma = {};
    for (const i of v) if (aPieza[i * 2]) suma[aPieza[i * 2]] = (suma[aPieza[i * 2]] || 0) + aPieza[i * 2 + 1];
    const P = +(Object.keys(suma).sort((a, b) => suma[b] - suma[a])[0] || 0); domT[t] = P; dueno[t] = P && suma[P] / 3 >= 0.5 ? P : 0;
    va.fromBufferAttribute(pos, v[0]); vb.fromBufferAttribute(pos, v[1]); vc.fromBufferAttribute(pos, v[2]); areaT[t] = vb.sub(va).cross(vc.sub(va)).length() / 2;
  }
  // vecinos por arista (vértices soldados por posición)
  const sold = new Int32Array(n), cl = new Map();
  for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 4e3 / H) + ',' + Math.round(pos.getY(i) * 4e3 / H) + ',' + Math.round(pos.getZ(i) * 4e3 / H); let o = cl.get(k); if (o === undefined) cl.set(k, o = i); sold[i] = o; }
  const aris = new Map(), vec = Array.from({ length: NT }, () => []);
  for (let t = 0; t < NT; t++) for (let e = 0; e < 3; e++) {
    let a = sold[iArr[t * 3 + e]], b = sold[iArr[t * 3 + (e + 1) % 3]]; if (a > b) [a, b] = [b, a];
    const k = a * 4194304 + b, o = aris.get(k); if (o === undefined) aris.set(k, t); else { vec[t].push(o); vec[o].push(t); }
  }
  // componentes de triángulos del mismo dueño: las pequeñas (esquirlas de hombrera, hojas, pinchos) se funden
  // con lo que las rodea, para que no se arranquen al mover la pieza
  const forz = new Int16Array(NT).fill(-1); const refF = new Int32Array(NT).fill(-1);
  for (let pasada = 0; pasada < 2; pasada++) {
    const comp = new Int32Array(NT).fill(-1), comps = [];
    for (let t0 = 0; t0 < NT; t0++) {
      if (comp[t0] >= 0) continue; const d = dueno[t0], pila = [t0], lista = [], borde = {}; comp[t0] = comps.length; let area = 0;
      while (pila.length) { const t = pila.pop(); lista.push(t); area += areaT[t]; for (const u of vec[t]) { if (dueno[u] === d) { if (comp[u] < 0) { comp[u] = comps.length; pila.push(u); } } else borde[dueno[u]] = (borde[dueno[u]] || 0) + 1; } }
      comps.push({ d, lista, area, borde });
    }
    const mayor = {}; for (const c of comps) mayor[c.d] = Math.max(mayor[c.d] || 0, c.area);
    for (const c of comps) {
      if (pasada === 0 && c.d === 0 && !Object.keys(c.borde).length && c.area < mayor[0] * 0.02) { // isla suelta y fina (punta de hoja): la pieza de los vóxeles de alrededor
        const cuenta = {};
        for (const t of c.lista) for (let e = 0; e < 3; e++) { const q = vVox[iArr[t * 3 + e]], i0 = X(q), j0 = Y(q), k0 = Z(q);
          for (let dk = -2; dk <= 2; dk++) for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = i0 + di, j = j0 + dj, kk = k0 + dk; if (i < 0 || j < 0 || kk < 0 || i >= NX || j >= NY || kk >= NZ) continue; const r = id(i, j, kk); if (vox[r]) { const pz = peso[r] >= 0.5 ? pieza[r] : 0; cuenta[pz] = (cuenta[pz] || 0) + 1; } } }
        const nd = +(Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a])[0] || 0);
        if (nd && nd !== PZ.RUEDA) { let ref = -1; for (let i = 0; i < n; i++) if (aPieza[i * 2] === nd && aPieza[i * 2 + 1] >= 0.99) { ref = i; break; } if (ref >= 0) for (const t of c.lista) { dueno[t] = nd; forz[t] = nd; refF[t] = ref; } }
        continue;
      }
      if (c.area >= mayor[c.d] * (c.d ? 0.12 : 0.02) || !Object.keys(c.borde).length || c.d === PZ.RUEDA) continue;
      const nd = +Object.keys(c.borde).sort((a, b) => c.borde[b] - c.borde[a])[0];
      let rv = -1; if (nd) for (const t of c.lista) { for (const u of vec[t]) if (dueno[u] === nd) for (let e = 0; e < 3; e++) { const j = iArr[u * 3 + e]; if (aPieza[j * 2] === nd) { rv = j; break; } } if (rv >= 0) break; }
      if (nd && rv < 0) continue;
      for (const t of c.lista) { dueno[t] = nd; forz[t] = nd; refF[t] = rv; }
    }
  }
  let nForz = 0; for (let t = 0; t < NT; t++) if (forz[t] >= 0) nForz++; info.forzados = nForz;

  // ---- bloques rígidos: cada triángulo pertenece entero a una sola pieza, sin pesos degradados (no se estira
  // ni se rasga). Las fronteras siguen los cambios de material de la textura: un parche del mismo color
  // (manga, hombrera, bota, escudo) va entero con la pieza que tiene casi todo, y cada corte se cierra con
  // tapas para que al girar la pieza no se vea el hueco. Las caras negras que quedaban ocultas junto a los
  // cortes toman el color de su pieza.
  const tex = leerTextura(mapa), uvA = geo.attributes.uv;
  const colT = new Float32Array(NT * 3), lumT = new Float32Array(NT);
  const col = (u, v, o, k) => { const S = tex.S, x = Math.min(S - 1, Math.floor((u - Math.floor(u)) * S)), y = Math.min(S - 1, Math.floor((v - Math.floor(v)) * S)), q = (y * S + x) * 4; o[k] += tex.d[q] / 255; o[k + 1] += tex.d[q + 1] / 255; o[k + 2] += tex.d[q + 2] / 255; };
  if (tex && uvA) for (let t = 0; t < NT; t++) {
    const a = iArr[t * 3], b = iArr[t * 3 + 1], c = iArr[t * 3 + 2];
    for (const [wa, wb, wc] of [[1 / 3, 1 / 3, 1 / 3], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6]])
      col(uvA.getX(a) * wa + uvA.getX(b) * wb + uvA.getX(c) * wc, uvA.getY(a) * wa + uvA.getY(b) * wb + uvA.getY(c) * wc, colT, t * 3);
    for (let k = 0; k < 3; k++) colT[t * 3 + k] /= 4;
    lumT[t] = (colT[t * 3] + colT[t * 3 + 1] + colT[t * 3 + 2]) / 3;
  }
  // ---- artillería: piezas por cajas de su raza, repartidas por cáscaras enteras
  const suave = new Uint8Array(n), cfgA = info.tipo === 'maquina' && ART_PIEZAS[raza];
  if (cfgA) {
    const L = cfgA.piezas, bp = new Int16Array(NT).fill(-1), cen = [0, 0, 0];
    const dentro = (o, t) => { const c = o.c, [x, y, z] = cen;
      if (x < c[0] || x > c[1] || y < c[2] || y > c[3] || z < c[4] || z > c[5]) return false;
      if (o.plano && y < o.plano[0] + o.plano[1] * z) return false;
      if (o.fuera && o.fuera.some(f => x >= f[0] && x <= f[1] && y >= f[2] && y <= f[3] && z >= f[4] && z <= f[5])) return false;
      if (o.col && tex && uvA && !COLOR_ART[o.col](colT[t * 3], colT[t * 3 + 1], colT[t * 3 + 2])) return false;
      return true; };
    // un disco en manos de un servidor (sus piernas vistas de lado, una rueda de repuesto) no es una rueda de la máquina
    const enServidor = (x, z) => L.some(o => o.p === 'DOTACION' && x >= o.c[0] && x <= o.c[1] && z >= o.c[4] && z <= o.c[5]);
    for (let t = 0; t < NT; t++) {
      if (dueno[t] === PZ.RUEDA) { const i = iArr[t * 3]; if (!enServidor(aPiv[i * 4] / H, aPiv[i * 4 + 2] / H)) continue; dueno[t] = 0; forz[t] = -1; }
      for (let k = 0; k < 3; k++) cen[k] = 0;
      for (let e = 0; e < 3; e++) { const i = iArr[t * 3 + e]; cen[0] += pos.getX(i) / H / 3; cen[1] += pos.getY(i) / H / 3; cen[2] += pos.getZ(i) / H / 3; }
      for (let j = 0; j < L.length; j++) if (dentro(L[j], t)) { bp[t] = j; break; }
    }
    // voto por cáscara: la pieza modelada aparte va entera con quien tenga más de la mitad de su área
    const casc = new Int32Array(NT).fill(-1); let areaTot = 0; for (let t = 0; t < NT; t++) areaTot += areaT[t];
    for (let t0 = 0; t0 < NT; t0++) {
      if (casc[t0] >= 0) continue; const lista = [t0]; casc[t0] = t0;
      for (let h = 0; h < lista.length; h++) for (const u of vec[lista[h]]) if (casc[u] < 0) { casc[u] = t0; lista.push(u); }
      if (lista.some(t => dueno[t] === PZ.RUEDA)) continue;
      const area = new Map(); let tot = 0; // (una malla soldada entera, máquina y servidores juntos, se reparte triángulo a triángulo)
      for (const t of lista) { const j = bp[t] >= 0 && L[bp[t]].voto === false ? -2 : bp[t]; area.set(j, (area.get(j) || 0) + areaT[t]); tot += areaT[t]; }
      let mj = -1, ma = -1; for (const [j, a] of area) if (j !== -2 && a > ma) { ma = a; mj = j; }
      if (ma < tot * 0.5 || tot > areaTot * 0.3) continue;
      for (const t of lista) if (!(bp[t] >= 0 && L[bp[t]].voto === false)) bp[t] = mj;
    }
    const refV = L.map(() => -1), piv = L.map(o => pivotes.push(o.piv) - 1);
    for (let t = 0; t < NT; t++) {
      const j = bp[t]; if (j < 0) continue; const o = L[j], P = PZ[o.p], pv = pivotes[piv[j]];
      for (let e = 0; e < 3; e++) {
        const i = iArr[t * 3 + e];
        let w = 1;
        if (o.grad) { const g = o.grad, d = (pos.getX(i) / H - pv[0]) * g[0] + (pos.getZ(i) / H - pv[2]) * g[1]; w = Math.min(1, Math.max(0, (d - g[2]) / g[3])); suave[i] = 1; }
        aPieza[i * 2] = P; aPieza[i * 2 + 1] = w; for (let c = 0; c < 3; c++) aPiv[i * 4 + c] = pv[c] * H; aPiv[i * 4 + 3] = 0;
        if (refV[j] < 0 && !o.grad) refV[j] = i;
      }
      if (o.grad) { dueno[t] = 0; forz[t] = -1; } else { dueno[t] = P; forz[t] = P; }
    }
    L.forEach((o, j) => { const i = refV[j]; if (i < 0) return; aPieza[i * 2] = PZ[o.p]; aPieza[i * 2 + 1] = 1; const pv = pivotes[piv[j]]; for (let c = 0; c < 3; c++) aPiv[i * 4 + c] = pv[c] * H; });
    for (let t = 0; t < NT; t++) if (bp[t] >= 0 && !L[bp[t]].grad) refF[t] = refV[bp[t]];
    info.piezasArt = L.map((o, j) => o.p + ':' + bp.reduce((s, b) => s + (b === j ? 1 : 0), 0)).join(' ');
  }
  // pieza rígida de cada triángulo (cada pata y cada rueda, la suya) y el vértice de referencia de su pivote.
  // La cabeza y la cola de las monturas son carne: siguen doblándose con suavidad (van con el cuerpo).
  const blando = i => ((aPieza[i * 2] === PZ.CABEZA || aPieza[i * 2] === PZ.COLA) && aPieza[i * 2 + 1] > 0) || suave[i];
  const refT = new Int32Array(NT).fill(-1), gid = new Int32Array(NT), claves = new Map(), grP = [], grRef = [];
  const grupoDe = (P, ref) => { if (!P || ref < 0) return 0; const k = P + '|' + aPiv[ref * 4] + '|' + aPiv[ref * 4 + 1] + '|' + aPiv[ref * 4 + 2]; let g = claves.get(k); if (g === undefined) { g = grP.length; claves.set(k, g); grP.push(P); grRef.push(ref); } return g; };
  claves.set('0', 0); grP.push(0); grRef.push(-1); // el grupo 0 es el cuerpo
  for (let t = 0; t < NT; t++) {
    let P = dueno[t], ref = -1;
    if (P === PZ.CABEZA || P === PZ.COLA || [0, 1, 2].some(e => blando(iArr[t * 3 + e]))) P = dueno[t] = 0;
    if (P) { if (forz[t] >= 0) ref = refF[t]; else { let mw = -1; for (let e = 0; e < 3; e++) { const i = iArr[t * 3 + e]; if (aPieza[i * 2] === P && aPieza[i * 2 + 1] > mw) { mw = aPieza[i * 2 + 1]; ref = i; } } } }
    if (P && ref < 0) dueno[t] = 0;
    refT[t] = ref; gid[t] = grupoDe(dueno[t], ref);
  }
  // parches de material: triángulos vecinos del mismo color
  const parche = new Int32Array(NT).fill(-1), parches = [];
  const dif = (t, u) => Math.hypot(colT[t * 3] - colT[u * 3], colT[t * 3 + 1] - colT[u * 3 + 1], colT[t * 3 + 2] - colT[u * 3 + 2]);
  for (let t0 = 0; t0 < NT; t0++) {
    if (parche[t0] >= 0) continue;
    const L = parches.length, lista = [t0], m = [colT[t0 * 3], colT[t0 * 3 + 1], colT[t0 * 3 + 2]]; parche[t0] = L;
    for (let h = 0; h < lista.length; h++) { const t = lista[h];
      for (const u of vec[t]) if (parche[u] < 0 && (!tex || (dif(t, u) < 0.09 && Math.hypot(colT[u * 3] - m[0], colT[u * 3 + 1] - m[1], colT[u * 3 + 2] - m[2]) < 0.17))) { parche[u] = L; lista.push(u); } }
    parches.push(lista);
  }
  // un parche repartido entre piezas va entero con la mayoritaria, salvo que el trozo menor sea buena parte
  // de su propia pieza (la manga del mismo paño que el pecho sigue con el brazo)
  const areaG = new Float64Array(grP.length); for (let t = 0; t < NT; t++) areaG[gid[t]] += areaT[t];
  let nReas = 0;
  if (tex && !cfgA) for (const lista of parches) {
    const porG = new Map(); let tot = 0; for (const t of lista) { porG.set(gid[t], (porG.get(gid[t]) || 0) + areaT[t]); tot += areaT[t]; }
    if (porG.size < 2) continue;
    if ([...porG.keys()].some(g => grP[g] === PZ.RUEDA)) continue;
    const [G, aG] = [...porG.entries()].sort((a, b) => b[1] - a[1])[0];
    if (aG < tot * 0.6) continue;
    const tG = lista.find(t => gid[t] === G);
    for (const t of lista) {
      const g = gid[t]; if (g === G) continue;
      if (porG.get(g) > areaG[g] * 0.15 || [0, 1, 2].some(e => blando(iArr[t * 3 + e]))) continue;
      gid[t] = G; dueno[t] = grP[G]; refT[t] = refT[tG]; nReas++;
    }
  }
  info.reasignados = nReas;
  // lo empuñado por encima del hombro (la hoja del hacha, la cabeza de la maza): parches del cuerpo pegados al
  // brazo, altos y apartados del tronco hacia ese lado, van con el brazo para que no se queden flotando
  let cxB = 0;
  { let sx = 0, sa = 0; for (let t = 0; t < NT; t++) if (!gid[t]) { sx += (pos.getX(iArr[t * 3]) + pos.getX(iArr[t * 3 + 1]) + pos.getX(iArr[t * 3 + 2])) / 3 * areaT[t]; sa += areaT[t]; }
    cxB = sa ? sx / sa : 0; let nAlto = 0;
    for (let G = 1; G < grP.length; G++) {
      if (grP[G] !== PZ.BRAZO_A && grP[G] !== PZ.BRAZO_E) continue;
      const r0 = grRef[G], px = aPiv[r0 * 4], py = aPiv[r0 * 4 + 1], lado = Math.sign(px - cxB), dx = Math.abs(px - cxB);
      const tG = gid.indexOf(G); if (tG < 0 || dx < 0.02 * H) continue;
      for (let pasada = 0, mas = true; pasada < 40 && mas; pasada++) {
        mas = false;
        for (const lista of parches) {
          if (gid[lista[0]] === G && lista.every(t => gid[t] === G)) continue;
          if (!lista.some(t => !gid[t] && vec[t].some(u => gid[u] === G))) continue;
          let ym = 0, xm = 0, am = 0; for (const t of lista) for (let e = 0; e < 3; e++) { const i = iArr[t * 3 + e]; ym += pos.getY(i) * areaT[t]; xm += pos.getX(i) * areaT[t]; am += areaT[t]; }
          xm /= am || 1; ym /= am || 1;
          if (ym < py + 0.04 * H || (xm - cxB) * lado < dx * 0.7) continue;
          for (const t of lista) if (!gid[t] && ![0, 1, 2].some(e => blando(iArr[t * 3 + e]))) { gid[t] = G; dueno[t] = grP[G]; refT[t] = refT[tG]; nAlto++; mas = true; }
        }
      }
    }
    info.empunado = nAlto;
    // el brazo entero: lo que queda por fuera del tronco (pasado el sobaco) desde el hombro hasta la cintura y
    // unido al brazo va con él (en los corpulentos el analizador solo veía antebrazo y mano); la capa de
    // detrás y la montura no
    let nBr = 0; const xT = t => [0, 1, 2].map(e => pos.getX(iArr[t * 3 + e])), yT = t => (pos.getY(iArr[t * 3]) + pos.getY(iArr[t * 3 + 1]) + pos.getY(iArr[t * 3 + 2])) / 3, zT = t => (pos.getZ(iArr[t * 3]) + pos.getZ(iArr[t * 3 + 1]) + pos.getZ(iArr[t * 3 + 2])) / 3;
    for (let G = 1; G < grP.length; G++) {
      if (grP[G] !== PZ.BRAZO_A && grP[G] !== PZ.BRAZO_E) continue;
      const r0 = grRef[G]; if (aPiv[r0 * 4 + 3] < 0) continue;
      const px = aPiv[r0 * 4], py = aPiv[r0 * 4 + 1], pzz = aPiv[r0 * 4 + 2], lado = Math.sign(px - cxB), sc = Math.abs(px - cxB) - 0.035 * H; if (sc < 0.03 * H) continue;
      const yMin = Math.max(py - 0.4 * H, info.ySilla ? (info.ySilla + 0.02) * H : -1e9), tG = gid.indexOf(G);
      // colores principales del brazo (piel, manga, guante): solo se añade lo de esos materiales
      const porCol = new Map(); for (let t = 0; t < NT; t++) if (gid[t] === G) { const k = parche[t]; porCol.set(k, (porCol.get(k) || 0) + areaT[t]); }
      const cols = [...porCol.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => parches[k][0]);
      const mismoMat = t => !tex || cols.some(c => dif(t, c) < 0.12);
      const vale = t => !gid[t] && mismoMat(t) && xT(t).every(x => (x - cxB) * lado >= sc) && yT(t) > yMin && yT(t) < py + 0.12 * H && zT(t) > pzz - 0.1 * H && ![0, 1, 2].some(e => blando(iArr[t * 3 + e]));
      const cola = []; for (let t = 0; t < NT; t++) if (gid[t] === G) cola.push(t);
      for (let h = 0; h < cola.length; h++) for (const u of vec[cola[h]]) if (vale(u)) { gid[u] = G; dueno[u] = grP[G]; refT[u] = refT[tG]; nBr++; cola.push(u); }
    }
    info.brazoEntero = nBr;
    // tiras de capa o de piel del cuerpo que el análisis metió en el brazo: si su parche es sobre todo del
    // cuerpo y su color no es de los propios del brazo, vuelven al cuerpo (no salen volando al alzar el arma)
    let nCapa = 0;
    for (let G = 1; G < grP.length; G++) {
      if (grP[G] !== PZ.BRAZO_A && grP[G] !== PZ.BRAZO_E) continue;
      const enG = new Map(), tot = new Map(), pzG = aPiv[grRef[G] * 4 + 2];
      for (let t = 0; t < NT; t++) { const k = parche[t]; tot.set(k, (tot.get(k) || 0) + areaT[t]); if (gid[t] === G) enG.set(k, (enG.get(k) || 0) + areaT[t]); }
      const propios = [...enG.entries()].filter(([k, a]) => a >= tot.get(k) * 0.5).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => parches[k][0]);
      if (!propios.length || !tex) continue;
      for (const [k, a] of enG) {
        if (a >= tot.get(k) * 0.5) continue;
        const t0 = parches[k][0]; if (propios.some(c => dif(t0, c) < 0.12)) continue;
        for (const t of parches[k]) if (gid[t] === G && zT(t) < pzG + 0.02 * H) { gid[t] = 0; dueno[t] = 0; refT[t] = -1; nCapa++; } // lo de delante (la empuñadura) sigue en el brazo
      }
    }
    info.capa = nCapa;
    // limpieza: los trocitos de una pieza que no están unidos al resto de ella (motas sueltas) van al cuerpo
    let nMota = 0;
    for (let G = 1; G < grP.length; G++) {
      if (grP[G] === PZ.RUEDA) continue;
      const comp = new Int32Array(NT).fill(-1), areas = [];
      for (let t0 = 0; t0 < NT; t0++) { if (gid[t0] !== G || comp[t0] >= 0) continue; const L = areas.length, pila = [t0]; comp[t0] = L; let a = 0;
        while (pila.length) { const t = pila.pop(); a += areaT[t]; for (const u of vec[t]) if (gid[u] === G && comp[u] < 0) { comp[u] = L; pila.push(u); } }
        areas.push(a); }
      const mx = Math.max(0, ...areas);
      for (let t = 0; t < NT; t++) if (gid[t] === G && areas[comp[t]] < mx * 0.02) { gid[t] = 0; dueno[t] = 0; refT[t] = -1; nMota++; }
    }
    info.motas = nMota;
  }

  // vértices: los originales y los nuevos que crean los cortes por plano (en mitad de una arista)
  const virt = [], vVirt = new Map(), sVirt = new Map(), soldV = [];
  const VP = (v, c) => { if (v < n) return c === 0 ? pos.getX(v) : c === 1 ? pos.getY(v) : pos.getZ(v); const [a, b, f] = virt[v - n]; return VP(a, c) * (1 - f) + VP(b, c) * f; };
  const SV = v => v < n ? sold[v] : soldV[v - n];
  const enArista = (a, b, f) => {
    if (a > b) { [a, b] = [b, a]; f = 1 - f; }
    const k = a + '|' + b; let v = vVirt.get(k); if (v !== undefined) return v;
    v = n + virt.length; virt.push([a, b, f]); vVirt.set(k, v);
    const sa = SV(a), sb = SV(b), ks = sa < sb ? sa + '|' + sb : sb + '|' + sa; let s = sVirt.get(ks); if (s === undefined) sVirt.set(ks, s = 1e9 + sVirt.size); soldV.push(s);
    return v;
  };
  // lista de triángulos de trabajo: vértices, pieza y triángulo original del que salen
  let T3 = iArr.slice(), TG = Array.from(gid), TO = Array.from({ length: NT }, (_, t) => t);
  // corte limpio de una pieza por un plano (como en la infantería remodelada): d(v) < 0 es el lado de la pieza.
  // Los triángulos candidatos que lo cruzan se parten (Sutherland-Hodgman): un lado a la pieza, el otro al cuerpo.
  let nCortes = 0;
  function cortar(G, d, esCand) {
    const eps = 1e-4 * H, toca = new Set(); for (let t = 0; t < TO.length; t++) if (TG[t] === G) for (let e = 0; e < 3; e++) toca.add(SV(T3[t * 3 + e]));
    const N3 = [], NG = [], NO = [];
    for (let t = 0; t < TO.length; t++) {
      const vs = [T3[t * 3], T3[t * 3 + 1], T3[t * 3 + 2]], g = TG[t];
      const cand = (g === G || (g === 0 && vs.some(v => toca.has(SV(v))))) && esCand(vs);
      if (!cand) { N3.push(...vs); NG.push(g); NO.push(TO[t]); continue; }
      const dd = vs.map(d), dentro = dd.every(x => x <= eps), fuera = dd.every(x => x >= -eps);
      if (g === 0 && (dentro || fuera)) { N3.push(...vs); NG.push(g); NO.push(TO[t]); continue; }
      if (dentro || fuera) { N3.push(...vs); NG.push(dentro ? G : 0); NO.push(TO[t]); continue; }
      const lp = [], lc = [];
      for (let e = 0; e < 3; e++) {
        const a = vs[e], b = vs[(e + 1) % 3], da = dd[e], db = dd[(e + 1) % 3];
        if (da <= 0) lp.push(a); if (da >= 0) lc.push(a);
        if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const x = enArista(a, b, da / (da - db)); lp.push(x); lc.push(x); }
      }
      for (const [pol, gg] of [[lp, G], [lc, 0]]) for (let k = 1; k + 1 < pol.length; k++) { N3.push(pol[0], pol[k], pol[k + 1]); NG.push(gg); NO.push(TO[t]); }
      nCortes++;
    }
    // esquirlas que el corte dejó sueltas pegadas al plano: vuelven al cuerpo
    const pa = new Map(), raiz = a => { while (pa.get(a) !== a) a = pa.get(a); return a; };
    for (let t = 0; t < NG.length; t++) if (NG[t] === G) for (let e = 0; e < 3; e++) { const v = SV(N3[t * 3 + e]); if (!pa.has(v)) pa.set(v, v); }
    for (let t = 0; t < NG.length; t++) if (NG[t] === G) { const a = raiz(SV(N3[t * 3])); for (let e = 1; e < 3; e++) { const b = raiz(SV(N3[t * 3 + e])); if (b !== a) pa.set(b, a); } }
    const comp = new Map(); for (let t = 0; t < NG.length; t++) if (NG[t] === G) { const c = raiz(SV(N3[t * 3])); let o = comp.get(c); if (!o) comp.set(c, o = { ts: [], lejos: 0 }); o.ts.push(t); for (let e = 0; e < 3; e++) o.lejos = Math.min(o.lejos, d(N3[t * 3 + e])); }
    const mayor = Math.max(0, ...[...comp.values()].map(o => o.ts.length));
    for (const o of comp.values()) if (o.ts.length < mayor && o.lejos > -0.025 * H) for (const t of o.ts) NG[t] = 0;
    T3 = N3; TG = NG; TO = NO;
  }
  const cen = vs => [0, 1, 2].map(c => (VP(vs[0], c) + VP(vs[1], c) + VP(vs[2], c)) / 3);
  for (let G = 1; G < grP.length; G++) {
    const P = grP[G], r0 = grRef[G], px = aPiv[r0 * 4], py = aPiv[r0 * 4 + 1], pzz = aPiv[r0 * 4 + 2];
    if ((P >= PZ.PIERNA_I && P <= PZ.PIERNA_D) || (P >= PZ.PATA_DI && P <= PZ.PATA_TD)) {
      // piernas y patas: por el plano de la cadera, solo junto a la pierna
      let rad = 0; for (let t = 0; t < TO.length; t++) if (TG[t] === G) for (let e = 0; e < 3; e++) { const v = T3[t * 3 + e]; if (VP(v, 1) < py) rad = Math.max(rad, Math.hypot(VP(v, 0) - px, VP(v, 2) - pzz)); }
      rad += 0.02 * H;
      cortar(G, v => VP(v, 1) - py, vs => { const c = cen(vs); return Math.hypot(c[0] - px, c[2] - pzz) < rad; });
    } else if ((P === PZ.BRAZO_A || P === PZ.BRAZO_E) && !(aPiv[r0 * 4 + 3] < 0)) {
      // brazos: por un plano vertical algo hacia dentro del hombro, solo alrededor del hombro
      const lado = Math.sign(px - cxB), sc = Math.abs(px - cxB) - 0.035 * H; if (sc < 0.03 * H) continue;
      cortar(G, v => sc - (VP(v, 0) - cxB) * lado, vs => { const c = cen(vs); return Math.hypot(c[0] - px, c[1] - py, c[2] - pzz) < 0.13 * H && c[1] > py - 0.1 * H; });
    }
  }
  info.cortes = nCortes;
  const NT2 = TO.length, areaN = new Float32Array(NT2);
  for (let t = 0; t < NT2; t++) { const p = [0, 1, 2].map(e => [0, 1, 2].map(c => VP(T3[t * 3 + e], c))), u = p[1].map((x, c) => x - p[0][c]), w = p[2].map((x, c) => x - p[0][c]);
    areaN[t] = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; }
  // centro de cada pieza y aristas soldadas con sus triángulos
  const cenG = Array.from(grP, () => [0, 0, 0, 0]);
  for (let t = 0; t < NT2; t++) { const c = cenG[TG[t]]; for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) c[k] += VP(T3[t * 3 + e], k) * areaN[t]; c[3] += areaN[t] * 3; }
  for (const c of cenG) if (c[3]) { c[0] /= c[3]; c[1] /= c[3]; c[2] /= c[3]; }
  const ar2 = new Map(), ka = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  for (let t = 0; t < NT2; t++) for (let e = 0; e < 3; e++) { const k = ka(SV(T3[t * 3 + e]), SV(T3[t * 3 + (e + 1) % 3])); let l = ar2.get(k); if (!l) ar2.set(k, l = []); l.push(t); }
  const corte = new Uint8Array(NT); // triángulo original con alguna arista en un corte
  const bordes = new Map(); // grupo -> aristas orientadas del corte [a, b, vértice de a]
  for (let t = 0; t < NT2; t++) for (let e = 0; e < 3; e++) {
    const i0 = T3[t * 3 + e], i1 = T3[t * 3 + (e + 1) % 3], a = SV(i0), b = SV(i1);
    if (!ar2.get(ka(a, b)).some(u => TG[u] !== TG[t])) continue;
    corte[TO[t]] = 1; let l = bordes.get(TG[t]); if (!l) bordes.set(TG[t], l = []); l.push([a, b, i0]);
  }
  // caras oscuras junto a un corte: color representativo de su pieza (parche mayor, luminancia baja-media)
  const OSC = 0.125, oscuro = new Uint8Array(NT), uvRep = grP.map(() => null);
  if (tex && uvA) {
    let areaTot = 0; for (let t = 0; t < NT; t++) areaTot += areaT[t];
    for (const lista of parches) { // solo manchas pequeñas: una túnica negra de verdad conserva su color
      if (lumT[lista[0]] >= OSC || !lista.some(t => corte[t])) continue;
      if (lista.reduce((s, t) => s + areaT[t], 0) < areaTot * 0.012) for (const t of lista) oscuro[t] = 1;
    }
    const mejor = grP.map(() => [0, null]);
    for (const lista of parches) { if (lumT[lista[0]] < OSC) continue; const porG = new Map(); for (const t of lista) porG.set(gid[t], (porG.get(gid[t]) || 0) + areaT[t]);
      for (const [g, a] of porG) if (a > mejor[g][0]) mejor[g] = [a, lista]; }
    mejor.forEach(([, lista], g) => { if (!lista) return; const ts = lista.filter(t => gid[t] === g).sort((p, q) => lumT[p] - lumT[q]), t = ts[Math.floor(ts.length / 3)];
      uvRep[g] = [0, 1, 2].reduce((s, e) => [s[0] + uvA.getX(iArr[t * 3 + e]) / 3, s[1] + uvA.getY(iArr[t * 3 + e]) / 3], [0, 0]); });
  }
  info.oscuras = oscuro.reduce((s, x) => s + x, 0);
  // geometría nueva: vértices propios de cada pieza (y de cada cara repintada)
  const orig = [], pz2 = [], ref2 = [], uvSet = [], posSet = [], idx2 = [], mapaV = new Map();
  const nuevoV = (i, g, uv, p) => { orig.push(i); pz2.push(grP[g]); ref2.push(grRef[g]); uvSet.push(uv); posSet.push(p); return orig.length - 1; };
  for (let t = 0; t < NT2; t++) {
    const g = TG[t], o = oscuro[TO[t]] && uvRep[g];
    for (let e = 0; e < 3; e++) {
      const i = T3[t * 3 + e];
      if (o) { idx2.push(nuevoV(i, g, uvRep[g], null)); continue; }
      const k = i * 256 + g; let j = mapaV.get(k); if (j === undefined) { j = nuevoV(i, g, null, null); mapaV.set(k, j); } idx2.push(j);
    }
  }
  // tapas: cada lazo de aristas del corte se cierra en abanico, por las dos caras, algo metido hacia su pieza
  const base = v => { while (v >= n) v = virt[v - n][0]; return v; };
  let nTapas = 0; const lumV = i => { if (!tex || !uvA) return 0; i = base(i); const o = [0, 0, 0]; col(uvA.getX(i), uvA.getY(i), o, 0); return o[0] + o[1] + o[2]; };
  for (const [g, aristas] of bordes) {
    const sig = new Map(); for (const ar of aristas) { let l = sig.get(ar[0]); if (!l) sig.set(ar[0], l = []); l.push(ar); }
    const usada = new Set();
    for (const ar0 of aristas) {
      if (usada.has(ar0)) continue;
      const lazo = []; let ar = ar0, ok = false;
      while (ar && !usada.has(ar) && lazo.length < 600) { usada.add(ar); lazo.push(ar); if (ar[1] === ar0[0]) { ok = true; break; } ar = (sig.get(ar[1]) || []).find(x => !usada.has(x)); }
      if (!ok || lazo.length < 3) continue;
      const pts = lazo.map(x => [0, 1, 2].map(c => VP(x[2], c))), c = [0, 0, 0]; for (const p of pts) for (let k = 0; k < 3; k++) c[k] += p[k] / pts.length;
      const cg = cenG[g], d = Math.hypot(cg[0] - c[0], cg[1] - c[1], cg[2] - c[2]) || 1, m = 0.0035 * H / d, off = [(cg[0] - c[0]) * m, (cg[1] - c[1]) * m, (cg[2] - c[2]) * m];
      const ord = lazo.map(x => base(x[2])).sort((p, q) => lumV(p) - lumV(q)), iu = ord[Math.floor(ord.length * 0.75)], uv = uvA ? [uvA.getX(iu), uvA.getY(iu)] : null;
      const P = p => [p[0] + off[0], p[1] + off[1], p[2] + off[2]];
      // triangulación del polígono (también cóncavo) proyectado sobre su plano medio
      const nr = [0, 0, 0]; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; nr[0] += (a[1] - b[1]) * (a[2] + b[2]); nr[1] += (a[2] - b[2]) * (a[0] + b[0]); nr[2] += (a[0] - b[0]) * (a[1] + b[1]); }
      const ln = Math.hypot(...nr); if (!ln) continue;
      const N = new THREE.Vector3(nr[0] / ln, nr[1] / ln, nr[2] / ln), U = new THREE.Vector3().crossVectors(N, Math.abs(N.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize(), V = new THREE.Vector3().crossVectors(N, U);
      const p2 = pts.map(p => new THREE.Vector2(p[0] * U.x + p[1] * U.y + p[2] * U.z, p[0] * V.x + p[1] * V.y + p[2] * V.z));
      let tris = []; try { tris = THREE.ShapeUtils.triangulateShape(p2, []); } catch (e) { tris = []; }
      if (!tris.length) continue;
      for (const lado of [0, 1]) {
        const vs = pts.map(p => nuevoV(iu, g, uv, P(p)));
        for (const [a, b, d] of tris) { if (lado) idx2.push(vs[a], vs[b], vs[d]); else idx2.push(vs[a], vs[d], vs[b]); }
      }
      nTapas++;
    }
  }
  info.tapas = nTapas;
  const m = orig.length;
  for (const nombre of Object.keys(geo.attributes)) {
    const at = geo.attributes[nombre]; if (at.isInstancedBufferAttribute) continue;
    const it = at.itemSize, arr = new Float32Array(m * it), get = [at.getX, at.getY, at.getZ, at.getW];
    const val = (v, c) => { if (v < n) return get[c].call(at, v); const [a, b, f] = virt[v - n]; return val(a, c) * (1 - f) + val(b, c) * f; };
    for (let j = 0; j < m; j++) { const i = orig[j]; for (let c = 0; c < it; c++) arr[j * it + c] = val(i, c); }
    if (nombre === 'position') for (let j = 0; j < m; j++) if (posSet[j]) arr.set(posSet[j], j * 3);
    if (nombre === 'uv') for (let j = 0; j < m; j++) if (uvSet[j]) arr.set(uvSet[j], j * 2);
    geo.setAttribute(nombre, new THREE.BufferAttribute(arr, it, at.normalized));
  }
  const aPz = new Float32Array(m * 2), aPv = new Float32Array(m * 4);
  for (let j = 0; j < m; j++) {
    const P = pz2[j], r = ref2[j], i0 = base(orig[j]);
    if (P && r >= 0) { aPz[j * 2] = P; aPz[j * 2 + 1] = 1; for (let c = 0; c < 4; c++) aPv[j * 4 + c] = aPiv[r * 4 + c]; }
    else if (!P && blando(i0)) { aPz[j * 2] = aPieza[i0 * 2]; aPz[j * 2 + 1] = aPieza[i0 * 2 + 1]; for (let c = 0; c < 4; c++) aPv[j * 4 + c] = aPiv[i0 * 4 + c]; }
  }
  geo.setIndex(m > 65535 ? new THREE.Uint32BufferAttribute(idx2, 1) : new THREE.Uint16BufferAttribute(idx2, 1));
  info.duplicados = m - n;
  if (cat === 'artilleria' && ART_PIEZAS[raza]) for (const o of ART_PIEZAS[raza].piezas) if (o.giro || o.escala) recolocarServidor(geo, aPz, aPv, PZ[o.p], o.piv.map(v => v * H), o.giro || 0, o.escala || 1);
  const r = { aPieza: aPz, aPiv: aPv, info };
  geo.userData.piezas = r;
  return r;
}

// Un servidor de la máquina girado sobre su propio eje vertical y escalado desde los pies (sus vértices: pieza P con pivote piv)
function recolocarServidor(geo, aPz, aPv, P, piv, giro, escala) {
  const pos = geo.attributes.position, nor = geo.attributes.normal, sel = [];
  let cx = 0, cz = 0, y0 = Infinity;
  for (let j = 0; j < pos.count; j++) if (aPz[j * 2] === P && Math.abs(aPv[j * 4] - piv[0]) < 1e-3 && Math.abs(aPv[j * 4 + 2] - piv[2]) < 1e-3) { sel.push(j); cx += pos.getX(j); cz += pos.getZ(j); y0 = Math.min(y0, pos.getY(j)); }
  if (!sel.length) return;
  cx /= sel.length; cz /= sel.length;
  const c = Math.cos(giro), s = Math.sin(giro);
  for (const j of sel) {
    const x = pos.getX(j) - cx, z = pos.getZ(j) - cz;
    pos.setXYZ(j, cx + (x * c + z * s) * escala, y0 + (pos.getY(j) - y0) * escala, cz + (-x * s + z * c) * escala);
    if (nor) { const nx = nor.getX(j), nz = nor.getZ(j); nor.setXYZ(j, nx * c + nz * s, nor.getY(j), -nx * s + nz * c); }
  }
  pos.needsUpdate = true; if (nor) nor.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere();
}

// Píxeles de la textura (reducida) para leer el color de cada triángulo
function leerTextura(mapa) {
  const img = mapa && mapa.image; if (!img || !img.width) return null;
  if (mapa.userData.pix) return mapa.userData.pix;
  try {
    const S = 256, cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(S, S) : Object.assign(document.createElement('canvas'), { width: S, height: S });
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, S, S);
    return (mapa.userData.pix = { S, d: cx.getImageData(0, 0, S, S).data });
  } catch (e) { return null; }
}
