// Pantalla de batalla: une la escena 3D, la cámara, el ratón/teclado, el HUD, el minimapa,
// la pausa táctica y los elementos propios de cada modo de juego.
import * as THREE from 'three';
import { Escena } from '../render/escena.js';
import { CamaraRTS } from './camara.js';
import { sonido, silenciar, silenciado } from './audio.js';
import { RAZA, GENERALES, FORMACIONES, POSTURAS, SUELOS, CATEGORIA } from '../datos.js';
import { urlActivo, miniatura } from '../activos.js';
import { modeloDe } from '../datos.js';
import { TIEMPO_RETORNO } from '../modos/sistemasBandera.js';

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const h = (tag, attrs = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null) e.setAttribute(k, v);
  }
  for (const c of hijos.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
const fmtT = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ui = n => urlActivo(`ui/${n}.webp`);

export class Batalla {
  constructor(contenedor, partida, opciones = {}) {
    this.raiz = contenedor; this.partida = partida; this.mundo = partida.mundo; this.mapa = partida.mundo.mapa;
    this.opciones = opciones;
    this.equipo = 0;
    this.seleccion = new Set();
    this.pausa = false; this.velocidad = 1;
    this.infoEnemiga = null;
    this.etiquetas = new Map();
  }

  async iniciar() {
    this.raiz.innerHTML = '';
    this.raiz.classList.add('batalla');
    const vista = this.vista = h('div', { class: 'vista3d' });
    this.raiz.append(vista);
    this.escena = new Escena(vista, this.mapa);
    await this.escena.cargar();
    await this.escena.prepararTropas(this.mundo);
    this.cam = new CamaraRTS(this.escena.camara, this.escena.lienzo, this.mapa);
    const zona = this.mapa.zonas.despliegue[0];
    this.cam.centrarEn(zona.x + zona.w / 2, zona.z + zona.h / 2 - 4);
    this.cam.yaw = this.partida.direccionEquipo(0) + Math.PI + Math.PI / 4; // diagonal, como una vista axonométrica
    this.cam.alCambiar = d => { const f = this.escena.escena.fog; f.near = d * 1.2; f.far = d * 3.2; };
    this.construirHUD();
    this.construirMarcasModo();
    this.conectarEventos();
    this.entrarDespliegue();
    this.ultimo = performance.now();
    this.vivo = true;
    const bucle = () => { if (!this.vivo) return; this.cuadro(); this.raf = requestAnimationFrame(bucle); };
    bucle();
  }

  destruir() {
    this.vivo = false; cancelAnimationFrame(this.raf);
    removeEventListener('keydown', this._tecla);
    this.escena.renderer.dispose();
    this.raiz.innerHTML = ''; this.raiz.classList.remove('batalla');
  }

  // =================== bucle ===================
  cuadro() {
    const ahora = performance.now(), dt = Math.min(0.1, (ahora - this.ultimo) / 1000); this.ultimo = ahora;
    this.cam.actualizar(dt);
    if (!this.pausa && this.partida.fase === 'batalla') this.partida.avanzar(dt * this.velocidad);
    for (const f of [...this.seleccion]) if (!f.viva) this.seleccion.delete(f);
    this.escena.actualizar(dt, { equipoJugador: this.equipo, seleccion: this.seleccion, mundo: this.mundo });
    this.tLineas = (this.tLineas || 0) - dt;
    if (this.tLineas <= 0) { this.tLineas = 0.15; this.dibujarOrdenes(); }
    this.actualizarMarcasModo(dt);
    this.actualizarEtiquetas();
    this.actualizarHUD(dt);
    this.dibujarMinimapa();
  }

  // =================== HUD ===================
  construirHUD() {
    const M = this.partida.modo.constructor;
    const capa = this.capa = h('div', { class: 'hud' });
    this.raiz.append(capa);
    this.capaEtiquetas = h('div', { class: 'etiquetas' }); capa.append(this.capaEtiquetas);
    this.cajaSel = h('div', { class: 'caja-seleccion' }); capa.append(this.cajaSel);
    // barra superior
    this.elReloj = h('div', { class: 'reloj' }, '10:00');
    this.elMarcador = h('div', { class: 'marcador' });
    this.btnPausa = h('button', { class: 'btn-icono', title: 'Pausa táctica (Espacio)', onclick: () => this.alternarPausa() }, '⏸');
    const velos = [0.5, 1, 2, 3].map(v => h('button', { class: 'btn-vel' + (v === 1 ? ' activo' : ''), 'data-v': v, onclick: e => this.cambiarVelocidad(v) }, `×${v}`));
    this.velos = velos;
    this.btnSonido = h('button', { class: 'btn-icono', title: 'Sonido', onclick: () => { silenciar(!silenciado()); this.btnSonido.textContent = silenciado() ? '🔇' : '🔊'; } }, silenciado() ? '🔇' : '🔊');
    const btnAyuda = h('button', { class: 'btn-icono', title: 'Controles', onclick: () => this.ayuda.classList.toggle('oculto') }, '?');
    const btnSalir = h('button', { class: 'btn-icono', title: 'Abandonar la batalla', onclick: () => this.confirmarSalida() }, '✕');
    capa.append(h('div', { class: 'barra-sup' },
      h('div', { class: 'modo-hud' }, h('img', { src: ui(M.icono) }), h('span', {}, M.nombre)),
      this.elReloj, this.elMarcador,
      h('div', { class: 'controles-tiempo' }, this.btnPausa, ...velos, this.btnSonido, btnAyuda, btnSalir)));
    // aviso de pausa
    this.elPausa = h('div', { class: 'aviso-pausa oculto' }, h('b', {}, 'PAUSA TÁCTICA'), ' — da órdenes con calma y pulsa ', h('kbd', {}, 'Espacio'), ' para reanudar');
    capa.append(this.elPausa);
    // avisos
    this.elAvisos = h('div', { class: 'avisos' }); capa.append(this.elAvisos);
    // minimapa
    const r = this.mapa.alto / this.mapa.ancho;
    this.mini = h('canvas', { class: 'minimapa', width: 240, height: Math.round(240 * r) });
    capa.append(h('div', { class: 'marco-mini' }, this.mini));
    this.fondoMini = this.pintarFondoMinimapa(240, Math.round(240 * r));
    // panel de selección
    this.panelSel = h('div', { class: 'panel-sel' }); capa.append(this.panelSel);
    // panel del general (modo general)
    if (M.usaGeneral) {
      const g = this.partida.modo.sistemas.generales.general(this.equipo);
      const ge = this.partida.modo.sistemas.generales.general(1);
      this.panelGeneral = h('div', { class: 'panel-general' },
        h('button', { class: 'retrato', title: 'Seleccionar al general (G)', onclick: () => this.seleccionarGeneral(true) }, h('img', { src: ui('general_' + g.raza) })),
        h('div', { class: 'datos-general' },
          h('div', { class: 'nombre-general' }, GENERALES[g.raza].nombre),
          h('div', { class: 'barra' }, h('i', { class: 'vida' })),
          h('button', { class: 'btn-habilidad', title: GENERALES[g.raza].habilidad.desc + ' (tecla H)', onclick: () => this.usarHabilidad() }, h('span', { class: 'nombre-hab' }, GENERALES[g.raza].habilidad.nombre), h('i', { class: 'recarga' })),
          h('div', { class: 'peligro oculto' }, h('img', { src: ui('ico_alerta') }), '¡Tu general está en peligro!')),
        h('div', { class: 'general-rival', title: 'General enemigo' }, h('img', { src: ui('general_' + ge.raza) }), h('div', { class: 'barra pequena' }, h('i', { class: 'vida' })), h('small', {}, 'Rival')));
      capa.append(this.panelGeneral);
    }
    // ayuda
    this.ayuda = h('div', { class: 'ayuda oculto' },
      h('h3', {}, 'Controles'),
      h('ul', {},
        h('li', {}, h('b', {}, 'Clic izquierdo'), ': seleccionar · arrastrar: seleccionar varias · ', h('kbd', {}, 'Mayús'), ' añade'),
        h('li', {}, h('b', {}, 'Clic derecho'), ' en el suelo: mover · sobre un enemigo: atacar'),
        h('li', {}, h('b', {}, 'Arrastrar con clic derecho'), ': colocar en línea (anchura y orientación)'),
        h('li', {}, h('kbd', {}, 'Mayús'), ' + clic derecho: encadenar órdenes'),
        h('li', {}, h('kbd', {}, 'Espacio'), ': pausa táctica — se pueden dar órdenes en pausa'),
        h('li', {}, h('kbd', {}, 'W A S D'), ' / flechas / bordes: mover cámara · rueda: zoom · ', h('kbd', {}, 'Q'), ' ', h('kbd', {}, 'E'), ': girar'),
        h('li', {}, h('kbd', {}, '1'), '–', h('kbd', {}, '4'), ': formación · ', h('kbd', {}, 'Supr'), ' o ', h('kbd', {}, 'X'), ': detener · ', h('kbd', {}, 'Ctrl'), '+', h('kbd', {}, 'A'), ': todo'),
        h('li', {}, h('kbd', {}, 'G'), ': seleccionar general · ', h('kbd', {}, 'H'), ': habilidad del general'),
        h('li', {}, 'Doble clic en una unidad: centrar la cámara')),
      h('button', { class: 'btn btn-secundario', onclick: () => this.ayuda.classList.add('oculto') }, 'Cerrar'));
    capa.append(this.ayuda);
  }

  cambiarVelocidad(v) {
    this.velocidad = v;
    for (const b of this.velos) b.classList.toggle('activo', +b.dataset.v === v);
  }
  alternarPausa(v = !this.pausa) {
    if (this.partida.fase !== 'batalla' || this.mundo.terminado) return;
    this.pausa = v;
    this.btnPausa.textContent = v ? '▶' : '⏸';
    this.elPausa.classList.toggle('oculto', !v);
    this.raiz.classList.toggle('en-pausa', v);
    sonido('clic');
  }

  aviso(texto, tipo = 'info', icono) {
    const e = h('div', { class: 'aviso ' + tipo }, icono ? h('img', { src: ui(icono) }) : null, texto);
    this.elAvisos.prepend(e);
    setTimeout(() => e.classList.add('sale'), 4200);
    setTimeout(() => e.remove(), 5000);
    while (this.elAvisos.children.length > 5) this.elAvisos.lastChild.remove();
  }

  actualizarHUD(dt) {
    const vcs = this.partida.vcs, m = this.mundo, modo = this.partida.modo;
    if (this.partida.fase === 'despliegue') this.elReloj.textContent = 'Despliegue';
    else this.elReloj.textContent = vcs && vcs.duracion ? fmtT(vcs.restante) : fmtT(m.t);
    this.elReloj.classList.toggle('urgente', !!(vcs && vcs.duracion && vcs.restante < 30));
    // marcador según el modo
    this.tMarcador = (this.tMarcador || 0) - dt;
    if (this.tMarcador <= 0) {
      this.tMarcador = 0.25;
      const est = modo.estadoHUD(this.equipo);
      const mk = this.elMarcador; mk.innerHTML = '';
      const r0 = RAZA[m.equipos[0].raza], r1 = RAZA[m.equipos[1].raza];
      const lado = (r, txt, cls) => h('div', { class: 'lado ' + cls }, h('img', { src: ui(r.estandarte) }), h('span', {}, txt));
      if (est.valor) {
        mk.append(lado(r0, est.valor[0].toFixed(0), 'propio'), h('span', { class: 'vs' }, 'valor'), lado(r1, est.valor[1].toFixed(0), 'rival'));
      } else if (est.banderas) {
        const txt = b => b.estado === 'base' ? 'en base' : b.estado === 'portada' ? 'ROBADA' : `caída ${Math.ceil(TIEMPO_RETORNO - b.tCaida)}s`;
        mk.append(h('div', { class: 'lado propio' }, h('img', { src: ui(r0.bandera) }), h('span', { class: est.banderas[0].estado !== 'base' ? 'alarma' : '' }, txt(est.banderas[0]))),
          h('span', { class: 'vs' }, 'banderas'),
          h('div', { class: 'lado rival' }, h('img', { src: ui(r1.bandera) }), h('span', { class: est.banderas[1].estado !== 'base' ? 'bien' : '' }, txt(est.banderas[1]))));
      } else if (est.generales) {
        const p = g => g && g.viva ? Math.round(g.fraccion * 100) + '%' : '†';
        const vis = est.generales[1] && m.esVisible(0, est.generales[1]);
        mk.append(lado(r0, 'General ' + p(est.generales[0]), 'propio'), h('span', { class: 'vs' }, 'contra'), lado(r1, 'General ' + (vis ? p(est.generales[1]) : '?'), 'rival'));
      }
      mk.append(h('div', { class: 'bajas', title: 'Bajas propias / enemigas' }, h('img', { src: ui('ico_calavera') }), `${m.bajas[0]} / ${m.bajas[1]}`));
      this.actualizarPanelSeleccion();
    }
    // general
    if (this.panelGeneral) {
      const gs = modo.sistemas.generales, g = gs.general(this.equipo), ge = gs.general(1);
      $('.datos-general .vida', this.panelGeneral).style.width = (g.viva ? g.fraccion * 100 : 0) + '%';
      const hab = g.habilidad, falta = hab.listaEn - m.t, activa = gs.activa(g);
      const bh = $('.btn-habilidad', this.panelGeneral);
      bh.classList.toggle('lista', falta <= 0 && g.viva); bh.classList.toggle('activa', activa);
      $('.recarga', bh).style.width = activa ? (100 * (hab.activaHasta - m.t) / hab.dur) + '%' : falta > 0 ? (100 * (1 - falta / hab.recarga)) + '%' : '100%';
      $('.nombre-hab', bh).textContent = activa ? `${hab.nombre} · ${Math.ceil(hab.activaHasta - m.t)}s` : falta > 0 ? `${hab.nombre} · ${Math.ceil(falta)}s` : hab.nombre;
      const peligro = g.viva && m.t - (g.peligro || -99) < 3;
      $('.peligro', this.panelGeneral).classList.toggle('oculto', !peligro);
      this.panelGeneral.classList.toggle('atacado', peligro);
      const vis = ge && m.esVisible(0, ge);
      $('.general-rival .vida', this.panelGeneral).style.width = (vis && ge.viva ? ge.fraccion * 100 : ge && ge.viva ? 100 : 0) + '%';
      $('.general-rival', this.panelGeneral).classList.toggle('desconocido', !vis);
    }
  }

  // ---------- panel de selección y órdenes ----------
  actualizarPanelSeleccion() {
    const sel = [...this.seleccion].filter(f => f.viva);
    const firma = sel.map(f => f.id + ':' + f.nVivos + ':' + f.forma + ':' + f.postura + ':' + (f.orden ? f.orden.tipo : '-')).join('|') + (this.infoEnemiga ? 'E' + this.infoEnemiga.id + this.infoEnemiga.nVivos : '') + this.partida.fase;
    if (firma === this.firmaSel) { this.refrescarBarrasSel(); return; }
    this.firmaSel = firma;
    const p = this.panelSel; p.innerHTML = '';
    if (!sel.length && !this.infoEnemiga) {
      p.append(h('div', { class: 'sin-seleccion' }, this.partida.fase === 'despliegue' ? 'Selecciona tus unidades y recolócalas con clic derecho dentro de tu zona azul.' : 'Selecciona unidades con el clic izquierdo · Espacio: pausa táctica'));
      return;
    }
    const tarjetas = h('div', { class: 'tarjetas' });
    for (const f of sel.slice(0, 16)) tarjetas.append(this.tarjeta(f, true));
    if (this.infoEnemiga && this.infoEnemiga.viva && !sel.length) tarjetas.append(this.tarjeta(this.infoEnemiga, false));
    p.append(tarjetas);
    if (sel.length === 1 || (!sel.length && this.infoEnemiga)) p.append(this.ficha(sel[0] || this.infoEnemiga));
    if (!sel.length) return;
    const unaForma = sel.every(f => f.forma === sel[0].forma) ? sel[0].forma : null;
    const unaPost = sel.every(f => f.postura === sel[0].postura) ? sel[0].postura : null;
    const ordenes = h('div', { class: 'ordenes' },
      h('div', { class: 'grupo-ordenes' }, h('span', {}, 'Formación'),
        ...FORMACIONES.map(fo => h('button', { class: 'btn-orden' + (unaForma === fo.id ? ' activo' : ''), title: `${fo.nombre} (${fo.tecla})`, onclick: () => this.ordenSel({ tipo: 'formacion', forma: fo.id }) }, fo.nombre))),
      h('div', { class: 'grupo-ordenes' }, h('span', {}, 'Postura'),
        ...POSTURAS.map(po => h('button', { class: 'btn-orden' + (unaPost === po.id ? ' activo' : ''), title: po.desc, onclick: () => this.ordenSel({ tipo: 'postura', postura: po.id }) }, po.nombre))),
      h('div', { class: 'grupo-ordenes' },
        h('button', { class: 'btn-orden peligro', title: 'Detener (X)', onclick: () => this.ordenSel({ tipo: 'detener' }) }, '■ Detener'),
        sel.some(f => f.esGeneral) ? h('button', { class: 'btn-orden oro', title: 'Habilidad del general (H)', onclick: () => this.usarHabilidad() }, '★ Habilidad') : null));
    p.append(ordenes);
  }
  tarjeta(f, propia) {
    const t = h('button', { class: 'tarjeta' + (propia ? '' : ' enemiga') + (f.esGeneral ? ' general' : ''), title: f.nombre, 'data-id': f.id,
      onclick: e => { if (!propia) return; if (e.shiftKey) this.seleccion.delete(f); else { this.seleccion = new Set([f]); } this.firmaSel = null; },
      ondblclick: () => this.cam.centrarEn(f.centro.x, f.centro.z) });
    const img = h('img', { alt: '' });
    if (f.esGeneral) img.src = ui('general_' + f.raza); else miniatura(modeloDe(f.raza, f.cat)).then(u => img.src = u);
    t.append(img, h('span', { class: 'n' }, f.esGeneral ? '★' : f.nVivos), h('div', { class: 'barra' }, h('i', { class: 'vida', style: `width:${f.fraccion * 100}%` })));
    return t;
  }
  refrescarBarrasSel() {
    for (const t of this.panelSel.querySelectorAll('.tarjeta')) {
      const f = this.mundo.formaciones.find(x => x.id === +t.dataset.id); if (!f) continue;
      $('.vida', t).style.width = f.fraccion * 100 + '%';
    }
  }
  ficha(f) {
    const s = f.s, r = RAZA[f.raza];
    const estado = !f.orden ? (f.enCombate ? 'Combatiendo' : 'En posición') : f.orden.tipo === 'mover' ? 'Moviéndose' : 'Atacando';
    const filas = [['Integrantes', `${f.nVivos} / ${s.n}`], ['Salud', `${Math.round(f.hpActual)} / ${f.hpTotal}`], ['Ataque', s.atk.toFixed(1)], ['Defensa', s.def.toFixed(1)], ['Velocidad', s.vel.toFixed(1) + ' m/s'],
      ['Alcance', s.alc.toFixed(0) + ' m'], ['Estado', estado]];
    if (f.esGeneral) filas.push(['Liderazgo', s.liderazgo + ' m']);
    const terreno = this.mapa.tipoSuelo(f.centro.x, f.centro.z);
    filas.push(['Terreno', terreno.nombre]);
    return h('div', { class: 'ficha' }, h('div', { class: 'titulo-ficha' }, h('img', { src: ui(r.estandarte) }), h('b', {}, f.nombre), h('small', {}, ' · ' + r.nombre)),
      h('table', {}, ...filas.map(([a, b]) => h('tr', {}, h('td', {}, a), h('td', {}, b)))),
      f.esGeneral ? h('p', { class: 'desc' }, GENERALES[f.raza].habilidad.nombre + ': ' + GENERALES[f.raza].habilidad.desc) : h('p', { class: 'desc' }, (CATEGORIA[f.cat] || {}).desc || ''));
  }

  ordenSel(orden, encolar = false) {
    const sel = [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo);
    for (const f of sel) this.mundo.ordenar(f, orden, encolar);
    this.firmaSel = null; this.tLineas = 0;
    sonido('clic');
  }
  usarHabilidad() {
    const gs = this.partida.modo.sistemas.generales; if (!gs) return;
    const g = gs.general(this.equipo);
    if (this.partida.fase !== 'batalla') return;
    if (!gs.listo(g)) { this.aviso('La habilidad del general aún se está recargando.', 'info'); return; }
    this.mundo.ordenar(g, { tipo: 'habilidad' });
  }
  seleccionarGeneral(centrar) {
    const gs = this.partida.modo.sistemas.generales; if (!gs) return;
    const g = gs.general(this.equipo); if (!g || !g.viva) return;
    this.seleccion = new Set([g]); this.firmaSel = null;
    if (centrar) this.cam.centrarEn(g.centro.x, g.centro.z);
  }

  confirmarSalida() {
    const fondo = h('div', { class: 'modal' }, h('div', { class: 'caja-modal' }, h('h2', {}, '¿Abandonar la batalla?'), h('p', {}, 'La partida se dará por perdida.'),
      h('div', { class: 'botones' }, h('button', { class: 'btn btn-secundario', onclick: () => fondo.remove() }, 'Seguir luchando'),
        h('button', { class: 'btn btn-cancelar', onclick: () => { fondo.remove(); this.salir(); } }, 'Abandonar'))));
    this.capa.append(fondo);
  }
  salir() { this.destruir(); this.opciones.alSalir && this.opciones.alSalir(); }

  // =================== despliegue ===================
  entrarDespliegue() {
    const z0 = this.mapa.zonas.despliegue[0], z1 = this.mapa.zonas.despliegue[1];
    this.zonasDespliegue = new THREE.Group();
    this.zonasDespliegue.add(this.escena.zonaSuelo(z0, 0x3d8bff, 0.18), this.escena.zonaSuelo(z1, 0xff3d3d, 0.12));
    this.escena.escena.add(this.zonasDespliegue);
    const M = this.partida.modo.constructor;
    this.panelDespliegue = h('div', { class: 'panel-despliegue' },
      h('h3', {}, 'Despliegue inicial'),
      h('p', {}, 'Selecciona unidades y haz clic derecho (o arrastra con clic derecho para formar en línea) dentro de tu zona azul. Cambia formación y postura con los botones de abajo.'),
      M.usaGeneral ? h('p', { class: 'nota' }, '★ Protege a tu general: si muere, pierdes la partida.') : null,
      M.usaBandera ? h('p', { class: 'nota' }, '⚑ Defiende tu bandera y lleva la enemiga hasta tu zona de entrega.') : null,
      h('button', { class: 'btn btn-principal', onclick: () => this.comenzarBatalla() }, '¡A la batalla!'));
    this.capa.append(this.panelDespliegue);
    this.firmaSel = null;
  }
  comenzarBatalla() {
    this.partida.iniciar();
    this.escena.escena.remove(this.zonasDespliegue);
    this.panelDespliegue.remove();
    this.mundo.on('fin', r => this.fin(r));
    this.conectarEventosMundo();
    sonido('cuerno');
    this.aviso('¡Comienza la batalla! Pulsa Espacio para la pausa táctica.', 'info', 'ico_espada');
    this.firmaSel = null;
  }

  // =================== eventos del mundo ===================
  conectarEventosMundo() {
    const m = this.mundo;
    const vol = (x, z) => { const d = Math.hypot(x - this.cam.obj.x, z - this.cam.obj.z); return Math.max(0, 1 - d / (60 + this.cam.dist * 0.4)) * Math.min(1, 110 / this.cam.dist + 0.3); };
    m.on('golpe', ({ m: s }) => sonido('golpe', vol(s.x, s.z) * 0.6));
    m.on('disparo', ({ m: s, tipo }) => sonido(tipo === 'flecha' ? 'flecha' : tipo === 'magia' ? 'magia' : 'canon', vol(s.x, s.z)));
    m.on('explosion', ({ x, z, tipo, area, raza }) => { this.escena.explosion(x, z, tipo, area, tipo === 'magia' ? new THREE.Color(RAZA[raza].color).offsetHSL(0, 0, 0.2) : null); sonido('explosion', vol(x, z) * (tipo === 'bala' ? 1 : 0.4)); });
    m.on('formacionDestruida', ({ f }) => { if (f.esGeneral) return; this.aviso(f.equipo === this.equipo ? `Has perdido una unidad: ${f.nombre}` : `Unidad enemiga destruida: ${f.nombre}`, f.equipo === this.equipo ? 'malo' : 'bueno', 'ico_calavera'); });
    m.on('generalAtacado', ({ f }) => {
      if (f.equipo === this.equipo) { this.aviso('¡Tu general está siendo atacado!', 'malo', 'ico_alerta'); sonido('alerta'); }
    });
    m.on('habilidadActivada', ({ f }) => { this.aviso(`${f.equipo === this.equipo ? 'Tu general' : 'El general enemigo'} usa ${f.habilidad.nombre}`, f.equipo === this.equipo ? 'bueno' : 'malo', 'ico_activada'); sonido('cuerno'); });
    m.on('bandera', ({ tipo, bandera, equipo, motivo }) => {
      const mia = bandera.equipo === this.equipo;
      const textos = {
        robada: mia ? ['¡El enemigo ha robado tu bandera!', 'malo'] : ['¡Habéis robado la bandera enemiga! Llévala a tu base.', 'bueno'],
        caida: mia ? ['Tu bandera ha caído al suelo. ¡Recupérala!', 'info'] : ['La bandera enemiga ha caído. Recógela antes de 20 s.', 'info'],
        recuperada: mia ? ['Has recuperado tu bandera.', 'bueno'] : ['El enemigo ha recuperado su bandera.', 'malo'],
        devuelta: [mia ? 'Tu bandera ha vuelto a la base.' : 'La bandera enemiga ha vuelto a su base.', 'info'],
        capturada: [equipo === this.equipo ? '¡Bandera capturada!' : 'El enemigo ha capturado tu bandera.', equipo === this.equipo ? 'bueno' : 'malo'],
      };
      if (tipo === 'devuelta' && motivo === 'recuperada') return;
      const [t, c] = textos[tipo] || ['', 'info'];
      if (t) { this.aviso(t, c, 'bandera_captura'); sonido(c === 'malo' ? 'alerta' : 'bandera'); }
    });
  }

  fin(r) {
    this.pausa = false;
    const gano = r.ganador === this.equipo, empate = r.ganador == null;
    sonido(gano ? 'fanfarria' : empate ? 'bandera' : 'derrota');
    const m = this.mundo;
    const M = this.partida.modo.constructor;
    const val = [m.valorSuperviviente(0), m.valorSuperviviente(1)];
    setTimeout(() => {
      const fondo = h('div', { class: 'modal resultado' }, h('div', { class: 'caja-modal' },
        h('img', { class: 'emblema-res', src: ui(gano ? 'ico_activada' : empate ? 'ico_escudo' : 'ico_calavera') }),
        h('h1', { class: gano ? 'victoria' : empate ? 'empate' : 'derrota' }, gano ? '¡VICTORIA!' : empate ? 'EMPATE' : 'DERROTA'),
        h('p', { class: 'motivo' }, r.motivo),
        h('table', { class: 'estadisticas' },
          h('tr', {}, h('th', {}, ''), h('th', {}, RAZA[m.equipos[0].raza].nombre + ' (tú)'), h('th', {}, RAZA[m.equipos[1].raza].nombre)),
          h('tr', {}, h('td', {}, 'Bajas sufridas'), h('td', {}, m.bajas[0]), h('td', {}, m.bajas[1])),
          h('tr', {}, h('td', {}, 'Valor superviviente'), h('td', {}, val[0].toFixed(1)), h('td', {}, val[1].toFixed(1))),
          h('tr', {}, h('td', {}, 'Duración'), h('td', { colspan: 2 }, fmtT(m.t)))),
        h('p', { class: 'modo-res' }, M.nombre),
        h('div', { class: 'botones' },
          h('button', { class: 'btn btn-secundario', onclick: () => fondo.remove() }, 'Ver el campo'),
          h('button', { class: 'btn btn-secundario', onclick: () => { this.destruir(); this.opciones.alRepetir && this.opciones.alRepetir(); } }, 'Repetir'),
          h('button', { class: 'btn btn-principal', onclick: () => this.salir() }, 'Menú principal'))));
      this.capa.append(fondo);
    }, 1200);
  }

  // =================== ratón y teclado ===================
  conectarEventos() {
    const L = this.escena.lienzo;
    L.addEventListener('contextmenu', e => e.preventDefault());
    let izq = null, der = null;
    L.addEventListener('mousedown', e => {
      if (e.button === 0) izq = { x: e.offsetX, y: e.offsetY, caja: false };
      if (e.button === 2) der = { x: e.offsetX, y: e.offsetY, arrastre: false, p0: this.escena.rayoTerreno(e.offsetX, e.offsetY) };
    });
    L.addEventListener('mousemove', e => {
      if (izq && (Math.abs(e.offsetX - izq.x) > 6 || Math.abs(e.offsetY - izq.y) > 6)) {
        izq.caja = true;
        const x = Math.min(izq.x, e.offsetX), y = Math.min(izq.y, e.offsetY), w = Math.abs(e.offsetX - izq.x), hh = Math.abs(e.offsetY - izq.y);
        Object.assign(this.cajaSel.style, { display: 'block', left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' });
      }
      if (der && der.p0 && (Math.abs(e.offsetX - der.x) > 10 || Math.abs(e.offsetY - der.y) > 10)) {
        der.arrastre = true;
        const p1 = this.escena.rayoTerreno(e.offsetX, e.offsetY);
        if (p1) this.previsualizar(this.destinosLinea(der.p0, p1));
      }
      this.hover = { x: e.offsetX, y: e.offsetY };
    });
    addEventListener('mouseup', e => {
      if (e.button === 0 && izq) {
        this.cajaSel.style.display = 'none';
        if (izq.caja) this.seleccionCaja(izq, { x: e.offsetX, y: e.offsetY }, e.shiftKey);
        else if (e.target === L) this.clicSeleccion(e.offsetX, e.offsetY, e.shiftKey);
        izq = null;
      }
      if (e.button === 2 && der) {
        this.previsualizar(null);
        if (e.target === L || der.arrastre) {
          if (der.arrastre) { const p1 = this.escena.rayoTerreno(e.offsetX, e.offsetY); if (p1) this.ordenarDestinos(this.destinosLinea(der.p0, p1), e.shiftKey); }
          else this.clicOrden(e.offsetX, e.offsetY, e.shiftKey);
        }
        der = null;
      }
    });
    L.addEventListener('dblclick', e => { const f = this.formacionEn(e.offsetX, e.offsetY); if (f) this.cam.centrarEn(f.centro.x, f.centro.z); });
    // minimapa
    const mini = this.mini;
    const enMini = e => { const r = mini.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * this.mapa.ancho, z: (e.clientY - r.top) / r.height * this.mapa.alto }; };
    let arrMini = false;
    mini.addEventListener('mousedown', e => { if (e.button === 0) { arrMini = true; const p = enMini(e); this.cam.centrarEn(p.x, p.z); } });
    mini.addEventListener('mousemove', e => { if (arrMini) { const p = enMini(e); this.cam.centrarEn(p.x, p.z); } });
    addEventListener('mouseup', () => arrMini = false);
    mini.addEventListener('contextmenu', e => { e.preventDefault(); const p = enMini(e); this.ordenarDestinos(this.destinosGrupo(p), e.shiftKey); });
    // teclado
    this._tecla = e => {
      if (e.target.closest && e.target.closest('input,select,textarea')) return;
      if (e.code === 'Space') { e.preventDefault(); this.alternarPausa(); }
      else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' || e.code === 'Digit4') { const fo = FORMACIONES[+e.code.slice(-1) - 1]; this.ordenSel({ tipo: 'formacion', forma: fo.id }); }
      else if (e.code === 'Delete' || e.code === 'KeyX') this.ordenSel({ tipo: 'detener' });
      else if (e.code === 'KeyG') this.seleccionarGeneral(true);
      else if (e.code === 'KeyH') this.usarHabilidad();
      else if (e.code === 'KeyA' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.seleccion = new Set(this.mundo.delEquipo(this.equipo)); this.firmaSel = null; }
      else if (e.code === 'Escape') { if (!this.ayuda.classList.contains('oculto')) this.ayuda.classList.add('oculto'); else { this.seleccion.clear(); this.infoEnemiga = null; this.firmaSel = null; } }
    };
    addEventListener('keydown', this._tecla);
  }

  // Formación cuyo soldado visible está más cerca del cursor (en píxeles).
  formacionEn(px, py, soloPropias = false, soloEnemigas = false) {
    let mejor = null, md = 24 * 24;
    for (const f of this.mundo.formaciones) {
      if (!f.viva || (soloPropias && f.equipo !== this.equipo) || (soloEnemigas && f.equipo === this.equipo)) continue;
      if (!this.mundo.esVisible(this.equipo, f)) continue;
      for (const m of f.miembros) {
        if (!m.vivo) continue;
        const p = this.escena.proyectar(m.x, m.y + 1, m.z); if (!p.visible) continue;
        const d = (p.x - px) ** 2 + (p.y - py) ** 2;
        if (d < md) { md = d; mejor = f; }
      }
    }
    return mejor;
  }
  clicSeleccion(px, py, mas) {
    const f = this.formacionEn(px, py);
    this.infoEnemiga = null;
    if (!f) { if (!mas) this.seleccion.clear(); }
    else if (f.equipo !== this.equipo) { if (!mas) this.seleccion.clear(); this.infoEnemiga = f; }
    else if (mas) { if (this.seleccion.has(f)) this.seleccion.delete(f); else this.seleccion.add(f); }
    else this.seleccion = new Set([f]);
    this.firmaSel = null;
    if (f) sonido('clic');
  }
  seleccionCaja(a, b, mas) {
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    const nuevas = this.mundo.delEquipo(this.equipo).filter(f => f.miembros.some(m => { if (!m.vivo) return false; const p = this.escena.proyectar(m.x, m.y + 0.8, m.z); return p.visible && p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1; }));
    if (!mas) this.seleccion = new Set();
    for (const f of nuevas) this.seleccion.add(f);
    this.infoEnemiga = null; this.firmaSel = null;
  }
  clicOrden(px, py, encolar) {
    const sel = [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo);
    if (!sel.length) return;
    const enemigo = this.partida.fase === 'batalla' ? this.formacionEn(px, py, false, true) : null;
    if (enemigo) {
      for (const f of sel) this.mundo.ordenar(f, { tipo: 'atacar', objetivo: enemigo }, encolar);
      this.marcaAtaque(enemigo); sonido('clic'); this.firmaSel = null; this.tLineas = 0;
      return;
    }
    const p = this.escena.rayoTerreno(px, py); if (!p) return;
    this.ordenarDestinos(this.destinosGrupo(p), encolar);
  }

  // Destinos para un grupo al hacer clic: en fila, mirando en la dirección del movimiento.
  destinosGrupo(p) {
    const sel = [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo);
    if (!sel.length) return [];
    const cx = sel.reduce((s, f) => s + f.centro.x, 0) / sel.length, cz = sel.reduce((s, f) => s + f.centro.z, 0) / sel.length;
    let dir = Math.hypot(p.x - cx, p.z - cz) > 6 ? Math.atan2(p.x - cx, p.z - cz) : sel[0].dir;
    if (this.partida.fase === 'despliegue') dir = this.partida.direccionEquipo(this.equipo);
    if (sel.length === 1) return [{ f: sel[0], x: p.x, z: p.z, dir }];
    const rx = Math.cos(dir), rz = -Math.sin(dir);
    const ord = sel.slice().sort((a, b) => ((a.centro.x - cx) * rx + (a.centro.z - cz) * rz) - ((b.centro.x - cx) * rx + (b.centro.z - cz) * rz));
    const anchos = ord.map(f => f.anchura() + 4), total = anchos.reduce((a, b) => a + b, 0);
    let x = -total / 2;
    return ord.map((f, k) => { const l = x + anchos[k] / 2; x += anchos[k]; return { f, x: p.x + rx * l, z: p.z + rz * l, dir }; });
  }
  // Destinos al arrastrar con clic derecho: línea con anchura y orientación.
  destinosLinea(a, b) {
    const sel = [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo);
    if (!sel.length) return [];
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1;
    // la orientación es perpendicular a la línea, alejándose de la cámara
    let fx = dz / L, fz = -dx / L;
    const cx = this.cam.obj.x - this.escena.camara.position.x, cz = this.cam.obj.z - this.escena.camara.position.z;
    if (fx * cx + fz * cz < 0) { fx = -fx; fz = -fz; }
    const dir = Math.atan2(fx, fz);
    const rx = dx / L, rz = dz / L;
    const ord = sel.slice().sort((p, q) => ((p.centro.x - a.x) * rx + (p.centro.z - a.z) * rz) - ((q.centro.x - a.x) * rx + (q.centro.z - a.z) * rz));
    const totalN = ord.reduce((s, f) => s + f.nVivos * f.s.sep, 0);
    let x = 0;
    return ord.map(f => {
      const w = L * (f.nVivos * f.s.sep) / totalN, l = x + w / 2; x += w;
      const cols = Math.max(1, Math.min(f.nVivos, Math.round((w - 2) / f.sep()) + 1));
      return { f, x: a.x + rx * l, z: a.z + rz * l, dir, cols };
    });
  }
  ordenarDestinos(destinos, encolar) {
    if (!destinos.length) return;
    if (this.partida.fase === 'despliegue') {
      const zona = this.mapa.zonas.despliegue[this.equipo];
      for (const d of destinos) {
        const x = Math.min(Math.max(d.x, zona.x + 2), zona.x + zona.w - 2), z = Math.min(Math.max(d.z, zona.z + 2), zona.z + zona.h - 2);
        const p = this.mapa.puntoLibre(x, z);
        if (d.cols) d.f.cols = d.cols;
        d.f.colocar(p.x, p.z, d.dir);
        for (const m of d.f.miembros) m.y = this.mapa.alturaPaso(m.x, m.z);
      }
      sonido('clic');
      return;
    }
    for (const d of destinos) this.mundo.ordenar(d.f, { tipo: 'mover', x: d.x, z: d.z, dir: d.dir, cols: d.cols }, encolar);
    this.marcaDestino(destinos);
    sonido('clic'); this.firmaSel = null; this.tLineas = 0;
  }

  // =================== dibujo de órdenes ===================
  previsualizar(destinos) {
    if (this.fantasmas) { this.escena.escena.remove(this.fantasmas); this.fantasmas = null; }
    if (!destinos || !destinos.length) return;
    const g = new THREE.Group();
    const geo = new THREE.CircleGeometry(0.45, 12); geo.rotateX(-Math.PI / 2);
    const total = destinos.reduce((s, d) => s + d.f.nVivos, 0);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x9fe870, transparent: true, opacity: 0.8, depthTest: false }), total);
    im.renderOrder = 11;
    let k = 0; const m4 = new THREE.Matrix4();
    for (const d of destinos) {
      const f = d.f, cols = f.cols; if (d.cols) f.cols = d.cols;
      const forma = f.forma; if (d.cols && f.forma !== 'dispersa') f.forma = 'linea';
      const slots = f.slots(d.x, d.z, d.dir); f.cols = cols; f.forma = forma;
      for (const s of Object.values(slots)) { m4.makeTranslation(s.x, this.mapa.alturaPaso(s.x, s.z) + 0.3, s.z); im.setMatrixAt(k++, m4); }
      const fl = this.escena.lineaSuelo([{ x: d.x, z: d.z }, { x: d.x + Math.sin(d.dir) * 5, z: d.z + Math.cos(d.dir) * 5 }], 0x9fe870);
      g.add(fl);
    }
    im.count = k; g.add(im);
    this.fantasmas = g; this.escena.escena.add(g);
  }
  marcaDestino(destinos) {
    for (const d of destinos) {
      const c = this.escena.circuloSuelo(d.x, d.z, 1.5, 0x9fe870, 0.9, 20);
      this.escena.escena.add(c);
      let t = 0; const anim = () => { t += 0.05; c.scale.setScalar(1 + t * 0.5); c.material.opacity = 0.9 * (1 - t); if (t < 1) requestAnimationFrame(anim); else this.escena.escena.remove(c); };
      anim();
    }
  }
  marcaAtaque(f) {
    const c = this.escena.circuloSuelo(f.centro.x, f.centro.z, f.anchura() / 2 + 3, 0xff4040, 0.9, 32);
    this.escena.escena.add(c);
    let t = 0; const anim = () => { t += 0.04; c.material.opacity = 0.9 * (1 - t); if (t < 1) requestAnimationFrame(anim); else this.escena.escena.remove(c); };
    anim();
  }
  dibujarOrdenes() {
    const g = this.escena.lineasOrden;
    for (const c of [...g.children]) { g.remove(c); c.geometry.dispose(); }
    const sel = [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo);
    const mostrarTodo = this.pausa;
    const lista = mostrarTodo ? this.mundo.delEquipo(this.equipo) : sel;
    for (const f of lista) {
      const esSel = this.seleccion.has(f);
      const o = f.orden;
      let desde = { x: f.centro.x, z: f.centro.z };
      const trazar = (ord, discontinua) => {
        if (ord.tipo === 'mover') {
          const pts = [desde, ...(ord.ruta && ord.ruta.length ? ord.ruta : [{ x: ord.x, z: ord.z }])];
          g.add(this.escena.lineaSuelo(pts, esSel ? 0x9fe870 : 0x6fae50, 1, discontinua));
          desde = pts[pts.length - 1];
        } else if (ord.tipo === 'atacar' && ord.objetivo.viva) {
          g.add(this.escena.lineaSuelo([desde, ord.objetivo.centro], esSel ? 0xff5040 : 0xb04030, 1, discontinua));
          desde = ord.objetivo.centro;
        }
      };
      if (o && !o.auto) trazar(o, false);
      for (const c of f.cola) trazar(c, true);
    }
    // círculo de influencia del general seleccionado
    const gs = this.partida.modo.sistemas.generales;
    if (gs) {
      const gen = gs.general(this.equipo);
      if (gen && gen.viva && (this.seleccion.has(gen) || gs.activa(gen))) {
        g.add(this.escena.circuloSuelo(gen.centro.x, gen.centro.z, gen.s.liderazgo, 0xffd75a, 0.9));
        if (gs.activa(gen)) g.add(this.escena.circuloSuelo(gen.centro.x, gen.centro.z, gen.habilidad.radio, 0xffffff, 0.5));
      }
    }
  }

  // =================== etiquetas de unidad ===================
  actualizarEtiquetas() {
    const vistas = new Set();
    const gs = this.partida.modo.sistemas.generales;
    for (const f of this.mundo.formaciones) {
      if (!f.viva || !this.mundo.esVisible(this.equipo, f)) continue;
      // punto más alto de la formación
      let ymax = -Infinity; for (const m of f.miembros) if (m.vivo) ymax = Math.max(ymax, m.y);
      const alto = f.cat === 'colosos' ? 6 : f.cat === 'caballeria' ? 3.6 : f.esGeneral ? 3.2 : 2.8;
      const p = this.escena.proyectar(f.centro.x, ymax + alto, f.centro.z);
      if (!p.visible || p.x < -50 || p.y < -50 || p.x > innerWidth + 50 || p.y > innerHeight + 50) continue;
      vistas.add(f.id);
      let e = this.etiquetas.get(f.id);
      if (!e) {
        const r = RAZA[f.raza];
        e = h('div', { class: 'etiqueta ' + (f.equipo === this.equipo ? 'propia' : 'enemiga') + (f.esGeneral ? ' general' : '') },
          h('img', { src: ui(f.esGeneral ? 'general_' + f.raza : r.estandarte) }), h('span', { class: 'cnt' }), h('div', { class: 'barra' }, h('i', { class: 'vida' })));
        e.addEventListener('mousedown', ev => {
          ev.stopPropagation();
          if (ev.button === 0) { if (f.equipo === this.equipo) { if (ev.shiftKey) this.seleccion.add(f); else this.seleccion = new Set([f]); this.infoEnemiga = null; } else { this.infoEnemiga = f; } this.firmaSel = null; }
          if (ev.button === 2 && f.equipo !== this.equipo && this.partida.fase === 'batalla') { this.ordenSel({ tipo: 'atacar', objetivo: f }, ev.shiftKey); this.marcaAtaque(f); }
        });
        e.addEventListener('contextmenu', ev => ev.preventDefault());
        e.addEventListener('dblclick', () => this.cam.centrarEn(f.centro.x, f.centro.z));
        this.capaEtiquetas.append(e); this.etiquetas.set(f.id, e);
      }
      e.style.transform = `translate(${p.x | 0}px, ${p.y | 0}px)`;
      const esc = Math.max(0.6, Math.min(1, 170 / this.cam.dist));
      e.style.setProperty('--esc', esc);
      e.classList.toggle('sel', this.seleccion.has(f));
      e.classList.toggle('combate', f.enCombate);
      e.classList.toggle('liderada', !!f.liderado && gs && !f.esGeneral);
      const cnt = f.esGeneral ? '★' : f.nVivos;
      const ce = e.children[1]; if (ce.textContent != cnt) ce.textContent = cnt;
      e.children[2].firstChild.style.width = (f.fraccion * 100).toFixed(0) + '%';
      const port = this.modoPortador && this.modoPortador(f);
      e.classList.toggle('portador', !!port);
    }
    for (const [id, e] of this.etiquetas) if (!vistas.has(id)) { if (e.style.display !== 'none') e.style.display = 'none'; } else if (e.style.display === 'none') e.style.display = '';
  }

  // =================== elementos de cada modo ===================
  construirMarcasModo() {
    const modo = this.partida.modo, E = this.escena, m = this.mundo;
    this.marcas = new THREE.Group(); E.escena.add(this.marcas);
    if (modo.sistemas.bases) {
      const bs = modo.sistemas.bases, fs = modo.sistemas.banderas;
      this.spritesBandera = [];
      for (const b of bs.bases) {
        const col = b.equipo === this.equipo ? 0x4aa3ff : 0xff4a3d;
        this.marcas.add(E.circuloSuelo(b.x, b.z, b.radioEntrega, col, 0.95));
        this.marcas.add(E.circuloSuelo(b.x, b.z, b.radioEntrega - 0.6, col, 0.5));
        const est = E.sprite(`ui/${RAZA[m.equipos[b.equipo].raza].estandarte}.webp`, 5, 3.4);
        est.position.set(b.x + b.radioEntrega * 0.8, m.mapa.altura(b.x + b.radioEntrega * 0.8, b.z) - 0.2, b.z);
        this.marcas.add(est);
        const pedestal = E.sprite('ui/bandera_captura.webp', 2.2, 2.2);
        pedestal.position.set(b.x, m.mapa.altura(b.x, b.z) - 0.1, b.z); this.marcas.add(pedestal);
      }
      for (const b of fs.banderas) {
        const s = E.sprite(`ui/${RAZA[m.equipos[b.equipo].raza].bandera}.webp`, 3.2, 4.8);
        this.marcas.add(s); this.spritesBandera.push(s);
      }
      this.modoPortador = f => fs.banderas.some(b => b.portador && b.portador.f === f);
      // etiquetas de bandera
      this.etiqBandera = fs.banderas.map(b => { const e = h('div', { class: 'etiqueta-bandera ' + (b.equipo === this.equipo ? 'propia' : 'enemiga') }); this.capaEtiquetas.append(e); return e; });
    }
  }
  actualizarMarcasModo() {
    const modo = this.partida.modo, m = this.mundo;
    if (modo.sistemas.banderas) {
      const fs = modo.sistemas.banderas;
      fs.banderas.forEach((b, k) => {
        const s = this.spritesBandera[k];
        let y = m.mapa.alturaPaso(b.x, b.z);
        if (b.estado === 'portada') y += b.portador.f.cat === 'caballeria' ? 2.8 : 1.6;
        s.position.set(b.x + (b.estado === 'portada' ? 0.3 : 0), y, b.z);
        s.material.opacity = b.estado === 'caida' ? 0.6 + 0.4 * Math.abs(Math.sin(this.escena.reloj * 4)) : 1;
        const e = this.etiqBandera[k];
        const p = this.escena.proyectar(b.x, y + 4.2, b.z);
        const mostrar = b.estado !== 'base' && p.visible;
        e.style.display = mostrar ? '' : 'none';
        if (mostrar) { e.style.transform = `translate(${p.x | 0}px, ${p.y | 0}px)`; e.textContent = b.estado === 'portada' ? '⚑ ¡robada!' : `⚑ ${Math.ceil(TIEMPO_RETORNO - b.tCaida)} s`; }
      });
    }
  }

  // =================== minimapa ===================
  pintarFondoMinimapa(w, hh) {
    const c = document.createElement('canvas'); c.width = w; c.height = hh;
    const x = c.getContext('2d'), img = x.createImageData(w, hh), M = this.mapa;
    const cols = SUELOS.map(s => [parseInt(s.color.slice(1, 3), 16), parseInt(s.color.slice(3, 5), 16), parseInt(s.color.slice(5, 7), 16)]);
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
      const px = (i + 0.5) / w * M.ancho, pz = (j + 0.5) / hh * M.alto;
      const t = M.tipoSuelo(px, pz), c0 = cols[t.id];
      const hgt = M.altura(px, pz), hx = M.altura(px + 1, pz), sombra = 1 + (hx - hgt) * 0.25 + hgt * 0.02;
      const k = (j * w + i) * 4;
      img.data[k] = Math.min(255, c0[0] * sombra); img.data[k + 1] = Math.min(255, c0[1] * sombra); img.data[k + 2] = Math.min(255, c0[2] * sombra); img.data[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    x.fillStyle = 'rgba(20,30,10,0.55)';
    for (const o of M.objetos) { const r = Math.max(1, (o.s || 1) * 1.2 * w / M.ancho * 1.5); x.beginPath(); x.arc(o.x / M.ancho * w, o.z / M.alto * hh, r, 0, 7); x.fill(); }
    return c;
  }
  dibujarMinimapa() {
    const c = this.mini, x = c.getContext('2d'), w = c.width, hh = c.height, M = this.mapa;
    const sx = w / M.ancho, sz = hh / M.alto;
    x.drawImage(this.fondoMini, 0, 0);
    if (this.partida.fase === 'despliegue') {
      const z = M.zonas.despliegue[0]; x.strokeStyle = '#4aa3ff'; x.lineWidth = 1.5; x.strokeRect(z.x * sx, z.z * sz, z.w * sx, z.h * sz);
    }
    const modo = this.partida.modo;
    if (modo.sistemas.bases) for (const b of modo.sistemas.bases.bases) { x.strokeStyle = b.equipo === this.equipo ? '#4aa3ff' : '#ff4a3d'; x.lineWidth = 2; x.beginPath(); x.arc(b.x * sx, b.z * sz, b.radioEntrega * sx, 0, 7); x.stroke(); }
    for (const f of this.mundo.formaciones) {
      if (!f.viva || !this.mundo.esVisible(this.equipo, f)) continue;
      const propia = f.equipo === this.equipo;
      x.fillStyle = this.seleccion.has(f) ? '#fff6a0' : propia ? '#4aa3ff' : '#ff4a3d';
      if (f.esGeneral) {
        x.save(); x.translate(f.centro.x * sx, f.centro.z * sz); x.fillStyle = propia ? '#ffd75a' : '#ff9a3d'; x.strokeStyle = '#000'; x.lineWidth = 1;
        x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.5 : 6, a = k / 10 * Math.PI * 2 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke(); x.restore();
        continue;
      }
      for (const m of f.miembros) if (m.vivo) x.fillRect(m.x * sx - 1, m.z * sz - 1, 2.2, 2.2);
    }
    if (modo.sistemas.banderas) for (const b of modo.sistemas.banderas.banderas) {
      x.fillStyle = b.equipo === this.equipo ? '#9fd0ff' : '#ffb0a0'; x.strokeStyle = '#000';
      const bx = b.x * sx, bz = b.z * sz;
      x.beginPath(); x.moveTo(bx, bz); x.lineTo(bx, bz - 10); x.lineTo(bx + 7, bz - 7); x.lineTo(bx, bz - 4); x.fill(); x.stroke();
      if (b.estado !== 'base') { x.strokeStyle = '#ffd75a'; x.beginPath(); x.arc(bx, bz - 5, 7 + Math.sin(performance.now() / 150) * 2, 0, 7); x.stroke(); }
    }
    // vista de la cámara
    const esq = [[0, 0], [innerWidth, 0], [innerWidth, innerHeight], [0, innerHeight]].map(([a, b]) => this.escena.rayoTerreno(a, b));
    if (esq.every(Boolean)) { x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 1; x.beginPath(); esq.forEach((p, k) => k ? x.lineTo(p.x * sx, p.z * sz) : x.moveTo(p.x * sx, p.z * sz)); x.closePath(); x.stroke(); }
  }
}
