// FortalezaSystem: vida de murallas, torres y puertas; torres que disparan; arqueros del adarve;
// golpes y bombardeos de los sitiadores; derrumbes; y la conquista de la plaza del torreón.
import { distEstructura, dentroRecinto, angFuera, normalFuera } from '../fortaleza.js';

const VIDA = { muro: 2600, torre: 3200, puerta: 1500, principal: 2100 };
// cuánto daño hace cada cosa a la piedra (multiplica el ataque normal)
const CONTRA_PIEDRA = { bala: 6, magia: 2.2 };
const ALCANCE_TORRE = 28, CADENCIA_TORRE = 1.7, ALCANCE_AVANZADA = 22;
export const TIEMPO_TOMA = 25; // segundos en la plaza sin defensores para tomar la fortaleza

export class FortalezaSystem {
  // nivel: { vida, torre (daño de las torres), adarves (tramos con arqueros) }
  constructor(mundo, nivel) {
    this.mundo = mundo; this.F = mundo.mapa.fortaleza; this.nivel = nivel;
    this.defensor = 1; this.atacante = 0;
    for (const e of this.F.estructuras) {
      e.hpMax = Math.round((e.tipo === 'puerta' && e.principal ? VIDA.principal : VIDA[e.tipo]) * nivel.vida * (e.avanzada ? 0.4 : 1));
      e.hp = e.hpMax; e.roto = false; e.cd = Math.random() * CADENCIA_TORRE; e.tocada = -99;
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
    for (const f of this.adarves || []) if (f.puestoMuro === e.id) for (const s of f.miembros) if (s.vivo) m.aplicarDanio(s, s.hp + 1, null);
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
  // Qué puede golpear cuerpo a cuerpo cada tropa: todos las puertas; los colosos también muros y torres
  golpeable(f, e) { return e.tipo === 'puerta' || f.cat === 'colosos'; }

  alPaso(dt) {
    const m = this.mundo, F = this.F;
    // ---- sitiadores golpeando y batiendo la piedra ----
    for (const f of m.formaciones) {
      if (f.equipo !== this.atacante || !f.viva) continue;
      const o = f.orden, elegida = o && o.tipo === 'asedio' && !o.est.roto ? o.est : null;
      const tiro = f.cat === 'artilleria' || f.cat === 'arcanistas';
      if (f.s.tipo !== 'cac' && !tiro) continue; // las flechas no hacen nada a la piedra
      for (const s of f.miembros) {
        if (!s.vivo || s.cd > 0) continue;
        if (tiro) {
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
    if (f.cat === 'colosos') atk *= e.tipo === 'puerta' ? 2 : 1.4;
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
  dispararTorre(t, obj) {
    const m = this.mundo, y0 = m.mapa.altura(t.x, t.z) + (t.avanzada ? 9 : this.F.alto + 3.5);
    const d = Math.hypot(obj.x - t.x, obj.z - t.z), acierta = m.rand() < 0.7 - 0.25 * d / ALCANCE_TORRE;
    const err = acierta ? 0 : 1.5 + m.rand() * 2.5, a = m.rand() * Math.PI * 2;
    m.proyectiles.push({ tipo: 'flecha', de: null, obj: acierta ? obj : null, x0: t.x, z0: t.z, y0, x1: obj.x + Math.cos(a) * err, z1: obj.z + Math.sin(a) * err, y1: obj.y + 1,
      t: 0, dur: (d / 38 + 0.15) * 1.1, arco: d * 0.18, danio: 15 * this.nivel.torre * (t.avanzada ? 0.6 : 1), equipo: this.defensor, raza: this.F.raza, torre: true });
    m.emit('disparoTorre', { t });
  }

  // ---- consultas para la IA y la interfaz ----
  dentro(x, z) { return dentroRecinto(this.F, x, z); }
  aberturas() { return this.F.estructuras.filter(e => e.roto && e.tipo !== 'torre'); }
}
