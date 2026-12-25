// Menús: portada, selección de modo, configuración de la partida y composición del ejército.
import { tr, idioma, cambiarIdioma } from '../i18n.js';
import { RAZAS, RAZA, CATEGORIAS, CATEGORIA, GENERALES, DIFICULTADES, DURACIONES, PRESUPUESTOS, SUELOS, OBJETO, stats, modeloDe, REGLAS_TERRENO } from '../datos.js';
import { MODOS } from '../modos/registro.js';
import { PUNTOS_ASALTO, NIVELES_ASALTO, NIVEL_DEFENSOR } from '../modos/AsaltoFortaleza.js';
import { urlActivo, miniatura } from '../activos.js';
import { componerEjercito, costeEjercito } from '../partida.js';
import { Mapa } from '../mapa.js';
import { sonido, musica } from './audio.js';
import { GEMAS, claseGema } from '../gemas.js';
import { Red, direccionServidor, guardarServidor } from '../red/red.js';
import { ejercitoRival } from '../ia/ejercitoIA.js';

const ui = n => urlActivo(`ui/${n}.webp`);
// vídeos de portada: solo la primera vez que se abre (fondo con los generales y título con transparencia, una sola pasada); después, imágenes fijas.
// Safari no tiene WebM con alfa: logo fijo.
let portadaAnimada = false;
const ALFA_WEBM = !(/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android|Edg/.test(navigator.userAgent));
function video(clase, src, poster, bucle) {
  const v = document.createElement('video');
  v.className = clase; v.muted = true; v.playsInline = true; v.autoplay = true; v.loop = bucle; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  if (poster) v.poster = poster;
  v.src = src; v.play?.()?.catch?.(() => {});
  return v;
}
const h = (tag, attrs = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : (k === 'title' || k === 'placeholder' ? tr(v) : v));
  }
  for (const c of hijos.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(tr(c)));
  return e;
};

// estadísticas redondeadas para leerlas de un vistazo (solo en pantalla)
const R = { diez: v => Math.max(5, Math.round(v * 2) * 5), cinco: v => Math.max(5, Math.round(v / 5) * 5), salud: v => Math.max(5, Math.round(v / 50) * 5) };
export const CONFIG_DEFECTO = { tipo: 'ia', modo: 'TOTAL_ANNIHILATION', razas: ['humanos', 'orcos'], mapa: 'reino', dificultad: 'normal', presupuesto: 100, duracion: 600, ejercito: null };

export class Menu {
  constructor(raiz, alJugar) {
    this.raiz = raiz; this.alJugar = alJugar;
    let guardada = null; try { guardada = JSON.parse(localStorage.getItem('fa_config')); } catch (e) {}
    this.cfg = { ...CONFIG_DEFECTO, ...(guardada || {}) };
    // opciones retiradas (experto, 50 puntos, 5 minutos): se vuelve al valor por defecto
    if (!DIFICULTADES.some(d => d.id === this.cfg.dificultad)) this.cfg.dificultad = 'normal';
    if (this.cfg.tipo === 'local') this.cfg.tipo = 'ia'; // opción retirada: dos jugadores en el mismo dispositivo
    if (!PRESUPUESTOS.includes(this.cfg.presupuesto)) this.cfg.presupuesto = 100;
    if (!DURACIONES.some(d => d.s === this.cfg.duracion)) this.cfg.duracion = 600;
    if (!MODOS.clase(this.cfg.modo)) this.cfg.modo = 'TOTAL_ANNIHILATION'; // modo retirado (captura de bandera)
    this.mapas = [];
  }
  guardar() { try { localStorage.setItem('fa_config', JSON.stringify(this.cfg)); } catch (e) {} }

  async cargarMapas() {
    let base = [];
    try { base = await (await fetch(new URL('../../maps/indice.json', import.meta.url))).json(); } catch (e) {}
    let propios = {};
    try { propios = JSON.parse(localStorage.getItem('fa_mapas') || '{}'); } catch (e) {}
    this.mapas = [...base.map(m => ({ ...m, origen: 'incluido' })), ...Object.entries(propios).map(([id, d]) => ({ id: 'propio:' + id, nombre: d.nombre, descripcion: d.descripcion || 'Mapa creado con el editor.', ancho: d.ancho, alto: d.alto, origen: 'propio', datos: d }))];
  }
  async datosMapa(id) {
    const m = this.mapas.find(x => x.id === id) || this.mapas[0];
    if (m.datos) return m.datos;
    return (await fetch(new URL('../../maps/' + m.archivo, import.meta.url))).json();
  }

  pantalla(...hijos) {
    this.raiz.innerHTML = '';
    const p = h('div', { class: 'pantalla' }, ...hijos);
    this.raiz.append(p);
    this.raiz.scrollTop = 0;
    return p;
  }
  // cabecera: flecha atrás a la izquierda y, si hay paso siguiente, flecha adelante simétrica a la derecha
  cabecera(paso, titulo, atras, adelante) {
    this.btnAdelante = adelante ? h('button', { class: 'btn-atras btn-adelante', onclick: () => { sonido('avanzar'); adelante(); }, title: 'Siguiente' }, '›') : h('span', { class: 'hueco-cabecera' });
    return h('header', { class: 'cabecera' },
      h('button', { class: 'btn-atras', onclick: atras, title: 'Volver' }, '‹'),
      h('img', { class: 'logo-mini logo-cabecera', src: ui('emblema'), alt: titulo, title: titulo }), // sin título: el logo centrado
      this.btnAdelante);
  }

  // ---------------- portada ----------------
  portada() {
    musica('menu');
    const anim = !portadaAnimada; portadaAnimada = true;
    this.pantalla(h('div', { class: 'portada' },
      h('div', { class: 'portada-fondo', style: `background-image:url(${ui('portada')})` }, anim ? video('portada-video', urlActivo('ui/video/portada.mp4'), null, false) : null),
      h('div', { class: 'portada-contenido' },
        anim && ALFA_WEBM ? video('logo logo-video', urlActivo('ui/video/titulo.webm'), null, false) : h('img', { class: 'logo', src: ui('emblema'), alt: 'Fantasy Armies' }),
        h('div', { class: 'menu-principal' },
          h('button', { class: 'btn btn-principal grande', onclick: () => { sonido('jugar'); this.inicioJuego(); } }, 'Jugar'),
          // (editor de mapas retirado por ahora; editor.html sigue en el proyecto)
          h('button', { class: 'btn btn-secundario grande', onclick: () => this.comoJugar() }, 'Cómo se juega')),
        h('div', { class: 'idiomas' }, ...['es', 'en'].map(l => h('button', { class: 'btn-idioma' + (idioma() === l ? ' activo' : ''), onclick: () => { cambiarIdioma(l); this.portada(); } }, l.toUpperCase()))))));
  }

  comoJugar() {
    this.pantalla(this.cabecera(-1, 'Cómo se juega', () => this.portada()),
      h('div', { class: 'texto-ayuda' },
        h('h3', {}, 'La batalla'),
        h('p', {}, 'Configuras tu ejército con un presupuesto de puntos, lo despliegas en tu zona y das órdenes a tus formaciones. Las formaciones se mueven y combaten solas según su postura; tú decides a dónde van, a quién atacan y cómo forman.'),
        h('h3', {}, 'Pausa táctica'),
        h('p', {}, 'Pulsa ', h('kbd', {}, 'Espacio'), ' en cualquier momento para congelar la batalla. En pausa puedes seleccionar unidades, dar y encadenar órdenes (con ', h('kbd', {}, 'Mayús'), '), cambiar formaciones y posturas, y ver las órdenes de todo tu ejército. Al reanudar, se ejecutan. También puedes dar órdenes en directo, sin pausar, y cambiar la velocidad (×0,5 a ×3).'),
        h('h3', {}, 'Controles'),
        h('ul', {},
          h('li', {}, 'Clic izquierdo: seleccionar. Arrastrar: seleccionar varias. Mayús: añadir.'),
          h('li', {}, 'Clic derecho en el suelo: mover. Sobre un enemigo: atacar. Arrastrar con clic derecho: formar en línea con la anchura y orientación que marques.'),
          h('li', {}, 'W A S D, flechas o bordes de pantalla: mover la cámara. Rueda: zoom. Q / E: girar.'),
          h('li', {}, '1–4: formación (línea, bloque, columna, dispersa). X: detener. G: general. H: habilidad del general.')),
        h('h3', {}, 'Claves tácticas'),
        h('ul', {},
          h('li', {}, 'Los ataques por el flanco hacen +30% de daño, y por la retaguardia +60%.'),
          h('li', {}, 'La caballería que llega lanzada carga con mucha más fuerza, pero los lanceros de frente la frenan y la castigan.'),
          h('li', {}, 'La formación dispersa reduce el daño de la artillería y la magia de área.'),
          h('li', {}, 'Las tropas enemigas se ven siempre en todo el mapa.')),
        h('h3', {}, 'El terreno'),
        h('ul', {}, ...REGLAS_TERRENO.map(r => { const t = tr(r), i = t.indexOf(':'); return h('li', {}, h('b', {}, t.slice(0, i)), t.slice(i)); })),
        h('h3', {}, 'Diamantes'),
        h('p', {}, 'Por el campo hay 7 diamantes. La primera tropa que pasa por encima de uno lo gana para su ejército. Se usa una vez: púlsalo en la barra de la izquierda y luego el punto del mapa. Los de ataque dañan al enemigo; los de defensa ayudan a tus tropas.'),
        h('ul', {}, ...GEMAS.map(g => h('li', {}, h('b', {}, g.nombre), ' (', claseGema(g), '): ', g.desc))),
        h('h3', {}, 'Modos de juego'),
        ...MODOS.lista().map(M => h('div', {}, h('h4', {}, M.nombre), h('p', {}, M.descripcion), h('ul', {}, ...M.victoria.map(v => h('li', {}, v))))),
        h('button', { class: 'btn btn-principal', onclick: () => this.portada() }, 'Entendido')));
  }

  // ---------------- 0. crear o unirse ----------------
  inicioJuego() {
    if (this.red) { this.red.cerrar(); this.red = null; }
    this.pantalla(h('div', { class: 'panel-central' },
      h('button', { class: 'btn-atras flotante', onclick: () => this.portada(), title: 'Volver' }, '‹'),
      h('img', { class: 'logo-mini grande', src: ui('emblema'), alt: 'Fantasy Armies' }),
      h('button', { class: 'btn btn-principal grande', onclick: () => { sonido('elegir'); this.elegirTipo(); } }, 'Crear partida'),
      h('button', { class: 'btn btn-principal grande', onclick: () => { sonido('elegir'); this.cfg.tipo = 'invitado'; this.unirse(); } }, 'Unirse')));
  }
  // ¿contra quién? (al crear partida)
  elegirTipo() {
    if (this.red) { this.red.cerrar(); this.red = null; }
    const op = [['ia', 'Bots', 'Lucha contra un ejército dirigido por un bot.'], ['anfitrion', 'Jugadores en línea', 'Comparte un código de sala con tus rivales.']];
    this.pantalla(h('div', { class: 'panel-central' },
      h('button', { class: 'btn-atras flotante', onclick: () => this.inicioJuego(), title: 'Volver' }, '‹'),
      h('h2', { class: 'titulo-central' }, '¿Contra quién?'),
      ...op.map(([id, t]) => h('button', { class: 'btn btn-principal grande', onclick: () => { sonido('elegir'); this.cfg.tipo = id; this.guardar(); this.elegirModo(); } }, t))));
  }

  // ---------------- 1. modo ----------------
  elegirModo() {
    const tarjetas = MODOS.lista().map(M => h('button', { class: 'tarjeta-modo' + (this.cfg.modo === M.id ? ' elegida' : ''),
      onclick: () => { this.cfg.modo = M.id; this.cfg.ejercito = null; this.guardar(); sonido('modo'); this.elegirEjercitos(); } },
      h('img', { src: ui(M.icono) }), h('h3', {}, M.nombre)));
    const M = MODOS.lista();
    const comp = h('table', { class: 'comparativa' },
      h('tr', {}, h('th', {}, 'Característica'), ...M.map(m => h('th', {}, m.nombre))),
      h('tr', {}, h('td', {}, 'Razas disponibles'), ...M.map(() => h('td', {}, '7'))),
      h('tr', {}, h('td', {}, 'Categorías de unidades'), ...M.map(m => h('td', {}, m.categorias))),
      h('tr', {}, h('td', {}, 'Presupuesto base'), ...M.map(() => h('td', {}, '100'))),
      h('tr', {}, h('td', {}, 'General'), ...M.map(m => h('td', {}, m.usaGeneral ? 'Sí' : 'No'))),
      h('tr', {}, h('td', {}, 'Fortaleza'), ...M.map(m => h('td', {}, m.asalto ? 'Sí' : 'No'))),
      h('tr', {}, h('td', {}, 'Duración máxima'), ...M.map(() => h('td', {}, '10 min'))));
    this.pantalla(h('div', { class: 'panel-central' },
      h('button', { class: 'btn-atras flotante', onclick: () => this.elegirTipo(), title: 'Volver' }, '‹'),
      h('h2', { class: 'titulo-central' }, 'Modo de juego'),
      ...MODOS.lista().filter(M => !(M.asalto && this.cfg.tipo === 'local')).map(M => h('div', { class: 'opcion-central' },
        h('button', { class: 'btn btn-principal grande', onclick: () => { this.cfg.modo = M.id; this.cfg.ejercito = null; this.guardar(); sonido('modo'); M.asalto && (this.cfg.tipo === 'ia' || this.cfg.tipo === 'anfitrion') ? this.elegirBando() : this.elegirEjercitos(); } }, M.nombre)))));
  }

  // ---------------- 1b. asalto contra el bot: atacar o defender la fortaleza ----------------
  elegirBando() {
    this.pantalla(h('div', { class: 'panel-central' },
      h('button', { class: 'btn-atras flotante', onclick: () => this.elegirModo(), title: 'Volver' }, '‹'),
      h('h2', { class: 'titulo-central' }, 'Asalto a la fortaleza'),
      ...[['atacar', 'Atacar'], ['defender', 'Defender']].map(([v, t]) => h('button', { class: 'btn btn-principal grande', onclick: () => { this.cfg.bando = v; this.cfg.ejercito = null; this.guardar(); sonido('elegir'); this.elegirEjercitos(); } }, t))));
  }

  // ---------------- 2/3. ejércitos ----------------
  elegirEjercitos() {
    if (!this.cfg.razas[1]) this.cfg.razas[1] = RAZAS.find(r => r.id !== this.cfg.razas[0]).id;
    const M0 = MODOS.clase(this.cfg.modo), varios = this.cfg.tipo === 'ia' && !M0.asalto; // contra varios bots: todos contra todos
    const nRiv = varios ? Math.min(6, Math.max(1, this.cfg.rivales || 1)) : 1;
    for (let e = 2; e <= nRiv; e++) if (!this.cfg.razas[e]) { const usadas = this.cfg.razas.slice(0, e); this.cfg.razas[e] = (RAZAS.find(r => !usadas.includes(r.id)) || RAZAS[e % RAZAS.length]).id; }
    const fila = (equipo, compacta) => h('div', { class: 'fila-razas' + (compacta ? ' compacta' : '') }, ...RAZAS.map(r => {
      const elegida = this.cfg.razas[equipo] === r.id;
      const ocupada = false; // cualquier raza puede enfrentarse a cualquier otra, también a sí misma
      const img = h('img', { class: 'retrato-raza' + (elegida ? ' general' : ''), src: ui(elegida ? 'general_' + r.id : r.estandarte) });
      const b = h('button', { class: 'tarjeta-raza' + (elegida ? ' elegida' : '') + (ocupada ? ' ocupada' : ''), style: `--color:${r.color}`, disabled: ocupada,
        title: ocupada ? 'Ya la ha elegido el otro ejército' : null,
        onmouseenter: () => { img.src = ui('general_' + r.id); img.classList.add('general'); },
        onmouseleave: () => { if (!elegida) { img.src = ui(r.estandarte); img.classList.remove('general'); } },
        onclick: () => { this.cfg.razas[equipo] = r.id; if (equipo === (MODOS.clase(this.cfg.modo).asalto && (this.cfg.tipo === 'ia' || this.cfg.tipo === 'anfitrion') && this.cfg.bando === 'defender' ? 1 : 0)) this.cfg.ejercito = null; this.guardar(); sonido('raza_' + r.id); this.elegirEjercitos(); } },
        img, h('b', {}, r.nombre));
      return b;
    }));
    const M = MODOS.clase(this.cfg.modo);
    const gen = () => null;
    const t = this.cfg.tipo;
    // en el asalto contra el bot puedes asaltar la fortaleza o defenderla
    const conBando = M.asalto && (t === 'ia' || t === 'anfitrion'), defiendes = conBando && this.cfg.bando === 'defender';
    let filaAtacante = [h('h3', { class: 'subtitulo' }, defiendes ? 'Ejército atacante (bot)' : t === 'local' ? 'Ejército del Jugador 1' : 'Tu ejército'), fila(0)];
    const filaRival = t === 'anfitrion' && !M.asalto ? null : [h('h3', { class: 'subtitulo' }, defiendes ? 'Tu fortaleza' : M.asalto ? 'Fortaleza a asaltar' : t === 'local' ? 'Ejército del Jugador 2' : nRiv > 1 ? 'Ejércitos rivales (bots)' : 'Ejército rival (bot)'), fila(1)];
    if (t === 'anfitrion' && defiendes) filaAtacante = []; // en línea, el ejército atacante lo elige tu rival
    if (varios) {
      filaRival.splice(1, 0, h('div', { class: 'segmentos segmentos-iguales num-rivales' }, ...[1, 2, 3, 4, 5, 6].map(n => h('button', { class: n === nRiv ? 'activo' : '',
        onclick: () => { this.cfg.rivales = n; this.guardar(); sonido('elegir'); this.elegirEjercitos(); } }, 'contra ' + n))));
      for (let e = 2; e <= nRiv; e++) filaRival.push(fila(e));
    }
    this.pantalla(this.cabecera(1, 'Elige los ejércitos', () => conBando ? this.elegirBando() : this.elegirModo(), () => this.elegirEscenario()), h('div', { class: 'centrado' },
      ...(defiendes ? [...filaRival, ...filaAtacante] : [...filaAtacante, ...(filaRival || [])]),
      h('div', { class: 'pie centro' }, h('button', { class: 'btn btn-principal', onclick: () => this.elegirEscenario() }, 'Siguiente'))));
  }

  // ---------------- 4–7. escenario y opciones ----------------
  async elegirEscenario() {
    await this.cargarMapas();
    const asalto = MODOS.clase(this.cfg.modo).asalto;
    // en el asalto, el escenario es la fortaleza de la raza elegida; en el resto, los mapas de batalla
    this.mapas = this.mapas.filter(m => asalto ? m.modo === 'ASALTO' && m.raza === this.cfg.razas[1] : !m.modo);
    if (!this.mapas.some(m => m.id === this.cfg.mapa)) this.cfg.mapa = this.mapas[0] && this.mapas[0].id;
    // cada raza tiene su territorio: se propone el de tu ejército (puedes elegir otro)
    const deRaza = !asalto && this.mapas.find(m => m.raza === this.cfg.razas[0]);
    if (deRaza && this.cfg.razaMapa !== this.cfg.razas[0]) { this.cfg.mapa = deRaza.id; this.cfg.razaMapa = this.cfg.razas[0]; this.guardar(); }
    const vista = h('canvas', { class: 'vista-mapa', width: 720, height: 520 });
    const desc = h('p', { class: 'desc-mapa' });
    const pintarVista = async () => {
      const d = await this.datosMapa(this.cfg.mapa);
      const m = Mapa.desdeJSON(d);
      dibujarMapa(vista, m);
    };
    const lista = h('div', { class: 'lista-mapas' }, ...this.mapas.map(m => h('button', { class: 'item-mapa' + (this.cfg.mapa === m.id ? ' elegido' : ''),
      onclick: e => { this.cfg.mapa = m.id; this.guardar(); [...lista.children].forEach(c => c.classList.remove('elegido')); e.currentTarget.classList.add('elegido'); pintarVista(); } },
      h('b', {}, m.nombre), h('small', {}, m.origen === 'propio' ? 'Creado por ti' : `${m.ancho} × ${m.alto} m`))));
    const selector = (titulo, opciones, clave) => h('div', { class: 'opcion' }, h('label', {}, titulo),
      h('div', { class: 'segmentos segmentos-iguales' }, ...opciones.map(([v, t]) => h('button', { class: this.cfg[clave] === v ? 'activo' : '',
        onclick: e => { this.cfg[clave] = v; if (clave === 'presupuesto') this.cfg.ejercito = null; this.guardar(); [...e.currentTarget.parentNode.children].forEach(c => c.classList.remove('activo')); e.currentTarget.classList.add('activo'); } }, t))));
    const mapas = h('div', { class: 'segmentos mapas-escenario' + (this.mapas.length === 1 ? ' solo' : '') }, ...this.mapas.map(m => h('button', { class: this.cfg.mapa === m.id ? 'activo' : '',
      onclick: e => { this.cfg.mapa = m.id; this.guardar(); [...mapas.children].forEach(c => c.classList.remove('activo')); e.currentTarget.classList.add('activo'); pintarVista(); } }, m.nombre)));
    this.pantalla(this.cabecera(2, 'Escenario y opciones', () => this.elegirEjercitos(), () => this.componer()),
      h('div', { class: 'centrado opciones-juego' },
        h('div', { class: 'opcion' }, h('label', {}, 'Escenario'), mapas), h('div', { class: 'marco-mapa' }, vista),
        this.cfg.tipo === 'ia' ? selector('Dificultad del bot', DIFICULTADES.map(d => [d.id, d.nombre]), 'dificultad') : null,
        asalto ? null : selector('Presupuesto de tropas', PRESUPUESTOS.map(p => [p, p + ' puntos']), 'presupuesto'),
        selector('Duración máxima', DURACIONES.map(d => [d.s, d.t]), 'duracion'),
        h('div', { class: 'pie centro' }, h('button', { class: 'btn btn-principal', onclick: () => this.componer() }, 'Siguiente'))));
    pintarVista();
  }

  // ---------------- 8. composición ----------------
  componer(j = 0, opciones = {}) {
    const M = MODOS.clase(this.cfg.modo);
    const defiendes = M.asalto && ((this.cfg.tipo === 'ia' || this.cfg.tipo === 'anfitrion') && this.cfg.bando === 'defender' || this.cfg.tipo === 'invitado' && this.propuesta && this.propuesta.bando === 'atacar'); // compones la guarnición
    const raza = this.cfg.razas[defiendes ? 1 : j], pres = defiendes ? NIVEL_DEFENSOR.defensa : M.asalto ? PUNTOS_ASALTO : this.cfg.presupuesto;
    const clave = j === 0 ? 'ejercito' : 'ejercito2';
    // al empezar a elegir, todo a 0
    if (!this.cfg[clave] || opciones.nuevo || !opciones.conservar) this.cfg[clave] = [];
    const cuenta = {}; for (const x of this.cfg[clave]) cuenta[x.cat] = x.n;
    const barra = h('div', { class: 'barra-puntos' }, h('i'));
    const txt = h('span', { class: 'txt-puntos' });
    const tipo = this.cfg.tipo;
    const sig = opciones.alTerminar ? opciones.alTerminar : tipo === 'local' && j === 0 ? () => this.componer(1) : tipo === 'anfitrion' ? () => this.salaAnfitrion() : () => this.jugar();
    const textoSig = opciones.textoBoton || (tipo === 'local' && j === 0 ? 'Siguiente' : tipo === 'anfitrion' ? 'Crear sala en línea' : '¡A la batalla!');
    const btnSig = h('button', { class: 'btn btn-principal', onclick: () => sig() }, textoSig);
    const refrescar = () => {
      this.cfg[clave] = CATEGORIAS.map(c => ({ cat: c.id, n: cuenta[c.id] || 0 })).filter(x => x.n > 0);
      const coste = costeEjercito(this.cfg[clave]);
      barra.firstChild.style.width = Math.min(100, coste / pres * 100) + '%';
      txt.textContent = tr(`${coste} / ${pres} puntos`);
      btnSig.disabled = !this.cfg[clave].length;
      if (this.btnAdelante) this.btnAdelante.disabled = btnSig.disabled;
      for (const c of CATEGORIAS) {
        const fila = filas[c.id];
        fila.querySelector('.cantidad').textContent = cuenta[c.id] || 0;
        fila.querySelector('.mas').disabled = coste + c.coste > pres;
        fila.querySelector('.menos').disabled = !cuenta[c.id];
      }
      this.guardar();
    };
    const filas = {};
    const lista = h('div', { class: 'lista-tropas' }, ...CATEGORIAS.map(c => {
      const s = stats(raza, c.id);
      const img = h('img', { class: 'mini-tropa retrato', alt: '', src: ui(`mini/mini_${raza}_${c.id}`) });
      const fila = h('div', { class: 'fila-tropa' }, img,
        h('div', { class: 'info-tropa' }, h('b', {}, c.nombre, s.estrella ? h('span', { class: 'estrella-tropa', title: 'Tropa destacada' }, ' ★') : ''),
          h('div', { class: 'stats' }, `${s.n} ${s.n === 1 ? 'integrante' : 'integrantes'} · salud ${R.salud(s.hp)} · ataque ${R.cinco(s.atk)} · defensa ${R.diez(s.def)} · velocidad ${R.diez(s.vel)} · alcance ${R.cinco(s.alc)} m`)),
        h('div', { class: 'coste' }, h('img', { src: ui('ico_monedas') }), c.coste),
        h('div', { class: 'contador' },
          h('button', { class: 'menos', onclick: () => { cuenta[c.id] = Math.max(0, (cuenta[c.id] || 0) - 1); sonido('menos'); refrescar(); } }, '−'),
          h('span', { class: 'cantidad' }, '0'),
          h('button', { class: 'mas', onclick: () => { cuenta[c.id] = (cuenta[c.id] || 0) + 1; sonido('mas'); refrescar(); } }, '+')));
      filas[c.id] = fila; return fila;
    }));
    let general = null;
    if (M.usaGeneral) {
      const g = GENERALES[raza], s = stats(raza, 'general');
      general = h('div', { class: 'fila-tropa general' }, h('img', { class: 'mini-tropa retrato', src: ui(`mini/mini_${raza}_general`) }),
        h('div', { class: 'info-tropa' }, h('b', {}, '★ General — ' + g.nombre),
          h('div', { class: 'stats' }, `salud ${R.salud(s.hp)} · ataque ${R.cinco(s.atk)} · defensa ${R.diez(s.def)} · velocidad ${R.diez(s.vel)} · liderazgo ${s.liderazgo} m · recarga ${s.recarga} s`),
          h('div', { class: 'stats' }, h('i', {}, g.habilidad.nombre))),
        h('div', { class: 'coste' }, 'Gratis'), h('div', { class: 'contador' }, h('span', { class: 'cantidad' }, '1')));
    }
    const atras = opciones.atras || (j === 1 ? () => this.componer(0, { conservar: true }) : () => this.elegirEscenario());
    const titulo = tipo === 'local' ? `Composición · Jugador ${j + 1}` : 'Composición del ejército';
    this.pantalla(this.cabecera(3, titulo, atras, () => sig()),
      h('div', { class: 'cabecera-comp' }, h('img', { src: ui(RAZA[raza].estandarte) }), h('div', {}, h('h3', {}, tr(RAZA[raza].nombre) + ' · ' + tr(M.nombre)), barra, txt),
        h('button', { class: 'btn btn-secundario', onclick: () => { const r = componerEjercito(defiendes ? M.prototype.plantillaEjercito() : M.plantillaAtacante || M.prototype.plantillaEjercito(), pres); for (const c of CATEGORIAS) cuenta[c.id] = 0; for (const x of r) cuenta[x.cat] = x.n; refrescar(); } }, 'Completar'),
        btnSig),
      general, lista);
    refrescar();
  }

  async jugar() {
    sonido('cuerno');
    const datos = await this.datosMapa(this.cfg.mapa);
    const M = MODOS.clase(this.cfg.modo), n = this.cfg.tipo === 'ia' && !M.asalto ? Math.min(6, Math.max(1, this.cfg.rivales || 1)) : 1;
    this.alJugar({ ...this.cfg, razas: this.cfg.razas.slice(0, n + 1), datosMapa: datos });
  }

  // ---------------- en línea ----------------
  async conectar(caja) {
    if (this.red && this.red.abierta) return this.red;
    this.red = new Red();
    try { await this.red.conectar(); return this.red; }
    catch (e) {
      this.red = null;
      const campo = h('input', { class: 'campo-codigo pequeno', placeholder: 'https://tu-servidor.onrender.com', value: localStorage.getItem('fa_servidor') || '' });
      caja.innerHTML = '';
      caja.append(h('p', { class: 'error' }, e.message),
        h('p', { class: 'nota' }, 'Para jugar en línea, el juego tiene que estar abierto desde su servidor (servidor.js) o indicar aquí su dirección:'),
        campo, h('div', { class: 'botones' }, h('button', { class: 'btn btn-secundario', onclick: () => { guardarServidor(campo.value.trim()); this.cfg.tipo === 'invitado' ? this.unirse() : this.salaAnfitrion(); } }, 'Reintentar')));
      return null;
    }
  }
  // sala del anfitrión: hasta 6 jugadores en línea (1 en el asalto) y bots para completar, todos contra todos
  async salaAnfitrion() {
    const caja = h('div', { class: 'caja-sala' }, h('p', {}, 'Conectando con el servidor…'));
    const salir = () => { this.red && this.red.cerrar(); this.red = null; this.componer(0, { conservar: true }); };
    this.pantalla(this.cabecera(3, 'Partida en línea', salir), caja);
    const red = await this.conectar(caja); if (!red) return;
    const M = MODOS.clase(this.cfg.modo), maxInv = M.asalto ? 1 : 6;
    const codigo = await red.crearSala(maxInv);
    const datos = await this.datosMapa(this.cfg.mapa);
    const jug = new Map(); // plaza → { raza, ejercito } (null mientras elige)
    const yoDefiendo = M.asalto && this.cfg.bando === 'defender', razaYo = yoDefiendo ? this.cfg.razas[1] : this.cfg.razas[0];
    const presRival = M.asalto ? (yoDefiendo ? PUNTOS_ASALTO : NIVEL_DEFENSOR.defensa) : this.cfg.presupuesto;
    let bots = M.asalto ? 0 : Math.min(this.cfg.botsEnLinea || 0, maxInv);
    const lista = h('div', { class: 'jugadores-sala' }), segBots = h('div', { class: 'segmentos bots-sala' });
    const btn = h('button', { class: 'btn btn-principal', disabled: true, onclick: () => empezar() }, '¡A la batalla!');
    const estado = h('p', { class: 'estado-sala' });
    const pintar = () => {
      const listos = [...jug.values()].filter(Boolean).length;
      bots = Math.min(bots, maxInv - jug.size);
      red.enviar({ t: 'plazas', n: Math.max(jug.size, maxInv - bots) });
      lista.innerHTML = '';
      lista.append(h('div', { class: 'jugador-sala' }, h('img', { src: ui(RAZA[razaYo].estandarte) }), h('b', {}, tr('Tú')), h('span', {}, RAZA[razaYo].nombre)));
      for (const [p, j] of [...jug].sort((a, b) => a[0] - b[0])) lista.append(h('div', { class: 'jugador-sala' + (j ? '' : ' eligiendo') },
        j ? h('img', { src: ui(RAZA[j.raza].estandarte) }) : h('span', { class: 'hueco' }), h('b', {}, tr('Jugador') + ' ' + (p + 1)), h('span', {}, j ? RAZA[j.raza].nombre : tr('Eligiendo…'))));
      segBots.innerHTML = '';
      if (!M.asalto) segBots.append(h('span', {}, 'Bots'), ...Array.from({ length: maxInv - jug.size + 1 }, (_, n) => h('button', { class: n === bots ? 'activo' : '', onclick: () => { bots = n; this.cfg.botsEnLinea = n; this.guardar(); sonido('elegir'); pintar(); } }, String(n))));
      btn.disabled = !listos;
      estado.textContent = jug.size ? '' : tr('Esperando jugadores…');
    };
    const empezar = () => {
      const listos = [...jug].filter(([, j]) => j).sort((a, b) => a[0] - b[0]);
      if (!listos.length) return;
      let razas = [razaYo, ...listos.map(([, j]) => j.raza)], ejercitos = [this.cfg.ejercito, ...listos.map(([, j]) => j.ejercito)];
      if (yoDefiendo) { razas = razas.reverse(); ejercitos = ejercitos.reverse(); } // en el asalto, el equipo 0 asalta y el 1 guarnece
      const dif = DIFICULTADES.find(d => d.id === this.cfg.dificultad) || DIFICULTADES[1], mapa = bots ? Mapa.desdeJSON(datos) : null;
      for (let k = 0; k < bots; k++) {
        const raza = (RAZAS.find(r => !razas.includes(r.id)) || RAZAS[(razas.length + k) % RAZAS.length]).id;
        razas.push(raza);
        ejercitos.push(ejercitoRival({ plantillaModo: M.prototype.plantillaEjercito(), raza, dificultad: dif.id, mapa, presupuesto: Math.round(this.cfg.presupuesto * dif.presupuesto), rival: this.cfg.ejercito }).ejercito);
      }
      const plazas = Object.fromEntries(listos.map(([p], i) => [p, yoDefiendo ? 0 : i + 1]));
      const cfg = { ...this.cfg, tipo: 'anfitrion', razas, ejercitos, humanos: [0, ...listos.map((_, i) => i + 1)], plazas, equipoAnfitrion: yoDefiendo ? 1 : 0, datosMapa: datos, semilla: (Math.random() * 1e9) | 0 };
      red.enviar({ t: 'cerrarSala' });
      for (const [p, j] of jug) if (!j) red.enviar({ t: 'cancelada', a: p });
      red.off('rival'); red.off('composicion');
      for (const [p, eq] of Object.entries(plazas)) red.enviar({ t: 'inicio', a: +p, cfg: { ...cfg, equipo: eq } });
      sonido('cuerno');
      this.alJugar({ ...cfg, red });
    };
    caja.innerHTML = '';
    caja.classList.add('sala-varios');
    caja.append(h('div', { class: 'fila-codigo' }, h('div', { class: 'codigo-sala' }, codigo),
      h('button', { class: 'btn btn-secundario', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(codigo); } }, 'Copiar código')),
      h('p', { class: 'nota' }, `${tr(M.nombre)} · ${tr(datos.nombre || '')}` + (M.asalto ? ` · ${tr(yoDefiendo ? 'Defender' : 'Atacar')}` : ` · ${this.cfg.presupuesto} ${tr('puntos')}`)), lista, segBots, estado, h('div', { class: 'botones' }, btn));
    pintar();
    red.on('rival', ({ conectado, plaza }) => {
      if (conectado) {
        jug.set(plaza, null); sonido('bandera');
        red.enviar({ t: 'propuesta', a: plaza, modo: this.cfg.modo, presupuesto: presRival, duracion: this.cfg.duracion, razaAnfitrion: razaYo, datosMapa: datos, bando: M.asalto ? this.cfg.bando || 'atacar' : null, razaFortaleza: M.asalto ? this.cfg.razas[1] : null });
      } else jug.delete(plaza);
      pintar();
    });
    red.on('composicion', m => {
      if (!jug.has(m.de)) return;
      const ej = (m.ejercito || []).filter(x => CATEGORIA[x.cat] && x.n > 0);
      if (!RAZA[m.raza] || costeEjercito(ej) > presRival || !ej.length || (M.asalto && !yoDefiendo && m.raza !== this.cfg.razas[1])) return red.enviar({ t: 'rechazo', a: m.de, texto: 'Ejército no válido.' });
      jug.set(m.de, { raza: m.raza, ejercito: ej }); sonido('raza_' + m.raza);
      pintar();
    });
  }
  async unirse() {
    const caja = h('div', { class: 'caja-sala' });
    this.pantalla(this.cabecera(-1, 'Unirse a una partida', () => this.elegirTipo()), caja);
    const campo = h('input', { class: 'campo-codigo', maxlength: 5, placeholder: 'CÓDIGO', autocomplete: 'off' });
    const error = h('p', { class: 'error' });
    const entrar = async () => {
      const codigo = campo.value.trim().toUpperCase(); if (codigo.length < 4) return;
      error.textContent = '';
      const red = await this.conectar(caja); if (!red) return;
      try { await red.unirse(codigo); } catch (e) { error.textContent = e.message; return; }
      caja.innerHTML = ''; caja.append(h('p', { class: 'estado-sala' }, 'Conectado. Esperando la configuración de la partida…'));
      red.on('propuesta', p => {
        this.cfg.modo = p.modo; this.cfg.presupuesto = p.presupuesto; this.cfg.duracion = p.duracion; this.cfg.razas[0] = this.cfg.razas[0] || 'orcos';
        this.propuesta = p;
        this.razaInvitado(p);
      });
      red.on('inicio', m => { for (const t of ['propuesta', 'inicio', 'rechazo', 'rival', 'error', 'unido', 'cancelada']) red.off(t); sonido('cuerno'); this.alJugar({ ...m.cfg, tipo: 'invitado', red }); });
      red.on('cancelada', () => { this.red && this.red.cerrar(); this.red = null; this.pantalla(this.cabecera(-1, 'Partida cancelada', () => this.elegirTipo()), h('p', {}, 'La batalla ha empezado sin ti.')); });
      red.on('rechazo', m => this.razaInvitado(this.propuesta, m.texto));
      red.on('rival', ({ conectado, plaza }) => { if (!conectado && !plaza) { this.red && this.red.cerrar(); this.red = null; this.pantalla(this.cabecera(-1, 'Partida cancelada', () => this.elegirTipo()), h('p', {}, 'El anfitrión ha cerrado la sala.')); } });
    };
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') entrar(); });
    caja.append(h('p', {}, 'Escribe el código de sala que te ha dado tu rival:'), campo, error, h('div', { class: 'botones' }, h('button', { class: 'btn btn-principal', onclick: entrar }, 'Unirse')));
    campo.focus();
  }
  razaInvitado(p, aviso) {
    const M = MODOS.clase(p.modo);
    this.pantalla(this.cabecera(1, 'Elige tu ejército', () => this.elegirTipo()),
      h('p', { class: 'nota' }, `${tr('Modo')}: ${tr(M.nombre)} · ${tr('Escenario')}: ${tr(p.datosMapa.nombre)} · ${p.presupuesto} ${tr('puntos')} · ${tr(RAZA[p.razaAnfitrion].nombre)}`),
      aviso ? h('p', { class: 'error' }, aviso) : null,
      M.asalto ? h('h3', { class: 'subtitulo' }, p.bando === 'atacar' ? 'Tu fortaleza' : 'Tu ejército') : null,
      h('div', { class: 'fila-razas' }, ...RAZAS.filter(r => !(M.asalto && p.bando === 'atacar') || r.id === p.razaFortaleza).map(r => h('button', { class: 'tarjeta-raza', style: `--color:${r.color}`, // en el asalto, si te toca defender, la fortaleza ya está elegida
        onclick: () => {
          this.cfg.razas[1] = r.id; sonido('raza_' + r.id);
          this.componer(1, { nuevo: true, atras: () => this.razaInvitado(p), textoBoton: 'Listo', alTerminar: () => {
            this.red.enviar({ t: 'composicion', raza: r.id, ejercito: this.cfg.ejercito2 });
            this.pantalla(this.cabecera(3, 'Partida en línea', () => { this.red && this.red.cerrar(); this.red = null; this.inicioJuego(); }), h('div', { class: 'caja-sala' }, h('p', { class: 'estado-sala' }, 'Esperando al anfitrión…')));
          } });
        } }, h('img', { class: 'retrato-raza', src: ui('general_' + r.id) }), h('b', {}, r.nombre)))));
  }
}

// Vista previa de un mapa en un lienzo.
export function dibujarMapa(lienzo, m) {
  // Miniatura con la estética del juego: terreno triangulado (low-poly) sombreado por el relieve,
  // con las proporciones del mapa (sin franjas a los lados) y sin marco.
  const ancho = lienzo.width;
  lienzo.height = Math.round(ancho * m.alto / m.ancho);
  const x = lienzo.getContext('2d'), w = lienzo.width, hh = lienzo.height, esc = w / m.ancho, k = w / 360;
  const tono = m.tono || 'normal';
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const base = SUELOS.map(s => hex(s.color));
  const colorSuelo = t => {
    let c = base[t] || base[0];
    if (t === 7 && m.agua === 'lila') return [190, 128, 196]; // lago lila
    if (t === 7 || t === 8) return c;
    const l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11);
    if (tono === 'ceniza') return [l * 0.42 + 34, l * 0.42 + 34, l * 0.45 + 40]; // suelo de ceniza gris oscuro
    if (tono === 'volcanico') return [l * 0.55 + 18, l * 0.22 + 6, l * 0.16 + 4];
    if (tono === 'piedra') return [l * 0.86, l * 0.87, l * 0.92];
    if (tono === 'nieve') return t === 4 || t === 5 ? [l * 0.8, l * 0.84, l * 0.92] : [214, 224, 238];
    if (tono === 'arena' && t <= 1) return [l * 1.25, l * 1.05, l * 0.78];
    if (tono === 'selva' && t <= 1) return [c[0] * 0.28, c[1] * 0.45, c[2] * 0.27];
    if (tono === 'bosque' && t <= 1) return [c[0] * 0.72, c[1] * 0.88, c[2] * 0.66];
    if (tono === 'otono' && t <= 1) { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return [l * 1.4, l * 0.9, l * 0.45]; }
    return c;
  };
  const paso = 4; // metros por cuadro (dos triángulos)
  const nx = Math.ceil(m.ancho / paso), nz = Math.ceil(m.alto / paso);
  const alt = (px, pz) => m.altura(Math.min(px, m.ancho), Math.min(pz, m.alto));
  const suelo = (px, pz) => { const [i, j] = m.celdaDe(Math.min(px, m.ancho - 0.01), Math.min(pz, m.alto - 0.01)); return m.suelo[j * m.gw + i]; };
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  // árboles y rocas: tiñen los mismos triángulos del terreno que cubren (misma estética facetada)
  const cubre = [];
  for (const o of m.objetos) {
    const def = OBJETO[o.t] || {}, arbol = /^arbol|casa_arbol|planta_palmera/.test(o.t), roca = /roca|ruina|muro|esquina|arco|columnata|piedra/.test(o.t), cristal = /^cristal/.test(o.t);
    if (!arbol && !roca && !cristal && !/casa|edificio|monticulo/.test(o.t)) continue;
    const r = (def.ancho ? def.ancho / 2 : arbol ? 3 : cristal ? 0.9 : Math.max(1.6, (def.bloqueo || 1.5) + 0.6)) * (o.s || 1);
    cubre.push({ x: o.x, z: o.z, r, tipo: arbol ? 'arbol' : cristal ? 'cristal' : 'roca' });
  }
  const colObj = { arbol: tono === 'selva' ? [30, 62, 24] : tono === 'otono' ? [176, 92, 30] : tono === 'bosque' ? [52, 92, 34] : tono === 'volcanico' ? [70, 48, 30] : [72, 118, 40],
    cristal: [150, 104, 176],
    roca: tono === 'ceniza' ? [52, 50, 58] : tono === 'volcanico' ? [104, 60, 44] : tono === 'piedra' || tono === 'nieve' ? [150, 152, 160] : [196, 178, 146] };
  const objetoEn = (px, pz) => { for (const c of cubre) if ((px - c.x) ** 2 + (pz - c.z) ** 2 < c.r * c.r) return c.tipo; return null; };
  const L = [-0.55, 0.75, -0.45], nl = Math.hypot(...L);
  const tri = (a, b, c) => {
    // normal de la cara con la altura exagerada para que se lean las facetas
    const ux = b[0] - a[0], uy = (b[1] - a[1]) * 2.2, uz = b[2] - a[2], vx = c[0] - a[0], vy = (c[1] - a[1]) * 2.2, vz = c[2] - a[2];
    let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; if (n[1] < 0) n = n.map(q => -q);
    const ln = Math.hypot(...n) || 1, luz = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / ln / nl);
    const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3, t = suelo(cx, cz);
    const ob = t === 7 || t === 8 ? null : objetoEn(cx, cz);
    const col = ob ? colObj[ob] : colorSuelo(t), f = (ob ? 0.55 + 0.75 * luz * (0.6 + rnd() * 0.8) : 0.62 + 0.5 * luz) * (0.95 + rnd() * 0.1);
    x.fillStyle = `rgb(${Math.min(255, col[0] * f) | 0},${Math.min(255, col[1] * f) | 0},${Math.min(255, col[2] * f) | 0})`;
    x.beginPath(); x.moveTo(a[0] * esc, a[2] * esc); x.lineTo(b[0] * esc, b[2] * esc); x.lineTo(c[0] * esc, c[2] * esc); x.closePath();
    x.fill(); x.strokeStyle = x.fillStyle; x.lineWidth = 0.6; x.stroke(); // sin rendijas entre triángulos
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const P = (a, b) => { const px = Math.min(a * paso, m.ancho), pz = Math.min(b * paso, m.alto); return [px, alt(px, pz), pz]; };
    const A = P(i, j), B = P(i + 1, j), C = P(i, j + 1), D = P(i + 1, j + 1);
    if ((i + j) % 2) { tri(A, C, B); tri(B, C, D); } else { tri(A, C, D); tri(A, D, B); }
  }
  const F = m.fortaleza;
  if (F) {
    const piedra = '#cfc4ae', sombra = 'rgba(0,0,0,0.45)';
    x.lineCap = 'butt';
    for (const [col, dx] of [[sombra, 1.2], [piedra, 0]]) {
      x.strokeStyle = col; x.lineWidth = F.grosor * esc;
      for (const e of F.muros) { x.beginPath(); x.moveTo((e.x1 + dx) * esc, (e.z1 + dx) * esc); x.lineTo((e.x2 + dx) * esc, (e.z2 + dx) * esc); x.stroke(); }
      x.fillStyle = col;
      for (const t of F.torres) { x.beginPath(); x.arc((t.x + dx) * esc, (t.z + dx) * esc, t.r * esc, 0, Math.PI * 2); x.fill(); }
      const H = F.homenaje; x.fillRect((H.x - H.w / 2 + dx) * esc, (H.z - H.d / 2 + dx) * esc, H.w * esc, H.d * esc);
    }
    x.fillStyle = '#6b4a2a';
    for (const p of F.puertas) { const w = p.ancho * esc, g = F.grosor * esc * 1.1; x.save(); x.translate(p.x * esc, p.z * esc); x.rotate(p.a); x.fillRect(-w / 2, -g / 2, w, g); x.restore(); }
    x.strokeStyle = '#d9b26a'; x.lineWidth = 2 * k; x.setLineDash([5 * k, 4 * k]);
    x.beginPath(); x.arc(F.plaza.x * esc, F.plaza.z * esc, F.plaza.r * esc, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
  }
}
