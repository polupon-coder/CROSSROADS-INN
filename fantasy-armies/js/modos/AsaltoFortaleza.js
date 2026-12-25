// 2. ASALTO A LA FORTALEZA — ASALTO
import { GameMode } from './GameMode.js';
import { FortalezaSystem, TIEMPO_TOMA } from './sistemasFortaleza.js';
import { EstrategiaFortaleza, EstrategiaAsaltante } from '../ia/estrategias.js';

// Lo que cambia con la dificultad: puntos de la guarnición, vida de la piedra, daño de las torres y tramos con arqueros
export const NIVELES_ASALTO = {
  facil:   { defensa: 70,  vida: 0.8,  torre: 0.7, adarves: 2 },
  normal:  { defensa: 94,  vida: 0.95, torre: 0.92, adarves: 3 },
  dificil: { defensa: 130, vida: 1.25, torre: 1.3, adarves: 6 },
};
export const PUNTOS_ASALTO = 150;
// cuando el jugador guarnece la fortaleza (el bot asalta), su fortaleza y sus puntos no dependen de la dificultad
export const NIVEL_DEFENSOR = { defensa: 100, vida: 1, torre: 1, adarves: 4 };

export class AsaltoFortaleza extends GameMode {
  static id = 'ASALTO';
  static nombre = 'Asalto a la fortaleza';
  static nombreIngles = 'Fortress Assault';
  static descripcion = 'Elige tu ejército y asalta la fortaleza de una raza: foso, murallas con arqueros, torres de defensa, puertas que derribar, una ciudad interior y su guarnición.';
  static frase = 'Derriba sus puertas y captura la bandera del torreón.';
  static resumen = 'Prima el asedio: artillería y colosos contra la piedra, infantería contra las puertas.';
  static victoria = ['Capturar la bandera del torreón: llegar hasta ella y aguantar ' + TIEMPO_TOMA + ' segundos sin defensores al lado.', 'Eliminar a toda la guarnición (los arqueros de las murallas no cuentan).', 'Si tu ejército cae o se agota el tiempo, la fortaleza resiste.'];
  static usaBase = false;
  static asalto = true;
  static icono = 'ico_fortaleza';
  // «Completar» del atacante: asedio (artillería y colosos), choque para las puertas y algo de tiro
  static plantillaAtacante = { infanteria: 3, lanceros: 2, arqueros: 2, artilleria: 2, colosos: 1.5, arcanistas: 1, caballeria: 0.5 };

  preparar() {
    const m = this.mundo, dif = this.partida.config.dificultad || 'normal';
    const tipo = this.partida.config.tipo;
    this.enLinea = tipo === 'anfitrion' || tipo === 'invitado'; // en línea la fortaleza la guarnece siempre una persona
    this.defiendes = this.partida.config.equipoJugador === 1 || this.enLinea; // el jugador guarnece la fortaleza y el bot la asalta
    this.nivel = this.defiendes ? NIVEL_DEFENSOR : NIVELES_ASALTO[dif] || NIVELES_ASALTO.normal;
    const fs = this.agregarSistema('fortaleza', new FortalezaSystem(m, this.nivel));
    if (!this.defiendes) fs.guarnecer(m.equipos[1].raza, this.nivel.adarves); // defendiendo, los arqueros del muro los pones tú
    // la guarnición espera dentro, a la defensiva (vuelve a su puesto si se aleja)
    if (!this.defiendes) for (const f of m.formaciones) if (f.equipo === 1 && !f.fija) f.postura = 'defensiva';
  }
  configurarVictoria(vcs) {
    const fs = this.sistemas.fortaleza, m = this.mundo, d = this.defiendes;
    if (this.enLinea) { // los dos jugadores leen el mismo motivo: sin «tu»
      vcs.agregarCondicion('toma', () => fs.toma >= TIEMPO_TOMA ? { ganador: 0, motivo: 'La bandera del torreón ha caído.' } : null);
      vcs.agregarCondicion('guarnicion', () => !m.formaciones.some(f => f.equipo === 1 && f.viva && !f.prefijada) ? { ganador: 0, motivo: '¡La guarnición ha caído!' } : null);
      vcs.agregarCondicion('asaltantes', () => !m.formaciones.some(f => f.equipo === 0 && f.viva) ? { ganador: 1, motivo: 'El asalto se ha estrellado contra las murallas.' } : null);
      vcs.agregarDesempate('resiste', () => ({ ganador: 1, motivo: 'Tiempo agotado: la fortaleza ha resistido el asedio.' }));
      return;
    }
    vcs.agregarCondicion('toma', () => fs.toma >= TIEMPO_TOMA ? { ganador: 0, motivo: d ? 'El enemigo ha capturado tu bandera.' : '¡Has capturado la bandera!' } : null);
    vcs.agregarCondicion('guarnicion', () => !m.formaciones.some(f => f.equipo === 1 && f.viva && !f.prefijada) ? { ganador: 0, motivo: d ? 'Tu guarnición ha caído.' : '¡La guarnición ha caído!' } : null);
    vcs.agregarCondicion('asaltantes', () => !m.formaciones.some(f => f.equipo === 0 && f.viva) ? { ganador: 1, motivo: d ? '¡El asalto se ha estrellado contra tus murallas!' : 'Tu ejército ha caído ante las murallas.' } : null);
    vcs.agregarDesempate('resiste', () => ({ ganador: 1, motivo: d ? '¡Tiempo agotado: tu fortaleza ha resistido el asedio!' : 'Tiempo agotado: la fortaleza ha resistido el asedio.' }));
  }
  estadoHUD() {
    const fs = this.sistemas.fortaleza;
    return { fortaleza: { toma: fs.toma, total: TIEMPO_TOMA, disputa: fs.disputa, puertas: fs.F.puertas, torres: fs.vivas('torre').length, nTorres: fs.F.torres.length } };
  }
  crearEstrategiaIA(ia) { return ia.equipo === 1 ? new EstrategiaFortaleza(ia, this) : new EstrategiaAsaltante(ia, this); }
  // guarnición: mucho tiro y cuerpo a cuerpo firme para tapar brechas
  plantillaEjercito() { return { arqueros: 3, lanceros: 2, infanteria: 3, artilleria: 1, arcanistas: 1, caballeria: 0.5, colosos: 0.7 }; }
}
