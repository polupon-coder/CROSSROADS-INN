// Vida en los ríos: juncos en las orillas someras, nenúfares en los remansos y rocas que asoman con su
// cerco de espuma. Todo triangulado y con color por vértice; lo que flota sube y baja con el oleaje del agua.
import * as THREE from 'three';

export function orillas(M, VIENTO) {
  const agua = M.nivelAgua; if (agua == null || M.agua === 'lila') return [];
  const nieve = M.tono === 'nieve', arena = M.tono === 'arena', volcan = M.tono === 'volcanico' || M.tono === 'ceniza';
  let sem = 7919; const r = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const fijo = { pos: [], col: [] }, flota = { pos: [], col: [] };
  const tri = (G, a, b, c, rgb, v = 0.92 + r() * 0.16) => { for (const q of [a, b, c]) { G.pos.push(q[0], q[1], q[2]); G.col.push(rgb[0] * v, rgb[1] * v, rgb[2] * v); } };
  const lejosDePuentes = (x, z) => !(M.puentes || []).some(p => {
    const c = Math.cos(p.r), s = Math.sin(p.r), dx = x - p.x, dz = z - p.z, lx = dx * c - dz * s, lz = dx * s + dz * c;
    return Math.abs(lx) < p.largo / 2 + 2.2 && Math.abs(lz) < p.ancho / 2 + 2.2;
  });
  const esAgua = (x, z) => { const t = M.tipoSuelo(x, z); return t && t.agua && !t.lava; };
  const hayAguaCerca = (x, z) => { for (let a = 0; a < 6; a++) if (esAgua(x + Math.cos(a * 1.05) * 1.3, z + Math.sin(a * 1.05) * 1.3) || M.altura(x + Math.cos(a * 1.05) * 1.3, z + Math.sin(a * 1.05) * 1.3) < agua - 0.1) return true; return false; };
  // manchas grandes: los juncos y los nenúfares crecen en grupos, no repartidos por igual
  const grupo = (x, z, k) => Math.sin(x * 0.21 + k + Math.sin(z * 0.17) * 2) * Math.cos(z * 0.19 - x * 0.07 + k * 2) + 0.4 * Math.sin(x * 0.53 - z * 0.47 + k);
  const TALLO = nieve ? [0.62, 0.55, 0.4] : arena ? [0.5, 0.5, 0.24] : [0.4, 0.54, 0.22], TALLO2 = nieve ? [0.5, 0.44, 0.32] : arena ? [0.42, 0.4, 0.2] : [0.5, 0.6, 0.26];
  const ESPIGA = [0.36, 0.22, 0.12], HOJA = [0.24, 0.4, 0.16], HOJA2 = [0.3, 0.46, 0.2], FLOR = [[0.95, 0.82, 0.88], [0.98, 0.95, 0.85]];
  const PIEDRA = volcan ? [[0.24, 0.22, 0.22], [0.32, 0.29, 0.27]] : [[0.5, 0.47, 0.42], [0.4, 0.38, 0.34]], ESPUMA = [1.05, 1.1, 1.15];
  const paso = 0.9;
  for (let z0 = 0.5; z0 < M.alto - 0.5; z0 += paso) for (let x0 = 0.5; x0 < M.ancho - 0.5; x0 += paso) {
    const x = x0 + (r() - 0.5) * paso, z = z0 + (r() - 0.5) * paso, h = M.altura(x, z), prof = agua - h, t = M.tipoSuelo(x, z);
    if (!t || t.lava || prof < -0.15 || prof > 1.3) continue;
    if (!lejosDePuentes(x, z)) continue;
    if (prof < 0.42) { // juncos en matas: hojas finas y altas, algunas con espiga
      if (grupo(x, z, 1) < 0.35 || r() > 0.55 || !hayAguaCerca(x, z)) continue;
      const n = 5 + Math.floor(r() * 6), y0 = Math.min(h, agua) - 0.05;
      for (let k = 0; k < n; k++) {
        const a = r() * 6.283, d = r() * 0.35, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, alto = 0.9 + r() * 1.0, an = 0.07 + r() * 0.05;
        const inc = r() * 6.283, cae = 0.15 + r() * 0.3, tx = bx + Math.cos(inc) * cae, tz = bz + Math.sin(inc) * cae, ca = Math.cos(inc + 1.57) * an, sa = Math.sin(inc + 1.57) * an;
        tri(fijo, [bx - ca, y0, bz - sa], [bx + ca, y0, bz + sa], [tx, y0 + alto, tz], k % 2 ? TALLO : TALLO2);
        if (r() < 0.3) { const ey = y0 + alto * 0.72, ex = bx + (tx - bx) * 0.72, ez = bz + (tz - bz) * 0.72; // espiga
          tri(fijo, [ex - ca * 1.6, ey - 0.16, ez - sa * 1.6], [ex + ca * 1.6, ey - 0.16, ez + sa * 1.6], [ex, ey + 0.2, ez], ESPIGA, 0.9);
          tri(fijo, [ex - sa * 1.6, ey - 0.16, ez + ca * 1.6], [ex + sa * 1.6, ey - 0.16, ez - ca * 1.6], [ex, ey + 0.2, ez], ESPIGA, 0.8); }
      }
    } else if (!nieve && !volcan && prof < 1.0 && grupo(x, z, 4) > 0.55 && r() < 0.16) { // nenúfares: hoja redonda con su corte, a veces con flor
      const R = 0.32 + r() * 0.28, n = 7, a0 = r() * 6.283, c = [x, agua + 0.04, z];
      for (let k = 0; k < n; k++) { if (k === 0) continue; const a = a0 + k / n * 6.283, b = a0 + (k + 1) / n * 6.283;
        tri(flota, c, [x + Math.cos(b) * R, agua + 0.04, z + Math.sin(b) * R], [x + Math.cos(a) * R, agua + 0.04, z + Math.sin(a) * R], k % 2 ? HOJA : HOJA2); }
      if (r() < 0.3) { const f = FLOR[r() < 0.5 ? 0 : 1], fy = agua + 0.06;
        for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566, px = x + Math.cos(a) * 0.16, pz = z + Math.sin(a) * 0.16;
          tri(flota, [x, fy, z], [px + Math.sin(a) * 0.07, fy + 0.12, pz - Math.cos(a) * 0.07], [px - Math.sin(a) * 0.07, fy + 0.12, pz + Math.cos(a) * 0.07], f); } }
    } else if (prof > 0.2 && r() < 0.012 && esAgua(x, z)) { // roca que asoma, con un cerco de espuma
      const R = 0.35 + r() * 0.45, ar = PIEDRA[r() < 0.5 ? 0 : 1], top = agua + 0.15 + r() * 0.3, n = 6;
      const P = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283 + r() * 0.4, rr = R * (0.75 + r() * 0.4); return [x + Math.cos(a) * rr, agua - 0.5, z + Math.sin(a) * rr]; });
      const C = [x + (r() - 0.5) * 0.15, top, z + (r() - 0.5) * 0.15], M2 = P.map(p => [x + (p[0] - x) * 0.7, agua + (top - agua) * 0.45, z + (p[2] - z) * 0.7]);
      for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; tri(fijo, P[k], P[k2], M2[k2], ar); tri(fijo, P[k], M2[k2], M2[k], ar); tri(fijo, M2[k], M2[k2], C, ar, 1 + r() * 0.15); }
      for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * 6.283, b = (k + 1) / (n * 2) * 6.283, r0 = R * 0.92, r1 = R * (1.15 + r() * 0.2), r2 = R * (1.15 + r() * 0.2), yE = agua + 0.05; // cerco de espuma, anillo irregular
        if (r() < 0.2) continue; const P0 = [x + Math.cos(a) * r0, yE, z + Math.sin(a) * r0], P1 = [x + Math.cos(b) * r0, yE, z + Math.sin(b) * r0], Q0 = [x + Math.cos(a) * r1, yE, z + Math.sin(a) * r1], Q1 = [x + Math.cos(b) * r2, yE, z + Math.sin(b) * r2];
        const v = 0.85 + r() * 0.15; tri(flota, P0, P1, Q1, ESPUMA, v); tri(flota, P0, Q1, Q0, ESPUMA, v); }
    }
  }
  const mallas = [];
  for (const [G, flotante] of [[fijo, false], [flota, true]]) {
    if (!G.pos.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(G.col, 3)); g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, side: THREE.DoubleSide });
    if (flotante) { // el mismo oleaje que la lámina de agua
      mat.onBeforeCompile = sh => { sh.uniforms.uViento = VIENTO;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uViento;').replace('#include <begin_vertex>', `#include <begin_vertex>
  transformed.y += sin(position.x * 0.7 + uViento * 2.2) * 0.06 + cos(position.z * 0.9 - uViento * 1.7) * 0.05 + sin(position.x * 2.3 - position.z * 1.9 + uViento * 3.1) * 0.035;`); };
      mat.customProgramCacheKey = () => 'flotaRio1';
    }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !flotante; if (flotante) m.renderOrder = 3;
    mallas.push(m);
  }
  return mallas;
}
