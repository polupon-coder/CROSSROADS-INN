// Registro de modos de juego. Los modos se registran por su identificador y se crean por nombre,
// de modo que añadir uno nuevo no requiere cambiar el núcleo ni la interfaz.
export class GameModeManager {
  constructor() { this.modos = new Map(); }
  registrar(Clase) { this.modos.set(Clase.id, Clase); return this; }
  lista() { return [...this.modos.values()]; }
  clase(id) { return this.modos.get(id); }
  crear(id, partida) {
    const Clase = this.modos.get(id);
    if (!Clase) throw new Error('Modo de juego desconocido: ' + id);
    return new Clase(partida);
  }
}
