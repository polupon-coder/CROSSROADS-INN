// Punto de entrada del juego.
import { Menu } from './ui/menu.js';
import { Batalla } from './ui/batalla.js';
import { Partida, componerEjercito } from './partida.js';
import { Mapa } from './mapa.js';
import { MODOS } from './modos/registro.js';
import { DIFICULTADES } from './datos.js';
import { ejercitoRival } from './ia/ejercitoIA.js';
import { NIVELES_ASALTO, PUNTOS_ASALTO } from './modos/AsaltoFortaleza.js';
import { subirMapasPropios } from './nube.js';
import { prepararZonas, ampliarDatos } from './zonas.js';
setTimeout(subirMapasPropios, 1500);

const raiz = document.getElementById('app');
// escala de la interfaz: en pantallas grandes (p. ej. ordenador a pantalla completa) crece con la ventana
// En ordenador, si se amplía el navegador (Ctrl +) la interfaz se encoge para que los botones del borde sigan dentro de la pantalla.
const ESCRITORIO = matchMedia('(pointer: fine)').matches;
const escalaUI = () => {
  const k = Math.min(innerWidth / 1150, innerHeight / 720, 2.2), ampliado = ESCRITORIO && (innerWidth < 1150 || innerHeight < 640);
  document.documentElement.style.setProperty('--ui', (ampliado ? Math.max(0.55, Math.min(1, k * 1.08)) : Math.max(1, k)).toFixed(3));
};
escalaUI(); addEventListener('resize', escalaUI);
// el gesto de pellizcar del ratón táctil (o Ctrl + rueda) sobre los botones ampliaba la página y los sacaba de la pantalla: en la batalla acerca la cámara
addEventListener('wheel', e => { if (e.ctrlKey && document.querySelector('#app.batalla')) e.preventDefault(); }, { passive: false });
for (const ev of ['gesturestart', 'gesturechange']) addEventListener(ev, e => e.preventDefault());
const DUELO_LISTO = new Set(['humanos', 'elfos', 'silvanos', 'bestiales', 'gnomos', 'orcos', 'enanos']);
// altura de cada campeón en pantalla (en vh), proporcional a la talla de su raza
const TALLA = { humanos: 42, elfos: 41, orcos: 47, bestiales: 46, silvanos: 50, enanos: 34, gnomos: 30 }; // ilustraciones disponibles en assets/ui/duelo
export const PANTALLA_CARGA = '<div class="cargando"><img class="logo-carga" src="assets/ui/emblema.webp" alt="Fantasy Armies"><p class="parpadeo">Cargando…</p></div>';
const menu = new Menu(raiz, iniciar);
// las ilustraciones de la pantalla de carga se descargan con antelación (en reposo, tras abrir el menú)
setTimeout(() => { for (const r of Object.keys(TALLA)) { const im = new Image(); im.decoding = 'async'; im.src = `assets/ui/duelo/${r}.webp`; } }, 2500);
let batalla = null;

async function iniciar(cfg) {
  // carga de la batalla: los dos campeones frente a frente (el rival volteado) con el logo encima
  const DUELO = ['humanos', 'elfos', 'silvanos', 'bestiales', 'gnomos', 'orcos', 'enanos'].filter(r => DUELO_LISTO.has(r));
  const yo = cfg.tipo === 'invitado' ? cfg.equipo ?? 1 : 0, todas = cfg.razas || []; // en línea, cada jugador se ve a la izquierda
  const ra = todas[yo], rivales = todas.filter((_, i) => i !== yo), rb = rivales[0];
  const kDuelo = [1, 1, 0.72, 0.6, 0.54, 0.5, 0.46][rivales.length] || 0.46; // con varios rivales, todos (también el tuyo) a la misma escala, menor cuantos más hay
  raiz.innerHTML = rivales.length > 1 && DUELO.includes(ra) && rivales.every(r => DUELO.includes(r))
    ? `<div class="cargando duelo"><img class="logo-carga" src="assets/ui/emblema.webp" alt="Fantasy Armies"><div class="duelistas"><span class="duelista-c"><img class="duelista" style="--h:${Math.round(TALLA[ra] * kDuelo)}" src="assets/ui/duelo/${ra}.webp" alt=""></span><span class="vs">VS</span><span class="duelista-c varios">${rivales.map(r => `<img class="duelista volteado" style="--h:${Math.round(TALLA[r] * kDuelo)}" src="assets/ui/duelo/${r}.webp" alt="">`).join('')}</span></div><p class="parpadeo">Cargando…</p></div>`
    : DUELO.includes(ra) && DUELO.includes(rb)
    ? `<div class="cargando duelo"><img class="logo-carga" src="assets/ui/emblema.webp" alt="Fantasy Armies"><div class="duelistas"><span class="duelista-c"><img class="duelista" style="--h:${TALLA[ra]}" src="assets/ui/duelo/${ra}.webp" alt=""></span><span class="vs">VS</span><span class="duelista-c"><img class="duelista volteado" style="--h:${TALLA[rb]}" src="assets/ui/duelo/${rb}.webp" alt=""></span></div><p class="parpadeo">Cargando…</p></div>`
    : PANTALLA_CARGA;
  // las ilustraciones se pintan antes de empezar el trabajo pesado (si no, el navegador no llegaba a mostrarlas hasta el final)
  await Promise.race([Promise.all([...raiz.querySelectorAll('.cargando img')].map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 1500))]);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  try {
    const nEj = cfg.razas.length;
    const mapa = Mapa.desdeJSON(nEj > 2 && !MODOS.clase(cfg.modo).asalto ? ampliarDatos(cfg.datosMapa, nEj) : cfg.datosMapa); // más ejércitos, mapa más grande
    if (nEj > 2) prepararZonas(mapa, nEj); // zonas de despliegue repartidas según el número de ejércitos
    const M = MODOS.clase(cfg.modo);
    const dif = DIFICULTADES.find(d => d.id === cfg.dificultad) || DIFICULTADES[1];
    const R = cfg.repeticion; // ver de nuevo una batalla: mismos ejércitos, semilla, despliegue y órdenes
    const tipo = R ? 'ia' : cfg.tipo || 'ia';
    let ejercitos, despliegues;
    const defiende = M.asalto && tipo === 'ia' && cfg.bando === 'defender';
    if (R) { ejercitos = R.ejercitos; despliegues = R.despliegues; }
    else if (tipo === 'local') ejercitos = [cfg.ejercito, cfg.ejercito2];
    else if (tipo === 'anfitrion' || tipo === 'invitado') ejercitos = cfg.ejercitos;
    else if (M.asalto) { // asalto: la guarnición depende de la dificultad; se despliega dentro de la fortaleza
      const nivel = NIVELES_ASALTO[dif.id] || NIVELES_ASALTO.normal;
      ejercitos = defiende ? [componerEjercito(M.plantillaAtacante, Math.round(PUNTOS_ASALTO * dif.presupuesto), true), cfg.ejercito] // defiendes: el bot asalta
        : [cfg.ejercito, componerEjercito(M.prototype.plantillaEjercito(), nivel.defensa, true)];
    } else { // rival de la IA: ejército y despliegue variados según raza, mapa y dificultad
      ejercitos = [cfg.ejercito]; despliegues = [null];
      for (let e = 1; e < nEj; e++) {
        const r = ejercitoRival({ plantillaModo: M.prototype.plantillaEjercito(), raza: cfg.razas[e], dificultad: dif.id, mapa, presupuesto: Math.round(cfg.presupuesto * dif.presupuesto), rival: cfg.ejercito });
        ejercitos.push(r.ejercito); despliegues.push(nEj > 2 ? null : r.despliegue);
      }
    }
    const partida = new Partida({ tipo, modo: cfg.modo, razas: cfg.razas, mapa, dificultad: cfg.dificultad, presupuesto: cfg.presupuesto, duracion: cfg.duracion, ejercitos, despliegues, semilla: R ? R.semilla : cfg.semilla, equipoJugador: defiende ? 1 : tipo === 'anfitrion' ? cfg.equipoAnfitrion || 0 : tipo === 'invitado' ? cfg.equipo ?? 1 : 0, equipoAnfitrion: cfg.equipoAnfitrion || 0, humanos: R ? R.inicio.humanos : cfg.humanos, plazas: cfg.plazas, repeticion: R || undefined });
    const enLinea = tipo === 'anfitrion' || tipo === 'invitado';
    const base = { ...cfg, repeticion: undefined };
    batalla = new Batalla(raiz, partida, { equipo: R ? R.equipo : defiende ? 1 : tipo === 'invitado' ? cfg.equipo ?? 1 : tipo === 'anfitrion' ? cfg.equipoAnfitrion || 0 : undefined, red: R ? null : cfg.red, repeticion: !!R, alSalir: () => { batalla = null; menu.red = null; menu.portada(); },
      alRepetir: enLinea || (R && (cfg.tipo === 'anfitrion' || cfg.tipo === 'invitado')) ? null : () => iniciar(base),
      alVerRepeticion: tipo === 'invitado' ? null : g => iniciar({ ...base, red: null, repeticion: g }) });
    window.__fa = { partida, batalla };
    await batalla.iniciar();
    for (const c of raiz.querySelectorAll(':scope > .cargando')) c.remove();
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
import('./i18n.js').then(m => { document.documentElement.lang = m.idioma(); });
