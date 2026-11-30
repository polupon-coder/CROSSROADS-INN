// 2. CAPTURA DE BANDERA — CAPTURE_THE_FLAG
import { GameMode } from './GameMode.js';
import { condicionAniquilacion } from './VictoryConditionSystem.js';
import { BaseSystem, FlagSystem, FlagCarrierSystem } from './sistemasBandera.js';
import { EstrategiaBandera } from '../ia/estrategias.js';

export class CaptureTheFlag extends GameMode {
  static id = 'CAPTURE_THE_FLAG';
  static nombre = 'Captura de bandera';
  static nombreIngles = 'Capture the Flag';
  static descripcion = 'Roba la bandera del ejército enemigo y llévala hasta tu base mientras tu bandera sigue en su sitio. Una sola captura gana la partida.';
  static frase = 'Roba la bandera enemiga y llévala a tu base.';
  static resumen = 'Prima la movilidad, la infiltración y el control territorial.';
  static victoria = ['Llevar la bandera enemiga a tu zona de entrega con tu bandera en su posición.', 'Eliminar por completo al ejército rival.', 'Si se agota el tiempo sin captura: empate.'];
  static usaBandera = true;
  static usaBase = true;
  static icono = 'bandera_captura';

  preparar() {
    const m = this.mundo;
    const bases = this.agregarSistema('bases', new BaseSystem(m));
    const banderas = this.agregarSistema('banderas', new FlagSystem(m, bases));
    this.agregarSistema('portadores', new FlagCarrierSystem(m, banderas, bases));
  }
  configurarVictoria(vcs) {
    vcs.agregarCondicion('captura', () => {
      const c = this.sistemas.portadores.capturada;
      return c ? { ganador: c.equipo, motivo: c.equipo === 0 ? '¡Has capturado la bandera enemiga!' : 'El enemigo ha capturado tu bandera.' } : null;
    });
    vcs.agregarCondicion('aniquilacion', condicionAniquilacion(this.mundo));
    vcs.agregarDesempate('empate', () => ({ ganador: null, motivo: 'Tiempo agotado sin ninguna captura completa. Empate.' }));
  }
  estadoHUD() { return { banderas: this.sistemas.banderas.banderas }; }
  crearEstrategiaIA(ia) { return new EstrategiaBandera(ia, this); }
  plantillaEjercito() { return { caballeria: 3, infanteria: 2, lanceros: 2, arqueros: 2 }; }
}
