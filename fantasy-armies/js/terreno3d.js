// Dibujo del escenario: malla de terreno con mezcla de 8 texturas de suelo, agua y objetos.
// Lo comparten el juego y el editor de mapas.
import * as THREE from 'three';
import { SUELOS, OBJETO } from './datos.js';
import { textura, modelo } from './activos.js';
import { CELDA } from './mapa.js';

export class Terreno3D {
  constructor(mapa, escena) {
    let c = true; try { c = localStorage.getItem('fa_cuadricula') !== '0'; } catch (e) {}
    this.uCuadricula = { value: c ? 0.55 : 0 };
    this.mapa = mapa; this.escena = escena;
    this.grupo = new THREE.Group(); escena.add(this.grupo);
    this.crearMalla();
    this.crearAgua();
    this.objetos = new THREE.Group(); this.grupo.add(this.objetos);
    this.crearEntorno();
  }

  // Exterior decorativo: colinas con bosque y rocas alrededor del campo de batalla (no se puede pisar).
  crearEntorno() {
    const M = this.mapa, B = 70, paso = 4;
    const x0 = -B, z0 = -B, nx = Math.ceil((M.ancho + 2 * B) / paso), nz = Math.ceil((M.alto + 2 * B) / paso);
    let sem = 12345; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    const ruido = (x, z) => Math.sin(x * 0.11) * Math.cos(z * 0.093) + 0.5 * Math.sin(x * 0.23 + z * 0.17) + 0.25 * Math.cos(x * 0.41 - z * 0.37);
    const fuera = (x, z) => { const dx = Math.max(0, -x, x - M.ancho), dz = Math.max(0, -z, z - M.alto); return Math.hypot(dx, dz); };
    const altura = (x, z) => {
      const d = fuera(x, z);
      const bx = Math.min(Math.max(x, 0), M.ancho), bz = Math.min(Math.max(z, 0), M.alto);
      return M.altura(bx, bz) + Math.min(1, d / 10) * (2 + d * 0.12 + ruido(x, z) * 2.5) - 0.3;
    };
    this.alturaEntorno = altura;
    const pos = [], idx = [], col = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * paso, z = z0 + j * paso;
      pos.push(x, altura(x, z), z);
      const v = 0.75 + 0.25 * ruido(x * 1.7, z * 1.3);
      col.push(0.55 * v, 0.62 * v, 0.38 * v);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const xa = x0 + i * paso, za = z0 + j * paso;
      if (xa >= paso && za >= paso && xa + paso <= M.ancho - paso && za + paso <= M.alto - paso) continue; // hueco: el mapa
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const uv = new Float32Array(pos.length / 3 * 2); for (let k = 0; k < pos.length / 3; k++) { uv[k * 2] = pos[k * 3] / 8; uv[k * 2 + 1] = pos[k * 3 + 2] / 8; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const t = textura('tex/tierra_bosque.webp');
    const malla = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 1 }));
    malla.receiveShadow = true; malla.position.y = -0.05;
    this.grupo.add(malla); this.entorno = malla;
    // bosque y rocas
    const tipos = ['arbol_normal_02', 'arbol_normal_03', 'arbol_normal_02', 'arbol_normal_03', 'arbol_normal_01', 'arbol_diferente_02', 'arbol_normal_02', 'roca_alta', 'rocas_media', 'roca_tipo_b_02', 'rocas_pico'];
    const lista = [];
    for (let k = 0; k < 2600 && lista.length < 340; k++) {
      const x = x0 + rnd() * (M.ancho + 2 * B), z = z0 + rnd() * (M.alto + 2 * B);
      const d = fuera(x, z); if (d < 2) continue;
      if (rnd() > Math.max(0.18, 1 - d / 45)) continue; // más denso junto al borde
      const tipo = tipos[Math.floor(rnd() * tipos.length)];
      lista.push({ t: tipo, x, z, r: rnd() * 6.28, s: (tipo.startsWith('arbol') ? 1.1 : 0.9) + rnd() * 0.7 });
    }
    this.decorado = lista;
  }
  async construirDecorado() {
    const porTipo = new Map();
    for (const o of this.decorado) { if (!porTipo.has(o.t)) porTipo.set(o.t, []); porTipo.get(o.t).push(o); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    await Promise.all([...porTipo].map(async ([t, l]) => {
      const mod = await modeloObjeto(t);
      for (const p of mod.partes) {
        const im = new THREE.InstancedMesh(p.geo, p.mat, l.length);
        im.castShadow = false; im.receiveShadow = false;
        l.forEach((o, k) => { q.setFromAxisAngle(up, o.r); m4.compose(new THREE.Vector3(o.x, this.alturaEntorno(o.x, o.z) - 0.3, o.z), q, new THREE.Vector3(o.s, o.s, o.s)); im.setMatrixAt(k, m4); });
        this.grupo.add(im);
      }
    }));
  }

  crearMalla() {
    const { gw, gh, ancho, alto } = this.mapa;
    const n = (gw + 1) * (gh + 1);
    const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for (let j = 0; j <= gh; j++) for (let i = 0; i <= gw; i++) {
      const k = j * (gw + 1) + i;
      pos[k * 3] = i * CELDA; pos[k * 3 + 2] = j * CELDA;
      uv[k * 2] = i / gw; uv[k * 2 + 1] = j / gh;
    }
    const idx = [];
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const a = j * (gw + 1) + i, b = a + 1, c = a + gw + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.geo = g;
    // texturas de mezcla (pesos por celda)
    this.splat = [0, 1].map(() => {
      const t = new THREE.DataTexture(new Uint8Array(gw * gh * 16), gw * 2, gh * 2, THREE.RGBAFormat);
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
      return t;
    });
    const texs = SUELOS.map(s => textura(s.tex));
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
    mat.onBeforeCompile = sh => {
      sh.uniforms.splat1 = { value: this.splat[0] }; sh.uniforms.splat2 = { value: this.splat[1] };
      texs.forEach((t, k) => sh.uniforms['tx' + k] = { value: t });
      sh.uniforms.marcaAlpha = { value: 0 };
      sh.uniforms.uCuadricula = this.uCuadricula;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec2 vSplatUv; varying vec3 vWN;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vSplatUv = uv; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWPos; varying vec2 vSplatUv; varying vec3 vWN;
uniform float uCuadricula;
uniform sampler2D splat1, splat2, tx0, tx1, tx2, tx3, tx4, tx5, tx6, tx7;
vec3 muestra(sampler2D t, vec2 p) { return mix(texture2D(t, p).rgb, texture2D(t, p * 0.31 + vec2(0.37, 0.71)).rgb, 0.35); }`)
        .replace('#include <map_fragment>', `
vec4 w1 = texture2D(splat1, vSplatUv); vec4 w2 = texture2D(splat2, vSplatUv);
vec2 tp = vWPos.xz / 7.0;
vec3 cs = vec3(0.0);
if (w1.r > 0.01) cs += muestra(tx0, tp) * w1.r;
if (w1.g > 0.01) cs += muestra(tx1, tp) * w1.g;
if (w1.b > 0.01) cs += muestra(tx2, tp) * w1.b;
if (w1.a > 0.01) cs += muestra(tx3, tp * 0.8) * w1.a;
if (w2.r > 0.01) cs += muestra(tx4, tp * 0.7) * w2.r;
if (w2.g > 0.01) cs += muestra(tx5, tp) * w2.g;
if (w2.b > 0.01) cs += muestra(tx6, tp) * w2.b;
if (w2.a > 0.01) cs += muestra(tx7, tp) * w2.a;
float suma = dot(w1, vec4(1.0)) + dot(w2, vec4(1.0));
cs /= max(suma, 0.001);
// las pendientes fuertes (acantilados) se ven siempre de roca, con estratos
float roca = smoothstep(0.82, 0.6, normalize(vWN).y);
vec3 cr = muestra(tx5, vec2(vWPos.x + vWPos.z, vWPos.y * 1.6) / 6.0) * (0.75 + 0.25 * sin(vWPos.y * 2.2));
diffuseColor.rgb *= mix(cs, cr * 0.85, roca);
// cuadrícula de casillas de 4 m
if (uCuadricula > 0.0) {
  vec2 gp = vWPos.xz / 4.0;
  vec2 gd = abs(fract(gp - 0.5) - 0.5) / (fwidth(gp) * 1.6);
  float linea = 1.0 - min(min(gd.x, gd.y), 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.62 + vec3(0.06, 0.05, 0.02), linea * uCuadricula * (1.0 - roca));
}
`);
      this.shader = sh;
    };
    this.malla = new THREE.Mesh(g, mat);
    this.malla.receiveShadow = true;
    this.malla.name = 'terreno';
    this.grupo.add(this.malla);
    this.actualizarAlturas();
    this.actualizarSuelo();
    let hmin = Infinity; for (const v of this.mapa.alturas) hmin = Math.min(hmin, v);
    this.grupo.add(this.borde = this.faldon(hmin - 40));
  }

  actualizarAlturas() {
    if (this.borde) { this.grupo.remove(this.borde); this.borde.geometry.dispose(); let hmin = Infinity; for (const v of this.mapa.alturas) hmin = Math.min(hmin, v); this.grupo.add(this.borde = this.faldon(hmin - 40)); }
    const p = this.geo.attributes.position.array, a = this.mapa.alturas;
    for (let k = 0; k < a.length; k++) p[k * 3 + 1] = a[k];
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingBox(); this.geo.computeBoundingSphere();
  }

  // Pesos de mezcla a doble resolución con un desenfoque suave para que los bordes no se vean escalonados.
  actualizarSuelo() {
    const { gw, gh, suelo } = this.mapa;
    const W = gw * 2, H = gh * 2;
    const d1 = this.splat[0].image.data, d2 = this.splat[1].image.data;
    const w = new Float32Array(8);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      w.fill(0); let tot = 0;
      const cx = (x + 0.5) / 2, cy = (y + 0.5) / 2; // en celdas
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const sx = cx + dx * 0.6, sy = cy + dy * 0.6;
        const i = Math.min(gw - 1, Math.max(0, Math.floor(sx))), j = Math.min(gh - 1, Math.max(0, Math.floor(sy)));
        const p = dx === 0 && dy === 0 ? 2 : 1;
        w[suelo[j * gw + i]] += p; tot += p;
      }
      const k = (y * W + x) * 4;
      for (let c = 0; c < 4; c++) { d1[k + c] = Math.round(w[c] / tot * 255); d2[k + c] = Math.round(w[c + 4] / tot * 255); }
    }
    this.splat[0].needsUpdate = true; this.splat[1].needsUpdate = true;
    if (this.agua) this.actualizarAgua();
  }

  crearAgua() {
    const { ancho, alto } = this.mapa;
    const g = new THREE.PlaneGeometry(ancho, alto, 1, 1); g.rotateX(-Math.PI / 2); g.translate(ancho / 2, 0, alto / 2);
    const norm = textura('tex/pbr_agua_n.webp'); norm.colorSpace = THREE.NoColorSpace;
    norm.repeat.set(ancho / 10, alto / 10);
    const col = textura('tex/agua_rio.webp'); col.repeat.set(ancho / 12, alto / 12);
    const mat = new THREE.MeshStandardMaterial({ color: 0x8fc4e6, map: col, normalMap: norm, normalScale: new THREE.Vector2(0.6, 0.6),
      roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.82, depthWrite: false });
    this.agua = new THREE.Mesh(g, mat);
    this.agua.position.y = this.mapa.nivelAgua;
    this.agua.renderOrder = 2;
    this.grupo.add(this.agua);
    this.actualizarAgua();
  }
  actualizarAgua() { this.agua.position.y = this.mapa.nivelAgua; this.agua.visible = true; }
  cuadricula(v) { this.uCuadricula.value = v ? 0.55 : 0; try { localStorage.setItem('fa_cuadricula', v ? '1' : '0'); } catch (e) {} }
  get conCuadricula() { return this.uCuadricula.value > 0; }
  animar(t) {
    if (this.agua) { const m = this.agua.material; m.normalMap.offset.set(t * 0.01, t * 0.006); m.map.offset.set(t * 0.004, -t * 0.003); }
  }

  // (fuera del mapa todo es negro: no hay plano exterior)
  crearAlrededores() {
    const { ancho, alto } = this.mapa;
    const borde = 400;
    const g = new THREE.PlaneGeometry(ancho + borde * 2, alto + borde * 2); g.rotateX(-Math.PI / 2); g.translate(ancho / 2, 0, alto / 2);
    const t = textura('tex/prado.webp').clone(); t.needsUpdate = true; t.repeat.set((ancho + borde * 2) / 10, (alto + borde * 2) / 10);
    const m = new THREE.MeshStandardMaterial({ map: t, color: 0x8a9a7a, roughness: 1 });
    this.fuera = new THREE.Mesh(g, m); this.fuera.receiveShadow = true;
    // el plano exterior queda por debajo del terreno; un faldón une el borde del mapa con él
    let hmin = Infinity; for (const v of this.mapa.alturas) hmin = Math.min(hmin, v);
    this.fuera.position.y = Math.min(hmin, this.mapa.nivelAgua) - 2.5;
    this.grupo.add(this.faldon(this.fuera.position.y));
    this.grupo.add(this.fuera);
  }

  faldon(y0) {
    const { gw, gh } = this.mapa, pts = [];
    for (let i = 0; i <= gw; i++) pts.push([i, 0]);
    for (let j = 0; j <= gh; j++) pts.push([gw, j]);
    for (let i = gw; i >= 0; i--) pts.push([i, gh]);
    for (let j = gh; j >= 0; j--) pts.push([0, j]);
    const pos = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const [a, b] = [pts[k], pts[k + 1]];
      const ha = this.mapa.alturas[this.mapa.idxV(a[0], a[1])], hb = this.mapa.alturas[this.mapa.idxV(b[0], b[1])];
      const ax = a[0] * CELDA, az = a[1] * CELDA, bx = b[0] * CELDA, bz = b[1] * CELDA;
      pos.push(ax, ha, az, bx, hb, bz, ax, y0, az, bx, hb, bz, bx, y0, bz, ax, y0, az);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }));
  }

  // Dibuja los objetos del mapa agrupados por tipo en mallas instanciadas.
  async construirObjetos() {
    const porTipo = new Map();
    for (const o of this.mapa.objetos) { if (!porTipo.has(o.t)) porTipo.set(o.t, []); porTipo.get(o.t).push(o); }
    const nuevo = new THREE.Group();
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    await Promise.all([...porTipo].map(async ([t, lista]) => {
      const mod = await modeloObjeto(t);
      for (const p of mod.partes) {
        const im = new THREE.InstancedMesh(p.geo, p.mat, lista.length);
        im.castShadow = true; im.receiveShadow = true;
        lista.forEach((o, k) => {
          const def = OBJETO[o.t];
          let y = this.mapa.altura(o.x, o.z);
          let ey = 1;
          if (def.puente) {
            // puente aplanado: el tablero queda a ras de las orillas, sin escalón al subir
            const pu = (this.mapa.puentes || []).find(b => Math.abs(b.x - o.x) < 0.01 && Math.abs(b.z - o.z) < 0.01);
            ey = 0.45;
            const tablero = (mod.cubierta || mod.tam.y * 0.6) * ey * (o.s || 1);
            y = (pu ? pu.y0 + pu.alto : Math.max(y, this.mapa.nivelAgua) + 0.3) - tablero + 0.05;
          }
          else y -= 0.15 * (o.s || 1);
          q.setFromAxisAngle(up, o.r || 0); e.set(o.s || 1, (o.s || 1) * ey, o.s || 1);
          m4.compose(new THREE.Vector3(o.x, y, o.z), q, e);
          im.setMatrixAt(k, m4);
        });
        im.userData.tipo = t;
        nuevo.add(im);
      }
    }));
    this.grupo.remove(this.objetos);
    this.objetos.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
    this.objetos = nuevo; this.grupo.add(nuevo);
  }
}

// Árboles de follaje oscuro: se aclaran para que todos tengan el mismo verde claro.
const TINTE = { arbol_normal_01: [1.12, 1.18, 0.9], arbol_tipo_b_01: [1.45, 1.5, 0.85], arbol_tipo_c_01: [1.45, 1.5, 0.85], arbol_diferente: [1.4, 1.45, 0.85], casa_arbol: [1.2, 1.25, 0.9],
  // ruinas: mismo tono de piedra cálida que el puente de piedra
  ruinas_muro: [1.22, 1.08, 0.86], ruinas_muro_02: [1.3, 1.12, 0.84], ruinas_muro_03: [1.3, 1.1, 0.84], ruinas_torre: [1.12, 1.02, 0.86],
  ruinas_arcos: [1.2, 1.08, 0.88], ruinas_varias: [1.25, 1.1, 0.88], ruinas_pilares: [1.9, 1.6, 1.15], ruinas_zona: [1.5, 1.3, 1.0] };
const tintados = new Set();
export async function modeloObjeto(t) {
  const def = OBJETO[t];
  const op = { carpeta: 'props' };
  if (def.puente) op.largo = def.largo || 16;
  else if (def.ancho) op.ancho = def.ancho;
  else op.altura = def.alto || 4;
  const mod = await modelo(t, op);
  if (def.puente && mod.cubierta === undefined) {
    // altura del tablero en el centro del puente (sin contar barandillas)
    let ymax = 0; const zl = mod.tam.z * 0.2;
    for (const p of mod.partes) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i)) < 1.5 && Math.abs(a.getZ(i)) < zl) ymax = Math.max(ymax, a.getY(i)); }
    mod.cubierta = ymax || mod.tam.y * 0.6;
  }
  if (TINTE[t] && !tintados.has(mod)) { tintados.add(mod); for (const p of mod.partes) p.mat.color.setRGB(...TINTE[t]); }
  return mod;
}
