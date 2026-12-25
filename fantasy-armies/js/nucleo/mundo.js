// Núcleo de la simulación: formaciones, soldados, movimiento, combate y órdenes.
// Es común a todos los modos de juego; los modos añaden sistemas encima (ver js/modos).
import { stats, CATEGORIA, DEBILIDADES, OBJETO } from '../datos.js';
import { buscarRuta } from './ruta.js';
import { pasoGemas } from '../gemas.js';
import { pasoDragon } from '../dragon.js';
import { pasoPeligros } from '../peligros.js';
import { pasoGoblins } from '../goblins.js';
import { distEstructura as distEst } from '../fortaleza.js';
const ALC_ADARVE = 1.6; // alcance de los arqueros de la muralla (por la altura), para llegar a la artillería que asedia

export const PASO = 1 / 20; // segundos por paso de simulación
const VISION = 34, VISION_BOSQUE = 17;
const LEJOS = 1 + 1e-9; // margen del filtro por distancia al cuadrado: solo descarta lo que sin duda queda fuera
const ES_CASA = /^(casa|choza|tienda|granero|molino|forja|hogar_silvano|torre|cabana|cabaña)/;

let SIG_ID = 1;

// --------- utilidades ---------
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
const ang = (dx, dz) => Math.atan2(dx, dz); // ángulo con adelante = (sin, cos)
const normAng = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

// Generador aleatorio con semilla para que las partidas sean reproducibles.
// .estado() y .fijar(v) leen y restauran su posición (repeticiones)
export function rng(seed) { let s = seed >>> 0 || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; f.estado = () => s; f.fijar = v => { s = v >>> 0 || 1; }; return f; }

// --------- rejilla espacial ---------
class Rejilla {
  constructor(tam) { this.tam = tam; this.m = new Map(); }
  clave(x, z) { return ((Math.floor(x / this.tam) + 500) << 11) | (Math.floor(z / this.tam) + 500); }
  limpiar() { this.m.clear(); }
  meter(s) { const k = this.clave(s.x, s.z); let l = this.m.get(k); if (!l) this.m.set(k, l = []); l.push(s); }
  cerca(x, z, r, fn) {
    const t = this.tam, i0 = Math.floor((x - r) / t), i1 = Math.floor((x + r) / t), j0 = Math.floor((z - r) / t), j1 = Math.floor((z + r) / t);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = this.m.get(((i + 500) << 11) | (j + 500)); if (l) for (const s of l) fn(s); }
  }
}

// --------- entidades ---------
export class Formacion {
  constructor(mundo, equipo, raza, cat, x, z, dir) {
    this.id = SIG_ID++;
    this.mundo = mundo; this.equipo = equipo; this.raza = raza; this.cat = cat;
    this.s = stats(raza, cat);
    this.esGeneral = cat === 'general';
    this.nombre = this.esGeneral ? 'General' : CATEGORIA[cat].nombre;
    this.pos = { x, z }; this.centro = { x, z }; this.dir = dir; this.dirObjetivo = dir;
    this.forma = 'linea'; this.cols = this.s.cols; this.postura = 'agresiva';
    this.orden = null; this.cola = []; this.puesto = { x, z, dir };
    this.mods = mods1(); this.buffHasta = 0;
    this.velMult = 1; // lo modifican sistemas (p. ej. portador de bandera)
    this.miembros = [];
    for (let k = 0; k < this.s.n; k++) {
      this.miembros.push({ id: SIG_ID++, f: this, k, x, z, y: 0, ang: dir, vx: 0, vz: 0, hp: this.s.hp, vivo: true, cd: mundo.randAux() * this.s.cad,
        objetivo: null, reobj: 0, golpe: 0, muerteT: 0, cargaT: 0, rapidez: 0, carga: null });
    }
    this.hpTotal = this.s.hp * this.s.n;
    this.coste = this.s.coste;
    this.ultimoDanio = -99; this.enCombate = false; this.enemigosCerca = [];
    this.colocar(x, z, dir);
  }
  get vivos() { return this.miembros.filter(m => m.vivo); }
  get nVivos() { let n = 0; for (const m of this.miembros) if (m.vivo) n++; return n; }
  get viva() { return this.miembros.some(m => m.vivo); }
  get hpActual() { let h = 0; for (const m of this.miembros) if (m.vivo) h += m.hp; return h; }
  get fraccion() { return this.hpActual / this.hpTotal; }
  get esDistancia() { return this.s.tipo !== 'cac'; }

  // coloca a todos los integrantes en sus puestos (despliegue)
  colocar(x, z, dir) {
    this.pos = { x, z }; this.dir = dir; this.dirObjetivo = dir; this.puesto = { x, z, dir };
    const slots = this.slots();
    this.miembros.forEach((m, k) => { if (!m.vivo) return; const p = slots[k]; m.x = p.x; m.z = p.z; m.ang = dir; });
    this.centro = { x, z };
  }
  colsEfectivas(n) {
    switch (this.forma) {
      case 'columna': return Math.min(n, this.s.n >= 8 ? 3 : 2);
      case 'bloque': return Math.max(1, Math.ceil(Math.sqrt(n)));
      default: return Math.max(1, Math.min(n, this.cols));
    }
  }
  sep() { return this.s.sep * (this.forma === 'dispersa' ? 1.9 : 1); }
  // puestos de los integrantes vivos alrededor de pos según formación y dirección
  slots(px = this.pos.x, pz = this.pos.z, dir = this.dir) {
    const vivos = this.miembros.filter(m => m.vivo), n = vivos.length, cols = this.colsEfectivas(n), sep = this.sep();
    const fx = Math.sin(dir), fz = Math.cos(dir), rx = Math.cos(dir), rz = -Math.sin(dir);
    const filas = Math.ceil(n / cols), res = {};
    vivos.forEach((m, k) => {
      const fila = Math.floor(k / cols), col = k % cols;
      const enFila = fila === filas - 1 ? n - fila * cols : cols;
      const lat = (col - (enFila - 1) / 2) * sep, atras = (fila - (filas - 1) / 2) * sep * 0.95;
      res[m.k] = { x: px + rx * lat - fx * atras, z: pz + rz * lat - fz * atras };
    });
    return res;
  }
  anchura() { const n = this.nVivos; return (this.colsEfectivas(n) - 1) * this.sep(); }
}

function mods1() { return { atk: 1, def: 1, vel: 1, prec: 0, atkDist: 1, atkMec: 1, cadMec: 1, carga: 1, regen: 0, regenPct: 0, antiCarga: false }; }

function angFueraMundo(A, e) { const { nx, nz } = e.escalera; return Math.atan2(nx, nz); }

// --------- mundo ---------
export class Mundo {
  constructor(mapa, opciones = {}) {
    this.mapa = mapa; this.t = 0; this.pasos = 0;
    this.formaciones = []; this.proyectiles = []; this.efectos = [];
    this.equipos = opciones.equipos || [{ raza: 'humanos' }, { raza: 'orcos' }];
    this.semilla = opciones.semilla || 12345;
    this.rand = rng(this.semilla);
    this.randAux = rng((this.semilla ^ 0x5bd1e995) >>> 0); // detalles al crear tropas y estructuras: no altera la secuencia de la batalla
    this.rejilla = new Rejilla(4);
    this.oyentes = {};
    this.sistemas = []; // sistemas extra (modos) con alPaso(dt) / antesDelPaso(dt)
    this.visibles = Array.from({ length: 10 }, () => new Set()); // por equipo (0…6 ejércitos, 9 goblins)
    this.tVision = 0; this.tCerca = 0;
    this.bajas = new Array(10).fill(0);
    this.terminado = null;
    // casas intactas: cubren de flechas y hechizos hasta que una explosión las derriba
    this.casas = (mapa.objetos || []).filter(o => { const d = OBJETO[o.t]; return d && (d.grupo === 'Edificios' || ES_CASA.test(o.t)) && !/ruina/.test(o.t); })
      .map(o => ({ x: o.x, z: o.z, r: ((OBJETO[o.t].bloqueo || 3) * 0.6 + 0.5) * (o.s || 1), roto: false }));
  }
  // La guarnición de una fortaleza (this.defensor) pasa por sus puertas; los demás las encuentran cerradas.
  vistaDe(f) { if (this.mapa.bloqueoAbierto) this.mapa.vista(!!f && f.equipo === this.defensor); }
  conVista(f, fn) { const M = this.mapa; if (!M.bloqueoAbierto) return fn(); const antes = M.vistaAbierta; this.vistaDe(f); try { return fn(); } finally { M.vista(antes); } }
  on(ev, fn) { (this.oyentes[ev] ||= []).push(fn); }
  emit(ev, d) { const l = this.oyentes[ev]; if (l) for (const fn of l) fn(d); }

  crearFormacion(equipo, raza, cat, x, z, dir) {
    const f = new Formacion(this, equipo, raza, cat, x, z, dir);
    for (const m of f.miembros) m.y = this.mapa.alturaPaso(m.x, m.z);
    this.formaciones.push(f);
    return f;
  }
  delEquipo(e) { return this.formaciones.filter(f => f.equipo === e && f.viva); }
  enemigos(e) { return this.formaciones.filter(f => f.equipo !== e && f.viva); }
  // sin niebla de guerra: el ejército enemigo se ve siempre, en todos los mapas (el bosque solo protege)
  esVisible() { return true; }
  // ventaja de altura del tirador (metros por encima del blanco, acotados)
  desnivel(m, obj) { return Math.max(-6, Math.min(8, m.y - obj.y)); }
  // multiplicador de daño a distancia por la altura: +4% por metro a favor (máx. +32%), −12% disparando cuesta arriba
  bonoAltura(m, obj) { const h = this.desnivel(m, obj); return h > 1 ? 1 + 0.04 * h : h < -2 ? 0.88 : 1; }
  // una casa intacta entre el tirador y el blanco lo cubre
  cubiertoPorCasa(x0, z0, obj) {
    for (const c of this.casas) {
      if (c.roto) continue;
      const dx = obj.x - c.x, dz = obj.z - c.z, d = Math.hypot(dx, dz);
      if (d > c.r + 3.5) continue;
      if ((x0 - c.x) * dx + (z0 - c.z) * dz < 0) return true; // la casa queda del lado del tirador
    }
    return false;
  }
  derribarCasas(x, z, r) {
    let n = 0;
    for (const c of this.casas) if (!c.roto && Math.hypot(c.x - x, c.z - z) < r + c.r) { c.roto = true; n++; }
    return n;
  }

  // valor de las tropas supervivientes: coste × salud restante / salud inicial
  valorSuperviviente(e) {
    let v = 0;
    for (const f of this.formaciones) if (f.equipo === e && !f.esGeneral) v += f.coste * f.hpActual / f.hpTotal;
    return v;
  }

  // ---------------- órdenes ----------------
  ordenar(f, orden, encolar = false) { return this.conVista(f, () => this._ordenar(f, orden, encolar)); }
  _ordenar(f, orden, encolar) {
    if (!f.viva) return;
    // tiradores propios en el adarve: una orden de marcha (u otra escalera) los baja primero por su escalera
    if (f.fija && !f.prefijada && this.adarve && (orden.tipo === 'mover' || orden.tipo === 'adarve')) {
      if (orden.tipo === 'adarve' && orden.est.id === f.puestoMuro) return;
      this.adarve.bajar(f);
    }
    // infantes peleando en el adarve: a por otro de su mismo tramo, o bajan y van a por él
    if (f.fija && f.asalto && orden.tipo === 'atacar') {
      const g = orden.objetivo;
      if (g && g.viva && g.fija && g.puestoMuro === f.puestoMuro) { f.orden = { tipo: 'atacar', objetivo: g }; for (const m of f.miembros) m.reobj = 0; return; }
      this.adarve.bajar(f);
    }
    if (f.fija && orden.tipo === 'atacar') { if (orden.objetivo && orden.objetivo.viva && orden.objetivo.equipo !== f.equipo) { f.orden = { tipo: 'atacar', objetivo: orden.objetivo }; for (const m of f.miembros) m.reobj = 0; } return; } // desde el adarve: solo elegir a quién tirar
    if (f.fija && orden.tipo !== 'postura') return; // arqueros de la muralla: no se mueven de su adarve
    if (orden.tipo === 'formacion') { f.forma = orden.forma; if (orden.forma === 'linea') f.cols = f.s.cols; return; }
    if (orden.tipo === 'postura') { f.postura = orden.postura; return; }
    if (orden.tipo === 'habilidad') { this.emit('habilidad', { f }); return; }
    if (encolar && (f.orden || f.cola.length)) { f.cola.push(orden); return; }
    f.cola = [];
    this.iniciarOrden(f, orden);
  }
  iniciarOrden(f, orden) { return this.conVista(f, () => this._iniciarOrden(f, orden)); }
  _iniciarOrden(f, orden) {
    f.auto = false;
    if (orden.tipo === 'detener') { f.orden = null; f.puesto = { x: f.centro.x, z: f.centro.z, dir: f.dir }; f.pos = { ...f.centro }; return; }
    if (orden.tipo === 'mover') {
      if (orden.cols) { f.cols = Math.max(1, Math.min(f.s.n, orden.cols)); if (f.forma !== 'dispersa') f.forma = 'linea'; }
      const destino = this.mapa.puntoLibre(orden.x, orden.z);
      f.orden = { tipo: 'mover', x: destino.x, z: destino.z, dir: orden.dir, ruta: buscarRuta(this.mapa, f.pos.x, f.pos.z, destino.x, destino.z) };
      return;
    }
    if (orden.tipo === 'adarve') { // ir al pie de la escalera del tramo y subir
      const A = this.adarve, e = orden.est;
      if (!A || !A.puedeSubir(f) || !A.libre(e)) return;
      this._iniciarOrden(f, { tipo: 'mover', x: e.pie.x, z: e.pie.z, dir: angFueraMundo(A, e) + Math.PI });
      if (f.orden) f.orden.adarve = e;
      f.vaAdarve = e;
      if (Math.hypot(f.centro.x - e.pie.x, f.centro.z - e.pie.z) < 5.5) A.subir(f, e);
      return;
    }
    if (orden.tipo === 'atacar') {
      if (!orden.objetivo || !orden.objetivo.viva || orden.objetivo.equipo === f.equipo) return;
      if (orden.objetivo.fija && this.adarve && this.adarve.asaltar(f, orden.objetivo)) return; // infantería y lanceros suben por la escalera
      if (orden.objetivo.fija && this.adarve && !f.esDistancia && f.equipo === this.adarve.atacante) { // sin paso a la escalera: a golpear su muralla
        const e = this.adarve.tramoDe(orden.objetivo);
        if (e && !e.roto) { f.orden = { tipo: 'asedio', est: e, ruta: null, tRuta: -99 }; return; }
      }
      if (!this.alcanzable(f, orden.objetivo, true)) return; // a los arqueros de la muralla solo se les dispara
      f.orden = { tipo: 'atacar', objetivo: orden.objetivo, ruta: null, tRuta: -99 };
      return;
    }
    if (orden.tipo === 'asedio') { // golpear o batir una muralla, torre o puerta
      if (!orden.est || orden.est.roto) return;
      f.orden = { tipo: 'asedio', est: orden.est, ruta: null, tRuta: -99 };
      return;
    }
  }
  // ¿Puede la formación llegar a pelear con g? El cuerpo a cuerpo no alcanza lo que está sobre la muralla
  // ni lo que queda en otra zona sin paso (al otro lado del foso o de una puerta cerrada).
  alcanzable(f, g, mandado = false) {
    if (f.esDistancia) return true;
    if (g.fija) return false;
    // la guarnición no sale sola a por quien está fuera (solo si se le manda); fuera, sí puede volver a entrar
    const A = this.adarve, sola = !mandado && A && f.equipo === this.defensor && A.dentro(f.centro.x, f.centro.z) && !A.dentro(g.centro.x, g.centro.z);
    return this.conVista(sola ? null : f, () => { const M = this.mapa, a = M.regionDe(f.centro.x, f.centro.z), b = M.regionDe(g.centro.x, g.centro.z); return a < 0 || b < 0 || a === b; });
  }
  siguienteOrden(f) { f.orden = null; if (f.cola.length) this.iniciarOrden(f, f.cola.shift()); }

  // ---------------- simulación ----------------
  paso() {
    const dt = PASO; this.t += dt; this.pasos++;
    for (const s of this.sistemas) s.antesDelPaso && s.antesDelPaso(dt);
    // rejilla espacial
    this.rejilla.limpiar();
    for (const f of this.formaciones) for (const m of f.miembros) if (m.vivo) this.rejilla.meter(m);
    // centros
    for (const f of this.formaciones) {
      if (!f.viva) continue;
      let x = 0, z = 0, n = 0; for (const m of f.miembros) if (m.vivo) { x += m.x; z += m.z; n++; }
      f.centro = { x: x / n, z: z / n };
    }
    if ((this.tVision -= dt) <= 0) { this.tVision = 0.4; this.calcularVision(); }
    if ((this.tCerca -= dt) <= 0) { this.tCerca = 0.3; this.calcularCercanias(); }
    for (const f of this.formaciones) if (f.viva) { this.vistaDe(f); this.pensarFormacion(f, dt); }
    for (const f of this.formaciones) if (f.viva) { this.vistaDe(f); this.moverFormacion(f, dt); }
    for (const f of this.formaciones) if (f.viva) { this.vistaDe(f); for (const m of f.miembros) if (m.vivo) this.actuarSoldado(m, dt); }
    // vida perdida en terreno dañino: se avisa una vez por segundo por formación
    if (this.mapa.danino && this.pasos % Math.round(1 / dt) === 0) for (const f of this.formaciones) if (f.danoTerreno > 0) { const v = f.danoTerreno; f.danoTerreno = 0; if (f.viva) this.emit('danoTerreno', { f, v, x: f.centro.x, z: f.centro.z }); }
    this.resolverChoques();
    this.vistaDe(null); // el resto (sistemas, interfaz) ve las puertas cerradas
    this.moverProyectiles(dt);
    // muertos que desaparecen
    for (const f of this.formaciones) for (const m of f.miembros) if (!m.vivo && m.muerteT > 0) m.muerteT += dt;
    pasoGemas(this, dt);
    pasoDragon(this);
    pasoPeligros(this, dt);
    pasoGoblins(this);
    for (const s of this.sistemas) s.alPaso && s.alPaso(dt);
  }

  calcularVision() {
    for (let e = 0; e < this.equipos.length; e++) {
      const vis = new Set(), propios = this.formaciones.filter(f => f.equipo === e && f.viva);
      for (const f of this.formaciones) {
        if (f.equipo === e || !f.viva) continue;
        const enBosque = this.mapa.tipoSuelo(f.centro.x, f.centro.z).clave === 'bosque';
        const r = enBosque ? VISION_BOSQUE : VISION;
        // si nos acaba de atacar a distancia, también se le ve
        let ve = false;
        for (const p of propios) {
          const rr = r + (p.esGeneral ? 5 : 0) + 6;
          if (dist2(p.centro, f.centro) < rr * rr) { ve = true; break; }
        }
        if (!ve && this.t - (f.ultimoDisparo || -99) < 2.5) ve = true;
        if (ve) vis.add(f.id);
      }
      this.visibles[e] = vis;
    }
  }
  calcularCercanias() {
    // vivas y anchuras, una vez (aquí no muere nadie ni cambia ninguna formación): antes se recalculaban para cada pareja
    for (const f of this.formaciones) { f._viva = f.viva; f._ancho = f._viva ? f.anchura() : 0; }
    for (const f of this.formaciones) {
      if (!f._viva) continue;
      this.vistaDe(f);
      const r = (f.esDistancia ? f.s.alc + 8 : 16) + f._ancho / 2;
      f.enemigosCerca = this.formaciones.filter(g => g._viva && g.equipo !== f.equipo && dist2(g.centro, f.centro) < (r + g._ancho / 2) ** 2 && this.esVisible(f.equipo, g) && (!this.mapa.fortaleza || this.alcanzable(f, g)))
        .sort((a, b) => dist2(a.centro, f.centro) - dist2(b.centro, f.centro));
      f.enCombate = this.t - f.ultimoDanio < 3 || f.enemigosCerca.some(g => dist2(g.centro, f.centro) < (6 + f._ancho / 2 + g._ancho / 2) ** 2);
    }
  }

  // decide la intención de la formación (comportamiento automático según postura)
  pensarFormacion(f, dt) {
    if (f.fija) return;
    if (f.orden && f.orden.tipo === 'atacar' && !f.orden.objetivo.viva) { f.puesto = { x: f.centro.x, z: f.centro.z, dir: f.dir }; f.pos = { ...f.centro }; this.siguienteOrden(f); }
    if (f.orden && f.orden.tipo === 'atacar' && !this.esVisible(f.equipo, f.orden.objetivo) && !f.orden.auto) {
      // se ha perdido de vista: seguir a su última posición conocida
    }
    if (f.orden) return;
    if (f.postura === 'mantener') return;
    const cerca = f.enemigosCerca[0];
    if (!cerca) {
      if (f.postura === 'defensiva' && dist2(f.pos, f.puesto) > 4) { f.pos = { ...f.puesto }; f.dirObjetivo = f.puesto.dir; }
      return;
    }
    const d = Math.sqrt(dist2(cerca.centro, f.centro));
    const radio = f.postura === 'agresiva' ? (f.esDistancia ? f.s.alc + 4 : 26) : (f.esDistancia ? f.s.alc : 10);
    if (d < radio + cerca.anchura() / 2) f.orden = { tipo: 'atacar', objetivo: cerca, ruta: null, tRuta: -99, auto: true };
  }

  moverFormacion(f, dt) {
    if (f.fija) { f.movimiento = false; return; }
    const o = f.orden;
    let vel = f.s.vel * f.mods.vel * f.velMult * (f.lentoHasta > this.t ? 0.4 : 1);
    let destino = null;
    if (o && o.tipo === 'mover') {
      if (o.ruta && o.ruta.length) destino = o.ruta[0];
      else { if (o.dir != null) f.dirObjetivo = o.dir; f.puesto = { x: f.pos.x, z: f.pos.z, dir: f.dirObjetivo }; this.siguienteOrden(f); }
    } else if (o && o.tipo === 'asedio') {
      if (o.est.roto) { f.puesto = { x: f.centro.x, z: f.centro.z, dir: f.dir }; f.pos = { ...f.centro }; this.siguienteOrden(f); }
      else {
        const alc = this.alcanceAsedio(f), d = this.distEstructura(o.est, f.centro.x, f.centro.z);
        if (d > alc) {
          if (this.t - o.tRuta > 1.5) { const p = this.puntoAsedio(f, o.est); o.ruta = buscarRuta(this.mapa, f.pos.x, f.pos.z, p.x, p.z); o.tRuta = this.t; }
          destino = o.ruta && o.ruta[0];
        } else { f.pos = { ...f.centro }; f.dirObjetivo = ang(o.est.x - f.centro.x, o.est.z - f.centro.z); }
      }
    } else if (o && o.tipo === 'atacar') {
      const obj = o.objetivo, oc = obj.centro;
      const d = Math.sqrt(dist2(oc, f.centro));
      if (f.esDistancia) {
        const alc = f.s.alc * (this.alturaVentaja(f, obj) ? 1.2 : 1);
        if (d > alc * 0.92) {
          if (this.t - o.tRuta > 1.5) { o.ruta = buscarRuta(this.mapa, f.pos.x, f.pos.z, oc.x, oc.z); o.tRuta = this.t; }
          destino = o.ruta && o.ruta[0];
        } else { f.pos = { ...f.centro }; f.dirObjetivo = ang(oc.x - f.centro.x, oc.z - f.centro.z); }
      } else {
        if (d > 7 + obj.anchura() / 2) {
          if (this.t - o.tRuta > 1.0) { o.ruta = buscarRuta(this.mapa, f.pos.x, f.pos.z, oc.x, oc.z); o.tRuta = this.t; }
          destino = o.ruta && o.ruta[0];
        } else { f.pos = { x: (f.pos.x * 0.9 + oc.x * 0.1), z: (f.pos.z * 0.9 + oc.z * 0.1) }; f.dirObjetivo = ang(oc.x - f.centro.x, oc.z - f.centro.z); }
      }
      // si es automática y el enemigo se aleja demasiado del puesto, abandonar
      if (o.auto && f.postura === 'defensiva' && dist2(f.centro, f.puesto) > 20 * 20) { f.orden = null; f.pos = { ...f.puesto }; f.dirObjetivo = f.puesto.dir; }
      if (o.auto && f.postura === 'agresiva' && d > (f.esDistancia ? f.s.alc + 20 : 40)) { f.orden = null; f.puesto = { x: f.centro.x, z: f.centro.z, dir: f.dir }; f.pos = { ...f.centro }; }
    }
    if (destino) {
      // cohesión: si los integrantes se quedan atrás, la formación espera
      let atraso = 0, n = 0; const slots = f.slots();
      for (const m of f.miembros) if (m.vivo) { atraso += Math.sqrt(dist2(m, slots[m.k])); n++; }
      atraso /= n || 1;
      const coh = atraso > 4 ? Math.max(0.25, 1 - (atraso - 4) / 8) : 1;
      vel *= this.mapa.velocidadEn(f.pos.x, f.pos.z) * coh;
      const dx = destino.x - f.pos.x, dz = destino.z - f.pos.z, d = Math.hypot(dx, dz);
      const paso = vel * dt;
      if (d <= paso) { f.pos = { x: destino.x, z: destino.z }; if (o.ruta) o.ruta.shift(); }
      else { f.pos = { x: f.pos.x + dx / d * paso, z: f.pos.z + dz / d * paso }; }
      if (d > 0.5) f.dirObjetivo = ang(dx, dz);
      f.movimiento = true;
    } else f.movimiento = false;
    // giro suave
    const dd = normAng(f.dirObjetivo - f.dir);
    const giro = (f.esDistancia ? 2.0 : 1.6) * dt;
    f.dir = Math.abs(dd) < giro ? f.dirObjetivo : f.dir + Math.sign(dd) * giro;
  }

  alturaVentaja(a, b) { return this.mapa.altura(a.centro.x, a.centro.z) - this.mapa.altura(b.centro.x, b.centro.z) > 2; }

  // ---------------- soldados ----------------
  actuarSoldado(m, dt) {
    const f = m.f, s = f.s;
    m.cd -= dt * (s.mecanica ? 1 / f.mods.cadMec : 1);
    m.golpe = Math.max(0, m.golpe - dt * 3);
    // regeneración
    const reg = (s.regen || 0) * (f.enCombate ? 0.25 : 1) + f.mods.regen + f.mods.regenPct * s.hp;
    if (reg > 0 && m.hp < s.hp) m.hp = Math.min(s.hp, m.hp + reg * dt);
    // terreno dañino: resta poca vida (2 % por segundo) y nunca deja a nadie por debajo de una cuarta parte
    if (this.mapa.danino && !s.vuela && m.hp > s.hp * 0.25 && this.mapa.danoEn(m.x, m.z)) { const h0 = m.hp; m.hp = Math.max(s.hp * 0.25, m.hp - s.hp * 0.02 * dt); f.danoTerreno = (f.danoTerreno || 0) + h0 - m.hp; m.danoT = this.t; }

    // ---- elegir objetivo individual ----
    m.reobj -= dt;
    if (m.objetivo && (!m.objetivo.vivo)) m.objetivo = null;
    const o = f.orden;
    if (f.fija) return f.asalto ? this.actuarMuro(m, dt) : this.actuarFijo(m, dt);
    const combate = ((o && o.tipo === 'atacar') || f.enemigosCerca.length > 0) && !(o && o.tipo === 'asedio' && s.tipo !== 'cac');
    if (combate && (m.reobj <= 0 || !m.objetivo)) {
      m.reobj = 0.6 + this.rand() * 0.5;
      m.objetivo = this.elegirObjetivo(m);
    }
    let tx, tz, quieto = false;
    const slots = f._slotsCache && f._slotsT === this.pasos ? f._slotsCache : (f._slotsCache = this.slotsAccesibles(f), f._slotsT = this.pasos, f._slotsCache);
    const slot = slots[m.k] || { x: m.x, z: m.z };
    tx = slot.x; tz = slot.z;
    let obj = m.objetivo;
    // cohesión: quien se aleja demasiado de su puesto deja al objetivo y vuelve con su formación
    const lejos = Math.hypot(slot.x - m.x, slot.z - m.z);
    if (obj && lejos > 10 && Math.sqrt(dist2(m, obj)) > (s.tipo === 'cac' ? s.alc + 1.5 : 3.2)) obj = null;
    // atasco: si no avanza hacia su puesto, busca un camino alrededor del obstáculo
    if (!obj && lejos > 3) {
      const avance = m.px === undefined ? 1 : Math.hypot(m.x - m.px, m.z - m.pz) / dt; // desplazamiento real (no la velocidad deseada)
      if (avance < 0.3) m.atasco = (m.atasco || 0) + dt; else m.atasco = Math.max(0, (m.atasco || 0) - dt);
      if (m.atasco > 1.2 && !m.desvio) { const r = buscarRuta(this.mapa, m.x, m.z, slot.x, slot.z); m.desvio = r && r.length ? r : null; m.atasco = 0; }
      // atasco largo aun con camino: se recoloca poco a poco junto a su formación (caso raro, evita quedarse clavado)
      m.atascoTotal = (m.atasco > 0.6 ? (m.atascoTotal || 0) + dt : 0);
      if (m.atascoTotal > 4) {
        const q = this.mapa.puntoLibre(slot.x, slot.z), ax = m.x + (q.x - m.x) * 0.08, az = m.z + (q.z - m.z) * 0.08;
        if (this.mapa.paso(m.x, m.z, ax, az)) { m.x = ax; m.z = az; }
        else if (!m.reruta) { m.desvio = null; m.reruta = true; const r = buscarRuta(this.mapa, m.x, m.z, slot.x, slot.z); m.desvio = r && r.length ? r : null; } // otro camino, una vez
        // encajado detrás de una roca o un árbol sin salida: se reincorpora junto a su formación
        if (m.atascoTotal > 7) { const c = f.centro, p2 = this.mapa.puntoEnRegion(q.x, q.z, this.mapa.regionDe(c.x, c.z)); m.x = p2.x; m.z = p2.z; m.px = m.x; m.pz = m.z; m.ux = m.x; m.uz = m.z; }
        if (Math.hypot(q.x - m.x, q.z - m.z) < 1 || m.atascoTotal > 7) { m.atascoTotal = 0; m.desvio = null; m.reruta = false; m.atasco = 0; }
      }
    } else { m.atasco = 0; m.desvio = null; m.atascoTotal = 0; }
    if (m.desvio) {
      const w = m.desvio[0]; tx = w.x; tz = w.z;
      if (Math.hypot(w.x - m.x, w.z - m.z) < 1.2) { m.desvio.shift(); if (!m.desvio.length) m.desvio = null; }
    }
    let atacando = false;
    if (obj) {
      const d = Math.sqrt(dist2(m, obj));
      if (s.tipo === 'cac' || d < 3.2) {
        const alc = (s.tipo === 'cac' ? s.alc : 1.6) + s.radio + obj.f.s.radio;
        const libre = f.postura === 'mantener' && !(o && o.tipo === 'atacar') ? 3 : 12;
        if (d < alc + libre && !(f.movimiento && o && o.tipo === 'mover' && d > alc + 1)) {
          if (d > alc * 0.92) { tx = obj.x; tz = obj.z; }
          else { tx = m.x; tz = m.z; quieto = true; }
          m.ang = ang(obj.x - m.x, obj.z - m.z);
          if (d <= alc + 0.3 && m.cd <= 0) { this.golpear(m, obj); atacando = true; }
        }
      } else if (!f.movimiento || f.postura === 'mantener') {
        // a distancia: disparar si está en alcance
        const alc = s.alc * (this.alturaVentaja(f, obj.f) ? 1.2 : 1);
        if (d <= alc && (!s.minAlc || d >= s.minAlc)) {
          m.ang = ang(obj.x - m.x, obj.z - m.z);
          if (m.cd <= 0) { if (!(s.tipo === 'magia' && this.rand() < 0.5 && this.curar(m))) this.disparar(m, obj); atacando = true; } // los magos alternan curar y atacar
        }
      }
    }
    // magos: si no atacan, curan a la tropa aliada más herida a su alcance
    if (!atacando && s.tipo === 'magia' && m.cd <= 0 && this.curar(m)) atacando = true;
    if (atacando) { m.cd = s.cad * (0.9 + this.rand() * 0.2); m.golpe = 1; }

    // ---- moverse hacia el objetivo con separación ----
    let dx = tx - m.x, dz = tz - m.z; const d = Math.hypot(dx, dz);
    const vmax = s.vel * f.mods.vel * f.velMult * (f.lentoHasta > this.t ? 0.4 : 1) * (f.velMasHasta > this.t ? 1.6 : 1) * this.mapa.velocidadEn(m.x, m.z) * (f.movimiento ? 1.25 : 1.1);
    let vx = 0, vz = 0;
    if (!quieto && d > 0.15) { const v = Math.min(vmax, d * 2.5); vx = dx / d * v; vz = dz / d * v; }
    // separación
    const R = s.radio;
    this.rejilla.cerca(m.x, m.z, R + 1.7, o2 => {
      if (o2 === m || o2.f.fija) return;
      const rx = m.x - o2.x, rz = m.z - o2.z, min = R + o2.f.s.radio;
      if (rx * rx + rz * rz > min * min * LEJOS) return; // claramente fuera de alcance: no hace falta la raíz (mismo resultado)
      const dd = Math.hypot(rx, rz);
      if (dd < min && dd > 0.0001) {
        const empuje = (min - dd) / min * (o2.f.equipo !== f.equipo ? 6 : 4) * (o2.f.s.masa || 1) / (s.masa || 1);
        vx += rx / dd * empuje; vz += rz / dd * empuje;
      } else if (dd <= 0.0001) { vx += (this.rand() - 0.5); vz += (this.rand() - 0.5); }
    });
    // el coloso no anda de espaldas: mirando a su rival, los empujones no lo hacen recular (casi todo el retroceso se anula)
    if (f.cat === 'colosos' && obj) { const fx = Math.sin(m.ang), fz = Math.cos(m.ang), dot = vx * fx + vz * fz; if (dot < 0) { vx -= fx * dot * 0.85; vz -= fz * dot * 0.85; } }
    const nx = m.x + vx * dt, nz = m.z + vz * dt;
    const M = this.mapa;
    if (!M.transitable(m.x, m.z)) { // fuera del paso (empujado al agua, muro recién cerrado): vuelve por donde vino, nunca a la otra orilla
      const p = m.ux !== undefined && M.transitable(m.ux, m.uz) ? { x: m.ux, z: m.uz } : M.puntoLibre(m.x, m.z); m.x += (p.x - m.x) * 0.2; m.z += (p.z - m.z) * 0.2;
    }
    else if (M.paso(m.x, m.z, nx, nz)) { m.x = nx; m.z = nz; }
    else if (M.paso(m.x, m.z, nx, m.z)) m.x = nx;
    else if (M.paso(m.x, m.z, m.x, nz)) m.z = nz;
    // cuerpos fuera de rocas y troncos, y nadie fuera del tablero de un puente (sobre el agua)
    this.ajustarCuerpo(m);
    if (M.transitable(m.x, m.z)) { m.ux = m.x; m.uz = m.z; }
    m.x = Math.min(Math.max(m.x, 0.5), this.mapa.ancho - 0.5); m.z = Math.min(Math.max(m.z, 0.5), this.mapa.alto - 0.5);
    const rap = Math.hypot(vx, vz);
    m.rapidez = rap;
    if (!obj || s.tipo !== 'cac' || !atacando) {
      if (rap > 0.4 && !(obj && d < 3)) m.ang = lerpAng(m.ang, ang(vx, vz), Math.min(1, dt * 8));
      else if (!obj) m.ang = lerpAng(m.ang, f.dir, Math.min(1, dt * 4));
    }
    // la carga se prepara al moverse rápido
    if (s.carga > 1) { if (rap > s.vel * 0.7) m.cargaT = Math.min(2, m.cargaT + dt); else m.cargaT = Math.max(0, m.cargaT - dt * 2); }
    m.y = this.mapa.alturaPaso(m.x, m.z);
    m.px = m.x; m.pz = m.z;
  }

  // Arquero sobre la muralla: no se mueve; dispara a lo que tenga a tiro
  actuarFijo(m, dt) {
    const f = m.f, s = f.s;
    m.y = f.yFija; m.rapidez = 0;
    if (m.objetivo && !m.objetivo.vivo) m.objetivo = null;
    if (f.orden && f.orden.tipo === 'atacar' && !f.orden.objetivo.viva) f.orden = null;
    if ((m.reobj -= dt) <= 0 || !m.objetivo) { m.reobj = 0.6 + this.rand() * 0.5; m.objetivo = this.elegirObjetivo(m); }
    const obj = m.objetivo;
    if (obj) {
      const d = Math.sqrt(dist2(m, obj));
      m.ang = lerpAng(m.ang, ang(obj.x - m.x, obj.z - m.z), Math.min(1, dt * 8));
      if (d <= s.alc * ALC_ADARVE && m.cd <= 0) { this.disparar(m, obj); m.cd = s.cad * (0.9 + this.rand() * 0.2); m.golpe = 1; }
    } else m.ang = lerpAng(m.ang, f.dir, Math.min(1, dt * 4));
  }

  // Infante en el adarve: avanza por el camino de ronda y golpea a los enemigos de su tramo
  actuarMuro(m, dt) {
    const f = m.f, s = f.s;
    m.y = f.yFija; m.rapidez = 0;
    if (m.objetivo && (!m.objetivo.vivo || !m.objetivo.f.fija || m.objetivo.f.puestoMuro !== f.puestoMuro)) m.objetivo = null;
    if ((m.reobj -= dt) <= 0 || !m.objetivo) { m.reobj = 0.4 + this.rand() * 0.4; m.objetivo = this.elegirObjetivo(m); }
    const obj = m.objetivo;
    let tx = m.x, tz = m.z;
    if (obj) {
      const d = Math.sqrt(dist2(m, obj)), alc = s.alc + s.radio + obj.f.s.radio;
      if (d > alc * 0.92) { tx = obj.x; tz = obj.z; }
      if (d <= alc + 0.3 && m.cd <= 0) { this.golpear(m, obj); m.cd = s.cad * (0.9 + this.rand() * 0.2); m.golpe = 1; }
    }
    this.adarve.pasoMuro(m, tx, tz, dt);
    if (obj) m.ang = ang(obj.x - m.x, obj.z - m.z);
  }

  // ---- asedio: alcance y punto desde el que golpear o batir una estructura ----
  distEstructura(e, x, z) { const F = this.mapa.fortaleza; return F ? distEst(e, x, z, F) : Infinity; }
  alcanceAsedio(f) { return f.esDistancia ? f.s.alc * 0.85 : 2.2 + f.anchura() / 2; }
  puntoAsedio(f, e) {
    // punto de la estructura más cercano a la formación y, desde él, hacia fuera lo justo para golpear (o disparar)
    const c = f.centro, d = this.distEstructura(e, c.x, c.z) || 1;
    const lejos = f.esDistancia ? f.s.alc * 0.7 : 1.4;
    const tx = e.x, tz = e.z, dx = c.x - tx, dz = c.z - tz, l = Math.hypot(dx, dz) || 1;
    const k = Math.max(0, (l - d) + lejos) / l; // del centro de la estructura a su superficie, y un poco más
    return this.mapa.puntoLibre(tx + dx * k, tz + dz * k);
  }

  // Puestos de la formación siempre en terreno transitable (si no, el soldado se quedaba clavado contra la roca)
  slotsAccesibles(f) {
    const sl = f.slots();
    // un puesto dentro de una roca o en un hueco cerrado entre obstáculos pasa al punto libre más cercano conectado con la formación
    const M = this.mapa, ref = f.pos && M.transitable(f.pos.x, f.pos.z) ? f.pos : f.centro, reg = M.regionDe(ref.x, ref.z);
    for (const k in sl) { const q = sl[k]; if (!M.transitable(q.x, q.z) || (reg >= 0 && M.regionDe(q.x, q.z) !== reg)) sl[k] = M.puntoEnRegion(q.x, q.z, reg);
      const fo = M.fueraDeObstaculos(sl[k].x, sl[k].z, 0.6); if (fo && M.transitable(fo.x, fo.z)) sl[k] = fo; } // ni dentro de una roca ni en un tronco
    return sl;
  }

  // Cuerpo fuera de rocas y troncos (su contorno real) y nadie fuera del tablero de un puente, sobre el agua
  ajustarCuerpo(m) {
    if (m.f.s.vuela) return;
    const M = this.mapa, rb = Math.min(1, Math.max(0.3, (m.f.s.radio || 0.5) * 0.6)), q = M.fueraDeObstaculos(m.x, m.z, rb) || M.sobrePuente(m.x, m.z) || M.aSeco(m.x, m.z);
    if (q && M.transitable(q.x, q.z)) { m.x = q.x; m.z = q.z; }
  }
  // Choques: ningún soldado puede solaparse con otro (se separan del todo, el más pesado empuja más)
  resolverChoques() {
    this.rejilla.limpiar();
    for (const f of this.formaciones) for (const m of f.miembros) if (m.vivo) this.rejilla.meter(m);
    for (let it = 0; it < 3; it++) for (const f of this.formaciones) for (const m of f.miembros) {
      if (!m.vivo) continue;
      const R = f.s.radio;
      this.vistaDe(f);
      this.rejilla.cerca(m.x, m.z, R + 1.7, o => {
        if (o === m || !o.vivo || o.id < m.id || !!o.f.fija !== !!f.fija) return;
        const dx = m.x - o.x, dz = m.z - o.z, min = R + o.f.s.radio;
        if (dx * dx + dz * dz > min * min * LEJOS) return; // claramente sin solape: no hace falta la raíz (mismo resultado)
        const d = Math.hypot(dx, dz);
        if (d >= min) return;
        const ux = d > 1e-4 ? dx / d : Math.cos(m.id), uz = d > 1e-4 ? dz / d : Math.sin(m.id);
        const ma = f.s.masa || 1, mb = o.f.s.masa || 1, sol = min - d;
        const pa = sol * mb / (ma + mb), pb = sol * ma / (ma + mb);
        const ax = m.x + ux * pa, az = m.z + uz * pa, bx = o.x - ux * pb, bz = o.z - uz * pb;
        if (this.mapa.paso(m.x, m.z, ax, az)) { m.x = ax; m.z = az; }
        if (o.f.equipo !== f.equipo) this.vistaDe(o.f);
        if (this.mapa.paso(o.x, o.z, bx, bz)) { o.x = bx; o.z = bz; }
        if (o.f.equipo !== f.equipo) this.vistaDe(f);
      });
    }
    for (const f of this.formaciones) if (!f.fija) { this.vistaDe(f); for (const m of f.miembros) if (m.vivo) { this.ajustarCuerpo(m); m.y = this.mapa.alturaPaso(m.x, m.z); } } // los empujones tampoco meten a nadie en una roca ni lo sacan del puente
  }

  elegirObjetivo(m) {
    const f = m.f, s = f.s, o = f.orden;
    const pref = o && o.tipo === 'atacar' ? o.objetivo : null;
    const r = s.tipo === 'cac' ? 14 : s.alc * (f.fija ? ALC_ADARVE : 1.1); // desde el adarve se tira más lejos
    let mejor = null, md = Infinity;
    // a distancia y con orden expresa del jugador: si el objetivo mandado está a tiro, se le dispara a él
    if (pref && pref.viva && s.tipo !== 'cac' && !o.auto && this.esVisible(f.equipo, pref)) {
      const alc = s.alc * (f.fija ? ALC_ADARVE : this.alturaVentaja(f, pref) ? 1.2 : 1);
      for (const e of pref.miembros) if (e.vivo) { const d = dist2(m, e); if (d <= alc * alc && (!s.minAlc || d >= s.minAlc * s.minAlc) && d < md) { md = d; mejor = e; } }
      if (mejor) return mejor;
    }
    this.rejilla.cerca(m.x, m.z, Math.min(r, 38), e => {
      if (e.f.equipo === f.equipo || !e.vivo) return;
      if (!this.esVisible(f.equipo, e.f)) return;
      if (s.tipo === 'cac' && (e.f.fija || f.fija) && !(e.f.fija && f.fija && e.f.puestoMuro === f.puestoMuro)) return; // cuerpo a cuerpo: solo en el mismo adarve
      let d = dist2(m, e);
      if (s.minAlc && d < s.minAlc * s.minAlc) return;
      if (pref && e.f !== pref) d *= s.tipo === 'cac' ? 2.2 : 4;
      if (s.antiCab && e.f.cat === 'caballeria') d *= 0.6;
      d *= 0.85 + this.rand() * 0.3;
      if (d < md) { md = d; mejor = e; }
    });
    if (!mejor && s.tipo !== 'cac' && r > 38) {
      // largo alcance: buscar en formaciones enemigas cercanas
      const cand = (pref && pref.viva ? [pref] : f.enemigosCerca);
      for (const g of cand) {
        for (const e of g.miembros) if (e.vivo) {
          const d = dist2(m, e);
          if (d < r * r && (!s.minAlc || d > s.minAlc * s.minAlc) && d < md) { md = d; mejor = e; }
        }
        if (mejor) break;
      }
    }
    if (!mejor && pref && pref.viva && s.tipo === 'cac' && !pref.fija) {
      for (const e of pref.miembros) if (e.vivo) { const d = dist2(m, e); if (d < md) { md = d; mejor = e; } }
    }
    return mejor;
  }

  // multiplicador por flanco (frente 1, lado 1.3, retaguardia 1.6)
  flanco(atacante, objetivo) {
    const fo = objetivo.f;
    if (fo.s.n <= 1 && !fo.esGeneral) return 1;
    const fx = Math.sin(fo.dir), fz = Math.cos(fo.dir);
    const dx = atacante.x - fo.centro.x, dz = atacante.z - fo.centro.z, l = Math.hypot(dx, dz) || 1;
    const c = (dx * fx + dz * fz) / l;
    return c > 0.4 ? 1 : c < -0.4 ? 1.6 : 1.3;
  }

  danio(m, obj, base, opciones = {}) {
    const fo = obj.f;
    let def = fo.s.def * fo.mods.def;
    if (fo.raza === 'silvanos' && this.mapa.tipoSuelo(obj.x, obj.z).clave === 'bosque') def *= 1.2;
    // en puentes y vados se pelea mal: menos defensa
    if (this.mapa.enPuente(obj.x, obj.z) || this.mapa.tipoSuelo(obj.x, obj.z).clave === 'pantano') def *= 0.7;
    if (opciones.perfora) def *= 1 - opciones.perfora;
    let d = base * 10 / (10 + def) * (0.85 + this.rand() * 0.3) * 0.7; // 0.7: ritmo de batalla
    if (m && m.f && this.fuerza) d *= this.fuerza[m.f.equipo] ?? 1;
    if (fo.escudoHasta > this.t) d *= 0.5; // diamante protector / muro de escudos
    if (m && m.f && m.f.atkMasHasta > this.t) d *= 1.5; // carga de picas
    const deb = m && m.f && DEBILIDADES[fo.cat]; if (deb && deb[m.f.cat]) d *= deb[m.f.cat];
    // la caballería que golpea a lanceros de frente hace poco daño
    if (m && m.f && m.f.cat === 'caballeria' && fo.cat === 'lanceros') d *= 0.6;
    return d;
  }

  golpear(m, obj) {
    const f = m.f, s = f.s;
    let atk = (s.tipo === 'cac' ? s.atk : (s.cac || 3)) * f.mods.atk * (s.mecanica ? f.mods.atkMec : 1);
    atk *= this.flanco(m, obj);
    if (m.y - obj.y > 1.5) atk *= 1.15;
    if (this.mapa.enPuente(m.x, m.z) || this.mapa.tipoSuelo(m.x, m.z).clave === 'pantano') atk *= 0.85; // con el agua por las rodillas se golpea peor
    if (s.antiCab && obj.f.cat === 'caballeria') atk *= s.antiCab;
    // carga
    if (s.carga > 1 && m.cargaT > 1.2) {
      const fo = obj.f;
      const frontal = this.flanco(m, obj) === 1;
      if (fo.cat === 'lanceros' && frontal && !fo.enMovimientoRapido) {
        // los lanceros frenan la carga y devuelven el golpe
        this.aplicarDanio(m, this.danio(obj, m, fo.s.atk * 2.2 * fo.mods.atk), obj);
        this.emit('frenazo', { m, obj });
      } else if (!fo.mods.antiCarga) {
        atk *= s.carga * f.mods.carga;
        // empujón
        const dx = obj.x - m.x, dz = obj.z - m.z, l = Math.hypot(dx, dz) || 1;
        const px = obj.x + dx / l * 1.4, pz = obj.z + dz / l * 1.4;
        if (this.mapa.paso(obj.x, obj.z, px, pz)) { obj.x = px; obj.z = pz; }
        this.emit('carga', { m, obj });
      }
      m.cargaT = 0;
    }
    this.aplicarDanio(obj, this.danio(m, obj, atk), m);
    // golpes en arco (colosos)
    if (s.golpes > 1) {
      let extra = s.golpes - 1;
      this.rejilla.cerca(obj.x, obj.z, 2.8, e => {
        if (extra <= 0 || e === obj || !e.vivo || e.f.equipo === f.equipo) return;
        this.aplicarDanio(e, this.danio(m, e, atk * 0.8), m); extra--;
      });
    }
    this.emit('golpe', { m, obj });
  }

  curar(m) {
    const f = m.f, s = f.s;
    let mejor = null, peor = 0.9;
    this.rejilla.cerca(m.x, m.z, s.alc, a => {
      if (!a.vivo || a.f.equipo !== f.equipo || a === m) return;
      const fr = a.hp / a.f.s.hp; if (fr < peor) { peor = fr; mejor = a; }
    });
    if (!mejor) return false;
    const d = Math.hypot(mejor.x - m.x, mejor.z - m.z);
    m.ang = ang(mejor.x - m.x, mejor.z - m.z);
    this.proyectiles.push({ tipo: 'cura', de: m, x0: m.x, z0: m.z, y0: m.y + 1.6, x1: mejor.x, z1: mejor.z, y1: mejor.y + 1, t: 0, dur: d / 18 + 0.1, arco: d * 0.08,
      cura: s.atk * 1.3 * f.mods.atk, area: 3, equipo: f.equipo, raza: f.raza });
    return true;
  }

  disparar(m, obj) {
    const f = m.f, s = f.s;
    const d = Math.sqrt(dist2(m, obj));
    f.ultimoDisparo = this.t;
    if (s.tipo === 'arco') {
      let prec = s.prec + f.mods.prec;
      prec *= 1 - 0.3 * (d / s.alc);
      const cob = this.mapa.tipoSuelo(obj.x, obj.z).cobertura || 0;
      prec *= 1 - cob;
      const acierta = this.rand() < prec;
      const vel = 34, t = d / vel + 0.15;
      const err = acierta ? 0 : 1.5 + this.rand() * 3;
      const a = this.rand() * Math.PI * 2;
      this.proyectiles.push({ tipo: 'flecha', de: m, obj: acierta ? obj : null, x0: m.x, z0: m.z, y0: m.y + 1.4,
        x1: obj.x + Math.cos(a) * err, z1: obj.z + Math.sin(a) * err, y1: obj.y + 1, t: 0, dur: t * 1.15, arco: d * 0.28, // arcos de flecha bien visibles
        danio: s.atk * f.mods.atk * f.mods.atkDist * this.bonoAltura(m, obj), equipo: f.equipo, raza: f.raza });
      this.emit('disparo', { m, tipo: 'flecha' });
    } else if (s.tipo === 'magia') {
      const prec = s.prec + f.mods.prec;
      const err = this.rand() < prec ? 0.3 : 2 + this.rand() * 2, a = this.rand() * Math.PI * 2;
      this.proyectiles.push({ tipo: 'magia', de: m, x0: m.x, z0: m.z, y0: m.y + 1.6, x1: obj.x + Math.cos(a) * err, z1: obj.z + Math.sin(a) * err, y1: obj.y + 0.8,
        t: 0, dur: d / 22 + 0.1, arco: d * 0.05, danio: s.atk * f.mods.atk * f.mods.atkDist * this.bonoAltura(m, obj), area: s.area, perfora: s.perfora, equipo: f.equipo, raza: f.raza });
      this.emit('disparo', { m, tipo: 'magia' });
    } else if (s.tipo === 'canon') {
      const prec = s.prec + f.mods.prec * 0.5;
      const err = (1 - prec) * (2 + d / 8) * this.rand(), a = this.rand() * Math.PI * 2;
      this.proyectiles.push({ tipo: 'bala', de: m, x0: m.x, z0: m.z, y0: m.y + 1.4, x1: obj.x + Math.cos(a) * err, z1: obj.z + Math.sin(a) * err, y1: obj.y,
        t: 0, dur: d / 30 + 0.6, arco: d * 0.3, danio: s.atk * f.mods.atk * f.mods.atkMec * this.bonoAltura(m, obj), area: s.area, equipo: f.equipo, raza: f.raza });
      this.emit('disparo', { m, tipo: 'bala' });
    }
  }

  moverProyectiles(dt) {
    const quedan = [];
    for (const p of this.proyectiles) {
      p.t += dt;
      if (p.t < p.dur) { quedan.push(p); continue; }
      if (p.tipo === 'flecha') {
        if (p.obj && p.obj.vivo) this.aplicarDanio(p.obj, this.danio(p.de, p.obj, p.danio * (this.cubiertoPorCasa(p.x0, p.z0, p.obj) ? 0.45 : 1)), p.de);
        if (p.est && this.adarve) this.adarve.danar(p.est, p.danioEst, 'flecha');
      } else if (p.tipo === 'cura') {
        this.rejilla.cerca(p.x1, p.z1, p.area, a => { if (a.vivo && a.f.equipo === p.equipo) a.hp = Math.min(a.f.s.hp, a.hp + p.cura * (1 - 0.5 * Math.hypot(a.x - p.x1, a.z - p.z1) / p.area)); });
        this.emit('curacion', { x: p.x1, z: p.z1, area: p.area });
      } else {
        // explosión de área
        let n = 0;
        this.rejilla.cerca(p.x1, p.z1, p.area, e => {
          if (!e.vivo || e.f.equipo === p.equipo) return;
          const d = Math.hypot(e.x - p.x1, e.z - p.z1); if (d > p.area) return;
          let caida = 1 - 0.6 * d / p.area * (e.f.forma === 'dispersa' ? 1.3 : 1);
          if (p.tipo === 'magia') { if (this.cubiertoPorCasa(p.x0, p.z0, e)) caida *= 0.6; if (this.mapa.tipoSuelo(e.x, e.z).clave === 'bosque') caida *= 0.8; } // los árboles frenan los hechizos
          this.aplicarDanio(e, this.danio(p.de, e, p.danio * Math.max(0.1, caida), { perfora: p.perfora }), p.de); n++;
          if (p.tipo === 'bala' && d < p.area * 0.6) { const l = d || 1, ax = e.x + (e.x - p.x1) / l * 0.8, az = e.z + (e.z - p.z1) / l * 0.8; if (this.mapa.paso(e.x, e.z, ax, az)) { e.x = ax; e.z = az; this.ajustarCuerpo(e); } }
        });
        this.derribarCasas(p.x1, p.z1, p.area * 1.3);
        this.emit('explosion', { x: p.x1, z: p.z1, tipo: p.tipo, area: p.area, raza: p.raza, equipo: p.equipo, danio: p.danio });
      }
      if (p.tipo === 'flecha') this.emit('impacto', { x: p.x1, z: p.z1, acierto: !!p.obj, x0: p.x0, z0: p.z0 });
    }
    this.proyectiles = quedan;
  }

  aplicarDanio(obj, d, atacante) {
    if (!obj.vivo) return;
    if (!atacante && obj.f.escudoHasta > this.t) d *= 0.5;
    obj.hp -= d;
    const f = obj.f; f.ultimoDanio = this.t;
    if (atacante && atacante.f) { f.ultimoAtacante = atacante.f; atacante.f.ultimoDisparo = Math.max(atacante.f.ultimoDisparo || -99, this.t - 1.5); }
    this.emit('danio', { obj, d, atacante });
    // respuesta: si está quieto sin orden y le atacan, se defiende
    if (!f.orden && atacante && atacante.f && atacante.f.viva && f.postura !== 'mantener' && !f.esGeneral && !f.fija && this.alcanzable(f, atacante.f)) {
      if (!f.enemigosCerca.includes(atacante.f)) f.enemigosCerca.push(atacante.f);
      this.visibles[f.equipo].add(atacante.f.id);
    }
    if (obj.hp <= 0) {
      obj.hp = 0; obj.vivo = false; obj.muerteT = 0.0001; obj.objetivo = null;
      this.bajas[f.equipo] += 1;
      this.emit('muerte', { obj, atacante });
      if (!f.viva) this.emit('formacionDestruida', { f });
    }
  }
}

function lerpAng(a, b, t) { return a + normAng(b - a) * t; }
export { normAng, ang, dist2 };
