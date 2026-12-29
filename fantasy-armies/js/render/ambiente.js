// Detalles de ambiente y de batalla (solo visual):
//  · halos de luz que laten sobre los cristales y la lava (brillan por sí mismos)
//  · polvo que levantan las tropas al marchar por arena, tierra o nieve, y huellas en la nieve
//  · ráfagas de esquirlas triangulares al caer un soldado, al chocar una carga y en los impactos
// Todo en pocas mallas instanciadas (una llamada de dibujo por tipo), con triángulos: el mismo estilo facetado.
import * as THREE from 'three';
import { texSuave } from './suave.js';

let TEXH = null;
function texHalo() { // halo facetado: anillos poligonales de alfa decreciente (sin degradado suave)
  if (TEXH) return TEXH;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  for (let k = 5; k >= 1; k--) {
    x.fillStyle = `rgba(255,255,255,${0.12 + (5 - k) * 0.16})`; x.beginPath();
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + k * 0.4, r = k * 6 * (0.9 + 0.1 * Math.sin(i * 3.1 + k)); x[i ? 'lineTo' : 'moveTo'](32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
    x.closePath(); x.fill();
  }
  TEXH = new THREE.CanvasTexture(c); TEXH.colorSpace = THREE.SRGBColorSpace; return TEXH;
}

export class Ambiente {
  constructor(E) {
    this.E = E; this.M = E.mapa; this.t = 0;
    this.halos();
    // partículas: triángulos instanciados que se reciclan (polvo opaco y esquirlas)
    const N = this.N = 420, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.6, 0, -0.52, -0.3, 0, 0.52, -0.3, 0], 3));
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
    this.im = new THREE.InstancedMesh(g, this.mat, N); this.im.frustumCulled = false; this.im.renderOrder = 4;
    this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.im.setColorAt(0, new THREE.Color()); this.im.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.p = Array.from({ length: N }, () => ({ vida: 0 })); this.sig = 0; this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3();
    for (let i = 0; i < N; i++) this.im.setMatrixAt(i, this.m4.makeScale(0, 0, 0));
    E.escena.add(this.im);
    this.tPolvo = 0;
    // polvo: manchas suaves (cuadrados con textura difusa) mirando a la cámara, en su propio grupo
    const NS = this.NS = 260;
    this.matS = new THREE.MeshBasicMaterial({ map: texSuave(2), color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
    this.imS = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.6, 1.6), this.matS, NS); this.imS.frustumCulled = false; this.imS.renderOrder = 4;
    this.imS.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.imS.setColorAt(0, new THREE.Color()); this.imS.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.pS = Array.from({ length: NS }, () => ({ vida: 0 })); this.sigS = 0;
    for (let i = 0; i < NS; i++) this.imS.setMatrixAt(i, this.m4.makeScale(0, 0, 0));
    E.escena.add(this.imS); this.qz = new THREE.Quaternion(); this.Z = new THREE.Vector3(0, 0, 1);
  }

  // ---- halos de cristales y lava ----
  halos() {
    const M = this.M, pos = [], col = [], fase = [];
    const lila = new THREE.Color(0xb070ff), naranja = new THREE.Color(0xff7a2a);
    for (const o of M.objetos || []) if (/cristal/.test(o.t)) { const s = o.s || 1; pos.push(o.x, M.altura(o.x, o.z) + 2.2 * s, o.z); col.push(lila.r, lila.g, lila.b); fase.push(Math.random() * 6.28, Math.min(6, 4 * s)); }
    if (!M.lavaSutil) for (let z = 2; z < M.alto; z += 5) for (let x = 2; x < M.ancho; x += 5) { // sobre la lava, cada pocos metros
      const qx = x + (Math.random() - 0.5) * 3, qz = z + (Math.random() - 0.5) * 3, su = M.tipoSuelo(qx, qz);
      if (su && su.lava) { pos.push(qx, M.altura(qx, qz) + 0.8, qz); col.push(naranja.r, naranja.g, naranja.b); fase.push(Math.random() * 6.28, 6 + Math.random() * 4); }
    }
    if (!pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aFase', new THREE.Float32BufferAttribute(fase, 2));
    this.uT = { value: 0 }; this.uEsc = { value: 300 };
    const mat = new THREE.ShaderMaterial({
      uniforms: { uT: this.uT, uEsc: this.uEsc, map: { value: texHalo() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
      vertexShader: `attribute vec2 aFase; uniform float uT, uEsc; varying vec3 vCol; varying float vA;
void main() { vCol = color; vA = 0.55 + 0.45 * sin(uT * (0.9 + fract(aFase.x) * 0.8) + aFase.x); // laten despacio, cada uno a su ritmo
  vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aFase.y * uEsc / -mv.z; }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vCol; varying float vA;
void main() { float a = texture2D(map, gl_PointCoord).a; gl_FragColor = vec4(vCol * a * vA * 0.38, 1.0); }`,
    });
    this.puntos = new THREE.Points(g, mat); this.puntos.frustumCulled = false; this.puntos.renderOrder = 6;
    this.E.escena.add(this.puntos);
  }

  // ---- partículas ----
  emitir(x, y, z, color, vx, vy, vz, tam, dur, grav = 0, giro = 4, crece = 0, suave = false) {
    const P = suave ? this.pS : this.p, N = suave ? this.NS : this.N, i = suave ? this.sigS : this.sig, p = P[i];
    if (suave) this.sigS = (i + 1) % N; else this.sig = (i + 1) % N;
    Object.assign(p, { x, y, z, vx, vy, vz, tam, dur, vida: dur, grav, giro: (Math.random() - 0.5) * giro, a0: Math.random() * 6.28, b0: Math.random() * 6.28, crece });
    (suave ? this.imS : this.im).setColorAt(i, color);
  }
  // esquirlas que saltan (muerte, choque de carga, impacto)
  rafaga(x, y, z, color, n = 10, vel = 4, tam = 0.22) {
    const c = new THREE.Color(color);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.28, e = 0.4 + Math.random() * 0.6, cc = c.clone().multiplyScalar(0.7 + Math.random() * 0.5);
      this.emitir(x, y, z, cc, Math.cos(a) * vel * e, vel * (0.5 + Math.random() * 0.7), Math.sin(a) * vel * e, tam * (0.6 + Math.random() * 0.8), 0.5 + Math.random() * 0.4, 14, 14);
    }
  }
  // nube de polvo que se abre a ras de suelo
  polvo(x, y, z, color, n = 3, tam = 0.5) {
    const c = new THREE.Color(color);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.28, v = 0.4 + Math.random() * 0.8;
      this.emitir(x + (Math.random() - 0.5) * 0.6, y + 0.15, z + (Math.random() - 0.5) * 0.6, c.clone().multiplyScalar(0.85 + Math.random() * 0.3), Math.cos(a) * v, 0.35 + Math.random() * 0.4, Math.sin(a) * v, tam, 0.9 + Math.random() * 0.6, -0.15, 1.5, 1.6, true);
    }
  }
  colorSuelo(x, z) { // polvo del color del suelo; nada sobre hierba, agua o lava
    const su = this.M.tipoSuelo(x, z); if (!su || su.agua || su.lava) return null;
    const T = this.M.tono, k = su.clave || '';
    if (T === 'nieve') return 0xeef2fa;
    if (T === 'volcanico' || T === 'ceniza') return 0x4a3a34;
    if (k === 'pantano' || ((k === 'prado' || k === 'bosque') && T !== 'arena')) return null; // la hierba no levanta polvo
    if (T === 'arena') return 0xd8c49a;
    if (k === 'roca' || k === 'piedra') return 0xa49c90;
    return k === 'camino' ? 0xc4aa7e : 0xa48a68; // tierra
  }

  actualizar(dt, mundo) {
    dt = Math.min(dt, 0.1); this.t += dt;
    if (this.uT) { this.uT.value = this.t; this.uEsc.value = this.E.lienzo.height * 0.6; }
    // polvo al marchar: unos pocos soldados de cada tropa en movimiento, cada poco tiempo (cuesta casi nada)
    if (mundo && (this.tPolvo -= dt) <= 0) {
      this.tPolvo = 0.12;
      for (const f of mundo.formaciones) {
        if (!f.viva || f.fija) continue; const rapido = f.cat === 'caballeria' || f.cat === 'colosos' || f.cat === 'artilleria';
        for (let k = 0; k < (rapido ? 2 : 1); k++) {
          const m = f.miembros[(Math.random() * f.miembros.length) | 0]; if (!m || !m.vivo || (m.rapidez || 0) < 1.2) continue;
          if (Math.random() > (rapido ? 0.9 : 0.45)) continue;
          const c = this.colorSuelo(m.x, m.z); if (c == null) continue;
          this.polvo(m.x, m.y, m.z, c, rapido ? 2 : 1, rapido ? 0.7 : 0.45);
        }
      }
    }
    // animar
    const { m4, q, e, v, s } = this; let usado = false;
    for (let i = 0; i < this.N; i++) {
      const p = this.p[i]; if (p.vida <= 0) { if (p.vivo) { p.vivo = false; this.im.setMatrixAt(i, m4.makeScale(0, 0, 0)); usado = true; } continue; }
      p.vivo = true; usado = true; p.vida -= dt;
      p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2;
      const suelo = this.M.altura(p.x, p.z); if (p.y < suelo + 0.05) { p.y = suelo + 0.05; p.vy *= -0.25; p.vx *= 0.6; p.vz *= 0.6; }
      const u = 1 - p.vida / p.dur, k = p.tam * (p.crece ? (1 + u * p.crece) * Math.min(1, (1 - u) / 0.4) : 1 - u * 0.6);
      e.set(p.a0 + p.giro * u, p.b0 + p.giro * u * 0.7, 0); q.setFromEuler(e);
      m4.compose(v.set(p.x, p.y, p.z), q, s.set(k, k, k)); this.im.setMatrixAt(i, m4);
    }
    if (usado) { this.im.instanceMatrix.needsUpdate = true; if (this.im.instanceColor) this.im.instanceColor.needsUpdate = true; }
    // polvo suave: sube y se abre mirando siempre a la cámara
    let usS = false; const qc = this.E.camara.quaternion;
    for (let i = 0; i < this.NS; i++) {
      const p = this.pS[i]; if (p.vida <= 0) { if (p.vivo) { p.vivo = false; this.imS.setMatrixAt(i, m4.makeScale(0, 0, 0)); usS = true; } continue; }
      p.vivo = true; usS = true; p.vida -= dt;
      p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2;
      const u = 1 - p.vida / p.dur, k = p.tam * (1 + u * (p.crece || 1.2)) * Math.min(1, u * 6, (1 - u) / 0.45);
      q.copy(qc).multiply(this.qz.setFromAxisAngle(this.Z, p.a0 + p.giro * u * 0.3));
      m4.compose(v.set(p.x, p.y, p.z), q, s.set(k, k, k)); this.imS.setMatrixAt(i, m4);
    }
    if (usS) { this.imS.instanceMatrix.needsUpdate = true; this.imS.instanceColor.needsUpdate = true; }
  }
}
