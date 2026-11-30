// Menús: portada, selección de modo, configuración de la partida y composición del ejército.
import { RAZAS, RAZA, CATEGORIAS, CATEGORIA, GENERALES, DIFICULTADES, DURACIONES, PRESUPUESTOS, SUELOS, stats, modeloDe } from '../datos.js';
import { MODOS } from '../modos/registro.js';
import { urlActivo, miniatura } from '../activos.js';
import { componerEjercito, costeEjercito } from '../partida.js';
import { Mapa } from '../mapa.js';
import { sonido } from './audio.js';

const ui = n => urlActivo(`ui/${n}.webp`);
const h = (tag, attrs = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of hijos.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};

export const CONFIG_DEFECTO = { modo: 'TOTAL_ANNIHILATION', razas: ['humanos', 'orcos'], mapa: 'reino', dificultad: 'normal', presupuesto: 100, duracion: 600, ejercito: null };

export class Menu {
  constructor(raiz, alJugar) {
    this.raiz = raiz; this.alJugar = alJugar;
    let guardada = null; try { guardada = JSON.parse(localStorage.getItem('fa_config')); } catch (e) {}
    this.cfg = { ...CONFIG_DEFECTO, ...(guardada || {}) };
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
  cabecera(paso, titulo, atras) {
    const pasos = ['Modo', 'Ejércitos', 'Escenario', 'Composición'];
    return h('header', { class: 'cabecera' },
      h('button', { class: 'btn-atras', onclick: atras, title: 'Volver' }, '‹'),
      h('img', { class: 'logo-mini', src: ui('emblema'), alt: 'Fantasy Armies' }),
      h('h2', {}, titulo),
      h('ol', { class: 'pasos' }, ...pasos.map((t, k) => h('li', { class: k === paso ? 'actual' : k < paso ? 'hecho' : '' }, t))));
  }

  // ---------------- portada ----------------
  portada() {
    this.pantalla(h('div', { class: 'portada' },
      h('div', { class: 'portada-fondo', style: `background-image:url(${ui('portada')})` }),
      h('div', { class: 'portada-contenido' },
        h('img', { class: 'logo', src: ui('emblema'), alt: 'Fantasy Armies' }),
        h('p', { class: 'lema' }, 'Siete razas · ocho tipos de tropa · tres formas de ganar'),
        h('div', { class: 'menu-principal' },
          h('button', { class: 'btn btn-principal grande', onclick: () => { sonido('clic'); this.elegirModo(); } }, 'Jugar'),
          h('a', { class: 'btn btn-secundario grande', href: 'editor.html' }, 'Editor de mapas'),
          h('button', { class: 'btn btn-secundario grande', onclick: () => this.comoJugar() }, 'Cómo se juega')),
        h('p', { class: 'creditos' }, h('a', { href: '../' }, '← Volver a la posada')))));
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
          h('li', {}, 'Desde una posición elevada se golpea más fuerte y se dispara más lejos.'),
          h('li', {}, 'En el bosque las tropas se ocultan (solo se ven de cerca) y esquivan parte de los proyectiles. Los caminos aceleran la marcha; el pantano la frena; el agua profunda no se puede cruzar salvo por puentes.'),
          h('li', {}, 'La formación dispersa reduce el daño de la artillería y la magia de área.'),
          h('li', {}, 'Solo ves a los enemigos que están cerca de tus tropas: aprovecha los bosques para emboscar.')),
        h('h3', {}, 'Modos de juego'),
        ...MODOS.lista().map(M => h('div', {}, h('h4', {}, M.nombre), h('p', {}, M.descripcion), h('ul', {}, ...M.victoria.map(v => h('li', {}, v))))),
        h('button', { class: 'btn btn-principal', onclick: () => this.portada() }, 'Entendido')));
  }

  // ---------------- 1. modo ----------------
  elegirModo() {
    const tarjetas = MODOS.lista().map(M => h('button', { class: 'tarjeta-modo' + (this.cfg.modo === M.id ? ' elegida' : ''),
      onclick: () => { this.cfg.modo = M.id; this.cfg.ejercito = null; this.guardar(); sonido('clic'); this.elegirEjercitos(); } },
      h('img', { src: ui(M.icono) }), h('h3', {}, M.nombre), h('small', { class: 'ingles' }, M.nombreIngles),
      h('p', {}, M.descripcion), h('p', { class: 'resumen' }, M.resumen),
      h('ul', {}, ...M.victoria.map(v => h('li', {}, v)))));
    const M = MODOS.lista();
    const comp = h('table', { class: 'comparativa' },
      h('tr', {}, h('th', {}, 'Característica'), ...M.map(m => h('th', {}, m.nombre))),
      h('tr', {}, h('td', {}, 'Razas disponibles'), ...M.map(() => h('td', {}, '7'))),
      h('tr', {}, h('td', {}, 'Categorías de unidades'), ...M.map(m => h('td', {}, m.categorias))),
      h('tr', {}, h('td', {}, 'Presupuesto base'), ...M.map(() => h('td', {}, '100'))),
      h('tr', {}, h('td', {}, 'General'), ...M.map(m => h('td', {}, m.usaGeneral ? 'Sí' : 'No'))),
      h('tr', {}, h('td', {}, 'Bandera'), ...M.map(m => h('td', {}, m.usaBandera ? 'Sí' : 'No'))),
      h('tr', {}, h('td', {}, 'Base estratégica'), ...M.map(m => h('td', {}, m.usaBase ? 'Sí' : 'No'))),
      h('tr', {}, h('td', {}, 'Duración máxima'), ...M.map(() => h('td', {}, '10 min'))));
    this.pantalla(this.cabecera(0, 'Elige el modo de juego', () => this.portada()), h('div', { class: 'rejilla-modos' }, ...tarjetas), h('details', { class: 'detalles-comp' }, h('summary', {}, 'Comparativa de los tres modos'), comp));
  }

  // ---------------- 2/3. ejércitos ----------------
  elegirEjercitos() {
    const fila = (equipo) => h('div', { class: 'fila-razas' }, ...RAZAS.map(r => {
      const b = h('button', { class: 'tarjeta-raza' + (this.cfg.razas[equipo] === r.id ? ' elegida' : ''), style: `--color:${r.color}`,
        onclick: () => { this.cfg.razas[equipo] = r.id; if (equipo === 0) this.cfg.ejercito = null; this.guardar(); sonido('clic'); this.elegirEjercitos(); } },
        h('img', { src: ui(r.estandarte) }), h('b', {}, r.nombre), h('small', {}, r.desc));
      return b;
    }));
    const M = MODOS.clase(this.cfg.modo);
    const gen = r => M.usaGeneral ? h('div', { class: 'aviso-general' }, h('img', { src: ui('general_' + r) }), h('div', {}, h('b', {}, GENERALES[r].nombre), h('br'), h('i', {}, GENERALES[r].habilidad.nombre), ': ', GENERALES[r].habilidad.desc)) : null;
    this.pantalla(this.cabecera(1, 'Elige los ejércitos', () => this.elegirModo()),
      h('h3', { class: 'subtitulo' }, 'Tu ejército'), fila(0), gen(this.cfg.razas[0]),
      h('h3', { class: 'subtitulo' }, 'Ejército rival (inteligencia artificial)'), fila(1), gen(this.cfg.razas[1]),
      h('div', { class: 'pie' }, h('button', { class: 'btn btn-principal', onclick: () => this.elegirEscenario() }, 'Siguiente: escenario ›')));
  }

  // ---------------- 4–7. escenario y opciones ----------------
  async elegirEscenario() {
    await this.cargarMapas();
    if (!this.mapas.some(m => m.id === this.cfg.mapa)) this.cfg.mapa = this.mapas[0] && this.mapas[0].id;
    const vista = h('canvas', { class: 'vista-mapa', width: 360, height: 260 });
    const desc = h('p', { class: 'desc-mapa' });
    const pintarVista = async () => {
      const d = await this.datosMapa(this.cfg.mapa);
      const m = Mapa.desdeJSON(d);
      dibujarMapa(vista, m);
      desc.textContent = `${m.descripcion || ''} (${m.ancho} × ${m.alto} m)`;
    };
    const lista = h('div', { class: 'lista-mapas' }, ...this.mapas.map(m => h('button', { class: 'item-mapa' + (this.cfg.mapa === m.id ? ' elegido' : ''),
      onclick: e => { this.cfg.mapa = m.id; this.guardar(); [...lista.children].forEach(c => c.classList.remove('elegido')); e.currentTarget.classList.add('elegido'); pintarVista(); } },
      h('b', {}, m.nombre), h('small', {}, m.origen === 'propio' ? 'Creado por ti' : `${m.ancho} × ${m.alto} m`))));
    const selector = (titulo, opciones, clave) => h('div', { class: 'opcion' }, h('label', {}, titulo),
      h('div', { class: 'segmentos' }, ...opciones.map(([v, t]) => h('button', { class: this.cfg[clave] === v ? 'activo' : '',
        onclick: e => { this.cfg[clave] = v; if (clave === 'presupuesto') this.cfg.ejercito = null; this.guardar(); [...e.currentTarget.parentNode.children].forEach(c => c.classList.remove('activo')); e.currentTarget.classList.add('activo'); } }, t))));
    this.pantalla(this.cabecera(2, 'Escenario y opciones', () => this.elegirEjercitos()),
      h('div', { class: 'dos-columnas' },
        h('div', {}, h('h3', { class: 'subtitulo' }, 'Escenario'), lista, h('p', { class: 'nota' }, 'Puedes crear tus propios escenarios con el ', h('a', { href: 'editor.html' }, 'editor de mapas'), '.')),
        h('div', {}, vista, desc,
          selector('Dificultad de la IA', DIFICULTADES.map(d => [d.id, d.nombre]), 'dificultad'),
          selector('Presupuesto de tropas', PRESUPUESTOS.map(p => [p, p + ' puntos']), 'presupuesto'),
          selector('Duración máxima', DURACIONES.map(d => [d.s, d.t]), 'duracion'),
          h('p', { class: 'nota' }, '1 jugador contra la IA'))),
      h('div', { class: 'pie' }, h('button', { class: 'btn btn-principal', onclick: () => this.componer() }, 'Siguiente: composición ›')));
    pintarVista();
  }

  // ---------------- 8. composición ----------------
  componer() {
    const M = MODOS.clase(this.cfg.modo);
    const raza = this.cfg.razas[0], pres = this.cfg.presupuesto;
    if (!this.cfg.ejercito) this.cfg.ejercito = componerEjercito(M.prototype.plantillaEjercito(), pres);
    const cuenta = {}; for (const x of this.cfg.ejercito) cuenta[x.cat] = x.n;
    const barra = h('div', { class: 'barra-puntos' }, h('i'));
    const txt = h('span', { class: 'txt-puntos' });
    const btnSig = h('button', { class: 'btn btn-principal', onclick: () => this.jugar() }, '¡Al campo de batalla! ›');
    const refrescar = () => {
      this.cfg.ejercito = CATEGORIAS.map(c => ({ cat: c.id, n: cuenta[c.id] || 0 })).filter(x => x.n > 0);
      const coste = costeEjercito(this.cfg.ejercito);
      barra.firstChild.style.width = Math.min(100, coste / pres * 100) + '%';
      txt.textContent = `${coste} / ${pres} puntos`;
      btnSig.disabled = !this.cfg.ejercito.length;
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
      const img = h('img', { class: 'mini-tropa', alt: '' });
      miniatura(modeloDe(raza, c.id)).then(u => img.src = u).catch(() => {});
      const fila = h('div', { class: 'fila-tropa' }, img,
        h('div', { class: 'info-tropa' }, h('b', {}, c.nombre), h('small', {}, c.desc),
          h('div', { class: 'stats' }, `${s.n} integrantes · salud ${s.hp} · ataque ${s.atk.toFixed(0)} · defensa ${s.def.toFixed(0)} · velocidad ${s.vel.toFixed(1)} · alcance ${s.alc.toFixed(0)} m`)),
        h('div', { class: 'coste' }, h('img', { src: ui('ico_monedas') }), c.coste),
        h('div', { class: 'contador' },
          h('button', { class: 'menos', onclick: () => { cuenta[c.id] = Math.max(0, (cuenta[c.id] || 0) - 1); sonido('clic'); refrescar(); } }, '−'),
          h('span', { class: 'cantidad' }, '0'),
          h('button', { class: 'mas', onclick: () => { cuenta[c.id] = (cuenta[c.id] || 0) + 1; sonido('clic'); refrescar(); } }, '+')));
      filas[c.id] = fila; return fila;
    }));
    let general = null;
    if (M.usaGeneral) {
      const g = GENERALES[raza], s = stats(raza, 'general');
      general = h('div', { class: 'fila-tropa general' }, h('img', { class: 'mini-tropa retrato', src: ui('general_' + raza) }),
        h('div', { class: 'info-tropa' }, h('b', {}, '★ General — ' + g.nombre), h('small', {}, 'Obligatorio y gratuito. Si muere, pierdes la partida.'),
          h('div', { class: 'stats' }, `salud ${s.hp} · ataque ${s.atk.toFixed(0)} · defensa ${s.def.toFixed(0)} · velocidad ${s.vel.toFixed(1)} · liderazgo ${s.liderazgo} m · recarga ${s.recarga} s`),
          h('div', { class: 'stats' }, h('i', {}, g.habilidad.nombre), ': ', g.habilidad.desc)),
        h('div', { class: 'coste' }, 'Gratis'), h('div', { class: 'contador' }, h('span', { class: 'cantidad' }, '1')));
    }
    this.pantalla(this.cabecera(3, 'Composición del ejército', () => this.elegirEscenario()),
      h('div', { class: 'cabecera-comp' }, h('img', { src: ui(RAZA[raza].estandarte) }), h('div', {}, h('h3', {}, RAZA[raza].nombre + ' · ' + M.nombre), barra, txt),
        h('button', { class: 'btn btn-secundario', onclick: () => { const r = componerEjercito(M.prototype.plantillaEjercito(), pres); for (const c of CATEGORIAS) cuenta[c.id] = 0; for (const x of r) cuenta[x.cat] = x.n; refrescar(); } }, 'Composición recomendada'),
        h('button', { class: 'btn btn-secundario', onclick: () => { for (const c of CATEGORIAS) cuenta[c.id] = 0; refrescar(); } }, 'Vaciar')),
      general, lista,
      h('div', { class: 'pie' }, h('span', { class: 'nota' }, 'Después podrás colocar tus tropas en tu zona de despliegue.'), btnSig));
    refrescar();
  }

  async jugar() {
    sonido('cuerno');
    const datos = await this.datosMapa(this.cfg.mapa);
    this.alJugar({ ...this.cfg, datosMapa: datos });
  }
}

// Vista previa de un mapa en un lienzo.
export function dibujarMapa(lienzo, m) {
  const x = lienzo.getContext('2d'), w = lienzo.width, hh = lienzo.height;
  const esc = Math.min(w / m.ancho, hh / m.alto), ox = (w - m.ancho * esc) / 2, oy = (hh - m.alto * esc) / 2;
  x.fillStyle = '#1a140e'; x.fillRect(0, 0, w, hh);
  const cols = SUELOS.map(s => s.color);
  for (let j = 0; j < m.gh; j++) for (let i = 0; i < m.gw; i++) {
    const t = m.suelo[j * m.gw + i], hgt = m.alturas[m.idxV(i, j)];
    x.fillStyle = cols[t]; x.globalAlpha = 1; x.fillRect(ox + i * 2 * esc, oy + j * 2 * esc, 2 * esc + 0.6, 2 * esc + 0.6);
    if (hgt > 0) { x.fillStyle = `rgba(255,255,255,${Math.min(0.3, hgt * 0.04)})`; x.fillRect(ox + i * 2 * esc, oy + j * 2 * esc, 2 * esc + 0.6, 2 * esc + 0.6); }
    else if (hgt < 0) { x.fillStyle = `rgba(0,0,0,${Math.min(0.3, -hgt * 0.05)})`; x.fillRect(ox + i * 2 * esc, oy + j * 2 * esc, 2 * esc + 0.6, 2 * esc + 0.6); }
  }
  x.fillStyle = 'rgba(15,25,8,0.6)';
  for (const o of m.objetos) { x.beginPath(); x.arc(ox + o.x * esc, oy + o.z * esc, Math.max(1.2, 1.6 * (o.s || 1) * esc), 0, 7); x.fill(); }
  const z = m.zonas;
  [['#4aa3ff', 0], ['#ff4a3d', 1]].forEach(([c, e]) => {
    const d = z.despliegue[e]; x.strokeStyle = c; x.lineWidth = 2; x.strokeRect(ox + d.x * esc, oy + d.z * esc, d.w * esc, d.h * esc);
    const b = z.base[e]; x.fillStyle = c; x.beginPath(); x.arc(ox + b.x * esc, oy + b.z * esc, 4, 0, 7); x.fill();
  });
}
