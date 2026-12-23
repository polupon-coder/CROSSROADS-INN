// Datos de un escenario (sin dependencias de dibujo): alturas, suelos, objetos y zonas.
// Lo usan el juego, la IA, el buscador de rutas y el editor de mapas.
import { SUELOS, OBJETO, ANCHO_PUENTE } from './datos.js';
import { HUELLAS } from './huellas.js';
import { prepararFortaleza, fortalezaAJSON, bloquearFortaleza, rellenarFosos } from './fortaleza.js';

export const CELDA = 2; // metros por celda
export const PENDIENTE_MAX = 2.2; // desnivel máximo (m) dentro de una celda para poder pasar

export class Mapa {
  constructor(ancho = 200, alto = 140) {
    this.nombre = 'Nuevo escenario';
    this.descripcion = '';
    this.ancho = ancho; this.alto = alto;
    this.gw = Math.round(ancho / CELDA); this.gh = Math.round(alto / CELDA);
    this.alturas = new Float32Array((this.gw + 1) * (this.gh + 1));
    this.suelo = new Uint8Array(this.gw * this.gh);
    this.nivelAgua = -0.8;
    this.objetos = []; // { t, x, z, r, s }
    this.zonas = {
      despliegue: [{ x: 20, z: this.alto - 40, w: this.ancho - 40, h: 30 }, { x: 20, z: 10, w: this.ancho - 40, h: 30 }],
      base: [{ x: this.ancho / 2, z: this.alto - 14 }, { x: this.ancho / 2, z: 14 }],
    };
    this.bloqueo = null;
  }

  // ---- consultas ----
  idxV(i, j) { return j * (this.gw + 1) + i; }
  celdaDe(x, z) { return [Math.floor(x / CELDA), Math.floor(z / CELDA)]; }
  dentro(i, j) { return i >= 0 && j >= 0 && i < this.gw && j < this.gh; }

  altura(x, z) {
    const fx = Math.min(Math.max(x / CELDA, 0), this.gw - 0.0001), fz = Math.min(Math.max(z / CELDA, 0), this.gh - 0.0001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const a = this.alturas, w = this.gw + 1;
    const h00 = a[j * w + i], h10 = a[j * w + i + 1], h01 = a[(j + 1) * w + i], h11 = a[(j + 1) * w + i + 1];
    return (h00 * (1 - u) + h10 * u) * (1 - v) + (h01 * (1 - u) + h11 * u) * v;
  }
  // Altura sobre la que caminan las tropas (los puentes las elevan por encima del agua).
  alturaPaso(x, z) {
    const h = this.altura(x, z);
    if (this.puentes) for (const p of this.puentes) {
      const dx = x - p.x, dz = z - p.z;
      if (Math.abs(dx) > p.largo / 2 + p.ancho / 2 + 1 || Math.abs(dz) > p.largo / 2 + p.ancho / 2 + 1) continue; // lejos de este puente
      const c = p.cos ??= Math.cos(p.r), s = p.sin ??= Math.sin(p.r);
      const lx = dx * c - dz * s, lz = dx * s + dz * c; // a coordenadas locales del puente (largo en X)
      if (Math.abs(lx) < p.largo / 2 && Math.abs(lz) < p.ancho / 2) {
        const t = 1 - Math.pow(Math.abs(lx) / (p.largo / 2), 2);
        if (p.e1 !== undefined) return Math.max(h, p.e2 + (p.e1 - p.e2) * (lx / p.largo + 0.5) + 0.7 * t);
        return Math.max(h, p.y0 + p.alto * t);
      }
    }
    return h;
  }
  tipoSuelo(x, z) {
    const [i, j] = this.celdaDe(x, z);
    if (!this.dentro(i, j)) return SUELOS[0];
    return SUELOS[this.suelo[j * this.gw + i]] || SUELOS[0];
  }
  enPuente(x, z) { const [i, j] = this.celdaDe(x, z); return !!(this.dentro(i, j) && this.esPuente && this.esPuente[j * this.gw + i]); }
  transitable(x, z) {
    const [i, j] = this.celdaDe(x, z);
    if (!this.dentro(i, j)) return false;
    return this.bloqueo[j * this.gw + i] === 0;
  }
  // ¿Se puede dar este paso? Sin saltar celdas bloqueadas ni colarse en diagonal entre dos de ellas (orillas, fosos).
  paso(x0, z0, x1, z1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.9));
    let [pi, pj] = this.celdaDe(x0, z0);
    for (let k = 1; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, [i, j] = this.celdaDe(x, z);
      if (i === pi && j === pj) continue;
      if (!this.transitableCelda(i, j)) return false;
      if (i !== pi && j !== pj && (!this.transitableCelda(i, pj) || !this.transitableCelda(pi, j))) return false;
      pi = i; pj = j;
    }
    return true;
  }
  transitableCelda(i, j) { return this.dentro(i, j) && this.bloqueo[j * this.gw + i] === 0; }
  velocidadEn(x, z) {
    const [i, j] = this.celdaDe(x, z);
    if (!this.dentro(i, j)) return 0.5;
    if (this.esPuente && this.esPuente[j * this.gw + i]) return 1.1;
    return SUELOS[this.suelo[j * this.gw + i]].vel || 0.5;
  }

  // ¿Terreno dañino (espinos, tierra maldita…) en este punto? Resta algo de vida a quien lo pisa.
  danoEn(x, z) {
    if (!this.danino) return false;
    const [i, j] = this.celdaDe(x, z); return this.dentro(i, j) && this.danino[j * this.gw + i] === 1;
  }
  // Zonas dañinas: unas pocas manchas irregulares, simétricas respecto al centro (giro de 180°),
  // en terreno transitable, fuera de las zonas de despliegue y lejos de las bases. Siempre las mismas para cada mapa.
  calcularDanino() {
    const { gw, gh } = this, D = new Uint8Array(gw * gh);
    let s = 7; for (const c of this.nombre || 'x') s = (s * 31 + c.charCodeAt(0)) % 2147483647; s = s || 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const zonaDespl = (i, j, m) => (this.zonas.despliegue || []).some(z => (i + 0.5) * CELDA > z.x - m && (i + 0.5) * CELDA < z.x + z.w + m && (j + 0.5) * CELDA > z.z - m && (j + 0.5) * CELDA < z.z + z.h + m);
    const apta = (i, j) => this.dentro(i, j) && this.bloqueo[j * gw + i] === 0 && !(this.esPuente && this.esPuente[j * gw + i]) && !zonaDespl(i, j, 6) && !(SUELOS[this.suelo[j * gw + i]] || {}).agua;
    const pares = Math.max(2, Math.min(4, Math.round(gw * gh / 1700)));
    let hechos = 0;
    for (let t = 0; t < 400 && hechos < pares; t++) {
      const ci = Math.floor(rnd() * gw), cj = Math.floor(rnd() * gh), r = 2.6 + rnd() * 2;
      const mi = gw - 1 - ci, mj = gh - 1 - cj;
      if (!apta(ci, cj) || !apta(mi, mj) || Math.hypot(ci - mi, cj - mj) < r * 2 + 4) continue; // no en el centro (se juntarían)
      if (this.daninoBorde && Math.min(ci, gw - 1 - ci, cj, gh - 1 - cj) * CELDA > this.daninoBorde) continue; // solo cerca del borde
      let cerca = false; for (let j = cj - Math.ceil(r) - 4; j <= cj + r + 4 && !cerca; j++) for (let i = ci - Math.ceil(r) - 4; i <= ci + r + 4; i++) if (this.dentro(i, j) && D[j * gw + i]) { cerca = true; break; }
      if (cerca) continue;
      const ph = rnd() * 6.28, a1 = 0.2 + rnd() * 0.15, a2 = rnd() * 0.15; let n = 0;
      for (let j = Math.floor(cj - r - 2); j <= cj + r + 2; j++) for (let i = Math.floor(ci - r - 2); i <= ci + r + 2; i++) {
        const dx = i - ci, dz = j - cj, an = Math.atan2(dz, dx), rr = r * (1 + a1 * Math.sin(an * 2 + ph) + a2 * Math.sin(an * 5 - ph));
        if (Math.hypot(dx, dz) > rr) continue;
        const i2 = gw - 1 - i, j2 = gh - 1 - j;
        if (!apta(i, j) || !apta(i2, j2)) continue;
        D[j * gw + i] = 1; D[j2 * gw + i2] = 1; n++;
      }
      if (n >= 6) hechos++;
    }
    this.danino = hechos ? D : null;
  }

  // Calcula la rejilla de bloqueo a partir del agua, los objetos y los bordes.
  calcularBloqueo() {
    const { gw, gh } = this;
    const b = new Uint8Array(gw * gh), pu = new Uint8Array(gw * gh);
    for (let k = 0; k < gw * gh; k++) if (SUELOS[this.suelo[k]] && SUELOS[this.suelo[k]].agua) b[k] = 1;
    // acantilados: las pendientes muy fuertes no se pueden subir (solo por rampas)
    const w = gw + 1, A = this.alturas;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const h1 = A[j * w + i], h2 = A[j * w + i + 1], h3 = A[(j + 1) * w + i], h4 = A[(j + 1) * w + i + 1];
      if (Math.max(h1, h2, h3, h4) - Math.min(h1, h2, h3, h4) > PENDIENTE_MAX) b[j * gw + i] = 1;
      if ((h1 + h2 + h3 + h4) / 4 < this.nivelAgua) b[j * gw + i] = 1; // bajo el agua: nadie entra
      if (this.abismo != null && (h1 + h2 + h3 + h4) / 4 < this.abismo - 1) b[j * gw + i] = 1; // fondo de una grieta sin fondo a la vista: tampoco
    }
    this.puentes = [];
    for (const o of this.objetos) {
      const def = OBJETO[o.t]; if (!def) continue;
      if (def.puente) {
        const largo = (def.largo || 16) * o.s, ancho = 5 * ANCHO_PUENTE * o.s * (o.a || 1); // a: ancho extra del tablero
        const p = { x: o.x, z: o.z, r: o.r || 0, largo, ancho, y0: Math.max(this.altura(o.x, o.z), this.nivelAgua), alto: 0.35 * o.s, estilo: o.estilo || this.estiloPuente || null };
        // los extremos del puente toman la altura de las orillas
        const c = Math.cos(p.r), s = Math.sin(p.r);
        const e1 = this.altura(o.x + c * largo / 2, o.z - s * largo / 2), e2 = this.altura(o.x - c * largo / 2, o.z + s * largo / 2);
        p.y0 = Math.max(this.nivelAgua + 0.3, Math.min(e1, e2));
        if (this.puentesPropios) { p.e1 = Math.max(this.nivelAgua + 0.3, e1); p.e2 = Math.max(this.nivelAgua + 0.3, e2); } // de orilla a orilla, en rampa recta con arco
        this.puentes.push(p);
        this.recorrerRect(p, (i, j) => { b[j * gw + i] = 0; pu[j * gw + i] = 1; });
        continue;
      }
      const rad = (def.bloqueo || 0) * (o.s || 1);
      if (rad <= 0.5) continue;
      const i0 = Math.floor((o.x - rad) / CELDA), i1 = Math.floor((o.x + rad) / CELDA);
      const j0 = Math.floor((o.z - rad) / CELDA), j1 = Math.floor((o.z + rad) / CELDA);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        if (!this.dentro(i, j)) continue;
        const cx = (i + 0.5) * CELDA - o.x, cz = (j + 0.5) * CELDA - o.z;
        if (cx * cx + cz * cz <= rad * rad) b[j * gw + i] = 1;
      }
    }
    // Los puentes vuelven a abrir el paso aunque haya objetos encima.
    for (let k = 0; k < gw * gh; k++) if (pu[k]) b[k] = 0;
    rellenarFosos(this, b, pu); // los escombros de un tramo derribado rellenan el foso
    const abierto = this.fortaleza ? b.slice() : null;
    bloquearFortaleza(this, b); // murallas, torres y puertas en pie (después de los puentes: el foso se cruza, la puerta no)
    if (abierto) bloquearFortaleza(this, abierto, true); // la guarnición sí pasa por sus puertas: se le abren
    this.bloqueo = b; this.esPuente = pu; this._reg = null;
    this.prepararObstaculos();
    this.bloqueoCerrado = b; this.bloqueoAbierto = abierto; this._regC = null; this._regA = null; this.vistaAbierta = false;
    return b;
  }
  // Rocas y troncos con su contorno real a ras de suelo (polígono convexo en el mundo), repartidos en cubos de
  // 8 m para buscarlos rápido. Las casillas de 2 m del bloqueo sirven para las rutas; esto, para que ningún
  // cuerpo se meta dentro de una roca o atraviese un tronco.
  prepararObstaculos() {
    const lista = [], cubos = new Map(), T = 8;
    for (const o of this.objetos) {
      const H = HUELLAS[o.t]; if (!H) continue;
      const s = o.s || 1, c = Math.cos(o.r || 0), sn = Math.sin(o.r || 0);
      const P = H.map(([x, z]) => [o.x + (x * c + z * sn) * s, o.z + (-x * sn + z * c) * s]); // mismo giro que el modelo (eje Y)
      let ar = 0; for (let i = 0; i < P.length; i++) { const a = P[i], q = P[(i + 1) % P.length]; ar += a[0] * q[1] - q[0] * a[1]; }
      if (ar < 0) P.reverse(); // antihorario: la normal exterior de cada lado es (dz, -dx)
      const lados = P.map((a, i) => { const q = P[(i + 1) % P.length], dx = q[0] - a[0], dz = q[1] - a[1], l = Math.hypot(dx, dz) || 1; return [a[0], a[1], dz / l, -dx / l]; });
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const ob = { lados, x0, x1, z0, z1 }; lista.push(ob);
      for (let i = Math.floor((x0 - 1) / T); i <= Math.floor((x1 + 1) / T); i++) for (let j = Math.floor((z0 - 1) / T); j <= Math.floor((z1 + 1) / T); j++) { const k = i * 4096 + j; if (!cubos.has(k)) cubos.set(k, []); cubos.get(k).push(ob); }
    }
    this.obstaculos = lista; this.cubosObst = cubos;
  }
  // Saca un cuerpo de radio r fuera de las rocas y troncos que pise: lo lleva al borde más cercano. Devuelve null si no toca ninguno.
  fueraDeObstaculos(x, z, r) {
    const L = this.cubosObst && this.cubosObst.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); if (!L) return null;
    let mx = x, mz = z, toca = false;
    for (let pasada = 0; pasada < 2; pasada++) for (const ob of L) {
      if (mx < ob.x0 - r || mx > ob.x1 + r || mz < ob.z0 - r || mz > ob.z1 + r) continue;
      let dmax = -1e9, n = null;
      for (const l of ob.lados) { const d = (mx - l[0]) * l[2] + (mz - l[1]) * l[3]; if (d > dmax) { dmax = d; n = l; } }
      if (dmax < r) { mx += n[2] * (r - dmax); mz += n[3] * (r - dmax); toca = true; }
    }
    return toca ? { x: mx, z: mz } : null;
  }
  // Junto a un puente, fuera del tablero y sobre el agua (las casillas del puente sobresalen del tablero): vuelve encima del tablero
  sobrePuente(x, z) {
    if (!this.puentes || !this.puentes.length) return null;
    if (!this.tipoSuelo(x, z).agua && this.altura(x, z) >= (this.nivelAgua ?? -99)) return null; // en seco
    for (const p of this.puentes) {
      const dx = x - p.x, dz = z - p.z, c = p.cos ??= Math.cos(p.r), s = p.sin ??= Math.sin(p.r);
      const lx = dx * c - dz * s, lz = dx * s + dz * c, L = p.largo / 2, A = p.ancho / 2;
      if (Math.abs(lx) > L + 1.5 || Math.abs(lz) > A + 2.5) continue;
      if (Math.abs(lx) < L && Math.abs(lz) < A) return null; // encima del tablero
      const qx = Math.max(-L + 0.1, Math.min(L - 0.1, lx)), qz = Math.max(-A + 0.3, Math.min(A - 0.3, lz));
      return { x: p.x + qx * c + qz * s, z: p.z - qx * s + qz * c };
    }
    return null;
  }
  // Con los pies bajo el agua en la orilla (la casilla es transitable pero ese punto queda hundido): al punto seco más cercano
  aSeco(x, z) {
    const nv = this.nivelAgua; if (nv == null || this.altura(x, z) >= nv - 0.06) return null;
    if (this.puentes && this.puentes.length && this.alturaPaso(x, z) > nv) return null; // sobre el tablero de un puente
    for (const d of [0.4, 0.8, 1.3, 2]) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (this.altura(px, pz) >= nv && this.transitable(px, pz)) return { x: px, z: pz };
    }
    return null;
  }
  // El paso tal como lo ve un ejército: con las puertas abiertas (la guarnición) o cerradas (los demás).
  vista(abierta) {
    if (!this.bloqueoAbierto) return;
    abierta = !!abierta; if (abierta === this.vistaAbierta) return;
    if (this.vistaAbierta) this._regA = this._reg; else this._regC = this._reg;
    this.vistaAbierta = abierta; this.bloqueo = abierta ? this.bloqueoAbierto : this.bloqueoCerrado; this._reg = abierta ? this._regA : this._regC;
  }
  recorrerRect(p, fn) {
    const c = Math.cos(p.r), s = Math.sin(p.r);
    const R = Math.hypot(p.largo, p.ancho) / 2;
    const i0 = Math.floor((p.x - R) / CELDA), i1 = Math.floor((p.x + R) / CELDA);
    const j0 = Math.floor((p.z - R) / CELDA), j1 = Math.floor((p.z + R) / CELDA);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (!this.dentro(i, j)) continue;
      const dx = (i + 0.5) * CELDA - p.x, dz = (j + 0.5) * CELDA - p.z;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) <= p.largo / 2 + 0.5 && Math.abs(lz) <= p.ancho / 2) fn(i, j);
    }
  }

  // ¿Cabe la formación entera en suelo firme? Cada soldado con todo su cuerpo sobre suelo transitable
  // (el coloso no puede asomar al precipicio) y sin grietas entre el centro y ningún soldado.
  formacionFirme(f, cx, cz, dir) {
    if (!this.transitable(cx, cz)) return false;
    const rc = Math.max(0.7, f.s.radio);
    for (const s of Object.values(f.slots(cx, cz, dir))) {
      if (!this.transitable(s.x, s.z)) return false;
      for (let a = 0; a < 6.28; a += 0.785) if (!this.transitable(s.x + Math.cos(a) * rc, s.z + Math.sin(a) * rc)) return false;
      const L = Math.hypot(s.x - cx, s.z - cz), n = Math.ceil(L / 0.8);
      for (let k = 1; k < n; k++) if (!this.transitable(cx + (s.x - cx) * k / n, cz + (s.z - cz) * k / n)) return false;
    }
    return true;
  }

  // Zonas conectadas a pie (una meseta sin rampa o el fondo de un cráter son zonas aparte).
  regionDe(x, z) {
    const { gw, gh } = this;
    if (!this._reg) {
      const reg = this._reg = new Int32Array(gw * gh).fill(-1), cola = new Int32Array(gw * gh);
      let n = 0;
      for (let k = 0; k < gw * gh; k++) {
        if (reg[k] >= 0 || this.bloqueo[k]) continue;
        let a = 0, b = 0; cola[b++] = k; reg[k] = n;
        while (a < b) {
          const c = cola[a++], ci = c % gw, cj = (c / gw) | 0;
          for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= gw || nj >= gh) continue;
            const q = nj * gw + ni; if (reg[q] < 0 && !this.bloqueo[q]) { reg[q] = n; cola[b++] = q; }
          }
        }
        n++;
      }
    }
    const [i, j] = this.celdaDe(x, z);
    return this.dentro(i, j) ? this._reg[j * gw + i] : -1;
  }
  // Punto libre más cercano que esté en la zona indicada (alcanzable a pie).
  puntoEnRegion(x, z, reg) {
    const p = this.puntoLibre(x, z);
    if (reg < 0 || this.regionDe(p.x, p.z) === reg) return p;
    const [ci, cj] = this.celdaDe(x, z);
    for (let r = 1; r < 60; r++) {
      let mejor = null, md = Infinity;
      for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || !this.dentro(i, j) || this._reg[j * this.gw + i] !== reg) continue;
        const px = (i + 0.5) * CELDA, pz = (j + 0.5) * CELDA, d = (px - x) ** 2 + (pz - z) ** 2;
        if (d < md) { md = d; mejor = { x: px, z: pz }; }
      }
      if (mejor) return mejor;
    }
    return p;
  }

  // Punto transitable más cercano (búsqueda en anillos).
  puntoLibre(x, z) {
    if (this.transitable(x, z)) return { x, z };
    const [ci, cj] = this.celdaDe(x, z);
    for (let r = 1; r < 40; r++) {
      let mejor = null, md = Infinity;
      for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue;
        if (!this.transitableCelda(i, j)) continue;
        const px = (i + 0.5) * CELDA, pz = (j + 0.5) * CELDA, d = (px - x) ** 2 + (pz - z) ** 2;
        if (d < md) { md = d; mejor = { x: px, z: pz }; }
      }
      if (mejor) return mejor;
    }
    return { x: this.ancho / 2, z: this.alto / 2 };
  }

  // ---- guardar / cargar ----
  aJSON() {
    const r1 = v => Math.round(v * 10) / 10;
    return {
      formato: 'fantasy-armies-mapa', version: 1,
      nombre: this.nombre, descripcion: this.descripcion,
      ancho: this.ancho, alto: this.alto, nivelAgua: this.nivelAgua,
      alturas: Array.from(this.alturas, r1),
      suelo: Array.from(this.suelo).join(''),
      objetos: this.objetos.map(o => ({ t: o.t, x: r1(o.x), z: r1(o.z), r: Math.round((o.r || 0) * 100) / 100, s: Math.round((o.s || 1) * 100) / 100, ...(o.estilo ? { estilo: o.estilo } : {}), ...(o.sy ? { sy: o.sy } : {}), ...(o.a ? { a: o.a } : {}) })),
      zonas: JSON.parse(JSON.stringify(this.zonas)),
      arbol: this.arbol || 'arbol_normal_01',
      pueblo: this.pueblo || [],
      roca: this.roca || 'roca_alta',
      tono: this.tono || 'normal',
      rocasExt: this.rocasExt ?? null, ...(this.lavaSutil != null ? { lavaSutil: this.lavaSutil } : {}), ...(this.abismoOscuro != null ? { abismoOscuro: this.abismoOscuro } : {}), ...(this.danoSutil != null ? { danoSutil: this.danoSutil } : {}), ...(this.densidadExt != null ? { densidadExt: this.densidadExt } : {}), ...(this.montanasExt != null ? { montanasExt: this.montanasExt } : {}), ...(this.matices === true ? { matices: true } : {}), ...(this.complejidad != null ? { complejidad: this.complejidad } : {}), ...(this.abismo != null ? { abismo: this.abismo } : {}), ...(this.luzSuelo ? { luzSuelo: this.luzSuelo } : {}), ...(this.caminosVerdes ? { caminosVerdes: true } : {}), ...(this.escalaRocasExt ? { escalaRocasExt: this.escalaRocasExt } : {}),
      ...(this.puenteClaro ? { puenteClaro: this.puenteClaro } : {}),
      ...(this.niebla ? { niebla: this.niebla } : {}),
      ...(this.tinteRocas ? { tinteRocas: this.tinteRocas } : {}),
      ...(this.tinteArboles ? { tinteArboles: this.tinteArboles } : {}),
      ...(this.contraste != null ? { contraste: this.contraste } : {}),
      ...(this.contrasteArboles ? { contrasteArboles: this.contrasteArboles } : {}),
      ...(this.satArboles ? { satArboles: this.satArboles } : {}),
      ...(this.copasGrandes ? { copasGrandes: true } : {}),
      ...(this.plantasComoCopas ? { plantasComoCopas: true } : {}), ...(this.plantasSecas ? { plantasSecas: true } : {}),
      ...(this.sinEnt ? { sinEnt: true } : {}),
      ...(this.puentesPropios ? { puentesPropios: true } : {}), ...(this.estiloPuente ? { estiloPuente: this.estiloPuente } : {}),
      ...(this.daninoBorde ? { daninoBorde: this.daninoBorde } : {}),
      ...(this.agua ? { agua: this.agua } : {}),
      ...(this.fortaleza ? { fortaleza: fortalezaAJSON(this.fortaleza) } : {}),
      ...(this.goblins ? { goblins: true } : {}),
      ...(this.hora ? { hora: this.hora } : {}), ...(this.tiempo ? { tiempo: this.tiempo } : {}),
    };
  }
  static desdeJSON(d) {
    const m = new Mapa(d.ancho, d.alto);
    m.nombre = d.nombre || 'Escenario'; m.descripcion = d.descripcion || '';
    m.nivelAgua = d.nivelAgua ?? -0.8;
    if (d.alturas && d.alturas.length === m.alturas.length) m.alturas.set(d.alturas);
    if (d.suelo && d.suelo.length === m.suelo.length) for (let k = 0; k < m.suelo.length; k++) m.suelo[k] = +d.suelo[k] || 0;
    if (d.fortaleza) ahondarFosos(m); // fosos hondos: no se vadean
    suavizarOrillas(m, d.alturas && d.alturas.length === m.alturas.length ? d.alturas : null); // orillas del agua sin escalones de casilla
    m.objetos = (d.objetos || []).filter(o => OBJETO[o.t]).map(o => ({ ...o, s: o.s || 1, r: o.r || 0 }));
    if (d.zonas) m.zonas = d.zonas;
    m.arbol = d.arbol || 'arbol_normal_01';
    m.pueblo = d.pueblo || [];
    m.roca = d.roca || 'roca_alta';
    m.tono = d.tono || 'normal';
    m.goblins = !!d.goblins; // salen bandas de goblins ladrones
    m.rocasExt = d.rocasExt ?? null; m.matices = d.matices ?? (d.tono === 'volcanico' ? 0.4 : false); m.complejidad = d.complejidad ?? null; // lo volcánico, con matices a media intensidad salvo que el mapa diga otra cosa
    m.abismo = d.abismo ?? null; m.abismoOscuro = d.abismoOscuro ?? null; // por debajo de esta altura el terreno se oscurece (grietas sin fondo a la vista)
    m.luzSuelo = d.luzSuelo || null; m.caminosVerdes = !!d.caminosVerdes; m.escalaRocasExt = d.escalaRocasExt || null; m.densidadExt = d.densidadExt ?? null; m.lavaSutil = d.lavaSutil ?? null; m.danoSutil = d.danoSutil ?? null; m.montanasExt = d.montanasExt ?? null;
    m.niebla = d.niebla ?? null; // 0 sin niebla … 1 niebla espesa (sin indicar: la del tono)
    m.tinteRocas = d.tinteRocas || null;
    m.plantasSecas = !!d.plantasSecas; // plantas amarillentas, agostadas (sabana)
    m.plantasComoCopas = !!d.plantasComoCopas; // plantas del mismo verde que las copas
    m.sinEnt = !!d.sinEnt; // bosque sin ent (por ejemplo, porque ya tiene goblins)
    m.copasGrandes = !!d.copasGrandes; // árboles con la copa de facetas grandes (como la del árbol hogar)
    m.contrasteArboles = d.contrasteArboles || null; // <1: árboles y plantas con menos contraste
    m.tinteArboles = d.tinteArboles || null; // multiplica el color de los árboles
    m.satArboles = d.satArboles || null; // <1: árboles y plantas algo desaturados
    m.contraste = d.contraste ?? null; // contraste de matices del suelo (1 = normal)
    m.agua = d.agua || null; // color del agua ('lila')
    m.hora = d.hora || null; m.tiempo = d.tiempo || null; // fijos o, si faltan, al azar en cada batalla
    m.puenteClaro = d.puenteClaro || null; // 0..1: puentes más claros y beige, como el camino
    m.estiloPuente = d.estiloPuente || null; m.puentesPropios = !!d.puentesPropios; // puentes de piedra en arco dibujados por el juego (sin modelo)
    m.daninoBorde = d.daninoBorde || null; // manchas dañinas solo a menos de estos metros del borde
    m.fortaleza = d.fortaleza ? prepararFortaleza(d.fortaleza) : null; // mapas de asalto
    if (m.fortaleza && m.fortaleza.plaza) { const P = m.fortaleza.plaza; m.objetos = m.objetos.filter(o => /puente/.test(o.t) || Math.hypot(o.x - P.x, o.z - P.z) > P.r + 2); } // la bandera, a la vista
    m.calcularBloqueo();
    if (d.danino !== false) m.calcularDanino();
    return m;
  }
}

// Orillas del agua sin escalones: la altura junto al agua sigue la fracción de agua alrededor de cada vértice (suavizada),
// así la línea del agua corre recta o curva aunque las casillas formen escalera (fosos en diagonal, ríos pintados).
function suavizarOrillas(m, crudas) {
  const { gw, gh } = m, w = gw + 1, C = CELDA, nv = m.nivelAgua, R = 2.6;
  // agua = casillas de agua y las que ya quedaban bajo el nivel (vados sumergidos)
  const A0 = crudas || m.alturas, hun = new Uint8Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * w + i, t = m.suelo[j * gw + i];
    hun[j * gw + i] = t === 7 || (t !== 8 && (A0[k] + A0[k + 1] + A0[k + w] + A0[k + w + 1]) / 4 < nv - 0.1) ? 1 : 0; }
  const agua = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C); return i >= 0 && j >= 0 && i < gw && j < gh && hun[j * gw + i] === 1; };
  const cerca = new Uint8Array(w * (gh + 1)); let hay = false;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (m.suelo[j * gw + i] === 7) { hay = true;
    for (let b = -3; b <= 4; b++) for (let a = -3; a <= 4; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u <= gw && v <= gh) cerca[v * w + u] = 1; } }
  if (!hay) return;
  const pts = []; for (let dz = -R; dz <= R; dz += 0.5) for (let dx = -R; dx <= R; dx += 0.5) { const r = Math.hypot(dx, dz); if (r <= R) pts.push([dx, dz, 1 - r / (R + 0.5)]); }
  const pt = pts.reduce((s, q) => s + q[2], 0), F = new Float32Array(w * (gh + 1)), H0 = m.alturas.slice();
  for (let j = 0; j <= gh; j++) for (let i = 0; i <= gw; i++) { const k = j * w + i; if (!cerca[k]) continue;
    let s = 0; for (const [dx, dz, q] of pts) if (agua(i * C + dx + 0.01, j * C + dz + 0.01)) s += q; F[k] = s / pt; }
  for (let j = 1; j < gh; j++) for (let i = 1; i < gw; i++) { const k = j * w + i, f = F[k]; if (!cerca[k] || f <= 0.02) continue;
    let sl = 0, nl = 0, lecho = H0[k];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u > gw || v > gh) continue; const q = v * w + u;
      if (F[q] <= 0.02 && H0[q] > nv) { sl += H0[q]; nl++; } lecho = Math.min(lecho, H0[q]); }
    const tierra = nl ? Math.max(sl / nl, nv + 0.35) : Math.max(H0[k], nv + 0.35), fondo = Math.min(lecho, nv - 1.2);
    let t = Math.min(1, Math.max(0, (f - 0.18) / 0.6)); t = t * t * (3 - 2 * t);
    m.alturas[k] = tierra + (fondo - tierra) * t;
  }
  // el agua sigue donde estaba: ninguna casilla de agua queda en seco (ríos de una casilla)
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { if (!hun[j * gw + i]) continue;
    const ks = [j * w + i, j * w + i + 1, (j + 1) * w + i, (j + 1) * w + i + 1];
    if (ks.reduce((s, k) => s + m.alturas[k], 0) / 4 > nv - 0.2) for (const k of ks) m.alturas[k] = Math.min(m.alturas[k], H0[k]);
  }
}

// Hunde el lecho del agua profunda (los fosos): los vértices rodeados de agua bajan bien por debajo del nivel.
function ahondarFosos(m) {
  const { gw, gh } = m, w = gw + 1, agua = (i, j) => i < 0 || j < 0 || i >= gw || j >= gh || (SUELOS[m.suelo[j * gw + i]] || {}).agua;
  for (let j = 0; j <= gh; j++) for (let i = 0; i <= gw; i++) {
    const n = agua(i - 1, j - 1) + agua(i, j - 1) + agua(i - 1, j) + agua(i, j);
    const k = j * w + i, fondo = m.nivelAgua - (n === 4 ? 3.6 : n === 3 ? 2.2 : 0);
    if (n >= 3 && i > 0 && j > 0 && i < gw && j < gh) m.alturas[k] = Math.min(m.alturas[k], fondo);
  }
}
