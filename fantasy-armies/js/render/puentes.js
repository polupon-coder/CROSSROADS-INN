// Puentes propios por raza (sin modelo): siguen la altura de paso del mapa (de orilla a orilla, en arco suave)
// y cada pueblo los construye a su manera. Estilo por puente (o.estilo) o por mapa (estiloPuente); por defecto 'humanos'.
import * as THREE from 'three';

const PI = Math.PI;

export function puentesPropios(M) {
  const pos = [], col = [];
  let semilla = 11; const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (const p of M.puentes) {
    const est = ESTILOS[p.estilo] ? p.estilo : 'humanos';
    const K = kit(M, p, pos, col, rnd);
    ESTILOS[est](K);
    escollera(K, est);
    if (M.tono === 'nieve') for (let lx = -K.L / 2 + 0.8; lx < K.L / 2 - 0.5; lx += 0.9 + rnd() * 0.6) for (const sd of [-1, 1]) { // ventisqueros junto a los pretiles
      const lz = sd * (K.W / 2 - 0.55 - rnd() * 0.3), y0 = K.y(lx) + 0.02, r = 0.45 + rnd() * 0.35;
      K.poste(lx, lz, y0, y0 + 0.14 + rnd() * 0.12, r, r * 0.45, [2.1, 1.96, 1.8], 6);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); manchar(g, M); aclarar(g, M);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true; return m;
}

// Manchas del uso y la intemperie (por triángulo, en coordenadas del mundo): suciedad oscura, musgo
// y, junto al agua, la piedra o la madera húmeda. Así el puente no se ve de un solo tono plano.
export function aclarar(g, M) { // puenteClaro: más claros y beige, como el camino de tierra (conservando las manchas)
  if (!M.puenteClaro) return;
  const C = g.attributes.color.array, f = M.puenteClaro;
  for (let i = 0; i < C.length; i += 3) { if (C[i] > 1.5) continue; const l = C[i] * 0.3 + C[i + 1] * 0.59 + C[i + 2] * 0.11;
    C[i] += (l * 1.42 - C[i]) * f; C[i + 1] += (l * 1.02 - C[i + 1]) * f; C[i + 2] += (l * 0.56 - C[i + 2]) * f; } // (en lineal: el tono del camino)
}
export function manchar(g, M) {
  const P = g.attributes.position.array, C = g.attributes.color.array, nieve = M.tono === 'nieve', agua = M.nivelAgua ?? -99;
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < P.length; i += 9) {
    if (C[i] > 1.5) continue; // nieve: limpia
    const x = (P[i] + P[i + 3] + P[i + 6]) / 3, y = (P[i + 1] + P[i + 4] + P[i + 7]) / 3, z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3;
    const n = Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.4) * Math.cos(z * 0.77 - x * 0.29) + 0.45 * Math.sin(x * 2.3 + z * 1.9) + 0.2 * Math.sin(x * 5.1 - z * 4.7);
    const sucio = ss(0.45, 0.95, n), musgo = nieve ? 0 : ss(-0.55, -1.0, n), humedo = ss(1.6, 0, y - agua);
    const az = 0.94 + ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 + 1) % 1 * 0.12; // matiz propio de cada triángulo
    const k = [
      az * (1 - 0.3 * sucio) * (1 - 0.2 * musgo) * (1 - 0.32 * humedo),
      az * (1 - 0.33 * sucio) * (1 - 0.06 * musgo) * (1 - 0.24 * humedo),
      az * (1 - 0.36 * sucio) * (1 - 0.3 * musgo) * (1 - 0.3 * humedo)];
    for (let v = 0; v < 9; v += 3) { C[i + v] *= k[0]; C[i + v + 1] *= k[1]; C[i + v + 2] *= k[2]; }
  }
}

// Herramientas de un puente, en coordenadas locales [lx (a lo largo), y, lz (a lo ancho)]
function kit(M, p, pos, col, rnd) {
  const c = Math.cos(p.r), s = Math.sin(p.r), L = p.largo + 1.2, W = p.ancho, N = 14;
  const mundo = (lx, y, lz) => [p.x + lx * c + lz * s, y, p.z - lx * s + lz * c];
  const cotas = [], suelo = [];
  for (let i = 0; i <= N; i++) {
    const lx = -L / 2 + L * i / N, [x, , z] = mundo(lx, 0, 0);
    cotas.push(M.alturaPaso(x, z) + 0.05);
    suelo.push(Math.min(M.altura(x, z), ...[-W / 2, W / 2].map(lz => { const q = mundo(lx, 0, lz); return M.altura(q[0], q[2]); })));
  }
  const gmin = Math.min(...suelo) - 0.8;
  const y = lx => { const f = Math.min(N, Math.max(0, (lx + L / 2) / L * N)), i = Math.min(N - 1, Math.floor(f)), t = f - i; return cotas[i] * (1 - t) + cotas[i + 1] * t; };
  const sueloEn = lx => { const f = Math.min(N, Math.max(0, (lx + L / 2) / L * N)), i = Math.min(N - 1, Math.floor(f)), t = f - i; return suelo[i] * (1 - t) + suelo[i + 1] * t - 0.6; };
  // en los mapas nevados, la nieve se posa en las caras que miran arriba
  const nieve = M.tono === 'nieve', NIEVE = [2.2, 2.04, 1.84]; // más de 1: el material del puente se ilumina menos que el suelo y así iguala su nieve
  const tri = (a, b, d, rgb, v = 0.9 + rnd() * 0.2) => {
    if (nieve) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = cruz(u, w), l = Math.hypot(...n) || 1;
      const cx = (a[0] + b[0] + d[0]) / 3, cy = (a[1] + b[1] + d[1]) / 3, cz = (a[2] + b[2] + d[2]) / 3;
      if (Math.abs(n[1]) / l > 0.72) { const k = 0.9 + rnd() * 0.1; rgb = [rgb[0] + (NIEVE[0] - rgb[0]) * k, rgb[1] + (NIEVE[1] - rgb[1]) * k, rgb[2] + (NIEVE[2] - rgb[2]) * k]; v = 0.97 + rnd() * 0.06; } // nieve pareja, sin franja de rodada
    }
    for (const q of [a, b, d]) { const w = mundo(q[0], q[1], q[2]); pos.push(w[0], w[1], w[2]); col.push(rgb[0] * v, rgb[1] * v, rgb[2] * v); }
  };
  // cara de cuatro esquinas: tono apenas distinto de la vecina (sin franjas marcadas entre tramos o tablas)
  const quad = (a, b, d, e, rgb) => { const v = 0.96 + rnd() * 0.08; tri(a, b, d, rgb, v); tri(a, d, e, rgb, v); };
  // cara de arriba triangulada: rejilla de triángulos de ~0,7 m con diagonales alternas y matices suaves por triángulo
  const losa = (a, b, d, e, rgb) => {
    const la = Math.hypot(b[0] - a[0], b[2] - a[2]), lb = Math.hypot(e[0] - a[0], e[2] - a[2]);
    const nu = Math.min(6, Math.max(1, Math.round(la / 0.7))), nv = Math.min(6, Math.max(1, Math.round(lb / 0.7)));
    if (nu * nv === 1) { const v = 0.96 + rnd() * 0.08; tri(a, b, d, rgb, v); tri(a, d, e, rgb, 0.96 + rnd() * 0.08); return; }
    const P = (u, w) => [0, 1, 2].map(k => (a[k] * (1 - u) + b[k] * u) * (1 - w) + (e[k] * (1 - u) + d[k] * u) * w);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const A = P(i / nu, j / nv), B = P((i + 1) / nu, j / nv), C = P((i + 1) / nu, (j + 1) / nv), D = P(i / nu, (j + 1) / nv);
      const v = () => 0.95 + rnd() * 0.1;
      if ((i + j) % 2) { tri(A, B, C, rgb, v()); tri(A, C, D, rgb, v()); } else { tri(A, B, D, rgb, v()); tri(B, C, D, rgb, v()); }
    }
  };
  // prisma de 8 esquinas: b = 4 de abajo, t = 4 de arriba (en el mismo orden)
  const caja8 = (b, t, rgb) => {
    losa(t[0], t[1], t[2], t[3], rgb); quad(b[0], b[1], b[2], b[3], tono(rgb, 0.7));
    for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; quad(b[k], b[k2], t[k2], t[k], rgb); }
  };
  // caja alineada con el puente: de lx0 a lx1, de lz0 a lz1, alturas de base y techo en cada extremo
  const caja = (lx0, lx1, lz0, lz1, yb0, yt0, yb1 = yb0, yt1 = yt0, rgb) => caja8(
    [[lx0, yb0, lz0], [lx1, yb1, lz0], [lx1, yb1, lz1], [lx0, yb0, lz1]],
    [[lx0, yt0, lz0], [lx1, yt1, lz0], [lx1, yt1, lz1], [lx0, yt0, lz1]], rgb);
  // viga de sección g×h entre dos puntos
  const viga = (A, B, g, rgb, h = g) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1, u = d.map(v => v / l);
    let a = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let e1 = cruz(u, a); const n1 = Math.hypot(...e1); e1 = e1.map(v => v / n1 * g / 2);
    let e2 = cruz(e1, u); const n2 = Math.hypot(...e2); e2 = e2.map(v => v / n2 * h / 2);
    const esq = P => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [P[0] + e1[0] * i + e2[0] * j, P[1] + e1[1] * i + e2[1] * j, P[2] + e1[2] * i + e2[2] * j]);
    caja8(esq(A), esq(B), rgb);
  };
  // bola facetada (octaedro con las puntas movidas)
  const bola = (x, yy, z, r, rgb, sy = 1) => {
    const j = () => 0.8 + rnd() * 0.4, v = [[r * j(), 0, 0], [-r * j(), 0, 0], [0, r * sy * j(), 0], [0, -r * sy * j(), 0], [0, 0, r * j()], [0, 0, -r * j()]].map(q => [q[0] + x, q[1] + yy, q[2] + z]);
    for (const [a, b, d] of [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]]) tri(v[a], v[b], v[d], rgb);
  };
  // poste de n lados (más fino arriba)
  const poste = (x, z, y0, y1, r0, r1, rgb, n = 5) => {
    for (let k = 0; k < n; k++) {
      const a0 = k / n * 2 * PI, a1 = (k + 1) / n * 2 * PI;
      quad([x + Math.cos(a0) * r0, y0, z + Math.sin(a0) * r0], [x + Math.cos(a1) * r0, y0, z + Math.sin(a1) * r0], [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1], [x + Math.cos(a0) * r1, y1, z + Math.sin(a0) * r1], rgb);
      if (r1 > 0.02) tri([x, y1, z], [x + Math.cos(a0) * r1, y1, z + Math.sin(a0) * r1], [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1], rgb);
    }
  };
  const alturaEn = (lx, lz) => { const q = mundo(lx, 0, lz); return M.altura(q[0], q[2]); };
  return { L, W, N, cotas, gmin, y, sueloEn, alturaEn, agua: M.nivelAgua ?? -99, tri, quad, caja, caja8, viga, bola, poste, rnd };
}
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tono = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const tramos = (K, n, f) => { for (let i = 0; i < n; i++) f(-K.L / 2 + K.L * i / n, -K.L / 2 + K.L * (i + 1) / n, i); };

// arco bajo el tablero: de gmin en los estribos a 'techo' en el centro (forma: 0.5 círculo, <0.5 más apuntado)
function arcoDe(K, luz, forma = 0.5, margen = 1.05) {
  const techo = Math.min(...K.cotas.slice(3, K.N - 2)) - margen;
  return lx => { const u = lx / (K.L * luz); return Math.abs(u) >= 1 ? K.gmin : K.gmin + Math.max(0, techo - K.gmin) * Math.pow(1 - u * u, forma); };
}
// muros laterales hasta el arco (o hasta el suelo) e intradós
function costados(K, arco, piedra, bajo, b, esp, n = K.N) {
  tramos(K, n, (l0, l1) => {
    const y0 = K.y(l0), y1 = K.y(l1), a0 = Math.min(arco(l0), y0 - esp), a1 = Math.min(arco(l1), y1 - esp);
    for (const sg of [-1, 1]) K.quad([l0, a0, sg * b], [l1, a1, sg * b], [l1, y1, sg * b], [l0, y0, sg * b], piedra);
    K.quad([l0, a0, -b], [l0, a0, b], [l1, a1, b], [l1, a1, -b], bajo);
  });
}
// tablero de una pieza entre lz0 y lz1 (grosor g): una sola rejilla continua de punta a punta, con diagonales
// al azar, sin juntas entre tramos (las tapas interiores se colaban como líneas oscuras)
function tablero(K, lz0, lz1, rgb, g = 0.12, n = K.N, rgb2 = null) {
  const c = () => { if (!rgb2) return rgb; const t = K.rnd() < 0.5 ? K.rnd() * 0.3 : 0.7 + K.rnd() * 0.3; return [0, 1, 2].map(k => rgb[k] + (rgb2[k] - rgb[k]) * t); };
  const nu = Math.max(n, Math.round(K.L / 0.7)), nv = Math.min(8, Math.max(1, Math.round((lz1 - lz0) / 0.7)));
  const X = i => -K.L / 2 + K.L * i / nu, Z = j => lz0 + (lz1 - lz0) * j / nv, P = (i, j) => [X(i), K.y(X(i)), Z(j)];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1), v = () => 0.95 + K.rnd() * 0.1;
    if (K.rnd() < 0.5) { K.tri(A, B, C, c(), v()); K.tri(A, C, D, c(), v()); } else { K.tri(A, B, D, c(), v()); K.tri(B, C, D, c(), v()); }
  }
  const bajo = tono(rgb, 0.7);
  for (let i = 0; i < nu; i++) {
    const x0 = X(i), x1 = X(i + 1), y0 = K.y(x0), y1 = K.y(x1);
    K.quad([x0, y0 - g, lz0], [x1, y1 - g, lz0], [x1, y1 - g, lz1], [x0, y0 - g, lz1], bajo);
    K.quad([x0, y0 - g, lz0], [x1, y1 - g, lz0], [x1, y1, lz0], [x0, y0, lz0], rgb);
    K.quad([x0, y0 - g, lz1], [x1, y1 - g, lz1], [x1, y1, lz1], [x0, y0, lz1], rgb);
  }
  for (const x of [-K.L / 2, K.L / 2]) K.quad([x, K.y(x) - g, lz0], [x, K.y(x) - g, lz1], [x, K.y(x), lz1], [x, K.y(x), lz0], rgb);
}

// escollera: bloques de piedra amontonados al pie de los estribos, en las dos orillas y a los dos lados,
// donde el terreno baja hacia el agua (asientan el puente en la orilla)
function escollera(K, est) {
  const tonos = est === 'elfos' ? [[0.7, 0.69, 0.63], [0.58, 0.58, 0.54]] : est === 'orcos' || est === 'bestiales' ? [[0.42, 0.37, 0.31], [0.33, 0.29, 0.25]] : [[0.6, 0.55, 0.47], [0.46, 0.42, 0.36]];
  for (const ex of [-1, 1]) for (const sg of [-1, 1]) for (let k = 0; k < 7; k++) {
    const lx = ex * K.L / 2 * (0.5 + K.rnd() * 0.42), lz = sg * (K.W / 2 + 0.15 + K.rnd() * 0.9), h = K.alturaEn(lx, lz);
    if (h < K.agua - 0.7 || h > K.agua + 1.6) continue; // solo en la ribera
    const r = 0.28 + K.rnd() * 0.32; K.bola(lx, Math.max(h, K.agua - 0.15) + r * 0.25, lz, r, tonos[K.rnd() < 0.5 ? 0 : 1], 0.6 + K.rnd() * 0.3);
  }
}

const ESTILOS = {
  // Humanos: arco de piedra con camino de tierra y pretiles; mojones con farol en los extremos
  humanos(K) {
    const PIEDRA = [0.74, 0.66, 0.53], CAMINO = [0.8, 0.67, 0.48], BORDE = [0.67, 0.59, 0.47], BAJO = [0.47, 0.41, 0.33];
    const b = K.W / 2, pr = 0.35, alto = 0.45, arco = arcoDe(K, 0.36);
    tablero(K, -b + pr, b - pr, CAMINO, 0.05);
    // enlosado: hiladas de losas a lo ancho, juntas alternas, más gastadas y terrosas por el centro (rodadas)
    { const z0 = -b + pr + 0.42, z1 = b - pr - 0.42, LOSA = [[0.7, 0.63, 0.51], [0.62, 0.56, 0.45], [0.76, 0.69, 0.57], [0.56, 0.5, 0.4]];
      let u = -K.L / 2 + 0.05, f = 0;
      while (u < K.L / 2 - 0.1) { const lg = 0.55 + K.rnd() * 0.3, l0 = u + 0.03, l1 = Math.min(u + lg, K.L / 2 - 0.05) - 0.03; u += lg; f++;
        let z = z0 - (f % 2 ? 0.35 : 0);
        while (z < z1) { const an = 0.6 + K.rnd() * 0.5, a0 = Math.max(z, z0) + 0.03, a1 = Math.min(z + an, z1) - 0.03; z += an;
          if (a1 - a0 < 0.18 || l1 - l0 < 0.18) continue;
          const zc = (a0 + a1) / 2, rod = Math.min(Math.abs(Math.abs(zc) - (b - pr) * 0.45), 1) < 0.35, base = LOSA[Math.floor(K.rnd() * 4)];
          const col = rod ? [0, 1, 2].map(k => base[k] * 0.55 + CAMINO[k] * 0.45) : base, alza = 0.02 + K.rnd() * 0.03;
          K.caja(l0, l1, a0, a1, K.y(l0) - 0.02, K.y(l0) + alza, K.y(l1) - 0.02, K.y(l1) + alza, col);
        } } }
    costados(K, arco, PIEDRA, BAJO, b, 0.55);
    tramos(K, K.N, (l0, l1) => { for (const sg of [-1, 1]) K.caja(l0, l1, sg * b - (sg > 0 ? pr : 0), sg * b + (sg < 0 ? pr : 0), K.y(l0), K.y(l0) + alto, K.y(l1), K.y(l1) + alto, BORDE); });
    // sillares en relieve por hiladas (siguen la rasante) en las dos caras, recortados por el arco
    const SILLAR = [[0.76, 0.68, 0.55], [0.68, 0.6, 0.48], [0.8, 0.73, 0.6]], bajoDe = lx => Math.min(arco(lx), K.y(lx) - 0.55), HIL = 0.42;
    for (const sg of [-1, 1]) for (let f = 0; f < 9; f++) {
      let u = -K.L / 2 + (f % 2 ? 0.45 : 0) + K.rnd() * 0.2;
      while (u < K.L / 2) {
        const w = 0.7 + K.rnd() * 0.45, l0 = Math.max(u, -K.L / 2) + 0.03, l1 = Math.min(u + w, K.L / 2) - 0.03; u += w;
        if (l1 - l0 < 0.25) continue;
        const t0 = K.y(l0) + alto - f * HIL - 0.03, t1 = K.y(l1) + alto - f * HIL - 0.03, b0 = Math.max(t0 - HIL + 0.06, bajoDe(l0) + 0.02), b1 = Math.max(t1 - HIL + 0.06, bajoDe(l1) + 0.02);
        if (t0 - b0 < 0.12 || t1 - b1 < 0.12) continue;
        const sal = 0.03 + K.rnd() * 0.05;
        K.caja(l0, l1, sg > 0 ? b : -b - sal, sg > 0 ? b + sal : -b, b0, t0, b1, t1, SILLAR[Math.floor(K.rnd() * 3)]);
      }
    }
    // dovelas del arco: piezas radiales que sobresalen, en dos tonos alternos
    { const pasos = 26; let n = 0;
      for (let i = 0; i < pasos; i++) {
        const l0 = -K.L * 0.36 + K.L * 0.72 * i / pasos + 0.025, l1 = -K.L * 0.36 + K.L * 0.72 * (i + 1) / pasos - 0.025;
        const a0 = arco(l0), a1 = arco(l1); if (a0 <= K.gmin + 0.05 && a1 <= K.gmin + 0.05) continue;
        if (a0 > K.y(l0) - 0.6 || a1 > K.y(l1) - 0.6) continue;
        const col = n++ % 2 ? [0.62, 0.55, 0.44] : [0.82, 0.75, 0.62], d = 0.55 + (n % 3 === 0 ? 0.15 : 0);
        for (const sg of [-1, 1]) K.caja(l0, l1, sg > 0 ? b : -b - 0.12, sg > 0 ? b + 0.12 : -b, a0 - 0.04, a0 + d, a1 - 0.04, a1 + d, col);
      } }
    // albardilla: piezas de remate sobre los pretiles, algo más anchas, con juntas
    for (const sg of [-1, 1]) for (let u = -K.L / 2; u < K.L / 2 - 0.1; u += 0.92) { const l0 = u + 0.03, l1 = Math.min(u + 0.92, K.L / 2) - 0.03;
      K.caja(l0, l1, sg > 0 ? b - pr - 0.05 : -b - 0.07, sg > 0 ? b + 0.07 : -b + pr + 0.05, K.y(l0) + alto, K.y(l0) + alto + 0.1, K.y(l1) + alto, K.y(l1) + alto + 0.1, K.rnd() < 0.5 ? [0.8, 0.73, 0.6] : [0.72, 0.65, 0.53]); }
    // contrafuertes donde arranca el arco y empedrado junto a los pretiles
    for (const ex of [-1, 1]) { const lx = ex * K.L * 0.36, l0 = lx - 0.35, l1 = lx + 0.35;
      for (const sg of [-1, 1]) K.caja(l0, l1, sg > 0 ? b : -b - 0.32, sg > 0 ? b + 0.32 : -b, K.gmin, K.y(l0) - 0.1, K.gmin, K.y(l1) - 0.1, [0.7, 0.62, 0.5]); }
    for (const sg of [-1, 1]) for (let u = -K.L / 2 + 0.2; u < K.L / 2 - 0.4; u += 0.36 + K.rnd() * 0.12) { const l0 = u, l1 = u + 0.3, z = sg * (b - pr - 0.22 - K.rnd() * 0.12);
      K.caja(l0, l1, z - 0.13, z + 0.13, K.y(l0) - 0.02, K.y(l0) + 0.035, K.y(l1) - 0.02, K.y(l1) + 0.035, K.rnd() < 0.5 ? [0.66, 0.6, 0.5] : [0.56, 0.5, 0.42]); }
    // hiedra que cuelga del pretil en algunos tramos
    for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) { const lx = (K.rnd() - 0.5) * K.L * 0.8, yt = K.y(lx) + alto, lg = 0.6 + K.rnd() * 1.1, z = sg * (b + 0.1);
      for (let h = 0; h < 4; h++) { const dx = (K.rnd() - 0.5) * 0.5, l2 = lg * (0.5 + K.rnd() * 0.5); K.tri([lx + dx - 0.16, yt, z], [lx + dx + 0.16, yt, z], [lx + dx + (K.rnd() - 0.5) * 0.2, yt - l2, z], K.rnd() < 0.5 ? [0.3, 0.42, 0.18] : [0.24, 0.34, 0.14]); } }
    for (const lx of [-K.L / 2, K.L / 2]) {
      K.caja(lx - 0.01, lx + 0.01, -b, b, K.gmin, K.y(lx) + alto, K.gmin, K.y(lx) + alto, PIEDRA);
      for (const sg of [-1, 1]) { const x = lx - Math.sign(lx) * 0.4, z = sg * (b - pr / 2); K.caja(x - 0.35, x + 0.35, z - 0.35, z + 0.35, K.y(x), K.y(x) + 1.3, K.y(x), K.y(x) + 1.3, PIEDRA); K.bola(x, K.y(x) + 1.55, z, 0.25, [1, 0.8, 0.4]); }
    }
  },
  // Elfos: un solo arco alto y esbelto de piedra blanca, losas claras con una banda verde agua,
  // barandilla fina de balaustres y pilares con remate dorado
  elfos(K) {
    const BLANCO = [0.86, 0.84, 0.77], LOSA = [0.74, 0.72, 0.64], BANDA = [0.36, 0.62, 0.58], BAJO = [0.48, 0.5, 0.48], ORO = [0.9, 0.74, 0.36];
    const b = K.W / 2, arco = arcoDe(K, 0.47, 0.32, 0.75);
    tablero(K, -b + 0.15, b - 0.15, LOSA, 0.1);
    tramos(K, K.N, (l0, l1) => K.caja(l0, l1, -0.35, 0.35, K.y(l0) - 0.05, K.y(l0) + 0.025, K.y(l1) - 0.05, K.y(l1) + 0.025, BANDA));
    costados(K, arco, BLANCO, BAJO, b, 0.35);
    tramos(K, K.N, (l0, l1) => { for (const sg of [-1, 1]) K.caja(l0, l1, sg * b - 0.09, sg * b + 0.09, K.y(l0) + 0.95, K.y(l0) + 1.07, K.y(l1) + 0.95, K.y(l1) + 1.07, BLANCO); }); // pasamanos
    for (let lx = -K.L / 2 + 0.6; lx < K.L / 2 - 0.3; lx += 0.7) for (const sg of [-1, 1]) K.poste(lx, sg * b, K.y(lx), K.y(lx) + 0.96, 0.08, 0.05, BLANCO, 4); // balaustres
    for (const lx of [-K.L / 2 + 0.3, K.L / 2 - 0.3]) for (const sg of [-1, 1]) {
      const z = sg * b, y0 = K.y(lx);
      K.poste(lx, z, y0, y0 + 2.6, 0.22, 0.14, BLANCO, 6); K.poste(lx, z, y0 + 2.6, y0 + 3.4, 0.14, 0.01, ORO, 6);
      K.bola(lx, y0 + 2.75, z, 0.28, [0.75, 0.95, 0.85], 1.3);
    }
    // nervio del arco (moldura) por fuera
    tramos(K, 20, (l0, l1) => { for (const sg of [-1, 1]) if (arco(l0) > K.gmin + 0.05 || arco(l1) > K.gmin + 0.05) K.viga([l0, Math.min(arco(l0), K.y(l0) - 0.35), sg * (b + 0.08)], [l1, Math.min(arco(l1), K.y(l1) - 0.35), sg * (b + 0.08)], 0.22, ORO, 0.3); });
  },
  // Enanos: granito oscuro, macizo y plano sobre pilas cuadradas con tajamar; pretiles almenados
  // con banda de bronce y bloques de esquina con remate dorado
  enanos(K) {
    const GRANITO = [0.4, 0.38, 0.38], OSC = [0.28, 0.27, 0.28], LOSA = [0.34, 0.33, 0.34], BRONCE = [0.7, 0.5, 0.22];
    const b = K.W / 2, grosor = 1.3;
    tablero(K, -b + 0.6, b - 0.6, LOSA, 0.1);
    tramos(K, K.N, (l0, l1) => {
      for (const sg of [-1, 1]) K.caja(l0, l1, sg > 0 ? b - 0.6 : -b, sg > 0 ? b : -b + 0.6, K.y(l0) - grosor, K.y(l0) + 0.75, K.y(l1) - grosor, K.y(l1) + 0.75, GRANITO);
      K.caja(l0, l1, -b + 0.6, b - 0.6, K.y(l0) - grosor, K.y(l0) - 0.1, K.y(l1) - grosor, K.y(l1) - 0.1, OSC);
      for (const sg of [-1, 1]) K.caja(l0, l1, sg * b - 0.06, sg * b + 0.06, K.y(l0) - 0.7, K.y(l0) - 0.45, K.y(l1) - 0.7, K.y(l1) - 0.45, BRONCE);
    });
    for (let lx = -K.L / 2 + 0.8; lx < K.L / 2 - 0.5; lx += 1.5) for (const sg of [-1, 1]) { const z0 = sg > 0 ? b - 0.6 : -b; K.caja(lx - 0.35, lx + 0.35, z0, z0 + 0.6, K.y(lx) + 0.75, K.y(lx) + 1.2, K.y(lx) + 0.75, K.y(lx) + 1.2, GRANITO); }
    for (const lx of [-K.L / 4, K.L / 4]) { // pilas con tajamar
      const yb = K.gmin, yt = K.y(lx) - grosor;
      K.caja(lx - 0.9, lx + 0.9, -b + 0.2, b - 0.2, yb, yt, yb, yt, OSC);
      for (const sg of [-1, 1]) K.caja8([[lx - 0.9, yb, sg * (b - 0.2)], [lx + 0.9, yb, sg * (b - 0.2)], [lx, yb, sg * (b + 1.1)], [lx, yb, sg * (b + 1.1)]], [[lx - 0.9, yt, sg * (b - 0.2)], [lx + 0.9, yt, sg * (b - 0.2)], [lx, yt - 0.6, sg * (b + 0.4)], [lx, yt - 0.6, sg * (b + 0.4)]], GRANITO);
    }
    for (const lx of [-K.L / 2, K.L / 2]) {
      K.caja(lx - 0.01, lx + 0.01, -b, b, K.gmin, K.y(lx) + 0.75, K.gmin, K.y(lx) + 0.75, GRANITO);
      for (const sg of [-1, 1]) { const x = lx - Math.sign(lx) * 0.6, z = sg * (b - 0.3), y0 = K.y(x); K.caja(x - 0.6, x + 0.6, z - 0.6, z + 0.6, y0 - 0.5, y0 + 1.9, y0 - 0.5, y0 + 1.9, OSC); K.caja(x - 0.4, x + 0.4, z - 0.4, z + 0.4, y0 + 1.9, y0 + 2.3, y0 + 1.9, y0 + 2.3, BRONCE); }
    }
  },
  // Orcos: tablones toscos sobre caballetes de troncos en aspa, estacas afiladas con punta roja
  // y una cadena de hierro por baranda; cuernos en los postes de entrada
  orcos(K) {
    const MAD = [0.32, 0.21, 0.13], MAD_O = [0.27, 0.175, 0.11], HIERRO = [0.26, 0.25, 0.25], ROJO = [0.55, 0.12, 0.08], HUESO = [0.85, 0.79, 0.64];
    const b = K.W / 2;
    for (let lx = -K.L / 2; lx < K.L / 2 - 0.2; lx += 0.55) { // tablones cruzados, desiguales
      const w = 0.42 + K.rnd() * 0.1, sob = K.rnd() * 0.5, y0 = K.y(lx + w / 2), d = (K.rnd() - 0.5) * 0.08;
      K.caja(lx, lx + w, -b - sob, b + K.rnd() * 0.5, y0 - 0.16 + d, y0 + d, y0 - 0.16 - d, y0 - d, K.rnd() < 0.3 ? MAD_O : MAD);
    }
    tramos(K, 6, (l0, l1) => { for (const sg of [-0.6, 0.6]) // largueros
      K.viga([l0, K.y(l0) - 0.35, sg * b], [l1, K.y(l1) - 0.35, sg * b], 0.4, MAD_O); });
    for (const lx of [-K.L / 3, 0, K.L / 3]) { // caballetes
      const yt = K.y(lx) - 0.5, yb = K.sueloEn(lx);
      for (const sg of [-1, 1]) K.viga([lx, yt, sg * (b - 0.4)], [lx, yb, sg * (b + 0.6)], 0.38, MAD);
      K.viga([lx, yt, -b + 0.4], [lx, yb + (yt - yb) * 0.15, b + 0.2], 0.24, MAD_O); K.viga([lx, yt, b - 0.4], [lx, yb + (yt - yb) * 0.15, -b - 0.2], 0.24, MAD_O);
    }
    const postes = [];
    for (let lx = -K.L / 2 + 0.4; lx <= K.L / 2 - 0.3; lx += K.L / 6.2) for (const sg of [-1, 1]) {
      const z = sg * (b + 0.15), y0 = K.y(lx), h = 1.3 + K.rnd() * 0.4;
      K.poste(lx, z, y0 - 0.3, y0 + h, 0.16, 0.13, MAD, 5); K.poste(lx, z, y0 + h, y0 + h + 0.45, 0.13, 0.01, ROJO, 5);
      K.viga([lx, y0 + 0.5, z], [lx, y0 + 1.1, z + sg * 0.9], 0.08, HUESO); // estaca hacia fuera
      postes.push([lx, y0 + h - 0.25, z]);
    }
    for (let k = 0; k + 2 < postes.length; k++) { const A = postes[k], B = postes[k + 2]; if (A[2] !== B[2]) continue; const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.35, A[2]]; K.viga(A, M, 0.09, HIERRO); K.viga(M, B, 0.09, HIERRO); } // cadena caída
    for (const lx of [-K.L / 2 + 0.4, postes[postes.length - 1][0]]) for (const sg of [-1, 1]) { const y0 = K.y(lx) + 1.5, z = sg * (b + 0.15); K.viga([lx, y0, z], [lx + 0.2, y0 + 0.6, z + sg * 0.5], 0.12, HUESO); K.viga([lx + 0.2, y0 + 0.6, z + sg * 0.5], [lx + 0.1, y0 + 1.0, z + sg * 0.3], 0.08, HUESO); }
  },
  // Gnomos: puente de celosía metálica con chapas remachadas en damero, cordones de latón, montantes rojos
  // y pilas azules; ruedas dentadas y faroles en las entradas
  gnomos(K) {
    const COBRE = [0.72, 0.44, 0.24], ACERO = [0.52, 0.54, 0.58], LATON = [0.84, 0.68, 0.32], ROJO = [0.68, 0.24, 0.18], AZUL = [0.26, 0.4, 0.62], LUZ = [1, 0.85, 0.45];
    const b = K.W / 2, n = 10;
    tablero(K, -b + 0.25, b - 0.25, ACERO, 0.14, n, COBRE); // chapa continua de acero y cobre mezclados, sin ranuras
    for (const sg of [-1, 1]) {
      const z = sg * (b - 0.12), alto = 1.5, P = [];
      for (let i = 0; i <= n; i++) { const lx = -K.L / 2 + K.L * i / n; P.push([lx, K.y(lx)]); }
      for (let i = 0; i < n; i++) {
        const [x0, y0] = P[i], [x1, y1] = P[i + 1];
        K.viga([x0, y0 + 0.05, z], [x1, y1 + 0.05, z], 0.2, LATON, 0.24); // cordón inferior
        K.viga([x0, y0 + alto, z], [x1, y1 + alto, z], 0.2, LATON, 0.2); // cordón superior
        K.viga([x0, y0, z], [x0, y0 + alto, z], 0.14, ROJO);
        if (i % 2) K.viga([x0, y0 + alto, z], [x1, y1, z], 0.12, ROJO); else K.viga([x0, y0, z], [x1, y1 + alto, z], 0.12, ROJO);
      }
      K.viga([P[n][0], P[n][1], z], [P[n][0], P[n][1] + alto, z], 0.14, ROJO);
    }
    for (const lx of [-K.L / 4, K.L / 4]) { const yt = K.y(lx) - 0.14, yb = K.sueloEn(lx); for (const sg of [-1, 1]) K.viga([lx, yt, sg * (b - 0.5)], [lx, yb, sg * (b - 0.2)], 0.35, AZUL); K.viga([lx, yt - 0.3, -b + 0.5], [lx, yb + 0.5, b - 0.2], 0.15, AZUL); K.viga([lx, yt - 0.3, b - 0.5], [lx, yb + 0.5, -b + 0.2], 0.15, AZUL); }
    for (const lx of [-K.L / 2 + 0.25, K.L / 2 - 0.25]) for (const sg of [-1, 1]) {
      const z = sg * (b + 0.2), y0 = K.y(lx);
      K.poste(lx, z, y0, y0 + 2.2, 0.12, 0.1, AZUL, 6); K.bola(lx, y0 + 2.4, z, 0.3, LUZ, 1.2);
      const R = 0.55, cy = y0 + 1.1, zz = z + sg * 0.05; // rueda dentada
      for (let k = 0; k < 10; k++) { const a0 = k / 10 * 2 * PI, a1 = (k + 1) / 10 * 2 * PI, r = k % 2 ? R : R * 0.8;
        K.tri([lx, cy, zz], [lx + Math.cos(a0) * r, cy + Math.sin(a0) * r, zz], [lx + Math.cos(a1) * r, cy + Math.sin(a1) * r, zz], LATON); }
    }
  },
  // Bestiales: puente colgante de tablas con huecos, maromas que cuelgan entre dos troncos-tótem
  // con cuernos, y péndolas de cuerda hasta el tablero
  bestiales(K) {
    const TABLA = [0.45, 0.32, 0.2], TABLA_O = [0.4, 0.28, 0.175], CUERDA = [0.66, 0.56, 0.38], TRONCO = [0.34, 0.24, 0.15], HUESO = [0.86, 0.8, 0.66], OCRE = [0.72, 0.42, 0.18];
    const b = K.W / 2 - 0.3;
    for (let lx = -K.L / 2 + 0.6; lx < K.L / 2 - 0.6; lx += 0.62) { const w = 0.38 + K.rnd() * 0.14, y0 = K.y(lx), sx = (K.rnd() - 0.5) * 0.4; K.caja(lx, lx + w, -b + sx, b + sx, y0 - 0.1, y0, K.y(lx + w) - 0.1, K.y(lx + w), K.rnd() < 0.35 ? TABLA_O : TABLA); }
    const x0 = -K.L / 2 + 0.3, x1 = K.L / 2 - 0.3, n = 12;
    for (const sg of [-1, 1]) {
      const z = sg * (b + 0.25), alto = t => 2.0 - 1.15 * Math.sin(t * PI);
      const P = []; for (let i = 0; i <= n; i++) { const t = i / n, lx = x0 + (x1 - x0) * t; P.push([lx, K.y(lx) + alto(t), z]); }
      for (let i = 0; i < n; i++) { K.viga(P[i], P[i + 1], 0.09, CUERDA); K.viga([P[i][0], K.y(P[i][0]) + 0.6 - 0.2, z], [P[i + 1][0], K.y(P[i + 1][0]) + 0.6 - 0.2, z], 0.06, CUERDA); }
      for (let i = 1; i < n; i++) K.viga(P[i], [P[i][0], K.y(P[i][0]), z - sg * 0.15], 0.05, CUERDA);
      for (const [lx, d] of [[x0, -1], [x1, 1]]) {
        const y0 = K.y(lx);
        K.poste(lx, z, y0 - 1.5, y0 + 2.8, 0.32, 0.24, TRONCO, 6);
        K.caja(lx - 0.33, lx + 0.33, z - 0.33, z + 0.33, y0 + 1.2, y0 + 1.5, y0 + 1.2, y0 + 1.5, OCRE);
        for (const l of [-1, 1]) { const A = [lx, y0 + 2.6, z + l * 0.2], B = [lx + d * 0.25, y0 + 3.2, z + l * 0.7], C = [lx + d * 0.1, y0 + 3.7, z + l * 0.55]; K.viga(A, B, 0.16, HUESO); K.viga(B, C, 0.1, HUESO); }
        K.viga([lx, y0 + 1.9, z], [lx + d * 1.6, K.y(lx + d * 1.6) - 0.6, z + sg * 0.6], 0.07, CUERDA); // viento a tierra
      }
    }
  },
  // Silvanos: dos troncos vivos curvados hacen de arco; sobre ellos, un tablero de ramas trenzadas
  // con bordes de musgo, barandilla de ramas que ondulan, hojas y flores, y raíces en los extremos
  silvanos(K) {
    const CORTEZA = [0.36, 0.26, 0.17], CORTEZA_O = [0.26, 0.19, 0.13], RAMA = [0.46, 0.34, 0.21], MUSGO = [0.12, 0.24, 0.07], HOJA = [0.09, 0.2, 0.06], HOJA_C = [0.16, 0.3, 0.08], FLOR = [0.95, 0.72, 0.8], FLOR2 = [0.98, 0.88, 0.45];
    const b = K.W / 2, arco = arcoDe(K, 0.5, 0.42, 0.6);
    for (const [k, lz] of [-b * 0.75, -b * 0.25, b * 0.25, b * 0.75].entries()) tablero(K, lz - b * 0.26, lz + b * 0.26, k % 2 ? RAMA : tono(RAMA, 0.82), 0.22, 10); // troncos a lo largo
    for (let lx = -K.L / 2 + 0.7; lx < K.L / 2 - 0.5; lx += 1.1) K.viga([lx, K.y(lx) + 0.06, -b + 0.2], [lx + 0.35, K.y(lx + 0.35) + 0.06, b - 0.2], 0.14, CORTEZA_O, 0.1); // ramas trenzadas por encima
    for (const sg of [-1, 1]) tramos(K, 10, (l0, l1) => K.caja(l0, l1, sg > 0 ? b - 0.45 : -b - 0.1, sg > 0 ? b + 0.1 : -b + 0.45, K.y(l0) - 0.3, K.y(l0) + 0.3, K.y(l1) - 0.3, K.y(l1) + 0.3, sg > 0 ? CORTEZA : CORTEZA_O)); // troncos de borde
    for (let k = 0; k < 14; k++) { const lx = -K.L / 2 + 0.6 + K.rnd() * (K.L - 1.2), sg = K.rnd() < 0.5 ? -1 : 1; K.bola(lx, K.y(lx) + 0.32, sg * (b - 0.15), 0.32 + K.rnd() * 0.2, MUSGO, 0.45); } // musgo sobre los troncos
    for (const sg of [-1, 1]) { // troncos-arco
      const n = 16; let prev = null;
      for (let i = 0; i <= n; i++) { const lx = -K.L * 0.5 + K.L * i / n, P = [lx, Math.min(arco(lx), K.y(lx) - 0.45), sg * (b - 0.2)]; if (prev) K.viga(prev, P, 0.7, i % 2 ? CORTEZA : CORTEZA_O, 0.8); prev = P; }
    }
    for (const sg of [-1, 1]) { // barandilla ondulante de ramas
      const z = sg * (b - 0.1), n = 18; let prev = null;
      for (let i = 0; i <= n; i++) { const lx = -K.L / 2 + 0.5 + (K.L - 1) * i / n, P = [lx, K.y(lx) + 0.85 + Math.sin(i * 1.1) * 0.22, z]; if (prev) K.viga(prev, P, 0.13, RAMA); prev = P;
        if (i % 3 === 0) K.viga([lx, K.y(lx), z], P, 0.11, CORTEZA);
        if (i % 2 === 0) K.bola(lx, P[1] + 0.15, z + sg * 0.1, 0.5, K.rnd() < 0.5 ? HOJA : HOJA_C, 0.6);
        if (i % 3 === 1) K.bola(lx + 0.2, P[1] + 0.4, z + sg * 0.15, 0.17, i % 2 ? FLOR : FLOR2); }
    }
    for (const lx of [-K.L / 2 + 0.3, K.L / 2 - 0.3]) for (const sg of [-1, 1]) { // raíces y matas en los extremos
      const y0 = K.y(lx), d = Math.sign(lx);
      for (let k = 0; k < 3; k++) K.viga([lx - d * 0.4, y0 - 0.2, sg * (b - 0.3 - k * 0.5)], [lx + d * (1.2 + K.rnd()), K.sueloEn(lx + d * 1.5) + 0.3, sg * (b + 0.4 + k * 0.3)], 0.3, CORTEZA_O);
      for (let k = 0; k < 3; k++) K.bola(lx + (K.rnd() - 0.5) * 0.8, y0 + 0.9 + K.rnd() * 0.6, sg * (b + 0.1), 0.55 + K.rnd() * 0.3, K.rnd() < 0.5 ? HOJA : HOJA_C, 0.8);
    }
  },
};
