// Zonas de despliegue según el número de ejércitos.
// Con dos ejércitos se usan las del mapa; con más, se reparten en corona alrededor del centro
// (la primera, la tuya, donde estaba la zona del jugador) sobre suelo firme y conectado.
import { CELDA } from './mapa.js';

export function zonasParaEjercitos(mapa, n) {
  const orig = mapa.zonas.despliegue;
  if (n <= 2) return orig.slice(0, 2);
  const W = mapa.ancho, H = mapa.alto, cx = W / 2, cz = H / 2;
  const z0 = orig[0], a0 = Math.atan2(z0.x + z0.w / 2 - cx, z0.z + z0.h / 2 - cz);
  const lado = Math.max(24, Math.min(40, Math.min(W, H) * (n <= 4 ? 0.3 : 0.24)));
  const ref = mapa.puntoLibre(z0.x + z0.w / 2, z0.z + z0.h / 2), reg = mapa.regionDe(ref.x, ref.z);
  // proporción de la zona en suelo firme, alcanzable y de una pieza (sin grietas, agua ni puentes que la partan)
  const firme = (x, z, s) => {
    const i0 = Math.ceil(x / CELDA), j0 = Math.ceil(z / CELDA), n = Math.floor(s / CELDA), tot = n * n;
    const ok = (i, j) => mapa.transitableCelda(i, j) && !mapa.esPuente[j * mapa.gw + i] && mapa.regionDe((i + 0.5) * CELDA, (j + 0.5) * CELDA) === reg;
    const vis = new Uint8Array(tot); let mejor = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { // la mayor mancha continua dentro del rectángulo
      if (vis[b * n + a] || !ok(i0 + a, j0 + b)) continue;
      let c = 0; const cola = [[a, b]]; vis[b * n + a] = 1;
      while (cola.length) { const [u, v] = cola.pop(); c++; for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const uu = u + du, vv = v + dv; if (uu < 0 || vv < 0 || uu >= n || vv >= n || vis[vv * n + uu] || !ok(i0 + uu, j0 + vv)) continue; vis[vv * n + uu] = 1; cola.push([uu, vv]); } }
      mejor = Math.max(mejor, c);
    }
    return tot ? mejor / tot : 0;
  };
  const zonas = [];
  for (let k = 0; k < n; k++) {
    let mejor = null, mv = -Infinity;
    for (const s of [lado, lado * 0.85, lado * 0.72]) for (const enc of [1, 0.9, 0.8, 0.68, 0.56]) for (const da of [0, 0.12, -0.12, 0.24, -0.24]) {
      const a = a0 + (k / n) * Math.PI * 2 + da;
      const rx = (W / 2 - s / 2 - 5) * enc, rz = (H / 2 - s / 2 - 5) * enc;
      const x = Math.min(Math.max(cx + Math.sin(a) * rx - s / 2, 3), W - s - 3), z = Math.min(Math.max(cz + Math.cos(a) * rz - s / 2, 3), H - s - 3);
      const choca = zonas.some(q => x < q.x + q.w + 6 && x + s + 6 > q.x && z < q.z + q.h + 6 && z + s + 6 > q.z);
      if (choca) continue;
      const v = firme(x, z, s) * 4 + enc * 0.6 - Math.abs(da) * 1.5 + s / lado * 0.8;
      if (v > mv) { mv = v; mejor = { x: Math.round(x), z: Math.round(z), w: Math.round(s), h: Math.round(s) }; }
    }
    zonas.push(mejor || { ...orig[k % 2] });
  }
  return zonas;
}

// Prepara el mapa para n ejércitos: zonas de despliegue y bases.
export function prepararZonas(mapa, n) {
  if (n <= 2) return;
  const zs = zonasParaEjercitos(mapa, n);
  mapa.zonas = { ...mapa.zonas, despliegue: zs, base: zs.map(z => ({ x: z.x + z.w / 2, z: z.z + z.h / 2 })) };
}
