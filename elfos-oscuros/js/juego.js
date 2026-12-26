// Controles, interfaz, sonido y bucle.
const $ = q => document.querySelector(q), cv = $('#c');
const UI = { sel: 'es', plan: false, aim: null, tip: 0, mute: false, moved: false, planned: false };
const TIPS = [
  ['Toca el suelo para avanzar en sigilo. Con dos toques, corre.', () => UI.moved],
  ['Evita la zona roja; en la rayada solo te ven si corres. Toca a un guardia para abatirlo.', () => S.stats.kills > 0],
  ['Cruza la sala hasta la puerta iluminada.', () => false]
];
let hist = [], histT = 0, sayT = 0;
hooks.say = (m, bad) => { const s = $('#say'); s.textContent = m; s.className = 'frame on' + (bad ? ' bad' : ''); sayT = 2.6; };

// ---------- Sonido ----------
let AC; const SND = { sus: [[330, .12, 'triangle'], [440, .16, 'triangle', .1]], alert: [[620, .12, 'sawtooth'], [620, .12, 'sawtooth', .14], [820, .25, 'sawtooth', .28]], cry: [[240, .3, 'sawtooth']], hurt: [[130, .22, 'square']], kill: [[190, .1, 'square'], [80, .28, 'sine', .04]], throw: [[1300, .07, 'triangle'], [500, .1, 'triangle', .05]], dash: [[300, .25, 'sawtooth', 0, 1100]], swap: [[420, .4, 'sine', 0, 1250], [1250, .4, 'sine', 0, 420]], step: [[95, .05, 'sine']], win: [[392, .3, 'triangle'], [523, .3, 'triangle', .15], [784, .6, 'triangle', .3]], bell: [[196, 1.6, 'triangle'], [392, 1.1, 'sine', .02], [196, 1.6, 'triangle', .9], [392, 1.1, 'sine', .92], [196, 1.8, 'triangle', 1.8]], key: [[880, .1, 'triangle'], [1320, .22, 'triangle', .09]], free: [[150, .5, 'sawtooth', 0, 90], [523, .3, 'triangle', .35], [784, .5, 'triangle', .5]], lose: [[220, .4, 'sawtooth', 0, 110], [110, .8, 'sine', .3]], plan: [[500, .2, 'sine', 0, 250]], go: [[250, .2, 'sine', 0, 620]] };
hooks.sound = k => { if (!AC || UI.mute) return; for (const [f, d, type, at = 0, to_] of SND[k] || []) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to_) o.frequency.exponentialRampToValueAtTime(to_, t + d); g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); } };
addEventListener('pointerdown', () => { try { AC = AC || new (window.AudioContext || webkitAudioContext)(); AC.resume(); } catch { } }, true);

// ---------- Interfaz ----------
function buildUI() { const e = ELVES[0]; const nm = view.name || e.name; $('#face').setAttribute('aria-label', `Centrar en ${nm}`); $('#face').style.backgroundImage = `url(ui/retrato-${FIG[view.skin || 'es']}.webp)`; document.querySelectorAll('.lock').forEach((b, i) => { b.title = `${e.locked[i]}: se desbloquea más adelante`; b.setAttribute('aria-label', b.title); }); }
function syncUI() {
  const e = who(UI.sel), k = SKILLS[e.skill], s = $('#skill'), hp = $('#hp'); hp.className = e.hp < 3 ? 'low' : ''; hp.setAttribute('aria-label', `Vida ${e.hp} de 3`); hp.firstChild.style.clipPath = `inset(0 ${[100, 62, 33, 0][Math.max(0, e.hp)]}% 0 0)`;
  s.style.setProperty('--k', 1 - e.cd / k.cd); s.className = 'mini slot' + (UI.aim ? ' on' : e.cd > 0 ? ' cd' : ''); s.title = `${k.name} (Q)`; s.children[0].firstChild.textContent = e.cd > 0 ? Math.ceil(e.cd) : ''; s.setAttribute('aria-label', UI.aim ? 'Cancelar' : k.name); s.classList.toggle('late', !!S.preso && !S.llave && !UI.aim && !(e.cd > 0) && !e.order); $('#goal').className = S.mode === 'win' ? 'ok' : '';
  document.body.classList.toggle('plan', UI.plan); $('#plan').setAttribute('aria-label', UI.plan ? 'Seguir' : 'Pausa');
  while (UI.tip < TIPS.length - 1 && TIPS[UI.tip][1]()) UI.tip++;
  const C = NIV.ciudad, meta = NIV.meta[C ? S.paso : 0]; if ($('#meta').textContent !== meta) $('#meta').textContent = meta;
  $('#tip').textContent = UI.aim ? (UI.aim.a ? k.tip2 : k.tip) : UI.plan ? 'Tiempo parado. Da una orden y toca el botón de seguir.' : C ? NIV.consejo[S.paso] : TIPS[UI.tip][0];
  $('#llave').hidden = !S.llave || S.rejas.A; if (C && UI.paso !== S.paso) { if (UI.paso !== undefined && S.paso > UI.paso && NIV.pasos[UI.paso].vuelo && S.mode === 'play') vuelo(NIV.pasos[UI.paso].vuelo); UI.paso = S.paso; }
  const over = S.mode !== 'play', E = $('#end'); if (over && !E.classList.contains('on')) { const win = S.mode === 'win', m = Math.floor(S.t / 60), s2 = String(Math.floor(S.t % 60)).padStart(2, '0'), st = S.stats; E.querySelector('h1').textContent = win ? (C ? 'Misión 1 superada' : 'Escenario superado') : `Ha caído ${S.why === 'Hechicera' ? 'la' : 'el'} ${S.why}`; E.querySelector('p').textContent = win ? `${C ? NIV.gana + ' para la próxima misión. ' : ''}Tiempo ${m}:${s2}. Guardias abatidos: ${st.kills} de ${S.guards.filter(g => g.st !== 'off').length}. Veces descubiertos: ${st.alerts}. Rebobinados: ${st.rew}.` : 'Rebobina unos segundos y prueba otra cosa, o empieza de nuevo.'; $('#e1').textContent = win ? 'Jugar otra vez' : 'Rebobinar'; $('#e2').textContent = win ? 'Seguir mirando' : 'Empezar de nuevo'; }
  E.classList.toggle('on', over && !UI.look);
}
// ---------- Niveles ----------
async function abre(id) {
  usaNivel(id); newGame(); hist = []; Object.assign(UI, { plan: false, aim: null, look: false, sel: 'es', tip: 0, moved: false, paso: 0 }); $('#menu').classList.remove('on'); buildUI(); document.body.classList.toggle('ciudad', !!NIV.ciudad); $('#hs').textContent = NIV.ciudad ? 'Sala de pruebas' : 'Misión 1';
  if (!NIV.ciudad) { $('#brief').classList.remove('on'); return montaNivel(); }
  // Portada: solo el héroe en su celda, centrado, y un botón
  const b = $('#b1'), B = $('#brief'), pon = (c, t) => { b.className = c; b.disabled = c === 'carga'; b.setAttribute('aria-label', t); }; B.className = 'on'; pon('carga', 'Cargando'); const logo = new Promise(ok => setTimeout(ok, 1500));
  b.onclick = () => abre(id); try { if (!await montaNivel()) return; await logo; } catch (e) { console.error(e); return pon('mal', 'No ha cargado. Reintentar'); }
  encuadraPortada(NIV.portada); B.classList.add('listo'); pon('', 'Jugar'); b.onclick = () => { b.disabled = true; B.classList.add('sale'); setTimeout(() => { finVuelo(); B.className = ''; }, 420); }; B.onclick = e => { if (e.target === B && !b.disabled && !b.className) b.click(); };
}
// Flecha en el borde cuando el objetivo no se ve
function guia() {
  const f = $('#guia'); if (!NIV.ciudad || view.vuelo || S.mode !== 'play' || $('#brief').classList.contains('on')) { f.hidden = true; return; }
  const d = destino(), p = screen_(d.x, d.z, d.y), w = VW, h = VH, x0 = 96, y0 = 60, x1 = w - 96, y1 = h - 40; if (p.x > x0 - 20 && p.x < x1 + 20 && p.y > y0 - 40 && p.y < y1 + 60) { f.hidden = true; return; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dx = p.x - cx, dy = p.y - cy, k = Math.min((x1 - x0) / 2 / Math.max(1, Math.abs(dx)), (y1 - y0) / 2 / Math.max(1, Math.abs(dy))); f.hidden = false; f.style.transform = `translate(${cx + dx * k - 24}px,${cy + dy * k - 24}px)`; f.firstElementChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
}
function select(id) { UI.sel = id; UI.aim = null; }
function restart() { newGame(); UI.paso = 0; view.sigue = true; view.mira = null; hist = []; UI.plan = false; UI.aim = null; UI.look = false; UI.sel = 'es'; $('#menu').classList.remove('on'); }
function rewind() { if (!hist.length) return hooks.say('Aún no hay nada que rebobinar'); const n = S.stats.rew + 1; let s; for (let i = 0; i < 6 && hist.length; i++) s = hist.pop(); S = JSON.parse(s); S.stats.rew = n; FX = []; UI.aim = null; UI.look = false; hooks.sound('plan'); hooks.say('Seis segundos atrás'); histT = 0; }
function togglePlan() { if (S.mode !== 'play') return; UI.plan = !UI.plan; UI.aim = null; hooks.sound(UI.plan ? 'plan' : 'go'); if (!UI.plan && S.elves.some(e => e.order)) UI.planned = true; }
function toggleAim() { const e = who(UI.sel); if (UI.aim) UI.aim = null; else if (e.cd > 0) hooks.say(`Disponible en ${Math.ceil(e.cd)} s`); else UI.aim = { k: e.skill }; }
// En pausa se calcula el camino para poder enseñarlo
function give(e, o) { order(e, o); if (e.order && o.k !== 'move' && !ready(e, o)) { const g = who(o.k === 'swap' ? o.a : o.t); e.path = near(e, g.x, g.y); e.rp = .3; } }
function tap(px, py, dbl) {
  if (GAL.on || S.mode !== 'play') return; const e = who(UI.sel);
  if (UI.aim) { const k = UI.aim.k, a = pick(px, py, q => k === 'swap' ? q.hp !== 0 : !q.elf && q.st !== 'dead'); if (!a) { UI.aim = null; return; } if (k === 'swap') { if (!UI.aim.a) { UI.aim.a = a.id; return; } if (a.id === UI.aim.a) return; give(e, { k, a: UI.aim.a, b: a.id }); } else give(e, { k, t: a.id }); UI.aim = null; return; }
  const a = pick(px, py); view.sigue = true; view.mira = null; if (a?.n) { give(e, { k: 'use', t: a.id }); return; }
  if (a?.elf && a.id !== UI.sel) return select(a.id);
  if (a && !a.elf) { if (a.st === 'dead') { if (e.drag === a.id) e.drag = null; else give(e, { k: 'drag', t: a.id }); } else give(e, { k: 'kill', t: a.id }); return; }
  const p = ground(px, py); if (p) { order(e, { k: 'move', x: p.x, y: p.y, run: dbl }); UI.moved = true; }
}
// ---------- Entrada ----------
const pts = new Map(); let drag = null, last = { t: 0, x: 0, y: 0 }, pinch = 0;
const zoom = k => { if (GAL.on) { GAL.zoom = clamp(GAL.zoom * k, .8, 1.5); return; } view.user = true; view.dist = clamp(view.dist * k, view.min || 20, (view.fit || 40) * 1.15); camUpdate(); };
cv.addEventListener('pointerdown', ev => { const P = punto(ev); if (view.vuelo) return finVuelo(); cv.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, { ...P }); if (pts.size === 1) drag = { x: P.x, y: P.y, on: false, orb: ev.button === 2 }; else { drag = null; pinch = 0; } });
cv.addEventListener('pointermove', ev => { const p = pts.get(ev.pointerId), P = punto(ev); if (!p) return; const dx = P.x - p.x, dy = P.y - p.y; if (pts.size === 1 && drag) { if (!drag.on && Math.hypot(P.x - drag.x, P.y - drag.y) > 9) drag.on = true; if (drag.on && (drag.orb || GAL.on)) orbit(-dx * .008, dy * .005); else if (drag.on) { view.user = view.user || !NIV.ciudad; view.sigue = false; view.mira = null; const k = 2 * Math.tan(fv()) * view.dist / VH, a = -dx * k, b = -dy * k / Math.sin(view.pitch); view.tx = clamp(view.tx + a * Math.cos(view.yaw) + b * Math.sin(view.yaw), 0, W); view.tz = clamp(view.tz - a * Math.sin(view.yaw) + b * Math.cos(view.yaw), 0, H + 2); camUpdate(); } } p.x = P.x; p.y = P.y; if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(pinch / d); pinch = d; } });
const up = ev => { const P = punto(ev); if (!pts.delete(ev.pointerId)) return; if (drag && !drag.on && !drag.orb && ev.type === 'pointerup') { const n = performance.now(), dbl = n - last.t < 330 && Math.hypot(P.x - last.x, P.y - last.y) < 26; last = { t: n, x: P.x, y: P.y }; tap(P.x, P.y, dbl); } drag = null; pinch = 0; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => { e.preventDefault(); UI.aim = null; }); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
// Botón orbital: arrastrar gira e inclina; un toque gira un cuarto de vuelta
const orb = $('#orb'); let od = null;
orb.addEventListener('pointerdown', e => { orb.setPointerCapture(e.pointerId); od = { ...punto(e), on: false }; orb.classList.add('on'); });
orb.addEventListener('pointermove', e => { if (!od) return; const P = punto(e), dx = P.x - od.x, dy = P.y - od.y; if (!od.on && Math.hypot(dx, dy) < 6) return; od.on = true; orbit(-dx * .013, dy * .007); od.x = P.x; od.y = P.y; });
for (const k of ['pointerup', 'pointercancel']) orb.addEventListener(k, e => { orb.classList.remove('on'); od = od && { was: od.on }; });
orb.onclick = () => { if (!od?.was) quarter(); od = null; };
orb.addEventListener('contextmenu', e => e.preventDefault());
$('#face').onclick = () => { view.sigue = true; view.mira = null; if (!NIV.ciudad) { view.user = false; frame_(); } };
$('#skill').onclick = toggleAim; $('#plan').onclick = togglePlan; $('#rew').onclick = rewind; $('#set').onclick = () => $('#menu').classList.add('on'); $('#hx').onclick = () => $('#menu').classList.remove('on'); $('#hr').onclick = restart; $('#hs').onclick = () => abre(NIV.ciudad ? 'sala' : 'm1'); $('#guia').onclick = () => { const d = destino(); view.sigue = false; view.mira = { x: d.x, y: d.y }; };
$('#snd').onclick = () => { UI.mute = !UI.mute; $('#snd').setAttribute('aria-checked', !UI.mute); };
$('#e1').onclick = () => S.mode === 'win' ? restart() : rewind(); $('#e2').onclick = () => S.mode === 'win' ? UI.look = true : restart();
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if ($('#brief').classList.contains('on')) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $('#b1').click(); } return; } if (view.vuelo && !GAL.on) { e.preventDefault(); return finVuelo(); } const k = e.key.toLowerCase(); if (GAL.on) { if (k === 'escape') galClose(); else if (k === 'arrowleft') orbit(-.12); else if (k === 'arrowright') orbit(.12); else if (k === 'arrowup') orbit(0, .07); else if (k === 'arrowdown') orbit(0, -.07); return; } if (k === ' ') { e.preventDefault(); togglePlan(); } else if (k === 'q') toggleAim(); else if (k === 'c') $('#face').click(); else if (k === 'arrowleft') orbit(-.12); else if (k === 'arrowright') orbit(.12); else if (k === 'arrowup') orbit(0, .07); else if (k === 'arrowdown') orbit(0, -.07); else if (k === 'r') rewind(); else if (k === 'm') $('#snd').click(); else if (k === 'h') $('#menu').classList.toggle('on'); else if (k === 'escape') { UI.aim = null; $('#menu').classList.remove('on'); } });
addEventListener('keyup', e => { if (e.key === ' ' && e.target.tagName === 'BUTTON') e.preventDefault(); });
addEventListener('resize', fit);

// Si el dispositivo no llega, se baja la resolución de la ciudad
let rit = [0, 0]; function ritmo(dt) { if (!NIV.ciudad || document.hidden) return; rit[0] += dt; if (++rit[1] < 50) return; const m = rit[0] / rit[1]; rit = [0, 0]; const v = view.px || PX0, q = Math.min(devicePixelRatio || 1, v); if (m > .034 && q > .8) { view.px = Math.max(.8, q * .8); R.setPixelRatio(view.px); R.setSize(VW, VH, false); } else if (m > .05 && R.shadowMap.enabled && q <= .8) { R.shadowMap.enabled = false; scene.traverse(o => o.isMesh && (o.material.needsUpdate = true)); } }
// ---------- Bucle ----------
function boot(saved) {
  medida();
  try { initView(cv); } catch { $('#b1').hidden = true; $('#fallo').textContent = 'Este navegador no puede mostrar 3D (WebGL). Prueba con otro o activa la aceleración gráfica.'; return; }
  const G = saved?.S?.cosas && saved.S; abre(G ? G.niv : location.hash === '#sala' ? 'sala' : 'm1').then(() => { if (G && NIV.id === G.niv) { S = G; Object.assign(UI, saved.UI, { aim: null }); if (S.t > 1) { $('#brief').classList.remove('on'); finVuelo(); } } }); let prev = performance.now(), acc = 0, time = 0;
  const frame = now => {
    const dt = Math.min(.1, (now - prev) / 1000); prev = now; time += dt;
    const live = view.listo && !$('#brief').classList.contains('on') && !UI.plan && !view.vuelo && S.mode === 'play' && !GAL.on && !$('#menu').classList.contains('on');
    if (live) { acc += dt; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; if ((histT -= 1 / 60) <= 0) { histT = 1; if (S.mode === 'play') hist.push(JSON.stringify(S)); if (hist.length > 60) hist.shift(); } } }
    if (sayT > 0 && (sayT -= dt) <= 0) $('#say').className = 'frame';
    if (GAL.on) { galFrame(time, dt); requestAnimationFrame(frame); return; }
    if (!view.listo) { requestAnimationFrame(frame); return; } ritmo(dt); guia(); stepView(dt); render(time, UI.plan ? dt * .001 : dt, UI.sel, UI.aim); syncUI(); requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame); window.claude?.hot?.snapshot?.(() => ({ S, UI }));
}
