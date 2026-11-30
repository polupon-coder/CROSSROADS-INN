// Punto de entrada del juego.
import { Menu } from './ui/menu.js';
import { Batalla } from './ui/batalla.js';
import { Partida, componerEjercito } from './partida.js';
import { Mapa } from './mapa.js';
import { MODOS } from './modos/registro.js';
import { DIFICULTADES } from './datos.js';

const raiz = document.getElementById('app');
const menu = new Menu(raiz, iniciar);
let batalla = null;

async function iniciar(cfg) {
  raiz.innerHTML = '<div class="cargando"><div class="rueda"></div><p>Preparando el campo de batalla…</p></div>';
  try {
    const mapa = Mapa.desdeJSON(cfg.datosMapa);
    const M = MODOS.clase(cfg.modo);
    const dif = DIFICULTADES.find(d => d.id === cfg.dificultad) || DIFICULTADES[1];
    const rival = componerEjercito(M.prototype.plantillaEjercito(), Math.round(cfg.presupuesto * dif.presupuesto));
    const partida = new Partida({ modo: cfg.modo, razas: cfg.razas, mapa, dificultad: cfg.dificultad, presupuesto: cfg.presupuesto, duracion: cfg.duracion, ejercitos: [cfg.ejercito, rival] });
    batalla = new Batalla(raiz, partida, { alSalir: () => { batalla = null; menu.portada(); }, alRepetir: () => iniciar(cfg) });
    window.__fa = { partida, batalla };
    await batalla.iniciar();
  } catch (e) {
    console.error(e);
    raiz.innerHTML = '';
    const p = document.createElement('div'); p.className = 'cargando';
    p.innerHTML = '<p>No se pudo cargar la batalla.</p><pre></pre><button class="btn btn-principal">Volver al menú</button>';
    p.querySelector('pre').textContent = String(e && e.message || e);
    p.querySelector('button').onclick = () => menu.portada();
    raiz.append(p);
  }
}

if (location.hash === '#jugar') { history.replaceState(null, '', location.pathname); menu.elegirModo(); }
else menu.portada();
window.__menu = menu;
