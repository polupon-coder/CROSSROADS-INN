// Sonidos: efectos grabados (assets/sonidos, los mismos de BLIZZARD) y, para lo muy frecuente
// (golpes, flechas), sonidos sintetizados con WebAudio.
let ctx = null, maestro = null;
let silencio = false;
try { silencio = localStorage.getItem('fa_silencio') === '1'; } catch (e) {}
const ultimo = {};
const SOLO_CLIC = false;

function iniciar() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); maestro = ctx.createGain(); maestro.gain.value = silencio ? 0 : 0.5; maestro.connect(ctx.destination); } catch (e) { ctx = null; }
  if (ctx) cargarMuestras();
  return ctx;
}

// ---------- efectos grabados ----------
const ARCHIVOS = ['nota-soplo', 'pasos', 'espadas', 'espadas2', 'tajo', 'arco', 'flecha-vuelo', 'magia-blanca', 'tambor-golpe', 'bola-fuego', 'corneta', 'corneta-grave', 'cuerno-guerra', 'victoria', 'campanillas', 'hechizo-luz', 'espada-magica', 'hielo', 'rayo', 'magia-oscura', 'derrumbe', 'tambores-impacto', 'desenvainar', 'grito-carga', 'grito', 'portal', 'rodar', 'rafaga'];
const buf = {};
function cargarMuestras() {
  for (const n of ARCHIVOS) fetch(new URL(`../../assets/sonidos/${n}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
    .then(b => ctx.decodeAudioData(b)).then(b => { buf[n] = b; if (n === 'viento-niebla' || n === 'pasos') ajustarBucles(); }).catch(() => {});
}
// nombre del juego → [archivo, volumen, velocidad, variación de velocidad, separación mínima en ms]
const MUESTRAS = {
  clic: ['nota-soplo', 0.22, 1.25, 0, 60],
  golpe: [['espadas', 'espadas2', 'tajo'], 0.32, 1, 0.12, 110],
  flecha: [['arco', 'flecha-vuelo'], 0.3, 1, 0.1, 130],
  magia: ['magia-blanca', 0.32, 1, 0.08, 160],
  canon: ['tambor-golpe', 0.5, 1, 0.1, 200],
  explosion: ['bola-fuego', 0.5, 1, 0.12, 160],
  alerta: ['corneta', 0.45, 1, 0, 2500],
  cuerno: ['cuerno-guerra', 0.5, 1, 0, 1500],
  fanfarria: ['victoria', 0.55, 1, 0, 2000],
  derrota: ['corneta-grave', 0.5, 1, 0, 2000],
  bandera: ['campanillas', 0.45, 0.9, 0, 400],
  gema: ['campanillas', 0.5, 1, 0, 250],
  especial: ['portal', 0.45, 1, 0, 400],
  cura: ['hechizo-luz', 0.45, 1, 0, 300],
  hielo: ['hielo', 0.5, 1, 0, 300],
  rayo: ['rayo', 0.5, 1, 0, 300],
  veneno: ['magia-oscura', 0.45, 1, 0, 300],
  sismo: ['tambores-impacto', 0.55, 1, 0, 400],
  caida: ['derrumbe', 0.4, 1, 0.1, 300],
  orden: ['desenvainar', 0.25, 1, 0.08, 250],
  carga: ['grito-carga', 0.4, 1, 0.05, 2500],
  grito: ['grito', 0.4, 1, 0.1, 800],
  hechizo: ['espada-magica', 0.4, 1, 0, 400],
  // menús: cada tipo de botón suena distinto
  jugar: ['espada-magica', 0.35, 1, 0, 300],
  elegir: ['desenvainar', 0.32, 1.05, 0.05, 150],
  modo: ['magia-blanca', 0.3, 1.1, 0, 200],
  raza: ['grito', 0.3, 1, 0.08, 300],
  // cada general responde con su propia voz al elegir su raza (el último campo: segundos que suena, con fundido)
  raza_humanos: ['corneta', 0.4, 1, 0, 200, 1.6],
  raza_elfos: ['hechizo-luz', 0.45, 1.1, 0, 200, 1.6],
  raza_enanos: ['tambores-impacto', 0.5, 0.85, 0, 200, 1.4],
  raza_orcos: ['grito-carga', 0.42, 0.8, 0, 200, 1.6],
  raza_gnomos: ['rodar', 0.45, 1.25, 0, 200, 1.3],
  raza_bestiales: ['grito', 0.45, 0.62, 0, 200],
  raza_silvanos: ['rafaga', 0.45, 1, 0, 200, 1.8],
  avanzar: ['desenvainar', 0.28, 1.25, 0, 150],
  // cada tropa responde con su propio sonido al elegirla u ordenarle algo (grave las grandes, agudo las ligeras)
  t_general: ['cuerno-guerra', 0.3, 1.25, 0, 300],
  t_infanteria: ['desenvainar', 0.34, 0.95, 0.04, 200],
  t_lanceros: ['espadas2', 0.26, 1.35, 0.04, 200],
  t_caballeria: ['corneta', 0.3, 0.95, 0.04, 300],
  t_arqueros: ['arco', 0.4, 1.3, 0.04, 200],
  t_arcanistas: ['magia-blanca', 0.34, 1.45, 0.04, 200],
  t_artilleria: ['tambor-golpe', 0.45, 0.8, 0.04, 250],
  t_colosos: ['tambores-impacto', 0.42, 0.62, 0.03, 300],
};
// tono de los golpes y disparos de cada tropa (multiplica la velocidad de la muestra)
export const TONO_TROPA = { general: 0.9, infanteria: 1, lanceros: 1.18, caballeria: 0.86, arqueros: 1.12, arcanistas: 1.2, artilleria: 0.82, colosos: 0.58 };
function muestra(nombre, vol, tono = 1) {
  const d = MUESTRAS[nombre]; if (!d) return false;
  const archivo = Array.isArray(d[0]) ? d[0][Math.floor(Math.random() * d[0].length)] : d[0];
  if (!buf[archivo]) return false;
  if (!limitar('m_' + nombre, d[4])) return true;
  const f = ctx.createBufferSource(), g = ctx.createGain();
  f.buffer = buf[archivo]; f.playbackRate.value = d[2] * tono * (1 + (Math.random() - 0.5) * d[3]); g.gain.value = d[1] * vol;
  f.connect(g); g.connect(maestro);
  if (d[5]) { // muestra larga: suena un rato y se apaga; la anterior de la misma familia se corta
    const t = ctx.currentTime, fam = nombre.split('_')[0];
    if (sonando[fam]) { try { sonando[fam].stop(); } catch (e) {} }
    g.gain.setValueAtTime(d[1] * vol, t + d[5] * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + d[5]);
    f.start(t); f.stop(t + d[5] + 0.05); sonando[fam] = f;
  } else f.start();
  return true;
}
const sonando = {};

// Bucles de fondo: viento durante la batalla y pasos cuando marchan tus tropas.
const bucles = {}, nivel = { 'viento-niebla': 0, pasos: 0 };
function ajustarBucles() {
  if (!ctx) return;
  for (const n of ['viento-niebla', 'pasos']) {
    let b = bucles[n];
    if (!b && nivel[n] > 0 && buf[n]) { const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = buf[n]; f.loop = true; g.gain.value = 0; f.connect(g); g.connect(maestro); f.start(); b = bucles[n] = { f, g }; }
    if (b) b.g.gain.setTargetAtTime(nivel[n], ctx.currentTime, 0.4);
  }
}
export function ambiente(activo) { nivel['viento-niebla'] = 0; if (!activo) nivel.pasos = 0; if (ctx) ajustarBucles(); }
export function marcha(x) { if (SOLO_CLIC) x = 0; const v = Math.max(0, Math.min(1, x)) * 0.32; if (Math.abs(v - nivel.pasos) < 0.02) return; nivel.pasos = v; if (ctx) ajustarBucles(); }
addEventListener('pointerdown', () => { iniciar(); if (ctx && ctx.state === 'suspended') ctx.resume(); }, { once: false });

export function silenciar(v) { silencio = v; if (maestro) maestro.gain.value = v ? 0 : 0.5; ajustarMusica(); try { localStorage.setItem('fa_silencio', v ? '1' : '0'); } catch (e) {} }
export function silenciado() { return silencio; }

function ruido(dur) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}
function limitar(nombre, cada) { const t = performance.now(); if (t - (ultimo[nombre] || 0) < cada) return false; ultimo[nombre] = t; return true; }

// vol: 0..1 (atenuación por distancia a la cámara)
export function sonido(nombre, vol = 1, tono = 1) {
  if (SOLO_CLIC && nombre !== 'clic') return;
  if (silencio || vol < 0.03 || !iniciar() || ctx.state !== 'running') return;
  if (muestra(nombre, vol, tono)) return;
  const t = ctx.currentTime, g = ctx.createGain(); g.connect(maestro);
  if (nombre === 'golpe') {
    if (!limitar('golpe', 55)) return;
    const n = ruido(0.09), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 2500; f.Q.value = 3;
    n.connect(f); f.connect(g); g.gain.setValueAtTime(0.35 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); n.start(t);
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 900 + Math.random() * 1600; const g2 = ctx.createGain(); g2.connect(maestro);
    o.connect(g2); g2.gain.setValueAtTime(0.04 * vol, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.06); o.start(t); o.stop(t + 0.07);
  } else if (nombre === 'flecha') {
    if (!limitar('flecha', 90)) return;
    const n = ruido(0.25), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.setValueAtTime(5000, t); f.frequency.linearRampToValueAtTime(1500, t + 0.25);
    n.connect(f); f.connect(g); g.gain.setValueAtTime(0.12 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); n.start(t);
  } else if (nombre === 'magia') {
    if (!limitar('magia', 120)) return;
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.3);
    o.connect(g); g.gain.setValueAtTime(0.12 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.start(t); o.stop(t + 0.36);
  } else if (nombre === 'canon') {
    if (!limitar('canon', 150)) return;
    const n = ruido(0.9), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    n.connect(f); f.connect(g); g.gain.setValueAtTime(0.9 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.9); n.start(t);
  } else if (nombre === 'explosion') {
    if (!limitar('explosion', 120)) return;
    const n = ruido(0.6), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
    n.connect(f); f.connect(g); g.gain.setValueAtTime(0.6 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6); n.start(t);
  } else if (nombre === 'alerta') {
    [0, 0.18, 0.36].forEach((d, k) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = k % 2 ? 660 : 880; const gg = ctx.createGain(); gg.connect(maestro);
      o.connect(gg); gg.gain.setValueAtTime(0.0001, t + d); gg.gain.linearRampToValueAtTime(0.3, t + d + 0.02); gg.gain.exponentialRampToValueAtTime(0.001, t + d + 0.16); o.start(t + d); o.stop(t + d + 0.17); });
  } else if (nombre === 'fanfarria' || nombre === 'derrota' || nombre === 'bandera') {
    const notas = nombre === 'fanfarria' ? [523, 659, 784, 1047] : nombre === 'derrota' ? [392, 349, 311, 262] : [587, 784, 988];
    notas.forEach((fr, k) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; const gg = ctx.createGain(); gg.connect(maestro);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200; o.connect(f); f.connect(gg);
      const d = k * 0.16; gg.gain.setValueAtTime(0.0001, t + d); gg.gain.linearRampToValueAtTime(0.18, t + d + 0.03); gg.gain.exponentialRampToValueAtTime(0.001, t + d + 0.45); o.start(t + d); o.stop(t + d + 0.5); });
  } else if (nombre === 'mas' || nombre === 'menos') {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(nombre === 'mas' ? 660 : 520, t); o.frequency.exponentialRampToValueAtTime(nombre === 'mas' ? 990 : 340, t + 0.08);
    o.connect(g); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.start(t); o.stop(t + 0.11);
  } else if (nombre === 'clic') {
    const o = ctx.createOscillator(); o.frequency.value = 1200; o.connect(g); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); o.start(t); o.stop(t + 0.06);
  } else if (nombre === 'cuerno') {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(196, t); o.frequency.linearRampToValueAtTime(220, t + 0.2);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; o.connect(f); f.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.1); g.gain.linearRampToValueAtTime(0.2, t + 0.8); g.gain.exponentialRampToValueAtTime(0.001, t + 1.3); o.start(t); o.stop(t + 1.35);
  }
}

// respuesta de una tropa al seleccionarla (o, algo más aguda, al recibir una orden)
export function sonidoTropa(cat, orden = false) {
  if (!MUESTRAS['t_' + cat]) return sonido(orden ? 'orden' : 'clic');
  if (!limitar('tropa', 180)) return; // al ordenar a varias a la vez, responde solo la primera
  sonido('t_' + cat, orden ? 0.85 : 1, orden ? 1.12 : 1);
}

// ---------- música de fondo (muy suave) ----------
const PISTAS = { menu: ['menu'], batalla: ['batalla1', 'batalla2'] };
let pista = null, tipoMusica = null, audioMusica = null, usuarioToco = false;
const VOL_MUSICA = 0.07;
function ajustarMusica() {
  if (!audioMusica) return;
  if (silencio || !tipoMusica || !usuarioToco) audioMusica.pause();
  else audioMusica.play().catch(() => {});
}
export function musica(tipo) {
  if (tipo === tipoMusica) return;
  tipoMusica = tipo;
  if (audioMusica) { audioMusica.pause(); audioMusica = null; }
  if (!tipo) return;
  const lista = PISTAS[tipo] || []; pista = lista[Math.floor(Math.random() * lista.length)];
  if (!pista) return;
  audioMusica = new Audio(new URL(`../../assets/sonidos/musica/${pista}.mp3`, import.meta.url).href);
  audioMusica.loop = true; audioMusica.volume = VOL_MUSICA; audioMusica.preload = 'auto';
  ajustarMusica();
}
addEventListener('pointerdown', () => { if (!usuarioToco) { usuarioToco = true; ajustarMusica(); } });
document.addEventListener('visibilitychange', () => { if (audioMusica) document.hidden ? audioMusica.pause() : ajustarMusica(); });
