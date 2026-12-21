// Una partida: une mapa, mundo, modo de juego, condiciones de victoria e IA.
import { Mundo, PASO } from './nucleo/mundo.js';
import { CATEGORIAS, CATEGORIA } from './datos.js';
import { MODOS } from './modos/registro.js';
import { VictoryConditionSystem } from './modos/VictoryConditionSystem.js';
import { IA } from './ia/IA.js';
import { repartirGemas, usarGema, GEMA } from './gemas.js';
import { prepararGoblins } from './goblins.js';
import { usarEspecial } from './especiales.js';

export class Partida {
  // config: { modo, razas: [jugador, rival, …], mapa, dificultad, presupuesto, duracion, ejercitos: [[{cat,n}], …], humanos: [equipos con jugador] }
  // Con más de dos razas es una batalla de todos contra todos (hasta 7 ejércitos).
  constructor(config) {
    this.config = config;
    this.mundo = new Mundo(config.mapa, { equipos: config.razas.map(r => ({ raza: r })), semilla: config.semilla || (Date.now() & 0xffff) });
    this.mundo.humanos = config.humanos || (config.tipo === 'local' || config.tipo === 'anfitrion' || config.tipo === 'invitado' ? [0, 1] : [config.equipoJugador || 0]);
    this.modo = MODOS.crear(config.modo, this);
    this.acumulado = 0;
    this.fase = 'despliegue';
    for (let e = 0; e < config.razas.length; e++) this.desplegar(e, config.ejercitos[e], (config.despliegues || [])[e]);
    this.modo.preparar();
    this.semillaGemas = config.repeticion ? config.repeticion.semillaGemas : (config.semilla || 99) + 3;
    repartirGemas(this.mundo, this.semillaGemas);
    prepararGoblins(this.mundo);
  }

  direccionEquipo(e) {
    const M = this.mundo.mapa, z = M.zonas.despliegue, a = z[e];
    if (this.mundo.equipos.length > 2) { const d = Math.atan2(M.ancho / 2 - (a.x + a.w / 2), M.alto / 2 - (a.z + a.h / 2)); return Math.round(d / (Math.PI / 2)) * (Math.PI / 2); } // hacia el centro, pero recto: filas paralelas a los bordes de la zona (cuadrada), sin diagonales
    const b = z[1 - e];
    return Math.atan2((b.x + b.w / 2) - (a.x + a.w / 2), (b.z + b.h / 2) - (a.z + a.h / 2));
  }

  // Despliegue automático en la zona: cuerpo a cuerpo delante, tiradores detrás, artillería atrás y caballería en las alas.
  desplegar(e, lista, plan) {
    plan = plan || { frente: 0.55, medio: 0.05, atras: -0.55, lado: 0, alas: 'ambas' };
    const m = this.mundo, zona = m.mapa.zonas.despliegue[e], raza = m.equipos[e].raza;
    const dir = this.direccionEquipo(e);
    const fx = Math.sin(dir), fz = Math.cos(dir), rx = Math.cos(dir), rz = -Math.sin(dir);
    const cx = zona.x + zona.w / 2, cz = zona.z + zona.h / 2;
    // profundidad de la zona en la dirección del enemigo
    const prof = Math.abs(fx) * zona.w + Math.abs(fz) * zona.h, anchoZ = Math.abs(rx) * zona.w + Math.abs(rz) * zona.h;
    const filas = { frente: [], medio: [], atras: [], alas: [] };
    const forms = [];
    for (const { cat, n } of lista) for (let k = 0; k < n; k++) {
      const f = m.crearFormacion(e, raza, cat, cx, cz, dir);
      forms.push(f);
      if (cat === 'caballeria') filas.alas.push(f);
      else if (cat === 'arqueros' || cat === 'arcanistas') filas.medio.push(f);
      else if (cat === 'artilleria') filas.atras.push(f);
      else filas.frente.push(f);
    }
    // sitio firme más cercano dentro de la zona, sin pisar las formaciones ya colocadas
    const puestas = [];
    const sitio = (f, x, z) => {
      const M = m.mapa, dentro = (a, b) => a >= zona.x && a <= zona.x + zona.w && b >= zona.z && b <= zona.z + zona.h;
      for (let r = 0; r <= 60; r += 1.5) {
        const n = r === 0 ? 1 : Math.ceil(2 * Math.PI * r / 1.5);
        for (let k = 0; k < n; k++) {
          const a = k / n * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
          if (!M.formacionFirme(f, px, pz, dir)) continue;
          const sl = Object.values(f.slots(px, pz, dir));
          if (sl.some(q => !dentro(q.x, q.z))) continue;
          if (puestas.some(g => g.miembros.some(mm => sl.some(q => Math.hypot(mm.x - q.x, mm.z - q.z) < f.s.radio + g.s.radio + 0.8)))) continue;
          return { x: px, z: pz };
        }
      }
      return M.puntoLibre(x, z);
    };
    const poner = (f, x, z) => { const p = sitio(f, x, z); f.colocar(p.x, p.z, dir); puestas.push(f); };
    const desp = plan.lado * anchoZ; // desplazamiento lateral (cargar un flanco)
    const fila = (lista, adelante) => {
      const anchos = lista.map(f => f.anchura() + f.s.sep + 4), total = anchos.reduce((a, b) => a + b, 0);
      let x = -total / 2 + desp;
      lista.forEach((f, k) => {
        const l = x + anchos[k] / 2; x += anchos[k];
        const ll = Math.max(-anchoZ / 2 + 4, Math.min(anchoZ / 2 - 4, l));
        poner(f, cx + rx * ll + fx * adelante, cz + rz * ll + fz * adelante);
      });
      return total;
    };
    const d = prof / 2;
    const w = fila(filas.frente, d * plan.frente);
    fila(filas.medio, d * plan.medio);
    fila(filas.atras, d * plan.atras);
    if (plan.alas === 'atras') fila(filas.alas, d * Math.max(-0.85, plan.atras - 0.25)); // caballería en reserva
    else filas.alas.forEach((f, k) => {
      const lado = plan.alas === 'una' ? Math.sign(plan.lado) || 1 : k % 2 ? -1 : 1, kk = plan.alas === 'una' ? k : Math.floor(k / 2);
      const l = Math.max(-anchoZ / 2 + 6, Math.min(anchoZ / 2 - 6, desp + lado * (Math.max(w, 30) / 2 + 10 + kk * 10)));
      poner(f, cx + rx * l + fx * d * 0.4, cz + rz * l + fz * d * 0.4);
    });
    for (const f of forms) for (const mm of f.miembros) mm.y = m.mapa.alturaPaso(mm.x, mm.z);
  }

  dentroDeZona(e, x, z) {
    const zn = this.mundo.mapa.zonas.despliegue[e];
    return x >= zn.x && x <= zn.x + zn.w && z >= zn.z && z <= zn.z + zn.h;
  }

  iniciar() {
    this.fase = 'batalla';
    const rep = this.config.repeticion;
    if (rep) { this.restaurarInicio(rep.inicio); this._ir = 0; }
    this.grabacion = { inicio: this.fotoInicio(), comandos: [] };
    this.mundo.on('fin', () => { this.grabacion.fin = { pasos: this.mundo.pasos, huella: this.huella() }; });
    for (const f of this.mundo.formaciones) { f.puesto = { x: f.pos.x, z: f.pos.z, dir: f.dir }; f.orden = null; f.cola = []; }
    this.vcs = new VictoryConditionSystem(this.mundo, this.config.duracion);
    this.modo.configurarVictoria(this.vcs);
    this.mundo.sistemas.push(this.vcs);
    const tipo = this.config.tipo || 'ia';
    // un bot por cada ejército sin jugador humano
    const hum = this.mundo.humanos, n = this.mundo.equipos.length;
    this.ias = [];
    if (tipo !== 'invitado' && (tipo === 'ia' || n > 2)) for (let e = 0; e < n; e++) if (!hum.includes(e)) this.ias.push(new IA(this, e, this.config.dificultad));
    this.ia = this.ias[0] || null;
    if (this.ias.length) { this.mundo.fuerza = new Array(n).fill(1); for (const ia of this.ias) this.mundo.fuerza[ia.equipo] = ia.dif.fuerza ?? 1; }
    if (this.config.iaJugador) this.iaJugador = new IA(this, 0, this.config.dificultad);
  }

  // En línea: si un jugador se va, un bot se queda con su ejército
  cederABot(e) {
    const hum = this.mundo.humanos, i = hum.indexOf(e);
    if (i < 0) return;
    hum.splice(i, 1);
    if (this.fase !== 'batalla' || this.ias.some(ia => ia.equipo === e)) return;
    const ia = new IA(this, e, this.config.dificultad); this.ias.push(ia);
    this.mundo.fuerza ||= new Array(this.mundo.equipos.length).fill(1); this.mundo.fuerza[e] = ia.dif.fuerza ?? 1;
  }

  // ---------- repeticiones ----------
  // Lo que hacen los jugadores pasa por aquí: se graba con el paso de la simulación en que ocurre. Con el mismo
  // despliegue, la misma semilla y estos comandos en los mismos pasos, la batalla se repite igual (los bots también).
  comando(c) {
    if (this.config.repeticion) return; // en la repetición solo manda la grabación
    const g = c.c === 'orden' ? { c: 'orden', fi: this.mundo.formaciones.indexOf(c.f), o: this.codificarOrden(c.o), e: !!c.e } : { ...c };
    if (g.c === 'orden' && g.fi < 0) return;
    if (this.fase === 'batalla' && this.grabacion) this.grabacion.comandos.push({ k: this.mundo.pasos, ...g });
    this.ejecutar(g);
  }
  ejecutar(c) {
    const m = this.mundo;
    if (c.c === 'orden') { const f = m.formaciones[c.fi]; if (f) m.ordenar(f, this.descodificarOrden(c.o), c.e); }
    else if (c.c === 'gema') usarGema(m, c.eq, c.i, c.x, c.z);
    else if (c.c === 'esp') usarEspecial(m, c.eq, c.cat, c.x, c.z);
    else if (c.c === 'bot') this.cederABot(c.eq);
  }
  codificarOrden(o) {
    const r = {};
    for (const [k, v] of Object.entries(o)) {
      if (k === 'ruta') continue;
      if (k === 'objetivo') r.objetivo = v ? this.mundo.formaciones.indexOf(v) : -1;
      else if (k === 'est') r.est = v ? v.id : null;
      else if (v === null || typeof v !== 'object') r[k] = v;
    }
    return r;
  }
  descodificarOrden(r) {
    const o = { ...r }, E = this.mundo.mapa.fortaleza?.estructuras || [];
    if ('objetivo' in r) o.objetivo = r.objetivo >= 0 ? this.mundo.formaciones[r.objetivo] : null;
    if ('est' in r) o.est = E.find(e => e.id === r.est) || null;
    return o;
  }
  // estado al empezar la batalla: posición de cada tropa (tal y como quedó el despliegue) y del azar
  fotoInicio() {
    const m = this.mundo;
    return { azar: [m.rand.estado(), m.randAux.estado()], pasos: m.pasos, t: m.t, humanos: [...(m.humanos || [])],
      f: m.formaciones.map(f => ({ x: f.pos.x, z: f.pos.z, d: f.dir, c: f.cols, fo: f.forma, po: f.postura, co: f.colocada, pm: f.puestoMuro ?? null,
        s: f.miembros.map(q => [q.x, q.z, q.y, q.ang]) })) };
  }
  restaurarInicio(ini) {
    const m = this.mundo, A = m.adarve, E = m.mapa.fortaleza?.estructuras || [];
    ini.f.forEach((d, i) => {
      const f = m.formaciones[i]; if (!f) return;
      if (A) { if (f.fija && d.pm == null) A.bajar(f); else if (d.pm != null && f.puestoMuro !== d.pm) { if (f.fija) A.bajar(f); const e = E.find(q => q.id === d.pm); if (e) A.subir(f, e); } }
      f.cols = d.c; f.forma = d.fo; f.postura = d.po; f.colocada = d.co;
      f.colocar(d.x, d.z, d.d);
      f.miembros.forEach((q, k) => { const s = d.s[k]; if (s) { q.x = s[0]; q.z = s[1]; q.y = s[2]; q.ang = s[3]; q.tx = q.x; q.tz = q.z; } });
    });
    m.rand.fijar(ini.azar[0]); m.randAux.fijar(ini.azar[1]); m.pasos = ini.pasos; m.t = ini.t;
    if (ini.humanos) m.humanos = [...ini.humanos];
  }
  // resumen del estado (para comprobar que una repetición acaba igual que la batalla)
  huella() {
    let h = 0;
    for (const f of this.mundo.formaciones) for (const q of f.miembros) h = (h * 31 + Math.round(q.x * 100) * 7 + Math.round(q.z * 100) * 13 + Math.round(q.hp * 10) + (q.vivo ? 1 : 0)) | 0;
    return h;
  }
  // todo lo necesario para volver a ver esta batalla
  repeticion(equipo) {
    const R = this.config.repeticion; if (R) return R;
    if (!this.grabacion) return null;
    return { inicio: this.grabacion.inicio, comandos: this.grabacion.comandos.slice(), fin: this.grabacion.fin, semilla: this.mundo.semilla, semillaGemas: this.semillaGemas, equipo,
      ejercitos: this.config.ejercitos, despliegues: this.config.despliegues };
  }

  // Avanza la simulación con pasos fijos. Devuelve los pasos dados.
  avanzar(dt) {
    if (this.fase !== 'batalla' || this.mundo.terminado || this.config.tipo === 'invitado') return 0;
    this.acumulado += Math.min(dt, 0.25);
    let n = 0;
    const rep = this.config.repeticion;
    while (this.acumulado >= PASO && !this.mundo.terminado) {
      this.acumulado -= PASO;
      if (rep) while (this._ir < rep.comandos.length && rep.comandos[this._ir].k <= this.mundo.pasos) this.ejecutar(rep.comandos[this._ir++]);
      this.mundo.paso(); n++;
      for (const ia of this.ias || []) ia.actualizar(PASO);
      if (this.iaJugador) this.iaJugador.actualizar(PASO);
    }
    return n;
  }
}

// Composición automática de un ejército a partir de una plantilla de pesos y un presupuesto.
export function componerEjercito(plantilla, presupuesto, unoDeCada = true) {
  const cats = CATEGORIAS.filter(c => plantilla[c.id] > 0);
  const total = cats.reduce((s, c) => s + (plantilla[c.id] || 0), 0);
  const gastado = {}; cats.forEach(c => gastado[c.id] = 0);
  let resto = presupuesto, usado = 0;
  // primero, una unidad de cada tipo (si el presupuesto lo permite)
  const todas = CATEGORIAS.reduce((x, c) => x + c.coste, 0);
  if (unoDeCada && presupuesto >= todas) for (const c of CATEGORIAS) { gastado[c.id] = (gastado[c.id] || 0) + c.coste; usado += c.coste; resto -= c.coste; }
  if (unoDeCada && presupuesto >= todas) for (const c of CATEGORIAS) if (!cats.includes(c)) cats.push(c);
  for (;;) {
    let mejor = null, mv = -Infinity;
    for (const c of cats) {
      if (c.coste > resto) continue;
      if (!plantilla[c.id]) continue;
      const deseo = plantilla[c.id] / total, actual = usado ? gastado[c.id] / usado : 0;
      const v = deseo - actual + Math.random() * 0.05;
      if (v > mv) { mv = v; mejor = c; }
    }
    if (!mejor) break;
    gastado[mejor.id] += mejor.coste; usado += mejor.coste; resto -= mejor.coste;
  }
  return cats.map(c => ({ cat: c.id, n: Math.round(gastado[c.id] / c.coste) })).filter(x => x.n > 0);
}

export function costeEjercito(lista) { return lista.reduce((s, x) => s + CATEGORIA[x.cat].coste * x.n, 0); }
