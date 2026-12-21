// Inteligencia artificial de un ejército. Da órdenes con la misma interfaz que el jugador
// (mundo.ordenar), solo conoce las unidades enemigas visibles y delega la estrategia en el modo.
import { DIFICULTADES } from '../datos.js';
import { EstrategiaAniquilacion } from './estrategias.js';
import { usarGema, GEMA } from '../gemas.js';
import { especialesDe, usarEspecial, motivoEspecialInutil } from '../especiales.js';
import { motivoGemaInutil } from '../gemas.js';
import { rng } from '../nucleo/mundo.js';

export class IA {
  constructor(partida, equipo, dificultad = 'normal') {
    this.partida = partida; this.mundo = partida.mundo; this.equipo = equipo;
    this.dif = DIFICULTADES.find(d => d.id === dificultad) || DIFICULTADES[1];
    this.t = 0.5;
    this.rand = rng((this.mundo.semilla * 2654435761 + (equipo + 1) * 40503) >>> 0); // azar propio y con semilla: la misma partida se puede repetir
    this.estrategia = partida.modo.crearEstrategiaIA(this) || new EstrategiaAniquilacion(this);
  }
  actualizar(dt) {
    if (this.mundo.terminado) return;
    if (this.mundo.equipos.length > 2 && (this.mundo.eliminados || []).includes(this.equipo)) return; // su ejército ya ha caído
    this.t -= dt;
    if (this.t > 0) return;
    this.t = this.dif.reaccion * (0.8 + this.rand() * 0.4);
    this.estrategia.pensar();
    this.pensarGemas();
    this.pensarEspeciales();
  }

  // Diamantes: ir a por los cercanos y usarlos con criterio
  pensarGemas() {
    const m = this.mundo; if (!m.gemas || this.estrategia.sinGemas) return;
    const libres = m.gemas.filter(g => !g.cogida);
    for (const g of libres) {
      const cerca = this.tropas.filter(f => !f.enCombate && f.cat !== 'artilleria').sort((a, b) => this.dist(a.centro, g) - this.dist(b.centro, g))[0];
      if (cerca && this.dist(cerca.centro, g) < 28 && this.rand() < 0.5) { this.mover(cerca, g.x, g.z); break; }
    }
    const inv = m.inventario[this.equipo]; if (!inv.length || this.rand() < 0.4) return;
    const id = inv[0], g = GEMA[id];
    if (g.tipo === 'cura' || g.tipo === 'escudo') {
      const herida = this.tropas.filter(f => (g.tipo === 'cura' ? f.fraccion < 0.6 : f.enCombate)).sort((a, b) => a.fraccion - b.fraccion)[0];
      if (herida && !motivoGemaInutil(m, this.equipo, 0, herida.centro.x, herida.centro.z)) usarGema(m, this.equipo, 0, herida.centro.x, herida.centro.z);
    } else {
      const blanco = this.enemigas.filter(f => !f.esGeneral || g.tipo === 'rayo').sort((a, b) => b.nVivos * (b.enCombate ? 1.5 : 1) - a.nVivos * (a.enCombate ? 1.5 : 1))[0];
      if (blanco && this.tropas.some(f => this.dist(f.centro, blanco.centro) < 45) && !motivoGemaInutil(m, this.equipo, 0, blanco.centro.x, blanco.centro.z)) usarGema(m, this.equipo, 0, blanco.centro.x, blanco.centro.z);
    }
  }

  // Ataques especiales: los de tropa cuando esa tropa combate; los de zona sobre el grupo enemigo más grande a tiro
  pensarEspeciales() {
    const m = this.mundo; if (this.rand() < 0.35) return;
    for (const e of especialesDe(m, this.equipo)) {
      if (e.falta > 0) continue;
      const mias = this.tropas.filter(f => f.cat === e.cat);
      if (e.sobre === 'tropa') { const f = mias.find(q => !motivoEspecialInutil(m, this.equipo, e.cat, q.centro.x, q.centro.z)); if (f) { usarEspecial(m, this.equipo, e.cat, f.centro.x, f.centro.z); return; } continue; }
      const blanco = this.enemigas.filter(f => !f.esGeneral && mias.some(q => this.dist(q.centro, f.centro) < 40)).sort((a, b) => b.nVivos - a.nVivos)[0];
      if (blanco) { usarEspecial(m, this.equipo, e.cat, blanco.centro.x, blanco.centro.z); return; }
    }
  }

  // ----- utilidades para las estrategias -----
  get propias() { return this.mundo.formaciones.filter(f => f.equipo === this.equipo && f.viva); }
  get tropas() { return this.propias.filter(f => !f.esGeneral && !f.fija); }
  get enemigas() { return this.mundo.formaciones.filter(f => f.equipo !== this.equipo && f.viva && this.mundo.esVisible(this.equipo, f)); }
  get todasEnemigas() { return this.mundo.formaciones.filter(f => f.equipo !== this.equipo && f.viva); }
  // Rival principal. Con varios ejércitos (todos contra todos): el más cercano que siga en pie,
  // con algo de preferencia por los jugadores humanos; se revisa cada pocos segundos.
  get rival() {
    const m = this.mundo, n = m.equipos.length;
    if (n === 2) return 1 - this.equipo;
    if (this._rival != null && m.t < this._rivalHasta && m.formaciones.some(f => f.equipo === this._rival && f.viva)) return this._rival;
    const yo = this.centroide(this.propias) || this.zonaCentro(this.equipo);
    let mejor = null, md = Infinity;
    for (let e = 0; e < n; e++) {
      if (e === this.equipo) continue;
      const suyas = m.formaciones.filter(f => f.equipo === e && f.viva && !f.esGeneral);
      if (!suyas.length) continue;
      const c = this.centroide(suyas), d = this.dist(yo, c) * ((m.humanos || []).includes(e) ? 0.85 : 1);
      if (d < md) { md = d; mejor = e; }
    }
    this._rival = mejor ?? (this.equipo === 0 ? 1 : 0); this._rivalHasta = m.t + 6;
    return this._rival;
  }
  zonaCentro(e) { const z = this.mundo.mapa.zonas.despliegue[e]; return { x: z.x + z.w / 2, z: z.z + z.h / 2 }; }

  centroide(lista) {
    if (!lista.length) return null;
    let x = 0, z = 0, n = 0;
    for (const f of lista) { const w = f.nVivos; x += f.centro.x * w; z += f.centro.z * w; n += w; }
    return { x: x / n, z: z / n };
  }
  dist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }

  // Puntúa objetivos según distancia, contrapartidas entre unidades y salud restante.
  mejorObjetivo(f, candidatos, extra) {
    let mejor = null, ms = Infinity;
    for (const g of candidatos) {
      let s = this.dist(f.centro, g.centro);
      if (f.cat === 'lanceros' && g.cat === 'caballeria') s *= 0.5;
      if (f.cat === 'caballeria') { if (['arqueros', 'arcanistas', 'artilleria'].includes(g.cat)) s *= 0.4; if (g.cat === 'lanceros') s *= 2.5; }
      if (f.cat === 'infanteria' && g.cat === 'lanceros') s *= 0.8;
      if (f.cat === 'colosos' && (g.cat === 'infanteria' || g.cat === 'lanceros')) s *= 0.8;
      if (f.cat === 'artilleria') s *= 1 / Math.sqrt(Math.max(1, g.nVivos)) * 2;
      if (f.esDistancia && g.esGeneral) s *= 0.9;
      if (this.dif.enfoque) s *= 0.6 + 0.4 * g.fraccion;
      if (extra) s *= extra(g);
      if (s < ms) { ms = s; mejor = g; }
    }
    return mejor;
  }

  // Da una orden solo si cambia algo (evita recalcular rutas sin necesidad).
  mover(f, x, z, dir, cols) {
    const o = f.orden;
    if (o && o.tipo === 'mover' && Math.hypot(o.x - x, o.z - z) < 4) return;
    if (!o && Math.hypot(f.pos.x - x, f.pos.z - z) < 4) { if (dir != null) f.dirObjetivo = dir; return; }
    this.mundo.ordenar(f, { tipo: 'mover', x, z, dir, cols });
  }
  atacar(f, g) {
    const o = f.orden;
    if (o && o.tipo === 'atacar' && o.objetivo === g) return;
    if (f.vaAsalto && g.fija && this.mundo.adarve && this.mundo.adarve.tramoDe(g) === f.vaAsalto) return; // ya va escaleras arriba
    this.mundo.ordenar(f, { tipo: 'atacar', objetivo: g });
  }
  detener(f) { if (f.orden) this.mundo.ordenar(f, { tipo: 'detener' }); }

  // Punto de referencia del enemigo: su centroide visible o, si no se ve, su zona de despliegue.
  frenteEnemigo() {
    const varios = this.mundo.equipos.length > 2, r = varios ? this.rival : -1;
    const vis = this.enemigas.filter(f => !f.esGeneral && (!varios || f.equipo === r));
    if (vis.length) return this.centroide(vis);
    const z = this.mundo.mapa.zonas.despliegue[this.rival];
    return { x: z.x + z.w / 2, z: z.z + z.h / 2 };
  }
}
