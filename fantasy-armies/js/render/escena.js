// Escena 3D de la batalla: terreno, tropas (mallas instanciadas), proyectiles, efectos,
// banderas, bases, círculos de influencia y previsualización de órdenes.
import * as THREE from 'three';
import { Terreno3D } from '../terreno3d.js';
import { modelo, textura } from '../activos.js';
import { modeloDe, alturaModelo, RAZA } from '../datos.js';
import { animarMallas, angulos } from './animacion.js';
import { ANIMADOS, modeloAnimado, prepararVAT } from './vat.js';

const COLOR_EQUIPO = [new THREE.Color(0x4aa3ff), new THREE.Color(0xff4a3d)];
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Vector3(), tmpP = new THREE.Vector3(), EJE_Y = new THREE.Vector3(0, 1, 0), EJE_X = new THREE.Vector3(1, 0, 0);
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);

// Polígono facetado dibujado en un lienzo: abanico de triángulos con alfas escalonados (aspecto low-poly)
export function texFacetada(tam, lados, alfas, interior = 0.5, borde = 1) {
  const c = document.createElement('canvas'); c.width = c.height = tam; const x = c.getContext('2d'), m = tam / 2;
  const pts = []; const a0 = Math.random() * 6.28;
  for (let k = 0; k < lados; k++) { const a = a0 + k / lados * 6.283 + (Math.random() - 0.5) * 0.5, r = m * borde * (0.82 + Math.random() * 0.16); pts.push([m + Math.cos(a) * r, m + Math.sin(a) * r]); }
  const ctr = pts.map(([px, py]) => [m + (px - m) * interior, m + (py - m) * interior]);
  for (let k = 0; k < lados; k++) { // anillo exterior: dos triángulos por lado
    const a = pts[k], b = pts[(k + 1) % lados], ca = ctr[k], cb = ctr[(k + 1) % lados];
    for (const [t, al] of [[[a, b, ca], alfas[1]], [[b, cb, ca], alfas[1] * 0.82]]) { x.fillStyle = `rgba(255,255,255,${al * (0.85 + Math.random() * 0.15)})`; x.beginPath(); x.moveTo(...t[0]); x.lineTo(...t[1]); x.lineTo(...t[2]); x.closePath(); x.fill(); }
    x.fillStyle = `rgba(255,255,255,${alfas[0] * (0.88 + Math.random() * 0.12)})`; x.beginPath(); x.moveTo(m, m); x.lineTo(...ca); x.lineTo(...cb); x.closePath(); x.fill();
  }
  const t = new THREE.CanvasTexture(c); return t;
}
// Destello de triángulos brillantes sueltos: un triángulo grande en el centro y otros más pequeños alrededor (sin abanico ni líneas radiales)
export function texTriangulos(tam, n = 9) {
  const c = document.createElement('canvas'); c.width = c.height = tam; const x = c.getContext('2d'), m = tam / 2;
  const tri = (cx, cy, r, al) => { const a0 = Math.random() * 6.28; x.fillStyle = `rgba(255,255,255,${al})`; x.beginPath();
    for (let k = 0; k < 3; k++) { const a = a0 + k * 2.094 + (Math.random() - 0.5) * 0.5, rr = r * (0.8 + Math.random() * 0.3); x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    x.closePath(); x.fill(); };
  tri(m, m, m * 0.5, 1);
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, d = m * (0.3 + Math.random() * 0.5); tri(m + Math.cos(a) * d, m + Math.sin(a) * d, m * (0.12 + Math.random() * 0.2) * (1.1 - d / m), 0.55 + Math.random() * 0.45); }
  return new THREE.CanvasTexture(c);
}
// Geometría low-poly con un tono por cara (se ve facetada aunque el material no tenga luz)
export function geoFacetada(geo, min = 0.72) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let f = 0; f < n; f += 3) { const v = min + Math.random() * (1 - min); for (let k = 0; k < 3; k++) col.set([v, v, v], (f + k) * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

export class Escena {
  constructor(contenedor, mapa) {
    this.mapa = mapa;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.calidad = 1; // baja sola si el equipo no llega a buena fluidez
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    contenedor.appendChild(r.domElement);
    this.lienzo = r.domElement;
    const e = this.escena = new THREE.Scene();
    e.background = new THREE.Color(0x0e0c0a);
    e.fog = new THREE.Fog(0x0e0c0a, 600, 2000);
    this.camara = new THREE.PerspectiveCamera(18, 1, 2, 4000); // focal larga: aspecto axonométrico
    e.add(new THREE.HemisphereLight(0xdfeeff, 0x5a5040, 1.3));
    const sol = this.sol = new THREE.DirectionalLight(0xfff1d6, 2.6);
    const R = Math.max(mapa.ancho, mapa.alto) * 0.62;
    sol.position.set(mapa.ancho / 2 - 120, 110, mapa.alto / 2 + 70);
    sol.target.position.set(mapa.ancho / 2, 0, mapa.alto / 2);
    sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
    Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 400 });
    sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.6;
    r.shadowMap.autoUpdate = false; // el mapa de sombras se redibuja en cuadros alternos (ver render)
    e.add(sol); e.add(sol.target);
    // luz ambiental para las tropas (como en el visor de Tripo): cielo claro, horizonte cálido y suelo oscuro
    {
      const pm = new THREE.PMREMGenerator(r), cielo = new THREE.Scene();
      const g = new THREE.SphereGeometry(10, 32, 16), col = [];
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; const c = y > 0 ? new THREE.Color(0xfff4e0).lerp(new THREE.Color(0xbfd8ff), y) : new THREE.Color(0xd9b98a).lerp(new THREE.Color(0x2a2018), -y * 1.6); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      cielo.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      const foco = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.6, 5) }));
      foco.position.set(-5, 6, 4); cielo.add(foco);
      this.entornoTropas = pm.fromScene(cielo, 0.02).texture; pm.dispose();
    }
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
    // resolución limitada a ~2,6 Mpx (en pantallas grandes de ordenador el coste se disparaba) y escalada por la calidad
    const pr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h))) * this.calidad;
    this.renderer.setPixelRatio(Math.max(0.6, pr));
    this.renderer.setSize(w, h); this.camara.aspect = w / h; this.camara.updateProjectionMatrix();
  }
  // Mide la fluidez y baja la resolución (o la sube) para mantener unos 45 fps o más
  ajustarCalidad(dt) {
    const a = this._fps ||= { t: 0, n: 0, espera: 3 };
    a.t += dt; a.n++; if (a.t < a.espera) return;
    const fps = a.n / a.t; a.t = 0; a.n = 0; a.espera = 2;
    const antes = this.calidad;
    if (fps < 42 && this.calidad > 0.6) this.calidad = Math.max(0.6, this.calidad - 0.15);
    else if (fps > 58 && this.calidad < 1) this.calidad = Math.min(1, this.calidad + 0.1);
    if (this.calidad !== antes) this.redimensionar();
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
      const mod = ANIMADOS[g.clave] ? await modeloAnimado(g.clave, { altura: h }) : await modelo(g.clave, { altura: h });
      const mallas = mod.partes.map(p => {
        if (this.entornoTropas && !p.mat.envMap) { p.mat.envMap = this.entornoTropas; p.mat.envMapIntensity = 0.55 * (this.envK ?? 1); p.mat.roughness = 0.7; p.mat.needsUpdate = true; }
        const im = new THREE.InstancedMesh(p.geo, p.mat, g.soldados.length);
        im.castShadow = true; im.receiveShadow = false; im.frustumCulled = false;
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.grupoUnidades.add(im);
        return im;
      });
      const animada = ANIMADOS[g.clave] ? null : animarMallas(g.clave, mod.partes, mallas, mod.tam.y, g.soldados.length);
      const vat = ANIMADOS[g.clave] ? prepararVAT(mod.partes, mallas, g.soldados.length) : null;
      for (const p of mod.partes) contrasteTropa(p.mat);
      const mov = !vat && !animada && g.cat !== 'artilleria' ? movimientoTropa(mod.partes, mallas, mod.tam.y, g.soldados.length, g.cat) : null;
      this.tropas.push({ ...g, mallas, alto: mod.tam.y, animada, vat, mov });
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
    const flecha = new THREE.CylinderGeometry(0.055, 0.055, 1.3, 5); flecha.rotateX(Math.PI / 2);
    this.flechas = new THREE.InstancedMesh(flecha, new THREE.MeshBasicMaterial({ color: 0x3b2a1a }), 1500);
    const esfera = new THREE.SphereGeometry(1, 10, 8);
    this.balas = new THREE.InstancedMesh(esfera, new THREE.MeshStandardMaterial({ color: 0x3a1a08, emissive: 0xff6a10, emissiveIntensity: 2.2, roughness: 0.4 }), 100); // bolas de fuego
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
    if (!mundo) return this.render(dt);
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
        if (g.animada) angulos(m, t, g.animada.anim, k * 4);
        if (g.vat) { // ciclo de carrera según lo rápido que se mueve; parado, se asienta en el paso más cercano
          if (m.animCiclo === undefined) m.animCiclo = (m.id * 0.37) % 1;
          if (m.rapidez > 0.25) m.animCiclo += dt * m.rapidez / (g.alto * 2.3);
          else { const obj = Math.round(m.animCiclo * 2) / 2; m.animCiclo += (obj - m.animCiclo) * Math.min(1, dt * 6); }
          g.vat.ciclo[k] = m.animCiclo;
        }
        if (!g.vat) y += Math.abs(Math.sin(fase)) * 0.09 * anda;
        if (g.mov) { const a = g.mov.datos; a[k * 3] = fase * (g.cat === 'colosos' ? 0.55 : 1); a[k * 3 + 1] = m.anima = (m.anima || 0) + (anda - (m.anima || 0)) * Math.min(1, dt * 6); a[k * 3 + 2] = m.golpe || 0; }
        // fin de la batalla: los vencedores saltan y alzan las armas; los vencidos hincan la rodilla
        let incl = 0, esc = 1;
        const cel = this.celebracion;
        if (cel) {
          const u = t - cel.t0 - (m.id % 7) * 0.09;
          if (cel.g != null && f.equipo === cel.g) {
            const s = Math.sin(u * 5.2 + m.id * 1.7);
            if (u > 0) { y += Math.max(0, s) * (g.cat === 'colosos' || g.cat === 'artilleria' ? 0.25 : 0.85); m.golpe = Math.max(0, Math.sin(u * 7 + m.id)); incl = -Math.max(0, s) * 0.12; }
          } else if (cel.g != null) {
            const k = Math.min(1, Math.max(0, u) / 0.8);
            y -= 0.32 * k * (g.alto || 2) / 2; incl = 0.38 * k; esc = 1 - 0.12 * k; m.golpe = 0;
          }
        }
        const est = g.animada ? 0 : m.golpe * m.golpe * 0.35;
        const fx = Math.sin(m.ang), fz = Math.cos(m.ang);
        tmpP.set(m.x + fx * est, y, m.z + fz * est);
        tmpQ.setFromAxisAngle(EJE_Y, m.ang + Math.sin(fase) * 0.04 * anda);
        if (m.golpe > 0 && !g.animada) tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(EJE_X, m.golpe * 0.12));
        if (incl) tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(EJE_X, incl));
        tmpE.set(1, esc, 1);
        tmpM.compose(tmpP, tmpQ, tmpE);
        for (const im of g.mallas) im.setMatrixAt(k, tmpM);
        // anillo
        const r = f.s.radio * 1.4 + 0.2;
        tmpM.compose(tmpP.set(m.x, m.y + 0.08, m.z), tmpQ.identity(), tmpE.set(r, 1, r));
        this.anillos.setMatrixAt(ia, tmpM);
        const c = COLOR_EQUIPO[estado.colorDe ? estado.colorDe(f.equipo) : (f.equipo === equipoJugador ? 0 : 1)];
        const sel = seleccion.has(f);
        const herido = m.danoT !== undefined && mundo.t - m.danoT < 0.3; // pisando terreno dañino: anillo rojo
        this.anillos.setColorAt(ia, herido ? ROJO_DANO : sel ? new THREE.Color(1, 1, 0.6) : c);
        ia++; k++;
      }
      for (const im of g.mallas) im.instanceMatrix.needsUpdate = true;
      if (g.animada) g.animada.at.needsUpdate = true;
      if (g.vat) g.vat.at.needsUpdate = true;
      if (g.mov) g.mov.at.needsUpdate = true;
    }
    this.anillos.instanceMatrix.needsUpdate = true; this.anillos.instanceColor.needsUpdate = true;
    this.actualizarProyectiles(mundo);
    this.actualizarEfectos(dt);
    this.animarFlechas(this.reloj);
    this.animarDestellos(dt);
    this.animarParticulas(dt);
    this.animarFx(dt);
    if (this.extra) this.extra(dt);
    this.render(dt);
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
        const sb = 0.6 + 0.08 * Math.sin(this.reloj * 30 + p.x0); tmpM.makeScale(sb, sb, sb).setPosition(x, y, z); this.balas.setMatrixAt(nb++, tmpM);
        if (Math.random() < 0.8) this.particula(x, y, z, Math.random() < 0.5 ? 0xffb040 : 0xff5a10, 0, 0.6, 0, 1.4, 0.5, -0.5); // estela de fuego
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
  // ---------- partículas (chispas, fuego, escombros) ----------
  matParticula(color) {
    this._mp ||= {}; this._tb ||= [0, 1, 2, 3].map(() => texTriangulos(64, 3 + Math.floor(Math.random() * 3)));
    const v = Math.floor(Math.random() * 4), k = color + '_' + v; // cuatro formas facetadas distintas, cada una girada
    if (!this._mp[k]) { this._mp[k] = new THREE.SpriteMaterial({ map: this._tb[v], color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); this._mp[k].rotation = v * 1.3; }
    return this._mp[k];
  }
  particula(x, y, z, color, vx, vy, vz, tam, dur, grav = 9) {
    this._parts ||= [];
    if (this._parts.length > 500) return;
    const sp = new THREE.Sprite(this.matParticula(color)); sp.position.set(x, y, z); sp.scale.setScalar(tam); this.escena.add(sp);
    this._parts.push({ sp, vx, vy, vz, t: 0, dur, tam, grav });
  }
  chispas(x, y, z, color, n = 6, vel = 5, tam = 0.35, dur = 0.45) {
    for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, e = Math.random(); this.particula(x, y, z, color, Math.cos(a) * vel * e, vel * (0.4 + Math.random() * 0.8), Math.sin(a) * vel * e, tam * (0.6 + Math.random() * 0.8), dur * (0.6 + Math.random() * 0.8)); }
  }
  animarParticulas(dt) {
    if (!this._parts) return;
    this._parts = this._parts.filter(p => {
      p.t += dt; const u = p.t / p.dur;
      if (u >= 1) { this.escena.remove(p.sp); return false; }
      p.vy -= p.grav * dt; p.sp.position.x += p.vx * dt; p.sp.position.y += p.vy * dt; p.sp.position.z += p.vz * dt;
      p.sp.scale.setScalar(p.tam * (1 - u * 0.7)); return true;
    });
  }
  // Onda expansiva plana sobre el suelo
  onda(x, y, z, r, color, dur = 0.6) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 11), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.3, z); this.escena.add(m);
    this.efectos.push({ m, humo: null, t: 0, dur, area: r, onda: true });
  }

  explosion(x, z, tipo, area, color, sinRomper) {
    const y = this.mapa.alturaPaso(x, z);
    const mat = new THREE.MeshBasicMaterial({ color: tipo === 'bala' ? 0xffa040 : (color || 0x9fd8ff), vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false });
    const m = new THREE.Mesh(this.geoFx('bolaF'), mat); m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    m.position.set(x, y + 0.5, z); this.escena.add(m);
    const humo = new THREE.Mesh(this.geoFx('humoF'), new THREE.MeshLambertMaterial({ color: tipo === 'bala' ? 0x6b6157 : 0xddeeff, flatShading: true, transparent: true, opacity: 0.6, depthWrite: false })); humo.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    humo.position.set(x, y + 0.8, z); this.escena.add(humo);
    this.efectos.push({ m, humo, t: 0, dur: tipo === 'bala' ? 1.6 : 0.8, area });
    const cl = tipo === 'bala' ? 0xffa040 : (color || 0x9fd8ff);
    for (const o of (!sinRomper && this.terreno.romperCerca?.(x, z, area * 1.3)) || []) { // casas y árboles derribados por la explosión
      const yo = this.mapa.altura(o.x, o.z);
      this.escombros(o.x, yo, o.z, o.casa ? 26 : 10, o.casa ? 0x7a6a58 : 0x5a4a32);
      for (let k = 0; k < (o.casa ? 10 : 4); k++) { const a = Math.random() * 6.28; this.particula(o.x + Math.cos(a) * 2, yo + 1, o.z + Math.sin(a) * 2, 0x9a8f84, Math.cos(a) * 2, 2 + Math.random() * 2, Math.sin(a) * 2, 3 + Math.random() * 2, 1.6, -0.5); }
    }
    this.destello(x, y + 1, z, cl, area * 2.6, 0.45); this.luzImpacto(x, y, z, cl, tipo === 'bala' ? 80 : 45, 0.5);
    if (tipo === 'bala') { // impacto de artillería: onda, fuego, escombros y polvo
      this.onda(x, y, z, area * 2.4, 0xffa040, 0.7);
      this.chispas(x, y + 0.6, z, 0xffc060, 22, 11, 0.7, 0.8);
      this.chispas(x, y + 0.4, z, 0xff4a10, 14, 7, 1.1, 0.6);
      for (let k = 0; k < 10; k++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 6; this.particula(x, y + 0.5, z, 0x6b5a48, Math.cos(a) * v, 6 + Math.random() * 6, Math.sin(a) * v, 0.5, 1.1, 14); }
    } else { this.onda(x, y, z, area * 1.6, cl, 0.5); this.chispas(x, y + 0.8, z, cl, 12, 6, 0.55, 0.6); }
  }
  actualizarEfectos(dt) {
    this.efectos = this.efectos.filter(e => {
      e.t += dt; const u = e.t / e.dur;
      if (e.onda) { if (u >= 1) { this.escena.remove(e.m); e.m.geometry.dispose(); e.m.material.dispose(); return false; } e.m.scale.setScalar(e.area * (0.15 + u)); e.m.material.opacity = 0.85 * (1 - u); return true; }
      if (u >= 1) { this.escena.remove(e.m); this.escena.remove(e.humo); e.m.material.dispose(); e.humo.material.dispose(); return false; }
      const s = e.area * Math.min(1, u * 4) * 0.8;
      e.m.scale.setScalar(Math.max(0.01, s)); e.m.material.opacity = 0.85 * (1 - Math.min(1, u * 2.5));
      e.humo.scale.setScalar(e.area * (0.4 + u * 0.9)); e.humo.position.y += dt * 1.2; e.humo.material.opacity = 0.6 * (1 - u);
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
  animarFlechas(t) {
    this.tFlechas = t;
    if (this._chev) this._chev.offset.x = -(t * 1.4) % 1; // chevrones que avanzan en bucle hacia el destino
    const p = 0.5 + 0.5 * Math.sin(t * 7);
    for (const m of Object.values(this._mf || {})) {
      m.tubo.emissiveIntensity = 0.9 + 0.8 * p; m.punta.emissiveIntensity = 1.1 + 0.9 * p; m.plano.opacity = 0.35 + 0.25 * p;
      m.halo.opacity = 0.18 + 0.22 * p; m.anillo.emissiveIntensity = 0.9 + 0.9 * p; m.disco.opacity = 0.12 + 0.2 * p;
    }
    for (const c of this.lineasOrden.children) {
      const u = c.userData;
      if (u.pulso != null) { const s = 1 + 0.14 * Math.sin(t * 7 + u.pulso); c.scale.set(s, 1, s); }
      if (u.curva) { // chispa que recorre el arco
        for (let k = 0; k < u.chispas.length; k++) { const v = ((t * 0.55 + k / u.chispas.length) % 1); u.chispas[k].position.copy(u.curva.getPointAt(v)); u.chispas[k].scale.setScalar(u.r * (2.2 + 1.2 * Math.sin(v * Math.PI))); }
      }
      if (u.marcas) u.marcas.forEach((mk, k) => { mk.position.y = u.r0 + 1.2 + 0.4 * Math.sin(t * 5 + k); });
    }
  }
  texBrillo() { // destello facetado: polígono con triángulos de distinto brillo (sin degradado)
    if (this._brillo) return this._brillo;
    this._brillo = texTriangulos(128, 12);
    return this._brillo;
  }
  matsFlecha(color) {
    this._mf ||= {};
    if (this._mf[color]) return this._mf[color];
    const c = new THREE.Color(color), claro = c.clone().lerp(new THREE.Color(0xffffff), 0.55);
    const franjas = this.texChevrones();
    const m = {
      tubo: new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveMap: franjas, emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.2, fog: false }),
      punta: new THREE.MeshStandardMaterial({ color: claro, emissive: c, emissiveIntensity: 1.4, roughness: 0.25, metalness: 0.3, flatShading: true, fog: false }),
      halo: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      anillo: new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.2, fog: false }),
      disco: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
      chispa: new THREE.SpriteMaterial({ map: this.texBrillo(), color: claro, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      sombra: new THREE.LineDashedMaterial({ color, dashSize: 0.8, gapSize: 0.6, transparent: true, opacity: 0.55, depthTest: false, fog: false }),
      plano: new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, fog: false }),
      franja: new THREE.MeshBasicMaterial({ color: claro, map: this.texChevrones(), transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      puntaPlana: new THREE.MeshBasicMaterial({ color: claro, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, fog: false }),
    };
    return (this._mf[color] = m);
  }
  // Flecha plana que traza un arco desde la tropa hasta su destino: cinta luminosa con chevrones
  // que avanzan en bucle y punta plana.
  flechaSuelo(puntos, color, ancho = 1.6) {
    const M = this.mapa, mats = this.matsFlecha(color), g = new THREE.Group();
    puntos = [puntos[0], puntos[puntos.length - 1]]; // un solo arco de origen a destino (sin codos)
    const pts = [];
    for (let k = 0; k < puntos.length - 1; k++) {
      const a = puntos[k], b = puntos[k + 1], d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 1.5));
      for (let s = 0; s < n; s++) pts.push({ x: a.x + (b.x - a.x) * s / n, z: a.z + (b.z - a.z) * s / n });
    }
    pts.push(puntos[puntos.length - 1]);
    let L = 0; const acc = [0];
    for (let k = 1; k < pts.length; k++) { L += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z); acc.push(L); }
    if (L < 1) return g;
    const H = Math.min(12, 1.2 + L * 0.18), w = ancho * 0.9;
    // arco vertical liso: base recta entre los extremos, elevado lo justo para pasar por encima del relieve
    const y0 = M.alturaPaso(pts[0].x, pts[0].z) + 0.6, y1 = M.alturaPaso(pts[pts.length - 1].x, pts[pts.length - 1].z) + 0.6;
    let alza = 0; pts.forEach((p, k) => { const u = acc[k] / L, sb = Math.sin(Math.PI * u); if (sb > 0.05) alza = Math.max(alza, (M.alturaPaso(p.x, p.z) + 1.2 - (y0 + (y1 - y0) * u)) / sb - H); });
    const Hf = H + Math.max(0, alza);
    const curva = new THREE.CatmullRomCurve3(pts.map((p, k) => new THREE.Vector3(p.x, y0 + (y1 - y0) * acc[k] / L + Hf * Math.sin(Math.PI * acc[k] / L), p.z)));
    const uFin = 1; // sin punta: la cinta llega hasta el círculo
    const n = Math.max(24, Math.round(L * 1.2)), up = new THREE.Vector3(0, 1, 0);
    const cinta = (anchura) => {
      const pos = [], uv = [], idx = [];
      for (let k = 0; k <= n; k++) {
        const u = k / n * uFin, p = curva.getPointAt(u), t = curva.getTangentAt(u);
        const lado = new THREE.Vector3().crossVectors(t, up).normalize().multiplyScalar(anchura / 2); // horizontal: la cinta va plana
        pos.push(p.x - lado.x, p.y, p.z - lado.z, p.x + lado.x, p.y, p.z + lado.z);
        const v = u * L / (w * 1.4); uv.push(v, 0, v, 1);
        if (k < n) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
      return geo;
    };
    const base = new THREE.Mesh(cinta(w), mats.plano); base.renderOrder = 12; g.add(base);
    // punto blanco que late cada vez que un chevrón llega al final de la cinta (al círculo)
    const pF = curva.getPointAt(1), vFin = L / (w * 1.4);
    const matP = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false });
    const punto = new THREE.Mesh(new THREE.CircleGeometry(w * 0.5, 20), matP); punto.rotation.x = -Math.PI / 2; punto.position.copy(pF); punto.position.y += 0.05; punto.renderOrder = 15;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texBrillo(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
    halo.position.copy(pF); halo.position.y += 0.3; halo.renderOrder = 15;
    punto.onBeforeRender = () => {
      const ph = (((vFin - 0.7 - (this.tFlechas || 0) * 1.4) % 1) + 1) % 1; // 1 → 0: un chevrón se acerca; al llegar vuelve a 1
      const pulso = Math.exp(-(1 - ph) * 6); // destello justo al llegar, que se apaga
      const s = 1 + 0.9 * pulso; punto.scale.set(s, s, s); matP.opacity = 0.55 + 0.45 * pulso;
      halo.scale.setScalar(w * (1.6 + 2.6 * pulso)); halo.material.opacity = 0.25 + 0.75 * pulso;
    };
    // (sin punto blanco al final: flecha simple)
    return g;
  }
  // Anillo con volumen (toro luminoso) y disco de luz; con marcas flotantes de diana para el objetivo.
  anilloSuelo(x, z, r, color, conMarcas = false) {
    const mats = this.matsFlecha(color), g = new THREE.Group();
    const y0 = this.mapa.alturaPaso(x, z) + 0.35;
    const toro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.22, 10, 48), mats.anillo); toro.rotation.x = -Math.PI / 2; g.add(toro);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(r * 1.15, 40), mats.disco); disco.rotation.x = -Math.PI / 2; disco.position.y = -0.1; g.add(disco);
    g.position.set(x, y0, z);
    g.userData = { pulso: (x + z) % 6 };
    if (conMarcas) {
      g.userData.marcas = []; g.userData.r0 = 0;
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2, cono = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 6), mats.punta);
        cono.rotation.x = Math.PI; cono.position.set(Math.cos(a) * r, 1.2, Math.sin(a) * r);
        g.add(cono); g.userData.marcas.push(cono);
      }
    }
    return g;
  }

  // ---------- destellos de luz (impactos) ----------
  destello(x, y, z, color = 0xffc070, tam = 1.5, dur = 0.25) {
    this._destellos ||= [];
    if (this._destellos.length > 60) return;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texBrillo(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.position.set(x, y, z); sp.scale.setScalar(tam); this.escena.add(sp);
    this._destellos.push({ sp, t: 0, dur, tam });
  }
  // Las luces de impacto se crean todas al principio: añadir una luz nueva obliga a recompilar
  // los shaders de toda la escena y congelaba el juego unos segundos al lanzar un ataque especial.
  prepararLuces() {
    if (this._luces) return;
    this._luces = [];
    for (let k = 0; k < 4; k++) { const pl = new THREE.PointLight(0xffffff, 0, 18, 1.6); pl.position.set(0, -500, 0); this.escena.add(pl); this._luces.push({ pl, t: 1, dur: 0 }); }
  }
  // Compila de antemano los materiales de los efectos (sin tirones la primera vez que salen)
  precalentarEfectos() {
    this.prepararLuces();
    const y = -200;
    this.onda(0, y, 0, 4, 0xffffff, 0.1); this.destello(0, y, 0, 0xffffff, 2, 0.1); this.chispas(0, y, 0, 0xffffff, 4, 2, 0.1, 1);
    try { this.explosion(-300, -300, 'bala', 2); this.explosion(-300, -300, 'magia', 2); } catch (e) {}
    const rayo = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 4, 10, 1, true), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    rayo.position.y = y; this.escena.add(rayo);
    const bola = this.mallaFx('bola', 0xffffff, 0.5); bola.position.y = y;
    this.renderer.compile(this.escena, this.camara);
    this.escena.remove(rayo); rayo.geometry.dispose(); this.quitarFx(bola);
  }
  luzImpacto(x, y, z, color, intensidad = 40, dur = 0.35) {
    this.prepararLuces();
    const l = this._luces.find(q => q.t >= q.dur); if (!l) return;
    l.pl.color.set(color); l.pl.position.set(x, y + 1.5, z); l.t = 0; l.dur = dur; l.i = intensidad;
  }
  animarDestellos(dt) {
    if (this._destellos) this._destellos = this._destellos.filter(d => {
      d.t += dt; const u = d.t / d.dur;
      if (u >= 1) { this.escena.remove(d.sp); d.sp.material.dispose(); return false; }
      d.sp.scale.setScalar(d.tam * (0.6 + u * 0.8)); d.sp.material.opacity = 1 - u; return true;
    });
    for (const l of this._luces || []) { l.t += dt; l.pl.intensity = l.t < l.dur ? l.i * (1 - l.t / l.dur) : 0; }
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
    return grupo; // sin línea de contorno en la zona de despliegue
  }
  sprite(rutaTex, alto, ancho) {
    const t = textura(rutaTex, false);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(ancho || alto, alto, 1); s.center.set(0.5, 0);
    return s;
  }

  render(dt) {
    if (dt) this.ajustarCalidad(dt);
    // sombras a media frecuencia: a 60 fps el desfase de un cuadro no se aprecia y ahorra casi la mitad de la geometría
    if ((this._nSombra = (this._nSombra || 0) + 1) % (this.calidad < 0.8 ? 3 : 2) === 1) this.renderer.shadowMap.needsUpdate = true; // equipo lento: uno de cada tres
    const s = this._tem;
    if (!s) return this.renderer.render(this.escena, this.camara);
    const k = s.f * (1 - s.t / s.dur) ** 2, c = this.camara.position, dx = (Math.random() - 0.5) * k, dy = (Math.random() - 0.5) * k, dz = (Math.random() - 0.5) * k;
    c.x += dx; c.y += dy; c.z += dz; this.renderer.render(this.escena, this.camara); c.x -= dx; c.y -= dy; c.z -= dz;
  }

  // ---------- efectos de los ataques especiales ----------
  // Todo con MeshBasicMaterial aditivo y sprites (mismos programas de sombreado: sin recompilar en plena batalla).
  fx(dur, paso, fin) { (this._fx ||= []).push({ t: 0, dur, paso, fin }); }
  animarFx(dt) {
    if (this._tem) { this._tem.t += dt; if (this._tem.t >= this._tem.dur) this._tem = null; }
    if (!this._fx) return;
    this._fx = this._fx.filter(f => { f.t += dt; const u = Math.min(1, f.t / f.dur); if (f.paso) f.paso(u, dt); if (u >= 1) { if (f.fin) f.fin(); return false; } return true; });
  }
  // animación final: vencedores celebran, vencidos se rinden; destellos dorados sobre el ejército ganador
  celebrar(ganador, mundo) {
    this.celebracion = { g: ganador, t0: this.reloj };
    for (const f of mundo.formaciones) for (const m of f.miembros) m.rapidez = 0;
    if (ganador == null) return;
    const vivos = mundo.formaciones.filter(f => f.equipo === ganador && f.viva);
    let n = 0;
    const lanzar = () => {
      if (++n > 6 || !this.celebracion) return;
      for (const f of vivos) { const y = this.mapa.alturaPaso(f.centro.x, f.centro.z); this.chispas(f.centro.x, y + 3, f.centro.z, 0xffd36a, 10, 5, 0.9, 0.9); }
      setTimeout(lanzar, 700);
    };
    setTimeout(lanzar, 300);
  }
  temblor(fuerza = 0.8, dur = 0.5) { const s = this._tem; if (!s || s.f * (1 - s.t / s.dur) < fuerza) this._tem = { f: fuerza, dur, t: 0 }; }
  geoFx(n) {
    this._gfx ||= {};
    return this._gfx[n] ||= {
      cupula: () => geoFacetada(new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0.7),
      bolaF: () => geoFacetada(new THREE.IcosahedronGeometry(1, 1), 0.6),
      humoF: () => new THREE.IcosahedronGeometry(1, 1),
      tubo: () => geoFacetada(new THREE.CylinderGeometry(1, 1, 1, 9, 2, true).translate(0, 0.5, 0), 0.7),
      cono: () => new THREE.ConeGeometry(0.35, 1, 6).translate(0, 0.5, 0),
      caja: () => new THREE.BoxGeometry(1, 1, 1),
      anillo: () => new THREE.RingGeometry(0.82, 1, 14).rotateX(-Math.PI / 2),
      disco: () => geoFacetada(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), 0.75),
      bola: () => geoFacetada(new THREE.IcosahedronGeometry(1, 1), 0.65),
    }[n]();
  }
  mallaFx(geo, color, opacidad = 1) {
    const gf = this.geoFx(geo); const m = new THREE.Mesh(gf, new THREE.MeshBasicMaterial({ color, vertexColors: !!gf.attributes.color, transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.renderOrder = 5; this.escena.add(m); return m;
  }
  quitarFx(m) { this.escena.remove(m); m.material.dispose(); }
  // Cúpula de energía que se levanta y late (escudos)
  cupula(x, y, z, r, color, dur = 1.8) {
    const m = this.mallaFx('cupula', color, 0), borde = this.mallaFx('anillo', 0xffffff, 0);
    m.position.set(x, y, z); borde.position.set(x, y + 0.15, z);
    this.fx(dur, u => { const e = Math.min(1, u * 5), lat = 0.75 + 0.25 * Math.sin(u * 30);
      m.scale.set(r * e, r * e * 0.8, r * e); borde.scale.setScalar(r * e * 1.02);
      m.material.opacity = 0.42 * lat * (1 - u * u); borde.material.opacity = 0.9 * (1 - u); }, () => { this.quitarFx(m); this.quitarFx(borde); });
  }
  // Columna de luz que sube del suelo
  columnaLuz(x, y, z, r, alto, color, dur = 1.2) {
    const m = this.mallaFx('tubo', color, 0); m.position.set(x, y, z);
    this.fx(dur, u => { m.scale.set(r * (1 + u * 0.3), alto * Math.min(1, u * 4), r * (1 + u * 0.3)); m.material.opacity = 0.55 * (1 - u); m.rotation.y += 0.05; }, () => this.quitarFx(m));
  }
  // Púas de luz que brotan del suelo alrededor de un punto
  puas(x, y, z, r, color, n = 10, dur = 1) {
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.28 + Math.random() * 0.4, d = r * (0.35 + Math.random() * 0.65), al = 3 + Math.random() * 4;
      const m = this.mallaFx('cono', color, 0); const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      m.position.set(px, this.mapa.alturaPaso(px, pz), pz); m.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
      const ret = Math.random() * 0.25;
      this.fx(dur + ret, (u, dt) => { const v = Math.max(0, (u * (dur + ret) - ret) / dur); const sube = Math.min(1, v * 6); m.scale.set(1.3, al * sube * (1 - v * 0.5), 1.3); m.material.opacity = v > 0 ? 0.9 * (1 - v) : 0; }, () => this.quitarFx(m));
    }
  }
  // Rayo zigzagueante que cae del cielo
  rayo(x, y, z, color, alto = 30, dur = 0.45) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const segs = [], pts = []; let px = x + (Math.random() - 0.5) * 6, pz = z + (Math.random() - 0.5) * 6;
    for (let k = 0; k <= 9; k++) { const u = k / 9; pts.push(new THREE.Vector3(px + (x - px) * u + (k && k < 9 ? (Math.random() - 0.5) * 2.4 : 0), y + alto * (1 - u), pz + (z - pz) * u + (k && k < 9 ? (Math.random() - 0.5) * 2.4 : 0))); }
    for (let k = 0; k < 9; k++) {
      const a = pts[k], b = pts[k + 1], m = new THREE.Mesh(this.geoFx('caja'), mat); m.renderOrder = 6;
      m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); m.scale.set(0.35, 0.35, a.distanceTo(b) + 0.2); this.escena.add(m); segs.push(m);
    }
    this.fx(dur, u => { mat.opacity = (u < 0.3 ? 1 : (1 - u) * 1.4) * (0.6 + 0.4 * Math.random()); }, () => { for (const m of segs) this.escena.remove(m); mat.dispose(); });
    this.destello(x, y + 1, z, 0xffffff, 6, 0.3);
  }
  // Proyectil que cae del cielo dejando estela y llama a alLlegar al tocar el suelo
  caida(x0, y0, z0, x, y, z, color, dur, tam, alLlegar) {
    const m = this.mallaFx('bola', color, 1); m.scale.setScalar(tam);
    this.fx(dur, u => { const e = u * u; m.position.set(x0 + (x - x0) * u, y0 + (y - y0) * e, z0 + (z - z0) * u);
      if (Math.random() < 0.8) this.particula(m.position.x, m.position.y, m.position.z, color, 0, 0, 0, tam * 2.6, 0.35, 0); },
    () => { this.quitarFx(m); if (alLlegar) alLlegar(); });
  }
  // Varillas brillantes que caen en diagonal (lluvia de flechas)
  lluvia(x, y, z, r, color, n = 40, dur = 1.1) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r, tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d, ty = this.mapa.alturaPaso(tx, tz);
      const ret = Math.random() * dur * 0.6, vu = 0.32, sx = tx - 6, sy = ty + 22, sz = tz - 3;
      const m = this.mallaFx('caja', color, 0); m.scale.set(0.12, 0.12, 2.6);
      m.position.set(sx, sy, sz); m.lookAt(tx, ty, tz);
      this.fx(ret + vu + 0.15, (u, dt) => { const t = u * (ret + vu + 0.15) - ret; if (t < 0) return; const v = Math.min(1, t / vu);
        m.position.set(sx + (tx - sx) * v, sy + (ty - sy) * v, sz + (tz - sz) * v); m.material.opacity = v < 1 ? 1 : Math.max(0, 1 - (t - vu) / 0.15);
        if (v >= 1 && !m.userData.toco) { m.userData.toco = 1; this.chispas(tx, ty + 0.2, tz, 0xfff4d0, 3, 3, 0.35, 0.35); } }, () => this.quitarFx(m));
    }
  }
  // Remolino de partículas que sube en espiral
  remolino(x, y, z, r, color, n = 30, dur = 1.3) {
    const ps = [];
    for (let k = 0; k < n; k++) { const sp = new THREE.Sprite(this.matParticula(color)); this.escena.add(sp); ps.push({ sp, a: k / n * 6.28 * 3, d: r * (0.5 + Math.random() * 0.6), h: Math.random() * 0.4, tam: 0.5 + Math.random() * 0.7 }); }
    this.fx(dur, u => { for (const p of ps) { const a = p.a + u * 9, d = p.d * (1 - u * 0.6), hh = (p.h + u) * 9;
      p.sp.position.set(x + Math.cos(a) * d, y + hh, z + Math.sin(a) * d); p.sp.scale.setScalar(p.tam * (1 - u)); } }, () => { for (const p of ps) this.escena.remove(p.sp); });
  }
  // Grietas incandescentes en el suelo
  grietas(x, y, z, r, color, n = 9, dur = 1.6) {
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.28 + Math.random() * 0.5, l = r * (0.6 + Math.random() * 0.6), m = this.mallaFx('caja', color, 0);
      const mx = x + Math.cos(a) * l / 2, mz = z + Math.sin(a) * l / 2;
      m.position.set(mx, this.mapa.alturaPaso(mx, mz) + 0.12, mz); m.rotation.y = -a; m.scale.set(0.01, 0.08, 0.35);
      this.fx(dur, u => { m.scale.x = l * Math.min(1, u * 8); m.material.opacity = 0.95 * (1 - u); }, () => this.quitarFx(m));
    }
  }
  // Escombros pesados que saltan
  escombros(x, y, z, n = 16, color = 0x6b5a48) {
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 4 + Math.random() * 7; this.particula(x, y + 0.4, z, color, Math.cos(a) * v, 7 + Math.random() * 8, Math.sin(a) * v, 0.6 + Math.random() * 0.5, 1.2, 16); }
  }
}

const ROJO_DANO = new THREE.Color(1, 0.08, 0.05);
// tropas: más sol y sombra (menos luz ambiente), algo menos de brillo, más contraste y facetas planas
function contrasteTropa(mat) {
  if (!mat || mat.userData.contraste) return; mat.userData.contraste = true;
  const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.flatShading = true;
  if (mat.envMapIntensity !== undefined) mat.envMapIntensity = 0.25;
  if (mat.roughness !== undefined) mat.roughness = Math.max(mat.roughness, 0.8);
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= 1.16; reflectedLight.indirectDiffuse *= 0.8; reflectedLight.indirectSpecular *= 0.5;')
      .replace('#include <opaque_fragment>', 'outgoingLight = max((outgoingLight - 0.18) * 1.08 + 0.18, 0.0) * 1.04;\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'ctr|' + k0;
  mat.needsUpdate = true;
}

// Movimiento de brazos, piernas y armas sin esqueleto: la tarjeta gráfica balancea las piernas al andar
// (en la caballería, las patas delanteras contra las traseras), mece brazos y armas en sentido contrario
// girando en el hombro, empuja el arma hacia delante al golpear y, parados, respiran levemente.
// Cada soldado lleva su fase, cuánto anda y su golpe (atributo por instancia).
function movimientoTropa(partes, mallas, H, n, cat) {
  const datos = new Float32Array(n * 3), at = new THREE.InstancedBufferAttribute(datos, 3); at.setUsage(THREE.DynamicDrawUsage);
  const k = x => (x * H).toFixed(4), cab = cat === 'caballeria', col = cat === 'colosos';
  partes.forEach((p, i) => {
    p.geo.setAttribute('aMov', at); mallas[i].geometry = p.geo;
    if (p.mat.userData.mov) return; p.mat.userData.mov = true; // material compartido entre partidas: se prepara una sola vez
    const mat = p.mat, prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev.call(mat, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMov;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
{ float u = position.y / ${H.toFixed(4)}, v = position.x / ${H.toFixed(4)}, zf = position.z / ${H.toFixed(4)};
  float sw = sin(aMov.x) * aMov.y, sw2 = sin(aMov.x + 1.5708) * aMov.y, br = sin(aMov.x * 0.17) * (1.0 - aMov.y);
  ${cab ? `// patas del caballo: delanteras contra traseras, y cada par alternando izquierda y derecha
  float ladoZ = smoothstep(-0.06, 0.06, zf) * 2.0 - 1.0, ladoX = smoothstep(-0.03, 0.03, v) * 2.0 - 1.0;
  float pata = 1.0 - smoothstep(0.2, 0.34, u);
  transformed.z += ladoZ * ladoX * sw * pata * (0.34 - u) * ${k(0.45)};
  transformed.y += max(0.0, ladoZ * ladoX * sw2) * pata * ${k(0.025)};
  float arm = smoothstep(0.1, 0.17, abs(v)) * smoothstep(0.5, 0.6, u), lado = smoothstep(-0.03, 0.03, v) * 2.0 - 1.0, piv = 0.82;` :
  `// piernas: balanceo desde la cadera, el pie levanta un poco al avanzar
  float lado = smoothstep(-0.035, 0.035, v) * 2.0 - 1.0;
  float pierna = 1.0 - smoothstep(0.26, 0.4, u);
  transformed.z += lado * sw * pierna * (0.4 - u) * ${k(col ? 0.32 : 0.4)};
  transformed.y += max(0.0, lado * sw2) * pierna * ${k(0.02)};
  float arm = smoothstep(0.1, 0.17, abs(v)) * smoothstep(0.32, 0.44, u), piv = 0.7;`}
  // brazos y armas: giran en el hombro, al contrario que la pierna de su lado (por encima del hombro el arma se inclina)
  transformed.z -= lado * sw * arm * (piv - u) * ${k(0.3)};
  transformed.z += arm * br * (piv - u) * ${k(0.03)};
  // al golpear, brazos y arma se lanzan hacia delante
  transformed.z += arm * aMov.z * max(0.0, u - 0.3) * ${k(0.32)};
  transformed.y -= arm * aMov.z * max(0.0, u - piv) * ${k(0.18)};
  // respiración del torso (parado)
  transformed.y += br * smoothstep(0.4, 0.9, u) * ${k(0.008)};
}`);
    };
    mat.customProgramCacheKey = () => 'mov' + (cab ? 'c' : col ? 'g' : '') + '|' + k0;
    mat.needsUpdate = true;
  });
  return { datos, at };
}
