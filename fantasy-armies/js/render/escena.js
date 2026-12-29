// Escena 3D de la batalla: terreno, tropas (mallas instanciadas), proyectiles, efectos,
// banderas, bases, círculos de influencia y previsualización de órdenes.
import * as THREE from 'three';
import { Terreno3D } from '../terreno3d.js';
import { NIEVE_CASAS } from '../casas.js';
import { modelo, textura } from '../activos.js';
import { modeloDe, alturaModelo, RAZA, EQUIPO_GOBLINS, COLORES_EQUIPO } from '../datos.js';
import { animarMallas, angulos } from './animacion.js';
import { ANIMADOS, modeloAnimado, prepararVAT } from './vat.js';
import { analizarPiezas, ART_PIEZAS } from './piezas.js';
import { listoLOD, geometriaLigera } from './lod.js';
import { mergeGeometries } from '../../lib/addons/utils/BufferGeometryUtils.js';
import { texSuave } from './suave.js';
import { LLUVIA_TROPAS } from './clima.js';
import { Cielo } from './cielo.js';
// matiz del suelo del mapa que tiñe muy ligeramente a las tropas (luz rebotada del terreno)
export const TINTE_SUELO = { value: new THREE.Vector3(1, 1, 1) };

const COLOR_EQUIPO = COLORES_EQUIPO.map(c => new THREE.Color(c)); // jugador, rivales… y goblins (el último)
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Vector3(), tmpP = new THREE.Vector3(), EJE_Y = new THREE.Vector3(0, 1, 0), EJE_X = new THREE.Vector3(1, 0, 0);
const _frustum = new THREE.Frustum(), _mProy = new THREE.Matrix4(), _esfera = new THREE.Sphere(); // recorte de tropas fuera de la vista
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);
// tropas ligeras: por debajo de esta altura en pantalla (píxeles reales) se dibujan con ~¼ de los triángulos
const LOD_FRACCION = 0.25, LOD_PX = 56;
const EJE_Z = new THREE.Vector3(0, 0, 1), tmpQ2 = new THREE.Quaternion(), tmpE2 = new THREE.Vector3(), tmpEu = new THREE.Euler();
const tmpC = new THREE.Color(), BLANCO = new THREE.Color(1, 1, 1);
const _rotZ = new THREE.Matrix4();
// Flecha a lo largo de +z: astil de madera, punta de hierro y tres plumas.
function geoFlecha() {
  const pinta = (g, c) => { g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const astil = new THREE.CylinderGeometry(0.03, 0.03, 1.0, 4); astil.rotateX(Math.PI / 2);
  const punta = new THREE.ConeGeometry(0.075, 0.2, 4); punta.rotateX(Math.PI / 2); punta.translate(0, 0, 0.6);
  const partes = [pinta(astil, 0x6b4a2a), pinta(punta, 0x9aa0a8)];
  for (let k = 0; k < 3; k++) {
    const pl = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.025, -0.5), new THREE.Vector3(0, 0.13, -0.44), new THREE.Vector3(0, 0.025, -0.24),
      new THREE.Vector3(0, 0.025, -0.5), new THREE.Vector3(0, 0.025, -0.24), new THREE.Vector3(0, 0.13, -0.44)]);
    pl.rotateZ(k * 2.094); pl.computeVertexNormals(); partes.push(pinta(pl, k ? 0xe8e0cc : 0xb8302a));
  }
  return mergeGeometries(partes);
}

// Polígono facetado dibujado en un lienzo: abanico de triángulos con alfas escalonados (aspecto low-poly)
export function texFacetada(tam, lados, alfas, interior = 0.5, borde = 1) {
  const c = document.createElement('canvas'); c.width = c.height = tam; const x = c.getContext('2d'), m = tam / 2;
  const pts = []; const a0 = Math.random() * 6.28;
  for (let k = 0; k < lados; k++) { const a = a0 + k / lados * 6.283 + (Math.random() - 0.5) * 0.5, r = m * borde * (0.82 + Math.random() * 0.16); pts.push([m + Math.cos(a) * r, m + Math.sin(a) * r]); }
  const ctr = pts.map(([px, py]) => [m + (px - m) * interior, m + (py - m) * interior]);
  for (let k = 0; k < lados; k++) { // anillo exterior: dos triángulos por lado
    const a = pts[k], b = pts[(k + 1) % lados], ca = ctr[k], cb = ctr[(k + 1) % lados];
    for (const [t, al] of [[[a, b, ca], alfas[1]], [[b, cb, ca], alfas[1] * 0.82]]) { x.fillStyle = `rgba(255,255,255,${al * (0.85 + Math.random() * 0.15)})`; x.beginPath(); x.moveTo(...t[0]); x.lineTo(...t[1]); x.lineTo(...t[2]); x.closePath(); x.fill(); }
    x.fillStyle = `rgba(255,255,255,${alfas[0] * (0.88 + Math.random() * 0.12)})`; x.beginPath(); x.moveTo(m, m); x.lineTo(...ca); x.lineTo(...cb); x.closePath(); x.fill();
  }
  const t = new THREE.CanvasTexture(c); return t;
}
// Destello de triángulos brillantes sueltos: un triángulo grande en el centro y otros más pequeños alrededor (sin abanico ni líneas radiales)
export function texTriangulos(tam, n = 9) {
  const c = document.createElement('canvas'); c.width = c.height = tam; const x = c.getContext('2d'), m = tam / 2;
  const pinta = (P, l, al) => { x.fillStyle = `rgba(${l},${l},${l},${al})`; x.beginPath(); P.forEach((q, k) => x[k ? 'lineTo' : 'moveTo'](q[0], q[1])); x.closePath(); x.fill(); };
  const tri = (cx, cy, r, al, parte = false) => { const a0 = Math.random() * 6.28, P = [];
    for (let k = 0; k < 3; k++) { const a = a0 + k * 2.094 + (Math.random() - 0.5) * 0.5, rr = r * (0.8 + Math.random() * 0.3); P.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    if (!parte) { pinta(P, 150 + Math.floor(Math.random() * 105), al); return; }
    // partido en cuatro triángulos de tonos distintos: la trama se ve triangulada también dentro
    const M = (a, b) => [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2], m01 = M(0, 1), m12 = M(1, 2), m20 = M(2, 0);
    for (const T of [[P[0], m01, m20], [m01, P[1], m12], [m20, m12, P[2]], [m01, m12, m20]]) pinta(T, 165 + Math.floor(Math.random() * 90), al);
  };
  tri(m, m, m * 0.5, 1, true);
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, d = m * (0.25 + Math.random() * 0.6); tri(m + Math.cos(a) * d, m + Math.sin(a) * d, m * (0.1 + Math.random() * 0.2) * (1.1 - d / m), 0.45 + Math.random() * 0.55, Math.random() < 0.35); }
  return new THREE.CanvasTexture(c);
}
// Geometría low-poly con un tono por cara (se ve facetada aunque el material no tenga luz)
export function geoFacetada(geo, min = 0.72) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let f = 0; f < n; f += 3) { const v = min + Math.random() * (1 - min); for (let k = 0; k < 3; k++) col.set([v, v, v], (f + k) * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
// Para los efectos: cada triángulo partido en cuatro (trama más fina) y con su propio matiz, no solo su brillo:
// unos tiran a cálido, otros a frío y alguno casi blanco, para que el color del efecto no quede plano
export function geoMatiz(geo, min = 0.5, partir = 1, matiz = 0.3) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (let r = 0; r < partir; r++) {
    const p = g.attributes.position.array, q = [];
    for (let i = 0; i < p.length; i += 9) {
      const A = [p[i], p[i + 1], p[i + 2]], B = [p[i + 3], p[i + 4], p[i + 5]], C = [p[i + 6], p[i + 7], p[i + 8]], M = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2];
      const ab = M(A, B), bc = M(B, C), ca = M(C, A); q.push(...A, ...ab, ...ca, ...ab, ...B, ...bc, ...ca, ...bc, ...C, ...ab, ...bc, ...ca);
    }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3));
  }
  const n = g.attributes.position.count, col = new Float32Array(n * 3), TINTES = [[1, 0.84, 0.66], [0.74, 0.86, 1], [1, 0.78, 0.92], [0.86, 1, 0.82]];
  for (let f = 0; f < n; f += 3) {
    const v = min + Math.random() * (1 - min), t = TINTES[Math.floor(Math.random() * TINTES.length)], k = Math.random() * matiz, blanco = Math.random() < 0.08;
    const c = blanco ? [1, 1, 1] : [v * (1 - k + k * t[0]), v * (1 - k + k * t[1]), v * (1 - k + k * t[2])];
    for (let j = 0; j < 3; j++) col.set(c, (f + j) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

// Anillo bajo cada soldado: se apoya en el relieve dibujado (el terreno ya no lo corta); en puentes y murallas queda plano.
// Además se acerca un poco a la cámara a lo largo del rayo de visión (no cambia su sitio en pantalla).
function materialAnillo(terreno) {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, fog: false });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uAlt = terreno.uAlturas; sh.uniforms.uAltInfo = terreno.uAltInfo;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform sampler2D uAlt; uniform vec4 uAltInfo;
float hAlt(vec2 p) {
  vec2 q = clamp(p / uAltInfo.x, vec2(0.0), uAltInfo.yz - 1.001); ivec2 i = ivec2(floor(q)); vec2 f = q - vec2(i);
  float a = texelFetch(uAlt, i, 0).r, b = texelFetch(uAlt, i + ivec2(1, 0), 0).r, c = texelFetch(uAlt, i + ivec2(0, 1), 0).r, d = texelFetch(uAlt, i + ivec2(1, 1), 0).r;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}`).replace('#include <project_vertex>', `vec4 wp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
if (uAltInfo.w > 0.5) {
  vec3 cen = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  if (abs(cen.y - hAlt(cen.xz)) < 0.8) wp.y = max(hAlt(wp.xz), hAlt(mix(wp.xz, cen.xz, 0.14))) + 0.1;
}
vec4 mvPosition = viewMatrix * wp;
mvPosition.xyz *= 1.0 - min(0.35, 0.3 / max(1.0, length(mvPosition.xyz)));
gl_Position = projectionMatrix * mvPosition;`);
  };
  return mat;
}

export class Escena {
  constructor(contenedor, mapa) {
    this.mapa = mapa;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.calidad = 1; // baja sola si el equipo no llega a buena fluidez
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    contenedor.appendChild(r.domElement);
    this.lienzo = r.domElement;
    const e = this.escena = new THREE.Scene();
    e.background = new THREE.Color(0x0e0c0a);
    e.fog = new THREE.Fog(0x0e0c0a, 600, 2000);
    this.camara = new THREE.PerspectiveCamera(18, 1, 2, 4000); // focal larga: aspecto axonométrico
    e.add(new THREE.HemisphereLight(0xdfeeff, 0x5a5040, 1.3));
    const sol = this.sol = new THREE.DirectionalLight(0xfff1d6, 2.6);
    const R = Math.max(mapa.ancho, mapa.alto) * 0.62;
    sol.position.set(mapa.ancho / 2 - 120, 110, mapa.alto / 2 + 70);
    sol.target.position.set(mapa.ancho / 2, 0, mapa.alto / 2);
    sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
    Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 400 });
    sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.6; sol.shadow.intensity = 0.8; // sombras algo menos negras: el cielo también las ilumina
    r.shadowMap.autoUpdate = false; // el mapa de sombras se redibuja en cuadros alternos (ver render)
    { // en el mapa de sombras las tropas van siempre en versión ligera: su resolución no da para más detalle
      const SM = r.shadowMap, pase = SM.render.bind(SM);
      SM.render = (...a) => { if (!SM.needsUpdate) return pase(...a); this.lodSombra(true); pase(...a); this.lodSombra(false); };
    }
    e.add(sol); e.add(sol.target);
    // luz ambiental para las tropas (como en el visor de Tripo): cielo claro, horizonte cálido y suelo oscuro
    {
      const pm = new THREE.PMREMGenerator(r), cielo = new THREE.Scene();
      const g = new THREE.SphereGeometry(10, 32, 16), col = [];
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; const c = y > 0 ? new THREE.Color(0xfff4e0).lerp(new THREE.Color(0xbfd8ff), y) : new THREE.Color(0xd9b98a).lerp(new THREE.Color(0x2a2018), -y * 1.6); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      cielo.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      const foco = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.6, 5) }));
      foco.position.set(-5, 6, 4); cielo.add(foco);
      this.entornoTropas = pm.fromScene(cielo, 0.02).texture; pm.dispose();
    }
    NIEVE_CASAS.value = mapa.tono === 'nieve' ? 1 : 0; // nieve en cubiertas y caras que miran arriba
    this.terreno = new Terreno3D(mapa, e);
    this.cielo = new Cielo(this);
    this.grupoUnidades = new THREE.Group(); e.add(this.grupoUnidades);
    this.grupoUI = new THREE.Group(); e.add(this.grupoUI);
    this.reloj = 0;
    this.efectos = [];
    this.redimensionar();
    window.addEventListener('resize', () => this.redimensionar());
  }

  async cargar() { await Promise.all([this.terreno.construirObjetos(), this.terreno.construirDecorado()]); this._pedirTono = 4; } // el matiz se mide con la batalla ya a la vista (unos cuadros después): no alarga la carga
  // Color medio del campo tal como se ve en pantalla (con el tono propio del mapa): se leen unos pocos píxeles del
  // cuadro recién dibujado (sin dibujar nada aparte ni compilar nada); las tropas toman un matiz muy leve de ese color.
  medirTonoSuelo() {
    try {
      const gl = this.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(4);
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) {
        gl.readPixels(Math.floor(W * (0.12 + 0.76 * i / 11)), Math.floor(H * (0.15 + 0.7 * j / 7)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        if (px[0] + px[1] + px[2] < 15) continue; r += px[0]; g += px[1]; b += px[2]; n++;
      }
      if (!n) return;
      r /= n; g /= n; b /= n; const lum = (0.299 * r + 0.587 * g + 0.114 * b) || 1, k = 0.14; // muy ligero
      const t = [r, g, b].map(c => 1 + (Math.min(1.6, Math.max(0.5, c / lum)) - 1) * k);
      const l2 = 0.299 * t[0] + 0.587 * t[1] + 0.114 * t[2]; // sin oscurecer ni aclarar: solo el matiz
      TINTE_SUELO.value.set(t[0] / l2, t[1] / l2, t[2] / l2);
      this.tonoSuelo = [r, g, b].map(Math.round);
    } catch (e) { TINTE_SUELO.value.set(1, 1, 1); }
  }

  redimensionar() {
    const w = this.lienzo.parentElement.clientWidth || window.innerWidth, h = this.lienzo.parentElement.clientHeight || window.innerHeight;
    // resolución limitada a ~2,6 Mpx (en pantallas grandes de ordenador el coste se disparaba) y escalada por la calidad
    const pr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h))) * this.calidad;
    this.renderer.setPixelRatio(Math.max(0.5, pr));
    this.renderer.setSize(w, h); this.camara.aspect = w / h; this.camara.updateProjectionMatrix();
    this.tamLienzo = { w, h }; // tamaño del lienzo en la página (solo cambia aquí): leerlo en cada proyección forzaba a recalcular la página
  }
  // Mide la fluidez y baja la resolución (o la sube) para mantener unos 45 fps o más
  ajustarCalidad(dt) {
    const a = this._fps ||= { t: 0, n: 0, espera: 3 };
    a.t += dt; a.n++; if (a.t < a.espera) return;
    const fps = a.n / a.t; a.t = 0; a.n = 0; a.espera = 2;
    const antes = this.calidad;
    if (fps < 42 && this.calidad > 0.5) this.calidad = Math.max(0.5, this.calidad - 0.15);
    else if (fps < 38 && !this._sombraBaja) { // ya a la resolución mínima y aún lento (gráfica integrada): mapa de sombras más ligero
      this._sombraBaja = true; const s = this.sol.shadow; s.mapSize.set(2048, 2048); if (s.map) { s.map.dispose(); s.map = null; } this.renderer.shadowMap.needsUpdate = true;
    }
    else if (fps > 58 && this.calidad < 1) this.calidad = Math.min(1, this.calidad + 0.1);
    if (this.calidad !== antes) this.redimensionar();
  }

  // ---------- tropas ----------
  async prepararTropas(mundo) {
    this.mundo = mundo;
    const grupos = new Map();
    for (const f of mundo.formaciones) {
      const k = modeloDe(f.raza, f.cat) + '|' + f.cat;
      if (!grupos.has(k)) grupos.set(k, { raza: f.raza, cat: f.cat, clave: modeloDe(f.raza, f.cat), soldados: [] });
      for (const m of f.miembros) grupos.get(k).soldados.push(m);
    }
    this.tropas = [];
    await Promise.all([...grupos.values()].map(async g => {
      const h = alturaModelo(g.raza, g.cat);
      const mod = ANIMADOS[g.clave] ? await modeloAnimado(g.clave, { altura: h }) : await modelo(g.clave, { altura: h });
      const mallas = mod.partes.map(p => {
        if (this.entornoTropas && !p.mat.envMap) { p.mat.envMap = this.entornoTropas; p.mat.envMapIntensity = 0.55 * (this.envK ?? 1); p.mat.roughness = 0.7; p.mat.needsUpdate = true; }
        const im = new THREE.InstancedMesh(p.geo, p.mat, g.soldados.length);
        im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; // reciben la sombra de árboles, casas y de otras tropas
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.grupoUnidades.add(im);
        return im;
      });
      const animada = ANIMADOS[g.clave] ? null : animarMallas(g.clave, mod.partes, mallas, mod.tam.y, g.soldados.length);
      const vat = ANIMADOS[g.clave] ? prepararVAT(mod.partes, mallas, g.soldados.length) : null;
      if (RETOQUE[g.clave]) retocarModelo(mod.partes, RETOQUE[g.clave], g.clave);
      for (const p of mod.partes) contrasteTropa(p.mat, g.raza);
      const mov = !vat && !animada ? movimientoTropa(mod.partes, mallas, mod.tam.y, g.soldados.length, g.cat, g.raza) : null;
      this.tropas.push({ ...g, mallas, alto: mod.tam.y, animada, vat, mov });
    }));
    this.prepararLOD();
    // anillos bajo cada soldado (color del equipo)
    const total = mundo.formaciones.reduce((s, f) => s + f.miembros.length, 0);
    const anillo = new THREE.RingGeometry(0.72, 1, 24); anillo.rotateX(-Math.PI / 2);
    this.anillos = new THREE.InstancedMesh(anillo, materialAnillo(this.terreno), total);
    this.anillos.frustumCulled = false; this.anillos.renderOrder = 3;
    this.anillos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(total * 3), 3);
    this.grupoUnidades.add(this.anillos);
    this.prepararProyectiles();
    this.prepararMarcas();
  }

  prepararProyectiles() {
    const flecha = geoFlecha(), matFlecha = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.flechas = new THREE.InstancedMesh(flecha, matFlecha, 1500);
    // flechas falladas que se quedan clavadas en el suelo un rato
    this.clavadas = new THREE.InstancedMesh(flecha, matFlecha, 400); this.clavadas.frustumCulled = false; this.clavadas.count = 0;
    this.datosClavadas = []; this.iClavada = 0; this.escena.add(this.clavadas);
    const esfera = new THREE.SphereGeometry(1, 10, 8);
    this.balas = new THREE.InstancedMesh(esfera, new THREE.MeshStandardMaterial({ color: 0x3a1a08, emissive: 0xff6a10, emissiveIntensity: 2.2, roughness: 0.4 }), 100); // bolas de fuego
    this.magias = new THREE.InstancedMesh(geoMatiz(new THREE.IcosahedronGeometry(1, 1), 0.72, 0, 0.25), new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 0.9 }), 300); // núcleo facetado con matices
    this.magias.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(300 * 3), 3);
    // hechizo: núcleo claro, halo del color de la raza y tres esquirlas de cristal que giran alrededor
    const aditivo = op => new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.magiasHalo = new THREE.InstancedMesh(geoMatiz(new THREE.IcosahedronGeometry(1, 0), 0.4, 1, 0.4), aditivo(0.4), 300);
    this.magiasHalo.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(300 * 3), 3);
    this.magiasFrag = new THREE.InstancedMesh(geoMatiz(new THREE.OctahedronGeometry(1, 0), 0.45, 0, 0.3), aditivo(0.95), 900);
    this.magiasFrag.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(900 * 3), 3);
    for (const im of [this.flechas, this.balas, this.magias, this.magiasHalo, this.magiasFrag]) { im.frustumCulled = false; im.count = 0; this.escena.add(im); }
  }

  flechaClavada(x, z, x0, z0) {
    if (this.mapa.tipoSuelo(x, z).agua || this.mapa.enPuente(x, z)) { this.chispas(x, this.mapa.alturaPaso(x, z) + 0.1, z, 0xcfe6f0, 3, 2, 0.25, 0.35); return; }
    const l = Math.hypot(x - x0, z - z0) || 1, inc = 0.5 + Math.random() * 0.45, c = Math.cos(inc);
    tmpE.set((x - x0) / l * c, -Math.sin(inc), (z - z0) / l * c); // hacia dónde apunta (hacia abajo)
    const k = 0.15 + Math.random() * 0.2 - 0.7, y = this.mapa.altura(x, z); // la punta queda hundida
    const d = { x: x + tmpE.x * k, y: y + tmpE.y * k, z: z + tmpE.z * k, dx: tmpE.x, dy: tmpE.y, dz: tmpE.z, t: 0, giro: Math.random() * 6.28 };
    const i = this.iClavada; this.datosClavadas[i] = d; this.iClavada = (i + 1) % 400;
    this.clavadas.count = Math.max(this.clavadas.count, i + 1);
    this.colocarClavada(i, 1);
  }
  colocarClavada(i, s) {
    const d = this.datosClavadas[i];
    if (s <= 0) { this.clavadas.setMatrixAt(i, CERO); this.clavadas.instanceMatrix.needsUpdate = true; return; }
    tmpM.lookAt(tmpP.set(d.dx, d.dy, d.dz), tmpE2.set(0, 0, 0), EJE_Y); tmpM.multiply(_rotZ.makeRotationZ(d.giro));
    const b = (1 - s) * 0.9; tmpM.setPosition(d.x + d.dx * b, d.y + d.dy * b, d.z + d.dz * b); // al final se hunde
    this.clavadas.setMatrixAt(i, tmpM); this.clavadas.instanceMatrix.needsUpdate = true;
  }
  animarClavadas(dt) {
    for (let i = 0; i < this.clavadas.count; i++) {
      const d = this.datosClavadas[i]; if (!d || d.t > 10) continue;
      d.t += dt; if (d.t > 8) this.colocarClavada(i, d.t > 10 ? 0 : (10 - d.t) / 2);
    }
  }

  prepararMarcas() {
    // círculos y líneas de órdenes
    this.lineasOrden = new THREE.Group(); this.escena.add(this.lineasOrden);
  }

  // Posición en pantalla (px) de un punto del mundo.
  proyectar(x, y, z) {
    tmpP.set(x, y, z).project(this.camara);
    const { w, h } = this.tamLienzo;
    return { x: (tmpP.x + 1) / 2 * w, y: (1 - tmpP.y) / 2 * h, visible: tmpP.z < 1 && tmpP.z > -1 };
  }
  // Punto del terreno bajo el ratón.
  rayo(px, py) { // rayo de la cámara por un punto de la pantalla
    const { w, h } = this.tamLienzo;
    const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / w * 2 - 1, -(py / h) * 2 + 1), this.camara); return r.ray;
  }
  // versiones ligeras de cada tropa, a ratos cortos para no frenar el arranque
  async prepararLOD() {
    if (!(await listoLOD)) return;
    let t0 = performance.now();
    for (const g of this.tropas) for (const im of g.mallas) {
      if (performance.now() - t0 > 6) { await new Promise(r => setTimeout(r, 0)); t0 = performance.now(); }
      const lig = geometriaLigera(im.geometry, LOD_FRACCION); if (!lig) continue;
      im.userData.geoCompleta = im.userData.geoVista = im.geometry; im.userData.geoLigera = lig;
    }
    this.lodListo = true;
  }
  lodSombra(ligera) {
    for (const g of this.tropas || []) for (const im of g.mallas) { const u = im.userData; if (u.geoLigera) im.geometry = ligera ? u.geoLigera : u.geoVista; }
  }
  rayoTerreno(px, py) {
    const { w, h } = this.tamLienzo;
    const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / w * 2 - 1, -(py / h) * 2 + 1), this.camara);
    const hit = r.intersectObject(this.terreno.malla, false)[0];
    if (hit) return { x: hit.point.x, z: hit.point.z, y: hit.point.y };
    // fuera del terreno: plano y=0
    const t = -r.ray.origin.y / r.ray.direction.y;
    if (t > 0) return { x: r.ray.origin.x + r.ray.direction.x * t, z: r.ray.origin.z + r.ray.direction.z * t, y: 0 };
    return null;
  }

  // ---------- actualización por fotograma ----------
  actualizar(dt, estado) {
    this.reloj += dt;
    const { equipoJugador = 0, seleccion = new Set(), mundo = this.mundo } = estado;
    this.terreno.animar(this.reloj);
    if (!mundo) return this.render(dt);
    const t = this.reloj;
    // soldados
    let ia = 0;
    // recorte por grupo: un grupo sin ningún soldado cerca de la vista (ni su sombra) no se dibuja; con margen amplio, la imagen no cambia
    this.camara.updateMatrixWorld(); _frustum.setFromProjectionMatrix(_mProy.multiplyMatrices(this.camara.projectionMatrix, this.camara.matrixWorldInverse));
    let reaparece = false;
    const altoPx = this.tamLienzo.h * this.renderer.getPixelRatio(), tanFov = 2 * Math.tan(this.camara.fov * Math.PI / 360);
    for (const g of this.tropas) {
      let k = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      const caja = () => { if (tmpP.x < x0) x0 = tmpP.x; if (tmpP.x > x1) x1 = tmpP.x; if (tmpP.y < y0) y0 = tmpP.y; if (tmpP.y > y1) y1 = tmpP.y; if (tmpP.z < z0) z0 = tmpP.z; if (tmpP.z > z1) z1 = tmpP.z; };
      const giro = 0;
      for (const m of g.soldados) {
        const f = m.f;
        // la caída sigue su propio reloj: aunque la batalla haya terminado (o esté en pausa), el último en caer no se queda de pie
        const mt = m.vivo ? (m.muerteR = 0) : m.muerteT > 0 ? (m.muerteR = Math.max(m.muerteT, (m.muerteR || 0) + dt)) : 0;
        const visible = f.colocada === false ? false : estado.despliegue ? true : (mundo.esVisible(equipoJugador, f) || !m.vivo && mt < 0.1);
        let y = m.y;
        if (!m.vivo && m.muerteT === 0 && f.equipo === EQUIPO_GOBLINS) { for (const im of g.mallas) im.setMatrixAt(k, CERO); this.anillos.setMatrixAt(ia++, CERO); k++; continue; } // goblins aún por salir
        if (!m.vivo) {
          if (mt > 2.2 || !visible && mt === 0) { for (const im of g.mallas) im.setMatrixAt(k, CERO); this.anillos.setMatrixAt(ia++, CERO); k++; continue; }
          // caída: acelera hacia el suelo, rebota un poco y se queda; cada uno cae hacia un lado distinto
          const tc = mt / (g.cat === 'colosos' ? 0.9 : 0.6), c = Math.min(1, tc * tc), reb = tc > 1 ? Math.sin(Math.min(1, (tc - 1) * 2.2) * Math.PI) * 0.06 * Math.max(0, 1.6 - tc) : 0;
          const lado = m.id % 4, giroC = m.ahogado ? Math.min(0.4, mt * 0.6) : (c - reb) * Math.PI / 2 * 0.9;
          y -= m.ahogado ? mt * mt * 0.9 + mt * 0.6 : Math.max(0, mt - 0.9) * 1.4; // los caídos se hunden y desaparecen; los que caen al agua, de pie y enseguida
          tmpQ.setFromAxisAngle(EJE_Y, (m.angV ?? m.ang) + giro);
          const qx = lado < 2 ? new THREE.Quaternion().setFromAxisAngle(EJE_X, lado ? giroC : -giroC) : new THREE.Quaternion().setFromAxisAngle(EJE_Z, lado === 2 ? giroC : -giroC);
          tmpQ.multiply(qx);
          tmpP.set(m.x, y + c * 0.25 - Math.min(1, mt * 4) * 0.08, m.z);
          tmpE.set(1, 1, 1);
          tmpM.compose(tmpP, tmpQ, tmpE); caja();
          for (const im of g.mallas) im.setMatrixAt(k, tmpM);
          this.anillos.setMatrixAt(ia++, CERO);
          k++; continue;
        }
        if (!visible) { for (const im of g.mallas) im.setMatrixAt(k, CERO); this.anillos.setMatrixAt(ia++, CERO); k++; continue; }
        // velocidad y posición para dibujar, sin tirones: si la simulación alterna parar/andar o empuja adelante y atrás
        // varias veces por segundo (reacomodos y combate), el soldado no arranca y frena a espasmos
        if (m.rapA === undefined) { m.rapA = m.rapidez; m.marcha = m.rapidez > 0.6; m.xV = m.x; m.zV = m.z; }
        m.rapA += (m.rapidez - m.rapA) * Math.min(1, dt * (m.rapidez > m.rapA ? 3 : 2.5));
        if (m.marcha ? m.rapA < 0.3 : m.rapA > 0.7) m.marcha = !m.marcha; // con margen: no cambia de estado por un instante
        const rap = m.marcha ? Math.max(m.rapA, 0.35) : 0;
        { const dx = m.x - m.xV, dz = m.z - m.zV, d2 = dx * dx + dz * dz;
          if (d2 > 4) { m.xV = m.x; m.zV = m.z; } // salto real (recolocado): sin arrastrarlo
          else if (m.marcha && dt > 0) { // en marcha: sigue una velocidad suavizada (los empujones de ida y vuelta se anulan) y corrige la deriva
            const vx = (m.x - (m.xS ?? m.x)) / dt, vz = (m.z - (m.zS ?? m.z)) / dt, kv = Math.min(1, dt * 7), kc = Math.min(1, dt * 4);
            m.vxV = (m.vxV || 0) + (vx - (m.vxV || 0)) * kv; m.vzV = (m.vzV || 0) + (vz - (m.vzV || 0)) * kv;
            m.xV += m.vxV * dt + dx * kc; m.zV += m.vzV * dt + dz * kc; }
          else { const d = Math.sqrt(d2); m.vxV = m.vzV = 0; if (d > 0.2) { const kp = (d - 0.2) / d * Math.min(1, dt * 6); m.xV += dx * kp; m.zV += dz * kp; } }
          m.xS = m.x; m.zS = m.z; } // parado: los empujoncitos no lo mueven
        // ---- paso: la zancada avanza con la distancia recorrida (sin patinar); parado, se asienta en el pie más cercano
        const anda = Math.min(1, rap / 2);
        const cab = g.cat === 'caballeria', col = g.cat === 'colosos', alto = g.alto || 2;
        // a pie: la zancada sale del largo real de las piernas y de cuánto las abre (sin deslizarse por el suelo)
        const zancada = !cab && g.mov && g.mov.cadera ? g.mov.paso * Math.sin(g.mov.amp * Math.max(0.35, m.anima ?? anda)) / Math.sin(g.mov.amp) * (0.97 + ((m.id * 0.618) % 1) * 0.06)
          : alto * (cab ? 1.7 : 1.0) * (1 + 0.3 * anda) * (0.93 + ((m.id * 0.618) % 1) * 0.14);
        if (m.paso === undefined) { m.paso = (m.id * 2.39) % 6.283; m.angV = m.ang; m.rapV = 0; m.acel = 0; m.hpV = m.hp; m.tocado = 0; }
        if (rap > 0.05) m.paso += dt * rap / zancada * 6.283;
        else { const obj = Math.round(m.paso / Math.PI) * Math.PI; m.paso += (obj - m.paso) * Math.min(1, dt * 5); }
        const fase = m.paso;
        // giro progresivo (sin volverse de golpe) y velocidad de giro para inclinarse en las curvas
        let dA = m.ang - m.angV; dA = Math.atan2(Math.sin(dA), Math.cos(dA));
        if (!m.marcha && Math.abs(dA) < 0.14) dA = 0; // parado: no corrige cada pequeño cambio de rumbo (sin tics)
        const gMax = dt * (cab ? 3 : col ? 2.2 : 4.5); // como mucho media vuelta en ~0,7 s: sin volverse de un tirón al cambiar de rival
        const pasoGiro = Math.max(-gMax, Math.min(gMax, dA * Math.min(1, dt * (cab ? 5 : col ? 3.5 : m.marcha ? 8 : 5)))); m.angV += pasoGiro;
        const vGiro = dt > 0 ? pasoGiro / dt : 0;
        // aceleración suavizada: se echa hacia delante al arrancar y hacia atrás al frenar
        const acel = dt > 0 ? (rap - m.rapV) / dt : 0; m.rapV = rap; m.acel += (acel - m.acel) * Math.min(1, dt * 4);
        // golpe recibido: retrocede un poco
        if (m.hp < m.hpV - 0.5) m.tocadoO = 1; m.hpV = m.hp; m.tocadoO = Math.max(0, (m.tocadoO || 0) - dt * 2.5); m.tocado += (m.tocadoO - m.tocado) * Math.min(1, dt * 14); // el golpe empuja sin chasquido
        if (g.animada) angulos(m, t, g.animada.anim, k * 4);
        if (g.vat) { // ciclo de carrera según lo rápido que se mueve; parado, se asienta en el paso más cercano
          if (m.animCiclo === undefined) m.animCiclo = (m.id * 0.37) % 1;
          if (rap > 0.25) m.animCiclo += dt * rap / (g.alto * 2.3);
          else { const obj = Math.round(m.animCiclo * 2) / 2; m.animCiclo += (obj - m.animCiclo) * Math.min(1, dt * 6); }
          m.quieto = (m.quieto ?? 1) + ((rap > 0.25 ? 0 : 1) - (m.quieto ?? 1)) * Math.min(1, dt * 5); // parado: de pie, firmes
          g.vat.ciclo[k] = (m.animCiclo - Math.floor(m.animCiclo)) + Math.round(m.quieto * 16);
        }
        m.anima = (m.anima || 0) + (anda - (m.anima || 0)) * Math.min(1, dt * 6);
        const an = m.anima;
        // rebote del cuerpo: dos por zancada al andar; el caballo, uno largo por galope; el coloso, pisadas pesadas
        let cabeceo = 0, balanceo = 0;
        if (!g.vat) {
          if (cab) { y += (0.5 + 0.5 * Math.sin(fase)) * alto * 0.035 * an; cabeceo = Math.sin(fase + 0.9) * 0.05 * an; }
          else if (col) { const pis = 1 - Math.abs(Math.sin(fase)); y += (1 - pis * pis * pis) * alto * 0.028 * an; balanceo = Math.sin(fase) * 0.045 * an; }
          else { y += Math.abs(Math.sin(fase)) * alto * 0.028 * an; balanceo = Math.sin(fase) * 0.022 * an; }
        } else balanceo = Math.sin(m.animCiclo * 6.283) * 0.015 * an;
        if (an < 0.3) balanceo += Math.sin(t * 0.9 + m.id * 1.3) * 0.012 * (1 - an / 0.3); // parado: cambia el peso de pie
        const inclAvance = an * (cab ? 0.07 : col ? 0.03 : 0.06) + Math.max(-0.1, Math.min(0.12, m.acel * (col ? 0.015 : 0.03)));
        const alabeo = Math.max(-0.22, Math.min(0.22, -vGiro * rap * (cab ? 0.05 : 0.025)));
        if (g.mov) {
          // ataque: alza el arma mientras recarga y la descarga en el golpe; en combate, en guardia
          const s = f.s || {}, cad = s.cad || 1.2, pr = Number.isFinite(m.cd) ? 1 - Math.min(1, Math.max(0, m.cd / cad)) : 0;
          m.guardia = (m.guardia || 0) + ((f.enCombate ? 1 : 0) - (m.guardia || 0)) * Math.min(1, dt * 3);
          const art = g.cat === 'artilleria', recarga = art && Number.isFinite(m.cd) && m.cd > 0;
          const enAtaque = f.enCombate || m.golpe > 0 || recarga, gp = m.golpe || 0;
          if (gp > (m.golpeV || 0) + 0.3) m.brazoG = 1 - (m.brazoG || 0); m.golpeV = gp; // el coloso alterna los puños
          const al = enAtaque ? (pr < 0.15 ? 0 : pr > 0.8 ? 1 : ((pr - 0.15) / 0.65) ** 2 * (3 - 2 * (pr - 0.15) / 0.65)) : 0;
          if (art) m.dist = (m.dist || 0) + dt * rap;
          const a = g.mov.datos, b = g.mov.atq;
          a[k * 4] = g.cat === 'artilleria' ? (m.dist || 0) - gp * gp * 0.5 : fase; a[k * 4 + 1] = an; a[k * 4 + 2] = gp; a[k * 4 + 3] = t + m.id * 0.73;
          // en la artillería, el último canal es la carga: 0 recién disparada, 1 lista (o fuera de combate)
          const carga = recarga ? Math.min(1, Math.max(0, (pr - 0.05) / 0.8)) : 1;
          b[k * 4] = al; b[k * 4 + 1] = Math.pow(gp, 0.6); b[k * 4 + 2] = m.guardia; b[k * 4 + 3] = art ? carga : m.brazoG || 0;
        }
        // fin de la batalla: los vencedores saltan y alzan las armas; los vencidos hincan la rodilla
        let incl = 0, esc = 1;
        const cel = this.celebracion;
        if (cel) {
          const u = t - cel.t0 - (m.id % 7) * 0.09;
          if (cel.g != null && f.equipo === cel.g) {
            const s = Math.sin(u * 5.2 + m.id * 1.7);
            if (u > 0) { y += Math.max(0, s) * (g.cat === 'colosos' || g.cat === 'artilleria' ? 0.25 : 0.85); m.golpe = Math.max(0, Math.sin(u * 7 + m.id)); incl = -Math.max(0, s) * 0.12; }
          } else if (cel.g != null) {
            const k = Math.min(1, Math.max(0, u) / 0.8);
            y -= 0.32 * k * (g.alto || 2) / 2; incl = 0.38 * k; esc = 1 - 0.12 * k; m.golpe = 0;
          }
        }
        const est = (g.animada ? 0 : g.cat === 'artilleria' ? -m.golpe * m.golpe * 0.5 : m.golpe * m.golpe * 0.15) - m.tocado * 0.12; // la máquina retrocede al disparar
        const fx = Math.sin(m.angV), fz = Math.cos(m.angV);
        tmpP.set(m.xV + fx * est, y, m.zV + fz * est);
        tmpQ.setFromAxisAngle(EJE_Y, m.angV + Math.sin(fase) * 0.04 * an);
        const pitch = inclAvance + cabeceo + (m.golpe > 0 && !g.animada ? m.golpe * (g.cat === 'artilleria' ? -0.05 : 0.06) : 0) - m.tocado * 0.14 + incl, roll = balanceo + alabeo;
        if (pitch || roll) { tmpE2.set(pitch, 0, roll); tmpQ.multiply(tmpQ2.setFromEuler(tmpEu.setFromVector3(tmpE2))); }
        tmpE.set(1, esc, 1);
        tmpM.compose(tmpP, tmpQ, tmpE); caja();
        for (const im of g.mallas) im.setMatrixAt(k, tmpM);
        // anillo
        const r = Math.min(f.s.radio * 1.4 + 0.2, f.s.sep * 0.5 + 0.1); // sin pisar los anillos vecinos
        tmpM.compose(tmpP.set(m.xV, m.y + 0.08, m.zV), tmpQ.identity(), tmpE.set(r, 1, r));
        this.anillos.setMatrixAt(ia, tmpM);
        const c = COLOR_EQUIPO[estado.colorDe ? estado.colorDe(f.equipo) : (f.equipo === equipoJugador ? 0 : 1)];
        const sel = seleccion.has(f);
        const herido = m.danoT !== undefined && mundo.t - m.danoT < 0.3; // pisando terreno dañino: anillo rojo
        this.anillos.setColorAt(ia, herido ? ROJO_DANO : sel ? new THREE.Color(1, 1, 0.6) : c);
        ia++; k++;
      }
      let ver = x0 <= x1;
      let lejos = false;
      if (ver) {
        const rad = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2;
        _esfera.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); _esfera.radius = rad + (g.alto || 2) * 2 + 30; ver = _frustum.intersectsSphere(_esfera);
        // altura en pantalla del soldado más cercano posible del grupo
        const d = Math.max(1, _esfera.center.distanceTo(this.camara.position) - rad);
        lejos = (g.alto || 2) * altoPx / (d * tanFov) < LOD_PX;
      }
      for (const im of g.mallas) { const u = im.userData; if (u.geoLigera) im.geometry = u.geoVista = lejos ? u.geoLigera : u.geoCompleta; }
      for (const im of g.mallas) { if (ver && !im.visible) reaparece = true; im.visible = ver; }
      for (const im of g.mallas) im.instanceMatrix.needsUpdate = true;
      if (g.animada) g.animada.at.needsUpdate = true;
      if (g.vat) g.vat.at.needsUpdate = true;
      if (g.mov) { g.mov.at.needsUpdate = true; g.mov.at2.needsUpdate = true; }
    }
    if (reaparece) this.renderer.shadowMap.needsUpdate = true; // un grupo vuelve a la vista: su sombra, en este mismo cuadro
    this.anillos.instanceMatrix.needsUpdate = true; this.anillos.instanceColor.needsUpdate = true;
    this.actualizarProyectiles(mundo);
    this.actualizarEfectos(dt);
    this.animarClavadas(dt);
    this.animarFlechas(this.reloj);
    this.animarDestellos(dt);
    this.animarParticulas(dt);
    this.animarFx(dt);
    if (this.extra) this.extra(dt);
    this.render(dt);
  }

  actualizarProyectiles(mundo) {
    let nf = 0, nb = 0, nm = 0, nmf = 0;
    const col = new THREE.Color();
    for (const p of mundo.proyectiles) {
      const u = p.t / p.dur;
      const x = p.x0 + (p.x1 - p.x0) * u, z = p.z0 + (p.z1 - p.z0) * u, y = p.y0 + (p.y1 - p.y0) * u + Math.sin(Math.PI * u) * p.arco;
      if (p.tipo === 'flecha' && nf < 1500) {
        const u2 = Math.min(1, u + 0.02);
        const x2 = p.x0 + (p.x1 - p.x0) * u2, z2 = p.z0 + (p.z1 - p.z0) * u2, y2 = p.y0 + (p.y1 - p.y0) * u2 + Math.sin(Math.PI * u2) * p.arco;
        tmpM.lookAt(tmpP.set(x2, y2, z2), tmpE.set(x, y, z), EJE_Y); tmpM.setPosition(x, y, z);
        this.flechas.setMatrixAt(nf++, tmpM);
      } else if (p.tipo === 'bala' && nb < 100) {
        const sb = 0.6 + 0.08 * Math.sin(this.reloj * 30 + p.x0); tmpM.makeScale(sb, sb, sb).setPosition(x, y, z); this.balas.setMatrixAt(nb++, tmpM);
        if (Math.random() < 0.8) this.particula(x, y, z, Math.random() < 0.5 ? 0xffb040 : 0xff5a10, 0, 0.6, 0, 1.4, 0.5, -0.5); // estela de fuego
      } else if ((p.tipo === 'magia' || p.tipo === 'cura') && nm < 300) {
        const ph = this.reloj * 9 + p.x0 * 3.1 + p.z0, s = 0.36 + 0.08 * Math.sin(this.reloj * 20 + p.x0);
        col.set(p.tipo === 'cura' ? '#5dff7a' : RAZA[p.raza] ? RAZA[p.raza].color : '#88ccff').offsetHSL(0, 0.15, 0.08);
        const hex = col.getHex();
        tmpM.makeScale(s, s, s).setPosition(x, y, z); this.magias.setMatrixAt(nm, tmpM); this.magias.setColorAt(nm, tmpC.copy(col).lerp(BLANCO, 0.7));
        const sh = s * (2.3 + 0.4 * Math.sin(ph * 1.7)); tmpM.makeRotationY(ph * 0.5).scale(tmpP.set(sh, sh, sh)).setPosition(x, y, z); this.magiasHalo.setMatrixAt(nm, tmpM); this.magiasHalo.setColorAt(nm++, col);
        for (let k = 0; k < 3 && nmf < 900; k++) { // esquirlas en órbita
          const a = ph + k * 2.094, r = 0.75 + 0.15 * Math.sin(ph * 2 + k);
          tmpM.makeRotationFromEuler(tmpEu.set(a, a * 1.3, 0)).scale(tmpP.set(0.09, 0.22, 0.09)).setPosition(x + Math.cos(a) * r, y + Math.sin(a * 1.4) * 0.45, z + Math.sin(a) * r);
          this.magiasFrag.setMatrixAt(nmf, tmpM); this.magiasFrag.setColorAt(nmf++, k ? col : BLANCO);
        }
        if (Math.random() < 0.9) this.particula(x + (Math.random() - 0.5) * 0.4, y + (Math.random() - 0.5) * 0.4, z + (Math.random() - 0.5) * 0.4, hex, 0, 0.4, 0, 0.75, 0.4, 0); // estela
        if (Math.random() < 0.45) this.particula(x, y, z, 0xffffff, (Math.random() - 0.5) * 2, Math.random() * 1.5, (Math.random() - 0.5) * 2, 0.28, 0.3, 0);
      }
    }
    this.flechas.count = nf; this.balas.count = nb; this.magias.count = nm; this.magiasHalo.count = nm; this.magiasFrag.count = nmf;
    for (const im of [this.flechas, this.balas, this.magias, this.magiasHalo, this.magiasFrag]) im.instanceMatrix.needsUpdate = true;
    if (nm) { this.magias.instanceColor.needsUpdate = true; this.magiasHalo.instanceColor.needsUpdate = true; this.magiasFrag.instanceColor.needsUpdate = true; }
  }

  // ---------- efectos ----------
  // ---------- partículas (chispas, fuego, escombros) ----------
  matParticula(color, oscuro = false) {
    if (color && color.isColor) color = color.getHex(); // la caché va por color: un THREE.Color se pasa a número
    this._mp ||= {}; this._tb ||= [0, 1, 2, 3, 4, 5].map(() => texTriangulos(64, 5 + Math.floor(Math.random() * 5))); this._ts ||= [0, 1, 2, 3, 4, 5].map(k => texSuave(k % 4)); // el humo (oscuro) es difuso; las chispas, facetadas
    const v = Math.floor(Math.random() * 6), h = Math.floor(Math.random() * 3), k = color + '_' + v + '_' + h + (oscuro ? 'o' : ''); // seis formas facetadas, cada una girada, y tres matices del color
    if (!this._mp[k]) { const c = new THREE.Color(color); if (h === 1) c.lerp(new THREE.Color(1, 1, 1), oscuro ? 0.12 : 0.35); else if (h === 2) { c.offsetHSL(oscuro ? 0.01 : 0.035, 0.05, oscuro ? -0.04 : -0.08); }
      this._mp[k] = new THREE.SpriteMaterial({ map: oscuro ? this._ts[v] : this._tb[v], color: c, transparent: true, opacity: oscuro ? 0.5 : 1, blending: oscuro ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, fog: false }); this._mp[k].rotation = v * 1.05; }
    return this._mp[k];
  }
  particula(x, y, z, color, vx, vy, vz, tam, dur, grav = 9, oscuro = false, crece = 0) {
    this._parts ||= [];
    if (this._parts.length > 500) return;
    const sp = new THREE.Sprite(this.matParticula(color, oscuro)); sp.position.set(x, y, z); sp.scale.setScalar(tam); sp.renderOrder = oscuro ? 4 : 5; this.escena.add(sp);
    this._parts.push({ sp, vx, vy, vz, t: 0, dur, tam, grav, crece });
  }
  // Tres tonos de un color: núcleo casi blanco, el color saturado y una sombra honda (para dar contraste)
  tonos(c) { const b = new THREE.Color(c); return { claro: b.clone().lerp(new THREE.Color(1, 1, 1), 0.65).getHex(), medio: b.getHex(), hondo: b.clone().multiplyScalar(0.32).lerp(new THREE.Color(0x0c0a10), 0.35).getHex() }; }
  // Humo oscuro que sube y se abre (mezcla normal: oscurece lo que tapa)
  humoOscuro(x, y, z, r, color = 0x2a2420, n = 10, dur = 1.8) {
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, d = Math.random() * r;
      this.particula(x + Math.cos(a) * d, y + 0.4 + Math.random(), z + Math.sin(a) * d, color, Math.cos(a) * 0.8, 1.6 + Math.random() * 1.8, Math.sin(a) * 0.8, 1.6 + Math.random() * 1.6, dur * (0.7 + Math.random() * 0.5), -0.4, true, 1.4); }
  }
  // Mancha quemada en el suelo, con un borde incandescente que se apaga antes
  quemadura(x, y, z, r, brasa = 0xff7a30, dur = 4) {
    const m = this.mallaFx('discoQ', 0x16110c, 0, true), b = this.mallaFx('anillo', brasa, 0);
    const yy = this.mapa.alturaPaso(x, z) + 0.1; m.position.set(x, yy, z); b.position.set(x, yy + 0.02, z); m.rotation.y = Math.random() * 6.28; m.renderOrder = 1;
    this.fx(dur, u => { const e = Math.min(1, u * 10); m.scale.setScalar(r * 0.8 * e); b.scale.setScalar(r * 0.75 * e); m.material.opacity = 0.36 * (u < 0.7 ? 1 : (1 - u) / 0.3); b.material.opacity = 0.85 * Math.max(0, 1 - u * 3.5); }, () => { this.quitarFx(m); this.quitarFx(b); });
  }
  chispas(x, y, z, color, n = 6, vel = 5, tam = 0.35, dur = 0.45) {
    for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, e = Math.random(); this.particula(x, y, z, color, Math.cos(a) * vel * e, vel * (0.4 + Math.random() * 0.8), Math.sin(a) * vel * e, tam * (0.6 + Math.random() * 0.8), dur * (0.6 + Math.random() * 0.8)); }
  }
  animarParticulas(dt) {
    if (!this._parts) return;
    this._parts = this._parts.filter(p => {
      p.t += dt; const u = p.t / p.dur;
      if (u >= 1) { this.escena.remove(p.sp); return false; }
      p.vy -= p.grav * dt; p.sp.position.x += p.vx * dt; p.sp.position.y += p.vy * dt; p.sp.position.z += p.vz * dt;
      p.sp.scale.setScalar(p.tam * (p.crece ? (1 + u * p.crece) * Math.min(1, (1 - u) / 0.25) : 1 - u * 0.7)); return true; // el humo crece y se deshace al final
    });
  }
  // Onda expansiva plana sobre el suelo
  onda(x, y, z, r, color, dur = 0.6) {
    const m = new THREE.Mesh(this.geoFx('ondaF'), new THREE.MeshBasicMaterial({ color, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    m.rotation.z = Math.random() * 6.28;
    m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.3, z); this.escena.add(m);
    this.efectos.push({ m, humo: null, t: 0, dur, area: r, onda: true });
  }

  explosion(x, z, tipo, area, color, sinRomper) {
    const y = this.mapa.alturaPaso(x, z);
    const mat = new THREE.MeshBasicMaterial({ color: tipo === 'bala' ? 0xffa040 : (color || 0x9fd8ff), vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false });
    const m = new THREE.Mesh(this.geoFx('bolaF'), mat); m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    m.position.set(x, y + 0.5, z); this.escena.add(m);
    const humo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSuave((Math.random() * 4) | 0), color: tipo === 'bala' ? 0x6b6157 : 0xddeeff, transparent: true, opacity: 0.6, depthWrite: false, rotation: Math.random() * 6.28 })); // nube difusa humo.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    humo.position.set(x, y + 0.8, z); this.escena.add(humo);
    this.efectos.push({ m, humo, t: 0, dur: tipo === 'bala' ? 1.6 : 0.8, area });
    const cl = tipo === 'bala' ? 0xffa040 : (color || 0x9fd8ff);
    for (const o of (!sinRomper && this.terreno.romperCerca?.(x, z, area * 1.3)) || []) { // casas y árboles derribados por la explosión
      const yo = this.mapa.altura(o.x, o.z);
      this.escombros(o.x, yo, o.z, o.casa ? 26 : 10, o.casa ? 0x7a6a58 : 0x5a4a32);
      for (let k = 0; k < (o.casa ? 10 : 4); k++) { const a = Math.random() * 6.28; this.particula(o.x + Math.cos(a) * 2, yo + 1, o.z + Math.sin(a) * 2, 0x9a8f84, Math.cos(a) * 2, 2 + Math.random() * 2, Math.sin(a) * 2, 3 + Math.random() * 2, 1.6, -0.5); }
    }
    this.destello(x, y + 1, z, cl, area * 2.6, 0.45); this.luzImpacto(x, y, z, cl, tipo === 'bala' ? 80 : 45, 0.5);
    if (tipo === 'bala') { // impacto de artillería: onda, fuego, escombros y polvo
      this.onda(x, y, z, area * 2.4, 0xffa040, 0.7);
      this.chispas(x, y + 0.6, z, 0xffc060, 22, 11, 0.7, 0.8);
      this.chispas(x, y + 0.4, z, 0xff4a10, 14, 7, 1.1, 0.6);
      for (let k = 0; k < 10; k++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 6; this.particula(x, y + 0.5, z, 0x6b5a48, Math.cos(a) * v, 6 + Math.random() * 6, Math.sin(a) * v, 0.5, 1.1, 14); }
    } else { // estallido arcano: dos ondas, chispas en dos tonos y una columna de luz que sube
      const T = this.tonos(cl);
      this.onda(x, y, z, area * 1.6, cl, 0.5); this.onda(x, y, z, area * 2.6, T.claro, 0.8);
      this.chispas(x, y + 0.8, z, T.claro, 16, 8, 0.55, 0.7); this.chispas(x, y + 0.5, z, cl, 12, 5, 0.9, 0.6);
      for (let k = 0; k < 9; k++) { const a = Math.random() * 6.28, d = Math.random() * area * 0.35; this.particula(x + Math.cos(a) * d, y + 0.3, z + Math.sin(a) * d, k % 3 ? cl : T.claro, 0, 5 + Math.random() * 5, 0, 0.8 + Math.random() * 0.5, 0.55, -3); }
    }
  }
  actualizarEfectos(dt) {
    this.efectos = this.efectos.filter(e => {
      e.t += dt; const u = e.t / e.dur;
      if (e.onda) { if (u >= 1) { this.escena.remove(e.m); e.m.material.dispose(); return false; } e.m.scale.setScalar(e.area * (0.15 + u)); e.m.material.opacity = 0.85 * (1 - u); return true; }
      if (u >= 1) { this.escena.remove(e.m); this.escena.remove(e.humo); e.m.material.dispose(); e.humo.material.dispose(); return false; }
      const s = e.area * Math.min(1, u * 4) * 0.8;
      e.m.scale.setScalar(Math.max(0.01, s)); e.m.material.opacity = 0.85 * (1 - Math.min(1, u * 2.5));
      e.humo.scale.setScalar(e.area * (0.8 + u * 1.6)); e.humo.position.y += dt * 1.2; e.humo.material.opacity = 0.6 * (1 - u);
      return true;
    });
  }

  // ---------- flechas y anillos de órdenes (animados) ----------
  texChevrones() {
    if (this._chev) return this._chev;
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
    x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(16, 10); x.lineTo(42, 32); x.lineTo(16, 54); x.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return (this._chev = t);
  }
  animarFlechas(t) {
    this.tFlechas = t;
    if (this._chev) this._chev.offset.x = -(t * 1.4) % 1; // chevrones que avanzan en bucle hacia el destino
    const p = 0.5 + 0.5 * Math.sin(t * 7);
    for (const m of Object.values(this._mf || {})) {
      m.tubo.emissiveIntensity = 0.9 + 0.8 * p; m.punta.emissiveIntensity = 1.1 + 0.9 * p; m.plano.opacity = 0.35 + 0.25 * p;
      m.halo.opacity = 0.18 + 0.22 * p; m.anillo.emissiveIntensity = 0.9 + 0.9 * p; m.disco.opacity = 0.12 + 0.2 * p;
    }
    for (const c of this.lineasOrden.children) {
      const u = c.userData;
      if (u.pulso != null) { const s = 1 + 0.14 * Math.sin(t * 7 + u.pulso); c.scale.set(s, 1, s); }
      if (u.curva) { // chispa que recorre el arco
        for (let k = 0; k < u.chispas.length; k++) { const v = ((t * 0.55 + k / u.chispas.length) % 1); u.chispas[k].position.copy(u.curva.getPointAt(v)); u.chispas[k].scale.setScalar(u.r * (2.2 + 1.2 * Math.sin(v * Math.PI))); }
      }
      if (u.marcas) u.marcas.forEach((mk, k) => { mk.position.y = u.r0 + 1.2 + 0.4 * Math.sin(t * 5 + k); });
    }
  }
  texBrillo() { // destello facetado: polígono con triángulos de distinto brillo (sin degradado)
    if (this._brillo) return this._brillo;
    this._brillo = texTriangulos(128, 12);
    return this._brillo;
  }
  matsFlecha(color) {
    this._mf ||= {};
    if (this._mf[color]) return this._mf[color];
    const c = new THREE.Color(color), claro = c.clone().lerp(new THREE.Color(0xffffff), 0.55);
    const franjas = this.texChevrones();
    const m = {
      tubo: new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveMap: franjas, emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.2, fog: false }),
      punta: new THREE.MeshStandardMaterial({ color: claro, emissive: c, emissiveIntensity: 1.4, roughness: 0.25, metalness: 0.3, flatShading: true, fog: false }),
      halo: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      anillo: new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.2, fog: false }),
      disco: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
      chispa: new THREE.SpriteMaterial({ map: this.texBrillo(), color: claro, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      sombra: new THREE.LineDashedMaterial({ color, dashSize: 0.8, gapSize: 0.6, transparent: true, opacity: 0.55, depthTest: false, fog: false }),
      plano: new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, fog: false }),
      franja: new THREE.MeshBasicMaterial({ color: claro, map: this.texChevrones(), transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      puntaPlana: new THREE.MeshBasicMaterial({ color: claro, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, fog: false }),
    };
    return (this._mf[color] = m);
  }
  // Flecha plana que traza un arco desde la tropa hasta su destino: cinta luminosa con chevrones
  // que avanzan en bucle y punta plana.
  flechaSuelo(puntos, color, ancho = 1.6) {
    const M = this.mapa, mats = this.matsFlecha(color), g = new THREE.Group();
    puntos = [puntos[0], puntos[puntos.length - 1]]; // un solo arco de origen a destino (sin codos)
    const pts = [];
    for (let k = 0; k < puntos.length - 1; k++) {
      const a = puntos[k], b = puntos[k + 1], d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 1.5));
      for (let s = 0; s < n; s++) pts.push({ x: a.x + (b.x - a.x) * s / n, z: a.z + (b.z - a.z) * s / n });
    }
    pts.push(puntos[puntos.length - 1]);
    let L = 0; const acc = [0];
    for (let k = 1; k < pts.length; k++) { L += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z); acc.push(L); }
    if (L < 1) return g;
    const H = Math.min(12, 1.2 + L * 0.18), w = ancho * 0.9;
    // arco vertical liso: base recta entre los extremos, elevado lo justo para pasar por encima del relieve
    const y0 = M.alturaPaso(pts[0].x, pts[0].z) + 0.6, y1 = M.alturaPaso(pts[pts.length - 1].x, pts[pts.length - 1].z) + 0.6;
    let alza = 0; pts.forEach((p, k) => { const u = acc[k] / L, sb = Math.sin(Math.PI * u); if (sb > 0.05) alza = Math.max(alza, (M.alturaPaso(p.x, p.z) + 1.2 - (y0 + (y1 - y0) * u)) / sb - H); });
    const Hf = H + Math.max(0, alza);
    const curva = new THREE.CatmullRomCurve3(pts.map((p, k) => new THREE.Vector3(p.x, y0 + (y1 - y0) * acc[k] / L + Hf * Math.sin(Math.PI * acc[k] / L), p.z)));
    const uFin = 1; // sin punta: la cinta llega hasta el círculo
    const n = Math.max(24, Math.round(L * 1.2)), up = new THREE.Vector3(0, 1, 0);
    const cinta = (anchura) => {
      const pos = [], uv = [], idx = [];
      for (let k = 0; k <= n; k++) {
        const u = k / n * uFin, p = curva.getPointAt(u), t = curva.getTangentAt(u);
        const lado = new THREE.Vector3().crossVectors(t, up).normalize().multiplyScalar(anchura / 2); // horizontal: la cinta va plana
        pos.push(p.x - lado.x, p.y, p.z - lado.z, p.x + lado.x, p.y, p.z + lado.z);
        const v = u * L / (w * 1.4); uv.push(v, 0, v, 1);
        if (k < n) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
      return geo;
    };
    const base = new THREE.Mesh(cinta(w), mats.plano); base.renderOrder = 12; g.add(base);
    // punto blanco que late cada vez que un chevrón llega al final de la cinta (al círculo)
    const pF = curva.getPointAt(1), vFin = L / (w * 1.4);
    const matP = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false });
    const punto = new THREE.Mesh(new THREE.CircleGeometry(w * 0.5, 20), matP); punto.rotation.x = -Math.PI / 2; punto.position.copy(pF); punto.position.y += 0.05; punto.renderOrder = 15;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texBrillo(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
    halo.position.copy(pF); halo.position.y += 0.3; halo.renderOrder = 15;
    punto.onBeforeRender = () => {
      const ph = (((vFin - 0.7 - (this.tFlechas || 0) * 1.4) % 1) + 1) % 1; // 1 → 0: un chevrón se acerca; al llegar vuelve a 1
      const pulso = Math.exp(-(1 - ph) * 6); // destello justo al llegar, que se apaga
      const s = 1 + 0.9 * pulso; punto.scale.set(s, s, s); matP.opacity = 0.55 + 0.45 * pulso;
      halo.scale.setScalar(w * (1.6 + 2.6 * pulso)); halo.material.opacity = 0.25 + 0.75 * pulso;
    };
    // (sin punto blanco al final: flecha simple)
    return g;
  }
  // Anillo con volumen (toro luminoso) y disco de luz; con marcas flotantes de diana para el objetivo.
  anilloSuelo(x, z, r, color, conMarcas = false) {
    const mats = this.matsFlecha(color), g = new THREE.Group();
    const y0 = this.mapa.alturaPaso(x, z) + 0.35;
    const toro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.22, 10, 48), mats.anillo); toro.rotation.x = -Math.PI / 2; g.add(toro);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(r * 1.15, 40), mats.disco); disco.rotation.x = -Math.PI / 2; disco.position.y = -0.1; g.add(disco);
    g.position.set(x, y0, z);
    g.userData = { pulso: (x + z) % 6 };
    if (conMarcas) {
      g.userData.marcas = []; g.userData.r0 = 0;
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2, cono = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 6), mats.punta);
        cono.rotation.x = Math.PI; cono.position.set(Math.cos(a) * r, 1.2, Math.sin(a) * r);
        g.add(cono); g.userData.marcas.push(cono);
      }
    }
    return g;
  }

  // ---------- destellos de luz (impactos) ----------
  destello(x, y, z, color = 0xffc070, tam = 1.5, dur = 0.25) {
    this._destellos ||= [];
    if (this._destellos.length > 60) return;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texBrillo(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.position.set(x, y, z); sp.scale.setScalar(tam); this.escena.add(sp);
    this._destellos.push({ sp, t: 0, dur, tam });
  }
  // Las luces de impacto se crean todas al principio: añadir una luz nueva obliga a recompilar
  // los shaders de toda la escena y congelaba el juego unos segundos al lanzar un ataque especial.
  prepararLuces() {
    if (this._luces) return;
    this._luces = [];
    for (let k = 0; k < 4; k++) { const pl = new THREE.PointLight(0xffffff, 0, 18, 1.6); pl.position.set(0, -500, 0); this.escena.add(pl); this._luces.push({ pl, t: 1, dur: 0 }); }
  }
  // Compila de antemano los materiales de los efectos (sin tirones la primera vez que salen)
  precalentarEfectos() {
    this.prepararLuces();
    const y = -200;
    this.onda(0, y, 0, 4, 0xffffff, 0.1); this.destello(0, y, 0, 0xffffff, 2, 0.1); this.chispas(0, y, 0, 0xffffff, 4, 2, 0.1, 1);
    try { this.explosion(-300, -300, 'bala', 2); this.explosion(-300, -300, 'magia', 2); } catch (e) {}
    const rayo = this.mallaFx('tetra', 0xffffff, 0.5); rayo.position.y = y;
    const bola = this.mallaFx('bola', 0xffffff, 0.5); bola.position.y = y;
    this.renderer.compile(this.escena, this.camara);
    this.quitarFx(rayo); this.quitarFx(bola);
  }
  luzImpacto(x, y, z, color, intensidad = 40, dur = 0.35) {
    this.prepararLuces();
    const l = this._luces.find(q => q.t >= q.dur); if (!l) return;
    l.pl.color.set(color); l.pl.position.set(x, y + 1.5, z); l.t = 0; l.dur = dur; l.i = intensidad;
  }
  animarDestellos(dt) {
    if (this._destellos) this._destellos = this._destellos.filter(d => {
      d.t += dt; const u = d.t / d.dur;
      if (u >= 1) { this.escena.remove(d.sp); d.sp.material.dispose(); return false; }
      d.sp.scale.setScalar(d.tam * (0.6 + u * 0.8)); d.sp.material.opacity = 1 - u; return true;
    });
    for (const l of this._luces || []) { l.t += dt; l.pl.intensity = l.t < l.dur ? l.i * (1 - l.t / l.dur) : 0; }
  }

  // Línea que sigue el relieve del terreno.
  lineaSuelo(puntos, color, ancho = 1, discontinua = false) {
    const pts = [];
    for (let k = 0; k < puntos.length - 1; k++) {
      const a = puntos[k], b = puntos[k + 1], d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 2));
      for (let s = 0; s < n; s++) { const x = a.x + (b.x - a.x) * s / n, z = a.z + (b.z - a.z) * s / n; pts.push(new THREE.Vector3(x, this.mapa.alturaPaso(x, z) + 0.35, z)); }
    }
    const u = puntos[puntos.length - 1]; pts.push(new THREE.Vector3(u.x, this.mapa.alturaPaso(u.x, u.z) + 0.35, u.z));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = discontinua ? new THREE.LineDashedMaterial({ color, dashSize: 1.2, gapSize: 0.8, transparent: true, opacity: 0.9, depthTest: false, fog: false })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85, depthTest: false, fog: false });
    const l = new THREE.Line(g, mat); if (discontinua) l.computeLineDistances();
    l.renderOrder = 10;
    return l;
  }
  circuloSuelo(x, z, r, color, opacidad = 0.85, n = 64) {
    const pts = [];
    for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; pts.push({ x: x + Math.cos(a) * r, z: z + Math.sin(a) * r }); }
    const l = this.lineaSuelo(pts, color); l.material.opacity = opacidad; return l;
  }
  // Rectángulo relleno que sigue el terreno (zonas de despliegue).
  zonaSuelo(rect, color, opacidad = 0.22) {
    const nx = Math.max(2, Math.ceil(rect.w / 2)), nz = Math.max(2, Math.ceil(rect.h / 2));
    const g = new THREE.PlaneGeometry(rect.w, rect.h, nx, nz); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) + rect.x + rect.w / 2, z = p.getZ(k) + rect.z + rect.h / 2; p.setXYZ(k, x, this.mapa.alturaPaso(x, z) + 0.25, z); }
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, depthWrite: false, fog: false }));
    m.renderOrder = 4;
    const grupo = new THREE.Group(); grupo.add(m);
    const b = [{ x: rect.x, z: rect.z }, { x: rect.x + rect.w, z: rect.z }, { x: rect.x + rect.w, z: rect.z + rect.h }, { x: rect.x, z: rect.z + rect.h }, { x: rect.x, z: rect.z }];
    return grupo; // sin línea de contorno en la zona de despliegue
  }
  sprite(rutaTex, alto, ancho) {
    const t = textura(rutaTex, false);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(ancho || alto, alto, 1); s.center.set(0.5, 0);
    return s;
  }

  render(dt) {
    if (dt) this.ajustarCalidad(dt);
    if (this.cielo) this.cielo.actualizar(dt || 0);
    // sombras a media frecuencia: a 60 fps el desfase de un cuadro no se aprecia y ahorra casi la mitad de la geometría
    if ((this._nSombra = (this._nSombra || 0) + 1) % (this.calidad < 0.8 ? 3 : 2) === 1) this.renderer.shadowMap.needsUpdate = true; // equipo lento: uno de cada tres
    const s = this._tem;
    if (!s) { this.renderer.render(this.escena, this.camara); if (this._pedirTono && --this._pedirTono === 0) this.medirTonoSuelo(); return; }
    const k = s.f * (1 - s.t / s.dur) ** 2, c = this.camara.position, dx = (Math.random() - 0.5) * k, dy = (Math.random() - 0.5) * k, dz = (Math.random() - 0.5) * k;
    c.x += dx; c.y += dy; c.z += dz; this.renderer.render(this.escena, this.camara); c.x -= dx; c.y -= dy; c.z -= dz;
  }

  // ---------- efectos de los ataques especiales ----------
  // Todo con MeshBasicMaterial aditivo y sprites (mismos programas de sombreado: sin recompilar en plena batalla).
  fx(dur, paso, fin) { (this._fx ||= []).push({ t: 0, dur, paso, fin }); }
  animarFx(dt) {
    if (this._tem) { this._tem.t += dt; if (this._tem.t >= this._tem.dur) this._tem = null; }
    if (!this._fx) return;
    this._fx = this._fx.filter(f => { f.t += dt; const u = Math.min(1, f.t / f.dur); if (f.paso) f.paso(u, dt); if (u >= 1) { if (f.fin) f.fin(); return false; } return true; });
  }
  // animación final: vencedores celebran, vencidos se rinden; destellos dorados sobre el ejército ganador
  celebrar(ganador, mundo) {
    this.celebracion = { g: ganador, t0: this.reloj };
    for (const f of mundo.formaciones) for (const m of f.miembros) m.rapidez = 0;
    if (ganador == null) return;
    const vivos = mundo.formaciones.filter(f => f.equipo === ganador && f.viva);
    let n = 0;
    const lanzar = () => {
      if (++n > 6 || !this.celebracion) return;
      for (const f of vivos) { const y = this.mapa.alturaPaso(f.centro.x, f.centro.z); this.chispas(f.centro.x, y + 3, f.centro.z, 0xffd36a, 10, 5, 0.9, 0.9); }
      setTimeout(lanzar, 700);
    };
    setTimeout(lanzar, 300);
  }
  temblor(fuerza = 0.8, dur = 0.5) { const s = this._tem; if (!s || s.f * (1 - s.t / s.dur) < fuerza) this._tem = { f: fuerza, dur, t: 0 }; }
  geoFx(n) {
    this._gfx ||= {};
    return this._gfx[n] ||= {
      cupula: () => geoMatiz(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.22, 1, 0.5),
      bolaF: () => geoMatiz(new THREE.IcosahedronGeometry(1, 1), 0.18, 1, 0.6),
      humoF: () => geoMatiz(new THREE.IcosahedronGeometry(1, 1), 0.45, 1, 0.22),
      tubo: () => geoMatiz(new THREE.CylinderGeometry(1, 1, 1, 10, 3, true).translate(0, 0.5, 0), 0.25, 1, 0.5),
      cono: () => geoMatiz(new THREE.ConeGeometry(0.35, 1, 3, 2).translate(0, 0.5, 0), 0.45, 0), // púa de tres caras
      tetra: () => geoMatiz(new THREE.TetrahedronGeometry(1), 0.4, 1),
      rombo: () => geoMatiz(new THREE.OctahedronGeometry(0.5), 0.4, 1), // cristal alargado (rayos, dardos)
      lasca: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.55, 0.5, 0, 0.35, -0.45, 0, 0.3], 3)); return geoFacetada(g, 0.6); }, // triángulo plano sobre el suelo
      caja: () => new THREE.BoxGeometry(1, 1, 1),
      anillo: () => geoMatiz(new THREE.RingGeometry(0.8, 1, 22, 2).rotateX(-Math.PI / 2), 0.35, 0, 0.45),
      ondaF: () => geoMatiz(new THREE.RingGeometry(0.66, 1, 18, 2), 0.2, 1, 0.55), // onda expansiva: anillo triangulado con matices
      disco: () => geoMatiz(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), 0.3, 1, 0.45),
      bola: () => geoMatiz(new THREE.IcosahedronGeometry(1, 1), 0.4, 1),
      discoQ: () => { const g = new THREE.CircleGeometry(1, 13).rotateX(-Math.PI / 2).toNonIndexed(), p = g.attributes.position; // mancha quemada de borde irregular
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > 0.5) { const a = Math.atan2(z, x), k = 0.78 + 0.22 * Math.sin(a * 5 + 1.3) * Math.sin(a * 3); p.setX(i, x * k); p.setZ(i, z * k); } }
        return geoMatiz(g, 0.6, 1, 0.15); },
    }[n]();
  }
  mallaFx(geo, color, opacidad = 1, oscuro = false) {
    const gf = this.geoFx(geo); const m = new THREE.Mesh(gf, new THREE.MeshBasicMaterial({ color, vertexColors: !!gf.attributes.color, transparent: true, opacity: opacidad, blending: oscuro ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.renderOrder = 5; this.escena.add(m); return m;
  }
  quitarFx(m) { this.escena.remove(m); m.material.dispose(); }
  // Cúpula de energía que se levanta y late (escudos)
  cupula(x, y, z, r, color, dur = 1.8) {
    const T = this.tonos(color), m = this.mallaFx('cupula', T.medio, 0), int = this.mallaFx('cupula', T.claro, 0), borde = this.mallaFx('anillo', 0xffffff, 0), base = this.mallaFx('disco', T.hondo, 0, true);
    m.position.set(x, y, z); int.position.set(x, y, z); borde.position.set(x, y + 0.15, z); base.position.set(x, y + 0.08, z); int.rotation.y = 0.6;
    this.fx(dur, u => { const e = Math.min(1, u * 5), lat = 0.75 + 0.25 * Math.sin(u * 30);
      m.scale.set(r * e, r * e * 0.8, r * e); int.scale.set(r * e * 0.55, r * e * 0.5, r * e * 0.55); borde.scale.setScalar(r * e * 1.02); base.scale.setScalar(r * e * 1.05);
      m.material.opacity = 0.42 * lat * (1 - u * u); int.material.opacity = 0.3 * (1 - lat * 0.6) * (1 - u); borde.material.opacity = 0.9 * (1 - u); base.material.opacity = 0.4 * (1 - u); },
    () => { this.quitarFx(m); this.quitarFx(int); this.quitarFx(borde); this.quitarFx(base); });
  }
  // Columna de luz que sube del suelo: esquirlas triangulares que suben girando (sin tubos ni cilindros)
  columnaLuz(x, y, z, r, alto, color, dur = 1.2) {
    const T = this.tonos(color), n = Math.round(10 + r * 2.5);
    for (let k = 0; k < n; k++) {
      const m = this.mallaFx('tetra', k % 3 === 0 ? T.claro : k % 3 === 1 ? T.medio : T.hondo, 0, k % 3 === 2);
      const a0 = Math.random() * 6.28, d = r * (0.15 + Math.random() * 0.75), ret = Math.random() * 0.35, tam = 0.35 + Math.random() * 0.9, giro = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3), rx = Math.random() * 6, rz = Math.random() * 6;
      this.fx(dur, u => { const v = Math.max(0, (u - ret * (1 - u)) ), a = a0 + v * giro, h = alto * Math.min(1, v * 1.4) * (0.3 + 0.7 * ((k * 0.37) % 1));
        m.position.set(x + Math.cos(a) * d * (1 + v * 0.3), y + h, z + Math.sin(a) * d * (1 + v * 0.3)); m.rotation.set(rx + v * 5, a, rz + v * 4);
        m.scale.set(tam, tam * 1.6, tam * 0.7).multiplyScalar(1 - v * 0.6); m.material.opacity = (k % 3 === 2 ? 0.4 : 0.85) * Math.min(1, v * 6) * (1 - v); }, () => this.quitarFx(m));
    }
  }
  // Púas de luz que brotan del suelo alrededor de un punto
  puas(x, y, z, r, color, n = 10, dur = 1) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.28, d = r * (0.25 + Math.random() * 0.75), al = 2 + Math.random() * 4;
      const T = this.tonos(color), m = this.mallaFx('cono', k % 3 === 0 ? T.claro : T.medio, 0); const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      m.position.set(px, this.mapa.alturaPaso(px, pz), pz); m.rotation.set((Math.random() - 0.5) * 0.9, Math.random() * 6.28, (Math.random() - 0.5) * 0.9);
      const ret = Math.random() * 0.25;
      this.fx(dur + ret, (u, dt) => { const v = Math.max(0, (u * (dur + ret) - ret) / dur); const sube = Math.min(1, v * 6); m.scale.set(1.6, al * sube * (1 - v * 0.5), 1.6); m.material.opacity = v > 0 ? 0.9 * (1 - v) : 0; }, () => this.quitarFx(m));
    }
  }
  // Rayo zigzagueante que cae del cielo
  rayo(x, y, z, color, alto = 30, dur = 0.45) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const segs = [], pts = []; let px = x + (Math.random() - 0.5) * 6, pz = z + (Math.random() - 0.5) * 6;
    for (let k = 0; k <= 9; k++) { const u = k / 9; pts.push(new THREE.Vector3(px + (x - px) * u + (k && k < 9 ? (Math.random() - 0.5) * 2.4 : 0), y + alto * (1 - u), pz + (z - pz) * u + (k && k < 9 ? (Math.random() - 0.5) * 2.4 : 0))); }
    for (let k = 0; k < 9; k++) {
      const a = pts[k], b = pts[k + 1], m = new THREE.Mesh(this.geoFx('rombo'), mat); m.renderOrder = 6;
      m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); m.rotateZ(Math.random() * 3); m.scale.set(0.9, 0.5, a.distanceTo(b) * 1.15); this.escena.add(m); segs.push(m);
    }
    const halo = new THREE.MeshBasicMaterial({ color: this.tonos(color).medio, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    mat.color.set(this.tonos(color).claro);
    for (let k = 0; k < 9; k++) { const a = pts[k], b = pts[k + 1], m = new THREE.Mesh(this.geoFx('rombo'), halo); m.renderOrder = 5; m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); m.rotateZ(Math.random() * 3); m.scale.set(2.6, 1.6, a.distanceTo(b) * 1.3); this.escena.add(m); segs.push(m); }
    this.fx(dur, u => { const f = (u < 0.3 ? 1 : (1 - u) * 1.4) * (0.6 + 0.4 * Math.random()); mat.opacity = f; halo.opacity = f * 0.45; }, () => { for (const m of segs) this.escena.remove(m); mat.dispose(); halo.dispose(); });
    this.destello(x, y + 1, z, 0xffffff, 6, 0.3); this.quemadura(x, y, z, 1.6, color, 2.5);
  }
  // Proyectil que cae del cielo dejando estela y llama a alLlegar al tocar el suelo
  caida(x0, y0, z0, x, y, z, color, dur, tam, alLlegar) {
    const m = this.mallaFx('bola', color, 1); m.scale.setScalar(tam);
    this.fx(dur, u => { const e = u * u; m.position.set(x0 + (x - x0) * u, y0 + (y - y0) * e, z0 + (z - z0) * u);
      if (Math.random() < 0.8) this.particula(m.position.x, m.position.y, m.position.z, color, 0, 0, 0, tam * 2.6, 0.35, 0); },
    () => { this.quitarFx(m); if (alLlegar) alLlegar(); });
  }
  // Varillas brillantes que caen en diagonal (lluvia de flechas)
  lluvia(x, y, z, r, color, n = 40, dur = 1.1) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r, tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d, ty = this.mapa.alturaPaso(tx, tz);
      const ret = Math.random() * dur * 0.6, vu = 0.32, sx = tx - 6, sy = ty + 22, sz = tz - 3;
      const m = this.mallaFx('rombo', color, 0); m.scale.set(0.45, 0.3, 1.5);
      m.position.set(sx, sy, sz); m.lookAt(tx, ty, tz);
      this.fx(ret + vu + 0.15, (u, dt) => { const t = u * (ret + vu + 0.15) - ret; if (t < 0) return; const v = Math.min(1, t / vu);
        m.position.set(sx + (tx - sx) * v, sy + (ty - sy) * v, sz + (tz - sz) * v); m.material.opacity = v < 1 ? 1 : Math.max(0, 1 - (t - vu) / 0.15);
        if (v >= 1 && !m.userData.toco) { m.userData.toco = 1; this.chispas(tx, ty + 0.2, tz, 0xfff4d0, 3, 3, 0.35, 0.35); } }, () => this.quitarFx(m));
    }
  }
  // Remolino de partículas que sube en espiral
  remolino(x, y, z, r, color, n = 30, dur = 1.3) {
    const ps = [];
    for (let k = 0; k < n; k++) { const sp = new THREE.Sprite(this.matParticula(color)); this.escena.add(sp); ps.push({ sp, a: k / n * 6.28 * 3, d: r * (0.5 + Math.random() * 0.6), h: Math.random() * 0.4, tam: 0.5 + Math.random() * 0.7 }); }
    this.fx(dur, u => { for (const p of ps) { const a = p.a + u * 9, d = p.d * (1 - u * 0.6), hh = (p.h + u) * 9;
      p.sp.position.set(x + Math.cos(a) * d, y + hh, z + Math.sin(a) * d); p.sp.scale.setScalar(p.tam * (1 - u)); } }, () => { for (const p of ps) this.escena.remove(p.sp); });
  }
  // Grietas incandescentes en el suelo: cadenas quebradas de lascas triangulares (sin barras rectas en estrella)
  grietas(x, y, z, r, color, n = 9, dur = 1.6) {
    const T = this.tonos(color);
    for (let k = 0; k < n; k++) {
      let a = Math.random() * 6.28, d = r * Math.random() * 0.25; const pasos = 3 + Math.floor(Math.random() * 3), largo = r * (0.5 + Math.random() * 0.6);
      for (let j = 0; j < pasos; j++) {
        a += (Math.random() - 0.5) * 1.1; d += largo / pasos * (0.7 + Math.random() * 0.6);
        const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, tam = (largo / pasos) * (1.1 - j / pasos * 0.6) * (0.7 + Math.random() * 0.5);
        const m = this.mallaFx('lasca', (j + k) % 3 === 0 ? T.claro : color, 0); m.position.set(px, this.mapa.alturaPaso(px, pz) + 0.12, pz); m.rotation.y = Math.random() * 6.28;
        const ret = j * 0.05;
        this.fx(dur, u => { const v = Math.max(0, Math.min(1, (u * dur - ret) * 8)); m.scale.set(tam * v, 1, tam * v * 0.55); m.material.opacity = 0.95 * (1 - u) * (v > 0 ? 1 : 0); }, () => this.quitarFx(m));
      }
    }
  }
  // Escombros pesados que saltan
  escombros(x, y, z, n = 16, color = 0x6b5a48) {
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 4 + Math.random() * 7; this.particula(x, y + 0.4, z, color, Math.cos(a) * v, 7 + Math.random() * 8, Math.sin(a) * v, 0.6 + Math.random() * 0.5, 1.2, 16); }
  }
}

const ROJO_DANO = new THREE.Color(1, 0.08, 0.05);
const AMP_PIERNA = { colosos: 0.65 }; // giro máximo de las piernas al andar (rad); el coloso abre más el paso
// Altura media de la articulación de la cadera (piezas 1 y 2: piernas), medida desde la planta del modelo
function alturaCadera(partes) {
  let s = 0, n = 0, y0 = Infinity;
  for (const p of partes) { const P = p.geo.attributes.position; for (let i = 0; i < P.count; i++) y0 = Math.min(y0, P.getY(i)); }
  for (const p of partes) {
    const A = p.geo.attributes.aPieza, V = p.geo.attributes.aPiv; if (!A || !V) continue;
    for (let i = 0; i < A.count; i++) { const id = A.getX(i); if (id > 0.5 && id < 2.5 && A.getY(i) > 0.5) { s += V.getY(i); n++; } }
  }
  return n ? s / n - y0 : 0;
}
// Retoques de modelos concretos. ao: cuánto oscurecen los huecos (oclusión calculada sobre la propia malla:
// axilas, entre las piernas, bajo las piezas de armadura), para los modelos cuya textura no trae sombras pintadas.
// piel: tinte de la piel verdosa; curva: contraste del color base; matiz: manchas de tono en las hojas.
const RETOQUE = {
  orcos_golem: { ao: 0.85, curva: 1.4, piel: [0.66, 0.84, 0.52] },
  silvanos_golem: { ao: 0.6, matiz: 1 },
};
// Oclusión ambiental por vértice: la malla se vuelca a una rejilla de vóxeles y desde cada vértice se lanzan
// rayos cortos por la semiesfera de su normal; se guarda lo tapado (0 = al aire, 1 = en un hueco).
function oclusionMalla(geo, n = 48) {
  const P = geo.attributes.position, N = geo.attributes.normal, idx = geo.index ? geo.index.array : null;
  geo.computeBoundingBox(); const bb = geo.boundingBox, tam = bb.getSize(new THREE.Vector3()), vox = Math.max(tam.x, tam.y, tam.z) / n;
  const nx = Math.ceil(tam.x / vox) + 2, ny = Math.ceil(tam.y / vox) + 2, nz = Math.ceil(tam.z / vox) + 2, G = new Uint8Array(nx * ny * nz);
  const celda = (x, y, z) => { const i = Math.floor((x - bb.min.x) / vox) + 1, j = Math.floor((y - bb.min.y) / vox) + 1, k = Math.floor((z - bb.min.z) / vox) + 1; return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k * ny + j) * nx + i; };
  const m = idx ? idx.length : P.count, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (let t = 0; t < m; t += 3) {
    const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, c = idx ? idx[t + 2] : t + 2;
    A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c);
    const s = Math.max(1, Math.ceil(Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)) / vox * 1.5));
    for (let u = 0; u <= s; u++) for (let v = 0; v <= s - u; v++) { const w = 1 - (u + v) / s, x = A.x * w + (B.x * u + C.x * v) / s, y = A.y * w + (B.y * u + C.y * v) / s, z = A.z * w + (B.z * u + C.z * v) / s, q = celda(x, y, z); if (q >= 0) G[q] = 1; }
  }
  const D = []; for (let k = 0; k < 26; k++) { const y = 1 - (k + 0.5) / 26 * 2, r = Math.sqrt(1 - y * y), f = k * 2.39996; D.push(new THREE.Vector3(Math.cos(f) * r, y, Math.sin(f) * r)); }
  const ao = new Float32Array(P.count), p = new THREE.Vector3(), nr = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i); nr.fromBufferAttribute(N, i).normalize(); let tap = 0, tot = 0;
    for (const d of D) { const cs = d.dot(nr); if (cs < 0.15) continue; tot += cs;
      for (let st = 2; st <= 11; st++) { const L = st * vox; const q = celda(p.x + nr.x * vox * 1.2 + d.x * L, p.y + nr.y * vox * 1.2 + d.y * L, p.z + nr.z * vox * 1.2 + d.z * L); if (q >= 0 && G[q]) { tap += cs * (1 - (st - 2) / 12); break; } } }
    ao[i] = tot ? Math.min(1, tap / tot) : 0;
  }
  return new THREE.BufferAttribute(ao, 1);
}
function retocarModelo(partes, R, clave) {
  for (const p of partes) {
    if (p.mat.userData.retoque) continue; p.mat.userData.retoque = true;
    if (R.ao && !p.geo.attributes.aOsc) p.geo.setAttribute('aOsc', oclusionMalla(p.geo));
    const mat = p.mat, prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(mat, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aOsc; varying float vOsc; varying vec3 vPosR;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOsc = aOsc; vPosR = position;');
      let f = '';
      if (R.curva) f += `diffuseColor.rgb = pow(diffuseColor.rgb, vec3(${R.curva.toFixed(2)})) * ${(1 + (R.curva - 1) * 0.55).toFixed(3)};\n`;
      if (R.piel) f += `{ vec3 c = diffuseColor.rgb; float piel = smoothstep(0.06, 0.18, c.g - c.b) * (1.0 - smoothstep(0.08, 0.22, c.r - c.g * 1.15)); diffuseColor.rgb = mix(c, c * vec3(${R.piel.map(v => v.toFixed(2)).join(', ')}), piel); }\n`;
      if (R.matiz) f += `{ vec3 c = diffuseColor.rgb; float hoja = smoothstep(0.12, 0.26, c.g - c.b); // hojas: amarillo dorado en la textura (la corteza es parda, con poco verde)
  vec3 q1 = floor(vPosR * 2.6 + vec3(0.0, vPosR.x * 1.3, 0.0)), q2 = floor(vPosR * 0.9);
  float h1 = fract(sin(dot(q1, vec3(12.9898, 78.233, 37.719))) * 43758.5453), h2 = fract(sin(dot(q2, vec3(41.3, 17.9, 63.1))) * 24634.6345);
  vec3 t = mix(vec3(0.5, 0.68, 0.38), vec3(1.0, 0.98, 0.74), h1);                    // verde hondo ↔ hoja al sol
  t = mix(t, t * vec3(1.05, 0.72, 0.5), step(0.68, h2));                         // corros que amarillean y se tuestan
  t = mix(t, t * vec3(0.66, 0.86, 0.74), step(h2, 0.3));                         // corros más fríos, de musgo
  vec3 nF = normalize(cross(dFdx(vPosR), dFdy(vPosR)));                                // cada faceta, su tono
  float h3 = fract(sin(dot(floor(nF * 5.0 + vPosR * 1.4), vec3(27.1, 61.7, 13.3))) * 31718.927);
  t *= 0.7 + 0.45 * h3; t *= mix(0.86, 1.0, smoothstep(0.0, 1.0, vPosR.y / 4.0));          // algo más oscuras abajo
  float lum = dot(c, vec3(0.3, 0.59, 0.11));
  vec3 verde = lum * mix(vec3(0.6, 1.12, 0.3), vec3(0.82, 1.05, 0.26), h1 * h1);              // el dorado de las hojas pasa a verde (algunas aún amarillean)
  diffuseColor.rgb = mix(c, verde * t, hoja * ${(+R.matiz).toFixed(2)}); }\n`;
      if (R.ao) f += `diffuseColor.rgb *= 1.0 - ${R.ao.toFixed(2)} * smoothstep(0.04, 0.5, vOsc);\n`;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOsc; varying vec3 vPosR;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + f);
    };
    mat.customProgramCacheKey = () => 'ret' + clave + '|' + k0;
    mat.needsUpdate = true;
  }
}

// tropas: más sol que luz ambiente, algo de contraste y facetas planas, sin quedar oscuras
// por raza: contraste (alrededor de los medios tonos) y brillo de su ejército
// (sin uso: el contorno de luz de las tropas se quitó; se mantiene porque el clima aún le da color)
export const RIM_TROPAS = { value: new THREE.Color(0.32, 0.34, 0.38) };
export const TONO_RAZA = { orcos: { value: new THREE.Vector2(1.12, 1.2) } }; // (contraste, brillo)
function contrasteTropa(mat, raza) {
  if (!mat || mat.userData.contraste) return; mat.userData.contraste = true;
  const TR = TONO_RAZA[raza];
  const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.flatShading = true;
  if (mat.envMapIntensity !== undefined) mat.envMapIntensity = 0.25;
  if (mat.roughness !== undefined) mat.roughness = Math.max(mat.roughness, 0.8);
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    // sombras propias: el desplazamiento de la sombra del terreno (0,6 m) borraba la que cada soldado se hace a sí mismo
    // (brazo sobre el torso, escudo, casco sobre la cara); en las tropas, apenas unos centímetros
    sh.vertexShader = sh.vertexShader.replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.split('directionalLightShadows[ i ].shadowNormalBias').join('0.05'));
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n{ float ndl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse *= mix(0.42, 1.1, smoothstep(0.05, 0.8, ndl)); }\n#endif\nreflectedLight.directDiffuse *= 1.75; reflectedLight.indirectDiffuse *= 0.98; reflectedLight.indirectSpecular *= 0.65;')
      .replace('#include <common>', '#include <common>\nuniform float uLluviaT;\nuniform vec3 uTinteSuelo;\nuniform vec3 uRim;' + (TR ? '\nuniform vec2 uTonoRaza;' : ''))
      .replace('#include <opaque_fragment>', `outgoingLight = max((outgoingLight - 0.1) * 1.05 + 0.1, 0.0) * 1.06;
outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.299, 0.587, 0.114))), 0.32 * uLluviaT) * (1.0 - 0.13 * uLluviaT); // con lluvia: algo más oscuras y apagadas
outgoingLight *= uTinteSuelo;${TR ? `
outgoingLight = max((outgoingLight - 0.16) * uTonoRaza.x + 0.16, 0.0) * uTonoRaza.y;` : ''}
#include <opaque_fragment>`);
    sh.uniforms.uLluviaT = LLUVIA_TROPAS; sh.uniforms.uTinteSuelo = TINTE_SUELO; sh.uniforms.uRim = RIM_TROPAS; if (TR) sh.uniforms.uTonoRaza = TR;
  };
  mat.customProgramCacheKey = () => 'ctr7' + (TR ? raza : '') + '|' + k0;
  mat.needsUpdate = true;
}

// Movimiento por piezas (ver piezas.js): cada pieza del modelo gira rígida sobre su articulación.
// Piernas desde la cadera; brazo del arma y brazo contrario desde el hombro con todo lo que empuñan
// (la espada se alza y descarga el tajo, la lanza baja y se clava, el arco se levanta y la cuerda se tensa,
// el bastón se eleva, el escudo se adelanta, el coloso alterna puñetazos); en las monturas, cada pata con
// su fase de galope, la cabeza cabecea y la cola se agita; las ruedas giran según la distancia recorrida.
// Por instancia: aMov (fase o distancia, cuánto anda, golpe, tiempo) y aAtq (alzado, tajo, guardia, brazo).
export function movimientoTropa(partes, mallas, H, n, cat, raza) {
  const datos = new Float32Array(n * 4), at = new THREE.InstancedBufferAttribute(datos, 4); at.setUsage(THREE.DynamicDrawUsage);
  const atq = new Float32Array(n * 4), at2 = new THREE.InstancedBufferAttribute(atq, 4); at2.setUsage(THREE.DynamicDrawUsage);
  const h = x => (x * H).toFixed(4), f = x => x.toFixed(3);
  // brazos según el arma de cada categoría: ángulo (negativo = hacia delante) y desplazamiento
  // (el giro es en el hombro: lo que queda por encima de la mano, como la punta de una lanza, va al revés)
  const BR = {
    espada: { A: `ang = sw * 0.3 + mix(-0.3 * gu - 1.6 * al, -0.5, tj); T.z = tj * ${h(0.02)};`, E: `ang = -sw * 0.14 - 0.25 * gu; T.z = gu * ${h(0.035)} + tj * ${h(0.02)};` },
    mando: { A: `ang = sw * 0.3 + mix(-0.25 * gu - 1.0 * al, -0.45, tj);`, E: `ang = -sw * 0.2 - 0.15 * gu;` },
    lanza: { A: `ang = sw * 0.1 + 0.28 * gu + 0.12 * al * (1.0 - tj) - 0.12 * tj; T.z = tj * ${h(0.07)} - al * (1.0 - tj) * ${h(0.03)};`, E: `ang = -sw * 0.25 - 0.3 * gu;` },
    arco: { A: `ang = sw * 0.3 - 0.3 * gu + 0.45 * al * (1.0 - tj); T.z = -al * (1.0 - tj) * ${h(0.03)};`, E: `ang = -sw * 0.2 - 0.18 * gu + 0.08 * tj; T.z = gu * ${h(0.03)};` },
    baston: { A: `ang = sw * 0.3 - 0.3 * gu - 0.6 * al * (1.0 - tj) + 0.15 * tj;`, E: `ang = -sw * 0.15 + 0.08 * gu - 0.12 * al * (1.0 - tj) + 0.28 * tj; T.y = al * (1.0 - tj) * ${h(0.035)};` },
    puno: { A: `float pA = step(aAtq.w, 0.5); ang = sw * 0.4 + mix(-0.3 * gu, 0.35 * al * (1.0 - tj) - 0.95 * tj, pA); T.z = pA * tj * ${h(0.04)};`,
            E: `float pE = step(0.5, aAtq.w); ang = -sw * 0.4 + mix(-0.3 * gu, 0.35 * al * (1.0 - tj) - 0.95 * tj, pE); T.z = pE * tj * ${h(0.04)};` },
  };
  const arma = { lanceros: 'lanza', arqueros: 'arco', arcanistas: 'baston', colosos: 'puno', general: 'mando' }[cat] || 'espada';
  const art = cat === 'artilleria' ? ART_PIEZAS[raza] : null;
  for (const p of partes) if (!p.geo.attributes.aPieza) { const r = analizarPiezas(p.geo, H, cat, p.mat.map, raza); p.geo.setAttribute('aPieza', new THREE.BufferAttribute(r.aPieza, 2)); p.geo.setAttribute('aPiv', new THREE.BufferAttribute(r.aPiv, 4)); }
  // giro de las piernas: lo bastante abierto para que el paso cubra lo que avanza la tropa (las piernas cortas abren más)
  const cadera = art ? 0 : alturaCadera(partes);
  // si la pieza que se mueve es corta (modelos con túnica, faldón o armadura larga: el corte cae en la rodilla), gira poco:
  // con el giro de una pierna entera, la espinilla sola se agitaba en exceso
  const c = cadera / H, amp = cat === 'colosos' ? AMP_PIERNA.colosos : cadera ? Math.min(0.85, Math.max(0.3, 0.3 + 3 * (c - 0.12)), Math.max(0.5, Math.asin(Math.min(1, 0.8 * H / (4 * cadera))))) : 0.5;
  const paso = cadera ? Math.max(4 * cadera * Math.sin(amp), 0.78 * H) : 0; // largo del ciclo de paso: el de una pierna entera, aunque solo se mueva la espinilla (sin pasitos rápidos)
  const glsl = `
attribute vec2 aPieza; attribute vec4 aPiv; attribute vec4 aMov; attribute vec4 aAtq;
mat3 pzRotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 pzRotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
${glslArtilleria(art, h)}
void pzPieza(out mat3 R, out vec3 T) {
  R = mat3(1.0); T = vec3(0.0);
  float idp = aPieza.x; if (idp < 0.5) return;
  float an = aMov.y, fa = aMov.x, sw = sin(fa) * an, al = aAtq.x, tj = aAtq.y, gu = aAtq.z, ang = 0.0;
  if (idp < 2.5) { float s = idp < 1.5 ? 1.0 : -1.0; ang = -s * sw * ${f(amp)}; T.y = max(0.0, s * cos(fa)) * an * ${h(0.025)}; R = pzRotX(ang); }
  // parados, los brazos acompañan la respiración (un vaivén mínimo, cada uno a su ritmo); en guardia, firmes
  else if (idp < 3.5) { ${BR[arma].A} ang += (1.0 - an) * (1.0 - gu) * (1.0 - al) * sin(aMov.w * 1.6 + 0.8) * 0.035; R = pzRotX(ang * (aPiv.w < 0.0 ? 0.45 : 1.0)); }
  else if (idp < 4.5) { ${BR[arma].E} ang += (1.0 - an) * (1.0 - gu) * (1.0 - al) * sin(aMov.w * 1.6 + 2.1) * 0.03; R = pzRotX(ang * (aPiv.w < 0.0 ? 0.45 : 1.0)); }
  else if (idp < 8.5) { float ph = idp < 5.5 ? 0.0 : idp < 6.5 ? 0.6 : idp < 7.5 ? 3.1416 : 3.74; ang = -sin(fa + ph) * 0.6 * an; T.y = max(0.0, cos(fa + ph)) * an * ${h(0.03)}; R = pzRotX(ang); }
  else if (idp < 9.5) { R = pzRotX(sin(fa + 1.2) * 0.12 * an + (1.0 - an) * (0.05 + sin(aMov.w * 0.5) * 0.06) + tj * 0.15); }
  else if (idp < 10.5) { R = pzRotY(sin(aMov.w * 2.3) * 0.35 * (1.0 - an * 0.5) + sin(fa * 2.0) * 0.15 * an) * pzRotX(0.3 * an); }
  else if (idp < 11.5) { R = pzRotX(fa / max(aPiv.w, 0.01)); }
  else { pzArt(idp, R, T); }
}`;
  partes.forEach((p, i) => {
    p.geo.setAttribute('aMov', at); p.geo.setAttribute('aAtq', at2); mallas[i].geometry = p.geo;
    if (p.mat.userData.mov) return; p.mat.userData.mov = true; // material compartido entre partidas: se prepara una sola vez
    const mat = p.mat, prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(mat, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + glsl)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{ mat3 R; vec3 T; pzPieza(R, T); objectNormal = normalize(mix(objectNormal, R * objectNormal, aPieza.y)); }')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
{ mat3 R; vec3 T; pzPieza(R, T);
  transformed = mix(transformed, R * (transformed - aPiv.xyz) + aPiv.xyz + T, aPieza.y);
  // respiración del torso (parado)
  transformed.y += sin(aMov.w * 1.6) * (1.0 - aMov.y) * smoothstep(${h(0.4)}, ${h(0.9)}, position.y) * ${h(0.012)} * step(aPieza.x, 0.5);
}`);
    };
    mat.customProgramCacheKey = () => 'pz7' + arma + f(amp) + (art ? raza : '') + '|' + k0;
    mat.needsUpdate = true;
  });
  return { datos, at, atq, at2, cadera, amp, paso };
}

// Artillería pieza a pieza (cajas en piezas.js). Entradas: aMov = (distancia recorrida con el retroceso, cuánto
// avanza, golpe del disparo, tiempo); aAtq = (puntería, golpe suavizado, en combate, carga: 0 recién disparada → 1 lista).
// La máquina entera retrocede al disparar (matriz de la instancia) y las ruedas ruedan hacia atrás; los servidores
// no: se quedan donde están, empujan inclinados al avanzar, trabajan mientras recargan y se apartan del estampido.
function glslArtilleria(art, h) {
  const tipo = art ? art.tipo : '', e = art && art.eje ? art.eje : [0, 0, 1];
  const arma = {
    // cañón: el ánima retrocede sobre la cureña y los servidores la vuelven a poner en batería durante la recarga;
    // la boca se alza al apuntar y da un respingo con el disparo
    canon: `float re = max(tj, (1.0 - ca) * 0.55) * ${h(0.09)};
      T = -vec3(${e.map(v => v.toFixed(3)).join(', ')}) * re;
      R = pzRotX(-0.06 * al - 0.13 * tj + sin(aMov.x * 3.0) * 0.012 * an);`,
    // cuerno de guerra: además retumba al bramar
    cuerno: `float re = max(tj, (1.0 - ca) * 0.4) * ${h(0.06)};
      T = vec3(sin(aMov.w * 71.0) * tj * ${h(0.012)}, sin(aMov.w * 53.0) * tj * ${h(0.008)}, -re);
      R = pzRotX(-0.05 * al - 0.09 * tj + sin(aMov.x * 3.0) * 0.015 * an);`,
    // fundíbulo: el contrapeso cae, el brazo largo barre hacia delante y arriba, rebota, y se recoge con el torno
    trebuchet: `float u = clamp((1.0 - gp) * 6.0, 0.0, 1.0);
      R = pzRotX(-1.15 * u * (1.0 - ca) - 0.16 * sin((1.0 - gp) * 19.0) * gp + sin(aMov.x * 3.0) * 0.02 * an);`,
    // árbol lanzador: se tensa hacia atrás al apuntar y latiguea hacia delante al soltar
    arbol: `float u = 1.0 - gp;
      R = pzRotX(-0.2 * al * max(ca, gp * gp * gp * gp) + 0.42 * sin(u * 9.0) * exp(-u * 3.0) * step(0.001, gp) + sin(aMov.w * 0.8) * 0.02);`,
  }[tipo] || '';
  // palas del arco: tensas hacia atrás mientras está cargado y apuntando; al disparar saltan hacia delante y vibran
  const pala = `float u = 1.0 - gp, f = -0.2 * al * max(ca, gp * gp * gp * gp) + 0.2 * sin(u * 16.0) * exp(-u * 4.0) * step(0.001, gp);`;
  return `
void pzArt(float idp, out mat3 R, out vec3 T) {
  R = mat3(1.0); T = vec3(0.0);
  float an = aMov.y, gp = aMov.z, al = aAtq.x, tj = aAtq.y, gu = aAtq.z, ca = aAtq.w;
  if (idp < 12.5) { ${arma} }
  else if (idp < 13.5) { ${pala} R = pzRotY(-f); }
  else if (idp < 14.5) { ${pala} R = pzRotY(f); }
  else if (idp < 15.5) { float s = smoothstep(0.55, 0.95, ca); R = mat3(max(s, 0.001)); T.z = -(1.0 - s) * ${h(0.12)}; }
  else if (idp < 16.5) { R = pzRotX(al * 4.0 + (1.0 - ca) * 9.0); }
  else if (idp < 17.5) {
    float ph = aPiv.x * 7.0 + aPiv.z * 5.0;
    R = pzRotX(0.17 * an + sin(aMov.w * 2.7 + ph) * 0.08 * gu * (1.0 - ca) - 0.13 * tj);
    T = vec3(0.0, abs(sin(aMov.x * 2.2 + ph)) * an * ${h(0.025)}, 0.5 * gp * gp);
  }
  else { T.z = 0.5 * gp * gp; }
}`;
}
