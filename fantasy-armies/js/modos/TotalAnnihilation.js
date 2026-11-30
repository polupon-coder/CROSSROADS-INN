// 1. DESTRUCCIÓN TOTAL — TOTAL_ANNIHILATION
import { GameMode } from './GameMode.js';
import { condicionAniquilacion, desempateValor } from './VictoryConditionSystem.js';
import { EstrategiaAniquilacion } from '../ia/estrategias.js';

export class TotalAnnihilation extends GameMode {
  static id = 'TOTAL_ANNIHILATION';
  static nombre = 'Destrucción total';
  static nombreIngles = 'Total Annihilation';
  static descripcion = 'Elimina completamente el ejército oponente. Sin general, sin banderas, sin refuerzos: todas las bajas son permanentes.';
  static frase = 'Elimina por completo al ejército rival.';
  static resumen = 'Prima la potencia militar y la estrategia de combate.';
  static victoria = ['Eliminar todas las unidades enemigas.', 'Si se agota el tiempo, gana el mayor valor de tropas supervivientes (salud restante e integrantes vivos).', 'Con igual valor, empate.'];
  static icono = 'ico_calavera';

  configurarVictoria(vcs) {
    vcs.agregarCondicion('aniquilacion', condicionAniquilacion(this.mundo));
    vcs.agregarDesempate('valor', desempateValor(this.mundo));
  }
  estadoHUD() {
    return { valor: [this.mundo.valorSuperviviente(0), this.mundo.valorSuperviviente(1)] };
  }
  crearEstrategiaIA(ia) { return new EstrategiaAniquilacion(ia); }
  plantillaEjercito() { return { infanteria: 3, lanceros: 3, arqueros: 3 }; }
}
