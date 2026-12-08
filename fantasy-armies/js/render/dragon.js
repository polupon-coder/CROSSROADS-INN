// Dragón que sobrevuela el campo: aviso sutil en el suelo, vuelo con aleteo y llamarada.
// Sigue el reloj de la batalla (mundo.t): se detiene con la pausa táctica.
import * as THREE from 'three';
import { cargarGLB } from '../activos.js';

const ENVERGADURA = 7.5, VEL = 13, ALTURA = 16, ANTES = 6, DESPUES = 6;

export class DragonVisual {
  constructor(escena) {
    this.E = escena; this.vuelos = []; this.aleteo = { value: 0 };
    this.grupo = new THREE.Group(); this.grupo.visible = false; escena.escena.add(this.grupo);
    cargarGLB('props/dragon.glb').then(g => {
      g.scene.updateMatrixWorld(true);
      const caja = new THREE.Box3();
      const mallas = [];
      g.scene.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); geo.computeBoundingBox(); caja.union(geo.boundingBox); mallas.push([geo, o.material]); });
      const c = caja.getCenter(new THREE.Vector3()), tam = caja.getSize(new THREE.Vector3()), esc = ENVERGADURA / tam.x;
      const cuerpo = new THREE.Group();
      for (const [geo, mat0] of mallas) {
        geo.translate(-c.x, -c.y, -c.z);
        const mat = mat0.clone(); mat.metalness = 0; mat.roughness = 0.8;
        const semi = tam.x / 2;
        mat.onBeforeCompile = sh => { // aleteo: las alas (lejos del eje) suben y bajan
          sh.uniforms.uAleteo = this.aleteo;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uAleteo;')
            .replace('#include <begin_vertex>', `#include <begin_vertex>
  // patas delanteras algo más pequeñas y plegadas hacia dentro, bajo el pecho
  { float zn = transformed.z / ${tam.x.toFixed(4)}, yS = ${(-0.14 * tam.y).toFixed(4)};
    float pf = smoothstep(0.19, 0.25, zn) * smoothstep(yS + ${(0.04 * tam.y).toFixed(4)}, yS - ${(0.04 * tam.y).toFixed(4)}, transformed.y);
    float k = clamp((yS - transformed.y) / ${(0.36 * tam.y).toFixed(4)}, 0.0, 1.0);
    vec3 pl = transformed;
    pl.y = yS - (yS - transformed.y) * 0.62;                       // más cortas
    pl.z = ${(0.33 * tam.x).toFixed(4)} + (transformed.z - ${(0.33 * tam.x).toFixed(4)}) * 0.75 - k * k * ${(0.13 * tam.x).toFixed(4)}; // garras recogidas hacia atrás
    pl.x = ${(0.02 * tam.x).toFixed(4)} + (transformed.x - ${(0.02 * tam.x).toFixed(4)}) * (1.0 - 0.45 * k); // hacia dentro
    pl.y += k * k * ${(0.06 * tam.y).toFixed(4)};
    transformed = mix(transformed, pl, pf); }
  float ax = abs(transformed.x) / ${semi.toFixed(4)};
  float w = smoothstep(0.16, 0.9, ax);
  // alas extendidas en horizontal, paralelas al suelo (el modelo las tiene levantadas)
  float hs = ${(tam.y * 0.08).toFixed(4)};
  // la membrana del modelo está en vertical (plano x-y): se gira hacia atrás hasta quedar horizontal
  float xn = transformed.x / ${(tam.x).toFixed(4)}; // el modelo no es simétrico: la cabeza está algo desplazada a +x
  float wf = xn < 0.0 ? smoothstep(0.07, 0.095, -xn) : smoothstep(0.14, 0.17, xn);
  if (xn < 0.0) wf = max(wf, smoothstep(0.035, 0.05, -xn) * (1.0 - smoothstep(0.215, 0.23, transformed.z / ${(tam.x).toFixed(4)}))); // garra del ala izquierda, junto a la cabeza
  float d = max(transformed.y - hs, 0.0) * wf;
  transformed.z -= d * 1.3;
  transformed.y -= d * 0.96;
  transformed.x += sign(transformed.x) * d * 0.4;
  // alas más grandes: se estiran hacia fuera y a lo largo
  transformed.x *= 1.0 + 0.75 * w;
  transformed.z *= 1.0 + 0.35 * w;
  // aleteo amplio: suben y bajan girando sobre el hombro
  float fl = sin(uAleteo);
  transformed.y += fl * w * ${(tam.x * 0.2).toFixed(4)} * ax;
  transformed.x *= 1.0 - 0.07 * w * abs(fl);
  // la cola ondula de lado a lado (más cuanto más lejos del cuerpo)
  { float zc = transformed.z / ${tam.x.toFixed(4)}; float tf = smoothstep(-0.1, -0.5, zc);
    transformed.x += sin(uAleteo * 0.45 - zc * 7.0) * tf * tf * ${(tam.x * 0.16).toFixed(4)};
    transformed.y += sin(uAleteo * 0.3 - zc * 5.0) * tf * tf * ${(tam.x * 0.05).toFixed(4)}; }`);
        };
        mat.customProgramCacheKey = () => 'dragon';
        const m = new THREE.Mesh(geo, mat); m.castShadow = true; cuerpo.add(m);
      }
      cuerpo.scale.setScalar(esc); cuerpo.rotation.x = 0; // algo inclinado hacia delante, en vuelo
      this.boca = new THREE.Vector3(0, tam.y * 0.18 * esc, tam.z * 0.5 * esc);
      this.grupo.add(cuerpo);
    }).catch(() => {});
  }
  aviso(d) {
    const E = this.E, y = E.mapa.alturaPaso(d.x, d.z) + 0.25;
    const anillo = E.mallaFx('anillo', 0xff6a2a, 0), disco = E.mallaFx('disco', 0xff4a10, 0);
    anillo.position.set(d.x, y + 0.05, d.z); disco.position.set(d.x, y, d.z);
    anillo.scale.setScalar(d.r); disco.scale.setScalar(d.r);
    this.vuelos.push({ ...d, anillo, disco, y });
  }
  ataque(d) {
    const v = this.vuelos.find(o => o.t0 === d.t0); if (v) v.golpe = true;
    const E = this.E, y = E.mapa.alturaPaso(d.x, d.z);
    for (let k = 0; k < 6; k++) setTimeout(() => { const a = Math.random() * 6.28, r = Math.random() * d.r * 0.8; E.explosion(d.x + Math.cos(a) * r, d.z + Math.sin(a) * r, 'bala', 2.6); }, k * 110);
    E.onda(d.x, y, d.z, d.r * 1.6, 0xff7a20, 0.9);
    E.chispas(d.x, y + 0.5, d.z, 0xffb040, 30, 10, 0.9, 1.0);
    E.grietas(d.x, y, d.z, d.r * 0.9, 0xff5a10, 10, 2.2);
    E.luzImpacto(d.x, y + 2, d.z, 0xff7a20, 120, 0.8);
    E.temblor(0.9, 0.7);
    this.quemado(d.x, d.z, d.r);
  }
  // Marca de tierra quemada que se apaga poco a poco
  texQuemado() {
    if (this._tq) return this._tq;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.6, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, r = 30 + Math.random() * 34; x.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`; x.beginPath(); x.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 3 + Math.random() * 9, 0, 6.28); x.fill(); }
    return (this._tq = new THREE.CanvasTexture(c));
  }
  quemado(x, z, r) {
    const E = this.E, R = r * 1.25, geo = new THREE.RingGeometry(0.01, R, 36, 8).rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, E.mapa.alturaPaso(x + p.getX(i), z + p.getZ(i)) + 0.09);
    const uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * R), 0.5 - p.getZ(i) / (2 * R));
    const mat = new THREE.MeshBasicMaterial({ map: this.texQuemado(), color: 0x1c140e, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const m = new THREE.Mesh(geo, mat); m.position.set(x, 0, z); m.rotation.y = Math.random() * 6.28; m.renderOrder = 1; E.escena.add(m);
    E.fx(45, u => { mat.opacity = 0.8 * (u < 0.6 ? 1 : (1 - u) / 0.4); }, () => { E.escena.remove(m); geo.dispose(); mat.dispose(); });
  }
  actualizar(t) {
    this.aleteo.value = t * 3.4; // aleteo amplio y pausado
    let activo = null;
    this.vuelos = this.vuelos.filter(v => {
      const s = t - v.t0;
      if (s > DESPUES) { this.E.quitarFx(v.anillo); this.E.quitarFx(v.disco); return false; }
      // aviso: suave y latiendo; se apaga al llegar el fuego
      const lat = 0.5 + 0.5 * Math.sin(t * 5);
      const vis = s < 0 ? Math.min(1, (s + 5) / 1.5) : Math.max(0, 1 - s * 2);
      v.anillo.material.opacity = (0.1 + 0.1 * lat) * vis; v.disco.material.opacity = 0.04 * vis;
      if (s > -ANTES) activo = v;
      return true;
    });
    if (!activo || !this.grupo.children.length) { this.grupo.visible = false; return; }
    const v = activo, s = t - v.t0;
    // vuela en línea recta sobre la zona y baja al soltar el fuego
    const px = v.x + v.dx * s * VEL - v.dx * 8, pz = v.z + v.dz * s * VEL - v.dz * 8;
    const py = v.y + ALTURA + Math.sin(t * 1.3) * 0.8; // siempre en el aire, nunca baja a tierra
    this.grupo.visible = true;
    this.grupo.position.set(px, py, pz);
    this.grupo.rotation.set(0, Math.atan2(v.dx, v.dz), 0);
    // llamarada: chorro de fuego de la boca al suelo
    if (s > -0.9 && s < 0.7 && this.boca) {
      const b = this.boca.clone().applyEuler(this.grupo.rotation).add(this.grupo.position);
      for (let k = 0; k < 4; k++) {
        const tx = v.x + (Math.random() - 0.5) * v.r, tz = v.z + (Math.random() - 0.5) * v.r, dur = 0.45 + Math.random() * 0.2;
        this.E.particula(b.x, b.y, b.z, k % 2 ? 0xff7a1a : 0xffc040, (tx - b.x) / dur, (v.y - b.y) / dur, (tz - b.z) / dur, 1.6 + Math.random() * 1.6, dur, 0);
      }
    }
  }
}
