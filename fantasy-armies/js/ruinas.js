// Ruinas modeladas por código, con la estética del juego: sillares de granito beige facetados,
// musgo en las coronas y cascotes al pie. Se registran como modelos «procedurales» (sin archivo).
import * as THREE from 'three';
import { mergeGeometries } from '../lib/addons/utils/BufferGeometryUtils.js';
import { PROCEDURALES, textura } from './activos.js';

function azar(sem) { let s = sem >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function materiales() {
  const piedra = new THREE.MeshStandardMaterial({ map: textura('tex/granito_claro.webp'), color: new THREE.Color().setRGB(1.12, 0.99, 0.8, THREE.SRGBColorSpace), roughness: 0.95, flatShading: true });
  const musgo = new THREE.MeshStandardMaterial({ map: textura('tex/cesped.webp'), color: new THREE.Color().setRGB(0.85, 1, 0.7, THREE.SRGBColorSpace), roughness: 1, flatShading: true });
  return { piedra, musgo };
}

class Obra {
  constructor(sem) { this.r = azar(sem); this.piedra = []; this.musgo = []; }
  // sillar ligeramente irregular (las caras se tuercen un poco para que no parezca un bloque perfecto)
  sillar(x, y, z, w, h, d, rotY = 0, lista = this.piedra) {
    const g = new THREE.BoxGeometry(w * (0.92 + this.r() * 0.06), h * (0.9 + this.r() * 0.08), d * (0.92 + this.r() * 0.08));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (this.r() - 0.5) * 0.08, p.getY(i) + (this.r() - 0.5) * 0.06, p.getZ(i) + (this.r() - 0.5) * 0.08);
    g.rotateY(rotY + (this.r() - 0.5) * 0.05);
    g.translate(x, y + h / 2, z);
    lista.push(g.toNonIndexed());
  }
  cascote(x, z, s) {
    const g = new THREE.DodecahedronGeometry(s, 0); g.scale(1, 0.6, 1); g.rotateY(this.r() * 6);
    g.translate(x, s * 0.3, z); this.piedra.push(g.toNonIndexed());
  }
  // muro roto: hiladas de sillares con la corona irregular
  muro(x0, z0, largo, alto, grueso = 0.9, rot = 0, roto = 0.6) {
    const c = Math.cos(rot), s = Math.sin(rot), hil = 0.62;
    const filas = Math.round(alto / hil);
    const perfil = []; // altura de cada tramo (corona rota)
    for (let u = 0; u <= largo; u += 0.5) perfil.push(alto * (1 - roto * Math.pow(Math.abs(Math.sin(u * 0.55 + this.r() * 0.4)) * this.r(), 0.7)));
    for (let f = 0; f < filas; f++) {
      let u = f % 2 ? -0.4 : 0;
      while (u < largo) {
        const w = 0.9 + this.r() * 0.7, mid = Math.min(largo, u + w / 2);
        const top = perfil[Math.min(perfil.length - 1, Math.round(mid / 0.5))];
        if ((f + 1) * hil <= top + 0.1 && this.r() > 0.04) {
          const ww = Math.min(w, largo - Math.max(0, u)), cu = Math.max(0, u) + ww / 2 - largo / 2;
          if (ww > 0.3) this.sillar(x0 + c * cu, f * hil, z0 - s * cu, ww, hil, grueso, rot);
          // musgo en lo alto de algunos sillares de la corona
          if ((f + 2) * hil > top && this.r() < 0.45) this.sillar(x0 + c * cu, (f + 1) * hil - 0.02, z0 - s * cu, ww * 0.8, 0.12, grueso * 1.02, rot, this.musgo);
        }
        u += w;
      }
    }
    // cascotes al pie
    for (let k = 0; k < largo * 0.8; k++) {
      const cu = (this.r() - 0.5) * largo, lado = (this.r() < 0.5 ? -1 : 1) * (grueso / 2 + 0.3 + this.r() * 1.2);
      this.cascote(x0 + c * cu + s * lado, z0 - s * cu + c * lado, 0.2 + this.r() * 0.35);
    }
  }
  columna(x, z, alto, radio = 0.45) {
    const tramos = Math.max(1, Math.round(alto / 0.8));
    for (let k = 0; k < tramos; k++) {
      const g = new THREE.CylinderGeometry(radio, radio * 1.04, 0.78, 8); g.rotateY(this.r() * 2);
      g.translate(x + (this.r() - 0.5) * 0.05, k * 0.8 + 0.39, z + (this.r() - 0.5) * 0.05); this.piedra.push(g.toNonIndexed());
    }
    this.sillar(x, 0, z, radio * 2.6, 0.35, radio * 2.6); // basa
    if (this.r() < 0.6) this.sillar(x, tramos * 0.8, z, radio * 2.2, 0.1, radio * 2.2, 0, this.musgo);
    this.cascote(x + 0.9, z + 0.4, 0.35);
  }
  // arco de medio punto sobre dos pilares
  arco(x, z, luz, alto, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), r = luz / 2, g = 0.9;
    for (const lado of [-1, 1]) {
      const px = x + c * lado * (r + 0.5), pz = z - s * lado * (r + 0.5);
      for (let f = 0; f < Math.round(alto / 0.62); f++) this.sillar(px, f * 0.62, pz, 1, 0.62, g, rot);
    }
    const n = 9;
    for (let k = 0; k <= n; k++) {
      if (k > 6 && this.r() < 0.5) continue; // dovelas caídas
      const a = Math.PI - k / n * Math.PI, ox = Math.cos(a) * (r + 0.45), oy = Math.sin(a) * (r + 0.45);
      const geo = new THREE.BoxGeometry(0.55, 0.9, g); geo.rotateZ(a - Math.PI / 2); geo.rotateY(rot);
      geo.translate(x + c * ox, alto + oy, z - s * ox); this.piedra.push(geo.toNonIndexed());
    }
  }
  partes() {
    const { piedra, musgo } = materiales();
    const res = [{ geo: mergeGeometries(this.piedra), mat: piedra }];
    // sin musgo verde en las coronas (se generan igual para no cambiar la forma, pero no se dibujan)
    for (const p of res) p.geo.computeVertexNormals();
    return res;
  }
}

// Muro en ruinas (unos 9 m)
PROCEDURALES.muro_ruina = () => { const o = new Obra(11); o.muro(0, 0, 9, 3.4); return o.partes(); };
// Esquina en ruinas: dos muros en ángulo
PROCEDURALES.esquina_ruina = () => { const o = new Obra(23); o.muro(-2, 0, 7, 4, 0.9, 0, 0.5); o.muro(1.5, -3.2, 6, 3.2, 0.9, Math.PI / 2, 0.7); return o.partes(); };
// Arco en ruinas
PROCEDURALES.arco_ruina = () => { const o = new Obra(37); o.arco(0, 0, 3, 3.2); o.muro(-4.6, 0, 3, 2.2, 0.9, 0, 0.8); o.muro(4.6, 0, 3, 1.6, 0.9, 0, 0.9); return o.partes(); };
// Columnata
PROCEDURALES.columnata_ruina = () => { const o = new Obra(41); [[-4.5, 4], [-1.5, 2.6], [1.5, 4.2], [4.5, 1.4]].forEach(([x, h]) => o.columna(x, 0, h)); return o.partes(); };
// Gran ruina: torre cuadrada abierta con puerta en arco, muros y columnas alrededor
PROCEDURALES.ruina_grande = () => {
  const o = new Obra(53);
  o.muro(0, -4, 8, 7, 1, 0, 0.35);                 // muro trasero alto
  o.muro(-4, 0, 8, 5.5, 1, Math.PI / 2, 0.5);      // laterales
  o.muro(4, 0, 8, 6.5, 1, Math.PI / 2, 0.45);
  o.muro(-3, 4, 2, 3.5, 1, 0, 0.4); o.muro(3, 4, 2, 3.8, 1, 0, 0.4); // frente con puerta
  o.arco(0, 4, 2.4, 2.6);
  o.muro(-9, 3, 6, 2.4, 0.8, 0.3, 0.8); o.muro(9, -2, 5, 2, 0.8, -0.4, 0.9);
  o.columna(-7, 7, 3.2); o.columna(7, 7, 1.6); o.columna(-8, -6, 2.4);
  return o.partes();
};

// Piezas sueltas y conjuntos que sustituyen a las ruinas de los assets, con la misma piedra
PROCEDURALES.ruina_pieza_01 = () => { const o = new Obra(61); o.columna(0, 0, 4.4, 0.55); o.cascote(1.2, -0.8, 0.5); o.cascote(-1, 0.9, 0.4); return o.partes(); };
PROCEDURALES.ruina_pieza_02 = () => { const o = new Obra(67); o.arco(0, 0, 2.6, 2.6); return o.partes(); };
PROCEDURALES.ruina_pieza_03 = () => { const o = new Obra(71); o.muro(-0.9, 1.2, 3.2, 4, 0.9, 0, 0.5); o.muro(1.2, -0.7, 3.2, 3.2, 0.9, Math.PI / 2, 0.6); return o.partes(); };
PROCEDURALES.ruina_pieza_04 = () => { const o = new Obra(73); o.muro(0, 0, 5, 3.7, 0.9, 0, 0.55); return o.partes(); };
PROCEDURALES.ruinas_muro = () => { const o = new Obra(79); o.muro(0, 0, 9, 3.6, 1, 0, 0.6); return o.partes(); };
PROCEDURALES.ruinas_muro_02 = () => { const o = new Obra(83); o.muro(0, 0, 4.5, 5, 1, 0, 0.45); o.columna(3, 0.2, 2.2); return o.partes(); };
PROCEDURALES.ruinas_muro_03 = () => { const o = new Obra(89); o.muro(-3.4, 0, 3.2, 3.4, 1, 0, 0.5); o.arco(0, 0, 2.2, 2.4); o.muro(3.6, 0, 2.8, 2.6, 1, 0, 0.8); return o.partes(); };
PROCEDURALES.ruinas_arcos = () => { const o = new Obra(97); o.arco(-2.4, 0, 2.4, 3.4); o.arco(2.4, 0, 2.4, 3.4); return o.partes(); };
PROCEDURALES.ruinas_pilares = () => { const o = new Obra(101); [[-2.2, 0, 5.6], [0, 0.4, 3.2], [2.2, 0, 4.6]].forEach(([x, z, h]) => o.columna(x, z, h)); return o.partes(); };
PROCEDURALES.ruinas_torre = () => {
  const o = new Obra(103);
  o.muro(0, -2.6, 5.2, 11, 1.1, 0, 0.3); o.muro(0, 2.6, 5.2, 6, 1.1, 0, 0.55);
  o.muro(-2.6, 0, 4.2, 9, 1.1, Math.PI / 2, 0.4); o.muro(2.6, 0, 4.2, 7.5, 1.1, Math.PI / 2, 0.5);
  return o.partes();
};
// suelo en ruinas: losas planas y arranques de muro bajos (no bloquea el paso)
PROCEDURALES.ruinas_zona = () => {
  const o = new Obra(107);
  for (let x = -10; x < 10; x += 1.3) for (let z = -6; z < 6; z += 1.3) if (o.r() < 0.55 - Math.hypot(x, z) * 0.025) o.sillar(x, -0.1, z, 1.2, 0.22, 1.2, o.r() * 0.2);
  o.muro(-7, -5, 5, 0.6, 0.8, 0, 0.9); o.muro(6, 4, 4, 0.6, 0.8, 0.4, 0.9); o.columna(-8, 4, 0.8); o.columna(8.5, -3.5, 0.8);
  return o.partes();
};
PROCEDURALES.ruinas_varias = () => {
  const o = new Obra(109);
  o.muro(-4, -2, 6, 3.4, 1, 0.2, 0.6); o.arco(3, -1, 2.2, 2.6, -0.3); o.columna(-6, 4, 3); o.columna(5.5, 4, 1.8); o.muro(1, 4.5, 4, 1.6, 0.8, 0.1, 0.8);
  return o.partes();
};
