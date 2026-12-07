// Niebla baja que se desplaza despacio sobre el campo (solo visual). Intensidad en mapa.niebla (0…1).
import * as THREE from 'three';

let TEX = null;
function texturaNiebla() { // manchas suaves de niebla dibujadas en un lienzo
  if (TEX) return TEX;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let k = 0; k < 26; k++) {
    const px = 50 + Math.random() * 156, pz = 50 + Math.random() * 156, r = 30 + Math.random() * 60;
    const g = x.createRadialGradient(px, pz, 0, px, pz, r); g.addColorStop(0, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(px, pz, r, 0, 6.29); x.fill();
  }
  // borde transparente: que no se vea el cuadrado
  const m = x.createRadialGradient(128, 128, 60, 128, 128, 128); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalCompositeOperation = 'destination-in'; x.fillStyle = m; x.fillRect(0, 0, 256, 256);
  TEX = new THREE.CanvasTexture(c); TEX.colorSpace = THREE.SRGBColorSpace; return TEX;
}

export class Niebla {
  constructor(escena) {
    const M = escena.mapa; this.M = M; this.n = M.niebla || 0; this.bancos = [];
    if (!this.n) return;
    this.grupo = new THREE.Group(); escena.escena.add(this.grupo);
    const a = Math.random() * 6.28; this.viento = [Math.cos(a) * 0.9, Math.sin(a) * 0.9]; // m/s
    const color = M.tono === 'nieve' ? 0xeef2f8 : M.tono === 'volcanico' ? 0x9a948e : M.tono === 'selva' || M.tono === 'bosque' ? 0xdfe8dc : 0xeceae4;
    const cuantos = Math.round(10 + 16 * this.n);
    for (let k = 0; k < cuantos; k++) {
      const tam = 26 + Math.random() * 34, mat = new THREE.MeshBasicMaterial({ map: texturaNiebla(), color, transparent: true, depthWrite: false, opacity: 0, fog: false });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), mat); p.rotation.x = -Math.PI / 2; p.rotation.z = Math.random() * 6.28; p.renderOrder = 5;
      this.grupo.add(p);
      this.bancos.push({ p, x: Math.random() * M.ancho, z: Math.random() * M.alto, alto: 1.2 + Math.random() * 3, op: (0.35 + Math.random() * 0.45) * (0.5 + this.n * 0.6), fase: Math.random() * 6.28, giro: (Math.random() - 0.5) * 0.03, tam });
    }
  }
  actualizar(dt) {
    if (!this.n) return; dt = Math.min(dt, 0.1); this.t = (this.t || 0) + dt;
    const M = this.M, mx = M.ancho + 40, mz = M.alto + 40;
    for (const b of this.bancos) {
      b.x += this.viento[0] * dt * (0.7 + 0.3 * Math.sin(b.fase)); b.z += this.viento[1] * dt * (0.7 + 0.3 * Math.cos(b.fase));
      if (b.x < -20) b.x += mx; if (b.x > M.ancho + 20) b.x -= mx; if (b.z < -20) b.z += mz; if (b.z > M.alto + 20) b.z -= mz; // da la vuelta al campo
      const cx = Math.min(M.ancho - 1, Math.max(1, b.x)), cz = Math.min(M.alto - 1, Math.max(1, b.z));
      b.p.position.set(b.x, Math.max(M.altura(cx, cz), M.nivelAgua ?? -99) + b.alto, b.z);
      b.p.rotation.z += b.giro * dt;
      const borde = Math.min(1, (b.x + 20) / 25, (M.ancho + 20 - b.x) / 25, (b.z + 20) / 25, (M.alto + 20 - b.z) / 25);
      b.p.material.opacity = b.op * (0.75 + 0.25 * Math.sin(this.t * 0.25 + b.fase)) * Math.max(0, borde); // respira y se desvanece en los bordes
    }
  }
}
