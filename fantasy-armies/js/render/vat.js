// Tropas con esqueleto y animación (exportadas de Blender): la animación se «hornea» al cargar en una
// textura (posición y normal de cada vértice en cada fotograma) y la tarjeta gráfica la reproduce.
// Así se siguen dibujando cientos de soldados de una vez, cada uno en su propio momento del ciclo.
import * as THREE from 'three';
import { cargarGLB } from '../activos.js';

export const ANIMADOS = { orcos_lancero: 'units/anim/orcos_lancero' }; // clave del modelo → archivo con esqueleto
const FOTOGRAMAS = 24;
const cache = new Map();

export function modeloAnimado(clave, { altura = 1 } = {}) {
  const k = clave + altura;
  if (!cache.has(k)) cache.set(k, hornear(clave, altura));
  return cache.get(k);
}

async function hornear(clave, altura) {
  const gltf = await cargarGLB(ANIMADOS[clave] + '.glb');
  const escena = gltf.scene, clip = gltf.animations[0];
  const mixer = new THREE.AnimationMixer(escena); mixer.clipAction(clip).play();
  const pieles = []; escena.traverse(o => { if (o.isSkinnedMesh || o.isMesh) pieles.push(o); });
  const v = new THREE.Vector3();
  // pose de reposo del esqueleto (de pie, firmes): un fotograma más, para cuando la tropa está quieta
  escena.updateMatrixWorld(true);
  const reposo = pieles.map(m => { if (m.skeleton) m.skeleton.update(); const p = m.geometry.attributes.position, a = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; }
    return a; });
  // fotograma 0 para medir: altura hasta la cabeza (sin la punta del arma)
  mixer.setTime(0); escena.updateMatrixWorld(true);
  const ys = [], caja = new THREE.Box3();
  for (const m of pieles) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); caja.expandByPoint(v); if (i % 3 === 0) ys.push(v.y); } }
  ys.sort((a, b) => a - b);
  const alto = Math.min(caja.max.y - caja.min.y, (ys[Math.floor(ys.length * 0.975)] - caja.min.y) / 0.94), esc = altura / alto;
  const cx = (caja.min.x + caja.max.x) / 2, cz = (caja.min.z + caja.max.z) / 2, y0 = caja.min.y;
  const partes = [];
  for (const [mi, m] of pieles.entries()) {
    const g0 = m.geometry, n = g0.attributes.position.count, W = Math.min(2048, n), filas = Math.ceil(n / W);
    const dP = new Float32Array(W * filas * (FOTOGRAMAS + 1) * 4), dN = new Float32Array(W * filas * (FOTOGRAMAS + 1) * 4);
    const tmp = new THREE.BufferGeometry(); tmp.setIndex(g0.index); const tp = new Float32Array(n * 3); tmp.setAttribute('position', new THREE.BufferAttribute(tp, 3));
    for (let f = 0; f <= FOTOGRAMAS; f++) {
      if (f < FOTOGRAMAS) { mixer.setTime(clip.duration * f / FOTOGRAMAS); escena.updateMatrixWorld(true); if (m.skeleton) m.skeleton.update(); }
      for (let i = 0; i < n; i++) {
        if (f === FOTOGRAMAS) v.set(reposo[mi][i * 3], reposo[mi][i * 3 + 1], reposo[mi][i * 3 + 2]);
        else { v.fromBufferAttribute(g0.attributes.position, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); }
        tp[i * 3] = (v.x - cx) * esc; tp[i * 3 + 1] = (v.y - y0) * esc; tp[i * 3 + 2] = (v.z - cz) * esc;
      }
      tmp.computeVertexNormals();
      const nn = tmp.attributes.normal.array, base = f * filas * W * 4;
      for (let i = 0; i < n; i++) { dP.set([tp[i * 3], tp[i * 3 + 1], tp[i * 3 + 2], 1], base + i * 4); dN.set([nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2], 0], base + i * 4); }
    }
    const tex = d => { const t = new THREE.DataTexture(d, W, filas * (FOTOGRAMAS + 1), THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
    // geometría estática (fotograma 0) con el índice de cada vértice para leer la textura
    const geo = new THREE.BufferGeometry(); geo.setIndex(g0.index);
    geo.setAttribute('position', new THREE.BufferAttribute(dP.filter((_, j) => j % 4 !== 3).slice(0, n * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(dN.filter((_, j) => j % 4 !== 3).slice(0, n * 3), 3));
    if (g0.attributes.uv) geo.setAttribute('uv', g0.attributes.uv);
    const id = new Float32Array(n); for (let i = 0; i < n; i++) id[i] = i; geo.setAttribute('aIdx', new THREE.BufferAttribute(id, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const mat = m.material.clone(); mat.metalness = 0; mat.roughness = 0.8; mat.side = THREE.DoubleSide;
    partes.push({ geo, mat, vat: { pos: tex(dP), nor: tex(dN), W, filas } });
  }
  return { partes, tam: new THREE.Vector3((caja.max.x - caja.min.x) * esc, altura, (caja.max.z - caja.min.z) * esc), dur: clip.duration };
}

const VERT = (W, filas) => `
attribute float aIdx; attribute float aCiclo;
uniform sampler2D tVatP, tVatN;
vec2 vatUV(float f) { float i = aIdx; float fila = floor(i / ${W}.0); return vec2((mod(i, ${W}.0) + 0.5) / ${W}.0, (f * ${filas}.0 + fila + 0.5) / ${filas * (FOTOGRAMAS + 1)}.0); }
// aCiclo: parte decimal = punto del ciclo de carrera; parte entera (0-16) = cuánto se acerca a la pose de reposo
vec3 vat(sampler2D t) { float c = fract(aCiclo) * ${FOTOGRAMAS}.0, f0 = floor(c), f1 = mod(f0 + 1.0, ${FOTOGRAMAS}.0), q = clamp(floor(aCiclo) / 16.0, 0.0, 1.0);
  vec3 corre = mix(texture2D(t, vatUV(f0)).xyz, texture2D(t, vatUV(f1)).xyz, c - f0); return mix(corre, texture2D(t, vatUV(${FOTOGRAMAS}.0)).xyz, q); }`;

// Sustituye la geometría de cada malla instanciada por la animada y prepara el ciclo por instancia.
export function prepararVAT(partes, mallas, n) {
  const ciclo = new Float32Array(n), at = new THREE.InstancedBufferAttribute(ciclo, 1); at.setUsage(THREE.DynamicDrawUsage);
  partes.forEach((p, i) => {
    p.geo.setAttribute('aCiclo', at);
    const inyectar = (sh, normal) => {
      sh.uniforms.tVatP = { value: p.vat.pos }; sh.uniforms.tVatN = { value: p.vat.nor };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT(p.vat.W, p.vat.filas))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = vat(tVatP);');
      if (normal) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = vat(tVatN);');
    };
    p.mat.onBeforeCompile = sh => inyectar(sh, true); p.mat.customProgramCacheKey = () => 'vat' + p.vat.W + '_' + p.vat.filas;
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = sh => inyectar(sh, false); dm.customProgramCacheKey = () => 'vatd' + p.vat.W + '_' + p.vat.filas;
    mallas[i].customDepthMaterial = dm;
  });
  return { ciclo, at };
}
