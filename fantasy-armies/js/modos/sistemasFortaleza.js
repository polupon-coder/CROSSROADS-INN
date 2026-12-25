// FortalezaSystem: vida de murallas, torres y puertas; torres que disparan; arqueros del adarve;
// golpes y bombardeos de los sitiadores; derrumbes; y la conquista de la plaza del torreón.
import { distEstructura, dentroRecinto, angFuera, normalFuera } from '../fortaleza.js';

const VIDA = { muro: 2600, torre: 3200, puerta: 4000, principal: 6000 };
// cuánto daño hace cada cosa a la piedra (multiplica el ataque normal)
const CONTRA_PIEDRA = { bala: 4, magia: 2.2 };
const ALCANCE_TORRE = 30, CADENCIA_TORRE = 1.25, ALCANCE_AVANZADA = 22, DANIO_TORRE = 32;
export const TIEMPO_TOMA = 3; // segundos junto a la bandera, sin defensores, para capturarla

export class FortalezaSystem {
  // nivel: { vida, torre (daño de las torres), adarves (tramos con arqueros) }
  constructor(mundo, nivel) {
    this.mundo = mundo; this.F = mundo.mapa.fortaleza; this.nivel = nivel;
    this.kTorres = Math.min(1, 10 / Math.max(1, this.F.torres.filter(t => !t.avanzada).length)); // fortalezas con muchas torres: el fuego total no crece sin límite
    this.defensor = 1; this.atacante = 0;
    mundo.defensor = this.defensor; mundo.adarve = this; // la guarnición cruza sus propias puertas
    for (const e of this.F.estructuras) {
      e.hpMax = Math.round((e.tipo === 'puerta' && e.principal ? VIDA.principal : VIDA[e.tipo]) * nivel.vida * (e.avanzada ? 0.4 : 1));
      e.hp = e.hpMax; e.roto = false; e.cd = mundo.randAux() * CADENCIA_TORRE; e.tocada = -99;
    }
    this.toma = 0; this.disputa = false;
    mundo.on('explosion', d => this.bombardeo(d));
  }
  get estructuras() { return this.F.estructuras; }
  vivas(tipo) { return this.F.estructuras.filter(e => !e.roto && (!tipo || e.tipo === tipo)); }

  // ---- arqueros sobre la muralla ----
  // tramos que dan al campo del atacante (no a un acantilado ni al fondo del mapa)
  expuestos() {
    if (this._exp) return this._exp;
    const M = this.mundo.mapa, Z = M.zonas.despliegue[0], b = M.puntoLibre(Z.x + Z.w / 2, Z.z + Z.h / 2), rb = M.regionDe(b.x, b.z);
    this._exp = this.F.muros.filter(e => {
      const { nx, nz } = normalFuera(this.F, e);
      for (const d of [9, 13, 17]) { const x = e.x + nx * d, z = e.z + nz * d; if (M.transitable(x, z) && M.regionDe(x, z) === rb) return true; }
      return false;
    });
    return this._exp;
  }
  // tramos con escalera de subida por dentro (los expuestos, sin pegarse a las puertas)
  tramosAdarve() {
    if (this._tram) return this._tram;
    const F = this.F, M = this.mundo.mapa;
    const lejosPuerta = e => F.puertas.every(p => Math.hypot(p.x - e.x, p.z - e.z) > e.largo / 2 + p.ancho / 2 + 2);
    const exp = new Set(this.expuestos()), P = M.puntoLibre(F.plaza.x, F.plaza.z), rp = M.regionDe(P.x, P.z);
    this._tram = [];
    for (const e of F.muros.filter(e => lejosPuerta(e) && e.largo >= 8).sort((a, b) => exp.has(b) - exp.has(a))) {
      // escalera pegada a la cara interior, centrada en el tramo; se sube desde el extremo +u
      const vx = e.x2 - e.x1, vz = e.z2 - e.z1, l = Math.hypot(vx, vz) || 1, ux = vx / l, uz = vz / l, { nx, nz } = normalFuera(F, e);
      const run = Math.min(e.largo - 2, F.alto * 1.25), off = F.grosor / 2 + 1.1;
      // el hueco libre a lo largo de la cara interior (sin casas encima) más centrado, y su pie en la ciudad
      const libreEn = (t, o) => { const x = e.x + ux * t - nx * o, z = e.z + uz * t - nz * o; return M.transitable(x, z) && M.regionDe(x, z) === rp; };
      let mejor = null;
      for (let tc = 0; tc <= (e.largo - run) / 2 + 0.01 && !mejor; tc += 0.5) for (const sg of [1, -1]) for (const t0 of tc ? [tc, -tc] : [0]) {
        if (mejor) break;
        const tp = t0 + sg * (run / 2 + 1.6), op = [off, off + 1, off + 2, off + 3].find(o => libreEn(tp, o) && libreEn(tp, o + 1.2));
        let ok = op !== undefined;
        for (let k = 0; ok && k <= 4; k++) { const t = t0 - run / 2 + run * k / 4; ok = [off - 0.5, off, off + 0.8, off + 1.6].some(o => libreEn(t, o)); }
        if (ok) mejor = { tc: t0, sg, tp, op };
      }
      if (!mejor) continue;
      e.escalera = { run, ux, uz, nx, nz, off, tc: mejor.tc, sg: mejor.sg };
      e.pie = { x: e.x + ux * mejor.tp - nx * mejor.op, z: e.z + uz * mejor.tp - nz * mejor.op };
      e.expuesto = exp.has(e); this._tram.push(e);
    }
    // encima de la puerta principal también se puede subir (por el cuerpo de guardia, sin escalera a la vista)
    const pr = this.principal();
    if (pr) {
      const { nx, nz } = normalFuera(F, pr), ux = Math.cos(pr.a), uz = Math.sin(pr.a);
      pr.largo = pr.ancho + 3;
      pr.escalera = { run: 0, ux, uz, nx, nz, off: F.grosor / 2 + 1.1, tc: 0, sg: 1, sinEscalera: true };
      pr.pie = M.puntoLibre(pr.x - nx * (F.grosor / 2 + 3.5), pr.z - nz * (F.grosor / 2 + 3.5));
      pr.expuesto = true; this._tram.push(pr);
    }
    return this._tram;
  }
  principal() { return this.F.puertas.find(p => p.principal) || this.F.puertas[0] || null; }
  // ---- aceite hirviendo: una sola vez, desde lo alto de la puerta principal sobre quien la asedia ----
  zonaAceite() { const p = this.principal(), { nx, nz } = normalFuera(this.F, p); return { x: p.x + nx * 4.5, z: p.z + nz * 4.5, r: 7, p }; }
  puedeAceite(eq) { const p = this.principal(); return !this.aceiteUsado && !!p && !p.roto && eq === this.defensor; }
  enZonaAceite() {
    const Z = this.zonaAceite(); let n = 0;
    for (const f of this.mundo.formaciones) if (f.equipo === this.atacante && f.viva && !f.fija) for (const s of f.miembros) if (s.vivo && Math.hypot(s.x - Z.x, s.z - Z.z) <= Z.r) n++; // sin rejilla: también vale en la copia del invitado
    return n;
  }
  aceiteUtil() { return this.enZonaAceite() >= 3; }
  aceite(eq = this.defensor) {
    if (!this.puedeAceite(eq)) return false;
    this.aceiteUsado = true;
    const m = this.mundo, Z = this.zonaAceite();
    m.rejilla.cerca(Z.x, Z.z, Z.r, s => {
      if (!s.vivo || s.f.equipo !== this.atacante || s.f.fija) return;
      const d = Math.hypot(s.x - Z.x, s.z - Z.z); if (d > Z.r) return;
      m.aplicarDanio(s, s.f.s.hp * (1.4 - 0.75 * d / Z.r), null); // abrasa a quien está debajo
    });
    m.emit('aceite', Z);
    return true;
  }
  ocupante(e) { return this.mundo.formaciones.find(f => f.viva && f.fija && !f.asalto && f.puestoMuro === e.id) || null; }
  tramoDe(f) { return f.puestoMuro != null ? this.F.estructuras.find(q => q.id === f.puestoMuro) || null : null; }
  // enemigos de 'equipo' sobre el adarve del tramo e
  enemigosEn(e, equipo) { return this.mundo.formaciones.filter(g => g.viva && g.fija && g.puestoMuro === e.id && g.equipo !== equipo); }
  // infantería y lanceros suben por la escalera interior a pelear en el adarve
  puedeEscalar(f) { return !!f && f.viva && (f.cat === 'infanteria' || f.cat === 'lanceros'); }
  asaltar(f, g) {
    if (!this.puedeEscalar(f) || !g || !g.fija) return false;
    const e = this.tramoDe(g); if (!e || e.roto || !e.escalera || !e.pie) return false;
    const m = this.mundo, M = m.mapa;
    if (f.fija) { if (f.puestoMuro === e.id) { f.orden = { tipo: 'atacar', objetivo: g }; for (const s of f.miembros) s.reobj = 0; return true; } this.bajar(f); }
    const a = M.regionDe(f.centro.x, f.centro.z), b = M.regionDe(e.pie.x, e.pie.z);
    if (a >= 0 && b >= 0 && a !== b) return false; // no hay paso hasta el pie de la escalera
    m._iniciarOrden(f, { tipo: 'mover', x: e.pie.x, z: e.pie.z, dir: angFuera(this.F, e) + Math.PI });
    if (f.orden) f.orden.asalto = e;
    f.vaAsalto = e;
    if (Math.hypot(f.centro.x - e.pie.x, f.centro.z - e.pie.z) < 5.5) this.escalar(f, e);
    return true;
  }
  // sube por la escalera: aparecen en lo alto del tramo, listos para pelear a lo largo del adarve
  escalar(f, e) {
    const m = this.mundo, F = this.F, es = e.escalera;
    f.antes = { cols: f.cols, forma: f.forma, postura: f.postura };
    f.fija = true; f.asalto = true; f.puestoMuro = e.id; f.vaAsalto = null; f.orden = null; f.cola = []; f.calma = 0;
    f.yFija = m.mapa.altura(e.x, e.z) + F.alto - 0.35;
    const dir = angFuera(F, e), L = e.largo / 2 - 0.6, w = F.grosor / 2 - 0.45;
    const tTop = Math.max(-L, Math.min(L, es.tc - es.sg * es.run / 2));
    f.pos = { x: e.x, z: e.z }; f.puesto = { x: e.x, z: e.z, dir }; f.dir = f.dirObjetivo = dir;
    let k = 0;
    for (const s of f.miembros) if (s.vivo) {
      const t = Math.max(-L, Math.min(L, tTop + es.sg * Math.floor(k / 2) * 0.9)), o = (k % 2 ? 1 : -1) * w * 0.6;
      s.x = e.x + es.ux * t + es.nx * o; s.z = e.z + es.uz * t + es.nz * o; s.y = f.yFija; s.objetivo = null; s.reobj = 0; s.desvio = null; k++;
    }
    m.emit('adarve', { f, e, sube: true });
  }
  // lleva al soldado (que pelea en el adarve) hacia (tx, tz) sin salirse del camino de ronda
  pasoMuro(s, tx, tz, dt) {
    const f = s.f, e = this.tramoDe(f); if (!e || !e.escalera) return;
    const es = e.escalera, F = this.F, m = this.mundo;
    let vx = 0, vz = 0;
    const dx = tx - s.x, dz = tz - s.z, d = Math.hypot(dx, dz), v = f.s.vel * f.mods.vel * 0.85;
    if (d > 0.15) { const k = Math.min(v, d * 2.5) / d; vx = dx * k; vz = dz * k; }
    m.rejilla.cerca(s.x, s.z, 1.8, o => {
      if (o === s || !o.vivo || !o.f.fija || o.f.puestoMuro !== f.puestoMuro) return;
      const rx = s.x - o.x, rz = s.z - o.z, dd = Math.hypot(rx, rz), min = f.s.radio + o.f.s.radio;
      if (dd < min && dd > 1e-4) { const em = (min - dd) / min * 5; vx += rx / dd * em; vz += rz / dd * em; }
      else if (dd <= 1e-4) { vx += m.rand() - 0.5; vz += m.rand() - 0.5; }
    });
    let x = s.x + vx * dt, z = s.z + vz * dt;
    const L = e.largo / 2 - 0.5, w = F.grosor / 2 - 0.4;
    let t = (x - e.x) * es.ux + (z - e.z) * es.uz, o = (x - e.x) * es.nx + (z - e.z) * es.nz;
    t = Math.max(-L, Math.min(L, t)); o = Math.max(-w, Math.min(w, o));
    x = e.x + es.ux * t + es.nx * o; z = e.z + es.uz * t + es.nz * o;
    s.rapidez = Math.hypot(x - s.x, z - s.z) / dt;
    if (s.rapidez > 0.4) s.ang = Math.atan2(x - s.x, z - s.z);
    s.x = x; s.z = z; s.y = f.yFija;
  }
  libre(e) { return !e.roto && !!e.escalera && !this.ocupante(e); }
  puedeSubir(f) { return !!f && f.viva && f.equipo === this.defensor && f.esDistancia && f.cat !== 'artilleria' && !f.esGeneral && !f.prefijada; }
  // sube una formación de tiradores al adarve del tramo e (mirando hacia fuera)
  subir(f, e) {
    const m = this.mundo, F = this.F;
    if (!this.libre(e)) return false;
    const dir = angFuera(F, e);
    f.antes = { cols: f.cols, forma: f.forma, postura: f.postura };
    f.fija = true; f.puestoMuro = e.id; f.vaAdarve = null; f.orden = null; f.cola = []; f.colocada = true;
    f.postura = 'mantener'; f.forma = 'linea';
    const n = f.nVivos; f.cols = (n - 1) * f.sep() > e.largo - 2 ? Math.ceil(n / Math.max(2, Math.ceil((n - 1) * f.sep() / Math.max(1, e.largo - 2)))) : n;
    f.yFija = m.mapa.altura(e.x, e.z) + F.alto - 0.35;
    f.colocar(e.x, e.z, dir);
    for (const s of f.miembros) { s.y = f.yFija; s.objetivo = null; s.reobj = 0; }
    m.emit('adarve', { f, e, sube: true });
    return true;
  }
  // baja al pie de la escalera de su tramo
  bajar(f) {
    const m = this.mundo, e = this.F.estructuras.find(q => q.id === f.puestoMuro);
    const p = e && e.pie ? e.pie : m.mapa.puntoLibre(f.centro.x, f.centro.z), dir = e ? angFuera(this.F, e) + Math.PI : f.dir;
    const a = f.antes || {};
    f.asalto = false; f.calma = 0;
    f.fija = false; f.puestoMuro = null; f.yFija = null; f.antes = null;
    f.cols = a.cols || f.s.cols; f.forma = a.forma || 'linea'; f.postura = a.postura || 'agresiva';
    f.colocar(p.x, p.z, dir);
    for (const s of f.miembros) if (s.vivo) { const q = m.mapa.puntoLibre(s.x, s.z); s.x = q.x; s.z = q.z; s.y = m.mapa.alturaPaso(s.x, s.z); s.objetivo = null; }
    m.emit('adarve', { f, e, sube: false });
  }
  guarnecer(raza, n) {
    const m = this.mundo, F = this.F, M = m.mapa, Z = M.zonas.despliegue[0], ax = Z.x + Z.w / 2, az = Z.z + Z.h / 2;
    this.adarves = [];
    // los tramos más cercanos al campo del atacante, sin pegarse a las puertas
    const lejosPuerta = e => F.puertas.every(p => Math.hypot(p.x - e.x, p.z - e.z) > e.largo / 2 + p.ancho / 2 + 2);
    const tramos = this.expuestos().filter(lejosPuerta).sort((a, b) => Math.hypot(a.x - ax, a.z - az) - Math.hypot(b.x - ax, b.z - az)).slice(0, n);
    for (const e of tramos) {
      const dir = angFuera(F, e); // mirando hacia fuera
      const f = m.crearFormacion(this.defensor, raza, 'arqueros', e.x, e.z, dir);
      f.fija = true; f.prefijada = true; f.colocada = true; f.postura = 'mantener'; f.cols = f.s.n; f.forma = 'linea';
      f.yFija = m.mapa.altura(e.x, e.z) + F.alto - 0.35; f.puestoMuro = e.id;
      f.colocar(e.x, e.z, dir);
      for (const s of f.miembros) s.y = f.yFija;
      this.adarves.push(f);
    }
  }

  // ---- daño a la piedra ----
  danar(e, d, quien) {
    if (e.roto || d <= 0) return;
    e.hp -= d; e.tocada = this.mundo.t;
    this.mundo.emit('estructuraDanada', { e, d, quien });
    if (e.hp <= 0) this.derribar(e);
  }
  derribar(e) {
    const m = this.mundo;
    e.hp = 0; e.roto = true;
    m.mapa.calcularBloqueo(); // se abre el paso (y los escombros rellenan el foso)
    // los arqueros de ese tramo caen con él
    for (const f of m.formaciones) if (f.fija && f.puestoMuro === e.id) for (const s of f.miembros) if (s.vivo) m.aplicarDanio(s, s.hp + 1, null);
    // quien estaba encima o pegado a la piedra queda donde se pueda pisar
    for (const f of m.formaciones) for (const s of f.miembros) if (s.vivo && !f.fija && !m.mapa.transitable(s.x, s.z)) { const p = m.mapa.puntoLibre(s.x, s.z); s.x = p.x; s.z = p.z; }
    // las órdenes de marcha se recalculan con el nuevo paso
    for (const f of m.formaciones) if (f.viva && f.orden && f.orden.tipo === 'mover' && f.orden.ruta) this.mundo.iniciarOrden(f, { tipo: 'mover', x: f.orden.x, z: f.orden.z, dir: f.orden.dir });
    m.emit('estructura', { tipo: 'rota', e });
  }
  bombardeo({ x, z, tipo, area, equipo, danio }) {
    if (equipo !== this.atacante || !CONTRA_PIEDRA[tipo] || !danio) return;
    for (const e of this.F.estructuras) {
      if (e.roto) continue;
      const d = distEstructura(e, x, z, this.F), r = area * 0.9 + 1.2;
      if (d > r) continue;
      this.danar(e, danio * CONTRA_PIEDRA[tipo] * (1 - 0.5 * d / r) * (this.mundo.fuerza ? this.mundo.fuerza[equipo] ?? 1 : 1), tipo);
    }
  }
  // Todas las tropas pueden golpear la piedra (las puertas ceden antes; los colosos derriban muros y torres)
  golpeable(f, e) { return true; }

  alPaso(dt) {
    const m = this.mundo, F = this.F;
    // tiradores camino de una escalera: al llegar al pie, suben
    for (const f of m.formaciones) {
      const e = f.vaAdarve; if (!e) continue;
      if (!f.viva || f.fija || !this.libre(e)) { f.vaAdarve = null; continue; }
      const d = Math.hypot(f.centro.x - e.pie.x, f.centro.z - e.pie.z);
      if (d < 5.5 || (!f.orden && d < 10)) this.subir(f, e);
      else if (!f.orden || f.orden.adarve !== e) f.vaAdarve = null;
    }
    // infantes camino de una escalera para asaltar el adarve
    for (const f of m.formaciones) {
      const e = f.vaAsalto; if (!e) continue;
      if (!f.viva || f.fija || e.roto || !this.enemigosEn(e, f.equipo).length) { f.vaAsalto = null; continue; }
      const d = Math.hypot(f.centro.x - e.pie.x, f.centro.z - e.pie.z);
      if (d < 5.5 || (!f.orden && d < 10)) this.escalar(f, e);
      else if (!f.orden || f.orden.asalto !== e) f.vaAsalto = null;
    }
    // en el adarve sin nadie con quien pelear: bajan por la escalera
    for (const f of m.formaciones) {
      if (!f.viva || !f.fija || !f.asalto) continue;
      const e = this.tramoDe(f);
      if (e && !e.roto && this.enemigosEn(e, f.equipo).length) f.calma = 0;
      else if ((f.calma = (f.calma || 0) + dt) > 1.5) this.bajar(f);
    }
    // ---- sitiadores golpeando y batiendo la piedra ----
    for (const f of m.formaciones) {
      if (f.equipo !== this.atacante || !f.viva) continue;
      const o = f.orden, elegida = o && o.tipo === 'asedio' && !o.est.roto ? o.est : null;
      if (f.fija) continue;
      const tiro = f.cat === 'artilleria' || f.cat === 'arcanistas' || f.s.tipo === 'magia' || f.s.tipo === 'canon';
      const flechas = !tiro && f.s.tipo !== 'cac';
      for (const s of f.miembros) {
        if (!s.vivo || s.cd > 0) continue;
        if (flechas) {
          // los arqueros tiran a la piedra si se les manda, o si no tienen a nadie a tiro y están quietos
          if (!elegida && (s.objetivo || f.movimiento || f.enemigosCerca.length)) continue;
          const e = elegida && distEstructura(elegida, s.x, s.z, F) <= f.s.alc ? elegida : !elegida ? this.masCercana(s, f.s.alc * 0.8, () => true, true) : null;
          if (e) this.flechazo(s, e);
        } else if (tiro) {
          if (s.objetivo && !elegida) continue; // ya dispara a tropas
          const e = elegida && distEstructura(elegida, s.x, s.z, F) <= f.s.alc ? elegida : this.masCercana(s, f.s.alc, () => true, true);
          if (e) this.batir(s, e);
        } else {
          if (s.objetivo && Math.hypot(s.objetivo.x - s.x, s.objetivo.z - s.z) < 3.5) continue; // primero, el enemigo que tiene encima
          const alc = f.s.alc + f.s.radio + 0.7;
          const e = elegida && this.golpeable(f, elegida) && distEstructura(elegida, s.x, s.z, F) <= alc ? elegida : this.masCercana(s, alc, q => this.golpeable(f, q));
          if (e) this.golpear(s, e);
        }
      }
    }
    // ---- torres: disparan a los sitiadores a su alcance ----
    for (const t of F.torres) {
      if (t.roto) continue;
      t.cd -= dt; if (t.cd > 0) continue;
      const alc = t.avanzada ? ALCANCE_AVANZADA : ALCANCE_TORRE;
      let blanco = null, md = alc * alc;
      m.rejilla.cerca(t.x, t.z, alc, s => {
        if (!s.vivo || s.f.equipo !== this.atacante) return;
        const d = (s.x - t.x) ** 2 + (s.z - t.z) ** 2; if (d < md) { md = d; blanco = s; }
      });
      if (!blanco) { t.cd = 0.4; continue; }
      t.cd = CADENCIA_TORRE * (t.avanzada ? 1.5 : 1) * (0.85 + m.rand() * 0.3);
      this.dispararTorre(t, blanco);
    }
    // ---- conquista de la plaza ----
    const P = F.plaza; let at = 0, de = 0;
    m.rejilla.cerca(P.x, P.z, P.r, s => {
      if (!s.vivo || (s.x - P.x) ** 2 + (s.z - P.z) ** 2 > P.r * P.r) return;
      if (s.f.equipo === this.atacante) at++; else if (!s.f.fija) de++;
    });
    this.disputa = at > 0 && de > 0;
    const antes = this.toma;
    if (at > 0 && de === 0) this.toma = Math.min(TIEMPO_TOMA, this.toma + dt);
    else if (at === 0) this.toma = Math.max(0, this.toma - dt * 0.5);
    if (antes === 0 && this.toma > 0) m.emit('plaza', { tipo: 'entran' });
  }

  masCercana(s, alc, filtro, aDistancia = false) {
    let mejor = null, md = alc;
    for (const e of this.F.estructuras) {
      if (e.roto || !filtro(e)) continue;
      const d = distEstructura(e, s.x, s.z, this.F);
      // a distancia: primero puertas y torres (las que más estorban)
      const v = aDistancia ? d * (e.tipo === 'muro' ? 1.25 : 1) : d;
      if (d <= alc && v < md) { md = v; mejor = e; }
    }
    return mejor;
  }
  golpear(s, e) {
    const m = this.mundo, f = s.f, st = f.s;
    let atk = st.atk * f.mods.atk * (st.mecanica ? f.mods.atkMec : 1) * (st.golpes || 1);
    if (f.cat === 'colosos') atk *= e.tipo === 'puerta' ? 1 : 1.4;
    else atk *= e.tipo === 'puerta' ? 0.5 : 0.35; // a hachazos cuesta: la madera aguanta, la piedra mucho más
    if (f.cat === 'caballeria') atk *= 0.5; // los caballos no derriban puertas
    if (m.fuerza) atk *= m.fuerza[f.equipo] ?? 1;
    s.ang = Math.atan2(e.x - s.x, e.z - s.z);
    s.cd = st.cad * (0.9 + m.rand() * 0.2); s.golpe = 1;
    this.danar(e, atk * 0.75, 'golpe');
    m.emit('golpeEstructura', { s, e });
  }
  batir(s, e) {
    const m = this.mundo, f = s.f, st = f.s;
    // apunta al punto de la estructura más cercano (con algo de error)
    const dx = s.x - e.x, dz = s.z - e.z, l = Math.hypot(dx, dz) || 1, dd = distEstructura(e, s.x, s.z, this.F);
    const err = (1 - (st.prec || 0.6)) * 2 * m.rand(), a = m.rand() * Math.PI * 2;
    const x1 = e.x + dx / l * (l - dd) * 0.6 + Math.cos(a) * err, z1 = e.z + dz / l * (l - dd) * 0.6 + Math.sin(a) * err;
    const d = Math.hypot(x1 - s.x, z1 - s.z), y1 = m.mapa.altura(x1, z1) + this.F.alto * 0.6;
    s.ang = Math.atan2(x1 - s.x, z1 - s.z); s.cd = st.cad * (0.9 + m.rand() * 0.2); s.golpe = 1; f.ultimoDisparo = m.t;
    if (st.tipo === 'canon') m.proyectiles.push({ tipo: 'bala', de: s, x0: s.x, z0: s.z, y0: s.y + 1.4, x1, z1, y1, t: 0, dur: d / 30 + 0.6, arco: d * 0.3, danio: st.atk * f.mods.atk * f.mods.atkMec, area: st.area, equipo: f.equipo, raza: f.raza });
    else m.proyectiles.push({ tipo: 'magia', de: s, x0: s.x, z0: s.z, y0: s.y + 1.6, x1, z1, y1, t: 0, dur: d / 22 + 0.1, arco: d * 0.05, danio: st.atk * f.mods.atk * f.mods.atkDist, area: st.area, perfora: st.perfora, equipo: f.equipo, raza: f.raza });
    m.emit('disparo', { m: s, tipo: st.tipo === 'canon' ? 'bala' : 'magia' });
  }
  // flecha contra la piedra: poco daño, pero todo suma
  flechazo(s, e) {
    const m = this.mundo, f = s.f, st = f.s;
    const dx = s.x - e.x, dz = s.z - e.z, l = Math.hypot(dx, dz) || 1, dd = distEstructura(e, s.x, s.z, this.F);
    const a = m.rand() * Math.PI * 2, err = m.rand() * 1.2;
    const x1 = e.x + dx / l * (l - dd) * 0.7 + Math.cos(a) * err, z1 = e.z + dz / l * (l - dd) * 0.7 + Math.sin(a) * err;
    const d = Math.hypot(x1 - s.x, z1 - s.z), y1 = m.mapa.altura(x1, z1) + this.F.alto * (0.4 + m.rand() * 0.5);
    s.ang = Math.atan2(x1 - s.x, z1 - s.z); s.cd = st.cad * (0.9 + m.rand() * 0.2); s.golpe = 1; f.ultimoDisparo = m.t;
    const danio = st.atk * f.mods.atk * f.mods.atkDist * 0.12 * (m.fuerza ? m.fuerza[f.equipo] ?? 1 : 1);
    m.proyectiles.push({ tipo: 'flecha', de: s, obj: null, est: e, danioEst: danio, x0: s.x, z0: s.z, y0: s.y + 1.4, x1, z1, y1, t: 0, dur: (d / 34 + 0.15) * 1.15, arco: d * 0.28, danio: 0, equipo: f.equipo, raza: f.raza });
    m.emit('disparo', { m: s, tipo: 'flecha' });
  }
  dispararTorre(t, obj) {
    const m = this.mundo, y0 = m.mapa.altura(t.x, t.z) + (t.avanzada ? 9 : this.F.alto + 3.5);
    const d = Math.hypot(obj.x - t.x, obj.z - t.z), acierta = m.rand() < 0.82 - 0.2 * d / ALCANCE_TORRE;
    const err = acierta ? 0 : 1.5 + m.rand() * 2.5, a = m.rand() * Math.PI * 2;
    m.proyectiles.push({ tipo: 'flecha', de: null, obj: acierta ? obj : null, x0: t.x, z0: t.z, y0, x1: obj.x + Math.cos(a) * err, z1: obj.z + Math.sin(a) * err, y1: obj.y + 1,
      t: 0, dur: (d / 38 + 0.15) * 1.1, arco: d * 0.18, danio: DANIO_TORRE * this.nivel.torre * (t.avanzada ? 0.6 : 1) * this.kTorres, equipo: this.defensor, raza: this.F.raza, torre: true });
    m.emit('disparoTorre', { t });
  }

  // ---- consultas para la IA y la interfaz ----
  dentro(x, z) { return dentroRecinto(this.F, x, z); }
  aberturas() { return this.F.estructuras.filter(e => e.roto && e.tipo !== 'torre'); }
}
