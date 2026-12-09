// Piezas de cada tropa a partir de su geometría (los modelos son una sola malla, sin esqueleto).
// Se voxeliza el modelo y se buscan sus partes:
//  · piernas: cortando por la cadera quedan dos bloques que tocan el suelo (cuatro en las monturas)
//  · brazo del arma y brazo contrario: lo que sobresale a cada lado del tronco y está unido al hombro,
//    con todo lo que empuña (la lanza entera hasta el suelo, la espada, el escudo, el arco o el bastón)
//  · cabeza y cola de la montura: delante de las patas delanteras y detrás de las traseras
//  · ruedas de las máquinas: discos verticales en los costados que tocan el suelo
// Cada vértice recibe su pieza, un peso (suavizado en las uniones para que la malla se doble y no se rasgue)
// y el pivote sobre el que gira (cadera, hombro, cuello, eje de la rueda).
import * as THREE from 'three';

export const PZ = { CUERPO: 0, PIERNA_I: 1, PIERNA_D: 2, BRAZO_A: 3, BRAZO_E: 4, PATA_DI: 5, PATA_DD: 6, PATA_TI: 7, PATA_TD: 8, CABEZA: 9, COLA: 10, RUEDA: 11 };

export function analizarPiezas(geo, H, cat) {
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
    for (let yc = y1; yc >= y0; yc -= res) {
      const mask = new Uint8Array(N); let tot = 0;
      for (const q of ocup) if (ys(q) < yc && !excl[q]) { mask[q] = 1; tot++; }
      const { comps } = componentes(mask);
      const suelo = comps.filter(o => o.minY < mn.y + 0.05 && o.n > tot * (nPiernas === 2 ? 0.12 : 0.04) && o.maxY > yc - res * 1.5).sort((p, q) => q.n - p.n).slice(0, nPiernas);
      if (suelo.length < nPiernas) continue;
      if (nPiernas === 2) { const cx = (suelo[0].cx + suelo[1].cx) / 2; if (Math.abs(suelo[0].cx - suelo[1].cx) < 0.06) continue; suelo.cxm = cx; }
      mejor = { yc, comps: suelo }; break;
    }
    return mejor;
  }
  function marcarPierna(o, idp, yc, cx) {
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
    const out = { cx, cz };
    for (const [lado, aa, idb] of [[-1, aL, PZ.BRAZO_A], [1, aR, PZ.BRAZO_E]]) {
      const mask = new Uint8Array(N);
      for (const q of ocup) if (!excl[q] && !pieza[q] && ys(q) > ySuelo && (xs(q) - cx) * lado > aa + res) mask[q] = 1;
      const { comps } = componentes(mask);
      const brazo = comps.filter(o => o.celdas.some(q => { const y = ys(q); return y > yBr0 && y < yBr1 && Math.abs(xs(q) - cx) < aa + res * 3.5; }) || (o.maxY - o.minY > 0.45 && o.n > 30)); // o un asta larga empuñada junto al cuerpo
      if (!brazo.length) continue;
      // hombro: lo más alto del brazo pegado al tronco
      let yS = -1, sz = 0, k = 0;
      for (const o of brazo) for (const q of o.celdas) if (Math.abs(xs(q) - cx) < aa + res * 3.5 && ys(q) < yBr1 + 0.04) { yS = Math.max(yS, ys(q)); sz += zs(q); k++; }
      yS = Math.min(Math.max(yS - 0.03, yBr0 + 0.08), yBr1);
      const p = [cx + lado * aa, yS, k ? sz / k : cz]; const pi = pivotes.push(p) - 1;
      const cola = [];
      for (const o of brazo) for (const q of o.celdas) { pieza[q] = idb; peso[q] = 1; pivVox[q] = pi; cola.push(q); }
      // la unión con el hombro se dobla: el peso baja dentro del tronco en unos vóxeles
      let frente = cola, d = 0;
      while (frente.length && d < 3) {
        d++; const sig = [];
        for (const q of frente) for (const dd of VEC) { const r = q + dd; if (r >= 0 && r < N && vox[r] && !pieza[r] && !excl[r] && ys(r) > yBr0 - 0.05) { pieza[r] = idb; peso[r] = 1 - d / 4; pivVox[r] = pi; sig.push(r); } }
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
      for (const o of del) { const p = marcarPierna(o, o.cx < xm ? PZ.PATA_DI : PZ.PATA_DD, pat.yc, xm); zF = Math.max(zF, p[2]); }
      for (const o of tra) { const p = marcarPierna(o, o.cx < xm ? PZ.PATA_TI : PZ.PATA_TD, pat.yc, xm); zB = Math.min(zB, p[2]); }
      info.piernas = 4;
      // cabeza y cuello: delante de las patas delanteras, por debajo de la silla y del jinete
      const zC0 = zF + 0.05, zC1 = zF + 0.15;
      let yCb = 0, kC = 0; for (const q of ocup) { const z = zs(q); if (z > zC0 - res && z < zC0 + res && ys(q) > pat.yc) { yCb += ys(q); kC++; } }
      const pC = [xm, kC ? yCb / kC : ySilla, zC0]; const piC = pivotes.push(pC) - 1;
      for (const q of ocup) { const z = zs(q); if (z > zC0 && !pieza[q] && ys(q) > pat.yc - 0.1) { pieza[q] = PZ.CABEZA; peso[q] = Math.min(1, (z - zC0) / (zC1 - zC0)); pivVox[q] = piC; } }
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
  const r = { aPieza, aPiv, info };
  geo.userData.piezas = r;
  return r;
}
