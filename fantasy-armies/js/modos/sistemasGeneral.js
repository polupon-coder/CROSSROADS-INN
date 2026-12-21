// GeneralSystem y LeadershipSystem: los sistemas de ASESINATO DEL GENERAL.
import { GENERALES } from '../datos.js';

// ---------- GeneralSystem: creación, habilidad, alertas y muerte del general ----------
export class GeneralSystem {
  constructor(mundo) {
    this.mundo = mundo;
    const n = mundo.equipos.length;
    this.generales = new Array(n).fill(null);
    this.muertes = new Array(n).fill(null); // paso de simulación en que murió cada general
    this.ultimaAlerta = new Array(n).fill(-99);
    mundo.on('habilidad', ({ f }) => this.activar(f));
    mundo.on('danio', ({ obj, atacante }) => {
      const f = obj.f;
      if (!f.esGeneral) return;
      f.peligro = mundo.t;
      if (mundo.t - this.ultimaAlerta[f.equipo] > 5) {
        this.ultimaAlerta[f.equipo] = mundo.t;
        mundo.emit('generalAtacado', { f, atacante });
      }
    });
    mundo.on('formacionDestruida', ({ f }) => {
      if (f.esGeneral && this.muertes[f.equipo] == null) { this.muertes[f.equipo] = mundo.pasos; mundo.emit('generalMuerto', { f }); }
    });
  }
  // Crea el general de un equipo detrás de su ejército.
  crear(equipo, raza, x, z, dir) {
    const f = this.mundo.crearFormacion(equipo, raza, 'general', x, z, dir);
    const g = GENERALES[raza];
    f.nombre = g.nombre;
    f.habilidad = { ...g.habilidad, listaEn: 0, activaHasta: 0 };
    f.postura = 'defensiva';
    this.generales[equipo] = f;
    return f;
  }
  general(e) { return this.generales[e]; }
  listo(f) { return f && f.viva && this.mundo.t >= f.habilidad.listaEn; }
  activar(f) {
    if (!f || !f.esGeneral || !this.listo(f)) return false;
    const t = this.mundo.t;
    f.habilidad.activaHasta = t + f.habilidad.dur;
    f.habilidad.listaEn = t + f.habilidad.recarga;
    this.mundo.emit('habilidadActivada', { f });
    return true;
  }
  activa(f) { return f && f.viva && this.mundo.t < f.habilidad.activaHasta; }
}

// ---------- LeadershipSystem: aura de liderazgo y efectos de habilidad ----------
export class LeadershipSystem {
  constructor(mundo, generales) { this.mundo = mundo; this.gs = generales; this.t = 0; }
  antesDelPaso(dt) {
    if ((this.t -= dt) > 0) return;
    this.t = 0.25;
    const m = this.mundo;
    for (const f of m.formaciones) f.mods = base();
    for (const g of this.gs.generales) {
      if (!g || !g.viva) continue;
      const def = GENERALES[g.raza];
      const activa = this.gs.activa(g);
      for (const f of m.formaciones) {
        if (f.equipo !== g.equipo || !f.viva) continue;
        const d = Math.hypot(f.centro.x - g.centro.x, f.centro.z - g.centro.z) - f.anchura() / 2;
        if (d <= g.s.liderazgo) aplicar(f.mods, def.aura, f);
        if (activa && d <= g.habilidad.radio) aplicar(f.mods, def.habilidad.efecto, f);
        f.liderado = d <= g.s.liderazgo;
      }
    }
  }
}
function base() { return { atk: 1, def: 1, vel: 1, prec: 0, atkDist: 1, atkMec: 1, cadMec: 1, carga: 1, regen: 0, regenPct: 0, antiCarga: false }; }
function aplicar(m, e, f) {
  if (e.atk) m.atk *= e.atk;
  if (e.def) m.def *= e.def;
  if (e.vel) m.vel *= e.vel;
  if (e.prec) m.prec += e.prec;
  if (e.atkDist && f.esDistancia) m.atkDist *= e.atkDist;
  if (e.atkMec && f.s.mecanica) m.atkMec *= e.atkMec;
  if (e.cadMec && f.s.mecanica) m.cadMec *= e.cadMec;
  if (e.carga) m.carga *= e.carga;
  if (e.regen) m.regen += e.regen;
  if (e.regenPct) m.regenPct += e.regenPct;
  if (e.antiCarga) m.antiCarga = true;
}
