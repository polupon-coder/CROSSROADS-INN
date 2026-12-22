// Peligros del terreno, lo que se ve: gusano gigante de la arena, géiseres de lava, ents y placas de hielo.
// Todo sigue el reloj de la batalla (mundo.t), así que se detiene con la pausa.
import * as THREE from 'three';
import { peligrosDe, GEISER, HIELO, CRISTAL, RAYO } from '../peligros.js';
import { geoFacetada } from './escena.js';
import { modeloObjeto } from '../terreno3d.js';

const lambert = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
const azar = (a, b) => a + Math.random() * (b - a);
// Acabado triangulado como el del terreno: cada triángulo con su propio tono
function facetar(obj, min = 0.74) {
  obj.traverse(o => { if (!o.isMesh || !o.material.isMeshLambertMaterial || o.userData.facetado) return;
    o.geometry = geoFacetada(o.geometry, min); o.material.vertexColors = true; o.material.needsUpdate = true; o.userData.facetado = true; });
  return obj;
}

// Relieve irregular: cada vértice se desplaza un poco al azar (los vértices repetidos, igual: sin grietas)
function rugoso(geo, k) {
  const P = geo.attributes.position, mapa = new Map();
  for (let i = 0; i < P.count; i++) {
    const c = P.getX(i).toFixed(3) + P.getY(i).toFixed(3) + P.getZ(i).toFixed(3);
    let d = mapa.get(c); if (!d) mapa.set(c, d = [(Math.random() - 0.5) * k, (Math.random() - 0.5) * k, (Math.random() - 0.5) * k]);
    P.setXYZ(i, P.getX(i) + d[0], P.getY(i) + d[1], P.getZ(i) + d[2]);
  }
  return geo;
}
// Disco que se pega al suelo (sigue las alturas del terreno), con el borde algo irregular
function discoSuelo(M, x, z, r, dy, mat, irr = 0.12, segs = 22, anillos = 4, aleat = 0) {
  const pos = [], idx = [], ph = Math.random() * 6.28;
  pos.push(0, M.alturaPaso(x, z) + dy, 0);
  for (let k = 1; k <= anillos; k++) for (let a = 0; a < segs; a++) {
    const an = a / segs * Math.PI * 2, f = k === anillos ? (1 + irr * Math.sin(an * 3 + ph) * Math.sin(an * 2 - ph * 0.7)) * (1 + (Math.random() - 0.5) * aleat) : 1;
    const ja = k < anillos ? (Math.random() - 0.5) * 0.9 / segs * 6.28 : 0, rr = r * k / anillos * f * (k < anillos ? 1 + (Math.random() - 0.5) * 0.3 / k : 1), px = Math.cos(an + ja) * rr, pz = Math.sin(an + ja) * rr;
    pos.push(px, M.alturaPaso(x + px, z + pz) + dy, pz);
  }
  for (let a = 0; a < segs; a++) idx.push(0, 1 + (a + 1) % segs, 1 + a);
  for (let k = 1; k < anillos; k++) for (let a = 0; a < segs; a++) {
    const i0 = 1 + (k - 1) * segs + a, i1 = 1 + (k - 1) * segs + (a + 1) % segs, j0 = i0 + segs, j1 = i1 + segs;
    idx.push(i0, i1, j1, i0, j1, j0);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  const m = new THREE.Mesh(ng, mat); m.position.set(x, 0, z); m.receiveShadow = true; return facetar(m, aleat ? 0.7 : 0.8);
}
// Grieta: tira de triángulos sobre el suelo que se estrecha hacia la punta
function grieta(M, x, z, a0, largo, ancho, dy) {
  const pos = [], n = 5; let a = a0, px = x, pz = z;
  const pts = [[px, pz]];
  for (let k = 0; k < n; k++) { a += (Math.random() - 0.5) * 0.9; px += Math.cos(a) * largo / n; pz += Math.sin(a) * largo / n; pts.push([px, pz]); }
  for (let k = 0; k < n; k++) {
    const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], d = Math.atan2(z1 - z0, x1 - x0) + Math.PI / 2;
    const w0 = ancho * (1 - k / n), w1 = ancho * (1 - (k + 1) / n);
    const P = (xx, zz, w, s) => [xx + Math.cos(d) * w * s, M.alturaPaso(xx, zz) + dy, zz + Math.sin(d) * w * s];
    const A = P(x0, z0, w0, 1), B = P(x0, z0, w0, -1), C = P(x1, z1, w1, 1), D = P(x1, z1, w1, -1);
    pos.push(...A, ...C, ...B, ...B, ...C, ...D);
  }
  return pos;
}

export class PeligrosVisual {
  constructor(escena) {
    this.E = escena; this.M = escena.mapa; this.S = escena.escena;
    this.gusanos = []; this.golpes = []; this.brotes = []; this.t = 0;
    const P = peligrosDe(this.M);
    this.tipo = P ? P.tipo : null;
    this.items = P ? P.lista.map(p => this.crear(P.tipo, p)) : [];
  }
  crear(tipo, p) {
    const M = this.M, y = M.alturaPaso(p.x, p.z), o = { ...p, y, tipo };
    if (tipo === 'geiser') {
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
      // suelo chamuscado: oscurece el propio terreno (conserva su trama y su tono), sin mancha de color propio
      g.add(discoSuelo(M, 0 + p.x, p.z, 3.4, 0.06, new THREE.MeshBasicMaterial({ color: 0xb59a8c, transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -2 }), 0.2, 16, 3, 0.25));
      g.children[0].position.set(0, 0, 0);
      const brillo = discoSuelo(M, p.x, p.z, 1.7, 0.16, new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6 }), 0.25, 12, 2);
      brillo.position.set(0, 0, 0); brillo.renderOrder = 4; g.add(brillo);
      // columna de lava (conos abiertos que crecen al reventar)
      const cono = (r, c, op) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, 1, 7, 3, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.y = y; m.visible = false; m.renderOrder = 6; g.add(m); return m; };
      o.columna = [cono(2.4, 0xff6a1a, 0.55), cono(1.3, 0xffc860, 0.7)];
      facetar(g);
      this.bordeGeiser(g, p); // borde de rocas del respiradero: las mismas rocas que el mapa
      this.S.add(g); o.g = g; o.brillo = brillo; o.humo = Math.random() * 2;
    } else if (tipo === 'ent') {
      o.g = facetar(this.ent(p), 0.55); this.S.add(o.g);
      // árbol más cercano: su copa se copia para que el ent se confunda con el bosque
      let dm = 1e9; for (const a of this.M.objetos || []) if (/^arbol/.test(a.t)) { const d = Math.hypot(a.x - p.x, a.z - p.z); if (d < dm) { dm = d; o.arbol = a; } }
    } else if (tipo === 'hielo') {
      const r = HIELO.radio;
      o.hielo = discoSuelo(M, p.x, p.z, r, 0.09, lambert(0xc6e4ef, { transparent: true, opacity: 0.62, emissive: 0x061620, polygonOffset: true, polygonOffsetFactor: -2 }), 0.18, 11, 3, 0.35);
      o.agua = discoSuelo(M, p.x, p.z, r * 0.95, 0.07, new THREE.MeshLambertMaterial({ color: 0x3f88a8, emissive: 0x081c24, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 0.18, 11, 3, 0.3);
      // para romperse en pedazos: cada triángulo gira y se hunde por su cuenta
      { const P = o.hielo.geometry.attributes.position; o.base = Float32Array.from(P.array); o.piezas = [];
        for (let i = 0; i < P.count; i += 3) { const cx = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, cy = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, cz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
          const flota = Math.random() < 0.4; // unas flotan (algunas de canto, hacia arriba) y el resto se hunde
          o.piezas.push({ c: new THREE.Vector3(cx, cy, cz), eje: new THREE.Vector3(azar(-1, 1), 0, azar(-1, 1)).normalize(), giro: azar(0.5, 1.4) * (Math.random() < 0.5 ? -1 : 1), baja: azar(0.6, 1.6), ret: Math.random() * 0.35, flota, inc: flota ? (Math.random() < 0.5 ? azar(0.55, 0.95) : azar(0.12, 0.3)) : 0, ph: Math.random() * 6.28 }); }
        o.hielo.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage); }
      o.agua.visible = false;
      o.borde = this.E.mallaFx('anillo', 0x3f7f9f, 0, true); o.borde.position.set(p.x, y + 0.2, p.z); o.borde.scale.setScalar(r * 1.02);
      // grietas por etapas (1, 2, 3): cada vez más largas y numerosas
      o.grietas = [1, 2, 3].map(e => {
        const pos = [];
        for (let k = 0; k < 2 + e; k++) pos.push(...grieta(M, p.x + azar(-1, 1), p.z + azar(-1, 1), Math.random() * 6.28, r * (0.35 + e * 0.18) * azar(0.8, 1.1), 0.1 + e * 0.03, 0.15));
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x1c4a64, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8 }));
        m.renderOrder = 3; m.visible = false; this.S.add(m); return m;
      });
      // trozos de hielo que flotan cuando se rompe
      o.trozos = Array.from({ length: 12 }, (_, k) => {
        const m = new THREE.Mesh(rugoso(new THREE.CylinderGeometry(1, 1, 0.32, 3 + Math.floor(Math.random() * 4), 1), 0.22), lambert(k % 3 ? 0xd8eef6 : 0xc2e2ee, { transparent: true, opacity: 0.9 }));
        facetar(m, 0.72); const a = k / 12 * 6.28 + azar(-0.3, 0.3), d = r * azar(0.15, 0.78); m.position.set(p.x + Math.cos(a) * d, y, p.z + Math.sin(a) * d);
        const tam = k < 5 ? azar(1.4, 2) : azar(0.7, 1.3); m.scale.set(tam * azar(0.8, 1.2), 1, tam * azar(0.6, 0.9)); m.rotation.order = 'YXZ'; m.rotation.y = Math.random() * 6.28; m.visible = false; this.S.add(m);
        return { m, ph: Math.random() * 6.28, inc: k % 3 === 0 ? azar(0.6, 1.05) : azar(0.05, 0.25), lado: Math.random() < 0.5 ? -1 : 1 };
      });
      this.S.add(o.hielo, o.agua); o.etapa = 0; o.tEtapa = -9; o.roto = -1; o.helado = -99;
    }
    return o;
  }
  // Ent: árbol que camina. Silueta estilizada y asimétrica: tronco torcido, copa grande ladeada,
  // brazos de rama largos y quebrados (uno más largo que el otro), raíces por piernas y ojos que brillan
  async bordeGeiser(g, p) {
    const M = this.M, cuenta = {};
    for (const o of M.objetos || []) if (/^rocas?_/.test(o.t) && !/alta|pico|grande/.test(o.t)) cuenta[o.t] = (cuenta[o.t] || 0) + 1;
    const tipos = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a]);
    let mod = null; for (const t of [...tipos, M.roca, 'roca_orca_normal']) { if (!t) continue; try { mod = await modeloObjeto(t); break; } catch (e) { /* sin modelo: el siguiente */ } }
    if (!mod) return;
    const tam = Math.max(mod.tam.x, mod.tam.z, 0.01);
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * 6.28 + Math.random() * 0.4, r = 2.5 + Math.random() * 0.8, px = Math.cos(a) * r, pz = Math.sin(a) * r, s = azar(1.0, 1.9) / tam;
      const roca = new THREE.Group(); for (const q of mod.partes) { const m = new THREE.Mesh(q.geo, q.mat); m.castShadow = true; m.receiveShadow = true; roca.add(m); }
      roca.position.set(px, M.alturaPaso(p.x + px, p.z + pz) - mod.tam.y * s * 0.3, pz); roca.rotation.set(azar(-0.25, 0.25), Math.random() * 6.28, azar(-0.25, 0.25)); roca.scale.set(s, s * 0.75, s); g.add(roca);
    }
  }
  ent(p) {
    const tono = this.M.tono, hoja = tono === 'otono' ? 0xb4652c : tono === 'selva' ? 0x4a7a32 : 0x5a8434, hoja2 = tono === 'otono' ? 0x8e4a22 : tono === 'selva' ? 0x3a6428 : 0x486a2a, hoja3 = tono === 'otono' ? 0xc98a3a : tono === 'selva' ? 0x5c8a3a : 0x6e9a40;
    const corteza = lambert(0x5a4030), corteza2 = lambert(0x47321f), corteza3 = lambert(0x6c4e36);
    const hueco = new THREE.MeshBasicMaterial({ color: 0x120c07 }), hongo = lambert(0xcbb487), musgo = lambert(hoja2);
    const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
    const m = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, padre = cuerpo) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; padre.add(o); return o; };
    const nudo = (r, k = 0.3) => rugoso(new THREE.IcosahedronGeometry(r, 1), r * k);
    // tramo de tronco esculpido: el radio cambia a lo alto (perfil), se retuerce y lleva bultos
    const tronco = (perfil, h, lados = 10, giro = 0.35, haciaAbajo = false) => {
      const segs = perfil.length - 1, geo = new THREE.CylinderGeometry(1, 1, h, lados, segs * 2, false).translate(0, haciaAbajo ? -h / 2 : h / 2, 0), P = geo.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const y = P.getY(i), t = haciaAbajo ? -y / h : y / h, f = t * segs, k = Math.min(segs - 1, Math.floor(f)), u = f - k, r = perfil[k] + (perfil[k + 1] - perfil[k]) * u;
        const a = Math.atan2(P.getZ(i), P.getX(i)) + giro * t, bulto = 1 + 0.1 * Math.sin(a * 3 + t * 7) + 0.06 * Math.sin(a * 5 - t * 11);
        P.setXYZ(i, Math.cos(a) * r * bulto, y, Math.sin(a) * r * bulto);
      }
      return rugoso(geo, perfil[0] * 0.14);
    };
    // vetas de la corteza: tiras finas y rugosas pegadas al tronco
    const vetas = (r0, r1, h, padre, n = 6) => { for (let k = 0; k < n; k++) { const a = k / n * 6.28 + azar(-0.3, 0.3), rr = (r0 + r1) / 2 * 0.98, L = h * azar(0.55, 0.9);
      m(rugoso(new THREE.BoxGeometry(0.15, L, 0.14, 1, 3, 1), 0.07), k % 2 ? corteza2 : corteza3, Math.sin(a) * rr, h * 0.5, Math.cos(a) * rr, (r0 - r1) / h * Math.cos(a) * -1, a, (r0 - r1) / h * Math.sin(a), padre); } };
    // ramita con un mechón de hojas en la punta
    const ramita = (padre, x, y, z, rx, rz, L = 1.1, mata = 0.32) => {
      const r = new THREE.Group(); r.position.set(x, y, z); r.rotation.set(rx, 0, rz); padre.add(r);
      m(rugoso(new THREE.ConeGeometry(0.08, L, 4).translate(0, L / 2, 0), 0.03), corteza2, 0, 0, 0, 0, 0, 0, r);
      if (mata) m(nudo(mata, 0.35), musgo, 0, L, 0, 0, 0, 0, r).userData.hoja = true;
    };

    // ---- piernas: muslo, rodilla nudosa, espinilla y un pie de raíces abiertas que se agarran al suelo
    const piernas = [[-1, -0.22], [1, 0.26]].map(([s, paso]) => {
      const cad = new THREE.Group(); cad.position.set(s * 0.52, 2.45, 0); cad.rotation.set(paso, 0, s * 0.1); cuerpo.add(cad);
      m(tronco([0.46, 0.4, 0.34], 1.3, 8, 0.4 * s, true), corteza2, 0, 0, 0, 0, 0, 0, cad);
      const rod = new THREE.Group(); rod.position.y = -1.25; rod.rotation.x = -paso * 1.4; cad.add(rod);
      m(nudo(0.4), corteza3, 0, 0, 0.06, 0, 0, 0, rod);
      m(tronco([0.34, 0.3, 0.36], 1.15, 8, -0.3 * s, true), corteza2, 0, 0, 0, 0, 0, 0, rod);
      const pie = new THREE.Group(); pie.position.y = -1.15; pie.rotation.x = paso * 0.4; rod.add(pie);
      m(nudo(0.42, 0.35), corteza, 0, 0.02, 0.08, 0, 0, 0, pie);
      for (let k = 0; k < 6; k++) { // dedos-raíz: hacia delante y a los lados, pegados al suelo, alguno se hunde
        const a = (k / 5 - 0.5) * 2.6 + (s > 0 ? 0.15 : -0.15), L = azar(1.0, 1.9) * (k === 0 || k === 5 ? 0.8 : 1);
        m(rugoso(new THREE.ConeGeometry(0.15, L, 5).translate(0, L / 2, 0), 0.05), k % 2 ? corteza2 : corteza, Math.sin(a) * 0.25, -0.05, Math.cos(a) * 0.25, Math.PI / 2 + azar(0.05, 0.3), 0, -a, pie);
      }
      m(rugoso(new THREE.ConeGeometry(0.13, 1.4, 4).translate(0, 0.7, 0), 0.05), corteza2, 0, 0, -0.2, -Math.PI / 2 - 0.3, 0, 0, pie); // talón
      return cad;
    });
    m(nudo(0.78, 0.25), corteza2, 0, 2.5, 0); // cadera

    // ---- torso: pecho ancho que se estrecha hacia el cuello, retorcido
    const t1 = new THREE.Group(); t1.position.set(0, 2.35, 0); t1.rotation.z = 0.06; cuerpo.add(t1);
    m(tronco([0.78, 0.74, 0.86, 0.98, 0.84], 2.9, 11, 0.45), corteza, 0, 0, 0, 0, 0, 0, t1); vetas(0.8, 0.84, 2.9, t1, 8);
    // hongos de repisa en un costado y musgo en los hombros
    [[0.92, 1.0, 0.1, 0.34], [0.95, 1.35, -0.25, 0.26], [0.88, 0.7, 0.35, 0.2]].forEach(([x, y, z, r]) => { const h = m(new THREE.CylinderGeometry(r, r * 0.9, r * 0.28, 7, 1, false, -Math.PI / 2, Math.PI), hongo, x, y, z, 0, Math.PI / 2 - Math.atan2(z, x), 0, t1); h.scale.z = 0.8; });
    for (const s of [-1, 1]) m(nudo(0.55, 0.4), musgo, s * 0.7, 2.85, -0.1, 0, 0, 0, t1).scale.set(1.1, 0.45, 1);
    m(nudo(0.5, 0.4), musgo, -0.5, 1.2, -0.7, 0, 0, 0, t1).scale.set(1, 0.5, 0.7);
    m(nudo(0.3, 0.4), musgo, 0.3, 0.4, 0.75, 0, 0, 0, t1).scale.set(1.2, 0.5, 0.6);
    for (const k of [0, 1, 2].map(i => i)) ramita(t1, [-0.75, 0.82, 0.2][k], [1.6, 2.1, 1.0][k], [-0.2, -0.3, -0.8][k], [-0.3, 0.2, -1.1][k], [0.9, -1.0, 0.3][k], azar(0.8, 1.3), 0.28);

    // ---- cabeza: tramo del tronco con la cara (ceño, cuencas hondas, ojos, nariz de nudo, boca abierta y barba de musgo)
    const t2 = new THREE.Group(); t2.position.set(0, 2.8, 0); t2.rotation.set(0.05, 0, -0.12); t1.add(t2);
    m(tronco([0.82, 0.76, 0.68, 0.52], 2.3, 10, -0.3), corteza, 0, 0, 0, 0, 0, 0, t2); vetas(0.76, 0.56, 2.3, t2, 6);
    for (const s of [-1, 1]) { // ceño: dos cuñas inclinadas sobre los ojos
      m(rugoso(new THREE.BoxGeometry(0.5, 0.2, 0.34), 0.05), corteza2, s * 0.24, 1.6, 0.66, 0.35, s * -0.25, s * 0.32, t2);
      m(nudo(0.17, 0.15), hueco, s * 0.22, 1.36, 0.6, 0, 0, 0, t2).scale.set(1.15, 0.85, 0.5); // cuenca
    }
    const ojoMat = new THREE.MeshBasicMaterial({ color: 0xd8f05a, transparent: true, opacity: 0.5 });
    const ojos = [-1, 1].map(s => m(new THREE.IcosahedronGeometry(0.11, 0), ojoMat, s * 0.22, 1.36, 0.69, 0, 0, 0, t2));
    m(nudo(0.17, 0.3), corteza3, 0, 1.12, 0.76, 0, 0, 0, t2).scale.set(0.8, 1.3, 1); // nariz
    m(rugoso(new THREE.ConeGeometry(0.1, 0.5, 4), 0.03), corteza2, 0.02, 0.98, 0.86, 1.2, 0, 0, t2);
    m(new THREE.BoxGeometry(0.46, 0.16, 0.2), hueco, 0, 0.7, 0.66, -0.1, 0, 0.06, t2); // boca
    for (let k = 0; k < 4; k++) m(rugoso(new THREE.ConeGeometry(0.05, 0.16, 3), 0.01), corteza3, -0.15 + k * 0.1, 0.79, 0.74, Math.PI, 0, 0, t2); // dientes de astilla
    m(rugoso(new THREE.BoxGeometry(0.56, 0.12, 0.3), 0.04), corteza2, 0, 0.58, 0.7, 0.2, 0, 0, t2); // labio
    for (let k = 0; k < 13; k++) { const x = (k / 12 - 0.5) * 0.85, L = azar(0.6, 1.4) * (1 - Math.abs(x) * 0.7), atras = k % 2 ? 0 : 0.08; // barba de musgo en dos capas
      m(rugoso(new THREE.ConeGeometry(0.15, L, 4).translate(0, -L / 2, 0), 0.05), musgo, x, 0.56 + atras, 0.66 - Math.abs(x) * 0.3 - atras, azar(-0.3, 0), azar(0, 3), x * 0.5, t2); }

    // ---- copa: último tramo que se abre en ramas hacia arriba (la copa del árbol vecino se pone encima)
    const t3 = new THREE.Group(); t3.position.set(0, 2.2, 0); t3.rotation.set(-0.12, 0, 0.2); t2.add(t3);
    m(tronco([0.54, 0.42, 0.26], 2.1, 9, 0.5), corteza, 0, 0, 0, 0, 0, 0, t3); vetas(0.5, 0.3, 2.1, t3, 5);
    [[-0.3, 0.9, 0.8, 2.6], [0.35, 1.1, -0.7, 2.4], [0, 0.6, 0.3, 2.0], [-0.25, 1.3, -0.4, 1.8]].forEach(([x, y, rz, L]) => {
      const r = new THREE.Group(); r.position.set(x, y, 0); r.rotation.set(azar(-0.4, 0.4), 0, rz); t3.add(r);
      m(rugoso(new THREE.ConeGeometry(0.2, L, 5).translate(0, L / 2, 0), 0.06), corteza2, 0, 0, 0, 0, 0, 0, r);
      ramita(r, 0, L * 0.6, 0, azar(-0.5, 0.5), -rz * 0.8, 0.9, 0);
    });
    const copa = new THREE.Group(); copa.position.set(0, 2.0, -1.0); t3.add(copa); // copa propia (solo si no hay árbol que copiar), algo echada hacia atrás: deja ver la cara
    [[0.3, 0.9, -0.2, 2.6, hoja], [-1.9, 0.2, 0.3, 1.9, hoja2], [2.2, 0.6, -0.5, 2.2, hoja3], [1.0, 2.4, -0.4, 1.8, hoja2], [-0.9, 2.0, -0.8, 1.6, hoja],
     [3.6, -0.4, 0.2, 1.4, hoja2], [-0.2, 0.4, 1.6, 1.5, hoja3], [1.4, -0.6, 1.2, 1.2, hoja], [-2.8, -0.6, -0.6, 1.2, hoja3], [0.6, 3.5, -0.9, 1.1, hoja]].forEach(([x, y, z, r, c]) => {
      const b = m(rugoso(new THREE.IcosahedronGeometry(r, 1), r * 0.22), lambert(c), x, y, z, Math.random() * 3, Math.random() * 3, 0, copa); b.scale.set(azar(0.9, 1.2), azar(0.7, 0.9), azar(0.9, 1.15)); });

    // ---- brazos: hombro nudoso, brazo, codo, antebrazo y una mano de cinco dedos de rama en dos falanges.
    // El izquierdo, más largo y fino; el derecho, más corto y grueso
    const brazo = (s, [L1, L2], r, y) => {
      const hombro = new THREE.Group(); hombro.position.set(s * 0.95, y, 0.05); t1.add(hombro);
      m(nudo(r * 1.5, 0.3), corteza3, 0, 0, 0, 0, 0, 0, hombro).scale.set(1, 0.85, 1);
      m(tronco([r, r * 0.9, r * 0.8], L1, 7, 0.5 * s, true), corteza, 0, 0, 0, 0, 0, 0, hombro);
      const codo = new THREE.Group(); codo.position.y = -L1; codo.rotation.set(azar(0.25, 0.45), 0, s * -0.12); hombro.add(codo);
      m(nudo(r * 1.15, 0.3), corteza2, 0, 0, 0, 0, 0, 0, codo);
      m(tronco([r * 0.8, r * 0.7, r * 0.62], L2, 7, -0.4 * s, true), corteza3, 0, 0, 0, 0, 0, 0, codo);
      m(nudo(0.5, 0.35), musgo, s * 0.2, -L2 * 0.4, -0.15, 0, 0, 0, codo).userData.hoja = true; // mata de hojas en el antebrazo
      ramita(codo, s * r * 0.7, -L2 * 0.55, 0, 0.3, s * 1.2, 1.0, 0.3);
      const mano = new THREE.Group(); mano.position.y = -L2; codo.add(mano);
      m(nudo(r * 1.05, 0.35), corteza2, 0, -0.1, 0, 0, 0, 0, mano).scale.set(1.1, 1, 0.8);
      for (let k = 0; k < 5; k++) { // dedos: dos falanges que se curvan hacia dentro
        const pulgar = k === 4, a = pulgar ? s * 1.1 : (k - 1.5) * 0.28, f = new THREE.Group();
        f.position.set(Math.sin(a) * r * 0.9, -0.2, pulgar ? 0.2 : Math.cos(a) * 0.1); f.rotation.set(pulgar ? 0.6 : 0.15, 0, a * 0.8); mano.add(f);
        const l1 = azar(0.55, 0.8) * (pulgar ? 0.8 : 1), l2 = l1 * azar(0.7, 0.95);
        m(rugoso(new THREE.CylinderGeometry(0.085, 0.07, l1, 4).translate(0, -l1 / 2, 0), 0.02), corteza2, 0, 0, 0, 0, 0, 0, f);
        const f2 = new THREE.Group(); f2.position.y = -l1; f2.rotation.x = pulgar ? -0.5 : 0.5; f.add(f2);
        m(rugoso(new THREE.ConeGeometry(0.07, l2, 4).rotateX(Math.PI).translate(0, -l2 / 2, 0), 0.02), corteza2, 0, 0, 0, 0, 0, 0, f2);
      }
      hombro.rotation.z = s * 0.28; return hombro;
    };
    const brazos = [brazo(-1, [2.3, 2.3], 0.27, 2.65), brazo(1, [2.0, 2.0], 0.33, 2.5)];
    g.scale.setScalar(0.78);
    const mira = Math.atan2(this.M.ancho / 2 - p.x, this.M.alto / 2 - p.z); // en reposo mira hacia el centro del campo
    g.position.set(p.x, this.M.alturaPaso(p.x, p.z) - 0.1, p.z); g.rotation.y = mira;
    g.traverse(o => { if (o.isMesh && o.material === musgo) o.userData.hoja = true; }); // el musgo toma las hojas de los árboles vecinos
    g.userData = { cuerpo, brazos, piernas, ojos, ojoMat, rot: mira, copa, t3, corteza: [corteza, corteza2, corteza3] };
    return g;
  }

  // Copa del ent igual que la de los árboles de alrededor (el mismo modelo y material): al principio no se distingue
  copaMimetica(o) {
    const T = this.E.terreno, a = o.arbol; if (!a) { o.copaLista = true; return; }
    if (!T || !T.objetos) return;
    const partes = new Map();
    for (const im of T.objetos.children) if (im.isInstancedMesh && im.userData.tipo === a.t && !im.userData.lodLejos && im.material.colorWrite !== false && !partes.has(im.material.uuid)) partes.set(im.material.uuid, im);
    if (!partes.size) return; // los árboles aún se están cargando
    o.copaLista = true;
    const geos = [...partes.values()].map(im => { const g = im.geometry.index ? im.geometry.toNonIndexed() : im.geometry.clone(); g.computeBoundingBox(); return { g, mat: im.material }; });
    const H = Math.max(...geos.map(q => q.g.boundingBox.max.y)), y0 = H * 0.42;
    const copa = new THREE.Group(), caja = new THREE.Box3();
    for (const { g, mat } of geos) {
      const P = g.attributes.position, keep = [];
      for (let i = 0; i < P.count; i += 3) if ((P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3 > y0) keep.push(i);
      if (!keep.length) continue;
      const ng = new THREE.BufferGeometry();
      for (const [nom, at] of Object.entries(g.attributes)) { const k = at.itemSize, arr = new Float32Array(keep.length * 3 * k);
        keep.forEach((i, n) => { for (let v = 0; v < 3; v++) for (let c = 0; c < k; c++) arr[(n * 3 + v) * k + c] = at.getComponent(i + v, c); }); ng.setAttribute(nom, new THREE.BufferAttribute(arr, k)); }
      ng.computeBoundingBox(); ng.computeBoundingSphere(); caja.union(ng.boundingBox);
      const m = new THREE.Mesh(ng, mat); m.castShadow = true; m.receiveShadow = true; copa.add(m);
    }
    if (!copa.children.length) return;
    const u = o.g.userData, G = o.g.scale.x, sc = (a.s || 1) / G, c = caja.getCenter(new THREE.Vector3());
    o.g.updateMatrixWorld(true);
    const base = u.t3.localToWorld(new THREE.Vector3(0, 1.4, -0.2)); u.cuerpo.worldToLocal(base);
    copa.scale.setScalar(sc); copa.rotation.y = (a.r || 0) - o.g.rotation.y;
    const off = new THREE.Vector3(c.x, y0, c.z).multiplyScalar(sc).applyAxisAngle(new THREE.Vector3(0, 1, 0), copa.rotation.y);
    copa.position.copy(base).sub(off);
    u.cuerpo.add(copa); u.copa.visible = false;
    this.troncoMimetico(o, geos, H, y0);
  }

  // Tronco, raíces, brazos y matas del ent con el mismo material y los mismos trozos de textura que los árboles de alrededor
  troncoMimetico(o, geos, H, y0) {
    const mat = geos.find(q => q.mat.map)?.mat; if (!mat) return;
    let px = null, iw = 0, ih = 0;
    try { const img = mat.map.image; if (img && img.width) { const cv = document.createElement('canvas'); iw = cv.width = Math.min(256, img.width); ih = cv.height = Math.min(256, img.height);
      const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, iw, ih); px = cx.getImageData(0, 0, iw, ih).data; } } catch (e) { px = null; }
    const col = (u, v) => { if (!px) return null; let x = ((u % 1) + 1) % 1, y = ((v % 1) + 1) % 1; if (mat.map.flipY) y = 1 - y;
      const i = (Math.min(ih - 1, y * ih | 0) * iw + Math.min(iw - 1, x * iw | 0)) * 4; return [px[i], px[i + 1], px[i + 2]]; };
    const tronco = [], hojas = [];
    for (const { g, mat: mt } of geos) {
      if (mt !== mat || !g.attributes.uv) continue;
      const P = g.attributes.position, U = g.attributes.uv, bb = g.boundingBox, mx = (bb.min.x + bb.max.x) / 2, mz = (bb.min.z + bb.max.z) / 2;
      for (let i = 0; i < P.count; i += 3) {
        const cx = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3 - mx, cy = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, cz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3 - mz;
        const uv = [U.getX(i), U.getY(i), U.getX(i + 1), U.getY(i + 1), U.getX(i + 2), U.getY(i + 2)], c = col((uv[0] + uv[2] + uv[4]) / 3, (uv[1] + uv[3] + uv[5]) / 3);
        const marron = c && c[0] >= c[1] * 0.95 && c[0] > c[2] * 1.1, verde = c && c[1] > c[0] && c[1] >= c[2];
        if (cy < y0 && Math.hypot(cx, cz) < H * 0.14 && (!c || marron)) tronco.push(uv);
        else if (cy > y0 && (!c || verde)) hojas.push(uv);
      }
    }
    if (!tronco.length) return;
    const corteza = new Set(o.g.userData.corteza);
    o.g.traverse(m => {
      if (!m.isMesh) return;
      const lista = corteza.has(m.material) ? tronco : m.userData.hoja && hojas.length ? hojas : null; if (!lista) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, n = g.attributes.position.count, uv = new Float32Array(n * 2);
      let k = Math.random() * lista.length | 0; // triángulos seguidos con trozos de textura seguidos
      for (let i = 0; i < n; i += 3) { const t = lista[k++ % lista.length]; for (let v = 0; v < 6 && i * 2 + v < uv.length; v++) uv[i * 2 + v] = t[v]; }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.geometry = g; m.material = mat; m.receiveShadow = true;
    });
  }

  // ---------- eventos ----------
  marca(d, color, oscuro = false) {
    const E = this.E, y = this.M.alturaPaso(d.x, d.z) + 0.25;
    const anillo = E.mallaFx('anillo', color, 0, oscuro), disco = E.mallaFx('disco', color, 0, oscuro);
    anillo.position.set(d.x, y + 0.05, d.z); disco.position.set(d.x, y, d.z); anillo.scale.setScalar(d.r); disco.scale.setScalar(d.r);
    return { anillo, disco, y };
  }
  geiserAviso(d) { this.golpes.push({ ...d, tipo: 'geiser', ...this.marca(d, 0xff6a2a), t1: d.t0 - GEISER.aviso, k: 0.22 }); } // marca mucho más suave que la del dragón
  geiserAtaque(d) {
    const E = this.E, y = this.M.alturaPaso(d.x, d.z), v = this.golpes.find(o => o.tipo === 'geiser' && o.t0 === d.t0 && o.i === d.i); if (v) v.golpe = true;
    E.onda(d.x, y, d.z, d.r * 1.5, 0xff7a20, 0.7);
    E.chispas(d.x, y + 0.6, d.z, 0xffb040, 24, 9, 0.8, 1.1);
    E.luzImpacto(d.x, y + 3, d.z, 0xff7a20, 90, 0.9);
    E.humoOscuro(d.x, y, d.z, 1.5, 0x2a2420, 12, 2.4);
    E.temblor(0.35, 0.5);
    if (E.terreno?.mancha) E.terreno.mancha(d.x, d.z, d.r * 0.5, 'fuego');
    const it = this.items[d.i]; if (it) it.erupcion = d.t0;
  }
  entAviso(d) {
    this.golpes.push({ ...d, tipo: 'ent', ...this.marca(d, 0xb8e05a), t1: d.t0 - 1.6 });
    const it = this.items[d.i]; if (it) { it.ataque = d; it.g.userData.rot = Math.atan2(d.x - it.x, d.z - it.z); }
  }
  entGolpe(d) {
    const E = this.E, y = this.M.alturaPaso(d.x, d.z), v = this.golpes.find(o => o.tipo === 'ent' && o.t0 === d.t0 && o.i === d.i); if (v) v.golpe = true;
    E.onda(d.x, y, d.z, d.r * 1.4, 0xc8e070, 0.6);
    E.escombros(d.x, y, d.z, 14, 0x5a4030);
    E.humoOscuro(d.x, y, d.z, d.r * 0.6, 0x6a5a40, 10, 1.4);
    E.temblor(0.45, 0.4);
    E.grietas(d.x, y, d.z, d.r * 0.8, 0x6a4a28, 7, 1.8);
    // raíces que salen del suelo en la zona golpeada
    const raices = [];
    for (let k = 0; k < 9; k++) {
      const a = Math.random() * 6.28, r = d.r * Math.sqrt(Math.random()) * 0.85, px = d.x + Math.cos(a) * r, pz = d.z + Math.sin(a) * r;
      const m = new THREE.Mesh(new THREE.ConeGeometry(azar(0.25, 0.45), azar(2, 3.4), 5), lambert(k % 2 ? 0x5a4030 : 0x47321f));
      m.position.set(px, this.M.alturaPaso(px, pz), pz); m.rotation.set(azar(-0.4, 0.4), 0, azar(-0.4, 0.4)); m.castShadow = true; m.scale.setScalar(0.01); facetar(m); this.S.add(m); raices.push(m);
    }
    this.golpes.push({ tipo: 'raices', t0: d.t0, raices });
  }
  hielo(d) {
    const o = this.items[d.i]; if (!o) return;
    const E = this.E, prev = o.etapa; o.etapa = d.e; o.tEtapa = this.t;
    if (d.e === 4) { // se hunde
      o.roto = this.t; o.agua.visible = true; o.agua.material.opacity = 0.82;
      for (const q of o.trozos) q.m.visible = true;
      for (let k = 0; k < 50; k++) { const a = Math.random() * 6.28, r = Math.random() * HIELO.radio; E.particula(o.x + Math.cos(a) * r, o.y + 0.3, o.z + Math.sin(a) * r, k % 3 ? 0xdff4ff : 0x9fd0ea, Math.cos(a) * 2, azar(4, 9), Math.sin(a) * 2, azar(0.4, 0.9), 0.9, 14, true); }
      E.onda(o.x, o.y, o.z, HIELO.radio * 1.4, 0xbfeaff, 0.6);
      E.temblor(0.3, 0.4);
    } else if (d.e === 0 && prev === 4) { o.helado = this.t; o.roto = -1; o.rehacer = true; }
    else if (d.e > prev) E.chispas(o.x, o.y + 0.3, o.z, 0xe8f8ff, 6 + d.e * 4, 4, 0.35, 0.5);
  }
  // cristales lilas que brotan del suelo
  cristalAviso(d) {
    this.golpes.push({ ...d, tipo: 'cristal', ...this.marca(d, 0xc58cff), t1: d.t0 - CRISTAL.aviso, k: 0.9, chispa: 0 });
  }
  cristalGolpe(d) {
    const E = this.E, M = this.M, y = M.alturaPaso(d.x, d.z), v = this.golpes.find(o => o.tipo === 'cristal' && o.t0 === d.t0); if (v) v.golpe = true;
    const g = new THREE.Group(); g.position.set(d.x, 0, d.z);
    const mats = [lambert(0xb47cff, { emissive: 0x3a1466 }), lambert(0xd2a8ff, { emissive: 0x4a2080 }), lambert(0x8a4ee0, { emissive: 0x2a0c50 })];
    const puas = [];
    const pua = (px, pz, h, r, inc, giro, mat) => {
      const piv = new THREE.Group(); piv.position.set(px, M.alturaPaso(d.x + px, d.z + pz) - 0.3, pz); piv.rotation.set(inc * Math.cos(giro), 0, -inc * Math.sin(giro)); g.add(piv);
      const geo = rugoso(new THREE.CylinderGeometry(r * 0.85, r, h * 0.72, 6, 1).translate(0, h * 0.36, 0), r * 0.12);
      const cuerpo = new THREE.Mesh(geo, mat), punta = new THREE.Mesh(new THREE.ConeGeometry(r * 0.85, h * 0.38, 6).translate(0, h * 0.72 + h * 0.19, 0), mat);
      cuerpo.castShadow = punta.castShadow = true; const s = new THREE.Group(); s.add(cuerpo, punta); piv.add(s);
      puas.push({ s, h, ret: Math.hypot(px, pz) / CRISTAL.radio * 0.18 + Math.random() * 0.05 });
    };
    pua(0, 0, 5.2, 0.75, 0.08, Math.random() * 6.28, mats[0]);
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.28 + azar(-0.25, 0.25), r = azar(0.9, CRISTAL.radio * 0.85); pua(Math.cos(a) * r, Math.sin(a) * r, azar(1.6, 3.8) * (1 - r / CRISTAL.radio * 0.4), azar(0.3, 0.55), azar(0.25, 0.65), a, mats[k % 3]); }
    facetar(g, 0.66); this.S.add(g);
    this.brotes.push({ g, puas, t0: d.t0, x: d.x, y, z: d.z, mats });
    E.onda(d.x, y, d.z, d.r * 1.4, 0xc58cff, 0.6);
    E.chispas(d.x, y + 0.8, d.z, 0xe0c0ff, 22, 7, 0.5, 0.8);
    E.luzImpacto(d.x, y + 3, d.z, 0xa060ff, 60, 0.6);
    E.escombros(d.x, y, d.z, 10, 0x6a5a70);
    E.temblor(0.3, 0.35);
  }
  // rayos con la lluvia
  rayoAviso(d) { this.golpes.push({ ...d, tipo: 'rayo', ...this.marca(d, 0xbfe4ff), t1: d.t0 - RAYO.aviso, k: 0.9 }); }
  rayoGolpe(d) {
    const E = this.E, y = this.M.alturaPaso(d.x, d.z), v = this.golpes.find(o => o.tipo === 'rayo' && o.t0 === d.t0); if (v) v.golpe = true;
    E.rayo(d.x, y, d.z, 0xcfe6ff, 48, 0.7);
    E.rayo(d.x + azar(-0.6, 0.6), y, d.z + azar(-0.6, 0.6), 0xa8d0ff, 40, 0.35);
    E.onda(d.x, y, d.z, d.r * 1.6, 0xcfe6ff, 0.5);
    E.chispas(d.x, y + 0.5, d.z, 0xe8f4ff, 26, 9, 0.4, 0.6);
    E.luzImpacto(d.x, y + 4, d.z, 0xcfe6ff, 140, 0.4);
    E.humoOscuro(d.x, y, d.z, 1.2, 0x3a3e44, 8, 1.6);
    E.temblor(0.4, 0.3);
    if (E.terreno?.mancha) E.terreno.mancha(d.x, d.z, d.r * 0.6, 'fuego');
    if (E.clima) E.clima.flash = 0.35; // el cielo se ilumina
  }
  gusanoAviso(d) { this.gusanos.push({ ...d, ...this.marca(d, 0x6a4222, true), polvo: 0 }); } // en la arena clara, marca oscura (arena removida)
  gusanoAtaque(d) {
    const E = this.E, y = this.M.alturaPaso(d.x, d.z);
    E.humoOscuro(d.x, y, d.z, d.r * 0.7, 0x8a6a48, 30, 2.8);
    E.escombros(d.x, y, d.z, 26, 0x8a6a42);
    E.grietas(d.x, y, d.z, d.r * 0.9, 0x8a6a3e, 10, 2.4);
    E.onda(d.x, y, d.z, d.r * 1.6, 0xe0b070, 0.9);
    E.temblor(1, 0.9);
  }

  // ---------- gusano ----------
  modeloGusano() {
    const g = new THREE.Group(), N = 32, piel = lambert(0xc4a272), piel2 = lambert(0xa27e56), placa = lambert(0xb08f64); // algo más claro que la arena removida
    const segs = [];
    for (let k = 0; k < N; k++) { // cuerpo largo que se afina hasta una cola en punta
      const r = 3.1 * (1 - Math.pow(k / N, 1.3) * 0.82), s = new THREE.Group();
      const geo = new THREE.CylinderGeometry(r, r * 0.97, 2.9, 12, 2, k === 0).rotateX(Math.PI / 2), geoA = new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.4, 12, 1, k === 0).rotateX(Math.PI / 2);
      if (k) { rugoso(geo, r * 0.12); rugoso(geoA, r * 0.04); }
      const c = new THREE.Mesh(geo, k === 0 ? lambert(0xa27e56, { side: THREE.DoubleSide }) : k % 2 ? piel : piel2); c.castShadow = true; s.add(c);
      const anillo = new THREE.Mesh(geoA, placa); anillo.position.z = 1.3; s.add(anillo);
      if (k === N - 1) { const cola = new THREE.Mesh(rugoso(new THREE.ConeGeometry(r, 4.5, 10, 2).rotateX(-Math.PI / 2), r * 0.1), piel2); cola.position.z = -3.6; s.add(cola); }
      g.add(s); segs.push(s);
    }
    // cabeza: boca abierta con tres pétalos y una corona de dientes
    const cab = segs[0], r = 3.1;
    // garganta: un embudo que se hunde en el cuerpo, cada vez más oscuro, con hileras de dientes hasta el fondo
    const HG = 2.9, rG = r * 0.9, rF = 0.9;
    const gg = new THREE.CylinderGeometry(rG, rF, HG, 14, 6, true).rotateX(Math.PI / 2).translate(0, 0, 1.45 - HG / 2).toNonIndexed();
    { const P = gg.attributes.position, C = [], c0 = new THREE.Color(0x4a0d0c), c1 = new THREE.Color(0x020000), c = new THREE.Color();
      for (let i = 0; i < P.count; i++) { const k = Math.min(1, Math.max(0, (1.45 - P.getZ(i)) / HG)); c.copy(c0).lerp(c1, Math.pow(k, 0.45)); C.push(c.r, c.g, c.b); }
      gg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); }
    cab.add(new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    const fondo = new THREE.Mesh(new THREE.CircleGeometry(rF * 1.15, 10), new THREE.MeshBasicMaterial({ color: 0x000000 })); fondo.position.z = 1.45 - HG; cab.add(fondo);
    const arriba = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
    const dienteDe = (x, y, z, rad, alto, dx, dy, dz, mat) => { const d = new THREE.Mesh(new THREE.ConeGeometry(rad, alto, 4).translate(0, alto / 2, 0), mat); d.position.set(x, y, z); d.quaternion.setFromUnitVectors(arriba, dir.set(dx, dy, dz).normalize()); cab.add(d); };
    const diente = lambert(0xdcd0b4), dientes = [lambert(0xb4a68a), lambert(0x6e6452), lambert(0x3a332a), lambert(0x1c1814)];
    for (let a = 0; a < 22; a++) { // corona del labio: dientes grandes hacia dentro
      const an = a / 22 * Math.PI * 2, c = Math.cos(an), sn = Math.sin(an);
      dienteDe(c * r * 0.88, sn * r * 0.88, 1.5, 0.24, 1.4 + (a % 2) * 0.4, -c, -sn, -0.35, diente);
    }
    [0.45, 1.05, 1.65, 2.25].forEach((dd, h) => { // hileras en la garganta, más pequeñas y en sombra cuanto más hondas
      const n = 18 - h * 2, rr = rG + (rF - rG) * dd / HG, tam = 1 - dd / 4.2;
      for (let a = 0; a < n; a++) { const an = (a + (h % 2) * 0.5) / n * Math.PI * 2, c = Math.cos(an), sn = Math.sin(an);
        dienteDe(c * rr, sn * rr, 1.45 - dd, 0.2 * tam, 1.2 * tam, -c, -sn, -0.7, dientes[h]); }
    });
    const petalos = [0, 1, 2].map(k => {
      const piv = new THREE.Group(), an = k / 3 * Math.PI * 2 + Math.PI / 2; piv.position.set(Math.cos(an) * r * 0.95, Math.sin(an) * r * 0.95, 1.4); piv.rotation.z = an - Math.PI / 2;
      const p = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4, 4).translate(0, 2, 0), piel2); p.scale.z = 0.28; p.rotation.x = 0; piv.add(p);
      for (let j = 0; j < 4; j++) { const dt = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 4), diente); dt.position.set((j - 1.5) * 0.4, 0.6 + j * 0.35 % 1, 0.25); dt.rotation.x = Math.PI / 2; p.add(dt); }
      cab.add(piv); return piv;
    });
    facetar(g, 0.6); g.visible = false; this.S.add(g);
    return { g, segs, petalos };
  }
  posGusano(w, u) {
    const A = { x: w.x - w.dx * w.r * 0.15, z: w.z - w.dz * w.r * 0.15 }, L = w.r * 3, y0 = w.y - 12, H = 13; // arco más bajo: la cabeza no se sale del encuadre
    if (u <= 0) return new THREE.Vector3(A.x, y0 + u * 40, A.z);
    const h = Math.pow(Math.min(u, 1), 1.7) * L + Math.max(0, u - 1) * L * 1.7;
    const y = u < 1 ? y0 + (H + 12) * Math.pow(Math.sin(Math.PI * u), 0.75) : y0 - (u - 1) * 40;
    return new THREE.Vector3(A.x + w.dx * h, y, A.z + w.dz * h);
  }
  actualizarGusanos(t) {
    const DUR = 3.6, ANT = 0.32;
    this.gusanos = this.gusanos.filter(w => {
      const s = t - w.t0, E = this.E;
      // marca del suelo y la arena que tiembla antes de salir
      const lat = 0.5 + 0.5 * Math.sin(t * 5), vis = s < 0 ? Math.min(1, (s + 5) / 1.5) : Math.max(0, 1 - s * 2);
      w.anillo.material.opacity = (0.3 + 0.2 * lat) * vis; w.disco.material.opacity = 0.12 * vis;
      if (s < 0 && s > -5 && t - w.polvo > 0.12 + Math.max(0, -s) * 0.06) {
        w.polvo = t; const a = Math.random() * 6.28, r = Math.random() * w.r;
        E.particula(w.x + Math.cos(a) * r, w.y + 0.3, w.z + Math.sin(a) * r, 0xc8a878, 0, azar(0.6, 1.6), 0, azar(1.2, 2.2), 1.4, 0, true, 1.2);
        if (s > -1.5) E.temblor(0.25, 0.2);
      }
      if (!w.v && s > -ANT) { w.v = this.libre?.pop() || this.modeloGusano(); w.v.g.visible = true; w.salida = false; w.buceo = false; }
      if (w.v) {
        const u = (s + ANT) / DUR, segs = w.v.segs, du = 0.03;
        let prev = this.posGusano(w, u + 0.02);
        // la cabeza se echa hacia arriba: la boca abierta, con su agujero de dientes, mira siempre al cielo (y a la cámara)
        const alza = 0.75 * (1 - Math.min(1, Math.max(0, (u - 0.72) / 0.25))), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
        segs.forEach((sg, k) => {
          const p = this.posGusano(w, u - k * du); sg.position.copy(p);
          const wk = k < 4 ? alza * (1 - k / 4) : 0;
          if (wk > 0) { dir.subVectors(prev, p).normalize().lerp(up, wk).normalize(); sg.lookAt(p.x + dir.x, p.y + dir.y, p.z + dir.z); } else sg.lookAt(prev);
          prev = p;
        });
        segs[0].rotateZ(t * 0.6);
        const ab = 0.8 + 0.2 * Math.sin(t * 2.2); // boca siempre abierta
        for (const pt of w.v.petalos) pt.children[0].rotation.x = 0.15 + ab * 0.95 + Math.sin(t * 9) * 0.05 * ab;
        if (!w.buceo && u > 0.97) { w.buceo = true; const p = this.posGusano(w, 1); const y = this.M.alturaPaso(p.x, p.z); E.humoOscuro(p.x, y, p.z, 4, 0x8a6a48, 22, 2.4); E.escombros(p.x, y, p.z, 16, 0x8a6a42); E.temblor(0.6, 0.5); }
        if (u - (segs.length - 1) * du > 1.15) { w.v.g.visible = false; (this.libre ||= []).push(w.v); w.v = null; }
      }
      if (s > 7 && !w.v) { E.quitarFx(w.anillo); E.quitarFx(w.disco); return false; }
      return true;
    });
  }

  // ---------- cada fotograma ----------
  actualizar(t) {
    const dtv = Math.max(0, Math.min(0.1, t - this.t)); this.t = t;
    const E = this.E;
    this.actualizarGusanos(t);
    // cristales: brotan de golpe, aguantan un rato y se hunden
    this.brotes = this.brotes.filter(b => {
      const s = t - b.t0;
      for (const p of b.puas) { const u = s - p.ret, sube = u <= 0 ? 0 : Math.min(1, u / 0.16), baja = s > 2.6 ? Math.min(1, (s - 2.6) / 0.7) : 0;
        p.s.position.y = -p.h * (1 - sube) - p.h * baja * 1.05; p.s.scale.setScalar(0.3 + 0.7 * sube); }
      if (s > 3.4) { this.S.remove(b.g); b.g.traverse(o => o.isMesh && o.geometry.dispose()); for (const m of b.mats) m.dispose(); return false; }
      return true;
    });
    // zonas marcadas (géiser y ent) y raíces
    this.golpes = this.golpes.filter(v => {
      const s = t - v.t0;
      if (v.tipo === 'raices') {
        const k = s < 0.15 ? s / 0.15 : s < 1.6 ? 1 : Math.max(0, 1 - (s - 1.6) / 0.6);
        for (const m of v.raices) m.scale.setScalar(Math.max(0.01, k));
        if (s > 2.3) { for (const m of v.raices) { this.S.remove(m); m.geometry.dispose(); } return false; }
        return true;
      }
      if (s > 2) { E.quitarFx(v.anillo); E.quitarFx(v.disco); return false; }
      if (v.tipo === 'cristal' && s < 0 && t - v.chispa > 0.1) { v.chispa = t; const a = Math.random() * 6.28, r = Math.random() * v.r; E.particula(v.x + Math.cos(a) * r, v.y, v.z + Math.sin(a) * r, Math.random() < 0.5 ? 0xd8b0ff : 0xa070ff, 0, azar(1.5, 3), 0, azar(0.25, 0.45), 0.6, 0); } // destellos lilas que salen del suelo
      const lat = 0.5 + 0.5 * Math.sin(t * 6), dur = v.t0 - v.t1, vis = s < 0 ? Math.min(1, (t - v.t1) / Math.min(1, dur * 0.5)) : Math.max(0, 1 - s * 2);
      v.anillo.material.opacity = (0.12 + 0.12 * lat) * vis * (v.k || 1); v.disco.material.opacity = 0.05 * vis * (v.k || 1);
      return true;
    });
    for (const o of this.items) {
      if (o.tipo === 'geiser') {
        const er = o.erupcion != null ? t - o.erupcion : 99, pre = this.golpes.find(v => v.tipo === 'geiser' && v.i === o.i && t < v.t0);
        o.brillo.material.opacity = er < 2 ? 0.6 : pre ? 0.25 + 0.15 * (0.5 + 0.5 * Math.sin(t * 10)) : 0.1 + 0.04 * Math.sin(t * 2 + o.i);
        // vapor de siempre; antes de reventar, borbotea
        o.humo -= dtv;
        if (o.humo <= 0) { o.humo = pre ? 0.08 : 0.45; E.particula(o.x + azar(-0.6, 0.6), o.y + 0.5, o.z + azar(-0.6, 0.6), pre ? 0x6a5040 : 0x8a8580, azar(-0.3, 0.3), azar(1.2, 2.4), azar(-0.3, 0.3), azar(1, 1.8), 2.2, 0, true, 1.4);
          if (pre) E.particula(o.x, o.y + 0.4, o.z, 0xff8a2a, azar(-1, 1), azar(3, 6), azar(-1, 1), 0.35, 0.6, 9); }
        // columna de lava
        const vivo = er >= 0 && er < 1.9;
        o.columna.forEach((c, k) => {
          c.visible = vivo; if (!vivo) return;
          const h = (k ? 13 : 17) * Math.min(1, er / 0.22) * (er < 1.1 ? 1 : Math.max(0.05, 1 - (er - 1.1) / 0.8));
          c.scale.set(1 + 0.12 * Math.sin(t * 30 + k), Math.max(0.01, h), 1 + 0.12 * Math.cos(t * 27 + k)); c.rotation.y = t * 2;
          c.material.opacity = (k ? 0.75 : 0.55) * (er < 1.3 ? 1 : Math.max(0, 1 - (er - 1.3) / 0.6));
        });
        o.acum = (o.acum || 0) + (er >= 0 && er < 1.6 ? dtv * 130 : 0);
        if (er >= 0 && er < 1.6) for (; o.acum >= 1; o.acum--) {
          const a = Math.random() * 6.28, v = azar(1, 4.5), up = azar(13, 21) * (1 - er / 2.2);
          const k = Math.floor(Math.random() * 3); E.particula(o.x + azar(-0.9, 0.9), o.y + azar(0.5, 8), o.z + azar(-0.9, 0.9), k === 0 ? 0xffd060 : k === 1 ? 0xff7a1a : 0xd0400e, Math.cos(a) * v, up * 0.8, Math.sin(a) * v, azar(0.8, 1.7), azar(1.2, 1.8), 13);
        }
      } else if (o.tipo === 'ent') {
        if (!o.copaLista) this.copaMimetica(o);
        const u = o.g.userData, at = o.ataque, s = at ? t - at.t0 : 99;
        // gira hacia su objetivo
        let dr = u.rot - o.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); o.g.rotation.y += dr * Math.min(1, dtv * 3);
        u.cuerpo.rotation.z = Math.sin(t * 0.7 + o.i) * 0.03;
        const [bi, bd] = u.brazos;
        if (at && s < 1.2) {
          const prep = s < 0 ? Math.min(1, (s + 1.6) / 1.2) : 0, gol = s >= 0 ? Math.max(0, 1 - s / 1.2) : 0;
          // los brazos suben por encima de la copa (hacia atrás) y bajan de golpe hacia delante, contra el suelo
          const rx = s < 0 ? 2.7 * prep : s < 0.12 ? 2.7 - 3.95 * s / 0.12 : -1.25 * Math.min(1, gol * 1.4);
          bi.rotation.x = bd.rotation.x = rx;
          u.cuerpo.rotation.x = s < 0 ? -0.12 * prep : 0.28 * gol;
          u.ojoMat.opacity = 1; u.ojoMat.color.setHex(0xf2ff70);
        } else {
          if (at && s >= 1.2) o.ataque = null;
          bi.rotation.x = Math.sin(t * 0.9 + o.i) * 0.08; bd.rotation.x = -Math.sin(t * 0.9 + o.i) * 0.08;
          u.cuerpo.rotation.x *= 0.9;
          u.ojoMat.opacity = 0.1 + 0.06 * Math.sin(t * 1.3 + o.i); u.ojoMat.color.setHex(0xa8c040); // en reposo, ojos casi apagados: cuesta verlo
        }
      } else if (o.tipo === 'hielo') {
        const rot = o.roto >= 0, se = t - o.tEtapa;
        o.grietas.forEach((g, k) => { const on = !rot && o.etapa > k; g.visible = on; if (on) g.material.opacity = Math.min(0.85, (k === o.etapa - 1 ? se * 3 : 1) * 0.85); });
        const avisa = !rot && o.etapa >= 2;
        o.borde.material.opacity = rot ? 0 : avisa ? (o.etapa === 3 ? 0.32 + 0.22 * Math.sin(t * 12) : 0.14 + 0.08 * Math.sin(t * 6)) : 0;
        o.borde.material.color.setHex(o.etapa === 3 ? 0xb04a34 : 0x3f7f9f);
        const P = o.hielo.geometry.attributes.position;
        if (rot) { // se rompe en pedazos: cada triángulo se inclina y se hunde en el agua
          const u = t - o.roto; o.agua.visible = true; o.agua.material.opacity = 0.82;
          o.hielo.visible = true; o.hielo.material.opacity = 0.7;
          {
            const q = new THREE.Quaternion(), v = new THREE.Vector3();
            o.piezas.forEach((pz, j) => { const w = Math.max(0, u - pz.ret);
              let ang, baja;
              if (pz.flota) { const k = Math.min(1, w / 0.5); ang = pz.inc * (1 - (1 - k) * (1 - k)) * Math.sign(pz.giro) + Math.sin(t * 1.3 + pz.ph) * 0.04; baja = -0.06 + Math.sin(t * 1.6 + pz.ph) * 0.04; }
              else { ang = Math.min(1.2, w * pz.giro * 1.4); baja = Math.min(3, w * w * pz.baja * 0.6 + w * 0.15); }
              q.setFromAxisAngle(pz.eje, ang);
              for (let n = 0; n < 3; n++) { const i = (j * 3 + n) * 3; v.set(o.base[i] - pz.c.x, o.base[i + 1] - pz.c.y, o.base[i + 2] - pz.c.z).applyQuaternion(q); P.setXYZ(j * 3 + n, pz.c.x + v.x, pz.c.y + v.y - baja, pz.c.z + v.z); } });
            P.needsUpdate = true;
          }
        } else {
          if (o.rehacer) { P.array.set(o.base); P.needsUpdate = true; o.rehacer = false; }
          const h = Math.min(1, (t - o.helado) / 2.5); // vuelve a helarse poco a poco
          o.hielo.visible = true; o.hielo.material.opacity = 0.62 * h; o.agua.visible = h < 1; o.agua.material.opacity = 0.82 * (1 - h);
        }
        const hund = rot ? Math.min(1, (t - o.roto) * 2) : 0, sube = rot ? 1 - Math.pow(1 - Math.min(1, (t - o.roto) / 0.6), 2) : Math.max(0, 1 - (t - o.helado) / 2.5);
        for (const q of o.trozos) {
          q.m.visible = rot || (t - o.helado < 2.5);
          q.m.position.y = this.M.alturaPaso(q.m.position.x, q.m.position.z) + 0.1 + q.inc * 0.5 * sube + Math.sin(t * 1.5 + q.ph) * 0.05 - (rot ? 0.05 * hund : 0.3 * Math.min(1, (t - o.helado) / 2.5));
          q.m.rotation.x = q.inc * sube * q.lado + Math.sin(t * 1.3 + q.ph) * 0.04; // algunos quedan de canto, hacia arriba
          q.m.rotation.z = Math.sin(t * 1.1 + q.ph) * 0.08;
          q.m.material.opacity = rot ? 0.9 : 0.9 * Math.max(0, 1 - (t - o.helado) / 2.5);
        }
      }
    }
  }
}
