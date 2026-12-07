// Sonidos: efectos grabados (assets/sonidos, los mismos de BLIZZARD) y, para lo muy frecuente
// (golpes, flechas), sonidos sintetizados con WebAudio.
let ctx = null, maestro = null;
let silencio = false;
try { silencio = localStorage.getItem('fa_silencio') === '1'; } catch (e) {}
const ultimo = {};
// Música de fondo y sonidos de batalla desactivados hasta tener los nuevos (solo queda el clic de los botones)
const SOLO_CLIC = true;

function iniciar() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); maestro = ctx.createGain(); maestro.gain.value = silencio ? 0 : 0.5; maestro.connect(ctx.destination); } catch (e) { ctx = null; }
  if (ctx) cargarMuestras();
  return ctx;
}

// ---------- efectos grabados ----------
const ARCHIVOS = ['nota-soplo', 'aviso-viento', 'acorde-runa', 'arpegio-especial', 'rocas', 'rodar', 'caida', 'salto', 'rafaga', 'chispa', 'viento-niebla', 'pasos'];
const buf = {};
function cargarMuestras() {
  for (const n of ARCHIVOS) fetch(new URL(`../../assets/sonidos/${n}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
    .then(b => ctx.decodeAudioData(b)).then(b => { buf[n] = b; if (n === 'viento-niebla' || n === 'pasos') ajustarBucles(); }).catch(() => {});
}
// nombre del juego → [archivo, volumen, velocidad, variación de velocidad, separación mínima en ms]
const MUESTRAS = {
  clic: ['nota-soplo', 0.22, 1.25, 0, 60],
  alerta: ['aviso-viento', 0.55, 1, 0, 1500],
  bandera: ['acorde-runa', 0.42, 0.8, 0, 300],
  gema: ['acorde-runa', 0.5, 1, 0, 200],
  especial: ['arpegio-especial', 0.4, 0.89, 0, 400],
  explosion: ['rocas', 0.6, 1, 0.24, 180],
  canon: ['rodar', 0.45, 0.75, 0.15, 150],
  caida: ['caida', 0.45, 1, 0.1, 300],
  orden: ['salto', 0.2, 1, 0.06, 120],
  hielo: ['rafaga', 0.55, 1.2, 0, 300],
  cura: ['chispa', 0.45, 0.9, 0, 300],
  veneno: ['chispa', 0.4, 0.32, 0, 300],
  derrota: ['caida', 0.5, 0.7, 0, 1000],
};
function muestra(nombre, vol) {
  const d = MUESTRAS[nombre]; if (!d || !buf[d[0]]) return false;
  if (!limitar('m_' + nombre, d[4])) return true;
  const f = ctx.createBufferSource(), g = ctx.createGain();
  f.buffer = buf[d[0]]; f.playbackRate.value = d[2] * (1 + (Math.random() - 0.5) * d[3]); g.gain.value = d[1] * vol;
  f.connect(g); g.connect(maestro); f.start(); return true;
}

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
export function ambiente(activo) { if (SOLO_CLIC) activo = false; nivel['viento-niebla'] = activo ? 0.13 : 0; if (!activo) nivel.pasos = 0; if (ctx) ajustarBucles(); }
export function marcha(x) { if (SOLO_CLIC) x = 0; const v = Math.max(0, Math.min(1, x)) * 0.32; if (Math.abs(v - nivel.pasos) < 0.02) return; nivel.pasos = v; if (ctx) ajustarBucles(); }
addEventListener('pointerdown', () => { iniciar(); if (ctx && ctx.state === 'suspended') ctx.resume(); }, { once: false });

export function silenciar(v) { silencio = v; if (maestro) maestro.gain.value = v ? 0 : 0.5; try { localStorage.setItem('fa_silencio', v ? '1' : '0'); } catch (e) {} }
export function silenciado() { return silencio; }

function ruido(dur) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}
function limitar(nombre, cada) { const t = performance.now(); if (t - (ultimo[nombre] || 0) < cada) return false; ultimo[nombre] = t; return true; }

// vol: 0..1 (atenuación por distancia a la cámara)
export function sonido(nombre, vol = 1) {
  if (SOLO_CLIC && nombre !== 'clic') return;
  if (silencio || vol < 0.03 || !iniciar() || ctx.state !== 'running') return;
  const grabado = muestra(nombre, vol);
  if (grabado && !['explosion', 'canon', 'derrota'].includes(nombre)) return; // estos mezclan la grabación con el golpe sintetizado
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
  } else if (nombre === 'clic') {
    const o = ctx.createOscillator(); o.frequency.value = 1200; o.connect(g); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); o.start(t); o.stop(t + 0.06);
  } else if (nombre === 'cuerno') {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(196, t); o.frequency.linearRampToValueAtTime(220, t + 0.2);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; o.connect(f); f.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.1); g.gain.linearRampToValueAtTime(0.2, t + 0.8); g.gain.exponentialRampToValueAtTime(0.001, t + 1.3); o.start(t); o.stop(t + 1.35);
  }
}
