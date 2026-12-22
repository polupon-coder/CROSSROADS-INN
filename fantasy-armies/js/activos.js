// Carga de modelos 3D (GLB optimizados) y texturas, con caché.
// Cada modelo se "hornea": se gira para que mire a +z, se escala a su tamaño real en metros,
// se centra y se apoya en el suelo. Así una matriz de instancia solo necesita posición y giro.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/libs/meshopt_decoder.module.js';
import { giroModelo } from './orientacion.js';

const RAIZ = new URL('../assets/', import.meta.url).href;
const cargador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const texLoader = new THREE.TextureLoader();
const cacheGLB = new Map(), cacheTex = new Map(), cacheModelo = new Map();

export function urlActivo(ruta) { return RAIZ + ruta; }

export function cargarGLB(ruta) {
  if (!cacheGLB.has(ruta)) cacheGLB.set(ruta, cargador.loadAsync(RAIZ + ruta));
  return cacheGLB.get(ruta);
}

export function textura(ruta, repetir = true) {
  if (!cacheTex.has(ruta)) {
    const t = texLoader.load(RAIZ + ruta);
    t.colorSpace = THREE.SRGBColorSpace;
    if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    cacheTex.set(ruta, t);
  }
  return cacheTex.get(ruta);
}

// Los GLB vienen cuantizados (enteros normalizados): se pasan a coma flotante antes de
// transformarlos, si no las coordenadas fuera de [-1, 1] se recortarían.
function aFloat(geo) {
  const g = new THREE.BufferGeometry();
  for (const [nombre, at] of Object.entries(geo.attributes)) {
    const n = at.count, k = at.itemSize, arr = new Float32Array(n * k);
    for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) arr[i * k + c] = at.getComponent(i, c);
    g.setAttribute(nombre, new THREE.BufferAttribute(arr, k));
  }
  if (geo.index) g.setIndex(new THREE.BufferAttribute(new Uint32Array(geo.index.array), 1));
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

// opciones: { altura } escala a esa altura · { ancho } escala a la mayor medida horizontal
//           { giro } rotación extra en Y · { carpeta } 'units' | 'props'
// Modelos generados por código (p. ej. las ruinas): clave → función que devuelve [{ geo, mat }]
export const PROCEDURALES = {};

export async function modelo(clave, opciones = {}) {
  const k = clave + JSON.stringify(opciones);
  if (cacheModelo.has(k)) return cacheModelo.get(k);
  const prom = (async () => {
    const carpeta = opciones.carpeta || 'units';
    const partes = [];
    if (PROCEDURALES[clave]) { for (const p of PROCEDURALES[clave]()) partes.push(p); } else {
    const gltf = await cargarGLB(`${carpeta}/${clave}.glb`);
    gltf.scene.updateMatrixWorld(true);
    const giro = (opciones.giro ?? (carpeta === 'units' ? giroModelo(clave) : 0));
    const rot = new THREE.Matrix4().makeRotationY(giro);
    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      const g = aFloat(o.geometry);
      g.applyMatrix4(o.matrixWorld); g.applyMatrix4(rot);
      const mat = o.material.clone();
      mat.metalness = 0; mat.roughness = 0.85;
      mat.side = THREE.DoubleSide; // evita huecos donde la malla simplificada tiene caras invertidas
      partes.push({ geo: g, mat });
    });
    }
    // caja total
    const caja = new THREE.Box3();
    for (const p of partes) { p.geo.computeBoundingBox(); caja.union(p.geo.boundingBox); }
    const tam = caja.getSize(new THREE.Vector3());
    let esc = 1;
    if (opciones.ancho) esc = opciones.ancho / Math.max(tam.x, tam.z);
    else if (opciones.largo) esc = opciones.largo / tam.x;
    else if (opciones.escala) esc = opciones.escala; // ya viene a la escala del juego (las ruinas de cada raza)
    else if (opciones.altura) {
      // tropas: si sobresale algo fino por arriba (lanza, bastón, estandarte), la altura se mide hasta
      // la cabeza (percentil alto de los vértices), para que no encoja el cuerpo
      let alto = tam.y;
      if (carpeta === 'units') {
        const ys = [];
        for (const p of partes) { const a = p.geo.attributes.position; const paso = Math.max(1, Math.floor(a.count / 4000)); for (let i = 0; i < a.count; i += paso) ys.push(a.getY(i)); }
        ys.sort((u, v) => u - v);
        const q = ys[Math.floor(ys.length * 0.975)] - caja.min.y;
        alto = Math.min(tam.y, q / 0.94);
      }
      esc = opciones.altura / alto;
    }
    const cx = (caja.min.x + caja.max.x) / 2, cz = (caja.min.z + caja.max.z) / 2;
    const m = new THREE.Matrix4().makeScale(esc, esc, esc).multiply(new THREE.Matrix4().makeTranslation(-cx, -caja.min.y, -cz));
    for (const p of partes) { p.geo.applyMatrix4(m); p.geo.computeBoundingSphere(); p.geo.computeBoundingBox(); }
    return { partes, tam: tam.multiplyScalar(esc) };
  })();
  cacheModelo.set(k, prom);
  return prom;
}

// Retrato en miniatura de un modelo (para menús), renderizado una vez y guardado como imagen.
let rendMini = null;
const cacheMini = new Map();
export async function miniatura(clave, opciones = {}, tam = 160) {
  const k = clave + tam;
  if (cacheMini.has(k)) return cacheMini.get(k);
  const p = (async () => {
    const mod = await modelo(clave, { ...opciones, altura: 1 });
    if (!rendMini) {
      rendMini = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      rendMini.setPixelRatio(1); rendMini.outputColorSpace = THREE.SRGBColorSpace;
    }
    rendMini.setSize(tam, tam);
    const esc = new THREE.Scene();
    esc.add(new THREE.HemisphereLight(0xfff4e0, 0x404050, 2.2));
    const luz = new THREE.DirectionalLight(0xffffff, 2.2); luz.position.set(1.5, 3, 2.5); esc.add(luz);
    for (const pa of mod.partes) esc.add(new THREE.Mesh(pa.geo, pa.mat));
    const t = mod.tam, r = Math.max(t.x, t.y, t.z);
    const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
    cam.position.set(r * 1.2, t.y * 0.75 + r * 0.55, r * 2.3); cam.lookAt(0, t.y * 0.48, 0);
    rendMini.setClearColor(0x000000, 0);
    rendMini.render(esc, cam);
    return rendMini.domElement.toDataURL('image/png');
  })();
  cacheMini.set(k, p);
  return p;
}
