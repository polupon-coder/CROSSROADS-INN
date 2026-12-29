// Humo de ambiente: columnas que salen de las chimeneas de las casas y vapores oscuros sobre la lava (solo visual).
import * as THREE from 'three';
import { texSuave } from './suave.js';
import { CELDA } from '../mapa.js';

// bocanadas difusas (manchas suaves que se funden), en cuatro formas
const texturaHumo = () => texSuave((Math.random() * 4) | 0);

const MAX = 420;

export class Humo {
  constructor(escena) {
    this.E = escena; this.M = escena.mapa; this.grupo = new THREE.Group(); escena.escena.add(this.grupo);
    this.libres = []; this.libresM = []; this.vivas = []; this.chimeneas = []; this.objetos = null;
    const a = Math.random() * 6.28; this.viento = [Math.cos(a) * 0.55, Math.sin(a) * 0.55];
    // focos de lava: celdas de lava repartidas (no todas, para que no sea una cortina)
    this.lava = [];
    const M = this.M;
    if (M.suelo) for (let j = 0; j < M.gh; j++) for (let i = 0; i < M.gw; i++) {
      if (M.suelo[j * M.gw + i] === 8 && Math.random() < 0.035) this.lava.push({ x: (i + 0.5) * CELDA, z: (j + 0.5) * CELDA, t: Math.random() * 3 });
    }
    if (this.lava.length > 40) { this.lava.sort(() => Math.random() - 0.5); this.lava.length = 40; }
  }

  // las casas se cargan aparte: se buscan sus chimeneas cuando ya están en la escena
  buscarChimeneas() {
    const obj = this.E.terreno?.objetos; if (!obj || obj === this.objetos || !obj.children.length) return;
    this.objetos = obj; this.chimeneas = [];
    const porTipo = new Map();
    for (const im of obj.children) {
      if (!im.isInstancedMesh || !/^(casa_humana|casa_enana|forja_enana|casa_gnoma|hoguera_bestial)/.test(im.userData.tipo || '')) continue;
      // el punto más alto del modelo es la boca de la chimenea
      const p = im.geometry.attributes.position; let mejor = null;
      for (let k = 0; k < p.count; k++) if (!mejor || p.getY(k) > mejor.y) mejor = new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k));
      const prev = porTipo.get(im.userData.tipo);
      if (!prev || mejor.y > prev.v.y) porTipo.set(im.userData.tipo, { v: mejor, geo: im.geometry });
    }
    const m4 = new THREE.Matrix4();
    for (const { v, geo } of porTipo.values()) for (const im of obj.children) if (im.isInstancedMesh && im.geometry === geo) for (let k = 0; k < im.count; k++) { // la pieza con chimenea, en todos sus trozos
      im.getMatrixAt(k, m4); const w = v.clone().applyMatrix4(m4);
      const h = Math.sin(w.x * 12.9898 + w.z * 78.233) * 43758.5453; if (!/hoguera|forja/.test(im.userData.tipo) && h - Math.floor(h) > 0.4) continue; // solo algunas casas echan humo
      this.chimeneas.push({ x: w.x, y: w.y + 0.1, z: w.z, t: Math.random() * 3, racha: 0 });
    }
  }

  soltar(x, y, z, lava) {
    if (this.vivas.length >= MAX) return;
    let s = lava ? this.libres.pop() : this.libresM.pop();
    if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHumo(), transparent: true, depthWrite: false, fog: false })); s.userData.chim = !lava; this.grupo.add(s); }
    s.visible = true; s.position.set(x + (Math.random() - 0.5) * 0.3, y, z + (Math.random() - 0.5) * 0.3);
    const g = lava ? 0.22 + Math.random() * 0.12 : 0.78 + Math.random() * 0.12;
    s.material.color.setRGB(g, g * (lava ? 0.95 : 1), g * (lava ? 0.92 : 1.02)); s.material.rotation = Math.random() * 6.28;
    s.userData = { chim: s.userData.chim, v: 0, vida: lava ? 5 + Math.random() * 3 : 4.5 + Math.random() * 2.5, sube: lava ? 1.1 : 1.3, t0: lava ? 1.4 : 1.0, t1: lava ? 5.5 : 4.8, op: lava ? 0.85 : 0.9, lava, g, gira: (Math.random() - 0.5) * 0.6 };
    this.vivas.push(s);
  }

  actualizar(dt) {
    this.buscarChimeneas();
    // chimeneas a bocanadas: una racha de 2-5 y una pausa
    for (const c of this.chimeneas) if ((c.t -= dt) <= 0) {
      if (c.racha <= 0) c.racha = 2 + Math.floor(Math.random() * 4);
      this.soltar(c.x, c.y, c.z, false);
      c.t = --c.racha > 0 ? 0.22 + Math.random() * 0.12 : 1.4 + Math.random() * 2.2;
    }
    for (const l of this.lava) if ((l.t -= dt) <= 0) { l.t = 0.5 + Math.random() * 0.9; this.soltar(l.x + (Math.random() - 0.5) * 2, this.M.altura(l.x, l.z) + 0.3, l.z + (Math.random() - 0.5) * 2, true); }
    const [vx, vz] = this.viento;
    for (let k = this.vivas.length - 1; k >= 0; k--) {
      const s = this.vivas[k], u = s.userData; u.v += dt;
      const f = u.v / u.vida;
      if (f >= 1) { s.visible = false; this.vivas.splice(k, 1); (u.chim ? this.libresM : this.libres).push(s); continue; }
      const deriva = Math.min(1, u.v / 1.5); // primero sube recto, luego el aire lo inclina
      s.position.x += vx * deriva * dt; s.position.z += vz * deriva * dt; s.position.y += u.sube * (1 - f * 0.6) * dt;
      const t = u.t0 + (u.t1 - u.t0) * Math.sqrt(f);
      s.scale.set(t, t, 1); s.material.rotation += u.gira * dt;
      if (u.lava) { const k = Math.min(1, f * 0.75) ** 1.5; s.material.color.setRGB(1 - k * (1 - u.g * 1.6), 0.5 - k * (0.5 - u.g * 1.1), 0.14 + k * (u.g - 0.14)); } // anaranjado junto a la lava, gris ceniza al subir
      s.material.opacity = u.op * Math.min(1, f * 8) * (1 - f) * (1 - f * 0.3);
    }
  }
}
