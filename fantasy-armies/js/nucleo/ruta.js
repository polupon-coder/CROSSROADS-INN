// Búsqueda de rutas A* sobre la rejilla del mapa, con suavizado por línea de visión.
import { CELDA } from '../mapa.js';

class Monticulo {
  constructor() { this.a = []; }
  push(n, f) { const a = this.a; a.push([f, n]); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top[1]; }
  get size() { return this.a.length; }
}

const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

export function buscarRuta(mapa, x0, z0, x1, z1) {
  const { gw, gh } = mapa;
  const ini = mapa.puntoLibre(x0, z0), fin = mapa.puntoLibre(x1, z1);
  const [si, sj] = mapa.celdaDe(ini.x, ini.z), [ti, tj] = mapa.celdaDe(fin.x, fin.z);
  if (lineaLibre(mapa, x0, z0, fin.x, fin.z)) return [{ x: fin.x, z: fin.z }];
  const N = gw * gh, g = new Float32Array(N).fill(Infinity), de = new Int32Array(N).fill(-1), cerrado = new Uint8Array(N);
  const s = sj * gw + si, t = tj * gw + ti;
  g[s] = 0; const abiertos = new Monticulo(); abiertos.push(s, 0);
  const h = (i, j) => { const dx = Math.abs(i - ti), dy = Math.abs(j - tj); return (dx + dy) + (1.414 - 2) * Math.min(dx, dy); };
  let iter = 0;
  while (abiertos.size && iter++ < 60000) {
    const c = abiertos.pop(); if (cerrado[c]) continue; cerrado[c] = 1;
    if (c === t) break;
    const ci = c % gw, cj = (c / gw) | 0;
    for (const [di, dj, coste] of DIRS) {
      const ni = ci + di, nj = cj + dj;
      if (!mapa.transitableCelda(ni, nj)) continue;
      if (di && dj && (!mapa.transitableCelda(ci + di, cj) || !mapa.transitableCelda(ci, cj + dj))) continue;
      const n = nj * gw + ni; if (cerrado[n]) continue;
      const v = mapa.velocidadEn((ni + 0.5) * CELDA, (nj + 0.5) * CELDA);
      const ng = g[c] + coste / Math.max(0.3, v);
      if (ng < g[n]) { g[n] = ng; de[n] = c; abiertos.push(n, ng + h(ni, nj) * 0.85); }
    }
  }
  let meta = t;
  if (de[t] === -1 && t !== s) {
    // destino sin paso (al otro lado de una puerta cerrada, de un foso…): se va a la celda alcanzada más cercana a él
    let mejor = -1, md = Infinity;
    for (let c = 0; c < N; c++) if (cerrado[c]) { const d = (c % gw - ti) ** 2 + (((c / gw) | 0) - tj) ** 2; if (d < md) { md = d; mejor = c; } }
    if (mejor < 0 || mejor === s) return [{ x: ini.x, z: ini.z }];
    meta = mejor;
  }
  const celdas = []; for (let c = meta; c !== -1 && c !== s; c = de[c]) celdas.push(c);
  celdas.reverse();
  const pts = celdas.map(c => ({ x: (c % gw + 0.5) * CELDA, z: (((c / gw) | 0) + 0.5) * CELDA }));
  if (meta === t) pts[pts.length - 1] = { x: fin.x, z: fin.z };
  // suavizado
  const out = []; let ax = x0, az = z0, k = 0;
  while (k < pts.length) {
    let far = k;
    for (let m = pts.length - 1; m > k; m--) if (lineaLibre(mapa, ax, az, pts[m].x, pts[m].z)) { far = m; break; }
    out.push(pts[far]); ax = pts[far].x; az = pts[far].z; k = far + 1;
  }
  return out;
}

export function lineaLibre(mapa, x0, z0, x1, z1) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / (CELDA * 0.5));
  for (let k = 1; k <= n; k++) {
    const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
    if (!mapa.transitable(x, z)) return false;
    // evita atajos por suelos muy lentos (pantano) cuando hay alternativa
  }
  return true;
}
