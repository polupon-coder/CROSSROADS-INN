// Equilibrio entre razas: cada raza contra cada otra (en los dos bandos) en varios mapas, con la misma IA.
// Uso: node test/equilibrio.mjs [repeticiones]
import { readFileSync } from 'fs';
import { Mapa } from '../js/mapa.js';
import { Partida, componerEjercito } from '../js/partida.js';
import { MODOS } from '../js/modos/registro.js';
import { RAZAS } from '../js/datos.js';
const REP = +(process.argv[2] || 1), mapas = ['reino', 'elfos', 'gnomos', 'bestiales'];
const R = RAZAS.map(r => r.id), gana = Object.fromEntries(R.map(r => [r, 0])), juega = Object.fromEntries(R.map(r => [r, 0]));
const Clase = MODOS.clase('TOTAL_ANNIHILATION');
for (let rep = 0; rep < REP; rep++) for (const mapaId of mapas) for (const a of R) for (const b of R) {
  if (a === b) continue;
  const mapa = Mapa.desdeJSON(JSON.parse(readFileSync(new URL(`../maps/${mapaId}.json`, import.meta.url))));
  const ejercitos = [0, 1].map(() => componerEjercito(Clase.prototype.plantillaEjercito(), 100));
  const p = new Partida({ modo: 'TOTAL_ANNIHILATION', razas: [a, b], mapa, dificultad: 'dificil', presupuesto: 100, duracion: 600, ejercitos, iaJugador: true, semilla: rep * 31 + 7 });
  p.iniciar(); p.mundo.gemas = []; // sin diamantes: solo el ejército
  while (!p.mundo.terminado) p.avanzar(0.25);
  const g = p.mundo.terminado.ganador; juega[a]++; juega[b]++;
  if (g === 0) gana[a]++; else if (g === 1) gana[b]++; else { gana[a] += 0.5; gana[b] += 0.5; }
}
for (const r of R.sort((x, y) => gana[y] / juega[y] - gana[x] / juega[x])) console.log(r.padEnd(10), (100 * gana[r] / juega[r]).toFixed(0) + '%');
