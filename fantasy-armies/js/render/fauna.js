// Vida de ambiente (solo visual): pajaritos que salen de los árboles o cruzan el cielo,
// peces diminutos bajo el agua, muy de vez en cuando una serpiente gigante que asoma un instante,
// y animalillos por el suelo (ratones, arañas, liebres, lagartijas). Todo según el tipo de mapa.
import { esDesierto } from '../tiempo.js';
import * as THREE from 'three';

const AV = { cadaMin: 7, cadaMax: 16, vuela: 9 };     // bandadas
const SERP = { cadaMin: 35, cadaMax: 80, dura: 1.6 }; // serpiente marina
const N_PECES = 36;
// por tono del mapa: frecuencia y color de los pájaros, y qué animalillos corretean por el suelo
const PERFIL = {
  normal:    { aves: 1,   ave: 0x2a2622, bichos: ['liebre', 'raton', 'raton', 'arana'] },
  bosque:    { aves: 1.5, ave: 0x2a2622, bichos: ['liebre', 'raton', 'arana', 'arana'] },
  otono:     { aves: 1.5, ave: 0x3a2618, bichos: ['liebre', 'raton', 'arana'] },
  selva:     { aves: 1.8, ave: 0x1f3a22, bichos: ['lagartija', 'arana', 'arana', 'raton'] },
  nieve:     { aves: 0.6, ave: 0x18181c, bichos: ['liebreNieve', 'liebreNieve', 'raton'] },
  volcanico: { aves: 0.5, ave: 0x141010, bichos: ['salamandra', 'salamandra', 'salamandra', 'arana', 'raton', 'escarabajo', 'escarabajo'] },
  arena:     { aves: 0.6, ave: 0x3a2c22, bichos: ['lagartija', 'lagartija', 'arana', 'raton'] },
  piedra:    { aves: 0.7, ave: 0x26262a, bichos: ['raton', 'arana', 'lagartija'] },
};
const BICHO = { // vel (m/s), salta: brincos de liebre, color
  raton:       { vel: 3.2, tam: 1,   color: 0x6b6058 },
  arana:       { vel: 1.8, tam: 1,   color: 0x1c1a18 },
  liebre:      { vel: 6.5, tam: 1,   color: 0x8a6a48, salta: true },
  liebreNieve: { vel: 6.5, tam: 1,   color: 0xe6e8ee, salta: true },
  lagartija:   { vel: 3.8, tam: 1,   color: 0x5f7a3a },
  salamandra:  { vel: 3.4, tam: 1.3, color: 0xe2581a, brilla: 0x9a2a04 }, // de las tierras volcánicas: se ve sobre la ceniza
  escarabajo:  { vel: 1.5, tam: 1.4, color: 0xd08a1c, brilla: 0x5a2a00 },
};

export class Fauna {
  constructor(escena) {
    this.E = escena; this.M = escena.mapa; this.grupo = new THREE.Group(); escena.escena.add(this.grupo);
    this.t = 0; this.bandadas = []; this.prox = 3 + Math.random() * 4;
    this.arboles = (this.M.objetos || []).filter(o => /^arbol|^casa_arbol|^planta_palmera/.test(o.t));
    // pájaro: dos alas triangulares que baten (se anima por vértices en la GPU)
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.18, 0, 0, -0.14, -0.55, 0, -0.02, 0, 0, 0.18, 0.55, 0, -0.02, 0, 0, -0.14], 3));
    g.setAttribute('ala', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 0], 1));
    g.computeVertexNormals();
    this.perfil = PERFIL[this.M.tono] || PERFIL.normal;
    this.bichos = []; this.proxBicho = 0.5 + Math.random();
    this.matAve = new THREE.MeshBasicMaterial({ color: this.perfil.ave, side: THREE.DoubleSide });
    this.matAve.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float ala;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  float fase = instanceMatrix[3].x * 3.1 + instanceMatrix[3].z * 1.7;
#else
  float fase = 0.0;
#endif
  transformed.y += ala * sin(fase + ${'uT'} * 22.0) * 0.4;`)
        .replace('#include <common>', '#include <common>\nuniform float uT;');
      sh.uniforms.uT = this.uT;
    };
    this.uT = { value: 0 };
    this.aves = new THREE.InstancedMesh(g, this.matAve, 60); this.aves.count = 0; this.aves.frustumCulled = false; this.grupo.add(this.aves);
    this.prepararAgua();
    // mar grande (archipiélago): gaviotas blancas
    if (this.hondo.length > (this.M.ancho * this.M.alto / 4) * 0.12) this.matAve.color.set(0xf2f2ee);
  }

  prepararAgua() {
    const M = this.M, y = M.nivelAgua; this.hondo = []; this.muyHondo = [];
    if (y === undefined || y === null) return;
    for (let z = 2; z < M.alto - 2; z += 2) for (let x = 2; x < M.ancho - 2; x += 2) {
      if (M.tipoSuelo(x, z).lava) continue;
      const p = y - M.altura(x, z);
      if (p > 0.12) this.hondo.push([x, z, p]);
      if (p > 1.4) this.muyHondo.push([x, z]);
    }
    // los peces prefieren lo hondo, pero si el agua es somera también nadan por ella
    const hondos = this.hondo.filter(c => c[2] > 0.45); this.umbralPez = hondos.length > 8 ? 0.45 : 0.12; if (hondos.length > 8) this.hondo = hondos;
    if (!this.hondo.length) return;
    // peces: siluetas diminutas oscuras justo bajo la superficie, en grupitos
    const pg = new THREE.ConeGeometry(0.09, 0.42, 4); pg.rotateX(Math.PI / 2);
    this.peces = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0x1b3a4a, transparent: true, opacity: 0.55, depthWrite: false }), N_PECES);
    this.peces.renderOrder = 1; this.peces.frustumCulled = false; this.grupo.add(this.peces);
    this.bancos = [];
    for (let k = 0; k < N_PECES; k += 6) {
      const [x, z] = this.hondo[Math.floor(Math.random() * this.hondo.length)];
      this.bancos.push({ x, z, a: Math.random() * 6.28, v: 0.6 + Math.random() * 0.6, giro: (Math.random() - 0.5) * 0.8 });
    }
    if (this.muyHondo.length > 6 && M.tono !== 'arena' && !esDesierto(M)) { this.serpiente = this.crearSerpiente(); this.proxSerp = 12 + Math.random() * 25; }
  }

  crearSerpiente() {
    // solo el lomo asomando: un arco grande y otro pequeño detrás, separado (verde por encima, vientre amarillo por dentro)
    const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1, flatShading: true });
    const verde = new THREE.Color(0x2f6b55), amarillo = new THREE.Color(0xd8c25a);
    const arco = (r, tubo) => {
      const geo = new THREE.TorusGeometry(r, tubo, 8, 18, Math.PI), pos = geo.attributes.position, col = [];
      for (let i = 0; i < pos.count; i++) { const c = Math.hypot(pos.getX(i), pos.getY(i)) < r - tubo * 0.2 ? amarillo : verde; col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return new THREE.Mesh(geo, mat);
    };
    this.anillos = [arco(1.6, 0.45), arco(0.95, 0.32)];
    this.anillos[1].position.x = -4.2; // el pequeño, detrás y separado
    for (const r of this.anillos) g.add(r);
    g.visible = false; this.grupo.add(g);
    return g;
  }

  salpicar(x, z, n = 14) { this.E.chispas(x, this.M.nivelAgua + 0.1, z, 0xdff3ff, n, 4, 0.45, 0.7); }

  // ---------------- cada fotograma ----------------
  actualizar(dt, mundo) {
    dt = Math.min(dt, 0.1); this.t += dt; this.uT.value = this.t;
    this.pajaros(dt); this.agua(dt); this.suelo(dt, mundo);
  }

  // ---------------- animalillos de suelo ----------------
  crearBicho(tipo) {
    const d = BICHO[tipo], g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: d.color, emissive: d.brilla || 0, roughness: 0.9, flatShading: true });
    const esf = (rx, ry, rz, x, y, z, m = mat) => { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 4), m); e.scale.set(rx, ry, rz); e.position.set(x, y, z); g.add(e); return e; };
    const caja = (sx, sy, sz, x, y, z, ry = 0, rz = 0, m = mat) => { const c = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); c.position.set(x, y, z); c.rotation.set(0, ry, rz); g.add(c); return c; };
    if (tipo === 'raton') { esf(0.09, 0.07, 0.15, 0, 0.07, 0); esf(0.06, 0.055, 0.07, 0, 0.09, 0.15); caja(0.015, 0.015, 0.22, 0, 0.05, -0.24); }
    else if (tipo === 'arana') {
      esf(0.07, 0.05, 0.07, 0, 0.07, 0.05); esf(0.1, 0.08, 0.12, 0, 0.09, -0.11);
      for (let k = 0; k < 4; k++) for (const sx of [-1, 1]) caja(0.2, 0.012, 0.012, sx * 0.12, 0.05, 0.1 - k * 0.06, sx * (0.5 - k * 0.33), sx * -0.4);
    } else if (tipo === 'lagartija' || tipo === 'salamandra') { esf(0.06, 0.035, 0.18, 0, 0.04, 0); esf(0.045, 0.03, 0.06, 0, 0.045, 0.2); const c = caja(0.03, 0.02, 0.3, 0, 0.035, -0.32); c.rotation.y = 0.15;
      for (const sx of [-1, 1]) for (const zz of [0.1, -0.1]) caja(0.12, 0.015, 0.02, sx * 0.08, 0.025, zz, 0, 0); }
    else if (tipo === 'escarabajo') { // caparazón brillante, cabeza oscura y seis patitas
      const os = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.8, flatShading: true });
      esf(0.1, 0.07, 0.13, 0, 0.07, 0); esf(0.05, 0.04, 0.045, 0, 0.06, 0.14, os); caja(0.006, 0.03, 0.24, 0, 0.13, 0, 0, 0, os);
      for (let k = 0; k < 3; k++) for (const sx of [-1, 1]) caja(0.13, 0.012, 0.012, sx * 0.1, 0.03, 0.07 - k * 0.07, sx * (0.4 - k * 0.4), sx * -0.3, os);
    }
    else { // liebre
      esf(0.16, 0.15, 0.26, 0, 0.2, 0); esf(0.1, 0.1, 0.12, 0, 0.32, 0.22);
      for (const sx of [-1, 1]) caja(0.04, 0.22, 0.07, sx * 0.045, 0.48, 0.18, 0, sx * -0.12);
      esf(0.06, 0.06, 0.06, 0, 0.22, -0.26, new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.9 })); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }

  suelo(dt, mundo) {
    const M = this.M, P = this.perfil;
    const lejosTropas = (x, z) => !mundo || !mundo.formaciones.some(f => f.viva && f.centro && Math.hypot(f.centro.x - x, f.centro.z - z) < 10);
    if ((this.proxBicho -= dt) <= 0 && this.bichos.length < 28) {
      this.proxBicho = 0.4 + Math.random() * 0.85;
      for (let intento = 0; intento < 12; intento++) {
        const x = 6 + Math.random() * (M.ancho - 12), z = 6 + Math.random() * (M.alto - 12);
        if (!M.transitable(x, z) || M.tipoSuelo(x, z).agua || !lejosTropas(x, z)) continue;
        const tipo = P.bichos[Math.floor(Math.random() * P.bichos.length)], d = BICHO[tipo];
        const g = this.crearBicho(tipo); this.grupo.add(g);
        this.bichos.push({ g, d, x, z, a: Math.random() * 6.28, t: 0, dura: 3 + Math.random() * 4, para: 0, salto: 0 });
        break;
      }
    }
    this.bichos = this.bichos.filter(b => {
      b.t += dt;
      if (b.t > b.dura || !lejosTropas(b.x, b.z) && b.t > 0.5) { this.grupo.remove(b.g); b.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return false; }
      // corretea a tramos: corre, se para un instante, cambia de rumbo
      if (b.para > 0) b.para -= dt;
      else {
        if (Math.random() < dt * 0.9) { b.para = 0.2 + Math.random() * 0.6; b.a += (Math.random() - 0.5) * 2.2; }
        const nx = b.x + Math.sin(b.a) * b.d.vel * dt, nz = b.z + Math.cos(b.a) * b.d.vel * dt;
        if (M.transitable(nx, nz) && !M.tipoSuelo(nx, nz).agua) { b.x = nx; b.z = nz; b.salto += dt * b.d.vel * 1.6; } else b.a += 2 + Math.random();
      }
      const ap = Math.min(1, b.t * 4, (b.dura - b.t) * 4); // aparece y se esconde (madriguera)
      const sy = b.d.salta && b.para <= 0 ? Math.abs(Math.sin(b.salto)) * 0.35 : 0;
      b.g.position.set(b.x, M.alturaPaso(b.x, b.z) + sy, b.z); b.g.rotation.y = b.a; b.g.scale.setScalar(Math.max(0.001, ap));
      return true;
    });
  }

  pajaros(dt) {
    const M = this.M;
    if ((this.prox -= dt) <= 0) {
      this.prox = (AV.cadaMin + Math.random() * (AV.cadaMax - AV.cadaMin)) / this.perfil.aves;
      const n = 3 + Math.floor(Math.random() * 5), a = Math.random() * 6.28, dir = [Math.cos(a), Math.sin(a)];
      let x, z, y;
      if (this.arboles.length && Math.random() < 0.7) { const o = this.arboles[Math.floor(Math.random() * this.arboles.length)]; x = o.x; z = o.z; y = M.altura(x, z) + 5 * (o.s || 1); } // salen de un árbol
      else { x = M.ancho / 2 - dir[0] * M.ancho * 0.7; z = M.alto / 2 - dir[1] * M.alto * 0.7; y = 18 + Math.random() * 8; } // cruzan el cielo
      const aves = [];
      for (let k = 0; k < n; k++) aves.push({ dx: (Math.random() - 0.5) * 2.5, dz: (Math.random() - 0.5) * 2.5, dy: Math.random() * 1.2, ret: Math.random() * 0.5 });
      this.bandadas.push({ x, z, y, dir, t: 0, aves, sube: y < 15, vel: 9 + Math.random() * 4, dura: y < 15 ? AV.vuela : 16 });
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    let i = 0;
    this.bandadas = this.bandadas.filter(b => {
      b.t += dt; if (b.t > b.dura) return false;
      for (const a of b.aves) {
        const tt = Math.max(0, b.t - a.ret), d = tt * b.vel, alza = b.sube ? Math.min(14, tt * 4 - tt * tt * 0.12) : 0;
        p.set(b.x + b.dir[0] * d + a.dx + Math.sin(tt * 2 + a.dx) * 0.4, b.y + alza + a.dy + Math.sin(tt * 3 + a.dz) * 0.3, b.z + b.dir[1] * d + a.dz);
        e.set(0, Math.atan2(b.dir[0], b.dir[1]), 0); q.setFromEuler(e);
        const k = Math.min(1, tt * 3) * Math.min(1, (b.dura - b.t) * 0.8); s.setScalar(0.9 * k + 0.001);
        if (i < 60) this.aves.setMatrixAt(i++, m4.compose(p, q, s));
      }
      return true;
    });
    this.aves.count = i; this.aves.instanceMatrix.needsUpdate = true;
  }

  agua(dt) {
    if (!this.peces) return;
    const M = this.M, y = M.nivelAgua - 0.18, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    let i = 0;
    for (const b of this.bancos) {
      b.a += b.giro * dt + Math.sin(this.t * 0.7 + b.x) * 0.4 * dt;
      const nx = b.x + Math.sin(b.a) * b.v * dt, nz = b.z + Math.cos(b.a) * b.v * dt;
      if (M.nivelAgua - M.altura(nx, nz) < this.umbralPez) { b.a += Math.PI * (0.6 + Math.random() * 0.4); } else { b.x = nx; b.z = nz; } // no se acercan a la orilla
      for (let k = 0; k < 6 && i < N_PECES; k++) {
        const ox = Math.sin(k * 2.4 + this.t * 0.9) * 0.9 + (k % 3 - 1) * 0.5, oz = Math.cos(k * 1.7 + this.t * 0.8) * 0.9;
        p.set(b.x + ox, y, b.z + oz); e.set(0, b.a + Math.sin(this.t * 6 + k) * 0.25, 0); q.setFromEuler(e);
        this.peces.setMatrixAt(i++, m4.compose(p, q, s));
      }
    }
    this.peces.instanceMatrix.needsUpdate = true;
    if (!this.serpiente) return;
    if (this.serp) {
      const sp = this.serp; sp.t += dt; const u = sp.t / SERP.dura;
      if (u >= 1) { this.serpiente.visible = false; this.serp = null; this.salpicar(sp.x, sp.z, 10); }
      else {
        const al = Math.sin(Math.PI * u); // asoma y se hunde
        this.serpiente.position.set(sp.x, M.nivelAgua - 1.7 + al * 1.6, sp.z);
        this.serpiente.position.x += Math.cos(sp.a) * u * 3; this.serpiente.position.z -= Math.sin(sp.a) * u * 3;
        this.anillos.forEach((r, k) => { r.position.y = Math.sin(this.t * 5 - k * 1.1) * 0.15; });
      }
    } else if ((this.proxSerp -= dt) <= 0) {
      this.proxSerp = SERP.cadaMin + Math.random() * (SERP.cadaMax - SERP.cadaMin);
      const [x, z] = this.muyHondo[Math.floor(Math.random() * this.muyHondo.length)], a = Math.random() * 6.28;
      this.serp = { x, z, a, t: 0 }; this.serpiente.rotation.y = a; this.serpiente.visible = true; this.salpicar(x, z, 18);
    }
  }
}
