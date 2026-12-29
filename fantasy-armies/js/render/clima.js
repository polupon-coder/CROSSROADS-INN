// Hora del día y tiempo atmosférico de cada batalla (solo visual): mañana, mediodía, atardecer
// o noche, y a veces lluvia, nieve o ceniza que cae. Se elige con la semilla de la partida y el
// tono del mapa; el mapa puede fijarlos con mapa.hora y mapa.tiempo.
import * as THREE from 'three';
import { elegirClima, rnd, esDesierto } from '../tiempo.js';
import { RIM_TROPAS } from './escena.js';
import { CIELO_AGUA } from '../terreno3d.js';

export const HORAS = {
  //            sol: color, intensidad, altura (0..1)   cielo/suelo del hemisferio, intensidad   exposición  niebla
  // sol cálido contra sombras frías (del cielo): las caras al sol y a la sombra se distinguen también por el color
  manana:    { sol: [0xffbe74, 3.5, 0.46],  hemi: [0x90b0f4, 0x5a4a36, 0.78], exp: 1.08, fondo: 0x1a1612 },
  dia:       { sol: [0xffd898, 3.7, 0.68],  hemi: [0x9cbcf4, 0x5a4c3a, 0.82], exp: 1.08, fondo: 0x0e0c0a },
  atardecer: { sol: [0xff7828, 3.9, 0.32],  hemi: [0x9a8cd0, 0x5a3826, 0.7],  exp: 1.1,  fondo: 0x1e140e },
  noche:     { sol: [0x7898ff, 1.8, 0.6],   hemi: [0x4460b8, 0x1e2038, 0.75], exp: 1.14, fondo: 0x070a14 },
};
export { elegirClima };
// luz propia de cada tipo de mapa, sobre la de la hora: [color, cuánto se mezcla]
const AMBIENTE = {
  normal:    { suelo: [0x55682e, 0.6] }, // el césped devuelve verde
  arena:     { sol: [0xffc880, 0.35], cielo: [0xffdcb0, 0.4], suelo: [0xb08048, 0.75], exp: 0.86 },
  nieve:     { sol: [0xe0eaff, 0.5], cielo: [0xc4d8ff, 0.6], suelo: [0x9cacc8, 0.7], exp: 0.9 },
  volcanico: { sol: [0xff8850, 0.45], cielo: [0xe8a890, 0.45], suelo: [0xb43410, 0.85] },
  ceniza:    { sol: [0xffa070, 0.45], cielo: [0xbcaea4, 0.55], suelo: [0x7a3a20, 0.75] },
  selva:     { sol: [0xfff0b0, 0.35], cielo: [0xc4e8b0, 0.55], suelo: [0x3a6422, 0.8] },
  bosque:    { sol: [0xfff0b8, 0.3], cielo: [0xcce8bc, 0.5], suelo: [0x426428, 0.75] },
  otono:     { sol: [0xffbc70, 0.45], cielo: [0xf0d0a8, 0.4], suelo: [0x8c4a1c, 0.75] },
  piedra:    { sol: [0xf2f0ea, 0.3], cielo: [0xd0dcec, 0.45], suelo: [0x6c6862, 0.6] },
};
// 1 con lluvia: las tropas se ven algo más oscuras y desaturadas (ver contrasteTropa en escena.js)
export const LLUVIA_TROPAS = { value: 0 };

// textura de copo / ascua: un pequeño triángulo facetado
let TEX = null;
function texCopo() {
  if (TEX) return TEX;
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(16, 3); x.lineTo(29, 27); x.lineTo(3, 25); x.closePath(); x.fill();
  x.fillStyle = 'rgba(200,210,230,1)'; x.beginPath(); x.moveTo(16, 3); x.lineTo(29, 27); x.lineTo(16, 18); x.closePath(); x.fill();
  TEX = new THREE.CanvasTexture(c); TEX.colorSpace = THREE.SRGBColorSpace; return TEX;
}

export class Clima {
  constructor(escena, semilla) {
    this.E = escena; const M = escena.mapa;
    const { hora, tiempo } = this.elegido = elegirClima(M, semilla);
    this.hora = hora; this.tiempo = tiempo;
    LLUVIA_TROPAS.value = tiempo === 'lluvia' ? 1 : 0;
    this.luz(hora, tiempo);
    escena.clima = this;
    escena.envK = { noche: 0.7, atardecer: 0.95, manana: 1, dia: 1 }[hora] * (tiempo === 'despejado' ? 1 : 0.95); // reflejo del cielo en las tropas
    if (tiempo !== 'despejado') this.precipitacion(tiempo);
    if (tiempo === 'lluvia') this.charcos(semilla);
    this.tRayo = 6 + Math.random() * 10;
  }

  luz(hora, tiempo) {
    const E = this.E, M = E.mapa, H = HORAS[hora];
    this.luzBase(hora, tiempo);
    // carácter de cada tipo de mapa: el sol y el cielo toman su color, y la luz que rebota del suelo el del terreno
    // (en el volcán sube rojiza desde la lava; en la nieve, fría y clara)
    const A = AMBIENTE[M.tono] || (esDesierto(M) ? AMBIENTE.arena : AMBIENTE.normal), hemi = E.escena.children.find(o => o.isHemisphereLight);
    if (A.sol) E.sol.color.lerp(new THREE.Color(A.sol[0]), A.sol[1]);
    if (hemi && A.cielo) hemi.color.lerp(new THREE.Color(A.cielo[0]), A.cielo[1]);
    if (hemi && A.suelo) hemi.groundColor.lerp(new THREE.Color(A.suelo[0]), A.suelo[1]);
    if (A.exp) E.renderer.toneMappingExposure *= A.exp;
    if (hemi) CIELO_AGUA.value.copy(hemi.color).multiplyScalar(hora === 'noche' ? 0.4 : 1);
    if (hemi) RIM_TROPAS.value.copy(hemi.color).multiplyScalar(hora === 'noche' ? 0.55 : tiempo === 'lluvia' ? 0.35 : hora === 'atardecer' ? 0.8 : 0.65); // contorno de las tropas: color del cielo
  }
  luzBase(hora, tiempo) {
    const E = this.E, M = E.mapa, H = HORAS[hora];
    const nublado = tiempo === 'lluvia' ? 0.62 : tiempo === 'nieve' ? 0.8 : tiempo === 'ceniza' ? 0.75 : 1;
    const sol = E.sol, hemi = E.escena.children.find(o => o.isHemisphereLight);
    sol.color.setHex(H.sol[0]); sol.intensity = H.sol[1] * nublado;
    if (tiempo === 'ceniza') sol.color.lerp(new THREE.Color(0xff9a6a), 0.35);
    if (tiempo === 'lluvia') { sol.intensity = H.sol[1] * 0.16; sol.color.lerp(new THREE.Color(0xc4ccd6), 0.75); } // cielo cubierto: sin sol, apenas una luz gris que no marca sombras
    // dirección: el sol bajo del atardecer da sombras largas
    const alt = H.sol[2], cx = M.ancho / 2, cz = M.alto / 2;
    const az = hora === 'atardecer' ? -2.3 : hora === 'manana' ? 2.6 : -2.1;
    const dist = 150, hor = Math.cos(alt * Math.PI / 2) * dist, ver = Math.max(35, Math.sin(alt * Math.PI / 2) * dist);
    sol.position.set(cx + Math.cos(az) * hor, ver, cz + Math.sin(az) * hor);
    sol.target.position.set(cx, 0, cz);
    if (hemi) {
      hemi.color.setHex(H.hemi[0]); hemi.groundColor.setHex(H.hemi[1]);
      hemi.intensity = H.hemi[2] * (tiempo === 'lluvia' ? 1.55 : nublado < 1 ? 1.08 : 1); // con lluvia, toda la luz llega difusa del cielo
      if (tiempo === 'lluvia') hemi.color.lerp(new THREE.Color(0xb0bccb), 0.5);
      this.hemi = hemi; this.hemiBase = hemi.intensity;
    }
    E.renderer.toneMappingExposure = H.exp * (nublado < 1 ? 1.04 : 1);
    const fondo = new THREE.Color(H.fondo);
    if (tiempo === 'lluvia') fondo.lerp(new THREE.Color(0x1c2128), 0.6);
    E.escena.background = fondo; E.escena.fog.color.copy(fondo);
  }

  precipitacion(tipo) {
    const E = this.E;
    this.tipo = tipo;
    const N = tipo === 'lluvia' ? 2600 : tipo === 'nieve' ? 1800 : 900;
    this.N = N; this.caja = 1; // se escala con la distancia de la cámara
    const pos = new Float32Array(N * (tipo === 'lluvia' ? 6 : 3));
    this.p = new Float32Array(N * 3); this.v = new Float32Array(N);
    for (let i = 0; i < N; i++) { this.p[i * 3] = Math.random() - 0.5; this.p[i * 3 + 1] = Math.random(); this.p[i * 3 + 2] = Math.random() - 0.5; this.v[i] = 0.75 + Math.random() * 0.5; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    let obj;
    if (tipo === 'lluvia') obj = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc8d6e8, transparent: true, opacity: 0.32, depthWrite: false, fog: false }));
    else obj = new THREE.Points(g, new THREE.PointsMaterial({ map: texCopo(), color: tipo === 'nieve' ? 0xffffff : 0xffa060, size: tipo === 'nieve' ? 1.1 : 0.8, transparent: true, opacity: tipo === 'nieve' ? 0.9 : 0.85, alphaTest: 0.2, depthWrite: false, fog: false, blending: tipo === 'ceniza' ? THREE.AdditiveBlending : THREE.NormalBlending }));
    obj.frustumCulled = false; obj.renderOrder = 6;
    this.obj = obj; E.escena.add(obj);
    this.viento = [(Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5];
  }

  // Charcos con reflejo sobre el suelo llano (se pisan sin efecto en el juego) y ondas de las gotas
  charcos(semilla) {
    const E = this.E, M = E.mapa, r = rnd((semilla || 3) * 7919 + 11);
    const pos = [], col = [], centros = [], borde = [], frag = [];
    const n = Math.round(M.ancho * M.alto / 260);
    for (let k = 0; k < n * 4 && centros.length < n; k++) {
      const x = 4 + r() * (M.ancho - 8), z = 4 + r() * (M.alto - 8), rad = 1.2 + r() * 2.8;
      const su = M.tipoSuelo(x, z);
      if (su.agua || su.lava || su.clave === 'roca' || !M.transitable(x, z) || M.enPuente(x, z)) continue;
      if (centros.some(c => Math.hypot(c.x - x, c.z - z) < c.r + rad + 3)) continue;
      let hmin = Infinity, hmax = -Infinity;
      for (let a = 0; a < 8; a++) for (const f of [0.5, 1]) { const h = M.altura(x + Math.cos(a * 0.785) * rad * f, z + Math.sin(a * 0.785) * rad * f); hmin = Math.min(hmin, h); hmax = Math.max(hmax, h); }
      const h0 = M.altura(x, z); hmin = Math.min(hmin, h0); hmax = Math.max(hmax, h0);
      if (hmax - hmin > 0.3 || hmin < (M.nivelAgua ?? -99) + 0.2) continue;
      // grupo de charquitos sueltos e irregulares en vez de una sola mancha
      const y = (hmin + hmax) / 2 + 0.06, nf = 7 + Math.floor(r() * 8);
      const tri = (A, B, C) => { pos.push(...A, ...C, ...B); const t = 0.7 + r() * 0.45; col.push(t * 0.9, t * 0.94, t, t * 0.9, t * 0.94, t, t * 0.9, t * 0.94, t); };
      for (let f = 0; f < nf; f++) {
        const ang = r() * 6.28, d = Math.sqrt(r()) * rad * 0.85, fx = x + Math.cos(ang) * d, fz = z + Math.sin(ang) * d;
        const fr = (0.3 + r() * 0.75) * (1 - d / rad * 0.45), lados = 5 + Math.floor(r() * 4), a0 = r() * 6.28, el = 0.45 + r() * 0.55, pts = [];
        for (let i = 0; i < lados; i++) { const a = a0 + i / lados * 6.283 + (r() - 0.5) * 0.7, rr = fr * (i % 2 ? 0.45 + r() * 0.35 : 0.8 + r() * 0.4), ca = Math.cos(a) * rr, sa = Math.sin(a) * rr * el;
          pts.push([fx + ca * Math.cos(a0) - sa * Math.sin(a0), fz + ca * Math.sin(a0) + sa * Math.cos(a0)]); }
        frag.push({ x: fx, z: fz, y, r: fr * 0.5 });
        const c0 = [fx + (r() - 0.5) * fr * 0.2, y + r() * 0.03, fz + (r() - 0.5) * fr * 0.2];
        const med = pts.map(([px, pz]) => { const k = 0.45 + (r() - 0.5) * 0.2; return [fx + (px - fx) * k, y + r() * 0.035, fz + (pz - fz) * k]; });
        const ext = pts.map(([px, pz]) => [px, y, pz]);
        for (let i = 0; i < lados; i++) { const i2 = (i + 1) % lados; tri(c0, med[i], med[i2]);
          if (i % 2) { tri(med[i], ext[i], ext[i2]); tri(med[i], ext[i2], med[i2]); } else { tri(med[i], ext[i], med[i2]); tri(med[i2], ext[i], ext[i2]); } }
        for (let i = 0; i < lados; i++) { const p = pts[i], q = pts[(i + 1) % lados];
          const k = 1.22, P = [fx + (p[0] - fx) * k, fz + (p[1] - fz) * k], Q = [fx + (q[0] - fx) * k, fz + (q[1] - fz) * k]; // borde de tierra mojada
          borde.push(p[0], y - 0.01, p[1], q[0], y - 0.01, q[1], Q[0], y - 0.01, Q[1], p[0], y - 0.01, p[1], Q[0], y - 0.01, Q[1], P[0], y - 0.01, P[1]); }
      }
      centros.push({ x, z, y, r: rad * 0.6 });
    }
    if (!centros.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: 0xc8dae8, vertexColors: true, flatShading: true, metalness: 0.7, roughness: 0.25, envMap: E.entornoTropas, envMapIntensity: 0.7, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const charcos = new THREE.Mesh(g, mat); charcos.renderOrder = 1; charcos.receiveShadow = true; E.escena.add(charcos);
    const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(borde, 3));
    const mojado = new THREE.Mesh(gb, new THREE.MeshBasicMaterial({ color: 0x1a160f, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    mojado.renderOrder = 0; E.escena.add(mojado);
    // ondas: anillos que se abren donde caen las gotas
    const NO = Math.min(160, frag.length * 2);
    const ondas = new THREE.InstancedMesh(new THREE.RingGeometry(0.8, 1, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe4eef8, transparent: true, opacity: 0.14, depthWrite: false, fog: false }), NO);
    ondas.frustumCulled = false; ondas.renderOrder = 2; E.escena.add(ondas);
    this.ch = { centros: frag, ondas, vida: Array.from({ length: NO }, () => ({ t: Math.random(), c: null, x: 0, z: 0 })), m: new THREE.Matrix4() };
  }
  animarCharcos(dt) {
    const C = this.ch; if (!C) return;
    C.vida.forEach((o, i) => {
      o.t += dt * 1.6;
      if (o.t >= 1 || !o.c) { o.t = 0; o.c = C.centros[(Math.random() * C.centros.length) | 0]; const a = Math.random() * 6.28, d = Math.random() * o.c.r; o.x = o.c.x + Math.cos(a) * d; o.z = o.c.z + Math.sin(a) * d; }
      const s = 0.05 + o.t * 0.3; C.m.makeScale(s, 1, s).setPosition(o.x, o.c.y + 0.02, o.z); C.ondas.setMatrixAt(i, C.m);
    });
    C.ondas.instanceMatrix.needsUpdate = true;
  }

  // centro: punto del suelo al que mira la cámara; dist: distancia de la cámara
  actualizar(dt, centro, dist) {
    dt = Math.min(dt, 0.1);
    this.animarCharcos(dt);
    // relámpagos en noches de lluvia (y algún día de tormenta)
    if (this.tipo === 'lluvia' && this.hemi) {
      this.tRayo -= dt;
      if (this.tRayo <= 0) { this.flash = 0.35; this.tRayo = 7 + Math.random() * 14; }
      if (this.flash > 0) { this.flash -= dt; const k = this.flash > 0.22 || (this.flash > 0.08 && this.flash < 0.14) ? 1.9 : 0; this.hemi.intensity = this.hemiBase * (1 + k); }
      else this.hemi.intensity = this.hemiBase;
    }
    if (!this.obj || !centro) return;
    const W = Math.max(60, dist * 0.9), Hh = Math.max(30, dist * 0.45), y0 = this.E.mapa.altura(Math.min(Math.max(centro.x, 0), this.E.mapa.ancho), Math.min(Math.max(centro.z, 0), this.E.mapa.alto)) - 2;
    const p = this.p, a = this.obj.geometry.attributes.position.array, N = this.N;
    const vy = this.tipo === 'lluvia' ? 1.1 : this.tipo === 'nieve' ? 0.09 : 0.06; // fracción de la altura de la caja por segundo
    const t = (this._t = (this._t || 0) + dt);
    const largo = Math.max(1.2, dist * 0.012);
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      p[k + 1] -= vy * this.v[i] * dt * (this.tipo === 'lluvia' ? 1 : 30 / Hh * 1.6);
      p[k] += (this.viento[0] * (this.tipo === 'lluvia' ? 0.08 : 0.03) + (this.tipo !== 'lluvia' ? Math.sin(t * 1.3 + i) * 0.004 : 0)) * dt * 10;
      p[k + 2] += this.viento[1] * (this.tipo === 'lluvia' ? 0.08 : 0.03) * dt * 10;
      if (p[k + 1] < 0) { p[k + 1] += 1; p[k] = Math.random() - 0.5; p[k + 2] = Math.random() - 0.5; }
      if (p[k] < -0.5) p[k] += 1; else if (p[k] > 0.5) p[k] -= 1;
      if (p[k + 2] < -0.5) p[k + 2] += 1; else if (p[k + 2] > 0.5) p[k + 2] -= 1;
      const x = centro.x + p[k] * W, y = y0 + p[k + 1] * Hh, z = centro.z + p[k + 2] * W;
      if (this.tipo === 'lluvia') {
        const j = i * 6; a[j] = x; a[j + 1] = y; a[j + 2] = z;
        a[j + 3] = x - this.viento[0] * largo * 0.3; a[j + 4] = y + largo; a[j + 5] = z - this.viento[1] * largo * 0.3;
      } else { a[k] = x; a[k + 1] = y; a[k + 2] = z; }
    }
    if (this.tipo !== 'lluvia') this.obj.material.size = (this.tipo === 'nieve' ? 1.1 : 0.8) * Math.max(1, dist / 110);
    this.obj.geometry.attributes.position.needsUpdate = true;
  }
}
