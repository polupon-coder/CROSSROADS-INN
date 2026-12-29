// Casas del pueblo y casa en ruinas modeladas por código: zócalo de piedra, entramado de madera
// sobre revoco, piso alto volado, tejado de tejas sueltas y chimenea. Low-poly facetado con color
// por vértice (una cara, un tono). La puerta mira a +z; la boca de la chimenea es el punto más alto.
import * as THREE from 'three';
import { PROCEDURALES, textura } from './activos.js';

// nieve en las caras que miran arriba (mapas nevados): un uniform compartido, porque los modelos se guardan entre mapas
export const NIEVE_CASAS = { value: 0 };
let GRANO = null;
function granoComun() { return GRANO ||= textura('tex/granito_claro.webp'); }

function azar(sem) { let s = sem >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export const PIEDRA = [0.5, 0.45, 0.39], PIEDRA_OSC = [0.36, 0.33, 0.29], REVOCO = [0.78, 0.68, 0.5], MADERA = [0.3, 0.18, 0.1],
  MADERA_CLARA = [0.42, 0.27, 0.15], HUECO = [0.07, 0.06, 0.05], CRISTAL = [0.16, 0.2, 0.2];

// Piezas con las aristas achaflanadas (un bisel estrecho que recoge la luz): caja y prisma. Primero las caras de
// cuatro lados (con uv de 0 a 1, para el degradado de bordes) y al final los triángulos de las esquinas y tapas.
function geoDe(quads, tris) {
  const pos = [], uv = [], add = (t, u) => { // triángulo orientado hacia fuera (las piezas son convexas y centradas)
    const [a, b, c] = t, n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)), cen = new THREE.Vector3().add(a).add(b).add(c);
    const o = n.dot(cen) < 0 ? [0, 2, 1] : [0, 1, 2];
    for (const k of o) { pos.push(t[k].x, t[k].y, t[k].z); uv.push(...u[k]); }
  };
  for (const [a, b, c, d] of quads) { add([a, b, c], [[0, 0], [1, 0], [1, 1]]); add([a, c, d], [[0, 0], [1, 1], [0, 1]]); }
  for (const t of tris) add(t, [[0, 0], [0, 0], [0, 0]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
function cajaBisel(w, h, d, b) {
  const H = [w / 2, h / 2, d / 2], I = H.map(v => v - b), V = (c) => new THREE.Vector3(c[0], c[1], c[2]), quads = [], tris = [];
  const pt = (k, sk, i, si, j, sj) => { const c = [0, 0, 0]; c[k] = sk * H[k]; c[i] = si * I[i]; c[j] = sj * I[j]; return V(c); };
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const i = (k + 1) % 3, j = (k + 2) % 3; quads.push([pt(k, s, i, -1, j, -1), pt(k, s, i, 1, j, -1), pt(k, s, i, 1, j, 1), pt(k, s, i, -1, j, 1)]); }
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const m = 3 - i - j;
    for (const si of [-1, 1]) for (const sj of [-1, 1]) {
      const A = (sm) => { const c = [0, 0, 0]; c[i] = si * H[i]; c[j] = sj * I[j]; c[m] = sm * I[m]; return V(c); }, B = (sm) => { const c = [0, 0, 0]; c[i] = si * I[i]; c[j] = sj * H[j]; c[m] = sm * I[m]; return V(c); };
      quads.push([A(-1), A(1), B(1), B(-1)]);
    } }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) tris.push([V([sx * H[0], sy * I[1], sz * I[2]]), V([sx * I[0], sy * H[1], sz * I[2]]), V([sx * I[0], sy * I[1], sz * H[2]])]);
  return geoDe(quads, tris);
}
function prismaBisel(n, rA, rB, h, b) {
  const P = (r, y, k) => { const t = k / n * Math.PI * 2; return new THREE.Vector3(r * Math.sin(t), y, r * Math.cos(t)); };
  const an = [[rA - b, h / 2], [rA, h / 2 - b], [rB, -h / 2 + b], [rB - b, -h / 2]], quads = [], tris = [];
  for (let k = 0; k < n; k++) for (let a = 0; a < 3; a++) quads.push([P(an[a][0], an[a][1], k), P(an[a][0], an[a][1], k + 1), P(an[a + 1][0], an[a + 1][1], k + 1), P(an[a + 1][0], an[a + 1][1], k)]);
  for (let k = 0; k < n; k++) { tris.push([new THREE.Vector3(0, h / 2, 0), P(an[0][0], h / 2, k), P(an[0][0], h / 2, k + 1)]); tris.push([new THREE.Vector3(0, -h / 2, 0), P(an[3][0], -h / 2, k), P(an[3][0], -h / 2, k + 1)]); }
  return geoDe(quads, tris);
}

export class Casa {
  constructor(sem) { this.r = azar(sem); this.pos = []; this.col = []; this.bor = []; }
  // bordes degradados: por vértice, la distancia (en metros) a los lados de su cara. Caras rectangulares (cajas, lados de
  // prismas): distancia a los 4 lados; triángulos sueltos (poliedros, tri): a los 3; el resto, sin degradado
  bordes(g, i0, porTri) {
    const p = g.attributes.position, uv = g.attributes.uv, n = p.count, B = 50, V = (i) => new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
    const tri = (i) => { const a = V(i), b = V(i + 1), c = V(i + 2), ar = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).length();
      const h = [ar / Math.max(1e-4, b.distanceTo(c)), ar / Math.max(1e-4, a.distanceTo(c)), ar / Math.max(1e-4, a.distanceTo(b))];
      for (let k = 0; k < 3; k++) this.bor.push(k === 0 ? h[0] : 0, k === 1 ? h[1] : 0, k === 2 ? h[2] : 0, B); };
    let i = 0;
    if (porTri) { for (; i + 3 <= n; i += 3) tri(i); }
    else if (uv) for (; i + 6 <= n; i += 6) {
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let k = i; k < i + 6; k++) { u0 = Math.min(u0, uv.getX(k)); u1 = Math.max(u1, uv.getX(k)); v0 = Math.min(v0, uv.getY(k)); v1 = Math.max(v1, uv.getY(k)); }
      const du = u1 - u0, dv = v1 - v0, E = {}; let ok = du > 1e-5 && dv > 1e-5;
      for (let k = i; k < i + 6 && ok; k++) { const fu = (uv.getX(k) - u0) / du, fv = (uv.getY(k) - v0) / dv;
        if (Math.min(fu, 1 - fu) > 1e-3 || Math.min(fv, 1 - fv) > 1e-3) ok = false; else E[Math.round(fu) + '' + Math.round(fv)] = k; }
      if (!ok || Object.keys(E).length !== 4) { for (let k = 0; k < 6; k++) this.bor.push(B, B, B, B); continue; }
      const P = (s) => V(E[s]);
      for (let k = i; k < i + 6; k++) { const fu = Math.round((uv.getX(k) - u0) / du), fv = Math.round((uv.getY(k) - v0) / dv);
        const lu = fv ? P('01').distanceTo(P('11')) : P('00').distanceTo(P('10')), lv = fu ? P('10').distanceTo(P('11')) : P('00').distanceTo(P('01'));
        this.bor.push(fu * lu, lu - fu * lu, fv * lv, lv - fv * lv); }
    }
    for (; i < n; i++) this.bor.push(B, B, B, B);
  }
  // añade una geometría (sin índices, en coordenadas locales): deformación por esquina (sin grietas),
  // giro (Euler YXZ), traslado y un tono por cara (6 vértices) o por triángulo (porTri)
  meter(g, x, y, z, rgb, { rx = 0, ry = 0, rz = 0, varia = 0.12, tor = 0, porTri = false } = {}) {
    if (g.index) g = g.toNonIndexed();
    const p = g.attributes.position;
    if (tor) {
      const m = new Map();
      for (let i = 0; i < p.count; i++) {
        const k = p.getX(i).toFixed(2) + ',' + p.getY(i).toFixed(2) + ',' + p.getZ(i).toFixed(2);
        if (!m.has(k)) m.set(k, [(this.r() - 0.5) * tor, (this.r() - 0.5) * tor, (this.r() - 0.5) * tor]);
        const d = m.get(k); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
      }
    }
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')));
    g.translate(x, y, z);
    const paso = porTri ? 3 : 6;
    this.bordes(g, 0, porTri);
    for (let i = 0; i < p.count; i++) {
      if (i % paso === 0) this._v = 1 - varia / 2 + this.r() * varia;
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i)); this.col.push(rgb[0] * this._v, rgb[1] * this._v, rgb[2] * this._v);
    }
  }
  // palo (caja alargada) de A a B, de grosor g
  palo(A, B, g, rgb, op = {}) {
    const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), 'YXZ');
    this.caja(g, L, g, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, rgb, { ...op, rx: e.x, ry: e.y, rz: e.z });
  }
  caja(w, h, d, x, y, z, rgb, op = {}) {
    const m = Math.min(w, h, d), b = op.bisel ?? Math.min(0.075, m * 0.2);
    this.meter(!this.sinBordes && m >= 0.18 && b > 0.01 ? cajaBisel(w, h, d, b) : new THREE.BoxGeometry(w, h, d), x, y, z, rgb, op);
  }
  // prisma de n lados (centro en y); con rA = 0 es un cono
  prisma(n, rA, rB, h, x, y, z, rgb, op = {}) {
    const b = op.bisel ?? Math.min(0.075, h * 0.2, Math.min(rA, rB) * 0.2);
    this.meter(!this.sinBordes && !op.abierto && rA >= 0.2 && rB >= 0.2 && h >= 0.18 && b > 0.01 ? prismaBisel(n, rA, rB, h, b) : new THREE.CylinderGeometry(Math.max(rA, 0.001), rB, h, n, 1, op.abierto || false), x, y, z, rgb, op);
  }
  bola(r, x, y, z, rgb, op = {}) { const g = new THREE.IcosahedronGeometry(r, op.det || 0); g.scale(op.sx || 1, op.sy || 1, op.sz || 1); this.meter(g, x, y, z, rgb, { porTri: true, ...op }); }
  aro(r, t, x, y, z, rgb, op = {}) { this.meter(new THREE.TorusGeometry(r, t, op.tl || 4, op.n || 10), x, y, z, rgb, op); }
  tri(a, b, c, rgb) { const v = 0.94 + this.r() * 0.1; for (const q of [a, b, c]) { this.pos.push(...q); this.col.push(rgb[0] * v, rgb[1] * v, rgb[2] * v); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); this.bordes(g, 0, true); }
  // hilada de piedras irregulares a lo largo de una pared (eje x si ejeX, si no eje z)
  piedras(x0, x1, y0, y1, fija, ejeX, fuera, grueso = 0.5, huecos = []) {
    const filas = Math.max(1, Math.round((y1 - y0) / 0.5)), hh = (y1 - y0) / filas;
    for (let f = 0; f < filas; f++) {
      let u = x0 - (f % 2 ? 0.3 : 0);
      while (u < x1) {
        const w = 0.55 + this.r() * 0.55, a = Math.max(u, x0), b = Math.min(u + w, x1);
        const yh = y0 + hh * (f + 0.5), enHueco = huecos.some(([hc, hw, h0, h1]) => Math.abs((a + b) / 2 - hc) < hw && yh > h0 && yh < h1);
        if (b - a > 0.15 && !enHueco) {
          const c = (a + b) / 2, sal = fuera * (grueso / 2 - 0.12 + this.r() * 0.08), tono = this.r() < 0.3 ? PIEDRA_OSC : PIEDRA;
          const yy = y0 + hh * (f + 0.5);
          if (ejeX) this.caja(b - a - 0.05, hh - 0.04, grueso, c, yy, fija + sal, tono, { tor: 0.09, varia: 0.2 });
          else this.caja(grueso, hh - 0.04, b - a - 0.05, fija + sal, yy, c, tono, { tor: 0.09, varia: 0.2 });
        }
        u += w;
      }
    }
  }
  // tejado a dos aguas de tejas sueltas; cumbrera en x (largo L) a altura yc, alero a yA, media anchura s
  tejado(L, s, yA, yc, rgb, giro = 0) {
    const caida = yc - yA, lado = Math.hypot(s, caida), ang = Math.atan2(caida, s), cg = Math.cos(giro), sg = Math.sin(giro);
    const P = (x, y, z) => [x * cg + z * sg, y, -x * sg + z * cg];
    for (const sz of [-1, 1]) {
      // placa de base (sin huecos entre tejas)
      const n = [0, Math.cos(ang), sz * Math.sin(ang)];
      const a = P(-L / 2, yc, 0), b = P(L / 2, yc, 0), c = P(L / 2, yA, sz * s), d = P(-L / 2, yA, sz * s);
      if (sz > 0) { this.tri(a, d, c, rgb.map(v => v * 0.7)); this.tri(a, c, b, rgb.map(v => v * 0.7)); } else { this.tri(a, b, c, rgb.map(v => v * 0.7)); this.tri(a, c, d, rgb.map(v => v * 0.7)); }
      // filas de tejas, de abajo arriba, alternadas
      const filas = Math.round(lado / 0.5);
      for (let f = 0; f < filas; f++) {
        const t = (f + 0.5) / filas, z = sz * s * (1 - t), y = yA + caida * t + 0.09;
        let u = -L / 2 + (f % 2 ? 0.27 : 0);
        while (u < L / 2) {
          const w = 0.5 + this.r() * 0.12, ca = Math.max(u, -L / 2), cb = Math.min(u + w, L / 2);
          if (cb - ca > 0.15) {
            const k = 0.82 + this.r() * 0.3, tono = [rgb[0] * k, rgb[1] * k * (0.9 + this.r() * 0.15), rgb[2] * k];
            const q = P((ca + cb) / 2, y, z);
            this.caja(cb - ca - 0.04, 0.09, lado / filas * 1.25, q[0], q[1], q[2], tono, { ry: giro + (this.r() - 0.5) * 0.08, rx: sz * (ang - 0.11 - this.r() * 0.07), varia: 0.1, tor: 0.04 });
          }
          u += w;
        }
      }
    }
    // tablas de remate en los hastiales (tapan el dentado de las tejas)
    for (const su of [-1, 1]) for (const sz of [-1, 1]) {
      const q = P(su * (L / 2 + 0.02), yA + caida / 2 + 0.12, sz * s / 2);
      this.caja(0.12, 0.3, lado + 0.1, q[0], q[1], q[2], MADERA, { ry: giro, rx: sz * ang });
    }
    // caballete
    for (let u = -L / 2 + 0.3; u < L / 2; u += 0.6) { const q = P(u, yc + 0.12, 0); this.caja(0.62, 0.22, 0.42, q[0], q[1], q[2], rgb.map(v => v * 0.8), { ry: giro, rz: (this.r() - 0.5) * 0.06, tor: 0.04 }); }
  }
  // hastial triangular (revoco y madera) en el plano x = xg, base en y0, cumbre yc, media anchura s
  hastial(xg, y0, yc, s, giro = 0) {
    const cg = Math.cos(giro), sg = Math.sin(giro), P = (x, y, z) => [x * cg + z * sg, y, -x * sg + z * cg], sx = Math.sign(xg);
    const a = P(xg, y0, -s), b = P(xg, y0, s), c = P(xg, yc, 0);
    if (sx > 0) this.tri(a, c, b, REVOCO); else this.tri(a, b, c, REVOCO);
    const m = P(xg + sx * 0.05, (y0 + yc) / 2, 0);
    this.caja(0.12, yc - y0 - 0.2, 0.22, m[0], m[1], m[2], MADERA, { ry: giro }); // pie derecho central
    const t = P(xg + sx * 0.05, y0 + 0.08, 0); this.caja(0.14, 0.18, s * 2, t[0], t[1], t[2], MADERA, { ry: giro });
  }
  // ventana con marco, cruceta y contraventanas, en una pared de normal (nx, nz)
  ventana(x, y, z, nx, nz, w = 0.8, h = 0.9, postigos = [0.25, 0.36, 0.22]) {
    const ry = Math.atan2(nx, nz), o = (v) => [x + nx * v, z + nz * v];
    let [a, b] = o(0.02); this.caja(w, h, 0.12, a, y, b, CRISTAL, { ry, varia: 0.05 });
    [a, b] = o(0.07);
    this.caja(w + 0.2, 0.14, 0.14, a, y - h / 2 - 0.05, b, MADERA_CLARA, { ry }); this.caja(w + 0.16, 0.12, 0.12, a, y + h / 2 + 0.04, b, MADERA, { ry });
    this.caja(0.08, h, 0.1, a, y, b, MADERA, { ry }); this.caja(w, 0.07, 0.1, a, y + 0.05, b, MADERA, { ry });
    for (const l of [-1, 1]) { const px = x + nx * 0.08 + Math.cos(ry) * l * (w / 2 + 0.24), pz = z + nz * 0.08 - Math.sin(ry) * l * (w / 2 + 0.24); this.caja(0.42, h + 0.05, 0.07, px, y, pz, postigos, { ry: ry + l * 0.25, varia: 0.15 }); }
  }
  puerta(x, z, nz, y0 = 0.15, w = 1.15, h = 2.1, arco = true) {
    this.caja(w, h, 0.16, x, y0 + h / 2, z + nz * 0.03, MADERA_CLARA, { varia: 0.08 });
    for (let k = -1; k <= 1; k += 2) this.caja(0.05, h * 0.95, 0.04, x + k * w / 6, y0 + h / 2, z + nz * 0.12, MADERA, {});
    this.caja(w * 0.9, 0.1, 0.05, x, y0 + h * 0.3, z + nz * 0.12, MADERA, {}); this.caja(w * 0.9, 0.1, 0.05, x, y0 + h * 0.75, z + nz * 0.12, MADERA, {});
    // jambas y dintel de piedra (dovelas si es en arco)
    for (const l of [-1, 1]) for (let f = 0; f < 4; f++) this.caja(0.34, h / 4 - 0.03, 0.4, x + l * (w / 2 + 0.17), y0 + h / 8 + f * h / 4, z + nz * 0.05, this.r() < 0.4 ? PIEDRA_OSC : PIEDRA, { tor: 0.06, varia: 0.2 });
    if (arco) for (let k = 0; k <= 6; k++) { const a = Math.PI - k / 6 * Math.PI, r = w / 2 + 0.17; this.caja(0.32, 0.42, 0.42, x + Math.cos(a) * r, y0 + h + Math.sin(a) * r * 0.55, z + nz * 0.06, PIEDRA, { rz: a - Math.PI / 2, tor: 0.05, varia: 0.2 }); }
    else this.caja(w + 0.7, 0.3, 0.42, x, y0 + h + 0.15, z + nz * 0.06, MADERA, {});
    this.caja(w + 0.6, 0.16, 0.8, x, 0.08, z + nz * 0.4, PIEDRA_OSC, { tor: 0.06 }); // escalón
  }
  // entramado de madera en una pared rectangular (eje x si ejeX) entre y0 e y1
  entramado(a0, a1, fija, y0, y1, ejeX, fuera, huecos = []) {
    const rot = ejeX ? 0 : Math.PI / 2, P = (u, v) => ejeX ? [u, v, fija + fuera * 0.05] : [fija + fuera * 0.05, v, u];
    const libre = u => !huecos.some(h => Math.abs(u - h) < 0.75);
    const n = Math.max(2, Math.round((a1 - a0) / 1.25));
    for (let k = 0; k <= n; k++) { const u = a0 + (a1 - a0) * k / n, q = P(u, (y0 + y1) / 2); this.caja(0.2, y1 - y0, 0.14, q[0], q[1], q[2], MADERA, { ry: rot }); }
    for (const v of [y0 + 0.08, y1 - 0.08]) { const q = P((a0 + a1) / 2, v); this.caja(a1 - a0 + 0.1, 0.18, 0.16, q[0], q[1], q[2], MADERA, { ry: rot }); }
    for (let k = 0; k < n; k++) { // cruces de San Andrés / tornapuntas en los paños sin ventana
      const u0 = a0 + (a1 - a0) * k / n, u1 = a0 + (a1 - a0) * (k + 1) / n, um = (u0 + u1) / 2;
      if (!libre(um)) continue;
      const lg = Math.hypot(u1 - u0, y1 - y0) - 0.2, an = Math.atan2(y1 - y0, u1 - u0), q = P(um, (y0 + y1) / 2);
      const sig = ((k + (this.r() < 0.5 ? 1 : 0)) % 2) ? 1 : -1;
      this.caja(lg, 0.13, 0.12, q[0], q[1], q[2], MADERA, { ry: rot, rz: (ejeX ? 1 : -1) * sig * an });
    }
  }
  // chimenea de piedra hasta la altura yTop (su remate es el punto más alto)
  chimenea(x, z, y0, yTop) {
    const tramos = Math.round((yTop - y0) / 0.45);
    for (let k = 0; k < tramos; k++) this.caja(1.0, 0.43, 0.9, x + (this.r() - 0.5) * 0.06, y0 + k * 0.45 + 0.22, z + (this.r() - 0.5) * 0.06, this.r() < 0.35 ? PIEDRA_OSC : PIEDRA, { tor: 0.07, varia: 0.2 });
    this.caja(1.2, 0.22, 1.1, x, yTop + 0.06, z, PIEDRA_OSC, { tor: 0.04 });
    for (const [dx, dz] of [[-0.35, -0.3], [0.35, 0.3], [0.35, -0.3]]) this.caja(0.3, 0.38, 0.3, x + dx, yTop + 0.36, z + dz, PIEDRA, { tor: 0.04 });
    this.caja(0.5, 0.05, 0.45, x, yTop + 0.18, z, HUECO, { varia: 0 });
  }
  partes() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    // algo más de contraste en los tonos y entre las caras al sol y a la sombra
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col.map(c => Math.max(0.015, (c - 0.3) * 1.16 * (this.contraste || 1) + 0.3)), 3));
    g.computeVertexNormals();
    const conBordes = !this.sinBordes; if (conBordes) g.setAttribute('aBorde', new THREE.Float32BufferAttribute(this.bor, 4));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 });
    mat.userData.suave = true;
    // grano de piedra muy suave (proyección triplanar): el mismo pincelado que llevan las rocas y los árboles
    mat.onBeforeCompile = sh => {
      sh.uniforms.tGrano = { value: granoComun() }; sh.uniforms.uNieve = NIEVE_CASAS;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosG; varying vec3 vWN;' + (conBordes ? '\nattribute vec4 aBorde; varying vec4 vBorde;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
vPosG = transformed;${conBordes ? '\nvBorde = aBorde;' : ''}
#ifdef USE_INSTANCING
  vWN = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vWN = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosG; varying vec3 vWN;\nuniform sampler2D tGrano; uniform float uNieve;' + (conBordes ? '\nvarying vec4 vBorde;' : ''))
        .replace('#include <color_fragment>', `#include <color_fragment>${conBordes ? `
{ // bordes degradados: cada piedra, tabla o teja se oscurece suavemente hacia sus lados
  float dB = min(min(vBorde.x, vBorde.y), min(vBorde.z, vBorde.w));
  float anB = vBorde.w > 40.0 ? min(0.3, 0.45 * (vBorde.x + vBorde.y + vBorde.z)) : min(0.35, 0.45 * min(vBorde.x + vBorde.y, vBorde.z + vBorde.w));
  float fB = smoothstep(0.0, max(anB, 0.005), dB);
  diffuseColor.rgb *= mix(0.9, 1.01, fB); }` : ''}
{ vec3 nG = abs(normalize(cross(dFdx(vPosG), dFdy(vPosG))));
  vec2 uvG = nG.x > nG.y && nG.x > nG.z ? vPosG.zy : nG.y > nG.z ? vPosG.xz : vPosG.xy;
  float g = dot(texture(tGrano, uvG * 0.16, 1.2).rgb, vec3(0.3, 0.59, 0.11));
  diffuseColor.rgb *= 1.0 + (g - 0.41) * 2.0;
  // manchas de tono por triángulos de ~1,8 m (rejilla oblicua, como el suelo): piedra y madera con matices, nunca lisas
  vec2 qM = uvG * 0.55, skM = qM + (qM.x + qM.y) * 0.3660254, idM = floor(skM); float upM = step(skM.y - idM.y, skM.x - idM.x), cara = nG.x > nG.y && nG.x > nG.z ? 1.0 : nG.y > nG.z ? 2.0 : 3.0;
  float rM = fract(sin(dot(idM + upM * vec2(0.53, 0.21), vec2(12.9898, 78.233)) + cara * 7.13) * 43758.5453);
  diffuseColor.rgb *= rM > 0.7 ? vec3(1.1, 1.06, 0.97) : rM < 0.3 ? vec3(0.87, 0.89, 0.94) : vec3(1.0); }
{ vec3 nN = normalize(cross(dFdx(vWN), dFdy(vWN))); float sN = uNieve * smoothstep(0.5, 0.78, nN.y);
  vec2 qN = vWN.xz * 1.3, skN = qN + (qN.x + qN.y) * 0.3660254, idN = floor(skN); float upN = step(skN.y - idN.y, skN.x - idN.x);
  float hN = fract(sin(dot(idN + upN * vec2(0.53, 0.21), vec2(41.3, 289.1))) * 23758.5453);
  sN *= step(0.12, hN) * (0.86 + 0.14 * hN); // nieve por triángulos, con algún hueco
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.98) * (0.94 + 0.08 * hN), sN); }`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= 1.15; reflectedLight.indirectDiffuse *= 0.7;');
    };
    mat.customProgramCacheKey = () => 'casaProc7' + (conBordes ? 'b' : '');
    return [{ geo: g, mat }];
  }
}

// Casa de dos plantas: W (x) × D (z), zócalo, planta baja, piso volado y tejado.
// o: { cumbreraX, teja, postigos, chimeneaLado, alto1, alto2, piedraBaja, voladizo }
export function casa(sem, W, D, o = {}) {
  const c = new (o.Clase || Casa)(sem), z0 = 0.9, y1 = o.alto1 || 2.9, y2 = y1 + (o.alto2 || 2.3), vol = o.voladizo ?? 0.35;
  const teja = o.teja || [0.56, 0.2, 0.11], post = o.postigos || [0.25, 0.36, 0.22];
  const hb = W / 2, hd = D / 2;
  // núcleo de la planta baja y del piso (revoco)
  c.caja(W - 0.1, y1 - 0.1, D - 0.1, 0, y1 / 2, 0, REVOCO, { varia: 0.06 });
  c.caja(W + vol * 2 - 0.1, y2 - y1, D + vol * 2 - 0.1, 0, (y1 + y2) / 2, 0, REVOCO, { varia: 0.06 });
  // zócalo (o planta baja entera) de piedra
  const hp = o.piedraBaja ? y1 : z0, px = o.puertaX ?? -W * 0.18;
  c.piedras(-hb, hb, 0, hp, hd, true, 1, 0.5, [[px, 0.85, 0.2, 2.5], [W * 0.22, 0.6, (z0 + y1) / 2 - 0.25, 9]]); c.piedras(-hb, hb, 0, hp, -hd, true, -1);
  c.piedras(-hd, hd, 0, hp, hb, false, 1, 0.5, [[0, 0.55, (z0 + y1) / 2 - 0.2, 9]]); c.piedras(-hd, hd, 0, hp, -hb, false, -1);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let f = 0; f < Math.round(hp / 0.5); f++) c.caja(0.65, 0.46, 0.65, sx * (hb - 0.05), f * 0.5 + 0.25, sz * (hd - 0.05), f % 2 ? PIEDRA : PIEDRA_OSC, { tor: 0.08, varia: 0.2 }); // esquinas
  // puerta al frente (+z)
  c.puerta(px, hd, 1, 0.15, 1.15, 2.05, !o.puertaRecta);
  // planta baja: entramado si no es de piedra
  if (!o.piedraBaja) {
    c.entramado(-hb, hb, hd, z0, y1, true, 1, [px]); c.entramado(-hb, hb, -hd, z0, y1, true, -1);
    c.entramado(-hd, hd, hb, z0, y1, false, 1); c.entramado(-hd, hd, -hb, z0, y1, false, -1);
  }
  c.ventana(W * 0.22, (z0 + y1) / 2 + 0.25, hd + 0.04, 0, 1, 0.85, 0.85, post);
  c.ventana(-W * 0.2, (z0 + y1) / 2 + 0.2, -hd - 0.04, 0, -1, 0.8, 0.8, post);
  c.ventana(hb + 0.04, (z0 + y1) / 2 + 0.2, 0, 1, 0, 0.75, 0.8, post);
  // vigas del voladizo
  for (let u = -hb; u <= hb + 0.01; u += W / Math.round(W / 0.8)) c.caja(0.22, 0.2, D + vol * 2 + 0.2, u, y1 + 0.05, 0, MADERA, {});
  // piso alto: entramado y ventanas
  const H = hb + vol, Hd = hd + vol;
  c.entramado(-H, H, Hd, y1, y2, true, 1, [-W * 0.22, W * 0.24]); c.entramado(-H, H, -Hd, y1, y2, true, -1, [0]);
  c.entramado(-Hd, Hd, H, y1, y2, false, 1, [0]); c.entramado(-Hd, Hd, -H, y1, y2, false, -1, [0.4]);
  c.ventana(-W * 0.22, y1 + 1.15, Hd + 0.04, 0, 1, 0.85, 0.95, post); c.ventana(W * 0.24, y1 + 1.15, Hd + 0.04, 0, 1, 0.85, 0.95, post);
  c.ventana(0, y1 + 1.15, -Hd - 0.04, 0, -1, 0.8, 0.9, post);
  c.ventana(H + 0.04, y1 + 1.15, 0, 1, 0, 0.8, 0.9, post); c.ventana(-H - 0.04, y1 + 1.15, 0.4, -1, 0, 0.7, 0.8, post);
  // tejado
  const yc = y2 + (o.pendiente || 1.15) * (o.cumbreraX === false ? H : Hd) + 0.2, alero = 0.55;
  if (o.cumbreraX === false) {
    c.hastial(Hd, y2, yc - 0.2, H, Math.PI / 2); c.hastial(-Hd, y2, yc - 0.2, H, Math.PI / 2);
    c.tejado(D + vol * 2 + alero * 2, H + alero, y2 - alero * 0.9, yc, teja, Math.PI / 2);
  } else {
    c.hastial(H, y2, yc - 0.2, Hd); c.hastial(-H, y2, yc - 0.2, Hd);
    c.tejado(W + vol * 2 + alero * 2, Hd + alero, y2 - alero * 0.9, yc, teja);
  }
  // chimenea (en un hastial o atravesando un faldón) por encima de la cumbrera
  const ch = o.chimenea || [-(H - 0.6), -0.5];
  c.chimenea(ch[0], ch[1], 0, yc + 1.4);
  return c.partes();
}

// medidas de cada casa humana (también las usan las ruinas)
export const PLANOS_CASA = {
  casa_humana: [101, 6.4, 5.2, {}],
  casa_humana_01: [202, 5, 5, { cumbreraX: false, alto2: 2.5, pendiente: 1.4, puertaX: 0.9, chimenea: [1.4, -1.6], postigos: [0.4, 0.22, 0.12] }],
  casa_humana_02: [303, 7.4, 5, { teja: [0.5, 0.26, 0.16], piedraBaja: true, puertaRecta: true, alto1: 2.8, pendiente: 1.0, chimenea: [2.6, 0.4], postigos: [0.22, 0.3, 0.38] }],
  casa_humana_03: [404, 5.6, 5.4, { teja: [0.68, 0.32, 0.17], voladizo: 0.5, alto2: 2.1, cumbreraX: false, pendiente: 1.25, puertaX: -0.8, chimenea: [-2.1, 1.0] }],
};
for (const [k, [sem, W, D, o]] of Object.entries(PLANOS_CASA)) PROCEDURALES[k] = () => casa(sem, W, D, o);

// Casa en ruinas: planta baja de piedra con la corona rota, restos del entramado y un trozo de tejado
PROCEDURALES.casa_ruina = () => {
  const c = new Casa(505), W = 6.6, D = 5.2, hb = W / 2, hd = D / 2, r = c.r;
  const corona = (u) => 2.6 + Math.sin(u * 1.3 + 0.7) * 0.5 + Math.sin(u * 3.1) * 0.25;
  const muroRoto = (a0, a1, fija, ejeX, fuera, huecos) => {
    for (let f = 0, y = 0; y < 5; f++, y += 0.5) for (let u = a0 - (f % 2) * 0.35; u < a1 - 0.05; u += 0.7) {
      const uu = Math.max(a0, u), w = Math.min(u + 0.7, a1) - uu, m = uu + w / 2, top = corona(m + fija);
      if (y >= top || w < 0.2) continue; {
        const enH = huecos.some(([hc, hw, hy0, hy1]) => Math.abs(m - hc) < hw / 2 && y + 0.25 > hy0 && y + 0.25 < hy1);
        if (enH) continue;
        const tono = r() < 0.3 ? PIEDRA_OSC : PIEDRA, sal = fuera * (r() - 0.5) * 0.06;
        if (ejeX) c.caja(w - 0.05, 0.46, 0.6, m, y + 0.25, fija + sal, tono, { tor: 0.06, varia: 0.2 });
        else c.caja(0.6, 0.46, w - 0.05, fija + sal, y + 0.25, m, tono, { tor: 0.06, varia: 0.2 });
      }
    }
  };
  muroRoto(-hb, hb, hd, true, 1, [[-0.3, 1.3, 0, 2.3], [1.9, 0.8, 1.1, 2.1], [-2.3, 0.8, 1.1, 2.1]]);
  muroRoto(-hb, hb, -hd, true, -1, [[0.6, 0.8, 1.1, 2.0]]);
  muroRoto(-hd + 0.3, hd - 0.3, hb, false, 1, [[0, 0.8, 1.1, 2.0]]);
  muroRoto(-hd + 0.3, hd - 0.3, -hb, false, -1, []);
  // arco de la puerta y dinteles de las ventanas
  for (let k = 0; k <= 6; k++) { const a = Math.PI - k / 6 * Math.PI; c.caja(0.34, 0.44, 0.64, -0.3 + Math.cos(a) * 0.82, 2.35 + Math.sin(a) * 0.45, hd, PIEDRA, { rz: a - Math.PI / 2, tor: 0.05, varia: 0.2 }); }
  for (const [x, z, ry] of [[1.9, hd, 0], [-2.3, hd, 0], [0.6, -hd, 0], [hb, 0, Math.PI / 2]]) c.caja(1.2, 0.26, 0.66, x, 2.2, z, MADERA, { ry });
  // suelo interior de tablones podridos y escombro
  { const t = 0.85, nx = Math.round((W - 1.2) / t), nz = Math.round((D - 1.2) / t); // losas grises a trozos, con huecos
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (r() < 0.22) continue; const k = 0.78 + r() * 0.34;
      c.caja((W - 1.2) / nx - 0.1, 0.1, (D - 1.2) / nz - 0.1 - r() * 0.08, -(W - 1.2) / 2 + (i + 0.5) * (W - 1.2) / nx, 0.08, -(D - 1.2) / 2 + (j + 0.5) * (D - 1.2) / nz, [0.47 * k, 0.46 * k, 0.46 * k], { ry: (r() - 0.5) * 0.12, rz: r() < 0.1 ? 0.18 : 0, tor: 0.05, varia: 0.12 }); } }
  for (let k = 0; k < 22; k++) c.caja(0.4 + r() * 0.4, 0.25 + r() * 0.2, 0.4 + r() * 0.4, (r() - 0.5) * (W + 2.4), 0.15, (r() - 0.5) * (D + 2.4), r() < 0.5 ? PIEDRA : PIEDRA_OSC, { ry: r() * 3, tor: 0.15, varia: 0.25 });
  // restos del piso alto: postes y vigas quemadas, unos rotos y otros caídos
  const MQ = [0.2, 0.13, 0.08];
  for (const [x, z, h] of [[-hb + 0.3, hd - 0.3, 3.0], [hb - 0.3, hd - 0.3, 5.2], [hb - 0.3, -hd + 0.3, 5.6], [-hb + 0.3, -hd + 0.3, 2.1], [0.9, -hd + 0.3, 4.4], [hb - 0.3, 0, 4.9]]) c.caja(0.26, h - 2.6, 0.26, x, 2.6 + (h - 2.6) / 2, z, MQ, { rz: (r() - 0.5) * 0.12 });
  c.caja(0.24, 0.24, D - 0.4, hb - 0.3, 5.0, 0, MQ, {}); c.caja(3.4, 0.22, 0.22, hb - 1.9, 4.3, -hd + 0.3, MQ, {}); c.caja(2.8, 0.22, 0.22, hb - 1.6, 3.7, hd - 0.3, MQ, { rz: -0.35 });
  c.caja(3.2, 0.22, 0.24, -1.2, 0.5, 1.0, MQ, { ry: 0.6, rz: 0.25 }); c.caja(2.4, 0.2, 0.2, 1.5, 0.35, -0.8, MQ, { ry: -0.4, rz: -0.15 });
  // trozo de revoco y entramado que queda en pie en la esquina
  c.caja(0.16, 1.9, D - 0.9, hb - 0.22, 3.6, 0.3, REVOCO, { varia: 0.05 }); c.entramado(-hd + 0.3, hd - 1.2, hb - 0.2, 2.6, 4.5, false, 1, []);
  // trozo de tejado colgando sobre la esquina trasera
  const teja = [0.56, 0.24, 0.15];
  for (let f = 0; f < 5; f++) for (let u = 0; u < 4 - f * 0.55; u += 0.52) {
    const k = 0.8 + r() * 0.3;
    if (r() < 0.12) continue;
    c.caja(0.48, 0.09, 0.62, hb + 0.3 - u - 0.25, 5.05 + f * 0.38, -hd - 0.1 + f * 0.45, [teja[0] * k, teja[1] * k, teja[2] * k], { rx: -0.72 + (r() - 0.5) * 0.15, ry: (r() - 0.5) * 0.12, tor: 0.04 });
  }
  return c.partes();
};
