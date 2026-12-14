// Aquí se registran los modos disponibles. Para añadir uno nuevo basta con importarlo y registrarlo.
import { GameModeManager } from './GameModeManager.js';
import { TotalAnnihilation } from './TotalAnnihilation.js';
import { AsaltoFortaleza } from './AsaltoFortaleza.js';
import { KillTheGeneral } from './KillTheGeneral.js';

export const MODOS = new GameModeManager()
  .registrar(TotalAnnihilation)
  .registrar(AsaltoFortaleza)
  .registrar(KillTheGeneral);
