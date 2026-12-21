// Búsqueda de rutas A* sobre la rejilla del mapa, con suavizado por línea de visión.
import { CELDA } from '../mapa.js';

// Montículo mínimo con dos listas paralelas (prioridad y nodo): mismas comparaciones e intercambios que con pares [f, n],
// así que saca los nodos en el mismo orden, sin crear un par por cada inserción.
class Monticulo {
  constructor() { this.f = []; this.n = []; this.len = 0; }
  vaciar() { this.len = 0; }
  push(n, f) {
    const F = this.f, N = this.n; let i = this.len++; F[i] = f; N[i] = n;
    while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= F[i]) break; const tf = F[p]; F[p] = F[i]; F[i] = tf; const tn = N[p]; N[p] = N[i]; N[i] = tn; i = p; }
  }
  pop() {
    const F = this.f, N = this.n, top = N[0], u = --this.len;
    if (u > 0) {
      F[0] = F[u]; N[0] = N[u]; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < u && F[l] < F[m]) m = l; if (r < u && F[r] < F[m]) m = r; if (m === i) break; const tf = F[m]; F[m] = F[i]; F[i] = tf; const tn = N[m]; N[m] = N[i]; N[i] = tn; i = m; }
    }
    return top;
  }
  get size() { return this.len; }
}

// Memoria de la búsqueda reutilizada entre llamadas: una marca por búsqueda dice qué celdas tienen datos de esta vez
// (así no se crean ni se rellenan tres tablas del tamaño del mapa en cada ruta).
const MEM = { N: 0, g: null, de: null, vista: null, cerrada: null, marca: 0, abiertos: new Monticulo() };
function memoria(N) {
  if (MEM.N !== N || MEM.marca >= 0x7fffffff) { MEM.N = N; MEM.g = new Float32Array(N); MEM.de = new Int32Array(N); MEM.vista = new Int32Array(N); MEM.cerrada = new Int32Array(N); MEM.marca = 0; }
  MEM.marca++; MEM.abiertos.vaciar(); return MEM;
}

const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
const DI = DIRS.map(d => d[0]), DJ = DIRS.map(d => d[1]), DC = DIRS.map(d => d[2]);

// Divisor del coste de entrar en cada celda (max(0,3, velocidad del suelo)), calculado una vez por mapa
// y rehecho si cambian los puentes (calcularBloqueo crea otra tabla esPuente).
function divisores(mapa) {
  const c = mapa._divRuta;
  if (c && c.pu === mapa.esPuente && c.suelo === mapa.suelo) return c.d;
  const { gw, gh } = mapa, d = new Float64Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) d[j * gw + i] = Math.max(0.3, mapa.velocidadEn((i + 0.5) * CELDA, (j + 0.5) * CELDA));
  mapa._divRuta = { pu: mapa.esPuente, suelo: mapa.suelo, d };
  return d;
}

export function buscarRuta(mapa, x0, z0, x1, z1) {
  const { gw, gh } = mapa;
  const ini = mapa.puntoLibre(x0, z0), fin = mapa.puntoLibre(x1, z1);
  const [si, sj] = mapa.celdaDe(ini.x, ini.z), [ti, tj] = mapa.celdaDe(fin.x, fin.z);
  if (lineaLibre(mapa, x0, z0, fin.x, fin.z)) return [{ x: fin.x, z: fin.z }];
  const N = gw * gh, Mm = memoria(N), { g, de, vista, cerrada, marca } = Mm, abiertos = Mm.abiertos;
  // sin marca de esta búsqueda: g = Infinity, de = -1, sin cerrar (como recién creadas)
  const G = c => vista[c] === marca ? g[c] : Infinity, DE = c => vista[c] === marca ? de[c] : -1, cerrado = c => cerrada[c] === marca;
  const B = mapa.bloqueo, DIV = divisores(mapa);
  const s = sj * gw + si, t = tj * gw + ti;
  vista[s] = marca; g[s] = 0; de[s] = -1; abiertos.push(s, 0);
  const h = (i, j) => { const dx = Math.abs(i - ti), dy = Math.abs(j - tj); return (dx + dy) + (1.414 - 2) * Math.min(dx, dy); };
  let iter = 0;
  while (abiertos.size && iter++ < 60000) {
    const c = abiertos.pop(); if (cerrado(c)) continue; cerrada[c] = marca;
    if (c === t) break;
    const ci = c % gw, cj = (c / gw) | 0, gc = g[c];
    for (let q = 0; q < 8; q++) {
      const di = DI[q], dj = DJ[q], ni = ci + di, nj = cj + dj;
      if (ni < 0 || nj < 0 || ni >= gw || nj >= gh || B[nj * gw + ni] !== 0) continue; // como transitableCelda
      if (di && dj && (B[cj * gw + ci + di] !== 0 || B[(cj + dj) * gw + ci] !== 0)) continue; // sin colarse en diagonal
      const n = nj * gw + ni; if (cerrada[n] === marca) continue;
      const ng = gc + DC[q] / DIV[n];
      if (ng < (vista[n] === marca ? g[n] : Infinity)) { vista[n] = marca; g[n] = ng; de[n] = c; abiertos.push(n, ng + h(ni, nj) * 0.85); }
    }
  }
  let meta = t;
  if (DE(t) === -1 && t !== s) {
    // destino sin paso (al otro lado de una puerta cerrada, de un foso…): se va a la celda alcanzada más cercana a él
    let mejor = -1, md = Infinity;
    for (let c = 0; c < N; c++) if (cerrado(c)) { const d = (c % gw - ti) ** 2 + (((c / gw) | 0) - tj) ** 2; if (d < md) { md = d; mejor = c; } }
    if (mejor < 0 || mejor === s) return [{ x: ini.x, z: ini.z }];
    meta = mejor;
  }
  const celdas = []; for (let c = meta; c !== -1 && c !== s; c = DE(c)) celdas.push(c);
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
