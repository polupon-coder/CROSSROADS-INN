import { subirMapasPropios } from '../nube.js';
// EDITOR DE MAPAS de FANTASY ARMIES.
// Relieve (subir, bajar, allanar, suavizar), suelos, objetos (los modelos 3D del juego),
// zonas de despliegue y bases. Guarda en el navegador, exporta/importa JSON y permite probar el mapa.
import { tr, idioma, cambiarIdioma } from '../i18n.js';
import * as THREE from 'three';
import { Mapa, CELDA } from '../mapa.js';
import { SUELOS, OBJETOS, OBJETO } from '../datos.js';
import { Escena } from '../render/escena.js';
import { CamaraRTS } from '../ui/camara.js';
import { urlActivo, miniatura } from '../activos.js';

const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : (k === 'title' || k === 'placeholder' ? tr(v) : v)); }
  for (const c of hijos.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(tr(c)));
  return e;
};
const leerPropios = () => { try { return JSON.parse(localStorage.getItem('fa_mapas') || '{}'); } catch (e) { return {}; } };
const slug = t => (t || 'mapa').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mapa';

const HERRAMIENTAS = [
  { id: 'subir', nombre: '▲ Subir', grupo: 'relieve' }, { id: 'bajar', nombre: '▼ Bajar', grupo: 'relieve' }, { id: 'allanar', nombre: '▬ Allanar', grupo: 'relieve' },
  { id: 'suavizar', nombre: '≈ Suavizar', grupo: 'relieve' }, { id: 'pintar', nombre: '🖌 Suelo', grupo: 'suelo' }, { id: 'objeto', nombre: '🌲 Colocar', grupo: 'objetos' },
  { id: 'seleccionar', nombre: '✋ Editar obj.', grupo: 'objetos' }, { id: 'borrarObj', nombre: '✖ Borrar obj.', grupo: 'objetos' }, { id: 'zona', nombre: '⚑ Zonas', grupo: 'zonas' },
];

class Editor {
  constructor() {
    this.herr = 'subir'; this.suelo = 0; this.radio = 8; this.fuerza = 0.5; this.objTipo = 'arbol_normal_01';
    this.objEscala = 1; this.objAzar = true; this.zonaTipo = 'despliegue0';
    this.deshacer = [];
    this.seleccionado = null;
    this.construirPanel();
    this.conectarBarra();
    let inicial = null;
    try { inicial = JSON.parse(sessionStorage.getItem('fa_editor_actual')); } catch (e) {}
    if (inicial) this.cargar(Mapa.desdeJSON(inicial)); else this.cargarIncluido('reino');
  }

  async cargarIncluido(id) {
    const d = await (await fetch(new URL(`../../maps/${id}.json`, import.meta.url))).json();
    this.cargar(Mapa.desdeJSON(d));
  }

  cargar(mapa) {
    this.mapa = mapa; mapa.calcularBloqueo();
    $('#ed-nombre').value = mapa.nombre;
    if (this.selTono) this.selTono.value = mapa.tono || 'normal';
    if (this.selAgua) this.selAgua.value = mapa.agua || '';
    if (this.selHora) this.selHora.value = mapa.hora || ''; if (this.selTiempo) this.selTiempo.value = mapa.tiempo || '';
    if (this.selContraste) this.selContraste.value = mapa.contraste ?? 1;
    if (this.chkPuentes) this.chkPuentes.checked = !!mapa.puentesPropios;
    if (this.escena) { cancelAnimationFrame(this.raf); this.escena.renderer.dispose(); $('#ed-vista').innerHTML = ''; }
    this.escena = new Escena($('#ed-vista'), mapa);
    this.escena.escena.fog.near = 2000; this.escena.escena.fog.far = 4000;
    this.escena.cargar();
    this.cam = new CamaraRTS(this.escena.camara, this.escena.lienzo, mapa);
    this.cam.bordes = false; this.cam.centrarEn(mapa.ancho / 2, mapa.alto / 2); this.cam.dist = mapa.ancho * 2.4; this.cam.yaw = 0;
    this.cam.max = 900;
    this.capas = new THREE.Group(); this.escena.escena.add(this.capas);
    this.pincel = null;
    this.conectarRaton();
    this.dibujarZonas();
    this.marcarLimite();
    this.seleccionado = null; this.panelSeleccion();
    this.textoEstado();
    let ultimo = performance.now();
    const bucle = () => {
      const t = performance.now(), dt = Math.min(0.1, (t - ultimo) / 1000); ultimo = t;
      this.cam.actualizar(dt);
      if (this.pulsado) this.aplicarPincel(dt);
      this.escena.actualizar(dt, {});
      this.raf = requestAnimationFrame(bucle);
    };
    bucle();
  }

  // ---------------- panel ----------------
  construirPanel() {
    const p = $('#ed-panel'); p.innerHTML = '';
    p.append(h('h3', {}, 'Herramienta'), h('div', { class: 'ed-herramientas' }, ...HERRAMIENTAS.map(t => h('button', { 'data-h': t.id, class: this.herr === t.id ? 'activo' : '', onclick: () => this.elegirHerr(t.id) }, t.nombre))));
    const desl = (et, min, max, paso, clave, fmt = v => v) => {
      const val = h('span', {}, fmt(this[clave]));
      const r = h('input', { type: 'range', min, max, step: paso, value: this[clave], oninput: e => { this[clave] = +e.target.value; val.textContent = fmt(this[clave]); this.actualizarPincel(); } });
      return h('label', { class: 'ed-deslizador' }, et, r, val);
    };
    p.append(h('h3', {}, 'Pincel'), desl('Tamaño', 2, 40, 1, 'radio', v => v + ' m'), desl('Intensidad', 0.1, 2, 0.1, 'fuerza'));
    this.panelHerr = h('div'); p.append(this.panelHerr);
    this.panelSel = h('div'); p.append(this.panelSel);
    p.append(h('h3', {}, 'Escenario'),
      h('label', { class: 'ed-deslizador' }, 'Descripción'), this.desc = h('textarea', { oninput: e => { this.mapa.descripcion = e.target.value; } }),
      h('label', { class: 'ed-deslizador' }, 'Terreno', this.selTono = h('select', { onchange: e => { this.mapa.tono = e.target.value; this.apilar(); this.cargar(Mapa.desdeJSON(this.mapa.aJSON())); } },
        h('option', { value: 'normal' }, 'Verde'), h('option', { value: 'bosque' }, 'Bosque'), h('option', { value: 'selva' }, 'Selva'), h('option', { value: 'otono' }, 'Otoño'), h('option', { value: 'arena' }, 'Arena'),
        h('option', { value: 'piedra' }, 'Piedra'), h('option', { value: 'nieve' }, 'Nieve'), h('option', { value: 'volcanico' }, 'Volcánico (lava)'), h('option', { value: 'ceniza' }, 'Ceniza (suelo negro)')), h('span')),
      h('label', { class: 'ed-deslizador' }, 'Agua', this.selAgua = h('select', { onchange: e => { this.mapa.agua = e.target.value || null; this.apilar(); this.cargar(Mapa.desdeJSON(this.mapa.aJSON())); } },
        h('option', { value: '' }, 'Azul'), h('option', { value: 'lila' }, 'Lila')), h('span')),
      h('label', { class: 'ed-deslizador' }, 'Hora', this.selHora = h('select', { onchange: e => { this.mapa.hora = e.target.value || null; this.apilar(); } },
        h('option', { value: '' }, 'Al azar'), h('option', { value: 'manana' }, 'Mañana'), h('option', { value: 'dia' }, 'Mediodía'), h('option', { value: 'atardecer' }, 'Atardecer'), h('option', { value: 'noche' }, 'Noche')), h('span')),
      h('label', { class: 'ed-deslizador' }, 'Tiempo', this.selTiempo = h('select', { onchange: e => { this.mapa.tiempo = e.target.value || null; this.apilar(); } },
        h('option', { value: '' }, 'Al azar'), h('option', { value: 'despejado' }, 'Despejado'), h('option', { value: 'lluvia' }, 'Lluvia'), h('option', { value: 'nieve' }, 'Nieve'), h('option', { value: 'ceniza' }, 'Ceniza')), h('span')),
      h('label', { class: 'ed-deslizador' }, 'Contraste del suelo', this.selContraste = h('input', { type: 'range', min: 0.2, max: 1.6, step: 0.05, value: 1, onchange: e => { this.mapa.contraste = +e.target.value; this.apilar(); this.cargar(Mapa.desdeJSON(this.mapa.aJSON())); } }), h('span')),
      h('label', { class: 'ed-deslizador' }, 'Puentes de piedra propios', this.chkPuentes = h('input', { type: 'checkbox', onchange: e => { this.mapa.puentesPropios = e.target.checked; this.apilar(); this.cargar(Mapa.desdeJSON(this.mapa.aJSON())); } }), h('span')),
      h('label', { class: 'ed-deslizador' }, 'Nivel del agua', h('input', { type: 'range', min: -3, max: 1, step: 0.1, value: -0.8, oninput: e => { this.mapa.nivelAgua = +e.target.value; this.escena.terreno.actualizarAgua(); } }), h('span')),
      h('p', { class: 'ed-ayuda' }, 'Cámara: W A S D o flechas para moverte, rueda para el zoom, Q / E para girar, botón derecho o central para arrastrar la vista. ',
        'Ctrl+Z deshace. En «Editar obj.»: clic para elegir un objeto, arrastrar para moverlo, R / Mayús+R para girarlo, + / − para escalarlo y Supr para borrarlo.'));
    this.panelHerramienta();
  }
  elegirHerr(id) {
    this.herr = id;
    document.querySelectorAll('.ed-herramientas button').forEach(b => b.classList.toggle('activo', b.dataset.h === id));
    this.panelHerramienta(); this.actualizarPincel(); this.textoEstado();
  }
  panelHerramienta() {
    const p = this.panelHerr; p.innerHTML = '';
    if (this.herr === 'pintar') {
      p.append(h('h3', {}, 'Tipo de suelo'), h('div', { class: 'ed-suelos' }, ...SUELOS.map(s => h('button', { class: this.suelo === s.id ? 'activo' : '', onclick: e => { this.suelo = s.id; this.panelHerramienta(); } },
        h('img', { src: urlActivo(s.tex) }), s.nombre))),
        h('p', { class: 'ed-ayuda' }, 'El agua profunda hunde el terreno y no se puede cruzar (salvo con puentes). El pantano / vado se cruza despacio. El bosque oculta a las tropas y las protege de flechas y hechizos; las casas cubren hasta que una explosión las derriba; en puentes y vados se defiende peor; desde lo alto se dispara más lejos y más fuerte; el camino acelera la marcha.'));
    } else if (this.herr === 'objeto') {
      const visibles = OBJETOS.filter(o => !o.oculto), grupos = [...new Set(visibles.map(o => o.grupo))];
      p.append(h('h3', {}, 'Objeto'),
        h('label', { class: 'ed-deslizador' }, 'Escala', h('input', { type: 'range', min: 0.4, max: 2.5, step: 0.05, value: this.objEscala, oninput: e => { this.objEscala = +e.target.value; e.target.nextSibling.textContent = this.objEscala.toFixed(2); } }), h('span', {}, this.objEscala.toFixed(2))),
        h('label', { class: 'ed-deslizador' }, 'Variación', h('input', { type: 'checkbox', checked: this.objAzar, onchange: e => this.objAzar = e.target.checked }), h('span')),
        h('p', { class: 'ed-ayuda' }, 'Clic para colocar. Mantén Mayús y arrastra para sembrar varios (bosques, pedregales).'));
      for (const g of grupos) {
        p.append(h('div', { class: 'ed-grupo' }, g));
        p.append(h('div', { class: 'ed-objetos' }, ...visibles.filter(o => o.grupo === g).map(o => {
          const img = h('img', { alt: '' });
          miniatura(o.id, { carpeta: 'props' }, 128).then(u => img.src = u).catch(() => {});
          return h('button', { class: 'ed-objeto' + (this.objTipo === o.id ? ' activo' : ''), title: o.nombre, onclick: e => { this.objTipo = o.id; document.querySelectorAll('.ed-objeto').forEach(b => b.classList.remove('activo')); e.currentTarget.classList.add('activo'); } }, img, o.nombre);
        })));
      }
    } else if (this.herr === 'zona') {
      const op = [['despliegue0', 'Despliegue azul (tú)', 'Arrastra un rectángulo'], ['despliegue1', 'Despliegue rojo (rival)', 'Arrastra un rectángulo'], ['base0', 'Base azul', 'Clic: base, bandera y zona de entrega'], ['base1', 'Base roja', 'Clic: base, bandera y zona de entrega']];
      p.append(h('h3', {}, 'Zonas'), h('div', { class: 'ed-suelos' }, ...op.map(([id, t]) => h('button', { class: this.zonaTipo === id ? 'activo' : '', onclick: () => { this.zonaTipo = id; this.panelHerramienta(); this.textoEstado(); } }, t))),
        h('p', { class: 'ed-ayuda' }, 'Las zonas de despliegue son donde cada ejército coloca sus tropas al empezar. Las bases se usan en Captura de bandera: allí está la bandera y la zona de entrega. Deja varias rutas entre las bases para permitir flanqueos y emboscadas.'));
    } else if (['subir', 'bajar', 'allanar', 'suavizar'].includes(this.herr)) {
      p.append(h('p', { class: 'ed-ayuda' }, {
        subir: 'Mantén pulsado para levantar colinas. Las alturas dan ventaja: más daño y más alcance.',
        bajar: 'Mantén pulsado para hundir el terreno (valles, cauces).', allanar: 'Iguala el terreno a la altura donde empiezas a pintar.', suavizar: 'Redondea pendientes bruscas.' }[this.herr]));
    } else if (this.herr === 'borrarObj') p.append(h('p', { class: 'ed-ayuda' }, 'Clic sobre un objeto para borrarlo. Arrastra para borrar todos los que toque el pincel.'));
  }
  panelSeleccion() {
    const p = this.panelSel; p.innerHTML = '';
    const o = this.seleccionado; if (!o) return;
    p.append(h('h3', {}, 'Objeto: ' + (OBJETO[o.t] ? OBJETO[o.t].nombre : o.t)),
      h('label', { class: 'ed-deslizador' }, 'Giro', h('input', { type: 'range', min: 0, max: 6.28, step: 0.05, value: ((o.r % 6.28) + 6.28) % 6.28, oninput: e => { o.r = +e.target.value; this.objetosCambiados(); } }), h('span')),
      h('label', { class: 'ed-deslizador' }, 'Escala', h('input', { type: 'range', min: 0.3, max: 3, step: 0.05, value: o.s, oninput: e => { o.s = +e.target.value; this.objetosCambiados(); } }), h('span')),
      h('button', { class: 'btn-orden peligro', onclick: () => this.borrarSeleccionado() }, 'Borrar objeto'));
  }

  textoEstado() {
    const m = this.mapa; if (!m) return;
    const txt = { subir: 'Subir terreno', bajar: 'Bajar terreno', allanar: 'Allanar', suavizar: 'Suavizar', pintar: 'Pintar: ' + SUELOS[this.suelo].nombre, objeto: 'Colocar: ' + (OBJETO[this.objTipo] || {}).nombre,
      seleccionar: 'Editar objetos', borrarObj: 'Borrar objetos', zona: 'Zona: ' + this.zonaTipo }[this.herr];
    $('#ed-estado').textContent = `${m.nombre} · ${m.ancho} × ${m.alto} m · ${m.objetos.length} objetos · ${txt}`;
  }

  // ---------------- barra superior ----------------
  conectarBarra() {
    $('#ed-nombre').addEventListener('input', e => { this.mapa.nombre = e.target.value; this.textoEstado(); });
    $('#ed-nuevo').onclick = () => this.dialogoNuevo();
    $('#ed-abrir').onclick = () => this.dialogoAbrir();
    $('#ed-guardar').onclick = () => this.guardar(true);
    $('#ed-exportar').onclick = () => {
      const d = JSON.stringify(this.mapa.aJSON());
      const a = h('a', { href: URL.createObjectURL(new Blob([d], { type: 'application/json' })), download: slug(this.mapa.nombre) + '.json' });
      document.body.append(a); a.click(); a.remove();
    };
    $('#ed-importar').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const d = JSON.parse(await f.text()); this.apilar(); this.cargar(Mapa.desdeJSON(d)); this.aviso('Mapa importado.'); } catch (err) { this.aviso('El archivo no es un mapa válido.'); }
      e.target.value = '';
    };
    $('#ed-deshacer').onclick = () => this.deshacerUno();
    $('#ed-eliminar').onclick = () => {
      const id = slug(this.mapa.nombre), todos = leerPropios();
      if (!todos[id]) return this.aviso('Este escenario no está guardado (los incluidos en el juego no se pueden borrar).');
      if (!confirm(`¿Eliminar «${this.mapa.nombre}»? No se puede deshacer.`)) return;
      delete todos[id]; localStorage.setItem('fa_mapas', JSON.stringify(todos));
      this.aviso(`«${this.mapa.nombre}» eliminado.`);
      this.cargarIncluido('reino');
    };
    $('#ed-probar').onclick = () => {
      const id = this.guardar(false);
      if (!id) return;
      try { const c = JSON.parse(localStorage.getItem('fa_config') || '{}'); c.mapa = 'propio:' + id; localStorage.setItem('fa_config', JSON.stringify(c)); } catch (e) {}
      location.href = 'index.html#jugar';
    };
    addEventListener('keydown', e => {
      if (e.target.closest('input,textarea,select')) return;
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); this.deshacerUno(); }
      const o = this.seleccionado; if (!o) return;
      if (e.code === 'KeyR') { o.r = (o.r || 0) + (e.shiftKey ? -0.26 : 0.26); this.objetosCambiados(); this.panelSeleccion(); }
      else if (e.code === 'Equal' || e.code === 'NumpadAdd') { o.s = Math.min(3, o.s * 1.08); this.objetosCambiados(); this.panelSeleccion(); }
      else if (e.code === 'Minus' || e.code === 'NumpadSubtract') { o.s = Math.max(0.3, o.s / 1.08); this.objetosCambiados(); this.panelSeleccion(); }
      else if (e.code === 'Delete' || e.code === 'Backspace') this.borrarSeleccionado();
    });
    addEventListener('beforeunload', () => { try { sessionStorage.setItem('fa_editor_actual', JSON.stringify(this.mapa.aJSON())); } catch (e) {} });
  }
  guardar(avisar) {
    const m = this.mapa;
    const fallo = this.validar(); if (fallo) { this.aviso(fallo); return null; }
    const id = slug(m.nombre), todos = leerPropios();
    todos[id] = m.aJSON();
    try { localStorage.setItem('fa_mapas', JSON.stringify(todos)); } catch (e) { this.aviso('No se pudo guardar: el almacenamiento del navegador está lleno.'); return null; }
    subirMapasPropios();
    if (avisar) this.aviso(`Guardado como «${m.nombre}». Ya aparece en la lista de escenarios del juego.`);
    return id;
  }
  validar() {
    const m = this.mapa, z = m.zonas;
    if (!m.nombre.trim()) return 'Ponle un nombre al escenario.';
    for (let e = 0; e < 2; e++) {
      const d = z.despliegue[e];
      if (!d || d.w < 10 || d.h < 8) return `La zona de despliegue ${e ? 'roja' : 'azul'} es demasiado pequeña.`;
      if (!z.base[e]) return `Falta la base ${e ? 'roja' : 'azul'}.`;
      if (!m.transitable(z.base[e].x, z.base[e].z)) return `La base ${e ? 'roja' : 'azul'} está sobre agua u obstáculos.`;
    }
    return null;
  }
  dialogoNuevo() {
    const caja = this.modal('Nuevo escenario');
    const ancho = h('select', {}, ...[120, 160, 200, 240, 280, 320].map(v => h('option', { value: v, selected: v === 200 }, v + ' m')));
    const alto = h('select', {}, ...[100, 120, 140, 160, 200, 240].map(v => h('option', { value: v, selected: v === 140 }, v + ' m')));
    const suelo = h('select', {}, ...SUELOS.filter(s => !s.agua).map(s => h('option', { value: s.id }, s.nombre)));
    const relieve = h('input', { type: 'checkbox', checked: true });
    caja.append(h('div', { class: 'ed-campos' }, 'Ancho', ancho, 'Alto', alto, 'Suelo', suelo, 'Relieve suave', relieve),
      h('div', { class: 'botones' }, h('button', { class: 'btn btn-secundario', onclick: () => caja.parentNode.remove() }, 'Cancelar'),
        h('button', { class: 'btn btn-principal', onclick: () => {
          const m = new Mapa(+ancho.value, +alto.value); m.suelo.fill(+suelo.value);
          if (relieve.checked) { const s = Math.random() * 100; for (let j = 0; j <= m.gh; j++) for (let i = 0; i <= m.gw; i++) m.alturas[m.idxV(i, j)] = Math.sin(i / 9 + s) * Math.cos(j / 11 + s * 0.7) * 1.2 + Math.sin(i / 4 + j / 5) * 0.2; }
          for (let k = 0; k < m.alturas.length; k++) m.alturas[k] = Math.max(m.alturas[k], m.nivelAgua + 0.35);
          this.apilar(); caja.parentNode.remove(); this.cargar(m);
        } }, 'Crear')));
  }
  async dialogoAbrir() {
    const caja = this.modal('Abrir escenario');
    let base = []; try { base = await (await fetch(new URL('../../maps/indice.json', import.meta.url))).json(); } catch (e) {}
    const lista = h('div', { class: 'ed-lista' });
    const pintar = () => {
      lista.innerHTML = '';
      lista.append(h('div', { class: 'ed-grupo' }, 'Tus escenarios'));
      const propios = leerPropios();
      if (!Object.keys(propios).length) lista.append(h('p', { class: 'ed-ayuda' }, 'Aún no has guardado ninguno.'));
      for (const [id, d] of Object.entries(propios)) lista.append(h('button', { onclick: () => { this.apilar(); caja.parentNode.remove(); this.cargar(Mapa.desdeJSON(d)); } }, d.nombre,
        h('span', { class: 'borrar', title: 'Borrar', onclick: e => { e.stopPropagation(); if (confirm(`¿Borrar «${d.nombre}»?`)) { delete propios[id]; localStorage.setItem('fa_mapas', JSON.stringify(propios)); pintar(); } } }, '✖')));
      lista.append(h('div', { class: 'ed-grupo' }, 'Incluidos en el juego (se guardarán como copia)'));
      for (const m of base) lista.append(h('button', { onclick: async () => { this.apilar(); caja.parentNode.remove(); await this.cargarIncluido(m.id); this.mapa.nombre += ' (copia)'; $('#ed-nombre').value = this.mapa.nombre; } }, m.nombre));
    };
    pintar();
    const descargar = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(leerPropios())], { type: 'application/json' }));
      a.download = 'fantasy-armies-mapas.json'; document.body.append(a); a.click(); a.remove();
    };
    caja.append(lista, h('div', { class: 'botones' }, h('button', { class: 'btn btn-secundario', onclick: descargar }, 'Descargar mis mapas'), h('button', { class: 'btn btn-secundario', onclick: () => caja.parentNode.remove() }, 'Cerrar')));
  }
  modal(titulo) {
    const caja = h('div', { class: 'caja-modal' }, h('h2', {}, titulo));
    document.body.append(h('div', { class: 'modal', style: 'position:fixed' }, caja));
    return caja;
  }
  aviso(t) {
    const e = h('div', { class: 'aviso', style: 'position:fixed;top:70px;right:12px;z-index:30' }, t);
    document.body.append(e); setTimeout(() => e.remove(), 3500);
  }

  // ---------------- deshacer ----------------
  apilar() { if (!this.mapa) return; this.deshacer.push(JSON.stringify(this.mapa.aJSON())); if (this.deshacer.length > 25) this.deshacer.shift(); }
  deshacerUno() {
    const d = this.deshacer.pop(); if (!d) return this.aviso('No hay nada que deshacer.');
    const m = Mapa.desdeJSON(JSON.parse(d));
    if (m.ancho !== this.mapa.ancho || m.alto !== this.mapa.alto) return this.cargar(m);
    this.mapa.alturas.set(m.alturas); this.mapa.suelo.set(m.suelo); this.mapa.objetos = m.objetos; this.mapa.zonas = m.zonas;
    this.terrenoCambiado(); this.sueloCambiado(); this.objetosCambiados(); this.dibujarZonas();
  }

  // ---------------- ratón ----------------
  conectarRaton() {
    const L = this.escena.lienzo;
    L.addEventListener('contextmenu', e => e.preventDefault());
    let panR = null, arrastreObj = false, zona = null;
    L.addEventListener('mousedown', e => {
      if (e.button === 2) { panR = { x: e.clientX, y: e.clientY }; return; }
      if (e.button !== 0) return;
      const p = this.escena.rayoTerreno(e.offsetX, e.offsetY); if (!p) return;
      this.puntero = p;
      if (this.herr === 'seleccionar') {
        this.seleccionado = this.objetoEn(p.x, p.z); this.panelSeleccion(); this.marcarSeleccion();
        if (this.seleccionado) { this.apilar(); arrastreObj = true; }
        return;
      }
      if (this.herr === 'zona') {
        this.apilar();
        if (this.zonaTipo.startsWith('base')) { const e2 = +this.zonaTipo.slice(-1); this.mapa.zonas.base[e2] = { x: Math.round(p.x), z: Math.round(p.z) }; this.dibujarZonas(); }
        else zona = { e: +this.zonaTipo.slice(-1), x0: p.x, z0: p.z };
        return;
      }
      this.apilar();
      this.pulsado = { shift: e.shiftKey, h0: this.mapa.altura(p.x, p.z), ultimo: null };
      if (this.herr === 'objeto' && !e.shiftKey) { this.colocarObjeto(p.x, p.z); this.pulsado = null; }
      if (this.herr === 'borrarObj') this.aplicarPincel(0);
    });
    L.addEventListener('mousemove', e => {
      if (panR) { const k = this.cam.dist / 1300; this.cam.mover(-(e.clientX - panR.x) * k, -(e.clientY - panR.y) * k); panR = { x: e.clientX, y: e.clientY }; return; }
      const p = this.escena.rayoTerreno(e.offsetX, e.offsetY);
      this.puntero = p;
      this.actualizarPincel();
      if (arrastreObj && p && this.seleccionado) { this.seleccionado.x = p.x; this.seleccionado.z = p.z; this.objetosCambiados(true); this.marcarSeleccion(); }
      if (zona && p) {
        const d = { x: Math.min(zona.x0, p.x), z: Math.min(zona.z0, p.z), w: Math.abs(p.x - zona.x0), h: Math.abs(p.z - zona.z0) };
        d.x = Math.max(0, Math.round(d.x)); d.z = Math.max(0, Math.round(d.z)); d.w = Math.min(this.mapa.ancho - d.x, Math.round(d.w)); d.h = Math.min(this.mapa.alto - d.z, Math.round(d.h));
        this.mapa.zonas.despliegue[zona.e] = d; this.dibujarZonas();
      }
    });
    addEventListener('mouseup', e => {
      if (e.button === 2) panR = null;
      if (e.button !== 0) return;
      if (arrastreObj) { arrastreObj = false; this.objetosCambiados(); }
      zona = null;
      if (this.pulsado) {
        const herr = this.herr; this.pulsado = null;
        if (['subir', 'bajar', 'allanar', 'suavizar', 'pintar'].includes(herr)) this.objetosCambiados();
      }
    });
  }

  objetoEn(x, z) {
    let mejor = null, md = Infinity;
    for (const o of this.mapa.objetos) {
      const def = OBJETO[o.t], r = Math.max(2, (def.bloqueo || 1.5) * o.s, def.ancho ? def.ancho * o.s / 3 : 0);
      const d = Math.hypot(o.x - x, o.z - z);
      if (d < r && d < md) { md = d; mejor = o; }
    }
    return mejor;
  }
  borrarSeleccionado() {
    if (!this.seleccionado) return;
    this.apilar();
    this.mapa.objetos = this.mapa.objetos.filter(o => o !== this.seleccionado);
    this.seleccionado = null; this.panelSeleccion(); this.marcarSeleccion(); this.objetosCambiados();
  }
  colocarObjeto(x, z) {
    if (x < 0 || z < 0 || x > this.mapa.ancho || z > this.mapa.alto) return;
    const az = this.objAzar;
    this.mapa.objetos.push({ t: this.objTipo, x, z, r: az ? Math.random() * Math.PI * 2 : 0, s: this.objEscala * (az ? 0.85 + Math.random() * 0.3 : 1) });
    this.objetosCambiados();
  }

  // ---------------- pinceles ----------------
  aplicarPincel(dt) {
    const p = this.puntero, P = this.pulsado; if (!p || !P) return;
    const m = this.mapa, R = this.radio, herr = this.herr;
    if (herr === 'objeto') {
      if (P.ultimo && Math.hypot(P.ultimo.x - p.x, P.ultimo.z - p.z) < Math.max(3, R / 2)) return;
      P.ultimo = { x: p.x, z: p.z };
      const a = Math.random() * Math.PI * 2, d = Math.random() * R;
      this.colocarObjeto(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d);
      return;
    }
    if (herr === 'borrarObj') {
      const antes = m.objetos.length;
      m.objetos = m.objetos.filter(o => Math.hypot(o.x - p.x, o.z - p.z) > Math.max(1.5, R * 0.5));
      if (m.objetos.length !== antes) this.objetosCambiados();
      return;
    }
    if (herr === 'pintar') {
      const agua = SUELOS[this.suelo].agua;
      for (let j = Math.floor((p.z - R) / CELDA); j <= (p.z + R) / CELDA; j++) for (let i = Math.floor((p.x - R) / CELDA); i <= (p.x + R) / CELDA; i++) {
        if (!m.dentro(i, j) || Math.hypot((i + 0.5) * CELDA - p.x, (j + 0.5) * CELDA - p.z) > R) continue;
        m.suelo[j * m.gw + i] = this.suelo;
        for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) {
          const k = m.idxV(a, b);
          if (agua) m.alturas[k] = Math.min(m.alturas[k], m.nivelAgua - (SUELOS[this.suelo].lava ? 0.2 : 1.5));
          else m.alturas[k] = Math.max(m.alturas[k], this.vecinoAgua(a, b) ? m.alturas[k] : m.nivelAgua + 0.35);
        }
      }
      this.sueloCambiado(); this.terrenoCambiado();
      return;
    }
    const v = this.fuerza * dt * 6;
    const nuevo = new Float32Array(m.alturas);
    for (let j = Math.floor((p.z - R) / CELDA); j <= Math.ceil((p.z + R) / CELDA); j++) for (let i = Math.floor((p.x - R) / CELDA); i <= Math.ceil((p.x + R) / CELDA); i++) {
      if (i < 0 || j < 0 || i > m.gw || j > m.gh) continue;
      const d = Math.hypot(i * CELDA - p.x, j * CELDA - p.z); if (d > R) continue;
      const f = 0.5 + 0.5 * Math.cos(Math.PI * d / R), k = m.idxV(i, j);
      if (herr === 'subir') nuevo[k] += v * f;
      else if (herr === 'bajar') nuevo[k] -= v * f;
      else if (herr === 'allanar') nuevo[k] += (P.h0 - nuevo[k]) * Math.min(1, v * f * 1.5);
      else if (herr === 'suavizar') {
        let s = 0, n = 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a > m.gw || b > m.gh) continue; s += m.alturas[m.idxV(a, b)]; n++; }
        nuevo[k] += (s / n - nuevo[k]) * Math.min(1, v * f * 2);
      }
      nuevo[k] = Math.max(-12, Math.min(30, nuevo[k]));
    }
    m.alturas.set(nuevo);
    this.terrenoCambiado();
  }
  vecinoAgua(a, b) {
    const m = this.mapa;
    for (let dj = -1; dj <= 0; dj++) for (let di = -1; di <= 0; di++) { const i = a + di, j = b + dj; if (m.dentro(i, j) && SUELOS[m.suelo[j * m.gw + i]].agua) return true; }
    return false;
  }
  actualizarPincel() {
    if (this.pincel) { this.capas.remove(this.pincel); this.pincel.geometry.dispose(); this.pincel = null; }
    const p = this.puntero;
    if (!p || ['seleccionar', 'zona'].includes(this.herr)) return;
    const r = this.herr === 'objeto' && !(this.pulsado && this.pulsado.shift) ? 1.5 : this.herr === 'borrarObj' ? Math.max(1.5, this.radio * 0.5) : this.radio;
    this.pincel = this.escena.circuloSuelo(p.x, p.z, r, this.herr === 'borrarObj' ? 0xff5040 : 0xfff6a0, 0.9, 48);
    this.capas.add(this.pincel);
  }

  // ---------------- actualizar dibujo ----------------
  terrenoCambiado() { this.escena.terreno.actualizarAlturas(); this.tZonas = (this.tZonas || 0) + 1; if (this.tZonas % 10 === 0) this.dibujarZonas(); }
  sueloCambiado() { this.escena.terreno.actualizarSuelo(); }
  objetosCambiados(rapido) {
    this.mapa.calcularBloqueo();
    clearTimeout(this.tObj);
    this.tObj = setTimeout(() => this.escena.terreno.construirObjetos(), rapido ? 60 : 0);
    this.textoEstado();
  }
  marcarSeleccion() {
    if (this.marca) { this.capas.remove(this.marca); this.marca = null; }
    const o = this.seleccionado; if (!o) return;
    const def = OBJETO[o.t];
    this.marca = this.escena.circuloSuelo(o.x, o.z, Math.max(2, (def.bloqueo || 1.5) * o.s), 0x7fd0ff, 1, 40);
    this.capas.add(this.marca);
  }
  // Línea dorada que marca el límite del campo de batalla; fuera se ve el entorno igual que en el juego.
  marcarLimite() {
    const m = this.mapa, E = this.escena, g = new THREE.Group();
    const borde = [{ x: 0, z: 0 }, { x: m.ancho, z: 0 }, { x: m.ancho, z: m.alto }, { x: 0, z: m.alto }, { x: 0, z: 0 }];
    for (const d of [0.3, 0.6]) g.add(E.lineaSuelo(borde.map(p => ({ x: Math.min(Math.max(p.x, d), m.ancho - d), z: Math.min(Math.max(p.z, d), m.alto - d) })), 0xffffff));
    E.escena.add(g);
  }
  dibujarZonas() {
    if (this.zonas) this.escena.escena.remove(this.zonas);
    const g = this.zonas = new THREE.Group(), E = this.escena, z = this.mapa.zonas;
    g.add(E.zonaSuelo(z.despliegue[0], 0x3d8bff, 0.2), E.zonaSuelo(z.despliegue[1], 0xff3d3d, 0.2));
    z.base.forEach((b, e) => {
      const col = e ? 0xff4a3d : 0x4aa3ff;
      g.add(E.circuloSuelo(b.x, b.z, 8, col, 1));
      const s = E.sprite(`ui/${e ? 'bandera_orcos' : 'bandera_humanos'}.webp`, 3.2, 4.8); s.position.set(b.x, this.mapa.altura(b.x, b.z), b.z); g.add(s);
    });
    E.escena.add(g);
  }
}

// textos fijos de editor.html en el idioma elegido
for (const el of document.querySelectorAll('.ed-acciones button, .boton-archivo')) { const n = el.firstChild; if (n && n.nodeType === 3) n.textContent = tr(n.textContent.trim()); }
new Editor();
