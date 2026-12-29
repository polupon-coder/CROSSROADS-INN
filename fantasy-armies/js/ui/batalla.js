// Pantalla de batalla: une la escena 3D, la cámara, el ratón/teclado, el HUD, el minimapa,
// la pausa táctica y los elementos propios de cada modo de juego.
import { tr, idioma, cambiarIdioma } from '../i18n.js';
import * as THREE from 'three';
import { Escena, TONO_RAZA } from '../render/escena.js';
import { DragonVisual } from '../render/dragon.js';
import { PeligrosVisual } from '../render/peligros.js';
import { conGusano } from '../peligros.js';
import { Fauna } from '../render/fauna.js';
import { Niebla } from '../render/niebla.js';
import { Clima } from '../render/clima.js';
import { Humo } from '../render/humo.js';
import { Ambiente } from '../render/ambiente.js';
const PRESENTACION = false; // tomas de los ejércitos antes de la batalla (desactivadas)
import { CamaraRTS } from './camara.js';
import { sonido, sonidoTropa, TONO_TROPA, silenciar, silenciado, ambiente, marcha, musica } from './audio.js';
import { RAZA, GENERALES, FORMACIONES, POSTURAS, SUELOS, CATEGORIA, REGLAS_TERRENO, EQUIPO_GOBLINS, COLORES_EQUIPO } from '../datos.js';
import { urlActivo, miniatura, textura } from '../activos.js';
import { modeloDe } from '../datos.js';
import { VistaFortaleza, logoRaza } from '../render/fortaleza.js';
import { distEstructura } from '../fortaleza.js';
import { TIEMPO_TOMA } from '../modos/sistemasFortaleza.js';
import { GEMA, GEMAS, usarGema, claseGema, motivoGemaInutil } from '../gemas.js';
import { ESPECIAL, ESPECIALES, especialesDe, usarEspecial, motivoEspecialInutil } from '../especiales.js';
import { codificarOrden, aplicarOrden, grabarEventos, instantanea, aplicarInstantanea, suavizar } from '../red/sincronia.js';

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const h = (tag, attrs = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null) e.setAttribute(k, k === 'title' ? tr(v) : v);
  }
  for (const c of hijos.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(tr(c)));
  return e;
};
const fmtT = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ui = n => urlActivo(`ui/${n}.webp`);
// vídeo corto del general al acabar (victoria: señala; derrota: se tapa la cara). Mientras carga: su retrato fijo.
function videoFin(gano, raza) {
  const n = (gano ? 'victoria_' : 'derrota_') + raza;
  const v = document.createElement('video');
  v.className = 'general-vencedor'; v.muted = true; v.playsInline = true; v.autoplay = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  v.poster = ui('general_' + raza); v.src = urlActivo(`ui/video/${n}.mp4`);
  v.play?.()?.catch?.(() => {});
  return v;
}
// Pantalla completa y orientación horizontal (en móviles que lo permiten).
export function pantallaCompleta(forzar) {
  const d = document.documentElement;
  if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {});
  else if (document.fullscreenElement && !forzar) document.exitFullscreen();
}

// Iconos de formación y postura (columna izquierda)
const svgI = d => `<svg viewBox="0 0 32 32" width="22" height="22" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const pt = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" stroke="none"/>`;
const FORMAS_UI = FORMACIONES.filter(f => f.id !== 'columna'); // la columna ya no se ofrece al jugador
const ICONO_ORDEN = {
  linea: svgI([4, 10, 16, 22, 28].map(x => pt(x, 16)).join('')),
  bloque: svgI([9, 16, 23].flatMap(x => [9, 16, 23].map(y => pt(x, y))).join('')),
  columna: svgI([4, 10, 16, 22, 28].map(y => pt(16, y)).join('')),
  dispersa: svgI([[6, 7], [19, 5], [27, 14], [11, 17], [22, 24], [5, 27], [15, 28]].map(([x, y]) => pt(x, y)).join('')),
  agresiva: svgI('<path fill="none" d="M6 6l14 14M26 6L12 20M8 22l4 4M24 22l-4 4M5 25l3-3M27 25l-3-3"/>'),
  defensiva: svgI('<path fill="none" d="M16 4l10 4v7c0 7-5 11-10 13C11 26 6 22 6 15V8z"/>'),
  mantener: svgI('<path fill="none" d="M16 7v20M10 13h12M7 20c1 5 5 7 9 7s8-2 9-7"/><circle cx="16" cy="6" r="2.5" fill="none"/>'),
};

export class Batalla {
  constructor(contenedor, partida, opciones = {}) {
    this.raiz = contenedor; this.partida = partida; this.mundo = partida.mundo; this.mapa = partida.mundo.mapa;
    this.opciones = opciones;
    this.tipo = partida.config.tipo || 'ia'; // 'ia' | 'local' | 'anfitrion' | 'invitado'
    this.equipo = opciones.equipo ?? (this.tipo === 'invitado' ? 1 : 0);
    this.red = opciones.red || null;
    this.repeticion = !!opciones.repeticion; // viendo una batalla ya jugada: sin órdenes
    this.eventosRed = [];
    this.seleccion = new Set();
    this.pausa = false; this.velocidad = 1;
    this.infoEnemiga = null;
    this.etiquetas = new Map();
  }

  // 0 = azul, 1 = rojo. En el mismo dispositivo cada jugador conserva su color; si no, el propio es azul.
  // Con varios ejércitos cada rival tiene su color (1…6); los goblins, el último.
  colorDe(e) {
    if (e === EQUIPO_GOBLINS) return COLORES_EQUIPO.length - 1;
    if (this.tipo === 'local') return e;
    if (e === this.equipo) return 0;
    return this.mundo.equipos.length > 2 ? (e < this.equipo ? e + 1 : e) : 1;
  }
  hexDe(e) { return '#' + COLORES_EQUIPO[this.colorDe(e)].toString(16).padStart(6, '0'); }
  get nEquipos() { return this.mundo.equipos.length; }
  // rival principal: con varios ejércitos, el más cercano que siga en pie
  get rival() {
    if (this.nEquipos === 2) return 1 - this.equipo;
    const m = this.mundo;
    if (this._rival != null && m.t < (this._rivalHasta || 0) && m.formaciones.some(f => f.equipo === this._rival && f.viva)) return this._rival;
    const mias = m.formaciones.filter(f => f.equipo === this.equipo && f.viva);
    const c = mias.length ? { x: mias.reduce((s, f) => s + f.centro.x, 0) / mias.length, z: mias.reduce((s, f) => s + f.centro.z, 0) / mias.length } : { x: this.mapa.ancho / 2, z: this.mapa.alto / 2 };
    let mejor = null, md = Infinity;
    for (let e = 0; e < this.nEquipos; e++) {
      if (e === this.equipo) continue;
      const suyas = m.formaciones.filter(f => f.equipo === e && f.viva && !f.esGeneral); if (!suyas.length) continue;
      const d = Math.min(...suyas.map(f => Math.hypot(f.centro.x - c.x, f.centro.z - c.z)));
      if (d < md) { md = d; mejor = e; }
    }
    this._rival = mejor ?? (this.equipo ? 0 : 1); this._rivalHasta = m.t + 3;
    return this._rival;
  }
  ordenar(f, orden, encolar = false) {
    if ((orden.tipo === 'mover' || orden.tipo === 'atacar') && this.partida.fase === 'batalla') sonidoTropa(f.cat, true);
    if (this.tipo === 'invitado') { if (this.red) this.red.enviar(codificarOrden(this.mundo, f, orden, encolar)); if (orden.tipo === 'formacion' || orden.tipo === 'postura') this.mundo.ordenar(f, orden); return; }
    if (this.repeticion) return;
    this.partida.comando({ c: 'orden', f, o: orden, e: encolar });
  }

  async iniciar() {
    musica('batalla');
    const cargaPrevia = this.raiz.querySelector(':scope > .cargando'); // se conserva la pantalla de carga (p. ej. el duelo)
    this.raiz.innerHTML = '';
    this.raiz.classList.add('batalla');
    this.raiz.classList.toggle('en-repeticion', this.repeticion);
    const vista = this.vista = h('div', { class: 'vista3d' });
    this.raiz.append(vista);
    // pantalla de carga con el logo mientras se preparan el terreno y las tropas (juego.js la retira)
    if (cargaPrevia) this.raiz.append(cargaPrevia);
    else this.raiz.insertAdjacentHTML('beforeend', '<div class="cargando"><img class="logo-carga" src="assets/ui/emblema.webp" alt="Fantasy Armies"><p class="parpadeo">Cargando…</p></div>');
    this.escena = new Escena(vista, this.mapa);
    this.clima = new Clima(this.escena, this.mundo.semilla); // hora del día y tiempo de esta batalla
    await this.escena.cargar();
    await this.escena.prepararTropas(this.mundo);
    if (this.mapa.fortaleza) this.vistaFortaleza = new VistaFortaleza(this.escena, this.mundo);
    this.cam = new CamaraRTS(this.escena.camara, this.escena.lienzo, this.mapa);
    const zona = this.mapa.zonas.despliegue[this.equipo];
    // encuadre tipo diorama: casi todo el campo de batalla a la vista, algo desplazado hacia tu lado
    const tam = Math.max(this.mapa.ancho, this.mapa.alto);
    // vista recta: el lado largo del mapa queda en horizontal y llena la pantalla apaisada
    const dir = this.partida.direccionEquipo(this.equipo);
    const anchoVisto = Math.abs(Math.cos(dir)) * this.mapa.ancho + Math.abs(Math.sin(dir)) * this.mapa.alto;
    const aspecto = Math.max(1, this.vista.clientWidth / Math.max(1, this.vista.clientHeight));
    this.cam.max = anchoVisto / (2 * Math.tan(9 * Math.PI / 180) * aspecto) * 1.15; // poco más que el campo completo
    this.cam.dist = anchoVisto / (2 * Math.tan(9 * Math.PI / 180) * aspecto) * 0.98;
    this.cam.centrarEn(this.mapa.ancho / 2 * 0.85 + (zona.x + zona.w / 2) * 0.15, this.mapa.alto / 2 * 0.85 + (zona.z + zona.h / 2) * 0.15);
    this.cam.yaw = this.partida.direccionEquipo(this.equipo) + Math.PI;
    this.cam.alCambiar = d => { const f = this.escena.escena.fog; f.near = d * 1.35; f.far = d * 2.6; }; // niebla oscura que difumina lo lejano
    this.construirHUD();
    { // límite del campo: línea blanca sobre el terreno
      const M = this.mapa, e = 0.3, b = [{ x: e, z: e }, { x: M.ancho - e, z: e }, { x: M.ancho - e, z: M.alto - e }, { x: e, z: M.alto - e }, { x: e, z: e }];
      // cinta blanca gruesa pegada al terreno, con un brillo que recorre el borde y un latido suave
      const pos = [], uv = [], idx = [], W = 0.9; let s = 0;
      for (let k = 0; k < 4; k++) {
        const a = b[k], c = b[k + 1], L = Math.hypot(c.x - a.x, c.z - a.z), n = Math.ceil(L);
        const nx = -(c.z - a.z) / L, nz = (c.x - a.x) / L; // hacia dentro del campo
        for (let q = 0; q <= n; q++) {
          const x = a.x + (c.x - a.x) * q / n, z = a.z + (c.z - a.z) * q / n, y = this.escena.terreno.alturaDibujo(x, z, 0) + 0.45;
          const i0 = pos.length / 3;
          pos.push(x, y, z, x + nx * W, this.escena.terreno.alturaDibujo(x + nx * W, z + nz * W, 0) + 0.45, z + nz * W);
          uv.push((s + L * q / n) / 6, 0, (s + L * q / n) / 6, 1);
          if (q < n) idx.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
        }
        s += L;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 8; const cx = cv.getContext('2d');
      const gr = cx.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0.55)');
      cx.fillStyle = gr; cx.fillRect(0, 0, 128, 8);
      const tex = new THREE.CanvasTexture(cv); tex.wrapS = THREE.RepeatWrapping;
      const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); // por encima del terreno, sin cortarse
      const cinta = new THREE.Mesh(g, mat); cinta.renderOrder = 4;
      cinta.onBeforeRender = () => { const t = this.escena.reloj; tex.offset.x = -(t * 0.08) % 1; mat.opacity = 0.8 * Math.pow(0.5 + 0.5 * Math.sin(t * 2), 1.4); }; // late hasta casi desaparecer
      this.escena.escena.add(cinta);
    }
    this.crearRotador();
    this.crearGemas();
    for (const g of GEMAS) this.efectoGema({ id: g.id, x: -300, z: -300, radio: 3 }, true); // compila sus materiales antes de la batalla
    for (const e of ESPECIALES) this.efectoEspecial({ cat: e.cat, x: -300, z: -300, radio: 3, puntos: [{ x: -300, z: -300 }] }, true);
    this.escena.precalentarEfectos();
    this.construirMarcasModo();
    this.conectarEventos();
    this.entrarDespliegue();
    if (this.red) this.conectarRed();
    if (this.repeticion) { this.arrancar(); this.alternarPausa(false); }
    this.ultimo = performance.now();
    this.vivo = true;
    const bucle = () => { if (!this.vivo) return; this.cuadro(); this.raf = requestAnimationFrame(bucle); };
    bucle();
  }

  destruir() {
    this.vivo = false; cancelAnimationFrame(this.raf); ambiente(false);
    removeEventListener('keydown', this._tecla);
    this.escena.renderer.dispose();
    this.raiz.innerHTML = ''; this.raiz.classList.remove('batalla', 'en-repeticion');
  }

  // Desenfoque y oscurecido progresivos fuera del campo: una capa con backdrop-filter cuya máscara
  // deja nítido el rectángulo del mapa proyectado en pantalla y difumina cada vez más hacia fuera.
  ajustarDesenfoque() {
    if (!this.capaDesenfoque) { this.capaDesenfoque = h('div', { class: 'desenfoque-exterior' }); this.vista.append(this.capaDesenfoque); }
    const M = this.mapa, E = this.escena, ps = [[0, 0], [M.ancho, 0], [0, M.alto], [M.ancho, M.alto]].map(([x, z]) => E.proyectar(x, M.alturaPaso(Math.min(x, M.ancho - 0.1), Math.min(z, M.alto - 0.1)), z));
    const xs = ps.map(p => p.x), ys = ps.map(p => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const st = this.capaDesenfoque.style, k = Math.max(80, (x1 - x0) * 0.22); // transición larga: muy progresivo
    const firma = [x0, x1, y0, y1].map(Math.round).join(); if (firma === this._firmaDes) return; this._firmaDes = firma;
    st.setProperty('--x0', x0 - k * 0.3 + 'px'); st.setProperty('--x1', x1 + k * 0.3 + 'px'); st.setProperty('--y0', y0 - k * 0.3 + 'px'); st.setProperty('--y1', y1 + k * 0.3 + 'px'); st.setProperty('--k', k + 'px');
  }

  // =================== bucle ===================
  cuadro() {
    const ahora = performance.now(), dt = Math.min(0.1, (ahora - this.ultimo) / 1000); this.ultimo = ahora;
    if (this.cine) this.actualizarCine(dt); else this.cam.actualizar(dt);
    if (this.meridianos && this.yawEsfera !== this.cam.yaw) { // la esfera del botón de giro sigue a la cámara
      const y = this.yawEsfera = this.cam.yaw; this.meridianos[0].setAttribute('rx', (9.6 * Math.abs(Math.cos(y))).toFixed(2)); this.meridianos[1].setAttribute('rx', (9.6 * Math.abs(Math.sin(y))).toFixed(2));
    }
    this.escena.terreno.ajustarLOD(this.cine ? this.cam.min : this.cam.dist);
    if (!this.cine) this.ajustarDesenfoque();
    // historial de fuerza de cada ejército para la gráfica final
    if (this.partida.fase === 'batalla' && !this.mundo.terminado) {
      this.historia ||= [];
      const t = this.mundo.t, u = this.historia[this.historia.length - 1];
      if (!u || t - u[0] >= 2) this.historia.push([t, ...this.mundo.equipos.map((_, e) => this.mundo.valorSuperviviente(e))]);
    }
    if (this.tipo === 'invitado') suavizar(this.mundo, dt);
    else if (!this.pausa && this.partida.fase === 'batalla') this.partida.avanzar(dt * this.velocidad);
    // sonido de fondo: viento en batalla y pasos de las tropas propias que marchan
    if ((this.tMarcha = (this.tMarcha || 0) - dt) <= 0) {
      this.tMarcha = 0.3;
      const enBatalla = this.partida.fase === 'batalla' && !this.mundo.terminado;
      ambiente(enBatalla);
      const mias = this.mundo.formaciones.filter(f => f.viva && f.equipo === this.equipo);
      const andan = mias.filter(f => f.orden && f.orden.tipo !== 'detener' && !f.enCombate).length;
      marcha(enBatalla && !this.pausa ? Math.min(1, andan / 4) : 0);
    }
    if (this.tipo === 'anfitrion' && this.red) {
      this.tRed = (this.tRed || 0) - dt;
      if (this.tRed <= 0) { this.tRed = this.nEquipos > 4 ? 0.2 : this.nEquipos > 2 ? 0.15 : 0.1; // con más ejércitos, instantáneas algo más espaciadas (más tropas por mensaje)
        const ev = this.eventosRed; this.eventosRed = []; this.red.enviar(instantanea(this.partida, { p: this.pausa, v: this.velocidad, ev, listo: !!this.listoYo })); }
    }
    for (const f of [...this.seleccion]) if (!f.viva) this.seleccion.delete(f);
    if (this.dragon) this.dragon.actualizar(this.mundo.t);
    (this.peligros ||= new PeligrosVisual(this.escena)).actualizar(this.mundo.t); // ents, géiseres y hielo se ven ya en el despliegue
    (this.fauna ||= new Fauna(this.escena)).actualizar(dt, this.mundo);
    (this.niebla ||= new Niebla(this.escena)).actualizar(dt);
    if (this.clima && this.cam) this.clima.actualizar(dt, this.cam.obj, this.cam.dist);
    (this.humo ||= new Humo(this.escena)).actualizar(dt);
    (this.ambiente ||= new Ambiente(this.escena)).actualizar(dt, this.mundo); // halos de cristal y lava, polvo al marchar, esquirlas
    this.escena.terreno.actualizarHuellas(dt, this.mundo); // rastro de las tropas en el suelo // fauna, niebla y humo: vida de ambiente
    this.escena.actualizar(dt, { despliegue: this.partida.fase === 'despliegue', equipoJugador: this.equipo, colorDe: e => this.colorDe(e), seleccion: this.seleccion, mundo: this.mundo });
    this.tLineas = (this.tLineas || 0) - dt;
    if (this.tLineas <= 0) { this.tLineas = 0.15; this.dibujarOrdenes(); }
    this.actualizarMarcasModo(dt);
    if (this.vistaFortaleza) { this.vistaFortaleza.actualizar(dt); const A = this.mundo.adarve; this.vistaFortaleza.marcasAdarve(A && this.equipo === A.defensor && !(this.botonesAdarve && this.botonesAdarve.size) && [...this.seleccion].some(f => f.equipo === this.equipo && A.puedeSubir(f)), dt); }
    if (this.partida.fase === 'despliegue') this.actualizarGuiaColocar();
    this.actualizarFlotantes(dt);
    this.actualizarEtiquetas();
    this.actualizarHUD(dt);
    if (!this.marcoMini.classList.contains('oculto')) this.dibujarMinimapa();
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
    // un solo botón de velocidad: alterna entre normal y el doble (encendido = ×2)
    const btnVel = h('button', { class: 'btn-icono btn-tiempo', 'data-v': 2, title: 'Doble velocidad', onclick: () => this.cambiarVelocidad(this.velocidad === 2 ? 1 : 2) });
    btnVel.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M9.5 2.8h5M12 2.8V6M18.6 6.4l1.5-1.5"/></svg>';
    const velos = [btnVel];
    this.velos = velos;
    // sonido: icono de línea simple, en el mismo tono que el resto de botones
    const iconoSonido = () => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>' + (silenciado() ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/>') + '</svg>';
    this.btnSonido = h('button', { class: 'btn-icono', title: 'Sonido', onclick: () => { silenciar(!silenciado()); this.btnSonido.innerHTML = iconoSonido(); } });
    this.btnSonido.innerHTML = iconoSonido();
    this.btnJugador = this.tipo === 'local' ? h('button', { class: 'btn-jugador', title: 'Cambiar de jugador (Tab)', onclick: () => this.cambiarJugador() }, '👤 Jugador 1') : null;
    this.btnMulti = ('ontouchstart' in window) ? h('button', { class: 'btn-icono', title: 'Selección múltiple (tocar varias unidades)', onclick: () => { this.multiTactil = !this.multiTactil; this.btnMulti.classList.toggle('activo', this.multiTactil); } }, '⧉') : null;
    const btnRotar = h('button', { class: 'btn-icono', title: 'Girar la vista', onclick: () => this.rotarVista() }, '⟳');
    this.btnUnidades = h('button', { class: 'btn-icono activo', title: 'Mostrar u ocultar unidades (U)', onclick: () => this.alternarUnidades() }, '⚔');
    this.btnMapa = h('button', { class: 'btn-icono', title: 'Mapa (M)', onclick: () => this.alternarMapa() }, '🗺');
    this.btnCuad = h('button', { class: 'btn-icono' + (this.escena.terreno.conCuadricula ? ' activo' : ''), title: 'Cuadrícula (C)', onclick: () => this.alternarCuadricula() }, '#');
    const btnPantalla = h('button', { class: 'btn-icono', title: 'Pantalla completa', onclick: () => pantallaCompleta() }, '⛶');
    const btnGemas = h('button', { class: 'btn-icono btn-rombo', title: 'Diamantes', onclick: () => this.explicarGemas() });
    btnGemas.innerHTML = `<img src="${ui('especial/diamantes')}" alt="" style="width:22px;height:22px;object-fit:contain">`;
    const btnAyuda = h('button', { class: 'btn-icono', title: 'Controles', onclick: () => this.ayuda.classList.toggle('oculto') }, '?');
    const btnSalir = h('button', { class: 'btn-icono', title: 'Abandonar la batalla', onclick: () => this.confirmarSalida() }, '✕');
    capa.append(h('button', { class: 'btn-atras volver-batalla', title: 'Volver al menú', onclick: () => this.confirmarSalida() }, '‹'));
    capa.append(h('div', { class: 'barra-sup' },
      h('div', { class: 'modo-hud' }, h('img', { src: ui(M.icono) }), h('span', {}, this.repeticion ? 'Repetición' : M.nombre)),
      this.elReloj, this.elMarcador,
      this.btnJugador, h('div', { class: 'controles-tiempo' }, this.sinPausa ? null : this.btnPausa, ...velos, btnRotar, this.btnSonido, this.btnUnidades, this.btnMulti, btnPantalla, btnAyuda, btnSalir)));
    // aviso de pausa
    this.elPausa = h('div', { class: 'aviso-pausa oculto' }, 'Da las órdenes');
    capa.append(this.elPausa);
    // avisos
    this.elAvisos = h('div', { class: 'avisos' }); capa.append(this.elAvisos);
    // minimapa
    const r = this.mapa.alto / this.mapa.ancho;
    this.mini = h('canvas', { class: 'minimapa', width: 240, height: Math.round(240 * r) });
    this.marcoMini = h('div', { class: 'marco-mini oculto' }, this.mini);
    capa.append(this.marcoMini);
    this.raiz.classList.add('sin-mini');
    this.fondoMini = this.pintarFondoMinimapa(240, Math.round(240 * r));
    // panel de selección
    this.panelSel = h('div', { class: 'panel-sel' }); capa.append(this.panelSel);
    this.construirPanelGeneral();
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
        h('li', {}, h('kbd', {}, 'M'), ': mapa'),
        h('li', {}, 'Doble clic en una unidad: centrar la cámara')),
      h('h3', {}, 'El terreno'),
      h('ul', { class: 'lista-ayuda' }, ...REGLAS_TERRENO.map(r => { const t = tr(r), i = t.indexOf(':'); return h('li', {}, h('b', {}, t.slice(0, i)), t.slice(i)); })),
      h('h3', {}, 'Diamantes'),
      h('p', {}, 'La primera tropa que pasa por encima de un diamante lo gana. Púlsalo en la barra de la izquierda y luego el punto del mapa.'),
      h('ul', { class: 'lista-ayuda' }, ...GEMAS.map(g => h('li', {}, h('i', { class: 'gema-icono', style: `--c:${g.color}` }), h('b', {}, g.nombre), ' · ', claseGema(g), ': ', g.desc))),
      h('h3', {}, 'Ataques especiales'),
      h('p', {}, 'Cada tipo de tropa tiene uno en la barra de la derecha. Tras usarlo tarda en recargarse.'),
      h('ul', { class: 'lista-ayuda' }, ...ESPECIALES.map(e => h('li', {}, h('img', { src: ui('especial/' + e.cat), alt: '' }), h('b', {}, e.nombre), ': ', e.desc))),
      h('button', { class: 'btn btn-secundario', onclick: () => this.ayuda.classList.add('oculto') }, 'Cerrar'));
    capa.append(this.ayuda);
  }

  construirPanelGeneral() {
    if (this.panelGeneral) this.panelGeneral.remove();
    this.panelGeneral = null;
    if (!this.partida.modo.constructor.usaGeneral) return;
    const g = this.partida.modo.sistemas.generales.general(this.equipo);
    const ge = this.partida.modo.sistemas.generales.general(this.rival);
    this.panelGeneral = h('div', { class: 'panel-general' },
      h('button', { class: 'retrato', title: 'Seleccionar al general (G)', onclick: () => this.seleccionarGeneral(true) }, h('img', { src: ui('general_' + g.raza) })),
      h('div', { class: 'datos-general' },
        h('div', { class: 'nombre-general' }, GENERALES[g.raza].nombre),
        h('div', { class: 'barra' }, h('i', { class: 'vida' })),
        h('button', { class: 'btn-habilidad', title: GENERALES[g.raza].habilidad.desc + ' (tecla H)', onclick: () => this.usarHabilidad() }, h('span', { class: 'nombre-hab' }, GENERALES[g.raza].habilidad.nombre), h('i', { class: 'recarga' })),
        h('div', { class: 'peligro oculto' }, h('img', { src: ui('ico_alerta') }), '¡Tu general está en peligro!')),
      h('div', { class: 'general-rival', title: 'General enemigo' }, h('img', { src: ui('general_' + ge.raza) }), h('div', { class: 'barra pequena' }, h('i', { class: 'vida' })), h('small', {}, 'Rival')));
    // (panel flotante del general retirado: el general está en la barra de unidades y su habilidad en las órdenes al seleccionarlo)
  }
  // Mismo dispositivo: pasa el mando al otro jugador.
  cambiarJugador() {
    if (this.tipo !== 'local') return;
    this.equipo = this.rival;
    this.seleccion.clear(); this.infoEnemiga = null; this.firmaSel = null;
    for (const e of this.etiquetas.values()) e.remove();
    this.etiquetas.clear();
    this.construirPanelGeneral();
    this.btnJugador.textContent = `👤 Jugador ${this.equipo + 1}`;
    this.btnJugador.classList.toggle('j2', this.equipo === 1);
    this.raiz.classList.toggle('jugador2', this.equipo === 1);
    if (this.partida.fase === 'despliegue') { const z = this.mapa.zonas.despliegue[this.equipo]; this.cam.centrarEn(z.x + z.w / 2, z.z + z.h / 2); this.cam.yaw = this.partida.direccionEquipo(this.equipo) + Math.PI; }
    this.aviso(tr(`Turno del Jugador ${this.equipo + 1}`), 'info', 'ico_seleccion');
  }

  // Botón grande de giro en la esquina: tocar gira 90°, arrastrar el dedo encima gira libremente.
  crearRotador() {
    const b = h('div', { class: 'rotador', title: 'Girar la vista (arrastra para girar libremente)' });
    // esfera de giro hecha de circunferencias: el ecuador fijo y dos meridianos que giran con la cámara
    b.innerHTML = '<svg width="86%" height="86%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" style="display:block">'
      + '<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="9.6" ry="3.3"/>'
      + '<ellipse class="meridiano" cx="12" cy="12" rx="9.6" ry="9.6" opacity=".95"/><ellipse class="meridiano" cx="12" cy="12" rx="0.1" ry="9.6" opacity=".55"/>'
      + '<circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/></svg>';
    this.meridianos = [...b.querySelectorAll('.meridiano')]; this.yawEsfera = null;
    let ini = null;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); ini = { x: e.clientX, yaw: this.cam.yaw, movido: false }; b.classList.add('activo'); });
    b.addEventListener('pointermove', e => { if (!ini) return; const dx = e.clientX - ini.x; if (Math.abs(dx) > 4) ini.movido = true; this.cam.yaw = ini.yaw - dx * 0.012; });
    const fin = () => { if (!ini) return; if (!ini.movido) this.rotarVista(); ini = null; b.classList.remove('activo'); };
    b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin);
    this.capa.append(b);
  }
  // gira la cámara 90° con una animación corta (útil en móvil, sin teclas Q/E)
  rotarVista() {
    const c = this.cam, de = c.yaw, a = de + Math.PI / 2, t0 = performance.now();
    const paso = () => { const u = Math.min(1, (performance.now() - t0) / 400); c.yaw = de + (a - de) * (1 - Math.pow(1 - u, 3)); if (u < 1) requestAnimationFrame(paso); };
    paso(); sonido('clic');
  }
  alternarUnidades() { const oc = this.panelSel.classList.toggle('oculto'); this.btnUnidades.classList.toggle('activo', !oc); }
  alternarMapa() { const oc = this.marcoMini.classList.toggle('oculto'); this.raiz.classList.toggle('sin-mini', oc); if (this.btnMapa) this.btnMapa.classList.toggle('activo', !oc); }
  alternarCuadricula() { const t = this.escena.terreno; t.cuadricula(!t.conCuadricula); this.btnCuad.classList.toggle('activo', t.conCuadricula); }

  cambiarVelocidad(v) {
    if (this.tipo === 'invitado') { this.red && this.red.enviar({ t: 'vel', v }); return; }
    this.velocidad = v;
    for (const b of this.velos) b.classList.toggle('activo', +b.dataset.v === v);
  }
  // con más de un jugador humano la batalla no se puede parar
  get sinPausa() { return (this.mundo.humanos || [0]).length > 1; }
  alternarPausa(v = !this.pausa, remoto = false) {
    if (this.partida.fase !== 'batalla' || this.mundo.terminado) return;
    if (v && this.sinPausa) return;
    if (this.tipo === 'invitado' && !remoto) { this.red && this.red.enviar({ t: 'pausa', v }); return; }
    this.pausa = v;
    if (!v) this.elPausa.classList.remove('inicio');
    this.btnPausa.textContent = v ? '▶' : '⏸';
    this.btnPausa.classList.toggle('parpadea', v); // en pausa, el play de arriba parpadea
    this.elPausa.classList.toggle('oculto', !v || !this.elPausa.classList.contains('inicio'));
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
    if (this.partida.fase === 'despliegue') this.elReloj.textContent = tr('Despliegue');
    else this.elReloj.textContent = vcs && vcs.duracion ? fmtT(vcs.restante) : fmtT(m.t);
    this.elReloj.classList.toggle('urgente', !!(vcs && vcs.duracion && vcs.restante < 30));
    // marcador según el modo
    this.tMarcador = (this.tMarcador || 0) - dt;
    if (this.tMarcador <= 0) {
      this.tMarcador = 0.25;
      const est = modo.estadoHUD(this.equipo);
      const mk = this.elMarcador; mk.innerHTML = '';
      const A = this.equipo, B = this.rival, r0 = RAZA[m.equipos[A].raza], r1 = RAZA[m.equipos[B].raza];
      const lado = (r, txt, cls) => h('div', { class: 'lado ' + cls }, h('img', { src: ui(r.estandarte) }), h('span', {}, txt));
      if (this.nEquipos > 2 && !est.fortaleza) { // varios ejércitos: el tuyo y una ficha por rival (su color; tachado si ha caído)
        const dato = e => est.valor ? est.valor[e].toFixed(0) : (g => g && g.viva ? Math.round(g.fraccion * 100) + '%' : '†')(est.generales[e]);
        mk.append(lado(r0, dato(A), 'propio'), h('span', { class: 'vs' }, 'contra'));
        for (let e = 0; e < this.nEquipos; e++) if (e !== A) {
          const caido = (m.eliminados || []).includes(e);
          mk.append(h('div', { class: 'lado rival mini' + (caido ? ' caido' : ''), style: `--c:${this.hexDe(e)}` }, h('img', { src: ui(RAZA[m.equipos[e].raza].estandarte) }), h('span', {}, caido ? '†' : dato(e))));
        }
      } else if (est.valor) {
        mk.append(lado(r0, est.valor[A].toFixed(0), 'propio'), h('span', { class: 'vs' }, 'valor'), lado(r1, est.valor[B].toFixed(0), 'rival'));
      } else if (est.fortaleza) {
        const F = est.fortaleza, pr = F.puertas.find(p => p.principal) || F.puertas[0];
        const toma = Math.round(F.toma / F.total * 100);
        mk.append(h('div', { class: 'lado propio' }, h('img', { src: ui(r0.estandarte) }), h('span', { class: toma ? 'bien' : '' }, `${tr('bandera')} ${toma}%`)),
          h('span', { class: 'vs' }, tr('asalto')),
          h('div', { class: 'lado rival' }, h('img', { src: ui(r1.estandarte) }), h('span', {}, `${tr('puerta')} ${pr.roto ? '†' : Math.ceil(pr.hp / pr.hpMax * 100) + '%'} · ${F.torres}/${F.nTorres}`)));
      } else if (est.generales) {
        const p = g => g && g.viva ? Math.round(g.fraccion * 100) + '%' : '†';
        const vis = est.generales[B] && m.esVisible(A, est.generales[B]);
        mk.append(lado(r0, 'General ' + p(est.generales[A]), 'propio'), h('span', { class: 'vs' }, 'contra'), lado(r1, 'General ' + (vis ? p(est.generales[B]) : '?'), 'rival'));
      }
      const bajasEnem = this.nEquipos > 2 ? m.equipos.reduce((s, _, e) => s + (e === A ? 0 : m.bajas[e]), 0) : m.bajas[B];
      mk.append(h('div', { class: 'bajas', title: 'Bajas propias / enemigas' }, h('img', { src: ui('ico_calavera') }), `${m.bajas[A]} / ${bajasEnem}`));
      this.actualizarPanelSeleccion();
    }
    // general
    if (this.panelGeneral) {
      const gs = modo.sistemas.generales, g = gs.general(this.equipo), ge = gs.general(this.rival);
      $('.datos-general .vida', this.panelGeneral).style.width = (g.viva ? g.fraccion * 100 : 0) + '%';
      const hab = g.habilidad, falta = hab.listaEn - m.t, activa = gs.activa(g);
      const bh = $('.btn-habilidad', this.panelGeneral);
      bh.classList.toggle('lista', falta <= 0 && g.viva); bh.classList.toggle('activa', activa);
      $('.recarga', bh).style.width = activa ? (100 * (hab.activaHasta - m.t) / hab.dur) + '%' : falta > 0 ? (100 * (1 - falta / hab.recarga)) + '%' : '100%';
      $('.nombre-hab', bh).textContent = activa ? `${hab.nombre} · ${Math.ceil(hab.activaHasta - m.t)}s` : falta > 0 ? `${hab.nombre} · ${Math.ceil(falta)}s` : hab.nombre;
      const peligro = g.viva && m.t - (g.peligro || -99) < 3;
      $('.peligro', this.panelGeneral).classList.toggle('oculto', !peligro);
      this.panelGeneral.classList.toggle('atacado', peligro);
      const vis = ge && m.esVisible(this.equipo, ge);
      $('.general-rival .vida', this.panelGeneral).style.width = (vis && ge.viva ? ge.fraccion * 100 : ge && ge.viva ? 100 : 0) + '%';
      $('.general-rival', this.panelGeneral).classList.toggle('desconocido', !vis);
    }
  }

  // ---------- panel de selección y órdenes ----------
  // ---------- barra inferior: tu ejército (con su vida) y órdenes de la selección ----------
  actualizarPanelSeleccion() {
    const propias = this.mundo.formaciones.filter(f => f.equipo === this.equipo && f.viva);
    // colocando por turnos: la selección es siempre la tropa que toca (tocar una ya colocada no la cambia)
    if (this.partida.fase === 'despliegue' && this.porTurnos && this.turnoDespl === this.equipo) {
      const toca = this.pendientes(this.equipo)[0];
      if (toca && (this.seleccion.size !== 1 || !this.seleccion.has(toca))) { this.seleccion = new Set([toca]); this.infoEnemiga = null; }
    }
    const sel = [...this.seleccion].filter(f => f.viva);
    const firma = propias.map(f => f.id + (f.colocada === false ? 'p' : '')).join(',') + '|' + sel.map(f => f.id + f.forma + f.postura).join(',') + (this.infoEnemiga ? 'E' + this.infoEnemiga.id : '') + this.partida.fase + (this.modoOrden || '') + 'T' + this.turnoDespl;
    if (firma === this.firmaSel) { this.refrescarBarrasSel(); return; }
    this.firmaSel = firma;
    const p = this.panelSel; p.innerHTML = '';
    this.columnaOrdenes(null);
    // colocación por turnos: solo la miniatura de la tropa que toca, sus selectores y «Colocar resto»
    const colocando = this.partida.fase === 'despliegue' && this.porTurnos && this.turnoDespl !== -1;
    p.classList.toggle('modo-colocar', colocando);
    p.classList.remove('vacio');
    if (colocando) {
      const f = sel.length === 1 && sel[0].colocada === false && sel[0].equipo === this.equipo ? sel[0] : null;
      if (f) p.append(h('div', { class: 'caja-colocar' }, this.tarjeta(f, true), h('div', { class: 'col-colocar' }, h('div', { class: 'nombre-colocar' }, 'Colocar'), h('div', { class: 'nombre-colocar' }, f.nombre))));
      if (this.panelDespliegue) this.panelDespliegue.remove();
      // «Completar»: botón aparte, a la derecha de la pantalla
      if (!this.btnCompletar) this.btnCompletar = h('button', { class: 'btn btn-principal btn-completar', onclick: () => this.colocarRestoAuto() }, 'Completar ejército');
      if (f && !this.btnBatalla.classList.contains('btn-batalla-centro')) p.append(this.btnCompletar); else this.btnCompletar.remove();
      return;
    }
    if (this.btnCompletar) this.btnCompletar.remove();
    p.classList.toggle('vacio', this.partida.fase === 'despliegue' && !!this.porTurnos);
    if (this.partida.fase === 'despliegue' && this.porTurnos) return; // todo colocado: la barra de tropas sale al empezar la batalla
    // todas tus unidades, con su vida
    // durante el despliegue, el aviso de turno y sus botones van dentro de este panel (no tapan el mapa)
    if (this.partida.fase === 'despliegue' && this.panelDespliegue && !this.btnBatalla.classList.contains('btn-batalla-centro')) p.append(this.panelDespliegue);
    const lista = h('div', { class: 'barra-ejercito' });
    for (const f of propias) lista.append(this.tarjeta(f, true));
    p.append(lista);
    // panel de la selección, sencillo
    const zona = h('div', { class: 'acciones' });
    const enemiga = !sel.length && this.infoEnemiga && this.infoEnemiga.viva ? this.infoEnemiga : null;
    if (!sel.length && !enemiga) return; // sin selección: solo la fila de unidades
    const ref = sel[0] || enemiga;
    if (!enemiga) {
      this.columnaOrdenes(ref);
      if (!sel.some(f => f.esGeneral)) return;
      zona.append(h('div', { class: 'fila-ordenes' }, h('button', { class: 'btn-orden oro', title: 'Habilidad del general (H)', onclick: () => this.usarHabilidad() }, '★ Habilidad')));
    } else {
      zona.append(h('div', { class: 'nombre-sel enemiga' }, ref.nombre, ' · ', RAZA[ref.raza].nombre), h('div', { class: 'barra grande' }, h('i', { class: 'vida', style: `width:${enemiga.fraccion * 100}%` })));
    }
    p.append(zona);
  }
  // Formación y postura de la selección: botones sueltos en columna, a la izquierda
  columnaOrdenes(ref) {
    if (!this.colOrdenes) { this.colOrdenes = h('div', { class: 'col-ordenes' }); this.capa.append(this.colOrdenes); }
    const c = this.colOrdenes; c.innerHTML = '';
    c.classList.toggle('oculto', !ref);
    if (!ref) return;
    const boton = (activo, titulo, icono, fn) => { const b = h('button', { class: 'btn-col' + (activo ? ' activo' : ''), title: titulo, onclick: () => { sonido('clic'); fn(); this.firmaSel = null; } }); b.innerHTML = icono; c.append(b); };
    FORMAS_UI.forEach((fo, k) => boton(ref.forma === fo.id, tr(fo.nombre) + ' (' + (k + 1) + ')', ICONO_ORDEN[fo.id], () => this.ordenSel({ tipo: 'formacion', forma: fo.id })));
    c.append(h('i', { class: 'sep-col' }));
    for (const po of POSTURAS) boton(ref.postura === po.id, tr(po.nombre), ICONO_ORDEN[po.id], () => this.ordenSel({ tipo: 'postura', postura: po.id }));
  }
  // Clic en el panel: la vista se acerca a la tropa y se marca con anillos en el suelo
  señalarTropa(f) {
    if (!f.centro) return;
    this.cam.acercarA(f.centro.x, f.centro.z, 0.55);
    const E = this.escena, y = this.mapa.alturaPaso(f.centro.x, f.centro.z), r = Math.max(4, (f.radio || 3) + 2.5), c = f.equipo === this.equipo ? 0xffd36a : 0xff5a4a;
    for (let k = 0; k < 3; k++) setTimeout(() => E.onda(f.centro.x, y, f.centro.z, r, k % 2 ? 0xffffff : c, 0.7), k * 200);
    E.destello(f.centro.x, y + 2.5, f.centro.z, c, 3, 0.4);
  }
  tarjeta(f, propia) {
    const t = h('button', { class: 'tarjeta' + (propia ? '' : ' enemiga') + (f.esGeneral ? ' general' : '') + (this.seleccion.has(f) ? ' sel' : '') + (f.colocada === false ? ' por-colocar' : ''), title: f.nombre, 'data-id': f.id,
      onclick: e => { if (e.shiftKey || this.multiTactil) { this.seleccion.has(f) ? this.seleccion.delete(f) : this.seleccion.add(f); } else this.seleccion = new Set([f]); this.infoEnemiga = null; this.firmaSel = null; sonidoTropa(f.cat); this.señalarTropa(f); },
      ondblclick: () => this.cam.centrarEn(f.centro.x, f.centro.z) });
    const img = h('img', { alt: '' });
    img.src = ui(`mini/mini_${f.raza}_${f.esGeneral ? 'general' : f.cat}`);
    t.append(img, h('span', { class: 'n' }, f.esGeneral ? '★' : f.nVivos), h('div', { class: 'barra' }, h('i', { class: 'vida', style: `width:${f.fraccion * 100}%` })));
    return t;
  }
  refrescarBarrasSel() {
    for (const t of this.panelSel.querySelectorAll('.tarjeta')) {
      const f = this.mundo.formaciones.find(x => x.id === +t.dataset.id); if (!f) continue;
      t.querySelector('.vida').style.width = f.fraccion * 100 + '%';
      const n = t.querySelector('.n'), v = f.esGeneral ? '★' : String(f.nVivos); if (n.textContent !== v) n.textContent = v;
      t.classList.toggle('combate', f.enCombate);
    }
    const e = this.infoEnemiga, b = this.panelSel.querySelector('.barra.grande .vida');
    if (e && b) b.style.width = e.fraccion * 100 + '%';
  }

  elegirModoOrden(m) {
    this.modoOrden = this.modoOrden === m ? null : m;
    this.firmaSel = null;
    if (this.avisoOrden) { this.avisoOrden.remove(); this.avisoOrden = null; }
    this.vista.classList.remove('cursor-mover', 'cursor-atacar');
    if (!this.modoOrden) return;
    this.vista.classList.add('cursor-' + m);
    sonido('clic');
  }
  ejecutarModoOrden(px, py, encolar) {
    const m = this.modoOrden;
    if (m === 'atacar') {
      const e = this.formacionEn(px, py, false, true);
      if (!e) { this.aviso('Toca o haz clic sobre una unidad enemiga visible.', 'info', 'ico_diana'); return; }
      this.ordenSel({ tipo: 'atacar', objetivo: e }, encolar); this.marcaAtaque(e);
    } else {
      const p = this.escena.rayoTerreno(px, py); if (!p) return;
      this.ordenarDestinos(this.destinosGrupo(p), encolar);
    }
    if (!encolar) this.elegirModoOrden(m); // sale del modo
  }

  ordenSel(orden, encolar = false) {
    const sel = [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo);
    for (const f of sel) this.ordenar(f, orden, encolar);
    this.firmaSel = null; this.tLineas = 0;
    sonido('clic');
  }
  usarHabilidad() {
    const gs = this.partida.modo.sistemas.generales; if (!gs) return;
    const g = gs.general(this.equipo);
    if (this.partida.fase !== 'batalla') return;
    if (!gs.listo(g)) { this.aviso('La habilidad del general aún se está recargando.', 'info'); return; }
    this.ordenar(g, { tipo: 'habilidad' });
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
  salir() { this.saliendo = true; if (this.red) this.red.cerrar(); this.destruir(); this.opciones.alSalir && this.opciones.alSalir(); }

  // =================== despliegue ===================
  entrarDespliegue() {
    // despliegue inicial sin solapes: cada unidad se coloca en el primer sitio libre de su zona
    const equipos = this.tipo === 'local' ? [0, 1] : this.tipo === 'ia' ? this.mundo.equipos.map((_, e) => e).filter(e => e === this.equipo || e >= 2) : [this.equipo]; // los ejércitos de más (3.º en adelante) no pasan por los turnos: se recolocan aquí
    for (const e of equipos) {
      const ant = this.equipo; this.equipo = e;
      const propias = this.mundo.formaciones.filter(f => f.equipo === e);
      for (const f of propias) {
        const q = this.sitioLibre(f, f.pos.x, f.pos.z, f.dir, propias, true);
        if (q) { f.colocar(q.x, q.z, f.dir); for (const m of f.miembros) m.y = this.mapa.alturaPaso(m.x, m.z); }
      }
      this.equipo = ant;
    }
    const zs = this.mapa.zonas.despliegue;
    this.zonasDespliegue = new THREE.Group();
    const todos = this.mundo.equipos.map((_, e) => e);
    this.zonasSuelo = todos.map(e => this.escena.zonaSuelo(zs[e], COLORES_EQUIPO[this.colorDe(e)], 0.16));
    // borde discontinuo parpadeante de tu zona de colocación
    this.bordesZona = todos.map(e => { const z = zs[e]; return this.escena.lineaSuelo([{ x: z.x, z: z.z }, { x: z.x + z.w, z: z.z }, { x: z.x + z.w, z: z.z + z.h }, { x: z.x, z: z.z + z.h }, { x: z.x, z: z.z }], 0xffd34d, 1, true); });
    for (const b of this.bordesZona) { b.material.dashSize = 2; b.material.gapSize = 1.2; }
    this.zonasDespliegue.add(...this.zonasSuelo, ...this.bordesZona);
    this.guiaColocar = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.guiaColocar.setAttribute('class', 'guia-colocar');
    this.guiaColocar.innerHTML = '<defs><marker id="punta-guia" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffd34d"/></marker></defs><path class="trazo" marker-end="url(#punta-guia)"/>';
    this.capa.append(this.guiaColocar);
    this.escena.escena.add(this.zonasDespliegue);
    const M = this.partida.modo.constructor;
    this.panelDespliegue = h('div', { class: 'panel-despliegue' },
      h('h3', {}, 'Despliegue inicial'),
      h('p', {}, 'Selecciona unidades y haz clic derecho (o arrastra con clic derecho para formar en línea) dentro de tu zona azul. Cambia formación y postura con los botones de abajo.'),
      M.usaGeneral ? h('p', { class: 'nota' }, '★ Protege a tu general: si muere, pierdes la partida.') : null,
      this.btnBatalla = h('button', { class: 'btn btn-principal', onclick: () => this.comenzarBatalla() }, this.tipo === 'local' ? 'Listo: turno del Jugador 2' : '¡A la batalla!'),
      this.elEspera = h('p', { class: 'nota espera oculto' }, 'Esperando a que los rivales terminen su despliegue…'));
    this.panelDespliegue.insertBefore(h('p', { class: 'turno' }), this.btnBatalla);
    this.panelDespliegue.insertBefore(h('button', { class: 'btn-orden auto', onclick: () => this.colocarRestoAuto() }, 'Colocar resto'), this.btnBatalla);
    if (this.tipo === 'local') this.panelDespliegue.querySelector('h3').textContent = tr('Despliegue · Jugador 1');
    if (this.tipo === 'local' || this.tipo === 'anfitrion' || this.tipo === 'invitado') this.panelDespliegue.querySelector('p').textContent = tr('Selecciona unidades y haz clic derecho (o arrastra con clic derecho para formar en línea) dentro de tu zona. Cambia formación y postura con los botones de abajo.');
    if (this.tipo === 'local') this.btnBatalla.textContent = tr('¡A la batalla!');
    this.iniciarTurnos();
    this.firmaSel = null;
  }
  // ---------- despliegue por turnos: cada bando coloca una tropa cada vez ----------
  iniciarTurnos() {
    this.enLineaDespl = this.tipo === 'anfitrion' || this.tipo === 'invitado'; // en línea cada jugador coloca las suyas a la vez, sin esperar turno
    this.porTurnos = this.tipo === 'ia' || this.tipo === 'local' || this.enLineaDespl;
    if (!this.porTurnos) return;
    for (const f of this.mundo.formaciones) if (!f.esGeneral && !f.prefijada && (this.enLineaDespl ? f.equipo === this.equipo : f.equipo < 2)) f.colocada = false; // el general y los arqueros de la muralla ya están en su puesto
    this.turnoDespl = this.tipo === 'local' ? 0 : this.equipo;
    this.pilaColoc = this.mundo.equipos.map(() => []);
    this.btnBatalla.disabled = true;
    // deshacer colocación (abajo a la derecha, simétrico al botón de girar)
    this.btnDeshacer = h('button', { class: 'rotador deshacer', title: 'Deshacer colocación', onclick: () => { sonido('clic'); this.deshacerColocacion(); } });
    this.btnDeshacer.innerHTML = '<svg width="55%" height="55%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
    this.capa.append(this.btnDeshacer);
    this.panelDespliegue.querySelector('p').textContent = '';
    this.prepararTurno();
  }
  pendientes(e) { return this.mundo.formaciones.filter(f => f.equipo === e && f.colocada === false); }
  prepararTurno() {
    const quedan = this.mundo.equipos.map((_, e) => this.pendientes(e).length);
    if (quedan.every(n => !n)) {
      this.turnoDespl = -1; this.btnBatalla.disabled = false;
      if (this.tipo === 'local' && this.equipo !== 0) this.cambiarJugador();
      this.textoTurno('');
      const au = this.panelDespliegue.querySelector('.auto'); if (au) au.remove();
      this.btnBatalla.classList.add('btn-batalla-centro'); this.capa.append(this.btnBatalla); this.panelDespliegue.remove(); if (this.btnCompletar) this.btnCompletar.remove(); this.firmaSel = null; // todo colocado: botón solo, en el centro
      this.seleccion.clear(); this.firmaSel = null; return;
    }
    if (this.enLineaDespl) this.turnoDespl = this.equipo;
    else if (!quedan[this.turnoDespl]) this.turnoDespl = 1 - this.turnoDespl;
    const e = this.turnoDespl;
    if (this.tipo === 'ia' && e !== this.equipo) { // turno del bot: coloca una tropa a la vista
      this.textoTurno('El rival coloca una tropa…');
      setTimeout(() => this.colocaBot(), 650);
      return;
    }
    if (this.tipo === 'local' && this.equipo !== e) this.cambiarJugador();
    const sig = this.pendientes(e)[0];
    this.seleccion = new Set([sig]); this.firmaSel = null;
    this.textoTurno((this.tipo === 'local' ? `Jugador ${e + 1}: ` : 'Tu turno: ') + `coloca ${sig.nombre} en tu zona (${quedan[e]} por colocar)`);
  }
  textoTurno() {} // sin textos explicativos: la tropa a colocar ya sale seleccionada
  colocaBot() {
    if (!this.vivo || this.partida.fase !== 'despliegue') return;
    const rv = this.rival, f = this.pendientes(rv)[0]; if (!f) return this.finTurnoDespl();
    const ant = this.equipo; this.equipo = rv;
    const q = this.sitioLibre(f, f.pos.x, f.pos.z, f.dir, this.pendientes(rv), true);
    this.equipo = ant;
    if (q) f.colocar(q.x, q.z, f.dir);
    for (const m of f.miembros) m.y = this.mapa.alturaPaso(m.x, m.z);
    f.colocada = true;
    this.marcaAtaque(f); sonido('clic');
    this.finTurnoDespl();
  }
  // Quita la última tropa que colocaste y vuelve a ser tu turno con ella.
  deshacerColocacion() {
    if (!this.porTurnos || this.partida.fase !== 'despliegue' || this.listoYo) return;
    const e = this.equipo;
    if (this.turnoDespl !== e && !(this.turnoDespl === -1 && this.tipo !== 'local')) return;
    const f = this.pilaColoc[e].pop(); if (!f) return;
    f.colocada = false;
    if (this.turnoDespl === -1) { this.btnBatalla.classList.remove('btn-batalla-centro'); this.btnBatalla.remove(); this.btnBatalla.disabled = true; }
    this.turnoDespl = e; this.prepararTurno(); this.firmaSel = null;
  }
  finTurnoDespl() { if (!this.enLineaDespl) this.turnoDespl = 1 - this.turnoDespl; this.prepararTurno(); }
  // Guía de colocación: tu zona parpadea con borde discontinuo y una flecha va del panel a ella.
  actualizarGuiaColocar() {
    const t = performance.now() / 1000, mio = this.equipo, pulso = 0.5 + 0.5 * Math.sin(t * 5);
    const pendiente = this.pendientes ? this.pendientes(mio).length > 0 : true;
    (this.bordesZona || []).forEach((b, e) => { b.visible = e === mio && pendiente; b.material.opacity = 0.35 + 0.65 * pulso; b.material.dashOffset = -t * 3; });
    (this.zonasSuelo || []).forEach((g, e) => { g.children[0].material.opacity = e === mio && pendiente ? 0.12 + 0.16 * pulso : 0.1; });
    if (this.btnDeshacer) { const e = this.equipo, puede = this.pilaColoc[e].length > 0 && (this.turnoDespl === e || (this.turnoDespl === -1 && this.tipo !== 'local')); this.btnDeshacer.style.display = puede ? '' : 'none'; }
    const svg = this.guiaColocar; if (!svg) return;
    const p = this.panelSel, caja = p && p.classList.contains('modo-colocar') && p.isConnected ? p.querySelector('.caja-colocar') : null, r0 = caja ? caja.getBoundingClientRect() : null;
    let r = r0;
    if (!r || !r.width || !pendiente) { svg.style.display = 'none'; return; }
    const cr = this.capa.getBoundingClientRect(), W = cr.width, H = cr.height;
    const z = this.mapa.zonas.despliegue[mio], E = this.escena, M = this.mapa;
    const pr = { x0: r.left - cr.left - 40, y0: r.top - cr.top - 40, x1: r.right - cr.left + 40, y1: r.bottom - cr.top + 40 };
    const cz = E.proyectar(z.x + z.w / 2, M.alturaPaso(z.x + z.w / 2, z.z + z.h / 2), z.z + z.h / 2);
    let mejor = null, md = Infinity;
    // la flecha apunta al borde discontinuo de la zona (el punto del perímetro más cercano al panel)
    const pcx = (pr.x0 + pr.x1) / 2, pcy = (pr.y0 + pr.y1) / 2;
    for (let k = 0; k < 160; k++) {
      const u = k / 40, lado = Math.floor(u), v = u - lado;
      const x = lado === 0 ? z.x + z.w * v : lado === 1 ? z.x + z.w : lado === 2 ? z.x + z.w * (1 - v) : z.x;
      const zz = lado === 0 ? z.z : lado === 1 ? z.z + z.h * v : lado === 2 ? z.z + z.h : z.z + z.h * (1 - v);
      const q = E.proyectar(x, M.alturaPaso(x, zz), zz);
      if (!q.visible || q.x < 30 || q.y < 50 || q.x > W - 30 || q.y > H - 30) continue;
      if (q.x > pr.x0 && q.x < pr.x1 && q.y > pr.y0 && q.y < pr.y1) continue;
      const d = (q.x - pcx) ** 2 + (q.y - pcy) ** 2; if (d < md) { md = d; mejor = q; }
    }
    if (!mejor) { svg.style.display = 'none'; return; }
    svg.style.display = '';
    const ox = (pr.x0 + pr.x1) / 2, oy = (pr.y0 + pr.y1) / 2, hw = (pr.x1 - pr.x0) / 2 - 36, hh = (pr.y1 - pr.y0) / 2 - 36;
    const dx = mejor.x - ox, dy = mejor.y - oy, k = Math.min(Math.abs(hw / (dx || 1e-6)), Math.abs(hh / (dy || 1e-6)));
    const sx = ox + dx * k, sy = oy + dy * k, ex = mejor.x - dx / Math.hypot(dx, dy) * 6, ey = mejor.y - dy / Math.hypot(dx, dy) * 6;
    const mx = (sx + ex) / 2 - (ey - sy) * 0.18, my = (sy + ey) / 2 + (ex - sx) * 0.18;
    svg.querySelector('.trazo').setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
  }
  colocarRestoAuto() {
    for (const e of this.mundo.equipos.map((_, i) => i)) {
      const ant = this.equipo; this.equipo = e;
      for (const f of this.pendientes(e)) { const q = this.sitioLibre(f, f.pos.x, f.pos.z, f.dir, this.pendientes(e), true); if (q) f.colocar(q.x, q.z, f.dir); for (const m of f.miembros) m.y = this.mapa.alturaPaso(m.x, m.z); f.colocada = true; if (e === ant || this.tipo === 'local') this.pilaColoc[e].push(f); if (this.tipo === 'invitado') this.red.enviar({ t: 'colocar', fi: this.mundo.formaciones.indexOf(f), x: f.pos.x, z: f.pos.z, dir: f.dir, cols: f.cols }); }
      this.equipo = ant;
    }
    this.prepararTurno();
  }

  comenzarBatalla() {
    if (this.porTurnos && this.turnoDespl !== -1) return;
    if (this.porTurnos && this.tipo === 'local') { this.presentacion(() => this.arrancar()); return; }
    if (this.tipo === 'local' && this.equipo === 0 && !this.j2Desplegado) {
      this.j2Desplegado = true; this.cambiarJugador();
      this.panelDespliegue.querySelector('h3').textContent = tr('Despliegue · Jugador 2');
      this.btnBatalla.textContent = tr('¡A la batalla!');
      return;
    }
    if (this.tipo === 'anfitrion' || this.tipo === 'invitado') {
      this.listoYo = true; this.btnBatalla.disabled = true; this.elEspera.classList.remove('oculto'); if (this.btnBatalla.classList.contains('btn-batalla-centro')) this.btnBatalla.textContent = tr('Esperando jugadores…'); if (this.btnDeshacer) this.btnDeshacer.remove();
      if (this.tipo === 'invitado') this.red.enviar({ t: 'listo' });
      else this.comprobarListos();
      return;
    }
    if (this.tipo === 'local' && this.equipo === 1) this.cambiarJugador();
    this.presentacion(() => this.arrancar());
  }

  // =================== presentación de los ejércitos ===================
  // Antes de la batalla, una toma por ejército: cámara a la altura de una persona, delante de su primera
  // fila, en travelling lateral por todo el frente; el tuyo primero. Un toque la salta.
  presentacion(alFin) {
    if (this.cine) return;
    if (!PRESENTACION || this.repeticion || this._cineVisto) { this._cineVisto = true; alFin(); return; } // sin presentación: la batalla empieza al momento
    this._cineVisto = true;
    const m = this.mundo, P = this.partida;
    const orden = [this.equipo, ...m.equipos.map((_, e) => e).filter(e => e !== this.equipo)];
    const tomas = [];
    for (const e of orden) {
      let S = m.formaciones.filter(f => f.equipo === e && f.viva && !f.prefijada && f.colocada !== false).flatMap(f => f.miembros.filter(q => q.vivo));
      if (!S.length || !m.equipos[e] || !RAZA[m.equipos[e].raza]) continue;
      { // ejército repartido entre una cresta y el llano: la toma es de la parte más numerosa, la que está a una misma altura
        const H = S.map(q => this.mapa.alturaPaso(q.x, q.z)); let mh = H[0], mn = -1;
        for (const h of H) { const n = H.reduce((s, g) => s + (Math.abs(g - h) <= 2.5), 0); if (n > mn) { mn = n; mh = h; } }
        S = S.filter((q, i) => Math.abs(H[i] - mh) <= 2.5);
      }
      const d = P.direccionEquipo(e), fx = Math.sin(d), fz = Math.cos(d), lx = Math.cos(d), lz = -Math.sin(d);
      const cx = S.reduce((s, q) => s + q.x, 0) / S.length, cz = S.reduce((s, q) => s + q.z, 0) / S.length;
      let fr = -Infinity, l0 = Infinity, l1 = -Infinity; const ab = [];
      for (const q of S) { const a = (q.x - cx) * fx + (q.z - cz) * fz, b = (q.x - cx) * lx + (q.z - cz) * lz; ab.push(a, b); fr = Math.max(fr, a); l0 = Math.min(l0, b); l1 = Math.max(l1, b); }
      const ancho = Math.max(8, l1 - l0), dur = Math.min(6.5, 5.2 + ancho / 40), sentido = tomas.length % 2 ? -1 : 1;
      // altura de la toma: la de la primera fila (mediana), no la media de todo el ejército, que en una cresta queda muy por debajo
      const hs = S.filter((q, i) => ab[i * 2] > fr - 6).map(q => this.mapa.alturaPaso(q.x, q.z)).sort((a, b) => a - b), hy = hs[Math.floor(hs.length / 2)];
      tomas.push({ e, ab, hy, cx, cz, fx, fz, lx, lz, fr, l0: l0 + ancho * 0.12, l1: l1 - ancho * 0.12, dur, sentido });
    }
    if (!tomas.length) { alFin(); return; }
    if (this.nEquipos > 2) for (const t of tomas) t.dur = Math.max(3.5, t.dur * 0.7); // con muchos ejércitos, tomas más cortas
    const C = this.escena.camara;
    this.cine = { tomas, k: -1, t: 0, alFin, fov: C.fov, near: C.near };
    C.fov = 36; C.near = 0.3; C.updateProjectionMatrix();
    // más luz de cielo durante las tomas: las tropas a contraluz no quedan oscuras (sin luces nuevas: nada que recompilar)
    const hemi0 = this.escena.escena.children.find(o => o.isHemisphereLight);
    if (hemi0) { this.cine.hemi = { luz: hemi0, base: hemi0.intensity, clima: this.clima ? this.clima.hemiBase : null }; hemi0.intensity *= 1.45; if (this.clima && this.clima.hemiBase != null) this.clima.hemiBase *= 1.45; }
    // profundidad: bruma clara del color del cielo y del suelo; lo cercano nítido, el fondo cada vez más lavado
    const E = this.escena, f = E.escena.fog, hemi = E.escena.children.find(o => o.isHemisphereLight);
    this.cine.niebla = { color: f.color.clone(), fondo: E.escena.background };
    const bruma = (hemi ? hemi.color.clone() : new THREE.Color(0xc9d3dc)).lerp(new THREE.Color(0xdfe6ec), 0.25);
    if (E.tonoSuelo) bruma.lerp(new THREE.Color(E.tonoSuelo[0] / 255, E.tonoSuelo[1] / 255, E.tonoSuelo[2] / 255), 0.3);
    if (hemi) bruma.multiplyScalar(Math.min(1, 0.55 + hemi.intensity * 0.35));
    f.color.copy(bruma); E.escena.background = bruma.clone(); f.near = 22; f.far = 150;
    this.seleccion.clear(); this.firmaSel = null;
    if (this.zonasDespliegue) this.zonasDespliegue.visible = false;
    this.raiz.classList.add('en-cine');
    this.reposoCine();
    for (const t of Object.values(TONO_RAZA)) t.value.y *= 1.15; // un punto más de luz en las razas de piel oscura (orcos)
    this.capaCine = h('div', { class: 'capa-cine', onpointerdown: e => { e.preventDefault(); this.terminarCine(); } },
      h('div', { class: 'vineta-cine' }), h('div', { class: 'banda arriba' }), h('div', { class: 'banda abajo' }), this.rotuloCine = h('div', { class: 'rotulo-cine' }));
    this.raiz.append(this.capaCine);
    this.siguienteToma();
  }
  siguienteToma() {
    const c = this.cine; c.k++; c.t = 0;
    if (c.k >= c.tomas.length) return this.terminarCine();
    const T = c.tomas[c.k], R = RAZA[this.mundo.equipos[T.e].raza];
    if (T.dist == null) this.encuadrarToma(T); // cada toma se encuadra al llegar, en el corte: sin un parón largo al principio
    { const f = this.escena.escena.fog; f.near = T.dist + 8; f.far = T.dist + 150; } // la tropa nítida; la bruma empieza detrás
    this.rotuloCine.innerHTML = '';
    this.rotuloCine.append(h('img', { src: `assets/ui/${R.estandarte}.webp` }), h('span', {}, tr(R.nombre)));
    this.rotuloCine.classList.remove('visible'); void this.rotuloCine.offsetWidth; this.rotuloCine.classList.add('visible');
    sonido('raza_' + R.id);
  }
  // Punto de cámara y de mira de una toma para la posición lateral l
  puntoCine(T, l, dist, alto) {
    const M = this.mapa;
    const x0 = T.cx + T.fx * (T.fr + dist) + T.lx * l, z0 = T.cz + T.fz * (T.fr + dist) + T.lz * l;
    const x = Math.min(Math.max(x0, 2), M.ancho - 2), z = Math.min(Math.max(z0, 2), M.alto - 2);
    const tx = T.cx + T.fx * (T.fr - 4) + T.lx * (l * 0.9), tz = T.cz + T.fz * (T.fr - 4) + T.lz * (l * 0.9);
    const suelo = Math.max(M.alturaPaso(x, z), M.altura(x, z));
    // altura estable: la de las tropas (sin botes por el relieve) y nunca por debajo del suelo que pisa la cámara
    return { x, y: Math.max(suelo, T.hy) + alto, z, tx, ty: T.hy + 1.5, tz, suelo, fuera: Math.abs(x - x0) + Math.abs(z - z0) > 0.5 };
  }
  // Lo que puede tapar una toma: objetos del campo y del decorado (árboles, rocas, casas, ruinas) y la fortaleza; no las matas bajas.
  // Cada pieza (o cada ejemplar de un grupo) se apunta en una rejilla de 8 m con su esfera: un rayo solo prueba las de su camino.
  obstaculosCine() {
    const T = this.escena.terreno, bajo = /^(?!.*(palmera|arbol|cactus))(planta|hierba|flor|cesped|helecho|seta|arbusto)/i, C = 8, celdas = new Map();
    const m = new THREE.Matrix4(), c = new THREE.Vector3(), esc = new THREE.Vector3(), q = new THREE.Quaternion();
    const tris = new Map(), Mp = this.mapa, va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
    const porTriangulos = (o, geo, M) => { // mallas que juntan muchos objetos del mapa: triángulo a triángulo, sin los pegados al suelo
      const pos = geo.attributes.position, idx = geo.index, n = idx ? idx.count : pos.count; if (!pos || n > 600000) return;
      for (let i = 0; i < n; i += 3) {
        const ia = idx ? idx.getX(i) : i, ib = idx ? idx.getX(i + 1) : i + 1, ic = idx ? idx.getX(i + 2) : i + 2;
        va.fromBufferAttribute(pos, ia).applyMatrix4(M); vb.fromBufferAttribute(pos, ib).applyMatrix4(M); vc.fromBufferAttribute(pos, ic).applyMatrix4(M);
        if (Math.max(va.y - Mp.altura(va.x, va.z), vb.y - Mp.altura(vb.x, vb.z), vc.y - Mp.altura(vc.x, vc.z)) < 0.6) continue;
        const x0 = Math.min(va.x, vb.x, vc.x), x1 = Math.max(va.x, vb.x, vc.x), z0 = Math.min(va.z, vb.z, vc.z), z1 = Math.max(va.z, vb.z, vc.z);
        if (x1 - x0 > 40 || z1 - z0 > 40) continue;
        for (let a = Math.floor(x0 / C); a <= Math.floor(x1 / C); a++) for (let b = Math.floor(z0 / C); b <= Math.floor(z1 / C); b++) { const k = a * 4096 + b; let L = tris.get(k); if (!L) tris.set(k, L = []); L.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z); }
      }
    };
    const apuntar = (o, geo, M, fija) => {
      if (!geo.boundingSphere) geo.computeBoundingSphere(); const bs = geo.boundingSphere; if (!bs || !(bs.radius > 0)) return;
      c.copy(bs.center).applyMatrix4(M); M.decompose(esc, q, esc); const r = bs.radius * Math.max(esc.x, esc.y, esc.z); if (!(r > 0) || !isFinite(c.x)) return;
      if (r > 60 && !fija) { if (!o.isInstancedMesh && !(o.material?.transparent && o.material.opacity < 0.6)) porTriangulos(o, geo, M); return; }
      if (r < 1.2 && bajo.test(o.userData.tipo || '')) return; // las mallas de todo el mapa (suelo, orillas) no cuentan; las murallas sí
      if (o.material?.transparent && o.material.opacity < 0.6) return; // brumas y velos no tapan
      const tri = (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      const e = { o, geo, M: tri > 20000 && !fija ? null : M.clone(), x: c.x, y: c.y, z: c.z, r }; // las piezas muy detalladas (árboles) se prueban por su esfera
      for (let a = Math.floor((c.x - r) / C); a <= Math.floor((c.x + r) / C); a++) for (let b = Math.floor((c.z - r) / C); b <= Math.floor((c.z + r) / C); b++) { const k = a * 4096 + b; if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(e); }
    };
    const recorrer = (raiz, filtro, fija) => raiz.traverse(o => {
      if (!(o.isMesh || o.isInstancedMesh) || !filtro(o)) return; o.updateMatrixWorld();
      if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); apuntar(o, o.geometry, m.premultiply(o.matrixWorld), fija); }
      else apuntar(o, o.geometry, o.matrixWorld, fija);
    });
    recorrer(T.grupo, o => o !== T.malla && o !== T.agua && o !== T.fuera && !o.userData.lodLejos);
    if (this.vistaFortaleza) recorrer(this.vistaFortaleza.grupo, () => true, true);
    return { celdas, tris, C, malla: new THREE.Mesh() };
  }
  // ¿Choca el rayo con algo antes de «far»?
  rayoChoca(R, O) {
    const { celdas, tris, C, malla } = O, o = R.ray.origin, d = R.ray.direction, far = R.far, vistos = new Set(), hits = [];
    for (let s = 0; s <= far + C; s += C / 2) {
      const k = Math.floor((o.x + d.x * Math.min(s, far)) / C) * 4096 + Math.floor((o.z + d.z * Math.min(s, far)) / C);
      const TT = tris.get(k); if (TT) for (let i = 0; i < TT.length; i += 9) { // Möller-Trumbore, por las dos caras
        const e1x = TT[i + 3] - TT[i], e1y = TT[i + 4] - TT[i + 1], e1z = TT[i + 5] - TT[i + 2], e2x = TT[i + 6] - TT[i], e2y = TT[i + 7] - TT[i + 1], e2z = TT[i + 8] - TT[i + 2];
        const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue;
        const inv = 1 / det, tx = o.x - TT[i], ty = o.y - TT[i + 1], tz = o.z - TT[i + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * inv; if (v < 0 || u + v > 1) continue;
        const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 0 && t <= far) return true;
      }
      const L = celdas.get(k); if (!L) continue;
      for (const e of L) {
        if (vistos.has(e)) continue; vistos.add(e);
        const vx = e.x - o.x, vy = e.y - o.y, vz = e.z - o.z, t = vx * d.x + vy * d.y + vz * d.z; // descarte rápido por la esfera
        if (t < -e.r || t > far + e.r || vx * vx + vy * vy + vz * vz - t * t > e.r * e.r) continue;
        if (!e.M) { const rr = e.r * 0.6; if (vx * vx + vy * vy + vz * vz - t * t < rr * rr && t > 0 && t < far + rr) return true; continue; }
        malla.geometry = e.geo; malla.material = e.o.material; malla.matrixWorld.copy(e.M); hits.length = 0; malla.raycast(R, hits);
        if (hits.some(h => h.distance <= far)) return true;
      }
      if (s > far) break;
    }
    return false;
  }
  // ¿Se ve la primera fila desde ahí? (sin casas, rocas, árboles ni lomas por medio, ni la cámara dentro de nada)
  // Cuánto tapa algo la vista desde ahí: 0 limpio, unos pocos puntos si asoma algo en los bordes, 100 o más si no sirve
  vistaLibre(T, l, dist, alto, lim = 3) {
    const P = this.puntoCine(T, l, dist, alto), M = this.mapa;
    let fr = -Infinity; for (let i = 0; i < T.ab.length; i += 2) if (Math.abs(T.ab[i + 1] - l) < 5) fr = Math.max(fr, T.ab[i]); // primera fila de ese tramo
    if (fr === -Infinity) fr = T.fr;
    const fx = T.cx + T.fx * fr + T.lx * l, fz = T.cz + T.fz * fr + T.lz * l, fy = M.alturaPaso(fx, fz) + 1.4;
    const dx = fx - P.x, dy = fy - P.y, dz = fz - P.z, d = Math.hypot(dx, dy, dz);
    if (P.fuera) return 1000; // fuera del mapa: la cámara acabaría encima de la tropa
    if (P.suelo - T.hy > 2.2) return 1000; // en un escalón por encima de la tropa: no
    let hondo = 0; for (let k = 1; k < 10; k++) { const s = k / 10; if (M.alturaPaso(P.x + (fx - P.x) * s, P.z + (fz - P.z) * s) < T.hy - 2.5) hondo++; } // un valle por medio
    const flota = P.suelo < T.hy - 2.2 || hondo >= 3 ? (this._sinFlotar ? 1000 : 2) : 0; if (flota > lim) return flota; // por debajo (la tropa en una cresta): la cámara se queda a su altura, sobre el desnivel; vale si no hay nada mejor
    for (let k = 0; k <= 14; k++) { const s = k / 14 * 0.92, qx = P.x + dx * s, qz = P.z + dz * s; if (M.fueraDeObstaculos(qx, qz, k ? 0.4 : 2.4) || M.alturaPaso(qx, qz) > P.y + dy * s - 0.5) return 100; }
    const R = this._rayo ||= new THREE.Raycaster(); R.set(new THREE.Vector3(P.x, P.y, P.z), new THREE.Vector3(dx / d, dy / d, dz / d)); R.near = 0; R.far = d - 1;
    const objs = this._objsCine ||= this.obstaculosCine();
    if (this.rayoChoca(R, objs)) return 100;
    for (const sg of [1, -1]) { R.set(new THREE.Vector3(P.x, P.y, P.z), new THREE.Vector3(T.lx * sg, 0, T.lz * sg)); R.far = 3.5; if (this.rayoChoca(R, objs)) return 1000; } // nada pegado a los lados
    // todo el encuadre (unos 30° a cada lado y 18° arriba y abajo): ni casas, rocas, copas ni lomas tapando nada
    const hx = dx / d, hz = dz / d, p0 = Math.asin(dy / d); let malos = flota;
    for (const pitch of [0.05, -0.1, 0.2, -0.25, 0.32]) for (const yaw of [0, 0.17, -0.17, 0.33, -0.33, 0.5, -0.5]) {
      const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(p0 + pitch), ux = (hx * c - hz * s) * cp, uz = (hx * s + hz * c) * cp, uy = Math.sin(p0 + pitch);
      const far = Math.min(d - 1.5, Math.abs(yaw) < 0.2 ? 30 : 14), dentro = Math.abs(yaw) < 0.4 && pitch > -0.2 && pitch < 0.3;
      let tapa = false;
      if (pitch >= 0) for (let t = 1; t <= far && !tapa; t += 1) if (M.altura(P.x + ux * t, P.z + uz * t) > P.y + uy * t - 0.25) tapa = true; // una loma o un terraplén delante
      if (!tapa) { R.set(new THREE.Vector3(P.x, P.y, P.z), new THREE.Vector3(ux, uy, uz)); R.far = far; tapa = this.rayoChoca(R, objs); }
      if (tapa) { malos += dentro ? 10 : 1; if (malos > lim) return malos; } // el centro cuenta mucho más que los bordes
    }
    // dentro de un objeto: el rayo inverso choca con su cara de fuera
    R.set(new THREE.Vector3(P.x, P.y + 6, P.z), new THREE.Vector3(0, -1, 0)); R.far = 6; return this.rayoChoca(R, objs) ? 1000 : malos;
  }
  // Elige, para cada toma, el tramo despejado más largo del frente (y si no hay, una cámara más cercana o más alta)
  // La misma toma vista desde otro lado del ejército: 0 de frente, 1 de espaldas, 2 y 3 por cada flanco
  orientarToma(T, v) {
    let [fx, fz, lx, lz] = [[T.fx, T.fz, T.lx, T.lz], [-T.fx, -T.fz, -T.lx, -T.lz], [T.lx, T.lz, -T.fx, -T.fz], [-T.lx, -T.lz, T.fx, T.fz]][v];
    if (v >= 2) { // de lado, pero algo girado hacia el frente (unos 25°): se les ve la cara
      const giro = (r, x, z) => [x * Math.cos(r) - z * Math.sin(r), x * Math.sin(r) + z * Math.cos(r)];
      let r = 0.45; const [ax, az] = giro(r, fx, fz); if (ax * T.fx + az * T.fz < 0) r = -r;
      [fx, fz] = giro(r, fx, fz); [lx, lz] = giro(r, lx, lz);
    }
    const ab = [], A = T.ab; let fr = -Infinity, l0 = Infinity, l1 = -Infinity;
    for (let i = 0; i < A.length; i += 2) { const x = A[i] * T.fx + A[i + 1] * T.lx, z = A[i] * T.fz + A[i + 1] * T.lz, a = x * fx + z * fz, b = x * lx + z * lz; ab.push(a, b); fr = Math.max(fr, a); l0 = Math.min(l0, b); l1 = Math.max(l1, b); }
    const w = Math.max(8, l1 - l0);
    return { ...T, fx, fz, lx, lz, ab, fr, l0: l0 + w * 0.12, l1: l1 - w * 0.12, vista: v };
  }
  encuadrarToma(T) {
    const N = 16, ALTO = 1.8; // siempre a la altura de una persona
    let mejor = null;
    // de frente primero; si hay demasiados obstáculos, de espaldas y después de lado. Primero con la cámara sobre suelo
    // firme a la altura de la tropa; si la tropa está en una cresta y no hay sitio así, flotando a su altura y más cerca
    const basta = M => M && M.m >= Math.min(6, M.ancho * 0.3);
    for (const flotar of [false, true]) {
      this._sinFlotar = !flotar; mejor = null;
      for (const v of [0, 1, 2, 3]) {
        const V = v ? this.orientarToma(T, v) : T, ancho = V.l1 - V.l0, a = V.l0;
        for (const dist of flotar ? [14, 12, 17, 21] : [21 + Math.min(5, ancho * 0.06), 17, 25, 14, 29, 12]) { // lejos; cerca solo si no hay otra
          const ok = []; for (let i = 0; i < N; i++) ok.push(this.vistaLibre(V, a + ancho * i / (N - 1), dist, ALTO) <= 3);
          for (let i = 0; i < N;) { if (!ok[i]) { i++; continue; } let j = i; while (j + 1 < N && ok[j + 1]) j++; const m = (j - i) * ancho / (N - 1); if (!mejor || m > mejor.m) mejor = { i, j, m, dist, V, a, ancho }; i = j + 1; }
          if (basta(mejor)) break; // basta un tramo de unos metros: se prefiere lejos
        }
        if (basta(mejor)) break; // tramo despejado suficiente
      }
      if (basta(mejor)) break;
    }
    this._sinFlotar = false;
    if (mejor) { Object.assign(T, mejor.V, { l0: mejor.a + mejor.ancho * mejor.i / (N - 1), l1: mejor.a + mejor.ancho * mejor.j / (N - 1), dist: mejor.dist }); }
    else { // nada despejado del todo: el punto menos tapado de todos
      let min = Infinity, sel = null;
      for (const v of [0, 1, 2, 3]) { const V = v ? this.orientarToma(T, v) : T, ancho = V.l1 - V.l0;
        for (const dist of [21, 17, 14, 12, 25, 10, 8]) for (let i = 0; i < 13; i++) { const l = V.l0 + ancho * (i / 12 * 1.3 - 0.15), s = this.vistaLibre(V, l, dist, ALTO, min); if (s < min) { min = s; sel = { V, l, dist }; } } } // también más cerca y algo más allá de los extremos
      if (sel) Object.assign(T, sel.V, { l0: sel.l, l1: sel.l, dist: sel.dist }); else T.dist = 18;
      mejor = sel && { ancho: 6, thr: min };
    }
    if (mejor) { const paso = mejor.ancho / (N - 1) / 4, thr = Math.max(3, mejor.thr || 0); // tramo corto: se alarga solo por donde se ve igual de bien
      for (let n = 0; n < 16 && T.l1 - T.l0 < 4; n++) { const izq = n % 2 === 0, l = izq ? T.l0 - paso : T.l1 + paso; if (this.vistaLibre(T, l, T.dist, ALTO, thr) > thr) { if (n > 0 && this.vistaLibre(T, izq ? T.l1 + paso : T.l0 - paso, T.dist, ALTO, thr) > thr) break; continue; } if (izq) T.l0 = l; else T.l1 = l; }
    } else if (T.l1 - T.l0 < 4) { const m = (T.l0 + T.l1) / 2; T.l0 = m - 2; T.l1 = m + 2; } // nada despejado: algo de travelling igualmente
    T.alto = ALTO; this.tramoLento(T);
  }
  // recorrido pausado: como mucho ~2,4 m/s, centrado en el tramo elegido
  tramoLento(T) {
    const max = T.dur * 2.4, w = T.l1 - T.l0; if (w <= max) return;
    const m = (T.l0 + T.l1) / 2; T.l0 = m - max / 2; T.l1 = m + max / 2;
  }
  // Durante las tomas, todos quietos en reposo: ni a medio paso ni andando hacia su sitio
  reposoCine() {
    for (const f of this.mundo.formaciones) for (const m of f.miembros) {
      m.rapidez = 0; m.anima = 0;
      if (m.paso !== undefined) m.paso = Math.round(m.paso / Math.PI) * Math.PI;
      if (m.animCiclo !== undefined) m.animCiclo = Math.round(m.animCiclo * 2) / 2;
    }
  }
  actualizarCine(dt) {
    const c = this.cine, T = c.tomas[c.k]; if (!T) return;
    this.reposoCine();
    c.t += dt;
    const u = Math.min(1, c.t / T.dur), s = u * u * (3 - 2 * u);
    const l = T.sentido > 0 ? T.l0 + (T.l1 - T.l0) * s : T.l1 + (T.l0 - T.l1) * s;
    const P = this.puntoCine(T, l, T.dist, T.alto), C = this.escena.camara;
    C.position.set(P.x, P.y, P.z); C.lookAt(P.tx, P.ty, P.tz);
    if (u >= 1) this.siguienteToma();
  }

  terminarCine() {
    const c = this.cine; if (!c) return;
    this.cine = null;
    const C = this.escena.camara; C.fov = c.fov; C.near = c.near; C.updateProjectionMatrix();
    if (c.hemi) { c.hemi.luz.intensity = c.hemi.base; if (c.hemi.clima != null) this.clima.hemiBase = c.hemi.clima; }
    if (c.niebla) { this.escena.escena.fog.color.copy(c.niebla.color); this.escena.escena.background = c.niebla.fondo; }
    if (this.cam.alCambiar) this.cam.alCambiar(this.cam.dist);
    if (this.zonasDespliegue) this.zonasDespliegue.visible = true;
    this.raiz.classList.remove('en-cine');
    for (const t of Object.values(TONO_RAZA)) t.value.y /= 1.15;
    if (this.capaCine) { this.capaCine.remove(); this.capaCine = null; }
    this._firmaDes = null;
    c.alFin();
  }
  arrancar() {
    if (this.partida.fase === 'batalla') return;
    this.partida.iniciar();
    this.escena.escena.remove(this.zonasDespliegue);
    if (this.guiaColocar) this.guiaColocar.remove();
    if (this.btnCompletar) this.btnCompletar.remove();
    if (this.btnDeshacer) this.btnDeshacer.remove();
    this.panelSel.classList.remove('vacio');
    this.firmaSel = null;
    this.panelDespliegue.remove(); this.btnBatalla.remove();
    this.mundo.on('fin', r => this.fin(r));
    this.conectarEventosMundo();
    if ('ontouchstart' in window && matchMedia('(max-width: 1000px)').matches) pantallaCompleta(true);
    sonido('cuerno');
    this.firmaSel = null;
    if (this.tipo !== 'invitado' && !this.sinPausa) { this.elPausa.classList.add('inicio'); this.alternarPausa(true); } // la batalla empieza en pausa (solo contra bots)
  }

  // =================== red ===================
  conectarRed() {
    const r = this.red;
    const perdida = () => {
      if (this.mundo.terminado) return;
      const fondo = h('div', { class: 'modal' }, h('div', { class: 'caja-modal' }, h('h2', {}, 'Conexión perdida'), h('p', {}, 'El anfitrión ha abandonado la partida.'),
        h('div', { class: 'botones' }, h('button', { class: 'btn btn-principal', onclick: () => this.salir() }, 'Menú principal'))));
      this.capa.append(fondo); this.pausa = true;
    };
    r.on('cerrada', () => { if (!this.vivo || this.saliendo) return; this.aviso('Se ha perdido la conexión con el servidor.', 'malo', 'ico_alerta'); });
    if (this.tipo === 'anfitrion') {
      // cada invitado manda con su plaza («de»); su ejército es el que le tocó al empezar
      const plazas = this.partida.config.plazas || { 1: 1 }, eqDe = msg => plazas[msg.de] ?? (msg.de == null ? 1 : -1);
      this.listosRed = new Set();
      grabarEventos(this.mundo, { push: x => this.eventosRed.push(x) }); // el búfer se vacía en cada envío: se apunta siempre al actual
      r.on('rival', ({ conectado, plaza }) => {
        if (conectado) return;
        const e = plazas[plaza]; if (e == null || !this.mundo.humanos.includes(e)) return;
        this.aviso(`${RAZA[this.mundo.equipos[e].raza].nombre}: ${tr('jugador desconectado')}`, 'malo', 'ico_alerta');
        this.partida.comando({ c: 'bot', eq: e }); // un bot sigue con su ejército
        this.listosRed.delete(e); this.comprobarListos();
      });
      r.on('orden', msg => { const e = eqDe(msg), f = this.mundo.formaciones[msg.fi]; if (!f || f.equipo !== e) return; const o = { ...msg.o }; if (o.objetivo != null) o.objetivo = this.mundo.formaciones[o.objetivo]; if (o.est != null) { o.est = (this.mapa.fortaleza?.estructuras || []).find(q => q.id === o.est); if (!o.est) return; } this.partida.comando({ c: 'orden', f, o, e: msg.e }); });
      r.on('colocar', msg => {
        const e = eqDe(msg), f = this.mundo.formaciones[msg.fi];
        if (!f || f.equipo !== e || this.partida.fase !== 'despliegue') return;
        const z = this.mapa.zonas.despliegue[e];
        if (msg.x < z.x - 1 || msg.x > z.x + z.w + 1 || msg.z < z.z - 1 || msg.z > z.z + z.h + 1 || f.prefijada) return;
        if (f.fija && this.mundo.adarve) this.mundo.adarve.bajar(f);
        f.cols = msg.cols; f.colocar(msg.x, msg.z, msg.dir);
        for (const m of f.miembros) m.y = this.mapa.alturaPaso(m.x, m.z);
      });
      r.on('adarve', msg => { // el defensor sube tiradores a la muralla durante el despliegue
        const e = eqDe(msg), f = this.mundo.formaciones[msg.fi], A = this.mundo.adarve;
        if (!A || !f || f.equipo !== e || this.partida.fase !== 'despliegue' || !A.puedeSubir(f)) return;
        const est = A.estructuras.find(q => q.id === msg.est); if (!est || (f.fija && f.puestoMuro === est.id)) return;
        if (f.fija) A.bajar(f);
        A.subir(f, est);
      });
      r.on('aceite', msg => { const A = this.mundo.adarve; if (A && this.partida.fase === 'batalla' && eqDe(msg) === A.defensor) A.aceite(A.defensor); });
      r.on('pausa', msg => this.alternarPausa(!!msg.v, true));
      r.on('gema', msg => { const e = eqDe(msg); if (e >= 0) this.partida.comando({ c: 'gema', eq: e, i: msg.i, x: msg.x, z: msg.z }); });
      r.on('esp', msg => { const e = eqDe(msg); if (e >= 0) this.partida.comando({ c: 'esp', eq: e, cat: msg.cat, x: msg.x || 0, z: msg.z || 0 }); });
      r.on('vel', msg => this.cambiarVelocidad(+msg.v || 1));
      r.on('listo', msg => {
        const e = eqDe(msg); if (e < 0) return;
        this.listosRed.add(e);
        if (!this.listoYo) this.aviso(`${RAZA[this.mundo.equipos[e].raza].nombre}: ${tr('despliegue terminado')}`, 'info', 'ico_activada');
        this.comprobarListos();
      });
    } else {
      r.on('rival', ({ conectado, plaza }) => { if (!conectado && !plaza) { this.aviso('El anfitrión se ha desconectado.', 'malo', 'ico_alerta'); perdida(); } });
      r.on('est', est => {
        aplicarInstantanea(this.partida, est, this.equipo);
        if (est.p !== this.pausa) { this.pausa = est.p; this.btnPausa.textContent = est.p ? '▶' : '⏸'; this.elPausa.classList.toggle('oculto', !est.p); this.raiz.classList.toggle('en-pausa', est.p); }
        if (est.v !== this.velocidad) { this.velocidad = est.v; for (const b of this.velos) b.classList.toggle('activo', +b.dataset.v === est.v); }
        if (est.fase === 'batalla' && this.partida.fase !== 'batalla' && !this.cine && !this._cineVisto) this.presentacion(() => this.arrancar());
        if (est.fin) this.fin(est.fin);
      });
      r.on('empieza', () => this.presentacion(() => this.arrancar()));
    }
  }
  // el anfitrión arranca cuando todos los jugadores que siguen conectados han desplegado
  comprobarListos() {
    if (this.tipo !== 'anfitrion' || !this.listoYo || this.partida.fase !== 'despliegue') return;
    if (this.mundo.humanos.every(e => e === this.equipo || this.listosRed.has(e))) { this.red.enviar({ t: 'empieza' }); this.presentacion(() => this.arrancar()); }
  }

  // =================== eventos del mundo ===================
  conectarEventosMundo() {
    const m = this.mundo;
    const vol = (x, z) => { const d = Math.hypot(x - this.cam.obj.x, z - this.cam.obj.z); return Math.max(0, 1 - d / (60 + this.cam.dist * 0.4)) * Math.min(1, 110 / this.cam.dist + 0.3); };
    m.on('gema', ({ gema, equipo }) => { const g = GEMA[gema.id]; this.aviso(`${tr(equipo === this.equipo ? 'Has conseguido' : 'El rival consigue')} ${tr(g.nombre)}`, equipo === this.equipo ? 'bueno' : 'malo', 'ico_diamante'); sonido('gema'); this.escena.chispas(gema.x, this.mapa.alturaPaso(gema.x, gema.z) + 1.5, gema.z, new THREE.Color(g.color).getHex(), 18, 6, 0.6, 0.8); });
    m.on('gemaUsada', d => this.efectoGema(d));
    if (!conGusano(m.mapa)) this.dragon ||= new DragonVisual(this.escena);
    const P = this.peligros ||= new PeligrosVisual(this.escena);
    m.on('dragonAviso', d => d.gusano ? P.gusanoAviso(d) : (this.dragon ||= new DragonVisual(this.escena)).aviso(d));
    m.on('dragonAtaque', d => { if (d.gusano) P.gusanoAtaque(d); else this.dragon?.ataque(d); sonido('explosion', vol(d.x, d.z)); sonido('sismo', vol(d.x, d.z) * (d.gusano ? 1 : 0.7)); });
    // peligros del terreno: géiseres, ents y hielo
    m.on('geiserAviso', d => { P.geiserAviso(d); sonido('sismo', vol(d.x, d.z) * 0.35); });
    m.on('geiserAtaque', d => { P.geiserAtaque(d); sonido('explosion', vol(d.x, d.z) * 0.8); });
    m.on('entAviso', d => P.entAviso(d));
    m.on('entGolpe', d => { P.entGolpe(d); sonido('caida', vol(d.x, d.z)); sonido('sismo', vol(d.x, d.z) * 0.5); });
    m.on('hielo', d => { P.hielo(d); const o = P.items[d.i]; if (o && d.e === 4) for (const f of m.formaciones) for (const q of f.miembros) if (!q.vivo && Math.hypot(q.x - o.x, q.z - o.z) < 6) q.ahogado = 1; // se ven hundirse (también en el invitado)
      if (o && d.e) sonido(d.e === 4 ? 'caida' : 'hielo', vol(o.x, o.z) * (d.e === 4 ? 1 : 0.5)); });
    m.on('cristalAviso', d => { P.cristalAviso(d); sonido('hielo', vol(d.x, d.z) * 0.3); });
    m.on('cristalGolpe', d => { P.cristalGolpe(d); sonido('hielo', vol(d.x, d.z)); sonido('sismo', vol(d.x, d.z) * 0.4); });
    m.on('rayoAviso', d => P.rayoAviso(d));
    m.on('rayoGolpe', d => { P.rayoGolpe(d); sonido('rayo', Math.max(0.35, vol(d.x, d.z))); sonido('explosion', vol(d.x, d.z) * 0.5); });
    m.on('carga', ({ m: s }) => sonido('carga', vol(s.x, s.z) * 0.8));
    m.on('especial', d => { this.efectoEspecial(d); const T = this.escena.terreno, tp = d.cat === 'arcanistas' ? 'magia' : 'fuego'; T.mancha(d.x, d.z, (d.radio || 4) * 0.9, tp); for (const p of (d.puntos || []).slice(0, 12)) T.mancha(p.x, p.z, 1.6, tp); });
    m.on('muerte', ({ obj }) => { this.escena.chispas(obj.x, obj.y + 0.8, obj.z, 0xff5040, 8, 4, 0.45, 0.6);
      const A = this.ambiente; if (A) { const c = A.colorSuelo(obj.x, obj.z); if (c != null) A.polvo(obj.x, obj.y, obj.z, c, 3, 0.55); A.rafaga(obj.x, obj.y + 0.9, obj.z, obj.f ? this.colorDe(obj.f.equipo) : 0x998877, 6, 3.2, 0.18); } });
    m.on('danoTerreno', ({ f, v, x, z }) => { if (v >= 0.5 && (f.equipo === this.equipo || this.mundo.esVisible(this.equipo, f))) this.numerosFlotantes([{ x, z, txt: '−' + Math.round(v), cls: 'menos' }]); });
    m.on('golpe', ({ m: s, obj }) => {
      sonido('golpe', vol(s.x, s.z) * 0.6, TONO_TROPA[s.f?.cat] || 1);
      if (obj) { this.escena.destello(obj.x, obj.y + 1.1, obj.z, 0xffe2a0, 1.4, 0.18); this.escena.chispas(obj.x, obj.y + 1.1, obj.z, Math.random() < 0.5 ? 0xffe2a0 : 0xffa040, 5, 5, 0.3, 0.4); } // chispas de acero
    });
    m.on('disparo', ({ m: s, tipo }) => { if (tipo !== 'flecha') { this.escena.destello(s.x, s.y + 1.6, s.z, tipo === 'magia' ? 0xa8d8ff : 0xffb060, tipo === 'magia' ? 2.2 : 3, 0.3);
      this.escena.luzImpacto(s.x, s.y + 0.5, s.z, tipo === 'magia' ? 0x9cc8ff : 0xffa050, tipo === 'magia' ? 18 : 30, 0.22); } }); // el fogonazo ilumina a los de alrededor
    m.on('disparo', ({ m: s, tipo }) => sonido(tipo === 'flecha' ? 'flecha' : tipo === 'magia' ? 'magia' : 'canon', vol(s.x, s.z), TONO_TROPA[s.f?.cat] || 1));
    m.on('curacion', ({ x, z, area }) => { this.escena.explosion(x, z, 'magia', area * 0.7, new THREE.Color('#7dff8a'), true); sonido('magia', vol(x, z) * 0.5); });
    m.on('impacto', ({ x, z, acierto, x0, z0 }) => { if (!acierto) this.escena.flechaClavada(x, z, x0, z0); });
    m.on('explosion', ({ x, z, tipo, area }) => { const A = this.ambiente; if (!A) return; const y = this.mapa.alturaPaso(x, z), c = A.colorSuelo(x, z); // terrones y polvo del suelo
      if (tipo === 'bala') { A.rafaga(x, y + 0.4, z, c ?? 0x6b5a48, 14, 6.5, 0.3); if (c != null) A.polvo(x, y, z, c, 6, 1); } else A.rafaga(x, y + 0.8, z, 0xc8a8ff, 10, 4.5, 0.2); });
    m.on('explosion', ({ x, z, tipo, area, raza }) => { this.escena.terreno.mancha(x, z, Math.max(1.2, area * (tipo === 'bala' ? 0.9 : 0.7)), tipo === 'bala' ? 'fuego' : 'magia'); this.escena.explosion(x, z, tipo, area, tipo === 'magia' ? new THREE.Color(RAZA[raza].color).offsetHSL(0, 0, 0.2) : null); sonido('explosion', vol(x, z) * (tipo === 'bala' ? 1 : 0.4)); });
    m.on('goblins', ({ x, z, contra }) => { this.aviso(contra === this.equipo ? '¡Goblins ladrones van a por tus tropas!' : contra >= 0 ? '¡Goblins ladrones atacan al rival!' : '¡Goblins ladrones!', contra === this.equipo ? 'malo' : 'info', 'ico_alerta'); sonido('alerta'); this.escena.chispas(x, this.mapa.alturaPaso(x, z) + 1, z, 0x9ad63a, 14, 5, 0.5, 0.8); });
    m.on('ejercitoEliminado', ({ equipo }) => { if (equipo === this.equipo) return; this.aviso(`${tr('Ejército eliminado')}: ${RAZA[m.equipos[equipo].raza].nombre}`, 'bueno', 'ico_calavera'); sonido('bandera'); });
    m.on('gemaRobada', ({ gema }) => { if (!gema) return; const g = GEMA[gema.id]; this.aviso(`${tr('Los goblins roban')} ${tr(g.nombre)}`, 'info', 'ico_diamante'); });
    m.on('formacionDestruida', ({ f }) => { if (f.esGeneral) return; if (f.equipo === EQUIPO_GOBLINS) { this.aviso('Goblins ladrones derrotados', 'bueno', 'ico_calavera'); return; } this.aviso(f.equipo === this.equipo ? `Has perdido una unidad: ${f.nombre}` : `Unidad enemiga destruida: ${f.nombre}`, f.equipo === this.equipo ? 'malo' : 'bueno', 'ico_calavera'); sonido('caida', f.equipo === this.equipo ? 1 : 0.7); });
    m.on('generalAtacado', ({ f }) => {
      if (f.equipo === this.equipo) { this.aviso('¡Tu general está siendo atacado!', 'malo', 'ico_alerta'); sonido('alerta'); }
    });
    m.on('habilidadActivada', ({ f }) => { this.aviso(`${tr(f.equipo === this.equipo ? 'Tu general usa' : 'El general enemigo usa')} ${tr(f.habilidad.nombre)}`, f.equipo === this.equipo ? 'bueno' : 'malo', 'ico_activada'); sonido('especial'); });
    m.on('estructura', ({ e }) => {
      const t = e.tipo === 'puerta' ? '¡Puerta derribada!' : e.tipo === 'torre' ? '¡Torre derribada!' : '¡Brecha en la muralla!';
      this.aviso(t, this.mundo.adarve && this.equipo === this.mundo.adarve.defensor ? 'malo' : 'bueno', 'ico_fortaleza'); sonido('explosion', vol(e.x, e.z)); sonido('caida', 1);
      if (this.vistaFortaleza) this.vistaFortaleza.derribar(e);
    });
    m.on('golpeEstructura', ({ s, e }) => {
      if (this.vistaFortaleza) this.vistaFortaleza.golpe(e);
      if (Math.random() < 0.35) { this.escena.chispas(s.x + Math.sin(s.ang) * 1.2, s.y + 1.2, s.z + Math.cos(s.ang) * 1.2, e.tipo === 'puerta' ? 0xb08a5a : 0xcfc4ae, 3, 3, 0.3, 0.4); sonido('golpe', vol(s.x, s.z) * 0.6); }
    });
    m.on('disparoTorre', ({ t }) => { if (Math.random() < 0.5) sonido('flecha', vol(t.x, t.z) * 0.6); });
    m.on('aceite', ({ x, z, r }) => {
      const E = this.escena, y = this.mapa.alturaPaso(x, z);
      for (let k = 0; k < 9; k++) setTimeout(() => { const a = Math.random() * 6.28, d = Math.random() * r * 0.8; E.chispas(x + Math.cos(a) * d, y + 5, z + Math.sin(a) * d, k % 2 ? 0xffb030 : 0x6a3a10, 14, 4, 0.6, 0.9); E.explosion(x + Math.cos(a) * d, z + Math.sin(a) * d, 'bala', 1.6, new THREE.Color(0xff8a20), true); }, k * 70);
      sonido('explosion', 1); sonido('grito', 1);
      const def = this.mundo.adarve && this.equipo === this.mundo.adarve.defensor;
      if (!def) this.aviso(tr('¡Aceite hirviendo!'), 'malo', 'ico_fortaleza');
    });
    m.on('plaza', () => { const def = this.mundo.adarve && this.equipo === this.mundo.adarve.defensor; this.aviso(tr(def ? 'El enemigo rodea tu bandera' : 'Tus tropas rodean la bandera'), def ? 'malo' : 'bueno', 'ico_fortaleza'); sonido('cuerno'); });
  }

  fin(r) {
    this.pausa = false;
    if (this.finMostrado) return; this.finMostrado = true;
    const gano = this.tipo === 'local' ? r.ganador != null : r.ganador === this.equipo, empate = r.ganador == null;
    this.escena.celebrar(r.ganador ?? null, this.mundo);
    sonido(gano ? 'fanfarria' : empate ? 'bandera' : 'derrota');
    const m = this.mundo;
    const M = this.partida.modo.constructor;
    const val = m.equipos.map((_, e) => m.valorSuperviviente(e));
    setTimeout(() => {
      this.historia ||= []; this.historia.push([m.t, ...val]);
      const fondo = h('div', { class: 'modal resultado' }, h('div', { class: 'caja-modal' },
        empate ? h('img', { class: 'emblema-res', src: ui('ico_escudo') }) : this.tipo === 'local' || !m.equipos[this.equipo] ? videoFin(true, m.equipos[r.ganador].raza) : videoFin(gano, m.equipos[this.equipo].raza), // tu general: celebra o se lamenta
        h('h1', { class: gano ? 'victoria' : empate ? 'empate' : 'derrota' }, empate ? 'EMPATE' : gano ? '¡VICTORIA!' : 'DERROTA'),
        h('div', { class: 'botones' },
          h('button', { class: 'btn btn-secundario', onclick: () => this.mostrarGrafica() }, 'Gráfica'),
          this.opciones.alVerRepeticion && this.partida.repeticion() ? h('button', { class: 'btn btn-secundario', onclick: () => { const g = this.partida.repeticion(this.equipo); this.destruir(); this.opciones.alVerRepeticion(g); } }, 'Repetición') : null,
          this.opciones.alRepetir ? h('button', { class: 'btn btn-secundario', onclick: () => { this.destruir(); this.opciones.alRepetir(); } }, 'Repetir') : null,
          h('button', { class: 'btn btn-principal', onclick: () => this.salir() }, 'Menú principal')),
        h('button', { class: 'cerrar-panel cerrar-res', title: 'Ver el campo', onclick: () => fondo.remove() }, '✕')));
      this.capa.append(fondo);
    }, 1200);
  }

  // =================== ratón y teclado ===================
  conectarEventos() {
    const L = this.escena.lienzo;
    L.addEventListener('contextmenu', e => e.preventDefault());
    let izq = null, der = null;
    L.addEventListener('mousedown', e => {
      if (e.button === 0) {
        izq = { x: e.offsetX, y: e.offsetY, caja: false };
        // en el despliegue, arrastrar una unidad propia la recoloca
        if (this.partida.fase === 'despliegue') { const f = this.formacionEn(e.offsetX, e.offsetY, true); if (f && !f.prefijada) { if (f.fija && this.mundo.adarve) this.mundo.adarve.bajar(f); this.arrastreDespl = f; this.seleccion = new Set([f]); this.firmaSel = null; izq = null; } }
      }
      if (e.button === 2) der = { x: e.offsetX, y: e.offsetY, arrastre: false, p0: this.escena.rayoTerreno(e.offsetX, e.offsetY) };
    });
    L.addEventListener('mousemove', e => {
      this.avisoGemaEn(e.offsetX, e.offsetY);
      if (this.arrastreDespl) {
        const p = this.escena.rayoTerreno(e.offsetX, e.offsetY), f = this.arrastreDespl;
        if (p) { const q = this.sitioLibre(f, p.x, p.z, f.dir); if (q) { f.colocar(q.x, q.z, f.dir); for (const m of f.miembros) { m.y = this.mapa.alturaPaso(m.x, m.z); m.tx = m.x; m.tz = m.z; } if (this.tipo === 'invitado') this.red.enviar({ t: 'colocar', fi: this.mundo.formaciones.indexOf(f), x: q.x, z: q.z, dir: f.dir, cols: f.cols }); } }
      }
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
      if (e.button === 0 && this.arrastreDespl) { this.arrastreDespl = null; sonido('clic'); }
      if (e.button === 0 && izq) {
        this.cajaSel.style.display = 'none';
        if (izq.caja) this.seleccionCaja(izq, { x: e.offsetX, y: e.offsetY }, e.shiftKey);
        else if (e.target === L && this.gemaSel != null) this.lanzarGema(e.offsetX, e.offsetY);
        else if (e.target === L && this.espSel) this.lanzarEspecial(e.offsetX, e.offsetY);
        else if (e.target === L && this.partida.fase === 'despliegue' && this.seleccion.size && !this.formacionEn(e.offsetX, e.offsetY, true)) this.clicOrden(e.offsetX, e.offsetY, false);
        else if (e.target === L && this.modoOrden && this.seleccion.size) this.ejecutarModoOrden(e.offsetX, e.offsetY, e.shiftKey);
        else if (e.target === L && this.partida.fase === 'batalla' && !e.shiftKey && [...this.seleccion].some(f => f.viva && f.equipo === this.equipo) && !this.formacionEn(e.offsetX, e.offsetY, true)) {
          // con tropas seleccionadas: clic en el mapa = mover, clic en un enemigo = atacar
          this.clicOrden(e.offsetX, e.offsetY, false);
        }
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
    // pantalla táctil: tocar selecciona u ordena, un dedo arrastra la cámara, dos dedos hacen zoom
    this.cam.arrastreTactil = true;
    let toque = null;
    L.addEventListener('touchstart', e => {
      { const r = L.getBoundingClientRect(), t0 = e.touches[0]; if (t0 && e.touches.length === 1) { this.avisoGemaEn(t0.clientX - r.left, t0.clientY - r.top); clearTimeout(this.tAvisoT); this.tAvisoT = setTimeout(() => this.elAvisoGema && this.elAvisoGema.classList.add('oculto'), 1800); } }
      if (e.touches.length !== 1) { toque = null; return; }
      const r = L.getBoundingClientRect(), t = e.touches[0];
      toque = { x: t.clientX - r.left, y: t.clientY - r.top, t0: performance.now(), movido: false };
    }, { passive: true });
    L.addEventListener('touchmove', e => { if (toque && e.touches.length === 1) { const r = L.getBoundingClientRect(), t = e.touches[0]; if (Math.hypot(t.clientX - r.left - toque.x, t.clientY - r.top - toque.y) > 12) toque.movido = true; } else toque = null; }, { passive: true });
    L.addEventListener('touchend', e => {
      if (!toque) return;
      e.preventDefault(); // evita los clics de ratón simulados
      const { x, y, movido, t0 } = toque; toque = null;
      if (movido) return;
      if (performance.now() - t0 > 550) { this.seleccion.clear(); this.infoEnemiga = null; this.firmaSel = null; return; } // pulsación larga: deseleccionar
      if (this.gemaSel != null) { this.lanzarGema(x, y); return; }
      if (this.espSel) { this.lanzarEspecial(x, y); return; }
      if (this.modoOrden && this.seleccion.size) { this.ejecutarModoOrden(x, y, false); return; }
      const f = this.formacionEn(x, y);
      const sel = [...this.seleccion].filter(q => q.viva && q.equipo === this.equipo);
      if (f && f.equipo === this.equipo) { if (this.multiTactil) { this.seleccion.has(f) ? this.seleccion.delete(f) : this.seleccion.add(f); } else this.seleccion = new Set([f]); this.infoEnemiga = null; this.firmaSel = null; sonidoTropa(f.cat); }
      else if (sel.length) this.clicOrden(x, y, false);
      else this.clicSeleccion(x, y, false);
    }, { passive: false });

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
      else if (e.code === 'Tab' && this.tipo === 'local') { e.preventDefault(); this.cambiarJugador(); }
      else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') { const fo = FORMAS_UI[+e.code.slice(-1) - 1]; this.ordenSel({ tipo: 'formacion', forma: fo.id }); }
      else if (e.code === 'Delete' || e.code === 'KeyX') this.ordenSel({ tipo: 'detener' });
      else if (e.code === 'KeyG') this.seleccionarGeneral(true);
      else if (e.code === 'KeyM') this.alternarMapa();
      else if (e.code === 'KeyU') this.alternarUnidades();
      else if (e.code === 'KeyH') this.usarHabilidad();
      else if (e.code === 'KeyA' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.seleccion = new Set(this.mundo.delEquipo(this.equipo)); this.firmaSel = null; }
      else if (e.code === 'Escape' && this.modoOrden) this.elegirModoOrden(this.modoOrden);
      else if (e.code === 'Escape') { if (!this.ayuda.classList.contains('oculto')) this.ayuda.classList.add('oculto'); else { this.seleccion.clear(); this.infoEnemiga = null; this.firmaSel = null; } }
    };
    addEventListener('keydown', this._tecla);
  }

  // Formación cuyo soldado visible está más cerca del cursor (en píxeles).
  formacionEn(px, py, soloPropias = false, soloEnemigas = false) {
    let mejor = null, md = 24 * 24;
    for (const f of this.mundo.formaciones) {
      if (!f.viva || (soloPropias && f.equipo !== this.equipo) || (soloEnemigas && f.equipo === this.equipo)) continue;
      if (f.colocada === false) continue;
      if (this.partida.fase === 'despliegue' ? f.equipo !== this.equipo : !this.mundo.esVisible(this.equipo, f)) continue;
      for (const m of f.miembros) {
        if (!m.vivo) continue;
        // se prueba a la altura de los pies, el cuerpo y la cabeza (la posición actual, aunque se esté moviendo)
        for (const hy of [0.2, 1, 1.9]) {
          const p = this.escena.proyectar(m.x, m.y + hy * (f.cat === 'colosos' ? 2.2 : f.cat === 'caballeria' ? 1.4 : 1), m.z); if (!p.visible) continue;
          const d = (p.x - px) ** 2 + (p.y - py) ** 2;
          if (d < md) { md = d; mejor = f; }
        }
      }
    }
    if (mejor) return mejor;
    // si no hay nadie bajo el cursor, la formación más cercana al punto del suelo pulsado (radio según su tamaño)
    const q = this.escena.rayoTerreno(px, py); if (!q) return null;
    let mg = Infinity;
    for (const f of this.mundo.formaciones) {
      if (!f.viva || f.colocada === false || (soloPropias && f.equipo !== this.equipo) || (soloEnemigas && f.equipo === this.equipo)) continue;
      if (this.partida.fase === 'despliegue' && f.equipo !== this.equipo) continue;
      for (const m of f.miembros) if (m.vivo) { const d = Math.hypot(m.x - q.x, m.z - q.z); if (d < f.s.radio + 2.2 && d < mg) { mg = d; mejor = f; } }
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
    if (f) f.equipo === this.equipo ? sonidoTropa(f.cat) : sonido('clic');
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
      for (const f of sel) this.ordenar(f, { tipo: 'atacar', objetivo: enemigo }, encolar);
      this.marcaAtaque(enemigo); sonido('clic'); this.firmaSel = null; this.tLineas = 0;
      return;
    }
    const p = this.escena.rayoTerreno(px, py); if (!p) return;
    if (this.subirAdarve(sel, px, py, p, encolar)) return;
    const A = this.mundo.adarve, defiende = A && this.equipo === A.defensor; // la guarnición no asedia sus propios muros
    const est = this.partida.fase === 'batalla' && !defiende && this.estructuraEn(px, py, p);
    if (est) {
      for (const f of sel) this.ordenar(f, { tipo: 'asedio', est }, encolar);
      sonido('clic'); this.firmaSel = null; this.tLineas = 0;
      return;
    }
    this.ordenarDestinos(this.destinosGrupo(p), encolar);
  }
  // Defendiendo: clic en un tramo con escalera (o en su escalera) con tiradores seleccionados = subirlos al adarve.
  // El primero va al tramo pulsado; los demás, a los tramos libres más cercanos.
  tramoAdarveEn(px, py, p) {
    const A = this.mundo.adarve; if (!A) return null;
    const tr = A.tramosAdarve().filter(e => !e.roto);
    const est = this.estructuraEn(px, py, p);
    if (est && tr.includes(est)) return est;
    let mejor = null, md = 3.5; // la escalera, por dentro
    for (const e of tr) { const es = e.escalera, cx = e.x + es.ux * es.tc - es.nx * (this.mapa.fortaleza.grosor / 2 + 0.9), cz = e.z + es.uz * es.tc - es.nz * (this.mapa.fortaleza.grosor / 2 + 0.9); const t = (p.x - cx) * es.ux + (p.z - cz) * es.uz, d = Math.hypot(p.x - cx - es.ux * t, p.z - cz - es.uz * t); if (Math.abs(t) < es.run / 2 + 2 && d < md) { md = d; mejor = e; } }
    return mejor;
  }
  subirAdarve(sel, px, py, p, encolar) {
    const A = this.mundo.adarve; if (!A || this.equipo !== A.defensor) return false;
    const tir = sel.filter(f => A.puedeSubir(f)); if (!tir.length) return false;
    const e0 = this.tramoAdarveEn(px, py, p); if (!e0) return false;
    return this.subirATramo(tir, e0, encolar);
  }
  // sube los tiradores al tramo e0 (y, si son varios, a los tramos libres más cercanos)
  subirATramo(tir, e0, encolar) {
    const A = this.mundo.adarve;
    const libres = A.tramosAdarve().filter(e => e === e0 || A.libre(e) || (tir.some(f => f.puestoMuro === e.id)));
    if (!libres.includes(e0) || (!A.libre(e0) && !tir.some(f => f.puestoMuro === e0.id))) return false;
    const usados = new Set();
    for (const f of tir) {
      const e = f.puestoMuro === e0.id ? e0 : [e0, ...libres.filter(q => q !== e0).sort((a, b) => Math.hypot(a.x - e0.x, a.z - e0.z) - Math.hypot(b.x - e0.x, b.z - e0.z))].find(q => !usados.has(q) && (A.libre(q) || f.puestoMuro === q.id));
      if (!e) break;
      usados.add(e);
      if (f.puestoMuro === e.id) continue;
      if (this.partida.fase === 'despliegue') {
        if (this.porTurnos && this.turnoDespl !== this.equipo && !(this.turnoDespl === -1 && f.colocada !== false)) break;
        const nueva = f.colocada === false;
        if (f.fija) A.bajar(f);
        A.subir(f, e);
        if (this.tipo === 'invitado') this.red.enviar({ t: 'adarve', fi: this.mundo.formaciones.indexOf(f), est: e.id });
        if (nueva) { f.colocada = true; this.pilaColoc[f.equipo].push(f); this.finTurnoDespl(); }
      }
      else this.ordenar(f, { tipo: 'adarve', est: e }, encolar);
    }
    sonido('clic'); this.firmaSel = null; this.tLineas = 0;
    return true;
  }
  // muralla, torre o puerta en pie bajo el cursor (se prueba también a media altura: el rayo choca con el suelo detrás)
  estructuraEn(px, py, p) {
    const F = this.mapa.fortaleza; if (!F) return null;
    let mejor = null, md = 2.5;
    const prueba = q => { for (const e of F.estructuras) { if (e.roto) continue; const d = distEstructura(e, q.x, q.z, F); if (d < md) { md = d; mejor = e; } } };
    prueba(p);
    // el rayo hasta el suelo pasa por encima de la muralla: se prueban puntos a lo largo del rayo a la altura de la piedra
    const r = this.escena.rayo && this.escena.rayo(px, py);
    if (r) for (let k = 0; k < 40 && !mejor; k++) { const t = k * 2.5, q = r.origin.clone().addScaledVector(r.direction, t); if (q.y < F.alto + 4 && q.y > 0) prueba({ x: q.x, z: q.z }); }
    return mejor;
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
  // Despliegue: busca el punto más cercano dentro de tu zona donde la formación cabe sin pisar
  // obstáculos ni a otras unidades tuyas.
  // ¿Hay una roca, casa o muro (su modelo de verdad) en ese punto o a menos de r? Rayos verticales en el centro y alrededor
  dentroDeObjeto(x, z, r) {
    if (!this.escena?.terreno?.grupo) return false;
    const O = this._objsColoc ||= this.obstaculosCine(), R = this._rayoV ||= new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3();
    for (let k = -1; k < 6; k++) {
      const a = k * 1.047, px = k < 0 ? x : x + Math.cos(a) * r, pz = k < 0 ? z : z + Math.sin(a) * r, y = this.mapa.alturaPaso(px, pz);
      R.set(o.set(px, y + 4, pz), abajo); R.near = 0; R.far = 3.7; if (this.rayoChoca(R, O)) return true;
    }
    return false;
  }
  sitioLibre(f, x, z, dir, mueven = [], relaja = false) {
    const zona = this.mapa.zonas.despliegue[this.equipo];
    const otras = this.mundo.formaciones.filter(g => g !== f && g.equipo === this.equipo && g.viva && g.colocada !== false && !(mueven.includes(g) && mueven.indexOf(g) > mueven.indexOf(f))); // las aún sin colocar no estorban
    const copas = (this.mapa.objetos || []).filter(o => /^arbol|casa_arbol/.test(o.t)).map(o => ({ x: o.x, z: o.z, r: 3.2 * (o.s || 1) + f.s.radio }));
    let nivel = 0; // si no cabe en ningún sitio, se relaja poco a poco (sin copas, luego algo fuera de la zona), pero nunca encima de otra tropa
    const cabe = (cx, cz) => {
      const slots = Object.values(f.slots(cx, cz, dir)), mg = nivel >= 2 ? 8 : 0;
      if (!this.mapa.formacionFirme(f, cx, cz, dir)) return false;
      for (const s of slots) {
        if (s.x < zona.x - mg || s.x > zona.x + zona.w + mg || s.z < zona.z - mg || s.z > zona.z + zona.h + mg) return false;
        if (nivel < 1 && copas.some(o => Math.hypot(o.x - s.x, o.z - s.z) < o.r)) return false; // nunca bajo las copas de los árboles
        for (const g of otras) for (const m of g.miembros) if (m.vivo && Math.hypot(m.x - s.x, m.z - s.z) < f.s.radio + g.s.radio + 0.8) return false;
      }
      for (const s of slots) if (this.dentroDeObjeto(s.x, s.z, f.s.radio)) return false; // ni medio cuerpo dentro de una roca o una casa (su forma real, no su círculo)
      return true;
    };
    for (; nivel < (relaja ? 3 : 1); nivel++) for (let r = 0; r <= 70; r += 1.5) {
      const n = r === 0 ? 1 : Math.ceil(2 * Math.PI * r / 1.5);
      for (let k = 0; k < n; k++) {
        const a = k / n * Math.PI * 2, cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r;
        if (cabe(cx, cz)) return { x: cx, z: cz };
      }
    }
    return null;
  }

  ordenarDestinos(destinos, encolar) {
    if (!destinos.length) return;
    if (this.partida.fase === 'despliegue') {
      if (this.porTurnos) {
        if (this.turnoDespl !== this.equipo) return; // no es tu turno
        // solo se coloca una tropa nueva por turno; las ya colocadas se pueden recolocar
        const nueva = destinos.find(d => d.f.colocada === false);
        if (nueva) destinos = [nueva];
      }
      for (const d of destinos) {
        if (d.f.prefijada) continue; // los arqueros de la muralla no se mueven
        if (d.f.fija && this.mundo.adarve) this.mundo.adarve.bajar(d.f);
        if (d.cols) d.f.cols = d.cols;
        const p = this.sitioLibre(d.f, d.x, d.z, d.dir, destinos.map(q => q.f));
        if (!p) continue;
        d.f.colocar(p.x, p.z, d.dir);
        for (const m of d.f.miembros) { m.y = this.mapa.alturaPaso(m.x, m.z); m.tx = m.x; m.tz = m.z; }
        if (this.tipo === 'invitado') this.red.enviar({ t: 'colocar', fi: this.mundo.formaciones.indexOf(d.f), x: p.x, z: p.z, dir: d.dir, cols: d.f.cols });
        if (d.f.colocada === false) { d.f.colocada = true; this.pilaColoc[d.f.equipo].push(d.f); this.marcaDestino([d]); this.finTurnoDespl(); }
      }
      sonido('clic'); this.firmaSel = null;
      return;
    }
    for (const d of destinos) this.ordenar(d.f, { tipo: 'mover', x: d.x, z: d.z, dir: d.dir, cols: d.cols }, encolar);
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
    for (const c of [...g.children]) { g.remove(c); c.traverse(o => o.geometry && o.geometry.dispose()); }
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
          const fin = pts[pts.length - 1], rA = Math.max(2.2, f.anchura() / 2 + 1);
          // la cinta termina en el borde del círculo de destino
          const ant = pts[pts.length - 2], dl = Math.hypot(fin.x - ant.x, fin.z - ant.z);
          const ptsC = dl > rA + 0.5 ? [...pts.slice(0, -1), { x: fin.x - (fin.x - ant.x) / dl * rA, z: fin.z - (fin.z - ant.z) / dl * rA }] : pts;
          g.add(this.escena.flechaSuelo(ptsC, esSel ? 0x8dff5a : 0x6fc94a, discontinua ? 1.1 : 1.6));
          g.add(this.escena.anilloSuelo(fin.x, fin.z, rA, esSel ? 0x8dff5a : 0x6fc94a));
          desde = fin;
        } else if (ord.tipo === 'asedio' && !ord.est.roto) {
          const ob = ord.est, dx = ob.x - desde.x, dz = ob.z - desde.z, L = Math.hypot(dx, dz) || 1, ro = Math.min(L - 1, distEstructura(ob, desde.x, desde.z, this.mapa.fortaleza) > 0 ? L - distEstructura(ob, desde.x, desde.z, this.mapa.fortaleza) + 1.5 : 3);
          g.add(this.escena.flechaSuelo([desde, { x: ob.x - dx / L * ro, z: ob.z - dz / L * ro }], esSel ? 0xffa03a : 0xc9802f, discontinua ? 1.1 : 1.7));
          desde = { x: ob.x - dx / L * ro, z: ob.z - dz / L * ro };
        } else if (ord.tipo === 'atacar' && ord.objetivo.viva) {
          const ob = ord.objetivo, ro = ob.anchura() / 2 + 2.2;
          const dx = ob.centro.x - desde.x, dz = ob.centro.z - desde.z, L = Math.hypot(dx, dz) || 1;
          g.add(this.escena.flechaSuelo([desde, { x: ob.centro.x - dx / L * ro, z: ob.centro.z - dz / L * ro }], esSel ? 0xff3b2e : 0xc9402f, discontinua ? 1.1 : 1.7));
          g.add(this.escena.anilloSuelo(ob.centro.x, ob.centro.z, ro, esSel ? 0xff3b2e : 0xc9402f, true));
          desde = ob.centro;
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
    if (!this.etiquetasUnidades) return; // la vida va en la barra inferior, no encima del juego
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
          if (ev.button === 0 && this.modoOrden === 'atacar' && f.equipo !== this.equipo) { this.ordenSel({ tipo: 'atacar', objetivo: f }); this.marcaAtaque(f); this.elegirModoOrden('atacar'); return; }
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
    }
    for (const [id, e] of this.etiquetas) if (!vistas.has(id)) { if (e.style.display !== 'none') e.style.display = 'none'; } else if (e.style.display === 'none') e.style.display = '';
  }

  // =================== elementos de cada modo ===================
  // ---------- diamantes mágicos ----------
  crearGemas() {
    const E = this.escena, m = this.mundo;
    this.mallasGema = (m.gemas || []).map(g => {
      const c = new THREE.Color(GEMA[g.id].color);
      const grupo = new THREE.Group();
      const gema = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.28, roughness: 0.18, metalness: 0.55, flatShading: true, envMap: this.escena.entornoTropas, envMapIntensity: 1.2 }));
      gema.scale.set(1, 1.5, 1); grupo.add(gema);
      const base = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 28), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.y = -1.3; grupo.add(base);
      grupo.position.set(g.x, this.mapa.alturaPaso(g.x, g.z) + 1.6, g.z);
      E.escena.add(grupo); return { g, grupo, gema, y0: grupo.position.y };
    });
    this.barraGemas = h('div', { class: 'barra-gemas' }); this.capa.append(this.barraGemas);
    this.firmaGemas = '';
  }
  // ---------- ataques especiales de cada tropa (barra derecha, simétrica a la de diamantes) ----------
  actualizarEspeciales() {
    if (!this.barraEsp) { this.barraEsp = h('div', { class: 'barra-especiales' }); this.capa.append(this.barraEsp); }
    const lista = this.partida.fase === 'batalla' ? especialesDe(this.mundo, this.equipo) : [];
    const firma = lista.map(e => e.cat + Math.ceil(e.falta)).join(',') + '|' + this.espSel;
    if (firma === this.firmaEsp) return; this.firmaEsp = firma;
    this.barraEsp.innerHTML = '';
    for (const e of lista) {
      const listo = e.falta <= 0;
      const b = h('button', { class: 'boton-esp' + (listo ? ' listo' : '') + (this.espSel === e.cat ? ' activo' : ''), style: `--c:${e.color}`, title: tr(e.nombre) + ': ' + tr(e.desc),
        onclick: () => {
          if (!listo || this.partida.fase !== 'batalla') return; sonido('clic');
          if (e.modo === 'objetivo') { this.espSel = this.espSel === e.cat ? null : e.cat; this.gemaSel = null; this.firmaEsp = ''; return; }
          const mot = motivoEspecialInutil(this.mundo, this.equipo, e.cat, 0, 0); if (mot) return this.avisoInutil(mot);
          if (this.tipo === 'invitado') { this.red && this.red.enviar({ t: 'esp', cat: e.cat }); return; }
          this.partida.comando({ c: 'esp', eq: this.equipo, cat: e.cat, x: 0, z: 0 });
        } },
        h('img', { src: ui('especial/' + e.cat), alt: '' }),
        listo ? null : h('span', { class: 'recarga-esp', style: `--p:${(1 - e.falta / e.recarga) * 100}%` }));
      this.barraEsp.append(b);
    }
  }
  lanzarEspecial(px, py) {
    const p = this.escena.rayoTerreno(px, py), cat = this.espSel; this.espSel = null; this.firmaEsp = '';
    if (!p || !cat) return;
    const mot = motivoEspecialInutil(this.mundo, this.equipo, cat, p.x, p.z); if (mot) return this.avisoInutil(mot);
    if (this.tipo === 'invitado') { this.red && this.red.enviar({ t: 'esp', cat, x: p.x, z: p.z }); return; }
    this.partida.comando({ c: 'esp', eq: this.equipo, cat, x: p.x, z: p.z });
  }
  // Números que suben y se desvanecen sobre las tropas afectadas (+ beneficio, − daño)
  numerosFlotantes(cambios) {
    if (!cambios) return;
    this.flotantes ||= [];
    for (const c of cambios.slice(0, 24)) {
      const red = v => { const a = Math.abs(v), paso = a >= 100 ? 10 : 5; return Math.max(paso, Math.round(a / paso) * paso); };
      const txt = c.txt || (c.v > 0 ? '+' : '−') + red(c.v);
      const el = h('div', { class: 'num-flotante ' + (c.cls || (c.txt || c.v > 0 ? 'mas' : 'menos')) }, txt);
      this.capa.append(el); this.flotantes.push({ el, x: c.x, z: c.z, t: 0 });
    }
  }
  actualizarFlotantes(dt) {
    if (!this.flotantes || !this.flotantes.length) return;
    this.flotantes = this.flotantes.filter(o => {
      o.t += dt; if (o.t > 1.8) { o.el.remove(); return false; }
      const p = this.escena.proyectar(o.x, this.mapa.alturaPaso(o.x, o.z) + 4.5 + o.t * 2.5, o.z);
      o.el.style.display = p.visible ? '' : 'none';
      o.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`;
      o.el.style.opacity = o.t < 1.1 ? 1 : 1 - (o.t - 1.1) / 0.7;
      return true;
    });
  }
  efectoEspecial({ cat, x, z, radio, puntos, cambios, equipo }, mudo = false) {
    if (!mudo) {
      (this.usos ||= []).push({ t: this.mundo.t, equipo, cat });
      if (equipo !== this.equipo && ESPECIAL[cat]) this.aviso(tr('El rival usa') + ' ' + tr(ESPECIAL[cat].nombre), 'malo', 'especial/' + cat);
    }
    if (!mudo) this.numerosFlotantes(cambios);
    const e = ESPECIAL[cat], E = this.escena, c = new THREE.Color(e.color).getHex();
    for (const q of puntos) {
      const y = this.mapa.alturaPaso(q.x, q.z);
      E.onda(q.x, y, q.z, e.modo === 'objetivo' || cat === 'colosos' ? radio : 5, c, 0.9); E.onda(q.x, y, q.z, (radio || 5) * 0.55, 0xffffff, 0.5);
      E.destello(q.x, y + 2, q.z, c, (radio || 5) * 1.4, 0.6); E.luzImpacto(q.x, y, q.z, c, 80, 0.7);
      E.chispas(q.x, y + 1, q.z, c, 26, 7, 0.8, 1);
      // el símbolo de la tropa se eleva y se desvanece sobre el punto
      if (!mudo) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura('ui/especial/' + cat + '.webp', false), transparent: true, depthWrite: false, depthTest: false, fog: false }));
        sp.position.set(q.x, y + 4, q.z); sp.renderOrder = 20; E.escena.add(sp);
        let t = 0; const anim = () => { t += 0.03; sp.position.y = y + 4 + t * 5; sp.scale.setScalar(4 + t * 3); sp.material.opacity = Math.min(1, 3 * (1 - t)); if (t < 1) requestAnimationFrame(anim); else { E.escena.remove(sp); sp.material.dispose(); } }; anim();
      }
      this.efectoCategoria(cat, q.x, y, q.z, radio || 5, c, mudo);
    }
    if (!mudo) this.fogonazo(e.color, cat === 'colosos' || cat === 'artilleria' || cat === 'arcanistas' ? 0.5 : 0.3);
    if (!mudo) sonido({ infanteria: 'hechizo', lanceros: 'grito', caballeria: 'carga', arqueros: 'flecha', arcanistas: 'especial', colosos: 'sismo', artilleria: 'explosion' }[cat] || 'especial', 1);
  }
  // Efecto propio de cada ataque especial
  efectoCategoria(cat, x, y, z, r, c, mudo) {
    const E = this.escena, temb = (f, d) => { if (!mudo) E.temblor(f, d); };
    const T = E.tonos(c);
    switch (cat) {
      case 'infanteria': // muro de escudos: cúpula que late en tres tonos, anillos que suben y chispas claras y hondas
        E.cupula(x, y, z, 7, c, 2); E.columnaLuz(x, y, z, 6.5, 9, c, 1.1);
        for (let k = 0; k < 3; k++) setTimeout(() => E.onda(x, y + k * 1.2, z, 7.5, k === 1 ? T.medio : 0xffffff, 0.6), k * 180);
        E.chispas(x, y + 3, z, T.claro, 22, 6, 0.6, 1.2); E.chispas(x, y + 2, z, T.medio, 14, 5, 0.8, 1);
        for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; E.particula(x + Math.cos(a) * 7, y + 0.5, z + Math.sin(a) * 7, T.hondo, 0, 0.6, 0, 1.4, 1.4, 0, true, 0.8); } break;
      case 'lanceros': // carga de picas: púas doradas que brotan, llamarada y polvo oscuro levantado
        E.puas(x, y, z, 7, c, 14, 1.1); E.columnaLuz(x, y, z, 4, 14, c, 0.9);
        for (let k = 0; k < 18; k++) E.particula(x + (Math.random() - 0.5) * 8, y, z + (Math.random() - 0.5) * 8, k % 3 ? 0xffe08a : 0xfffbe8, 0, 10 + Math.random() * 8, 0, 0.7, 0.9, 4);
        E.humoOscuro(x, y, z, 6, 0x4a3a28, 8, 1.4); E.quemadura(x, y, z, 6, T.medio, 3);
        temb(0.35, 0.3); break;
      case 'caballeria': // galope: torbellino de viento, polvo en dos tonos y surcos en el suelo
        E.remolino(x, y, z, 6, 0xffffff, 40, 1.4); E.remolino(x, y, z, 4, c, 20, 1.1);
        for (let k = 0; k < 2; k++) setTimeout(() => E.onda(x, y, z, 10, k ? T.medio : 0xffffff, 0.7), k * 220);
        for (let k = 0; k < 16; k++) { const a = Math.random() * 6.28; E.particula(x + Math.cos(a) * 3, y + 0.3, z + Math.sin(a) * 3, k % 2 ? 0x8a7458 : 0x5a4a36, Math.cos(a) * 9, 1.5, Math.sin(a) * 9, 1.6, 1, 1, true, 1.2); }
        temb(0.3, 0.4); break;
      case 'arqueros': // lluvia de flechas que cae del cielo en diagonal; los impactos dejan polvo oscuro
        E.lluvia(x, y, z, r, 0xfff0b0, 55, 1.2);
        setTimeout(() => { E.onda(x, y, z, r, c, 0.6); E.humoOscuro(x, y, z, r * 0.8, 0x4a4036, 9, 1.3); }, 500); break;
      case 'arcanistas': // tormenta arcana: nubarrón oscuro, rayos de núcleo blanco y halo violeta, gran estallido
        E.humoOscuro(x, y + 9, z, r * 0.9, T.hondo, 12, 1.6);
        E.remolino(x, y, z, r, c, 36, 1.2); E.remolino(x, y, z, r * 0.6, T.claro, 16, 1); E.columnaLuz(x, y, z, r * 0.8, 20, c, 1.4);
        for (let k = 0; k < 6; k++) setTimeout(() => { const a = Math.random() * 6.28, d = Math.random() * r; const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
          E.rayo(px, this.mapa.alturaPaso(px, pz), pz, c); E.chispas(px, this.mapa.alturaPaso(px, pz) + 0.5, pz, k % 2 ? T.claro : c, 10, 6, 0.6, 0.6); temb(0.4, 0.25); }, k * 120);
        setTimeout(() => { E.explosion(x, z, 'magia', r, new THREE.Color(c)); E.cupula(x, y, z, r * 1.2, c, 0.8); E.luzImpacto(x, y, z, c, 120, 0.8); E.quemadura(x, y, z, r * 1.1, T.claro, 4); E.humoOscuro(x, y, z, r * 0.7, T.hondo, 8, 1.6); temb(0.9, 0.6); }, 760); break;
      case 'colosos': // pisotón: grietas al rojo, ondas sucesivas, rocas, polvo pardo y gran temblor
        E.grietas(x, y, z, r * 1.3, 0xff9a40, 11, 1.8); E.quemadura(x, y, z, r * 0.9, 0xff8a30, 4);
        for (let k = 0; k < 4; k++) setTimeout(() => E.onda(x, y, z, r * (1.2 + k * 0.5), k % 2 ? 0xffffff : c, 0.7), k * 110);
        E.escombros(x, y, z, 22); E.cupula(x, y, z, r * 1.1, c, 0.5);
        for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28; E.particula(x + Math.cos(a) * r * 0.5, y + 0.5, z + Math.sin(a) * r * 0.5, k % 2 ? 0x7a6a52 : 0x4a3e30, Math.cos(a) * 6, 2, Math.sin(a) * 6, 2.4, 1.5, 0.5, true, 1.3); }
        temb(1.4, 0.8); break;
      case 'artilleria': // andanada: proyectiles con estela que estallan uno tras otro y dejan cráteres humeantes
        for (let k = 0; k < 8; k++) setTimeout(() => { const a = Math.random() * 6.28, d = Math.random() * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = this.mapa.alturaPaso(px, pz);
          E.caida(px - 14, py + 34, pz - 8, px, py, pz, 0xffb050, 0.55, 0.55, () => { E.explosion(px, pz, 'bala', 2.6); E.grietas(px, py, pz, 3, 0xff6a20, 5, 1); E.quemadura(px, py, pz, 2.6, 0xff6a20, 4.5); E.humoOscuro(px, py, pz, 1.5, k % 2 ? 0x2a2420 : 0x3d342c, 5, 2); temb(0.7, 0.35); }); }, k * 140);
        break;
    }
  }
  // Destello de color en toda la pantalla
  fogonazo(color, fuerza = 0.35) {
    const d = h('div', { class: 'fogonazo', style: `--c:${color};--f:${fuerza}` }); this.capa.append(d); setTimeout(() => d.remove(), 900);
  }
  actualizarGemas() {
    this.actualizarEspeciales();
    const t = this.escena.reloj;
    for (const o of this.mallasGema || []) {
      o.grupo.visible = !o.g.cogida && !this.cine; // durante la presentación no tapan las tomas
      if (!o.grupo.visible) continue;
      o.gema.rotation.y = t * 1.6; o.gema.position.y = 0.25 * Math.sin(t * 2.2 + o.g.i); // el círculo se queda en el suelo
    }
    const inv = (this.mundo.inventario || [[], []])[this.equipo];
    const firma = inv.join(',') + '|' + this.gemaSel;
    if (firma === this.firmaGemas) return; this.firmaGemas = firma;
    this.barraGemas.innerHTML = '';
    inv.forEach((id, i) => {
      const g = GEMA[id];
      this.barraGemas.append(h('button', { class: 'boton-gema' + (this.gemaSel === i ? ' activo' : ''), style: `--c:${g.color}`, title: tr(claseGema(g)),
        onclick: () => { if (this.partida.fase !== 'batalla') return; this.gemaSel = this.gemaSel === i ? null : i; this.firmaGemas = ''; sonido('clic'); } }, h('span', { class: 'gema-3d' }, h('span', { class: 'gema-giro' }, ...[0, 1, 2, 3].map(k => h('i', { class: 'cara c' + k })), ...[0, 1, 2, 3].map(k => h('i', { class: 'cara b' + k }))), h('span', { class: 'gema-aro' })), h('small', {}, claseGema(g))));
    });
  }
  // Aviso que para el juego cuando un diamante o ataque especial no tendría efecto (no se gasta)
  avisoInutil(motivo) {
    if (this.raiz.querySelector('.modal.inutil')) return;
    const pausaba = this.pausa; if (this.tipo !== 'invitado') this.alternarPausa(true);
    sonido('alerta');
    const cerrar = () => { fondo.remove(); if (!pausaba && this.tipo !== 'invitado') this.alternarPausa(false); };
    const fondo = h('div', { class: 'modal inutil' }, h('div', { class: 'caja-modal' }, h('h2', {}, 'No tendría efecto'), h('p', {}, motivo),
      h('div', { class: 'botones' }, h('button', { class: 'btn btn-principal', onclick: cerrar }, 'Entendido'))));
    this.capa.append(fondo);
  }
  // Gráfica de la batalla: fuerza de cada ejército a lo largo del tiempo
  mostrarGrafica() {
    const H = this.historia || [], m = this.mundo; if (!H.length) return;
    const W = 520, AL = 240, pad = 34, tmax = Math.max(1, H[H.length - 1][0]), vmax = Math.max(1, ...H.map(q => Math.max(...q.slice(1)))), EQ = m.equipos.map((_, e) => e);
    const X = t => pad + (W - pad - 10) * t / tmax, Y = v => AL - pad + -(AL - pad - 12) * v / vmax;
    const col = e => this.nEquipos > 2 ? this.hexDe(e) : RAZA[m.equipos[e].raza].color;
    const linea = e => H.map((q, k) => (k ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[e + 1]).toFixed(1)).join(' ');
    // usos de ataques especiales (icono de la tropa) y de diamantes (rombo de su color) sobre la línea de cada ejército
    const valorEn = (e, t) => { let k = 0; while (k < H.length - 1 && H[k + 1][0] <= t) k++; const a = H[k], b = H[k + 1]; if (!b) return a[e + 1]; const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a[e + 1] + (b[e + 1] - a[e + 1]) * Math.min(1, Math.max(0, u)); };
    const marcas = (this.usos || []).filter(u => u.equipo >= 0 && u.equipo < this.nEquipos).map(u => {
      const x = X(Math.min(u.t, tmax)), y = Y(valorEn(u.equipo, u.t)), c = col(u.equipo);
      if (u.gema) { const g = GEMA[u.gema], gc = g ? g.color : '#fff'; return `<path d="M${x.toFixed(1)} ${(y - 9).toFixed(1)}l6 9l-6 9l-6-9z" fill="${gc}" stroke="#fff" stroke-width="1.2"/>`; }
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#1a1d2b" stroke="${c}" stroke-width="2"/><image href="${ui('especial/' + u.cat)}" x="${(x - 8).toFixed(1)}" y="${(y - 8).toFixed(1)}" width="16" height="16"/>`;
    }).join('');
    const svg = `<svg viewBox="0 0 ${W} ${AL}" width="100%" style="max-width:${W}px">
      <line x1="${pad}" y1="${AL - pad}" x2="${W - 10}" y2="${AL - pad}" stroke="#8a7a5a"/><line x1="${pad}" y1="12" x2="${pad}" y2="${AL - pad}" stroke="#8a7a5a"/>
      <text x="${W - 10}" y="${AL - 12}" fill="#cbb98d" font-size="12" text-anchor="end">${fmtT(tmax)}</text><text x="${pad - 6}" y="20" fill="#cbb98d" font-size="12" text-anchor="end">${Math.round(vmax)}</text>
      ${EQ.map(e => `<path d="${linea(e)}" fill="none" stroke="${col(e)}" stroke-width="3" stroke-linejoin="round"/>`).join('')}${marcas}</svg>`;
    const caja = h('div', { class: 'caja-modal grafica' }, h('h2', {}, 'Fuerza de los ejércitos'));
    const c = document.createElement('div'); c.innerHTML = svg; caja.append(c,
      h('div', { class: 'leyenda' }, ...EQ.map(e => h('span', {}, h('i', { style: `background:${col(e)}` }), RAZA[m.equipos[e].raza].nombre + (e === this.equipo ? ' (tú)' : '')))),
      h('div', { class: 'botones' }, h('button', { class: 'btn btn-principal', onclick: () => fondo.remove() }, 'Cerrar')));
    const fondo = h('div', { class: 'modal' }, caja); this.capa.append(fondo);
  }
  // Ventana con lo que hace cada diamante
  explicarGemas() {
    if (this.raiz.querySelector('.modal.gemas')) return;
    const fondo = h('div', { class: 'modal gemas', onclick: e => { if (e.target === fondo) fondo.remove(); } }, h('div', { class: 'caja-modal' },
      h('h2', {}, 'Diamantes'),
      h('div', { class: 'lista-gemas' }, ...GEMAS.map(g => h('div', { class: 'fila-gema' },
        h('i', { class: 'gema-icono', style: `--c:${g.color}` }), h('b', {}, g.nombre), h('span', { class: 'clase-gema ' + (claseGema(g) === 'Ataque' ? 'ataque' : 'defensa') }, claseGema(g)), h('small', {}, g.desc)))),
      h('div', { class: 'botones' }, h('button', { class: 'btn btn-principal', onclick: () => fondo.remove() }, 'Entendido'))));
    this.raiz.append(fondo);
  }
  // Aviso al pasar el ratón sobre un diamante del mapa: nombre y si es de ataque o defensa
  avisoGemaEn(px, py) {
    if (!this.mundo.gemas) return;
    let mejor = null, md = 26;
    for (const g of this.mundo.gemas) { if (g.cogida) continue; const q = this.escena.proyectar(g.x, this.mapa.alturaPaso(g.x, g.z) + 1.6, g.z); const d = Math.hypot(q.x - px, q.y - py); if (d < md) { md = d; mejor = g; } }
    if (!this.elAvisoGema) { this.elAvisoGema = h('div', { class: 'aviso-gema oculto' }); this.capa.append(this.elAvisoGema); }
    const el = this.elAvisoGema;
    if (!mejor) {
      // tropa enemiga bajo el puntero: su nombre y su vida
      let f = null, mf = 22 * 22;
      for (const g of this.mundo.formaciones) { if (!g.viva || g.equipo === this.equipo || g.colocada === false) continue;
        for (const m of g.miembros) { if (!m.vivo) continue; const q = this.escena.proyectar(m.x, m.y + 1, m.z); if (!q.visible) continue; const dd = (q.x - px) ** 2 + (q.y - py) ** 2; if (dd < mf) { mf = dd; f = g; } } }
      if (!f || !f.viva) { el.classList.add('oculto'); return; }
      el.textContent = `${tr(f.nombre)} · ${tr('vida')} ${Math.max(1, Math.round(f.fraccion * 100))}% (${Math.round(f.hpActual)})`;
      el.style.setProperty('--c', '#ff6a5a'); el.style.left = px + 'px'; el.style.top = (py - 34) + 'px'; el.classList.remove('oculto'); return;
    }
    const d = GEMA[mejor.id]; el.textContent = tr(claseGema(d)); el.style.setProperty('--c', d.color);
    el.style.left = px + 'px'; el.style.top = (py - 34) + 'px'; el.classList.remove('oculto');
  }
  lanzarGema(px, py) {
    const p = this.escena.rayoTerreno(px, py); const i = this.gemaSel; this.gemaSel = null; this.firmaGemas = '';
    if (!p || i == null) return;
    const mot = motivoGemaInutil(this.mundo, this.equipo, i, p.x, p.z); if (mot) return this.avisoInutil(mot);
    if (this.tipo === 'invitado') { this.red && this.red.enviar({ t: 'gema', i, x: p.x, z: p.z }); return; }
    this.partida.comando({ c: 'gema', eq: this.equipo, i, x: p.x, z: p.z });
  }
  efectoGema({ id, x, z, radio, cambios, equipo }, mudo = false) {
    if (!mudo) (this.usos ||= []).push({ t: this.mundo.t, equipo, gema: id });
    if (!mudo) this.numerosFlotantes(cambios);
    const g = GEMA[id], c = new THREE.Color(g.color).getHex(), E = this.escena, y = this.mapa.alturaPaso(x, z);
    E.onda(x, y, z, radio, c, 0.8); E.onda(x, y, z, radio * 0.6, 0xffffff, 0.5);
    E.destello(x, y + 2, z, c, radio * 1.6, 0.6); E.luzImpacto(x, y, z, c, 90, 0.8);
    E.chispas(x, y + 1, z, c, 30, 8, 0.8, 1);
    if (g.tipo === 'rayo') { // columna de luz desde el cielo
      E.columnaLuz(x, y, z, 1.6, 26, c, 0.9); E.destello(x, y + 1, z, 0xffffff, 5, 0.3);
    }
    if (g.tipo === 'fuego') for (let k = 0; k < 7; k++) setTimeout(() => { const a = Math.random() * 6.28, r = Math.random() * radio; E.explosion(x + Math.cos(a) * r, z + Math.sin(a) * r, 'bala', 2.4); }, k * 90);
    if (!mudo) sonido({ cura: 'cura', escudo: 'cura', hielo: 'hielo', veneno: 'veneno', rayo: 'rayo', sismo: 'sismo' }[g.tipo] || 'explosion', 1);
  }

  construirMarcasModo() {
    const modo = this.partida.modo, E = this.escena, m = this.mundo;
    this.marcas = new THREE.Group(); E.escena.add(this.marcas);
    if (modo.sistemas.fortaleza) {
      const F = this.mapa.fortaleza, P = F.plaza;
      // plaza del torreón: aro dorado y un relleno que se enciende mientras la tomas
      const y = m.mapa.alturaPaso(P.x, P.z) + 0.18;
      const disco = (g, op) => { g.rotateX(-Math.PI / 2); const me = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: op, depthWrite: false, fog: false })); me.position.set(P.x, y, P.z); me.renderOrder = 4; this.marcas.add(me); return me; };
      this.anilloPlaza = disco(new THREE.RingGeometry(P.r - 0.6, P.r, 64), 0.8);
      this.rellenoPlaza = disco(new THREE.CircleGeometry(P.r - 0.6, 64), 0.1);
      // barras de vida de murallas, torres y puertas (solo cuando se les hace daño)
      this.barrasPiedra = new Map(F.estructuras.map(e => { const b = h('div', { class: 'barra-piedra' + (e.tipo === 'puerta' ? ' puerta' : '') }, h('i')); this.capaEtiquetas.append(b); return [e, b]; }));
      this.etiqPlaza = h('div', { class: 'etiqueta-plaza' }, h('i')); this.capaEtiquetas.append(this.etiqPlaza);
      // defendiendo: un botón sobre cada tramo con escalera para subir a él los tiradores elegidos
      const A = m.adarve;
      this.botonesAdarve = new Map(A && this.equipo === A.defensor ? A.tramosAdarve().map(e => {
        const b = h('button', { class: 'btn-adarve', onpointerdown: ev => ev.stopPropagation(), onpointerup: ev => ev.stopPropagation(),
          onclick: ev => { ev.stopPropagation(); const tir = [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo && A.puedeSubir(f)); if (tir.length && this.subirATramo(tir, e, false)) { sonido('orden'); this.firmaSel = null; } } },
          );
        b.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M12 4 L21 19 H3 Z" fill="currentColor"/></svg>';
        b.style.display = 'none'; this.capaEtiquetas.append(b); return [e, b];
      }) : []);
      // defendiendo: aceite hirviendo desde lo alto de la puerta principal (una sola vez)
      if (A && this.equipo === A.defensor) {
        this.btnAceite = h('button', { class: 'btn-aceite', onpointerdown: ev => ev.stopPropagation(), onpointerup: ev => ev.stopPropagation(),
          onclick: ev => { ev.stopPropagation(); if (this.partida.fase !== 'batalla' || !A.aceiteUtil()) return; if (this.tipo === 'invitado') { this.red.enviar({ t: 'aceite' }); A.aceiteUsado = true; this.firmaSel = null; } else if (A.aceite(this.equipo)) this.firmaSel = null; } });
        this.btnAceite.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 2c1 4 6 7 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 .5 2 1.5 3 3 3-1-3 0-6 0-8z" fill="currentColor"/></svg>';
        this.btnAceite.style.display = 'none'; this.capa.append(this.btnAceite); // esquina inferior izquierda
      }
      this.construirBandera(P, y - 0.18);
    }
  }
  // bandera del torreón: la del defensor baja y la del asaltante sube a medida que se captura
  construirBandera(P, y0) {
    const m = this.mundo, A = m.adarve, H = 11;
    const g = new THREE.Group(); g.position.set(P.x, y0, P.z); this.marcas.add(g);
    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const palo = new THREE.Mesh(new THREE.BoxGeometry(0.24, H, 0.24), mat(0x4a3524)); palo.position.y = H / 2; g.add(palo);
    const pie = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 1.3), mat(0x6d6557)); pie.position.y = 0.25; g.add(pie);
    const remate = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), mat(0xffd36a)); remate.position.y = H + 0.25; g.add(remate);
    const pano = equipo => {
      const r = RAZA[m.equipos[equipo].raza], cv = document.createElement('canvas'); cv.width = 128; cv.height = 80;
      const x = cv.getContext('2d'); x.fillStyle = r.color; x.fillRect(0, 0, 128, 80);
      x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, 52, 128, 28);
      x.strokeStyle = '#ffd36a'; x.lineWidth = 6; x.strokeRect(3, 3, 122, 74);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      logoRaza(r.id)?.listo.then(L => { x.drawImage(L.canvas, 36, 12, 56, 56); tex.needsUpdate = true; }); // emblema de la raza
      const geo = new THREE.PlaneGeometry(3, 1.9, 10, 2); geo.translate(1.5 + 0.12, -0.95, 0);
      const me = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
      me.userData.x0 = Float32Array.from(geo.attributes.position.array); g.add(me); return me;
    };
    const def = A ? A.defensor : 1;
    this.bandera = { g, H, def: pano(def), at: pano(1 - def) };
    this.bandera.at.visible = false; this.bandera.at.rotation.y = Math.PI; // al otro lado del mástil
  }
  ondearBandera(k, t) {
    const B = this.bandera; if (!B) return;
    const arriba = B.H - 0.1, abajo = 2.3;
    B.def.position.y = arriba - (arriba - abajo) * k;
    B.at.position.y = abajo + (arriba - abajo) * k; B.at.visible = k > 0.01;
    for (const [me, f] of [[B.def, 0], [B.at, 1.7]]) {
      if (!me.visible) continue;
      const p = me.geometry.attributes.position, x0 = me.userData.x0;
      for (let i = 0; i < p.count; i++) { const x = x0[i * 3]; p.array[i * 3 + 2] = Math.sin(t * 4.2 + f - x * 1.6) * 0.16 * x; }
      p.needsUpdate = true;
    }
  }
  actualizarMarcasModo() {
    this.actualizarGemas();
    const modo = this.partida.modo, m = this.mundo;
    if (modo.sistemas.fortaleza) {
      const fs = modo.sistemas.fortaleza, F = fs.F, t = this.escena.reloj;
      for (const [e, b] of this.barrasPiedra) {
        const ver = !e.roto && this.partida.fase === 'batalla' && (e.hp < e.hpMax || e.tipo === 'puerta') && m.t - e.tocada < 8 || (!e.roto && e.tipo === 'puerta' && e.principal && this.partida.fase === 'batalla');
        const p = ver && this.escena.proyectar(e.x, m.mapa.altura(e.x, e.z) + F.alto + (e.tipo === 'torre' ? 6 : 2.5), e.z);
        if (!p || !p.visible) { b.style.display = 'none'; continue; }
        b.style.display = ''; b.style.transform = `translate(${p.x | 0}px, ${p.y | 0}px)`;
        b.firstChild.style.width = (e.hp / e.hpMax * 100).toFixed(1) + '%';
        b.classList.toggle('golpe', m.t - e.tocada < 0.25);
      }
      const P = F.plaza, k = fs.toma / TIEMPO_TOMA, pr = this.escena.proyectar(P.x, m.mapa.altura(P.x, P.z) + 3, P.z);
      this.anilloPlaza.material.opacity = fs.toma > 0 ? 0.6 + 0.4 * Math.sin(t * 6) : 0.75;
      this.rellenoPlaza.material.opacity = 0.08 + 0.4 * k;
      this.ondearBandera(k, t);
      const A = m.adarve, tir = A && this.botonesAdarve.size ? [...this.seleccion].filter(f => f.viva && f.equipo === this.equipo && A.puedeSubir(f)) : [];
      if (this.btnAceite) {
        const ok = this.partida.fase === 'batalla' && A.puedeAceite(this.equipo);
        this.btnAceite.style.display = ok ? '' : 'none';
        // solo se puede usar cuando hay asaltantes bajo la puerta
        if (ok) this.btnAceite.disabled = !A.aceiteUtil();
      }
      for (const [e, b] of this.botonesAdarve) {
        const suyo = tir.some(f => f.puestoMuro === e.id), ver = tir.length && !e.roto && !suyo && A.libre(e);
        const q = ver && this.escena.proyectar(e.x - e.escalera.nx * 1.5, m.mapa.altura(e.x, e.z) + F.alto + 2.2, e.z - e.escalera.nz * 1.5);
        if (!q || !q.visible) { b.style.display = 'none'; continue; }
        b.style.display = ''; b.style.transform = `translate(${q.x | 0}px, ${q.y | 0}px)`;
      }
      const verP = fs.toma > 0 && pr.visible;
      this.etiqPlaza.style.display = verP ? '' : 'none';
      if (verP) { this.etiqPlaza.style.transform = `translate(${pr.x | 0}px, ${pr.y | 0}px)`; this.etiqPlaza.firstChild.style.width = (k * 100).toFixed(1) + '%'; this.etiqPlaza.classList.toggle('disputa', fs.disputa); }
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
      const z = M.zonas.despliegue[this.equipo]; x.strokeStyle = this.hexDe(this.equipo); x.lineWidth = 1.5; x.strokeRect(z.x * sx, z.z * sz, z.w * sx, z.h * sz);
    }
    const modo = this.partida.modo;
    if (M.fortaleza) {
      const F = M.fortaleza; x.lineWidth = Math.max(2, F.grosor * sx);
      for (const e of F.muros) { if (e.roto) continue; x.strokeStyle = '#d8ccb0'; x.beginPath(); x.moveTo(e.x1 * sx, e.z1 * sz); x.lineTo(e.x2 * sx, e.z2 * sz); x.stroke(); }
      for (const e of F.torres) { if (e.roto) continue; x.fillStyle = '#d8ccb0'; x.beginPath(); x.arc(e.x * sx, e.z * sz, e.r * sx, 0, 7); x.fill(); }
      for (const e of F.puertas) { if (e.roto) continue; x.fillStyle = '#8a5a2a'; x.beginPath(); x.arc(e.x * sx, e.z * sz, 2.5, 0, 7); x.fill(); }
      x.strokeStyle = '#ffd36a'; x.lineWidth = 1.5; x.beginPath(); x.arc(F.plaza.x * sx, F.plaza.z * sz, F.plaza.r * sx, 0, 7); x.stroke();
    }
    for (const f of this.mundo.formaciones) {
      if (!f.viva || !this.mundo.esVisible(this.equipo, f)) continue;
      const propia = f.equipo === this.equipo;
      x.fillStyle = this.seleccion.has(f) ? '#fff6a0' : this.hexDe(f.equipo);
      if (f.esGeneral) {
        x.save(); x.translate(f.centro.x * sx, f.centro.z * sz); x.fillStyle = propia ? '#ffd75a' : '#ff9a3d'; x.strokeStyle = '#000'; x.lineWidth = 1;
        x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.5 : 6, a = k / 10 * Math.PI * 2 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke(); x.restore();
        continue;
      }
      for (const m of f.miembros) if (m.vivo) x.fillRect(m.x * sx - 1, m.z * sz - 1, 2.2, 2.2);
    }
    // vista de la cámara
    const esq = [[0, 0], [innerWidth, 0], [innerWidth, innerHeight], [0, innerHeight]].map(([a, b]) => this.escena.rayoTerreno(a, b));
    if (esq.every(Boolean)) { x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 1; x.beginPath(); esq.forEach((p, k) => k ? x.lineTo(p.x * sx, p.z * sz) : x.moveTo(p.x * sx, p.z * sz)); x.closePath(); x.stroke(); }
  }
}
