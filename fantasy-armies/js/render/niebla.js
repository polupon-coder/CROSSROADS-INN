// Niebla baja que se desplaza despacio sobre el campo y, más densa, por fuera del mapa (solo visual).
// Intensidad en mapa.niebla (0…1); si el mapa no la indica, una por defecto según su tono.
import * as THREE from 'three';

const POR_TONO = { normal: 0.35, bosque: 0.6, otono: 0.55, selva: 0.75, nieve: 0.6, volcanico: 0.4, arena: 0.18, piedra: 0.3 };
const FUERA = 70; // metros de niebla alrededor del campo

let TEX = null;
function poligono(x, cx, cz, r, lados, alfa) { // mancha low-poly: abanico de triángulos con alfas distintos
  const pts = [], a0 = Math.random() * 6.28;
  for (let k = 0; k < lados; k++) { const a = a0 + k / lados * 6.283 + (Math.random() - 0.5) * 0.6; pts.push([cx + Math.cos(a) * r * (0.7 + Math.random() * 0.3), cz + Math.sin(a) * r * (0.7 + Math.random() * 0.3)]); }
  for (let k = 0; k < lados; k++) {
    const p = pts[k], q = pts[(k + 1) % lados];
    x.fillStyle = `rgba(255,255,255,${alfa * (0.6 + Math.random() * 0.4)})`; x.beginPath(); x.moveTo(cx, cz); x.lineTo(...p); x.lineTo(...q); x.closePath(); x.fill();
  }
}
function texturaNiebla() { // bancos de niebla facetados (sin degradados): manchas poligonales superpuestas
  if (TEX) return TEX;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let k = 0; k < 9; k++) {
    const a = Math.random() * 6.28, d = Math.random() * 55;
    poligono(x, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 30 + Math.random() * 45, 5 + Math.floor(Math.random() * 3), 0.2);
  }
  TEX = new THREE.CanvasTexture(c); TEX.colorSpace = THREE.SRGBColorSpace; return TEX;
}

export class Niebla {
  constructor(escena) {
    const M = escena.mapa; this.M = M; this.bancos = [];
    this.n = M.niebla ?? POR_TONO[M.tono] ?? POR_TONO.normal;
    if (!this.n) return;
    this.grupo = new THREE.Group(); escena.escena.add(this.grupo);
    const a = Math.random() * 6.28; this.viento = [Math.cos(a) * 0.9, Math.sin(a) * 0.9]; // m/s
    const color = new THREE.Color(M.tono === 'nieve' ? 0xeef2f8 : M.tono === 'volcanico' ? 0xb08a6e : M.tono === 'selva' || M.tono === 'bosque' ? 0xdfe8dc : 0xeceae4);
    const hora = escena.clima && escena.clima.hora; // la niebla toma el color de la luz del momento
    if (hora === 'noche') color.multiply(new THREE.Color(0x5d6a8c)); else if (hora === 'atardecer') color.multiply(new THREE.Color(0xf0c4a4)); else if (hora === 'manana') color.multiply(new THREE.Color(0xf6ead8));
    if (escena.clima && escena.clima.tiempo === 'lluvia') { color.multiplyScalar(0.8); this.n = Math.min(1, this.n + 0.2); }
    if (hora === 'manana') this.n = Math.min(1, this.n * 1.5 + 0.1); // bruma de primera hora
    // los valles y hondonadas recogen más niebla
    { let s = 0, c = 0; for (let z = 4; z < M.alto; z += 8) for (let x = 4; x < M.ancho; x += 8) { s += M.altura(x, z); c++; } this.hMedia = c ? s / c : 0; }
    // arboleda por zonas de 8 m: sobre los bosques la niebla sube y envuelve las copas; en los claros sigue baja
    const C = 8, gw = Math.ceil(M.ancho / C) + 1, gh = Math.ceil(M.alto / C) + 1, cnt = new Float32Array(gw * gh);
    for (const o of M.objetos) if (/^(arbol|casa_arbol)/.test(o.t)) { const i = Math.floor(o.x / C), j = Math.floor(o.z / C); if (i >= 0 && j >= 0 && i < gw && j < gh) cnt[j * gw + i]++; }
    this.bosque = new Float32Array(gw * gh); this.C = C; this.gw = gw; this.gh = gh;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < gw && v < gh) s += cnt[v * gw + u] * (a || b ? 0.5 : 1); } this.bosque[j * gw + i] = Math.min(1, s / 4); }
    const W = M.ancho + FUERA * 2, H = M.alto + FUERA * 2;
    const cuantos = Math.round(W * H / 900 * (0.45 + this.n * 0.8)); // repartidos por el campo y su alrededor
    for (let k = 0; k < cuantos; k++) {
      const tam = 28 + Math.random() * 40, mat = new THREE.MeshBasicMaterial({ map: texturaNiebla(), color, transparent: true, depthWrite: false, opacity: 0, fog: false });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), mat); p.rotation.x = -Math.PI / 2; p.rotation.z = Math.random() * 6.28; p.renderOrder = 5;
      this.grupo.add(p);
      // volumen: una segunda capa más alta y menor sobre la primera, que gira a otro ritmo (la niebla tiene espesor)
      const p2 = new THREE.Mesh(p.geometry, mat); p2.position.z = 1.1 + Math.random() * 0.9; p2.scale.setScalar(0.7 + Math.random() * 0.2); p2.rotation.z = Math.random() * 6.28; p.add(p2);
      this.bancos.push({ p, x: -FUERA + Math.random() * W, z: -FUERA + Math.random() * H, alto: 1.2 + Math.random() * 3.5,
        op: (0.4 + Math.random() * 0.5) * (0.45 + this.n * 0.75), fase: Math.random() * 6.28, giro: (Math.random() - 0.5) * 0.03 });
    }
  }
  arboleda(x, z) { // 0 claro … 1 bosque cerrado (interpolado entre zonas)
    const u = x / this.C - 0.5, v = z / this.C - 0.5, i = Math.max(0, Math.min(this.gw - 2, Math.floor(u))), j = Math.max(0, Math.min(this.gh - 2, Math.floor(v)));
    const fu = Math.min(1, Math.max(0, u - i)), fv = Math.min(1, Math.max(0, v - j)), g = (a, b) => this.bosque[b * this.gw + a];
    return (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv;
  }
  actualizar(dt) {
    if (!this.n) return; dt = Math.min(dt, 0.1); this.t = (this.t || 0) + dt;
    const M = this.M, W = M.ancho + FUERA * 2, H = M.alto + FUERA * 2;
    for (const b of this.bancos) {
      b.x += this.viento[0] * dt * (0.7 + 0.3 * Math.sin(b.fase)); b.z += this.viento[1] * dt * (0.7 + 0.3 * Math.cos(b.fase));
      if (b.x < -FUERA) b.x += W; if (b.x > M.ancho + FUERA) b.x -= W; if (b.z < -FUERA) b.z += H; if (b.z > M.alto + FUERA) b.z -= H; // da la vuelta
      const cx = Math.min(M.ancho - 1, Math.max(1, b.x)), cz = Math.min(M.alto - 1, Math.max(1, b.z));
      const fuera = Math.max(0, -b.x, b.x - M.ancho, -b.z, b.z - M.alto); // metros fuera del campo
      const bq = fuera ? 0 : this.arboleda(cx, cz); if (b.sube == null) b.sube = bq; b.sube += (bq - b.sube) * Math.min(1, dt * 0.6); // sube y baja despacio al entrar o salir del bosque
      b.p.position.set(b.x, Math.max(M.altura(cx, cz), M.nivelAgua ?? -99) + b.alto + b.sube * (5.5 + b.alto * 0.6) + Math.min(4, fuera * 0.08), b.z);
      b.p.rotation.z += b.giro * dt;
      const borde = Math.min(1, (b.x + FUERA) / 25, (M.ancho + FUERA - b.x) / 25, (b.z + FUERA) / 25, (M.alto + FUERA - b.z) / 25);
      const densa = 1 + 1.3 * Math.min(1, fuera / 25); // fuera del mapa, más espesa
      const valle = fuera ? 1 : 1 + Math.min(0.6, Math.max(-0.3, (this.hMedia - M.altura(cx, cz)) * 0.12)); // más espesa en lo hondo
      b.p.material.opacity = Math.min(0.95, b.op * densa * valle * (0.75 + 0.25 * Math.sin(this.t * 0.25 + b.fase)) * Math.max(0, borde));
      if (b.p.children[0]) b.p.children[0].rotation.z -= b.giro * dt * 1.7;
    }
  }
}
