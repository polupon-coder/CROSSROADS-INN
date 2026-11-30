// Clase base de un modo de juego. Un modo NO tiene lógica de combate propia: solo añade
// entidades especiales, sistemas, objetivos, condiciones de victoria, interfaz y estrategia de IA
// sobre el núcleo común (js/nucleo/mundo.js).
//
// Para crear un modo nuevo: extender GameMode, rellenar los campos estáticos y registrarlo en
// GameModeManager (js/modos/registro.js). No hace falta tocar el núcleo.
export class GameMode {
  static id = 'BASE';
  static nombre = 'Modo';
  static nombreIngles = 'Mode';
  static descripcion = '';
  static resumen = '';
  static usaGeneral = false;
  static usaBandera = false;
  static usaBase = false;
  static categorias = 7;
  static icono = 'ico_espada';

  constructor(partida) {
    this.partida = partida;
    this.mundo = partida.mundo;
    this.sistemas = {};
  }
  get id() { return this.constructor.id; }

  // Añade un sistema al mundo (recibe antesDelPaso / alPaso cada paso de simulación).
  agregarSistema(nombre, sistema) {
    this.sistemas[nombre] = sistema;
    this.mundo.sistemas.push(sistema);
    return sistema;
  }

  // Condiciones iniciales y entidades especiales. Se llama tras desplegar los ejércitos.
  preparar() {}
  // Registra condiciones de victoria/derrota y desempates en el VictoryConditionSystem.
  configurarVictoria(vcs) {}
  // Datos para la interfaz: lo que debe mostrar el HUD en este modo.
  estadoHUD(equipo) { return {}; }
  // Estrategia de la IA para este modo (ver js/ia/estrategias.js).
  crearEstrategiaIA(ia) { return null; }
  // Plantilla de composición del ejército de la IA: pesos por categoría.
  plantillaEjercito() { return { infanteria: 3, lanceros: 2, caballeria: 2, arqueros: 2, arcanistas: 1, artilleria: 1, colosos: 1 }; }
  // Despliegue: dónde coloca cada equipo sus formaciones (null = despliegue estándar).
  zonaDespliegue(equipo) { return this.mundo.mapa.zonas.despliegue[equipo]; }
}
