// Ejército y despliegue del rival controlado por la IA: no siempre el mismo.
// Elige una doctrina según la raza, el terreno del mapa y la dificultad, y la mezcla con lo que pide el modo.
import { componerEjercito } from '../partida.js';
import { RAZAS as RAZAS_D } from '../datos.js';

// pesos por tipo de tropa de cada doctrina
const DOCTRINAS = {
  equilibrada: { infanteria: 3, lanceros: 3, arqueros: 3, caballeria: 2, arcanistas: 1, artilleria: 1, colosos: 1 },
  muro:        { infanteria: 4, lanceros: 5, arqueros: 2, colosos: 2, artilleria: 1 },
  tiradores:   { arqueros: 6, arcanistas: 3, lanceros: 3, infanteria: 1, artilleria: 1 },
  carga:       { caballeria: 6, infanteria: 3, lanceros: 1, arqueros: 1, colosos: 1 },
  asedio:      { artilleria: 4, arqueros: 3, lanceros: 3, infanteria: 2, colosos: 1 },
  titanes:     { colosos: 4, infanteria: 3, arcanistas: 2, lanceros: 2, arqueros: 1 },
};
// preferencias de cada raza
const RAZA = {
  humanos:   { equilibrada: 3, muro: 2, carga: 2, tiradores: 1, asedio: 1, titanes: 0.5 },
  elfos:     { tiradores: 4, equilibrada: 2, carga: 1.5, muro: 0.5, asedio: 0.5, titanes: 0.5 },
  enanos:    { muro: 3, asedio: 3, titanes: 1.5, equilibrada: 1, tiradores: 1, carga: 0.3 },
  orcos:     { carga: 3, muro: 2, titanes: 2, equilibrada: 1, asedio: 0.7, tiradores: 0.5 },
  gnomos:    { asedio: 4, tiradores: 2, equilibrada: 1.5, titanes: 1.5, muro: 1, carga: 0.5 },
  bestiales: { carga: 4, titanes: 2, equilibrada: 1, muro: 1, tiradores: 0.5, asedio: 0.3 },
  silvanos:  { tiradores: 3, muro: 2, titanes: 2, equilibrada: 1.5, carga: 0.5, asedio: 0.5 },
};
// colocación de las filas: [frente, medio, atrás] como fracción de media profundidad, desplazamiento lateral y reparto de alas
const DESPLIEGUES = [
  { id: 'clasico',   frente: 0.55, medio: 0.05, atras: -0.55, lado: 0,     alas: 'ambas' },
  { id: 'adelante',  frente: 0.85, medio: 0.35, atras: -0.3,  lado: 0,     alas: 'ambas' },
  { id: 'defensivo', frente: 0.2,  medio: -0.3, atras: -0.8,  lado: 0,     alas: 'ambas' },
  { id: 'izquierda', frente: 0.55, medio: 0.05, atras: -0.55, lado: -0.22, alas: 'una' },
  { id: 'derecha',   frente: 0.55, medio: 0.05, atras: -0.55, lado: 0.22,  alas: 'una' },
  { id: 'tiradores', frente: 0.05, medio: 0.6,  atras: -0.55, lado: 0,     alas: 'ambas' }, // arqueros delante, el cuerpo a cuerpo detrás
  { id: 'reserva',   frente: 0.55, medio: 0.05, atras: -0.55, lado: 0,     alas: 'atras' },  // la caballería espera detrás
];

// Rasgos del mapa: apertura (suelo transitable), bosque y pasos estrechos (puentes, agua, grietas)
export function rasgosMapa(M) {
  const n = M.gw * M.gh; let libre = 0, bosque = 0;
  for (let k = 0; k < n; k++) { if (!M.bloqueo || M.bloqueo[k] === 0) libre++; if (M.suelo[k] === 1 || M.suelo[k] === 6) bosque++; }
  const arboles = (M.objetos || []).filter(o => /^arbol|^planta_palmera/.test(o.t)).length;
  return { abierto: libre / n, bosque: Math.min(1, bosque / n + arboles / (n / 40)), pasos: (M.puentes || []).length };
}

const elegir = (pesos, R) => { const t = Object.values(pesos).reduce((a, b) => a + b, 0); let x = R() * t; for (const [k, v] of Object.entries(pesos)) if ((x -= v) <= 0) return k; return Object.keys(pesos)[0]; };

// cfg: { plantillaModo, raza, dificultad, mapa, presupuesto, rival (ejército del jugador) }
export function ejercitoRival({ plantillaModo, raza, dificultad, mapa, presupuesto, rival = [] }, R = Math.random) {
  const r = rasgosMapa(mapa);
  const pesos = { ...(RAZA[raza] || RAZA.humanos) };
  // terreno: campo abierto → cargas; bosque → menos caballería y artillería; pasos estrechos → tiro y asedio
  pesos.carga *= 0.5 + r.abierto * 1.2 - r.bosque * 1.2;
  pesos.asedio *= 0.7 + Math.min(1, r.pasos / 6) * 1.2 - r.bosque * 0.5;
  pesos.tiradores *= 0.8 + Math.min(1, r.pasos / 6) * 0.8 + (1 - r.abierto) * 0.8;
  pesos.muro *= 0.8 + r.bosque * 0.8 + (1 - r.abierto) * 0.6;
  for (const k in pesos) pesos[k] = Math.max(0.1, pesos[k]);
  const doctrina = elegir(pesos, R);
  // mezcla: doctrina + algo de lo que pide el modo + ruido
  const base = DOCTRINAS[doctrina], pl = {};
  const ruido = dificultad === 'facil' ? 0.7 : dificultad === 'dificil' ? 0.2 : 0.42;
  for (const k of new Set([...Object.keys(base), ...Object.keys(plantillaModo)])) pl[k] = (base[k] || 0) + (plantillaModo[k] || 0) * 0.5;
  for (const k in pl) pl[k] *= 1 - ruido / 2 + R() * ruido;
  const estrella = RAZAS_D.find(x => x.id === raza)?.estrella; if (estrella) pl[estrella] = (pl[estrella] || 0) * 1.5 + 1.5; // la tropa destacada de su raza, más a menudo duplicada
  if (dificultad === 'facil') { pl.arcanistas = (pl.arcanistas || 0) * 0.75; pl.artilleria = (pl.artilleria || 0) * 0.8; } // el rival fácil usa tropas más simples
  if (dificultad !== 'facil' && rival.length) { // normal y difícil contrarrestan el ejército del jugador (el difícil del todo)
    const k = dificultad === 'dificil' ? 1 : 0.55;
    const n = c => k * (rival.find(x => x.cat === c) || { n: 0 }).n, tot = rival.reduce((a, x) => a + x.n, 0) || 1;
    pl.lanceros = (pl.lanceros || 0) + 6 * n('caballeria') / tot;
    pl.caballeria = (pl.caballeria || 0) + 5 * (n('arqueros') + n('artilleria') + n('arcanistas')) / tot;
    pl.arqueros = (pl.arqueros || 0) + 4 * (n('infanteria') + n('lanceros') + n('colosos')) / tot;
    pl.artilleria = (pl.artilleria || 0) + 3 * n('colosos') / tot;
  }
  for (const c of ['infanteria', 'lanceros', 'caballeria', 'arqueros', 'arcanistas', 'artilleria', 'colosos']) pl[c] = Math.max(0.3, pl[c] || 0); // siempre hay de todo; la doctrina decide qué se repite
  for (const k in pl) pl[k] = Math.round(pl[k] * 100) / 100;
  const ejercito = componerEjercito(pl, presupuesto, true);
  // despliegue: según la doctrina, con algo de azar
  const op = { muro: ['clasico', 'defensivo', 'izquierda', 'derecha'], tiradores: ['tiradores', 'defensivo', 'clasico'], carga: ['adelante', 'izquierda', 'derecha', 'reserva'],
    asedio: ['defensivo', 'clasico', 'tiradores'], titanes: ['adelante', 'clasico', 'izquierda', 'derecha'], equilibrada: DESPLIEGUES.map(d => d.id) }[doctrina];
  const idD = op[Math.floor(R() * op.length)], despliegue = DESPLIEGUES.find(d => d.id === idD);
  return { ejercito, doctrina, despliegue };
}

export { DESPLIEGUES };
