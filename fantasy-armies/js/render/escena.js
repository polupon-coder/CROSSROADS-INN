// Escena 3D de la batalla: terreno, tropas (mallas instanciadas), proyectiles, efectos,
// banderas, bases, círculos de influencia y previsualización de órdenes.
import * as THREE from 'three';
import { Terreno3D } from '../terreno3d.js';
import { modelo, textura } from '../activos.js';
import { modeloDe, alturaModelo, RAZA } from '../datos.js';

const COLOR_EQUIPO = [new THREE.Color(0x4aa3ff), new THREE.Color(0xff4a3d)];
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Vector3(), tmpP = new THREE.Vector3(), EJE_Y = new THREE.Vector3(0, 1, 0), EJE_X = new THREE.Vector3(1, 0, 0);
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);

export class Escena {
  constructor(contenedor, mapa) {
    this.mapa = mapa;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    contenedor.appendChild(r.domElement);
    this.lienzo = r.domElement;
    const e = this.escena = new THREE.Scene();
    e.background = new THREE.Color(0x26331f);
    e.fog = new THREE.Fog(0x26331f, 600, 2000);
    this.camara = new THREE.PerspectiveCamera(18, 1, 2, 4000); // focal larga: aspecto axonométrico
    e.add(new THREE.HemisphereLight(0xdfeeff, 0x5a5040, 1.3));
    const sol = this.sol = new THREE.DirectionalLight(0xfff1d6, 2.6);
    const R = Math.max(mapa.ancho, mapa.alto) * 0.62;
    sol.position.set(mapa.ancho / 2 - 120, 110, mapa.alto / 2 + 70);
    sol.target.position.set(mapa.ancho / 2, 0, mapa.alto / 2);
    sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
    Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 400 });
    sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.6;
    e.add(sol); e.add(sol.target);
    this.terreno = new Terreno3D(mapa, e);
    this.grupoUnidades = new THREE.Group(); e.add(this.grupoUnidades);
    this.grupoUI = new THREE.Group(); e.add(this.grupoUI);
    this.reloj = 0;
    this.efectos = [];
    this.redimensionar();
    window.addEventListener('resize', () => this.redimensionar());
  }

  async cargar() { await Promise.all([this.terreno.construirObjetos(), this.terreno.construirDecorado()]); }

  redimensionar() {
    const w = this.lienzo.parentElement.clientWidth || window.innerWidth, h = this.lienzo.parentElement.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h); this.camara.aspect = w / h; this.camara.updateProjectionMatrix();
  }

  // ---------- tropas ----------
  async prepararTropas(mundo) {
    this.mundo = mundo;
    const grupos = new Map();
    for (const f of mundo.formaciones) {
      const k = modeloDe(f.raza, f.cat) + '|' + f.cat;
      if (!grupos.has(k)) grupos.set(k, { raza: f.raza, cat: f.cat, clave: modeloDe(f.raza, f.cat), soldados: [] });
      for (const m of f.miembros) grupos.get(k).soldados.push(m);
    }
    this.tropas = [];
    await Promise.all([...grupos.values()].map(async g => {
      const h = alturaModelo(g.raza, g.cat);
      const mod = await modelo(g.clave, { altura: h });
      const mallas = mod.partes.map(p => {
        const im = new THREE.InstancedMesh(p.geo, p.mat, g.soldados.length);
        im.castShadow = true; im.receiveShadow = false; im.frustumCulled = false;
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.grupoUnidades.add(im);
        return im;
      });
      this.tropas.push({ ...g, mallas, alto: mod.tam.y });
    }));
    // anillos bajo cada soldado (color del equipo)
    const total = mundo.formaciones.reduce((s, f) => s + f.miembros.length, 0);
    const anillo = new THREE.RingGeometry(0.72, 1, 24); anillo.rotateX(-Math.PI / 2);
    this.anillos = new THREE.InstancedMesh(anillo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, fog: false }), total);
    this.anillos.frustumCulled = false; this.anillos.renderOrder = 3;
    this.anillos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(total * 3), 3);
    this.grupoUnidades.add(this.anillos);
    this.prepararProyectiles();
    this.prepararMarcas();
  }

  prepararProyectiles() {
    const flecha = new THREE.CylinderGeometry(0.03, 0.03, 1.1, 4); flecha.rotateX(Math.PI / 2);
    this.flechas = new THREE.InstancedMesh(flecha, new THREE.MeshBasicMaterial({ color: 0x3b2a1a }), 1500);
    const esfera = new THREE.SphereGeometry(1, 10, 8);
    this.balas = new THREE.InstancedMesh(esfera, new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 }), 100);
    this.magias = new THREE.InstancedMesh(esfera, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), 300);
    this.magias.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(300 * 3), 3);
    for (const im of [this.flechas, this.balas, this.magias]) { im.frustumCulled = false; im.count = 0; this.escena.add(im); }
  }

  prepararMarcas() {
    // círculos y líneas de órdenes
    this.lineasOrden = new THREE.Group(); this.escena.add(this.lineasOrden);
  }

  // Posición en pantalla (px) de un punto del mundo.
  proyectar(x, y, z) {
    tmpP.set(x, y, z).project(this.camara);
    const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight;
    return { x: (tmpP.x + 1) / 2 * w, y: (1 - tmpP.y) / 2 * h, visible: tmpP.z < 1 && tmpP.z > -1 };
  }
  // Punto del terreno bajo el ratón.
  rayoTerreno(px, py) {
    const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight;
    const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / w * 2 - 1, -(py / h) * 2 + 1), this.camara);
    const hit = r.intersectObject(this.terreno.malla, false)[0];
    if (hit) return { x: hit.point.x, z: hit.point.z, y: hit.point.y };
    // fuera del terreno: plano y=0
    const t = -r.ray.origin.y / r.ray.direction.y;
    if (t > 0) return { x: r.ray.origin.x + r.ray.direction.x * t, z: r.ray.origin.z + r.ray.direction.z * t, y: 0 };
    return null;
  }

  // ---------- actualización por fotograma ----------
  actualizar(dt, estado) {
    this.reloj += dt;
    const { equipoJugador = 0, seleccion = new Set(), mundo = this.mundo } = estado;
    this.terreno.animar(this.reloj);
    if (!mundo) return this.render();
    const t = this.reloj;
    // soldados
    let ia = 0;
    for (const g of this.tropas) {
      let k = 0;
      const giro = 0;
      for (const m of g.soldados) {
        const f = m.f;
        const visible = f.colocada === false ? false : estado.despliegue ? true : (mundo.esVisible(equipoJugador, f) || !m.vivo && m.muerteT < 0.1);
        let y = m.y;
        if (!m.vivo) {
          if (m.muerteT > 2.2 || !visible && m.muerteT === 0) { for (const im of g.mallas) im.setMatrixAt(k, CERO); this.anillos.setMatrixAt(ia++, CERO); k++; continue; }
          const caida = Math.min(1, m.muerteT / 0.55);
          y -= Math.max(0, m.muerteT - 0.9) * 1.4; // los caídos se hunden y desaparecen
          tmpQ.setFromAxisAngle(EJE_Y, m.ang + giro);
          const qx = new THREE.Quaternion().setFromAxisAngle(EJE_X, -caida * Math.PI / 2 * 0.92);
          tmpQ.multiply(qx);
          tmpP.set(m.x, y + caida * 0.25, m.z);
          tmpE.set(1, 1, 1);
          tmpM.compose(tmpP, tmpQ, tmpE);
          for (const im of g.mallas) im.setMatrixAt(k, tmpM);
          this.anillos.setMatrixAt(ia++, CERO);
          k++; continue;
        }
        if (!visible) { for (const im of g.mallas) im.setMatrixAt(k, CERO); this.anillos.setMatrixAt(ia++, CERO); k++; continue; }
        // pequeño balanceo al andar y estocada al golpear (sin animaciones de esqueleto)
        const anda = Math.min(1, m.rapidez / 2);
        const fase = t * 9 + m.id;
        y += Math.abs(Math.sin(fase)) * 0.09 * anda;
        const est = m.golpe * m.golpe * 0.35;
        const fx = Math.sin(m.ang), fz = Math.cos(m.ang);
        tmpP.set(m.x + fx * est, y, m.z + fz * est);
        tmpQ.setFromAxisAngle(EJE_Y, m.ang + Math.sin(fase) * 0.04 * anda);
        if (m.golpe > 0) tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(EJE_X, m.golpe * 0.12));
        tmpE.set(1, 1, 1);
        tmpM.compose(tmpP, tmpQ, tmpE);
        for (const im of g.mallas) im.setMatrixAt(k, tmpM);
        // anillo
        const r = f.s.radio * 1.4 + 0.2;
        tmpM.compose(tmpP.set(m.x, m.y + 0.08, m.z), tmpQ.identity(), tmpE.set(r, 1, r));
        this.anillos.setMatrixAt(ia, tmpM);
        const c = COLOR_EQUIPO[estado.colorDe ? estado.colorDe(f.equipo) : (f.equipo === equipoJugador ? 0 : 1)];
        const sel = seleccion.has(f);
        this.anillos.setColorAt(ia, sel ? new THREE.Color(1, 1, 0.6) : c);
        ia++; k++;
      }
      for (const im of g.mallas) im.instanceMatrix.needsUpdate = true;
    }
    this.anillos.instanceMatrix.needsUpdate = true; this.anillos.instanceColor.needsUpdate = true;
    this.actualizarProyectiles(mundo);
    this.actualizarEfectos(dt);
    this.animarFlechas(this.reloj);
    if (this.extra) this.extra(dt);
    this.render();
  }

  actualizarProyectiles(mundo) {
    let nf = 0, nb = 0, nm = 0;
    const col = new THREE.Color();
    for (const p of mundo.proyectiles) {
      const u = p.t / p.dur;
      const x = p.x0 + (p.x1 - p.x0) * u, z = p.z0 + (p.z1 - p.z0) * u, y = p.y0 + (p.y1 - p.y0) * u + Math.sin(Math.PI * u) * p.arco;
      if (p.tipo === 'flecha' && nf < 1500) {
        const u2 = Math.min(1, u + 0.02);
        const x2 = p.x0 + (p.x1 - p.x0) * u2, z2 = p.z0 + (p.z1 - p.z0) * u2, y2 = p.y0 + (p.y1 - p.y0) * u2 + Math.sin(Math.PI * u2) * p.arco;
        tmpM.lookAt(tmpP.set(x2, y2, z2), tmpE.set(x, y, z), EJE_Y); tmpM.setPosition(x, y, z);
        this.flechas.setMatrixAt(nf++, tmpM);
      } else if (p.tipo === 'bala' && nb < 100) {
        tmpM.makeScale(0.35, 0.35, 0.35).setPosition(x, y, z); this.balas.setMatrixAt(nb++, tmpM);
      } else if ((p.tipo === 'magia' || p.tipo === 'cura') && nm < 300) {
        const s = 0.35 + 0.08 * Math.sin(this.reloj * 20 + p.x0);
        tmpM.makeScale(s, s, s).setPosition(x, y, z); this.magias.setMatrixAt(nm, tmpM);
        this.magias.setColorAt(nm++, p.tipo === 'cura' ? col.set('#7dff8a') : col.set(RAZA[p.raza] ? RAZA[p.raza].color : '#88ccff').offsetHSL(0, 0, 0.25));
      }
    }
    this.flechas.count = nf; this.balas.count = nb; this.magias.count = nm;
    this.flechas.instanceMatrix.needsUpdate = true; this.balas.instanceMatrix.needsUpdate = true; this.magias.instanceMatrix.needsUpdate = true;
    if (nm) this.magias.instanceColor.needsUpdate = true;
  }

  // ---------- efectos ----------
  explosion(x, z, tipo, area, color) {
    const y = this.mapa.alturaPaso(x, z);
    const mat = new THREE.MeshBasicMaterial({ color: tipo === 'bala' ? 0xffa040 : (color || 0x9fd8ff), transparent: true, opacity: 0.85, depthWrite: false });
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat);
    m.position.set(x, y + 0.5, z); this.escena.add(m);
    const humo = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({ color: tipo === 'bala' ? 0x6b6157 : 0xddeeff, transparent: true, opacity: 0.5, depthWrite: false }));
    humo.position.set(x, y + 0.8, z); this.escena.add(humo);
    this.efectos.push({ m, humo, t: 0, dur: tipo === 'bala' ? 1.6 : 0.8, area });
  }
  actualizarEfectos(dt) {
    this.efectos = this.efectos.filter(e => {
      e.t += dt; const u = e.t / e.dur;
      if (u >= 1) { this.escena.remove(e.m); this.escena.remove(e.humo); e.m.geometry.dispose(); e.humo.geometry.dispose(); return false; }
      const s = e.area * Math.min(1, u * 4) * 0.8;
      e.m.scale.setScalar(Math.max(0.01, s)); e.m.material.opacity = 0.85 * (1 - Math.min(1, u * 2.5));
      e.humo.scale.setScalar(e.area * (0.4 + u * 0.9)); e.humo.position.y += dt * 1.2; e.humo.material.opacity = 0.5 * (1 - u);
      return true;
    });
  }

  // ---------- flechas y anillos de órdenes (animados) ----------
  texChevrones() {
    if (this._chev) return this._chev;
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
    x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(16, 10); x.lineTo(42, 32); x.lineTo(16, 54); x.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return (this._chev = t);
  }
  matsFlecha(color) {
    this._mf ||= {};
    if (this._mf[color]) return this._mf[color];
    const comun = { transparent: true, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide };
    const m = {
      base: new THREE.MeshBasicMaterial({ color, opacity: 0.45, ...comun }),
      chev: new THREE.MeshBasicMaterial({ color: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.55), map: this.texChevrones(), opacity: 1, ...comun }),
      punta: new THREE.MeshBasicMaterial({ color, opacity: 0.95, ...comun }),
      borde: new THREE.MeshBasicMaterial({ color: 0x111111, opacity: 0.35, ...comun }),
      anillo: new THREE.MeshBasicMaterial({ color, opacity: 0.9, ...comun }),
    };
    return (this._mf[color] = m);
  }
  animarFlechas(t) {
    if (this._chev) this._chev.offset.x = -(t * 1.8) % 1; // los chevrones avanzan hacia el destino
    const p = 0.5 + 0.5 * Math.sin(t * 7);
    for (const m of Object.values(this._mf || {})) { m.base.opacity = 0.3 + 0.25 * p; m.anillo.opacity = 0.55 + 0.45 * p; m.punta.opacity = 0.75 + 0.25 * p; }
    for (const c of this.lineasOrden.children) if (c.userData.pulso) { const s = 1 + 0.12 * Math.sin(t * 7 + c.userData.pulso); c.scale.set(s, 1, s); }
  }
  // Flecha ancha sobre el terreno: cinta con chevrones animados y punta grande.
  flechaSuelo(puntos, color, ancho = 1.6) {
    const M = this.mapa, mats = this.matsFlecha(color);
    // muestreo de la polilínea cada 0,7 m
    const pts = [];
    for (let k = 0; k < puntos.length - 1; k++) {
      const a = puntos[k], b = puntos[k + 1], d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 0.7));
      for (let s = 0; s < n; s++) pts.push({ x: a.x + (b.x - a.x) * s / n, z: a.z + (b.z - a.z) * s / n });
    }
    pts.push(puntos[puntos.length - 1]);
    let L = 0; const acc = [0];
    for (let k = 1; k < pts.length; k++) { L += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z); acc.push(L); }
    const g = new THREE.Group();
    if (L < 0.5) return g;
    const largoPunta = Math.min(ancho * 2.2, L * 0.6), cuerpo = L - largoPunta;
    const y = (x, z) => M.alturaPaso(x, z) + 0.35;
    const cinta = (w) => {
      const pos = [], uv = [], idx = [];
      let fin = 0;
      for (let k = 0; k < pts.length; k++) {
        if (acc[k] > cuerpo) { fin = k; break; } fin = k;
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
        let dx = b.x - a.x, dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        const p = pts[k], h = y(p.x, p.z);
        pos.push(p.x - dz * w / 2, h, p.z + dx * w / 2, p.x + dz * w / 2, h, p.z - dx * w / 2);
        uv.push(acc[k] / ancho, 1, acc[k] / ancho, 0);
      }
      const n = pos.length / 6;
      for (let k = 0; k < n - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
      return { geo, ultimo: fin };
    };
    const sombra = cinta(ancho * 1.25), base = cinta(ancho), chev = cinta(ancho * 0.8);
    const add = (geo, mat, orden) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = orden; g.add(m); };
    add(sombra.geo, mats.borde, 11); add(base.geo, mats.base, 12); add(chev.geo, mats.chev, 13);
    // punta
    const k0 = Math.max(0, base.ultimo - 1), pb = pts[k0], pf = pts[pts.length - 1];
    let dx = pf.x - pb.x, dz = pf.z - pb.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const w2 = ancho * 1.35;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([pb.x - dz * w2, y(pb.x, pb.z), pb.z + dx * w2, pb.x + dz * w2, y(pb.x, pb.z), pb.z - dx * w2, pf.x, y(pf.x, pf.z), pf.z], 3));
    add(geo, mats.punta, 14);
    return g;
  }
  // Anillo grueso y parpadeante sobre el suelo (destino o enemigo objetivo).
  anilloSuelo(x, z, r, color, conMarcas = false) {
    const mats = this.matsFlecha(color), g = new THREE.Group();
    const geo = new THREE.RingGeometry(r - 0.45, r, 40); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mats.anillo); m.renderOrder = 14; g.add(m);
    if (conMarcas) for (let k = 0; k < 4; k++) { // muescas de diana
      const a = k * Math.PI / 2, gm = new THREE.PlaneGeometry(0.4, 1.2); gm.rotateX(-Math.PI / 2); gm.rotateY(-a); gm.translate(Math.cos(a) * (r + 0.3), 0, Math.sin(a) * (r + 0.3));
      const mm = new THREE.Mesh(gm, mats.anillo); mm.renderOrder = 14; g.add(mm);
    }
    g.position.set(x, this.mapa.alturaPaso(x, z) + 0.4, z);
    g.userData.pulso = (x + z) % 6;
    return g;
  }

  // Línea que sigue el relieve del terreno.
  lineaSuelo(puntos, color, ancho = 1, discontinua = false) {
    const pts = [];
    for (let k = 0; k < puntos.length - 1; k++) {
      const a = puntos[k], b = puntos[k + 1], d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 2));
      for (let s = 0; s < n; s++) { const x = a.x + (b.x - a.x) * s / n, z = a.z + (b.z - a.z) * s / n; pts.push(new THREE.Vector3(x, this.mapa.alturaPaso(x, z) + 0.35, z)); }
    }
    const u = puntos[puntos.length - 1]; pts.push(new THREE.Vector3(u.x, this.mapa.alturaPaso(u.x, u.z) + 0.35, u.z));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = discontinua ? new THREE.LineDashedMaterial({ color, dashSize: 1.2, gapSize: 0.8, transparent: true, opacity: 0.9, depthTest: false, fog: false })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85, depthTest: false, fog: false });
    const l = new THREE.Line(g, mat); if (discontinua) l.computeLineDistances();
    l.renderOrder = 10;
    return l;
  }
  circuloSuelo(x, z, r, color, opacidad = 0.85, n = 64) {
    const pts = [];
    for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; pts.push({ x: x + Math.cos(a) * r, z: z + Math.sin(a) * r }); }
    const l = this.lineaSuelo(pts, color); l.material.opacity = opacidad; return l;
  }
  // Rectángulo relleno que sigue el terreno (zonas de despliegue).
  zonaSuelo(rect, color, opacidad = 0.22) {
    const nx = Math.max(2, Math.ceil(rect.w / 2)), nz = Math.max(2, Math.ceil(rect.h / 2));
    const g = new THREE.PlaneGeometry(rect.w, rect.h, nx, nz); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) + rect.x + rect.w / 2, z = p.getZ(k) + rect.z + rect.h / 2; p.setXYZ(k, x, this.mapa.alturaPaso(x, z) + 0.25, z); }
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, depthWrite: false, fog: false }));
    m.renderOrder = 4;
    const grupo = new THREE.Group(); grupo.add(m);
    const b = [{ x: rect.x, z: rect.z }, { x: rect.x + rect.w, z: rect.z }, { x: rect.x + rect.w, z: rect.z + rect.h }, { x: rect.x, z: rect.z + rect.h }, { x: rect.x, z: rect.z }];
    grupo.add(this.lineaSuelo(b, color));
    return grupo;
  }
  sprite(rutaTex, alto, ancho) {
    const t = textura(rutaTex, false);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(ancho || alto, alto, 1); s.center.set(0.5, 0);
    return s;
  }

  render() { this.renderer.render(this.escena, this.camara); }
}
