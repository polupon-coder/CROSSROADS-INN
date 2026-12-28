// Controles, interfaz, sonido y bucle.
const $ = q => document.querySelector(q), cv = $('#c');
const UI = { sel: 'es', plan: false, aim: null, mute: false, moved: false, planned: false };
let hist = [], histT = 0, sayT = 0;
hooks.say = (m, bad) => { const s = $('#say'); s.textContent = m; s.className = 'on' + (bad ? ' bad' : ''); sayT = Math.max(2.4, 1.2 + m.length * .055); };

// ---------- Interfaz ----------
function buildUI() { const e = ELVES[0]; const nm = view.name || e.name; $('#face').setAttribute('aria-label', `Centrar en ${nm}`); $('#face').style.backgroundImage = `url(ui/retrato-${FIG[view.skin || 'es']}.webp)`; }
function syncUI() {
  const e = who(UI.sel), k = SKILLS[e.skill], s = $('#skill'), hp = $('#hp'); hp.className = e.hp < 3 ? 'low' : ''; hp.setAttribute('aria-label', `Vida ${e.hp} de 3`); hp.firstChild.style.clipPath = `inset(0 ${[100, 62, 33, 0][Math.max(0, e.hp)]}% 0 0)`;
  s.style.setProperty('--k', 1 - e.cd / k.cd); s.hidden = !!NIV.preso && !S.hueso; const mano = e.skill === 'hueso' && !s.hidden && !(e.cd > 0) && !e.order && alAlcance(); s.className = 'mini slot hab ' + e.skill + (UI.aim && !UI.aim.de ? ' on' : e.cd > 0 ? ' cd' : ''); s.title = `${k.name} (Q)`; s.children[0].firstChild.textContent = e.cd > 0 ? Math.ceil(e.cd) : ''; s.setAttribute('aria-label', UI.aim && !UI.aim.de ? 'Cancelar' : k.name); s.classList.toggle('late', !!mano); $('#goal').className = S.mode === 'win' ? 'ok' : '';
  const L = who('la'), G = $('#daga'); G.hidden = !(L && S.libre && !L.cap); if (!G.hidden) { const q = SKILLS.dagger, de = UI.aim?.de; G.style.setProperty('--k', 1 - (L.cd || 0) / q.cd); G.className = 'mini slot hab' + (de ? ' on' : L.cd > 0 ? ' cd' : ''); G.children[0].firstChild.textContent = L.cd > 0 ? Math.ceil(L.cd) : ''; G.title = `${q.name} (W)`; G.setAttribute('aria-label', de ? 'Cancelar' : q.name); }
  const g_ = $('#sig'); g_.hidden = !!S.preso; g_.classList.toggle('on', !!S.sigilo); g_.setAttribute('aria-pressed', !!S.sigilo); const n_ = $('#rui'); n_.hidden = !!S.preso; n_.classList.toggle('cd', S.llama > 0);
  document.body.classList.toggle('plan', UI.plan); $('#plan').setAttribute('aria-label', UI.plan ? 'Seguir' : 'Pausa');
  const C = NIV.ciudad, meta = NIV.meta[C ? S.paso : 0]; if ($('#meta').textContent !== meta) $('#meta').textContent = meta;
  $('#tip').textContent = UI.aim ? (UI.aim.a ? k.tip2 : SKILLS[UI.aim.k].tip) : UI.plan ? 'Tiempo parado. Da una orden y toca el botón de seguir.' : NIV.consejo[S.paso];
  const u = accion(), U = $('#usa'); U.hidden = !u; if (u) { U.className = 'mini slot ' + u.id + (e.order?.t === u.id ? ' on' : ''); const tx = u.id === 'celda' ? 'Abrir la celda con la llave (E)' : u.id === 'hueso' ? 'Recoger el hueso (E)' : `Usar: ${u.n} (E)`; if (U.title !== tx) { U.title = tx; U.setAttribute('aria-label', tx); } } if (C && UI.paso !== S.paso) { if (UI.paso !== undefined && S.paso > UI.paso && NIV.pasos[UI.paso].vuelo && S.mode === 'play') { hooks.sound('vuelo'); vuelo(NIV.pasos[UI.paso].vuelo); } else if (UI.paso !== undefined && S.paso > UI.paso && S.paso > 1) hooks.sound('paso'); UI.paso = S.paso; }
  const over = S.mode !== 'play', E = $('#end'); if (over && !E.classList.contains('on')) { const win = S.mode === 'win', m = Math.floor(S.t / 60), s2 = String(Math.floor(S.t % 60)).padStart(2, '0'), st = S.stats; E.querySelector('h1').textContent = win ? ('Misión 1 superada') : `Ha caído ${S.why}`; E.querySelector('p').textContent = win ? `${C ? NIV.gana + ' para la próxima misión. ' : ''}Tiempo ${m}:${s2}. Guardias abatidos: ${st.kills} de ${S.guards.filter(g => g.st !== 'off').length}. Veces descubiertos: ${st.alerts}. Reintentos: ${st.rew}.` : 'Reintenta desde unos segundos antes, o empieza de nuevo.'; $('#e1').textContent = win ? 'Jugar otra vez' : 'Reintentar'; $('#e2').textContent = win ? 'Seguir mirando' : 'Empezar de nuevo'; }
  E.classList.toggle('on', over && !UI.look); muerteVideo(S.mode === 'lose' && over && !UI.look); E.classList.toggle('muere', S.mode === 'lose');
}
// ---------- Niveles ----------
// Vídeo en memoria: así se repite sin cortes y funciona aunque el servidor no lo sirva por trozos
async function traeVideo(v) { const u = v.dataset.v || v.getAttribute('src'); if (v.pedido) return v.pedido; return v.pedido = (async () => { try { const r = await fetch(u); if (!r.ok) throw 0; v.src = URL.createObjectURL(await r.blob()); } catch { v.src = u; } v.preload = 'auto'; v.load(); })(); }
// Muerte: el guerrero caído y el vapor, en bucle
function muerteVideo(on) {
  if (muerteVideo.on === on) return; muerteVideo.on = on; const b = $('#m2'); if (!b.lista) { b.lista = 1; b.addEventListener('playing', () => { if (muerteVideo.on) b.classList.add('va'); }); }
  clearTimeout(muerteVideo.t); b.pause(); b.classList.remove('va'); if (!on) return; try { b.currentTime = 0; } catch { } muerteVideo.t = setTimeout(async () => { await traeVideo(b); if (muerteVideo.on) b.play().catch(() => {}); }, 900);
}
// Despertar: el héroe abre los ojos junto al agua. Suena muy bajo, y la música entra cuando nos mira. Un toque lo salta
const MIRA = 3.45; function despertar(B, fin) {
  const v = $('#dv'); let hecho = 0; const acaba = () => { if (hecho) return; hecho = 1; SO.entra = 1; clearInterval(r); clearTimeout(q); v.onended = null; fin(); setTimeout(() => v.pause(), 700); }, r = setInterval(() => { if (v.currentTime >= MIRA) SO.entra = 1; }, 60), q = setTimeout(() => { if (!(v.currentTime > .05)) acaba(); }, 3500);
  B.className = 'on despierta'; B.salta = acaba; v.onended = acaba; v.volume = .3; v.muted = UI.mute; try { v.currentTime = 0; } catch { } const pon = () => v.play().catch(() => { v.muted = true; v.play().catch(acaba); }); v.src ? pon() : traeVideo(v).then(pon); setTimeout(acaba, 11000);
}
// La portada en movimiento: se funde sobre la imagen fija cuando arranca y se para al entrar en el juego
function portadaVideo(B) { const v = $('#pv'); if (!v || portadaVideo.on) return v?.play().catch(() => {}); portadaVideo.on = 1; v.muted = true; v.addEventListener('error', () => { if (!v.pedido) traeVideo(v).then(() => v.play()).catch(() => {}); }); v.addEventListener('playing', () => v.classList.add('va')); new MutationObserver(() => { const ve = B.classList.contains('on') && !/cenital|despierta/.test(B.className); if (ve && v.paused) v.play().catch(() => {}); else if (!ve && !v.paused) v.pause(); }).observe(B, { attributes: true, attributeFilter: ['class'] }); v.play().catch(() => {}); }
async function abre(id) {
  usaNivel(id); newGame(); hist = []; Object.assign(UI, { plan: false, aim: null, look: false, sel: 'es', moved: false, paso: 0 }); $('#menu').classList.remove('on'); buildUI(); document.body.classList.toggle('ciudad', !!NIV.ciudad);
  if (!NIV.ciudad) { $('#brief').classList.remove('on'); return montaNivel(); }
  // Portada con el logo y un botón; al pulsar se ve al héroe desde arriba, encogido en su celda, y despierta
  const b = $('#b1'), B = $('#brief'), pon = (c, t) => { b.className = c; b.disabled = c === 'carga'; b.setAttribute('aria-label', t); }; B.className = 'on'; portadaVideo(B); pon('carga', 'Cargando'); const logo = new Promise(ok => setTimeout(ok, 1500));
  b.onclick = () => abre(id); try { if (!await montaNivel()) return; await logo; } catch (e) { console.error(e); return pon('mal', 'No ha cargado. Reintentar'); }
  encuadraPortada(NIV.portada); B.classList.add('listo'); pon('', 'Jugar'); b.onclick = () => { b.disabled = true; SO.buf['acorde-runa'] ? hooks.sound('ya') : SO.ya = 1; B.classList.add('sale'); setTimeout(() => { if (!B.classList.contains('sale')) return; const luego = () => { B.className = 'on cenital'; setTimeout(alza, 2300); }; calma() ? (SO.entra = 1, luego()) : despertar(B, luego); }, 520); }; traeVideo($('#dv'));
  const alza = () => { if (B.className !== 'on cenital') return; B.classList.add('ido'); despierta(); setTimeout(() => { if (B.classList.contains('ido')) B.className = ''; }, 700); setTimeout(() => { traeVideo($('#m2')); }, 6000); };
  B.onclick = e => { if (e.target !== B && e.target.id !== 'dv') return; if (B.classList.contains('despierta')) B.salta(); else if (B.classList.contains('cenital')) alza(); else if (!b.disabled && !b.className) b.click(); };
}
// Flecha en el borde cuando el objetivo no se ve
function guia() {
  const f = $('#guia'); if (!NIV.ciudad || S.preso || view.vuelo || S.mode !== 'play' || $('#brief').classList.contains('on')) { f.hidden = true; return; }
  const d = destino(), p = screen_(d.x, d.z, d.y), w = VW, h = VH, x0 = 96, y0 = 60, x1 = w - 96, y1 = h - 40; if (p.x > x0 - 20 && p.x < x1 + 20 && p.y > y0 - 40 && p.y < y1 + 60) { f.hidden = true; return; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dx = p.x - cx, dy = p.y - cy, k = Math.min((x1 - x0) / 2 / Math.max(1, Math.abs(dx)), (y1 - y0) / 2 / Math.max(1, Math.abs(dy))); f.hidden = false; f.style.transform = `translate(${cx + dx * k - 24}px,${cy + dy * k - 24}px)`; f.firstElementChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
}
// Lo que se puede usar ahora: la puerta de la celda si tienes la llave, o la palanca o la cuerda que tengas cerca
// A quién alcanza el arma de mano ahora mismo
function alAlcance() { const e = who(UI.sel), k = SKILLS[e.skill]; return S.guards.filter(g => vivo_(g) && ready(e, { k: 'hueso', t: g.id })).sort((a, b) => dist(a, e) - dist(b, e))[0]; }
function accion() { if (!NIV.ciudad || S.mode !== 'play' || view.vuelo) return null; const e = who(UI.sel), c = S.cosas.find(q => q.id === 'celda' && !q.hecho); if (S.preso) { if (S.llave) return c; const h = S.cosas.find(q => q.id === 'hueso'); return h && !h.hecho && dist(h, e) < 1.1 ? h : null; } let b = null, m = 2.4; for (const q of S.cosas) { if (q.hecho || q.id === 'celda' || q.id === 'hueso' || (q.id === 'torno' && S.rejas.E) || (q.id === 'desague' && S.rejas.B) || (q.pide === 'armado' && !S.armado) || enDen(q.x, q.y) !== view.den || claro(q.x, q.y) < .3) continue; const d = Math.hypot(q.x - e.x, q.y - e.y); if (d < m) { m = d; b = q; } } return b; }
function usa() { const u = accion(); if (!u) return; UI.aim = null; view.sigue = true; view.mira = null; give(who(UI.sel), { k: 'use', t: u.id }); }
function select(id) { UI.sel = id; UI.aim = null; }
function restart() { newGame(); UI.paso = 0; view.sigue = true; view.mira = null; hist = []; UI.plan = false; UI.aim = null; UI.look = false; UI.sel = 'es'; $('#menu').classList.remove('on'); }
const ATRAS = 15; function rewind() { if (!hist.length) return hooks.say('Aún no has empezado'); const n = S.stats.rew + 1; let s, k = 0; while (k < ATRAS && hist.length) { s = hist.pop(); k++; } S = JSON.parse(s); S.stats.rew = n; FX = []; UI.aim = null; UI.look = false; hooks.sound('plan'); hooks.say(k > 1 ? `${k} segundos atrás` : 'Un segundo atrás'); histT = 0; }
function togglePlan() { if (S.mode !== 'play') return; UI.plan = !UI.plan; UI.aim = null; hooks.sound(UI.plan ? 'plan' : 'go'); if (!UI.plan && S.elves.some(e => e.order)) UI.planned = true; }
function toggleSigilo() { if (S.mode !== 'play' || S.preso) return; S.sigilo = !S.sigilo; const e = who(UI.sel); if (S.sigilo) e.run = false; hooks.sound(S.sigilo ? 'plan' : 'go'); }
function haceRuido() { if (S.mode !== 'play' || S.preso) return; if (!llamar()) hooks.say('Espera un momento'); }
function toggleDaga() { const l = who('la'); if (!S.libre || !l || l.cap || S.mode !== 'play') return; if (UI.aim?.de) UI.aim = null; else if (l.cd > 0) hooks.say(`Disponible en ${Math.ceil(l.cd)} s`); else UI.aim = { k: 'dagger', de: 'la' }; }
function toggleAim() { const e = who(UI.sel); if ($('#skill').hidden) return; if (e.skill === 'hueso' && !(e.cd > 0)) { const g = alAlcance(); if (g) give(e, { k: 'hueso', t: g.id }); else hooks.say(S.preso ? e.y > 7.1 ? 'Espera a que pase cerca' : 'Acércate a la reja' : 'Nadie al alcance'); return; } if (UI.aim && !UI.aim.de) UI.aim = null; else if (e.cd > 0) hooks.say(`Disponible en ${Math.ceil(e.cd)} s`); else UI.aim = { k: e.skill }; }
// En pausa se calcula el camino para poder enseñarlo
function give(e, o) { order(e, o); if (e.order && o.k !== 'move' && !ready(e, o)) { const g = who(o.k === 'swap' ? o.a : o.t); e.path = near(e, g.x, g.y); e.rp = .3; } }
function tap(px, py, dbl) {
  if (GAL.on || S.mode !== 'play') return; const e = who(UI.sel);
  if (UI.aim) { const k = UI.aim.k, a = pick(px, py, q => k === 'swap' ? q.hp !== 0 : !q.elf && q.st !== 'dead'); if (!a) { UI.aim = null; return; } if (k === 'swap') { if (!UI.aim.a) { UI.aim.a = a.id; return; } if (a.id === UI.aim.a) return; give(e, { k, a: UI.aim.a, b: a.id }); } else give(UI.aim.de ? who(UI.aim.de) : e, { k, t: a.id }); UI.aim = null; return; }
  const a = pick(px, py); view.sigue = true; view.mira = null; if (a?.n) { give(e, { k: 'use', t: a.id }); return; }
  if (a?.elf && a.id !== UI.sel) return select(a.id);
  if (a && !a.elf) { if (a.st === 'dead') { if (e.drag === a.id) e.drag = null; else give(e, { k: 'drag', t: a.id }); } else if (S.preso && !S.hueso) hooks.say('Necesitas un arma'); else give(e, { k: S.preso ? 'hueso' : 'kill', t: a.id }); return; }
  const p = ground(px, py); if (p) { order(e, { k: 'move', x: p.x, y: p.y, run: dbl }); UI.moved = true; }
}
// ---------- Entrada ----------
const pts = new Map(); let drag = null, last = { t: 0, x: 0, y: 0 }, pinch = 0;
const zoom = k => { if (GAL.on) { GAL.zoom = clamp(GAL.zoom * k, .8, 1.5); return; } view.user = true; view.dist = clamp(view.dist * k, view.min || 20, (view.fit || 40) * 1.15); camUpdate(); };
cv.addEventListener('pointerdown', ev => { const P = punto(ev); if (view.vuelo) return finVuelo(); cv.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, { ...P }); if (pts.size === 1) drag = { x: P.x, y: P.y, on: false, orb: ev.button === 2 }; else { drag = null; pinch = 0; } });
cv.addEventListener('pointermove', ev => { const p = pts.get(ev.pointerId), P = punto(ev); if (!p) return; const dx = P.x - p.x, dy = P.y - p.y; if (pts.size === 1 && drag) { if (!drag.on && Math.hypot(P.x - drag.x, P.y - drag.y) > 9) drag.on = true; if (drag.on && (drag.orb || GAL.on)) orbit(-dx * .008, dy * .005); else if (drag.on) { view.user = view.user || !NIV.ciudad; view.sigue = false; view.mira = null; const k = 2 * Math.tan(fv()) * view.dist / VH, a = -dx * k, b = -dy * k / Math.sin(view.pitch); view.tx = clamp(view.tx + a * Math.cos(view.yaw) + b * Math.sin(view.yaw), WX, WR); view.tz = clamp(view.tz - a * Math.sin(view.yaw) + b * Math.cos(view.yaw), 0, H + 2); camUpdate(); } } p.x = P.x; p.y = P.y; if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(pinch / d); pinch = d; } });
const up = ev => { const P = punto(ev); if (!pts.delete(ev.pointerId)) return; if (drag && !drag.on && !drag.orb && ev.type === 'pointerup') { const n = performance.now(), dbl = n - last.t < 400 && Math.hypot(P.x - last.x, P.y - last.y) < 36; last = { t: n, x: P.x, y: P.y }; tap(P.x, P.y, dbl); } drag = null; pinch = 0; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => { e.preventDefault(); UI.aim = null; }); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
// Botón orbital: arrastrar gira e inclina; un toque gira un cuarto de vuelta
const orb = $('#orb'); let od = null;
orb.addEventListener('pointerdown', e => { orb.setPointerCapture(e.pointerId); od = { ...punto(e), on: false }; orb.classList.add('on'); });
orb.addEventListener('pointermove', e => { if (!od) return; const P = punto(e), dx = P.x - od.x, dy = P.y - od.y; if (!od.on && Math.hypot(dx, dy) < 6) return; od.on = true; orbit(-dx * .013, dy * .007); od.x = P.x; od.y = P.y; });
for (const k of ['pointerup', 'pointercancel']) orb.addEventListener(k, e => { orb.classList.remove('on'); od = od && { was: od.on }; });
orb.onclick = () => { if (!od?.was) quarter(); od = null; };
orb.addEventListener('contextmenu', e => e.preventDefault());
$('#face').onclick = () => { view.sigue = true; view.mira = null; if (!NIV.ciudad) { view.user = false; frame_(); } };
$('#skill').onclick = toggleAim; $('#sig').onclick = toggleSigilo; $('#rui').onclick = haceRuido; $('#daga').onclick = toggleDaga; $('#usa').onclick = usa; $('#plan').onclick = togglePlan; $('#rew').onclick = rewind; $('#set').onclick = () => $('#menu').classList.add('on'); $('#hx').onclick = () => $('#menu').classList.remove('on'); $('#hr').onclick = restart; $('#guia').onclick = () => { const d = destino(); view.sigue = false; view.mira = { x: d.x, y: d.y }; };
$('#snd').onclick = () => mudo(!UI.mute); try { if (localStorage.getItem('darkedge-mudo')) mudo(true); } catch { } sonidoPrepara();
$('#e1').onclick = () => S.mode === 'win' ? restart() : rewind(); $('#e2').onclick = () => S.mode === 'win' ? UI.look = true : restart();
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if ($('#brief').classList.contains('on')) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); /despierta|cenital/.test($('#brief').className) ? $('#brief').click() : $('#b1').click(); } return; } if (view.vuelo && !GAL.on) { e.preventDefault(); return finVuelo(); } const k = e.key.toLowerCase(); if (GAL.on) { if (k === 'escape') galClose(); else if (k === 'arrowleft') orbit(-.12); else if (k === 'arrowright') orbit(.12); else if (k === 'arrowup') orbit(0, .07); else if (k === 'arrowdown') orbit(0, -.07); return; } if (k === ' ') { e.preventDefault(); togglePlan(); } else if (k === 'q') toggleAim(); else if (k === 'w') toggleDaga(); else if (k === 's') toggleSigilo(); else if (k === 'f') haceRuido(); else if (k === 'e') usa(); else if (k === 'c') $('#face').click(); else if (k === 'arrowleft') orbit(-.12); else if (k === 'arrowright') orbit(.12); else if (k === 'arrowup') orbit(0, .07); else if (k === 'arrowdown') orbit(0, -.07); else if (k === 'r') rewind(); else if (k === 'm') $('#snd').click(); else if (k === 'h') $('#menu').classList.toggle('on'); else if (k === 'escape') { UI.aim = null; $('#menu').classList.remove('on'); } });
addEventListener('keyup', e => { if (e.key === ' ' && e.target.tagName === 'BUTTON') e.preventDefault(); });
addEventListener('resize', fit);

// Si el dispositivo no llega, se baja la resolución de la ciudad
let rit = [0, 0]; function ritmo(dt) { if (!NIV.ciudad || document.hidden) return; rit[0] += dt; if (++rit[1] < 50) return; const m = rit[0] / rit[1]; rit = [0, 0]; const v = view.px || PX0, q = Math.min(devicePixelRatio || 1, v); if (m > .034 && q > .8) { view.px = Math.max(.8, q * .8); R.setPixelRatio(view.px); R.setSize(VW, VH, false); } else if (m > .036 && q <= .8 && LUX.q > 0) { LUX.q--; LUX.a?.dispose(); LUX.a = null; } else if (m > .05 && R.shadowMap.enabled && q <= .8) { R.shadowMap.enabled = false; scene.traverse(o => o.isMesh && (o.material.needsUpdate = true)); } }
// ---------- Bucle ----------
function boot(saved) {
  medida();
  try { initView(cv); } catch { $('#b1').hidden = true; $('#fallo').textContent = 'Este navegador no puede mostrar 3D (WebGL). Prueba con otro o activa la aceleración gráfica.'; return; }
  const G = saved?.S?.cosas && saved.S; abre('m1').then(() => { if (G && NIV.id === G.niv) { S = G; Object.assign(UI, saved.UI, { aim: null }); if (S.t > 1) { $('#brief').classList.remove('on'); finVuelo(); } } }); let prev = performance.now(), acc = 0, time = 0;
  const frame = now => {
    const dt = Math.min(.1, (now - prev) / 1000); prev = now; time += dt;
    const live = view.listo && !$('#brief').classList.contains('on') && !UI.plan && !view.vuelo && S.mode === 'play' && !GAL.on && !$('#menu').classList.contains('on');
    const kt = tempo(dt); if (live) { acc += dt * kt; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; if ((histT -= 1 / 60) <= 0) { histT = 1; if (S.mode === 'play') hist.push(JSON.stringify(S)); if (hist.length > 60) hist.shift(); } } }
    if (sayT > 0 && (sayT -= dt) <= 0) $('#say').className = '';
    if (GAL.on) { galFrame(time, dt); requestAnimationFrame(frame); return; }
    if (!view.listo) { requestAnimationFrame(frame); return; } ritmo(dt); guia(); stepView(dt); sonidoFondo(dt, live); render(time, UI.plan ? dt * .001 : dt * kt, UI.sel, UI.aim); syncUI(); requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame); window.claude?.hot?.snapshot?.(() => ({ S, UI }));
}
