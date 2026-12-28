// Sonido: grabaciones (carpeta audio, las mismas de Fantasy Armies), pisadas generadas, viento y música según lo que pasa.
// Si no se pueden cargar (al abrir el archivo suelto), suenan notas sencillas (SND).
let AC; const SND = { choque: [[1700, .12, 'triangle'], [900, .2, 'square']], tajo: [[240, .1, 'square']], silba: [[900, .09, 'sine', .1, 300]], ruido: [[420, .06, 'square'], [420, .06, 'square', .17], [340, .1, 'square', .34]], sus: [[330, .12, 'triangle'], [440, .16, 'triangle', .1]], alert: [[620, .12, 'sawtooth'], [620, .12, 'sawtooth', .14], [820, .25, 'sawtooth', .28]], cry: [[240, .3, 'sawtooth']], hurt: [[130, .22, 'square']], kill: [[190, .1, 'square'], [80, .28, 'sine', .04]], throw: [[1300, .07, 'triangle'], [500, .1, 'triangle', .05]], cuerda: [[1300, .07, 'triangle'], [500, .1, 'triangle', .05]], dash: [[300, .25, 'sawtooth', 0, 1100]], swap: [[420, .4, 'sine', 0, 1250], [1250, .4, 'sine', 0, 420]], win: [[392, .3, 'triangle'], [523, .3, 'triangle', .15], [784, .6, 'triangle', .3]], bell: [[196, 1.6, 'triangle'], [392, 1.1, 'sine', .02], [196, 1.6, 'triangle', .9], [392, 1.1, 'sine', .92], [196, 1.8, 'triangle', 1.8]], key: [[880, .1, 'triangle'], [1320, .22, 'triangle', .09]], free: [[150, .5, 'sawtooth', 0, 90], [523, .3, 'triangle', .35], [784, .5, 'triangle', .5]], lose: [[220, .4, 'sawtooth', 0, 110], [110, .8, 'sine', .3]], plan: [[500, .2, 'sine', 0, 250]], go: [[250, .2, 'sine', 0, 620]] };
// Qué suena en cada momento: [grabación, volumen, velocidad, retraso, segundos (0 = entera)]
const SUENA = {
  sus: [['aviso-viento', .5, .9]], alert: [['corneta', .42, 1, 0, 1.7], ['espadas', .3, 1]], cry: [['grito-carga', .38, 1, 0, 1.8]], bell: [['cuerno-guerra', .4, 1, .5]],
  hurt: [['espadas', .5, .95], ['grito', .6, .85]], kill: [['tajo', .5, .95], ['salto', .6, .75, .32]], throw: [['flecha-vuelo', 1, 1.1], ['desenvainar', .3, 1.4]], cuerda: [['tajo', .35, 1.25]],
  choque: [['espadas', .5, 1.15, 0, .9]], tajo: [['tajo', .5, 1.1]], silba: [['desenvainar', .16, 1.7, .12, .4]],
  dash: [['desenvainar', .5, .8], ['espadas2', .4, 1.3, .06, 1.1]], swap: [['portal', .5]], key: [['campanillas', .5]], freeA: [['desenvainar', .4, .6], ['rodar', .3, .8, .15, 1.2], ['salto', .5, .6, 1]], freeD: [['desenvainar', .4, .7], ['rodar', .3, .9, .15, 1.2]], freeE: [['rodar', .3, .7]], freehueso: [['salto', .3, 1.3], ['desenvainar', .22, 1.5]], freebaul: [['salto', .4, .7], ['desenvainar', .5, .7, .35], ['espadas', .35, .8, .6]], freeB: [['rodar', .5, .7], ['rocas', .5, .8, .2]],
  win: [['victoria', .5]], lose: [['caida', .5, .8], ['corneta-grave', .4, .9, .5]], plan: [['magia-blanca', .22, .8]], go: [['magia-blanca', .22, 1.25]], ya: [['acorde-runa', .22]], paso: [['arpegio-especial', .4]], vuelo: [['rafaga', .45]], clic: [['nota-soplo', .2, 1.25]]
};
const SO = { bytes: {}, buf: {}, bucle: {}, pis: {}, pasos: [], tenso: 0 };
const CORTOS = [...new Set(Object.values(SUENA).flat().map(m => m[0]))], LARGOS = ['viento', 'pasos'], MUSICA = ['musica-mazmorra', 'musica-ciudad1', 'musica-ciudad2', 'musica-alarma'];
// Los archivos se piden antes del primer toque; se descodifican al tocar, que es cuando el navegador deja sonar
const pide = n => SO.bytes[n] || (SO.bytes[n] = fetch(`audio/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()));
function sonidoPrepara() { if (location.protocol === 'file:') return; for (const n of [...CORTOS, ...LARGOS]) pide(n).catch(() => {}); }
function sonidoAbre() {
  if (AC) { if (AC.state !== 'running' && !document.hidden) AC.resume(); return; } try { AC = new (window.AudioContext || webkitAudioContext)(); } catch { return; }
  SO.sale = AC.createGain(); SO.sale.gain.value = UI.mute ? 0 : .95; const c = AC.createDynamicsCompressor(); c.threshold.value = -14; SO.sale.connect(c).connect(AC.destination);
  SO.fondo = AC.createBiquadFilter(); SO.fondo.type = 'lowpass'; SO.fondo.frequency.value = 18000; SO.fondo.connect(SO.sale);
  for (let v = 0; v < 4; v++) SO.pasos.push(pisada(v)); AC.resume(); if (location.protocol === 'file:') return; musica('musica-mazmorra').then(() => musica('musica-alarma'));
  for (const n of [...CORTOS, ...LARGOS]) pide(n).then(b => AC.decodeAudioData(b)).then(b => { SO.buf[n] = b; if (LARGOS.includes(n)) { const f = AC.createBufferSource(), g = SO.bucle[n] = AC.createGain(); f.buffer = b; f.loop = true; g.gain.value = 0; f.connect(g).connect(SO.fondo); f.start(); } if (n === 'acorde-runa' && SO.ya) { SO.ya = 0; hooks.sound('ya'); } }).catch(() => {});
}
// Cada tema se pide la primera vez que hace falta y va por un reproductor, para no tenerlo entero descodificado en memoria
const pedida = {}, musica = n => pedida[n] || (pedida[n] = pide(n).then(b => { const a = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))), g = AC.createGain(); delete SO.bytes[n]; g.gain.value = 0; a.loop = !n.includes('ciudad'); if (!a.loop) a.onended = () => { SO.disco = n.endsWith('1') ? 2 : 1; }; AC.createMediaElementSource(a).connect(g).connect(SO.fondo); SO.bucle[n] = g; g.a = a; }).catch(() => { delete pedida[n]; delete SO.bytes[n]; }));
// Pisada sobre piedra: roce breve y golpe grave
function pisada(v) { const n = AC.sampleRate * .16 | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { const t = i / AC.sampleRate; y += (Math.random() * 2 - 1 - y) * (.2 + v * .03); const r = t > .03 + v * .008 ? Math.exp(-(t - .03 - v * .008) * 70) * .5 : 0; d[i] = y * (Math.exp(-t * 95) + r) * 1.3 + Math.sin(6.283 * (92 - v * 6) * t) * Math.exp(-t * 45) * .55; } return b; }
function toca(b, vol, vel = 1, tras = 0, dura = 0, lado = 0, filtro = 0) {
  const f = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime + tras; f.buffer = b; f.playbackRate.value = vel; g.gain.value = vol; let u = f; if (filtro) { const q = AC.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = filtro; u = u.connect(q); } u = u.connect(g);
  if (lado && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = lado; u = u.connect(p); } u.connect(SO.sale); f.start(t); if (dura) { g.gain.setValueAtTime(vol, t + dura * .55); g.gain.linearRampToValueAtTime(.0001, t + dura); f.stop(t + dura + .05); }
}
const ultima = {};
hooks.sound = (k, q) => {
  if (!AC || UI.mute || AC.state === 'closed') return; const n = performance.now(); if (n - (ultima[k] || -999) < 90) return; ultima[k] = n; const L = SUENA[k + (q || '')] || SUENA[k] || [], ok = L.length && L.every(m => SO.buf[m[0]]);
  if (ok) for (const [a, v, vel = 1, tras = 0, dura = 0] of L) toca(SO.buf[a], v, vel * (.97 + Math.random() * .06), tras, dura);
  if (!ok || k === 'bell') for (const [f, d, type, at = 0, to_] of SND[k] || []) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to_) o.frequency.exponentialRampToValueAtTime(to_, t + d); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(SO.sale); o.start(t); o.stop(t + d); }
};
const nivel = (g, v, s) => { if (!g) return; g.gain.setTargetAtTime(v, AC.currentTime, s); if (g.a) { if (v > 0) { g.fin = 0; if (g.a.paused) g.a.play().catch(() => {}); } else if (!g.a.paused) { g.fin = g.fin || performance.now() + s * 5000; if (performance.now() > g.fin) g.a.pause(); } } };
// Cada fotograma: pisadas de quien anda cerca, viento y música
function sonidoFondo(dt, juega) {
  if (!AC || !SO.sale || AC.state !== 'running') return; const e = who(UI.sel);
  if (juega) for (const a of [...S.elves, ...S.guards]) { const u = chars[a.id]?.userData; if (!u?.legs?.L || a.aux || a.st === 'off' || a.st === 'dead') continue; const st = u.st, run = a.run || a.mov > 3, l = -(u.legs.L.th[0] + u.legs.L.sh[0]) * 1.08, zan = 2 * l * Math.sin(run ? st.ramp : st.amp) * (run ? 1.32 : 1.04), n = Math.floor((a.ph || 0) / (zan > .1 ? zan : .7) + .5), an = SO.pis[a.id]; SO.pis[a.id] = n; if (an === undefined || n === an || !(a.mov > 0)) continue;
    const yo = a === e, d = Math.hypot(a.x - e.x, a.y - e.y); if (d > 13) continue; const tapa = !yo && !clear(a.x, a.y, e.x, e.y, true), v = yo ? (run ? .5 : .1) : (run ? .75 : .42) * (1 - d / 13) ** 1.6 * (tapa ? .6 : 1), p = clamp(((a.x - view.tx) * Math.cos(view.yaw) - (a.y - view.tz) * Math.sin(view.yaw)) / 12, -.8, .8); if (v > .01) toca(SO.pasos[Math.random() * 4 | 0], v, (yo ? 1.12 : .8 + (a.id.charCodeAt(a.id.length - 1) % 4) * .06) * (.94 + Math.random() * .12), 0, 0, p, tapa ? 700 : 0); }
  if ((SO.t = (SO.t || 0) - dt) > 0) return; SO.t = .25; const vivo = S.mode === 'play' && !GAL.on, G = S.guards, al = vivo && G.some(g => g.st === 'alert'), so = vivo && G.some(g => g.st === 'search' || g.st === 'sus' || (g.st !== 'dead' && g.st !== 'off' && g.det > .25)), n = performance.now(); if (al) SO.tenso = n + 7000; const caza = vivo && n < SO.tenso, den = NIV.ciudad && view.den, inicio = $('#brief').classList.contains('on');
  // Música: una para la mazmorra y dos que se turnan en la ciudad; si te persiguen, calla y entra la de alarma. Al ganar vuelve la de la mazmorra
  const tema = inicio && !SO.entra ? '' : caza ? 'musica-alarma' : S.mode === 'lose' ? '' : S.mode === 'win' || !NIV.ciudad || den ? 'musica-mazmorra' : 'musica-ciudad' + (SO.disco || 1); if (tema && location.protocol !== 'file:' && !SO.bucle[tema]) musica(tema);
  nivel(SO.bucle.viento, inicio ? .1 : den ? .38 : NIV.ciudad ? .25 : .15, 1.2); nivel(SO.bucle.pasos, vivo && so && !caza ? .4 : 0, .5); for (const m of MUSICA) nivel(SO.bucle[m], m !== tema ? 0 : caza ? .3 : .28, m === 'musica-alarma' && caza ? .35 : 1.5); SO.fondo.frequency.setTargetAtTime(UI.plan ? 520 : 18000, AC.currentTime, .15);
}
function mudo(v) { UI.mute = v; $('#snd').setAttribute('aria-checked', !v); if (SO.sale) SO.sale.gain.setTargetAtTime(v ? 0 : .95, AC.currentTime, .05); try { localStorage.setItem('darkedge-mudo', v ? 1 : ''); } catch { } }
for (const k of ['pointerdown', 'pointerup', 'keydown']) addEventListener(k, sonidoAbre, true);
addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !['b1', 'plan', 'orb', 'snd'].includes(b.id)) hooks.sound('clic'); }, true);
document.addEventListener('visibilitychange', () => { if (!AC) return; const H_ = document.hidden; for (const n of MUSICA) if (H_) SO.bucle[n]?.a.pause(); H_ ? AC.suspend() : AC.resume(); });
