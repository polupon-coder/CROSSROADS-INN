// 3. ASESINATO DEL GENERAL — KILL_THE_GENERAL
import { GameMode } from './GameMode.js';
import { desempateValor, resultadoVarios } from './VictoryConditionSystem.js';
import { GeneralSystem, LeadershipSystem } from './sistemasGeneral.js';
import { EstrategiaGeneral } from '../ia/estrategias.js';

export class KillTheGeneral extends GameMode {
  static id = 'KILL_THE_GENERAL';
  static nombre = 'Asesinato del general';
  static nombreIngles = 'Kill the General';
  static descripcion = 'Elimina al general enemigo mientras proteges al tuyo. El general es gratuito, no reaparece y su muerte supone la derrota inmediata.';
  static frase = 'Mata al general enemigo y protege al tuyo.';
  static resumen = 'Prima el posicionamiento, la protección y los ataques selectivos.';
  static victoria = ['Eliminar al general enemigo (derrota inmediata aunque su ejército siga intacto).', 'Si ambos generales mueren en el mismo instante: empate.', 'Si se agota el tiempo: gana el general con más salud; si empatan, el mayor valor de tropas supervivientes.'];
  static usaGeneral = true;
  static categorias = 8;
  static icono = 'ico_diana';

  preparar() {
    const m = this.mundo;
    const gs = this.agregarSistema('generales', new GeneralSystem(m));
    this.agregarSistema('liderazgo', new LeadershipSystem(m, gs));
    // el general se coloca detrás del centro de su ejército
    for (let e = 0; e < m.equipos.length; e++) {
      const zona = m.mapa.zonas.despliegue[e];
      const tropas = m.formaciones.filter(f => f.equipo === e);
      const dir = this.partida.direccionEquipo(e), fx = Math.sin(dir), fz = Math.cos(dir);
      let x = zona.x + zona.w / 2, z = zona.z + zona.h / 2;
      if (tropas.length) { x = tropas.reduce((s, f) => s + f.pos.x, 0) / tropas.length; z = tropas.reduce((s, f) => s + f.pos.z, 0) / tropas.length; }
      // detrás del centro de su ejército, sin salir de su zona
      const px = Math.min(Math.max(x - fx * 12, zona.x + 2), zona.x + zona.w - 2), pz = Math.min(Math.max(z - fz * 12, zona.z + 2), zona.z + zona.h - 2);
      const p = m.mapa.puntoLibre(px, pz);
      gs.crear(e, m.equipos[e].raza, p.x, p.z, dir);
    }
  }
  configurarVictoria(vcs) {
    const gs = this.sistemas.generales;
    vcs.agregarCondicion('general', () => {
      const m = this.mundo;
      if (m.equipos.length > 2) { // todos contra todos: el ejército que pierde a su general cae con él
        for (let e = 0; e < m.equipos.length; e++) if (gs.muertes[e] != null) for (const f of m.formaciones) if (f.equipo === e && f.viva) for (const q of f.miembros) if (q.vivo) m.aplicarDanio(q, 1e6, null);
        const vivos = []; for (let e = 0; e < m.equipos.length; e++) if (gs.muertes[e] == null && gs.generales[e]) vivos.push(e);
        return resultadoVarios(m, vivos);
      }
      const [a, b] = gs.muertes;
      if (a != null && b != null && a === b) return { ganador: null, motivo: 'Ambos generales han caído a la vez. Empate.' };
      if (a != null) return { ganador: 1, motivo: 'Tu general ha muerto.' };
      if (b != null) return { ganador: 0, motivo: '¡Has eliminado al general enemigo!' };
      return null;
    });
    vcs.agregarDesempate('saludGeneral', () => {
      if (this.mundo.equipos.length > 2) {
        const v = gs.generales.map((g, e) => ({ e, h: g && g.viva ? g.fraccion : 0 })).sort((a, b) => b.h - a.h);
        if (!v.length || v[0].h - (v[1] ? v[1].h : 0) < 0.005) return null;
        return { ganador: v[0].e, motivo: `Tiempo agotado. General con más salud: ${Math.round(v[0].h * 100)}%.` };
      }
      const [g0, g1] = gs.generales.map(g => (g && g.viva ? g.fraccion : 0));
      if (Math.abs(g0 - g1) < 0.005) return null;
      return { ganador: g0 > g1 ? 0 : 1, motivo: `Tiempo agotado. Salud de los generales: ${Math.round(g0 * 100)}% contra ${Math.round(g1 * 100)}%.` };
    });
    vcs.agregarDesempate('valor', desempateValor(this.mundo));
  }
  estadoHUD() { return { generales: this.sistemas.generales.generales }; }
  crearEstrategiaIA(ia) { return new EstrategiaGeneral(ia, this); }
  plantillaEjercito() { return { lanceros: 3, infanteria: 3, arqueros: 3 }; }
}
