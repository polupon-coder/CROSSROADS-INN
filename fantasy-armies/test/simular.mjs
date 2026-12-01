// Prueba sin gráficos: enfrenta dos IA en cada modo y mapa y muestra el resultado.
// Uso: node test/simular.mjs [modo] [mapa]
import { readFileSync } from 'fs';
import { Mapa } from '../js/mapa.js';
import { Partida, componerEjercito } from '../js/partida.js';
import { MODOS } from '../js/modos/registro.js';
import { RAZAS } from '../js/datos.js';

const modos = process.argv[2] ? [process.argv[2]] : MODOS.lista().map(m => m.id);
const mapas = process.argv[3] ? [process.argv[3]] : ['reino', 'elfos', 'enanos', 'orco', 'gnomos', 'bestiales', 'silvanos', 'desierto'];
let fallos = 0;
for (const modo of modos) for (const mapaId of mapas) {
  const mapa = Mapa.desdeJSON(JSON.parse(readFileSync(new URL(`../maps/${mapaId}.json`, import.meta.url))));
  const Clase = MODOS.clase(modo);
  const razas = [RAZAS[Math.floor(Math.random() * 7)].id, RAZAS[Math.floor(Math.random() * 7)].id];
  const ejercitos = [0, 1].map(() => componerEjercito(Clase.prototype.plantillaEjercito(), 100));
  const p = new Partida({ modo, razas, mapa, dificultad: 'dificil', presupuesto: 100, duracion: 600, ejercitos, iaJugador: true });
  p.iniciar();
  const eventos = {};
  for (const ev of ['bandera', 'generalAtacado', 'habilidadActivada', 'carga', 'frenazo']) p.mundo.on(ev, d => { eventos[ev + (d.tipo ? ':' + d.tipo : '')] = (eventos[ev + (d.tipo ? ':' + d.tipo : '')] || 0) + 1; });
  const t0 = Date.now();
  try {
    while (!p.mundo.terminado) p.avanzar(0.25);
  } catch (e) { console.log('ERROR', modo, mapaId, e); fallos++; continue; }
  const r = p.mundo.terminado;
  console.log(`${modo.padEnd(19)} ${mapaId.padEnd(12)} ${razas.join(' vs ').padEnd(22)} t=${p.mundo.t.toFixed(0).padStart(4)}s  ganador=${r.ganador}  bajas=${p.mundo.bajas}  (${Date.now() - t0} ms)  ${r.motivo}`);
  console.log('   ', JSON.stringify(eventos));
}
process.exit(fallos ? 1 : 0);
