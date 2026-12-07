// Vida de ambiente (solo visual): pajaritos que salen de los árboles o cruzan el cielo,
// peces diminutos bajo el agua y, muy de vez en cuando, una serpiente gigante que asoma un instante.
import * as THREE from 'three';

const AV = { cadaMin: 7, cadaMax: 16, vuela: 9 };     // bandadas
const SERP = { cadaMin: 35, cadaMax: 80, dura: 1.6 }; // serpiente marina
const N_PECES = 36;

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
    this.matAve = new THREE.MeshBasicMaterial({ color: 0x2a2622, side: THREE.DoubleSide });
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
  }

  prepararAgua() {
    const M = this.M, y = M.nivelAgua; this.hondo = []; this.muyHondo = [];
    if (y === undefined || y === null) return;
    for (let z = 2; z < M.alto - 2; z += 2) for (let x = 2; x < M.ancho - 2; x += 2) {
      if (M.tipoSuelo(x, z).lava) continue;
      const p = y - M.altura(x, z);
      if (p > 0.45) this.hondo.push([x, z]);
      if (p > 1.4) this.muyHondo.push([x, z]);
    }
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
    if (this.muyHondo.length > 6) { this.serpiente = this.crearSerpiente(); this.proxSerp = 12 + Math.random() * 25; }
  }

  crearSerpiente() {
    // anillos del cuerpo (medios toros) que asoman en fila, y la cabeza delante
    const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x2f6b55, roughness: 0.55, metalness: 0.1, flatShading: true });
    const vientre = new THREE.MeshStandardMaterial({ color: 0xb9a86a, roughness: 0.7, flatShading: true });
    this.anillos = [];
    for (let k = 0; k < 4; k++) {
      const r = 1.5 - k * 0.22, a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.42 - k * 0.05, 6, 14, Math.PI), mat);
      a.position.x = -k * 3.2; this.anillos.push(a); g.add(a);
    }
    const cab = new THREE.Group();
    const craneo = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.9, 6), mat); craneo.rotation.z = -Math.PI / 2; craneo.position.x = 0.7; cab.add(craneo);
    const mandibula = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.4, 5), vientre); mandibula.rotation.z = -Math.PI / 2 - 0.35; mandibula.position.set(0.5, -0.3, 0); cab.add(mandibula);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.7, 4), vientre); c.position.set(-0.1, 0.45, s * 0.25); c.rotation.z = 0.6; cab.add(c); }
    cab.position.set(2.2, 1.6, 0); this.cabeza = cab; g.add(cab);
    g.visible = false; this.grupo.add(g);
    return g;
  }

  salpicar(x, z, n = 14) { this.E.chispas(x, this.M.nivelAgua + 0.1, z, 0xdff3ff, n, 4, 0.45, 0.7); }

  // ---------------- cada fotograma ----------------
  actualizar(dt) {
    dt = Math.min(dt, 0.1); this.t += dt; this.uT.value = this.t;
    this.pajaros(dt); this.agua(dt);
  }

  pajaros(dt) {
    const M = this.M;
    if ((this.prox -= dt) <= 0) {
      this.prox = AV.cadaMin + Math.random() * (AV.cadaMax - AV.cadaMin);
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
      if (M.nivelAgua - M.altura(nx, nz) < 0.45) { b.a += Math.PI * (0.6 + Math.random() * 0.4); } else { b.x = nx; b.z = nz; } // no se acercan a la orilla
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
        this.serpiente.position.set(sp.x, M.nivelAgua - 1.6 + al * 1.55, sp.z);
        this.serpiente.position.x += Math.cos(sp.a) * u * 3; this.serpiente.position.z -= Math.sin(sp.a) * u * 3;
        this.anillos.forEach((r, k) => { r.position.y = Math.sin(this.t * 5 - k * 1.1) * 0.15; });
        this.cabeza.rotation.z = 0.25 + Math.sin(this.t * 7) * 0.12;
      }
    } else if ((this.proxSerp -= dt) <= 0) {
      this.proxSerp = SERP.cadaMin + Math.random() * (SERP.cadaMax - SERP.cadaMin);
      const [x, z] = this.muyHondo[Math.floor(Math.random() * this.muyHondo.length)], a = Math.random() * 6.28;
      this.serp = { x, z, a, t: 0 }; this.serpiente.rotation.y = a; this.serpiente.visible = true; this.salpicar(x, z, 18);
    }
  }
}
