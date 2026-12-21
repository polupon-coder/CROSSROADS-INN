// Versiones ligeras de las tropas: los mismos vértices (con todos sus datos de animación) y menos triángulos.
// Se usan para dibujar soldados que en pantalla miden pocos píxeles y para el mapa de sombras, cuya
// resolución no da para más detalle. Si el simplificador no está disponible, todo sigue con la malla completa.
import * as THREE from 'three';
import { MeshoptSimplifier as MS } from '../../lib/addons/libs/meshopt_simplifier.module.js';

export const listoLOD = MS.supported ? MS.ready.then(() => true, () => false) : Promise.resolve(false);

// Une los vértices idénticos en todo (posición, normal, uv, pesos…), para que el simplificador vea la superficie
// continua. No cambia nada: un vértice repetido es el mismo vértice.
function soldar(geo) {
  const n = geo.attributes.position.count;
  const ats = Object.entries(geo.attributes).filter(([k, a]) => !a.isInstancedBufferAttribute && k !== 'aIdx').map(([, a]) => a);
  const mapa = new Map(), rep = new Uint32Array(n), v = [];
  for (let i = 0; i < n; i++) {
    v.length = 0;
    for (const a of ats) for (let c = 0; c < a.itemSize; c++) v.push(a.getComponent(i, c));
    const k = v.join(',');
    let r = mapa.get(k); if (r === undefined) { r = i; mapa.set(k, i); }
    rep[i] = r;
  }
  const idx = geo.index ? geo.index.array : null, m = idx ? idx.length : n, out = new Uint32Array(m);
  for (let t = 0; t < m; t++) out[t] = rep[idx ? idx[t] : t];
  return out;
}

// Índice reducido a `fraccion` de los triángulos (o null si no se puede o no merece la pena)
export function indiceLigero(geo, fraccion) {
  const cache = (geo.userData.lod ||= {});
  if (fraccion in cache) return cache[fraccion];
  let res = null;
  try {
    const pos = geo.attributes.position, n = pos.count, P = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { P[i * 3] = pos.getX(i); P[i * 3 + 1] = pos.getY(i); P[i * 3 + 2] = pos.getZ(i); }
    const base = geo.userData.lodSoldado ||= soldar(geo);
    const objetivo = Math.max(3, Math.floor(base.length / 3 * fraccion)) * 3;
    const [ind] = MS.simplify(base, P, 3, objetivo, 0.02);
    if (ind.length < base.length * 0.8) res = new THREE.BufferAttribute(n > 65535 ? ind : new Uint16Array(ind), 1);
  } catch (e) { res = null; }
  return (cache[fraccion] = res);
}

// Geometría ligera que comparte todos los atributos con la completa (los cambios por cuadro valen para las dos)
export function geometriaLigera(geo, fraccion) {
  const ind = indiceLigero(geo, fraccion); if (!ind) return null;
  const g = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a);
  g.setIndex(ind);
  g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere;
  return g;
}

// Para objetos lejanos con sombreado facetado (rocas del exterior): se sueldan solo las posiciones, porque la
// normal sale de la propia cara y un uv algo corrido no se nota a esa distancia. Así el simplificador puede
// juntar caras y quitar muchos más triángulos que respetando las aristas del facetado.
export function geometriaLejana(geo, fraccion, error = 0.05) {
  const cache = (geo.userData.lodPos ||= {}), clave = fraccion + '|' + error;
  if (!(clave in cache)) {
    let res = null;
    try {
      const pos = geo.attributes.position, n = pos.count, P = new Float32Array(n * 3), mapa = new Map(), rep = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        P[i * 3] = pos.getX(i); P[i * 3 + 1] = pos.getY(i); P[i * 3 + 2] = pos.getZ(i);
        const k = Math.round(P[i * 3] * 1e4) + ',' + Math.round(P[i * 3 + 1] * 1e4) + ',' + Math.round(P[i * 3 + 2] * 1e4);
        let r = mapa.get(k); if (r === undefined) { r = i; mapa.set(k, i); } rep[i] = r;
      }
      const idx = geo.index ? geo.index.array : null, m = idx ? idx.length : n, base = new Uint32Array(m);
      for (let t = 0; t < m; t++) base[t] = rep[idx ? idx[t] : t];
      const objetivo = Math.max(3, Math.floor(m / 3 * fraccion)) * 3;
      const [ind] = MS.simplify(base, P, 3, objetivo, error);
      if (ind.length < m * 0.8) res = new THREE.BufferAttribute(n > 65535 ? ind : new Uint16Array(ind), 1);
    } catch (e) { res = null; }
    cache[clave] = res;
  }
  const ind = cache[clave]; if (!ind) return null;
  const g = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a);
  g.setIndex(ind); g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere;
  return g;
}
