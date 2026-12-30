// Simulación. Todo el estado está en S (JSON plano), para poder rebobinar.
let S, FX = [];
const hooks = { say() {}, sound() {} };
const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ix = (x, y) => (y | 0) * W + Math.floor(x) - WX;
const ang = (a, b) => { let d = (a - b) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
const dist = (a, b) => hyp(a.x - b.x, a.y - b.y), to = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const who = id => S.elves.find(e => e.id === id) || S.guards.find(g => g.id === id) || S.cosas.find(c => c.id === id);
const FOV = .56, floorOf = a => a.alt ?? FL[ix(a.x, a.y)];
const rnd = () => (S.seed = S.seed * 16807 % 2147483647) / 2147483647;

function newGame() {
  S = { niv: NIV.id, t: 0, mode: 'play', seed: 77, paso: 0, llave: false, rejas: {}, asc: NIV.ascensores && ascNuevo(), preso: !!NIV.preso, humos: [], minas: [], mechas: [], rotos: {}, libre: !!NIV.libre, armado: !!NIV.libre, sono: false, ...NIV.inicio, cosas: (NIV.cosas || []).map(c => ({ ...c })), stats: { alerts: 0, kills: 0, rew: 0 },
    elves: ELVES.map(e => ({ ...e, elf: true, z: FL[ix(e.x, e.y)], dir: e.dir0 ?? NL, hp: 3, run: false, mov: 0, ph: 0, path: null, order: null, cd: 0, cd2: 0, act: 0, hurt: 0, dash: null, drag: null, nt: 0 })),
    guards: GUARDS.map(g => ({ R: 7, near: 4.2, oido: 5, ...BICHOS[g.kind], ...g, x: g.wp[0].x, y: g.wp[0].y, z: g.alt ?? FL[ix(g.wp[0].x, g.wp[0].y)], dir: g.wp[0].look[0][0], st: g.reserva ? 'off' : g.difunto ? 'dead' : g.yace ? 'yace' : 'patrol', wi: 0, li: 0, wt: 0, t: 0, det: 0, mov: 0, ph: 0, path: null, tx: 0, ty: 0, tgt: null, shout: 0, hit: 0, found: !!g.difunto, lento: +!!(g.difunto || g.yace), fall: g.wp[0].look[0][0], act: 0 })) };
  FX = [];
}
const cerrada = i => REJ[i] && !S.rejas[REJ[i]], bajo = i => LOW[i] && !(CASR[i] && S?.rotos?.[CASR[i] - 1]) /* un barril roto ya no estorba ni tapa */, free = i => !TALL[i] && !bajo(i) && !WAT[i] && !cerrada(i);
const walk = (x, y) => x > WX && y > 0 && x < WR && y < H && free(ix(x, y));
// 0 tapado, 1 despejado, 2 despejado solo por encima de un bloque bajo. za y zb: altura de los ojos y del blanco
function clear(ax, ay, bx, by, high, za = 1.5, zb = 1) {
  const n = Math.ceil(hyp(bx - ax, by - ay) / .12), a = ix(ax, ay), b = ix(bx, by); let r = 1;
  for (let k = 1; k < n; k++) { const i = ix(ax + (bx - ax) * k / n, ay + (by - ay) * k / n); if (i === a || i === b) continue; if (TALL[i] && HT[i] > za + (zb - za) * k / n) return 0; if (REJ[i] && NIV.opacas?.includes(REJ[i]) && !S.rejas[REJ[i]]) return 0; if (!high && bajo(i)) r = 2; }
  return r;
}
function straight(a, b) {
  const n = Math.ceil(dist(a, b) / .12), f = FL[ix(a.x, a.y)];
  for (let k = 1; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, y = a.y + (b.y - a.y) * k / n; for (const [u, v] of [[0, 0], [.24, .24], [-.24, .24], [.24, -.24], [-.24, -.24]]) { if (k > n - 3 && u) continue; if (k < 3 && u) continue; if (!walk(x + u, y + v) || Math.abs(FL[ix(x + u, y + v)] - f) > .1) return false; } }
  return true;
}
const salto = (c, n) => { const h = FL[n] - FL[c]; return STA[c] || STA[n] ? Math.abs(h) < .55 : h < .1; };      // por la escalera se sube; de un borde solo se baja
// Camino real hasta el objetivo, para la flecha guía: por donde se anda, dando un rodeo si hay guardias y cruzando una puerta cerrada solo si no queda otra. Devuelve los puntos por los que se pasa
function caminoGuia(a, x, y) {
  const N = W * H, s = ix(a.x, a.y), d = new Float32Array(N).fill(1e9), from = new Int16Array(N).fill(-1), done = new Uint8Array(N), pena = new Float32Array(N), B = []; const pon = (i, v) => (B[v | 0] ||= []).push(i);
  for (const g of S.guards) if (g.st !== 'off' && g.st !== 'dead' && !g.high) for (const w of g.wp) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const X = (w.x + u - WX) | 0, Y = (w.y + v) | 0; if (X >= 0 && Y >= 0 && X < W && Y < H && u * u + v * v < 11) pena[Y * W + X] = Math.min(3, pena[Y * W + X] + .7); }
  const pasa = i => !TALL[i] && !bajo(i) && !WAT[i]; d[s] = 0; pon(s, 0); let m = -1, mejor = 1e9, m2 = -1, q2 = 1e9;
  for (let k = 0; k < B.length; k++) for (let j = 0; j < (B[k]?.length || 0); j++) {
    const c = B[k][j]; if (done[c]) continue; done[c] = 1; const cx = c % W, cy = c / W | 0, X = cx + .5 + WX, Y = cy + .5, l = hyp(X - x, Y - y);
    if (l < q2) { q2 = l; m2 = c; } if (l < 2 && d[c] + l * 4 < mejor && (l < .8 || clear(X, Y, x, y, true))) { mejor = d[c] + l * 4; m = c; }
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { if (!u && !v) continue; const nx = cx + u, ny = cy + v; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (done[n] || !pasa(n) || !salto(c, n)) continue; const h = FL[n] - FL[c]; if (u && v && (Math.abs(h) > .1 || !pasa(cy * W + nx) || !pasa(ny * W + cx) || cerrada(n) || cerrada(c) || FL[cy * W + nx] !== FL[c] || FL[ny * W + cx] !== FL[c])) continue; const q = d[c] + hyp(u, v) + pena[n] + (cerrada(n) ? 40 : 0); if (q < d[n]) { d[n] = q; from[n] = c; pon(n, q); } }
  }
  const p = []; for (let i = m >= 0 ? m : m2; i >= 0 && i !== s; i = from[i]) p.unshift({ x: i % W + .5 + WX, y: (i / W | 0) + .5, z: FL[i] }); return p;
}
// ¿Se llega andando en línea recta? Ni muros, ni agua, ni vacío, ni escalones imposibles
function recto(a, b) { const n = Math.ceil(hyp(b.x - a.x, b.y - a.y) / .25); let c = ix(a.x, a.y); for (let k = 1; k <= n; k++) { const i = ix(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n); if (i === c) continue; if (TALL[i] || bajo(i) || WAT[i] || !salto(c, i)) return false; c = i; } return true; }
// Siguiente esquina o puerta del camino: lo más lejos que se llega recto. Se mantiene hasta alcanzarla, para que la guía no baile
function puntoGuia(h, L, i0, P, k) {
  if (P && P.k === k && dist(P, h) > 2.2 && dist(P, h) < 24 && L.some(q => dist(q, P) < 2)) return P; let p = L[Math.min(L.length - 1, i0 + 3)];
  for (let i = i0 + 3, r = 0; i < L.length && r < 20; i++) { r += dist(L[i], L[i - 1]); if (dist(L[i], h) > 2.6 && recto(h, L[i])) p = L[i]; } return { x: p.x, y: p.y, k };
}
function findPath(a, x, y) {
  const s = ix(a.x, a.y), g = ix(x, y); if (!walk(x, y)) return null;
  const N = W * H, d = new Float32Array(N).fill(1e9), from = new Int16Array(N).fill(-1), done = new Uint8Array(N), Q = [], gx = g % W, gy = g / W | 0; d[s] = 0;
  const mete = (f, i) => { let k = Q.length; Q.push([f, i]); while (k) { const p = (k - 1) >> 1; if (Q[p][0] <= Q[k][0]) break; [Q[p], Q[k]] = [Q[k], Q[p]]; k = p; } }, saca = () => { const t = Q[0], l = Q.pop(); if (Q.length) { Q[0] = l; for (let k = 0; ;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < Q.length && Q[c][0] < Q[m][0]) m = c; if (m === k) break; [Q[m], Q[k]] = [Q[k], Q[m]]; k = m; } } return t[1]; };
  const Z = S.guards.filter(g => g.st === 'yace' && g !== a), roce = (X, Y) => Z.some(g => hyp(g.x - X, g.y - Y) < 1.05), rodea = (A, B) => { if (!Z.length) return true; const l = hyp(B.x - A.x, B.y - A.y), n = Math.ceil(l * 3); for (let i = 1; i < n; i++) if (roce(A.x + (B.x - A.x) * i / n, A.y + (B.y - A.y) * i / n)) return false; return true; };   /* se rodea a los muertos dormidos */
  mete(0, s);
  for (;;) {
    if (!Q.length) return null; const c = saca(); if (c === g) break; if (done[c]) continue; done[c] = 1; const cx = c % W, cy = c / W | 0;
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
      if (!u && !v) continue; const nx = cx + u, ny = cy + v; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx;
      if (done[n] || !free(n) || !salto(c, n)) continue; const h = FL[n] - FL[c]; if (u && v && Math.abs(h) > .1) continue;
      if (u && v && (!free(cy * W + nx) || !free(ny * W + cx) || FL[cy * W + nx] !== FL[c] || FL[ny * W + cx] !== FL[c])) continue;
      const q = d[c] + hyp(u, v) + (Z.length && roce(nx + .5 + WX, ny + .5) ? 9 : 0); if (q < d[n]) { d[n] = q; from[n] = c; mete(q + hyp(nx - gx, ny - gy), n); }
    }
  }
  const p = [{ x: clamp(x, Math.floor(x) + .25, Math.floor(x) + .75), y: clamp(y, (y | 0) + .25, (y | 0) + .75) }];
  for (let i = from[g]; i !== s && i >= 0; i = from[i]) p.unshift({ x: i % W + .5 + WX, y: (i / W | 0) + .5 });
  const out = []; let cur = a, i = 0;
  while (i < p.length) { let j = i; for (let k = p.length - 1; k > i; k--) if (straight(cur, p[k]) && rodea(cur, p[k])) { j = k; break; } out.push(p[j]); cur = p[j]; i = j + 1; }
  return out;
}
function follow(a, sp, dt) {
  let l = sp * dt; a.mov = 0;
  while (a.path?.length && l > 0) { const p = a.path[0], d = dist(a, p); if (d > .01) { a.dir += ang(to(a, p), a.dir) * Math.min(1, dt * 11); a.mov = sp; } if (d <= l) { a.x = p.x; a.y = p.y; l -= d; a.path.shift(); } else { a.x += (p.x - a.x) / d * l; a.y += (p.y - a.y) / d * l; l = 0; } }
  a.ph += a.mov * dt; if (!a.path?.length) a.path = null; return !a.path;
}

// Humo de Malvek: quien está dentro tose, y nadie ve a través
const HUMO = { r: 2.7, d: 9, vuela: .55, tos: 4.2 }, enHumo = (x, y) => S.humos.some(h => h.t >= 0 && hyp(h.x - x, h.y - y) < h.r * .95);
function ahumado(ax, ay, bx, by) { for (const h of S.humos) { if (h.t < 0 || h.t > h.d - .8) continue; const X = bx - ax, Y = by - ay, k = clamp(((h.x - ax) * X + (h.y - ay) * Y) / (X * X + Y * Y || 1), 0, 1); if (hyp(ax + X * k - h.x, ay + Y * k - h.y) < h.r * .9) return true; } return false; }
function stepHumo(dt) {
  for (const h of S.humos) { const a = h.t; h.t += dt; if (a < 0 && h.t >= 0) { FX.push({ k: 'ring', x: h.x, y: h.y, r: h.r, d: .5, c: 2, o: .5 }); hooks.sound('humo'); for (const g of S.guards) if (awake(g) && !g.high && dist(g, h) < h.r) { g.st = 'stun'; g.t = HUMO.tos; g.path = null; g.det = 0; g.tos = 1; g.tx = h.x; g.ty = h.y; suelta(g.id); } } }
  if (S.humos.length && S.humos[0].t > S.humos[0].d) S.humos.shift();
}
// Zona en la que cae un punto: 0 ninguna, 1 roja (te ve), 2 tenue: la franja de más allá, tras algo bajo o en sombra (solo te ve si corres)
function zone(g, x, y) {
  const d = hyp(x - g.x, y - g.y); if (d > g.R || (d > 1.1 && ahumado(g.x, g.y, x, y))) return 0;
  const a = Math.abs(ang(Math.atan2(y - g.y, x - g.x), g.dir)), i = ix(x, y); if (a > (g.fov || FOV) && !(d < .8 && a < 1.2)) return 0;
  const c = clear(g.x, g.y, x, y, g.z - FL[i] > .6, g.z + 1.5, FL[i] + 1); return !c ? 0 : c === 2 || d > g.near || (HID[i] && d > 1.5) ? 2 : 1;
}
function seeRate(g, e) {
  if (g.ciego) return g.st === 'alert' && e.hp > 0 && !e.aux && e.mov > 0 && !S.sigilo && dist(g, e) < g.oido ? 3 : 0;
  if (e.dash || e.salta || e.hp <= 0 || e.aux || S.preso) return 0; const z = zone(g, e.x, e.y), loud = (e.run && e.mov) || e.drag;
  const sg = S.sigilo && !loud ? .7 : 1; if (z === 1) return (1 / (.24 + .12 * dist(g, e))) * (loud ? 1.4 : sg); return z === 2 && loud ? 1.1 : 0;
}
const awake = g => g.st === 'patrol' || g.st === 'sus' || g.st === 'search' || g.st === 'alert', vivo_ = g => g.st !== 'dead' && g.st !== 'off' && g.st !== 'alza';
function noise(x, y, r, mudo) { desvela(x, y, r); if (!mudo) FX.push({ k: 'ring', x, y, r, d: .7, c: 0 }); for (const g of S.guards) if (awake(g) && g.st !== 'alert' && hyp(g.x - x, g.y - y) < r) { g.oye = S.t; suspect(g, x, y); } }
// Quién manda ahora. El otro le sigue y nadie lo ve
const jefe = () => S.elves.find(e => !e.aux) || S.elves[0];
function lidera(id) {
  const a = jefe(), b = who(id); if (a === b) return true; if (S.mode !== 'play' || S.preso || b.cap || b.hp <= 0) return false;
  if (a.eje || a.dash || a.coge || a.salta || b.sube > 0) return false;
  for (const q of [a, b]) { if (q.order?.k !== 'forzar') q.order = null; q.path = q.drag = q.cola = null; q.run = false; q.rp = 0; } const L = S.lid; S.lid = b.duo || null; a.duo = L; b.duo = null; a.aux = true; b.aux = false; return true; /* cada cual sigue con su duelo y con su encargo */
}
// ---------- La compañía ----------
// Quien va con el héroe también pelea: el duelo del que manda está en S.lid; el de cada acompañante, en e.duo
const grupo = () => S.elves.filter(e => !e.cap && e.hp > 0), lidDe = e => e.aux ? e.duo : S.lid, rival = id => S.lid?.g === id ? jefe() : S.elves.find(e => e.duo?.g === id);
function suelta(id) { if (S.lid?.g === id) S.lid = null; for (const e of S.elves) if (e.duo?.g === id) e.duo = null; }
// De patrulla solo se busca a quien manda; dada la alarma, a cualquiera que esté a la vista
function acecha(g, e) { if (!e.aux) return seeRate(g, e); const d = dist(g, e); if (S.preso || e.cap || e.hp <= 0 || d > (g.ciego ? 2.4 : g.high ? g.R : 8) || (d > 1.1 && ahumado(g.x, g.y, e.x, e.y))) return 0; const f = FL[ix(e.x, e.y)], c = clear(g.x, g.y, e.x, e.y, g.z - f > .6, g.z + 1.5, f + 1); return c === 1 || (c && d < 3) ? 1 : 0; }
// Se reparten: cada guardia va a por quien tenga más cerca y menos acosado. Los campeones buscan a Draek
function elige(g) { let b = null, m = 1e9; for (const e of grupo()) { const v = acecha(g, e), a = e.id === g.tgt; if (!v && !a) continue; let c = dist(g, e) + (v ? 0 : 4) - (a ? 1 : 0) + (e.order?.k === 'forzar' ? 3 : 0) - ((g.duro || g.coraza > 0) && e.id === 'es' ? 5 : 0); for (const q of S.guards) if (q !== g && q.st === 'alert' && q.tgt === e.id) c += 2.2; if (c < m) { m = c; b = e; } } return b; }
// Acompañante en apuros: se defiende y sale al paso de quien ataque a los suyos
function defiende(e, dt) {
  if (e.duo) return true; if (!S.armado || e.order?.k === 'forzar') return false; const h = jefe(); let b = null, m = 4.6; for (const g of S.guards) { if (g.st !== 'alert' || g.high || g.ciego || g.duro || g.inmune || g.coraza > 0 || Math.abs(g.z - e.z) > .7 || dist(g, h) > 7.5 || rival(g.id)) continue; const d = dist(g, e); if (d < m && clear(e.x, e.y, g.x, g.y, true)) { m = d; b = g; } }
  if (!b) return false; if (m < 1.2 + (b.cu || 0)) { b.tgt = e.id; b.shout = 0; lucha(e, b); return true; } if ((e.rp = (e.rp || 0) - dt) <= 0 || !e.path) { e.rp = .3; e.path = near(e, b.x, b.y); } if (!e.path) return false; e.run = true; follow(e, 3.8, dt); return true;
}
// Quien cae se queda en el suelo y se levanta, malherido, cuando pasa el peligro. Si cae quien manda, se acabó
function cae_grupo(e) { e.duo = e.path = null; if (e.order?.k !== 'forzar') e.order = null; e.hp = 0; e.lento = 1; e.run = false; e.mov = 0; for (const g of S.guards) if (g.tgt === e.id) g.el = 0; hooks.say(`${e.name} ha caído`, 1); }
// Silbido: acude el guardia más cercano que pueda llegar
const LLAMA = { r: 12, cd: 4 };
function llamar() {
  const e = jefe(); if (S.mode !== 'play' || S.preso || S.llama > 0 || e.hp <= 0 || e.eje || e.coge) return false; S.llama = LLAMA.cd; gest(e, 'silbo'); hooks.sound('silbo'); FX.push({ k: 'ring', x: e.x, y: e.y, r: LLAMA.r, d: .9, c: 2, o: .4 });
  const g = S.guards.filter(q => awake(q) && q.st !== 'alert' && !q.high && dist(q, e) < LLAMA.r).sort((a, b) => dist(a, e) - dist(b, e)).find(q => near(q, e.x, e.y)); if (g) { g.oye = S.t; suspect(g, e.x, e.y); } return true;
}
// Ruido de los pasos, en metros: andando se oye de cerca, corriendo de lejos y en sigilo nada
const RUIDO = { anda: 2.2, corre: 5.5 };
// Quien va a apuñalar pisa sin ruido, y alcanza a un guardia que camina. Recién descubierto, aún hay un instante para clavar el puñal
const SORPRESA = 1.1, acechando = e => { const g = e.order?.k === 'kill' && who(e.order.t); return !!g && g.st !== 'alert'; };
function pisadas(e, r) { FX.push({ k: 'ring', x: e.x, y: e.y, z: e.z, r, d: e.run ? .8 : .7, c: 2, o: e.run ? .5 : .42 }); desvela(e.x, e.y, r * 1.1); if (!S.preso) for (const g of S.guards) if (awake(g) && g.st !== 'alert' && dist(g, e) < r * g.oido / 5) { g.oye = S.t; suspect(g, e.x, e.y); } }
function suspect(g, x, y) { if (g.ciego && dist(g, jefe()) < g.oido + 1.5) return alarm(g, jefe()); if (g.st === 'search') { g.tx = x; g.ty = y; return; } if (g.st !== 'sus') { hooks.sound('sus'); g.t = .9; g.go = false; } g.st = 'sus'; g.tx = x; g.ty = y; if (g.go) g.path = near(g, x, y); }
function search(g, x, y) { if (!awake(g) || g.st === 'alert') return; g.st = 'search'; g.t = 11; g.tx = x; g.ty = y; g.path = near(g, x, y); g.wt = 0; }
function near(g, x, y) { for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (walk(x + u, y + v)) { const p = findPath(g, x + u, y + v); if (p) return p; } return null; }
function alarm(g, e) { if (g.st === 'alert') return; g.st = 'alert'; g.al = S.t; g.det = 1; g.tgt = e.id; g.tx = e.x; g.ty = e.y; g.shout = .65; g.path = null; g.wt = 0; g.t = 0; g.hit = .5; if (!g.bi && !vienen()) g.av = AVISO; S.stats.alerts++; hooks.sound(g.bi ? 'bicho' : 'alert', g.bi ? g.kind : undefined); hooks.say(g.ciego ? `${g.name} te ha oído` : `¡Alarma! ${g.name} te ha descubierto`, 1); }
function patrol(g) { g.viene = g.fuerte = 0; g.st = 'patrol'; g.path = null; g.li = 0; g.wt = 0; g.tgt = null; }
const barre = g => Math.sin(S.t * 2.3 + g.wp[0].x) * .34;
const turn = (g, a, dt, k = 3) => { g.dir += clamp(ang(a, g.dir), -k * dt, k * dt); };

function stepGuard(g, dt) {
  if (g.caida) return; if (g.tira) return despl(g, dt);
  g.z += (floorOf(g) - g.z) * Math.min(1, dt * 9); g.mov = 0; if (g.act > 0) g.act -= dt; if (g.av > 0 && awake(g)) avisa(g, dt);
  if (g.st === 'yace') { if (S.elves.some(e => e.hp > 0 && !e.cap && dist(e, g) < .7)) desvela(g.x, g.y, .1); return; } if (g.st === 'dead' || g.st === 'off') return; const sp = g.sp || 1; if (g.st === 'alza') return stepAlza(g, dt); if (g.st === 'lidia') return stepLidia(g, dt); if (g.st === 'surge') return surge(g, dt); if (g.pacto && S[g.pacto]) { g.det = 0; if (g.st !== 'patrol') patrol(g); }
  if (g.st === 'stun') { if ((g.t -= dt) <= 0) { g.st = 'sus'; g.t = .6; g.go = false; } return; }
  if (g.st !== 'stun' && ve_muerto(g)) return; let best = null, r = 0; if (!(g.pacto && S[g.pacto])) for (const e of S.elves) { const v = seeRate(g, e); if (v > r) { r = v; best = e; } }
  if (best) { g.det = Math.min(1, g.det + r * dt * (g.st === 'search' ? 1.6 : g.st === 'sus' ? 1.15 : 1)); if (g.det >= 1) alarm(g, best); else if (g.det > .35 && g.st !== 'alert') suspect(g, best.x, best.y); }
  else g.det = Math.max(0, g.det - dt * .35);
  if (g.st !== 'alert' && !g.bi) for (const o of S.guards) if (o.st === 'dead' && !o.found && !o.bi && (g.high ? otea(g, o) : zone(g, o.x, o.y) % 2)) { o.found = true; hooks.sound('alert'); if (g.high) { /* desde lo alto no baja: da la alarma */ S.stats.alerts++; search(g, o.x, o.y); g.vio = { x: o.x, y: o.y }; if (!vienen()) g.av = AVISO; hooks.say(`¡Alarma! ${g.name} ha visto un cuerpo`, 1); continue; } hooks.say(`${g.name} ha encontrado un cuerpo`, 1); cry(g, o.x, o.y); search(g, o.x, o.y); if (!refuerza()) for (const q of campana(o.x, o.y)) { search(q, o.x, o.y); q.t = 16; } }
  switch (g.st) {
    case 'patrol': { const w = g.wp[g.wi]; if (g.latigo && (g.la = (g.la ?? 3) - dt) <= 0) { /* restalla el látigo sobre los que tiran de la carreta */ g.lan = (g.lan || 0) + 1; g.la = 5 + g.lan * 2.7 % 4; gest(g, 'alto'); const d = dist(g, jefe()); if (d < 16) hooks.sound(d < 8 ? 'latigo' : 'latigo2'); }
      if (dist(g, w) > .45) { if (!g.path && !(g.path = findPath(g, w.x, w.y))) { const l = w.look[g.li % w.look.length]; turn(g, l[0] + barre(g), dt, 5); if ((g.wt += dt) > l[1] * .65) { g.wt = 0; g.li++; } break; } follow(g, 1.45 * sp, dt); g.li = 0; g.wt = 0; }
      else { const l = w.look[g.li]; turn(g, l[0] + barre(g), dt, 5); if ((g.wt += dt) > l[1] * .65) { g.wt = 0; if (++g.li >= w.look.length) { g.li = 0; g.wi = (g.wi + 1) % g.wp.length; } } } break; }
    case 'sus':
      if (!g.go) { turn(g, to(g, { x: g.tx, y: g.ty }), dt, 7); if ((g.t -= dt) <= 0) { g.go = true; g.t = 3; g.path = g.high ? null : near(g, g.tx, g.ty); } }
      else if (g.path) follow(g, 1.8 * sp, dt); else { g.dir += Math.sin(g.t * 3.6) * dt * 2.6; if ((g.t -= dt) <= 0) patrol(g); } break;
    case 'search': g.t -= dt; if (g.t <= 0) { patrol(g); break; } if (g.viene) acude(g, dt);
      if (g.high) { turn(g, to(g, { x: g.tx, y: g.ty }) + Math.sin(g.t * 2.4) * .7, dt, 5); break; }
      if (g.path) follow(g, (g.viene ? 3.4 : 2.5) * sp, dt); else { g.dir += Math.sin(g.t * 3.2) * dt * 2.8; if ((g.wt -= dt) <= 0) { g.wt = 1.3; const x = g.tx + (rnd() - .5) * 7, y = g.ty + (rnd() - .5) * 7; if (walk(x, y)) g.path = findPath(g, x, y); } } break;
    case 'alert': { if ((g.el = (g.el || 0) - dt) <= 0) { g.el = .6; if (!rival(g.id)) { const q = elige(g); if (q && q.id !== g.tgt) { g.tgt = q.id; g.path = null; } } } const e = who(g.tgt), v = acecha(g, e) || (e.hp > 0 && dist(g, e) < 1.4 + (g.cu || 0) ? 1 : 0); if (!v && best) { g.tgt = best.id; break; }
      if (g.shout > 0) { turn(g, to(g, { x: g.tx, y: g.ty }), dt, 6); if ((g.shout -= dt) <= 0 && g.bi) cry(g, g.tx, g.ty); break; }
      if (v || (g.caza && !S.armado)) { g.tx = e.x; g.ty = e.y; g.t = 0; } else g.t += dt; g.hit -= dt; if (g.gol > 0 && (g.gol -= dt) <= 0) llega(g, e);
      const up = g.high;
      if (v && (up || (dist(g, e) < 1.15 + (g.cu || 0) && Math.abs(g.z - e.z) < .7))) { g.path = null; turn(g, to(g, e), dt, 7); if (up) { if (g.hit <= 0) { g.hit = 1.8; g.act = .3; FX.push({ k: 'bolt', x: g.x, y: g.y, z: g.z + 1.2, X: e.x, Y: e.y, Z: 1, d: .15, c: 1 }); encaja(e, g, .6, 1, .3); wound(e); } break; } if (rival(g.id)) break; if (!lidDe(e) && !S.preso && (!e.order || e.aux || e.order.k === 'forzar') && (e.aux || !e.path) && !e.drag && !e.dash && !e.eje && !e.coge && !e.salta && !(g.coraza > 0) && !g.inmune && !(g.duro && e.aux && e.id !== 'es')) { if (e.aux || !relevo(e, g)) lucha(e, g); break; } if (g.hit <= 0) ataca(g, e); break; }
      if (!up) { if ((g.wt -= dt) <= 0 || !g.path) { g.wt = .3; g.path = near(g, g.tx, g.ty); } follow(g, 3.9 * sp, dt); }
      if (!v && (g.t > 6 || (!g.path && g.t > .5))) { g.st = 'patrol'; g.det = .3; search(g, g.tx, g.ty); } }
  }
}
function cry(g, x, y) { if (g.bi) { for (const o of S.guards) if (o !== g && o.kind === g.kind && !o.ciego && dist(o, g) < 5) search(o, x, y); return; } FX.push({ k: 'ring', x: g.x, y: g.y, r: 9, d: .8, c: 1 }); hooks.sound('cry'); for (const o of S.guards) if (o !== g && dist(o, g) < 9) search(o, x, y); }
// Lo que se ve desde una atalaya: también lo que hay tras un pretil, salvo en un escondite
const otea = (g, o) => zone(g, o.x, o.y) > 0 && !HID[ix(o.x, o.y)];
// Quien te descubre tarda dos segundos en dar aviso. Si sigue vivo, acuden tres guardias más, y otros dos por cada acompañante: los que haya cerca y, si faltan, la ronda (ronda_, en niveles.js)
const AVISO = 2, ACUDEN = 3, POR_CADA = 2, cuantos = () => ACUDEN + POR_CADA * (S.elves.filter(e => !e.cap).length - 1), vienen = () => S.guards.some(q => q.viene && awake(q));
function avisa(g, dt) {
  const n = Math.ceil(g.av * 1.5); g.av -= dt; if (g.av > 0) { if (Math.ceil(g.av * 1.5) !== n) FX.push({ k: 'ring', x: g.x, y: g.y, z: g.z, r: 3.4 - g.av, d: .6, c: 1, o: .5 }); return; }
  for (const q of S.guards) q.av = 0; const e = g.st !== 'alert' && g.vio || who(g.tgt) || jefe(), x = e.x, y = e.y, N = cuantos(); g.vio = null; FX.push({ k: 'ring', x: g.x, y: g.y, r: 9, d: .8, c: 1 }); hooks.sound('cry'); if (refuerza()) return;
  const L = campana(x, y); if (!L.length) hooks.say('Vienen más guardias', 1);
  for (const q of S.guards.filter(q => q !== g && awake(q) && q.st !== 'alert' && !q.bi && !q.high && !q.duro && !q.inmune && !q.pacto && dist(q, e) < 24).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, 14)) { if (L.length >= N) break; if (!L.includes(q) && near(q, x, y)) L.push(q); }
  if (L.length < N) L.push(...ronda(e, N - L.length)); for (const q of L) { search(q, x, y); q.t = 20; q.viene = q.fuerte = 1; q.vr = .8; }
}
// Van corriendo adonde está quien os ve, y rastrean la zona al llegar
function acude(g, dt) { if ((g.vr -= dt) > 0) return; g.vr = .8; const q = S.guards.find(q => q.st === 'alert' && !q.bi); if (!q) return; g.t = Math.max(g.t, 12); if (hyp(q.tx - g.tx, q.ty - g.ty) > 1.5) { g.tx = q.tx; g.ty = q.ty; g.path = near(g, g.tx, g.ty); } }
// Guardias que llegan de fuera: aparecen donde no los ves, a unos pasos por los que se puede llegar hasta ti
function ronda(e, n) {
  const R = S.guards.filter(q => q.reserva === 'ronda' && (q.st === 'off' || q.st === 'dead' && S.t - (q.td || 0) > 20 && dist(q, e) > 11 && !S.elves.some(a => a.drag === q.id))).sort((a, b) => (a.st === 'dead') - (b.st === 'dead')).slice(0, n); if (!R.length) return R;
  const j = jefe(), s = ix(e.x, e.y), d = new Int16Array(W * H).fill(-1), Q = [s], C = []; if (!free(s)) return []; d[s] = 0; for (let k = 0; k < Q.length; k++) { const c = Q[k], cx = c % W; if (d[c] >= 6) { const x = cx + WX + .5, y = (c / W | 0) + .5; if (hyp(x - e.x, y - e.y) > 4.5 && !HID[c] && !STA[c] && !clear(e.x, e.y, x, y, true) && (e === j || hyp(x - j.x, y - j.y) > 4.5 && !clear(j.x, j.y, x, y, true))) C.push([d[c] < 12 ? 60 - d[c] : Math.abs(d[c] - 17), x, y]); } if (d[c] > 34) continue; for (const n of [c - W, c + W, cx ? c - 1 : -1, cx < W - 1 ? c + 1 : -1]) if (n >= 0 && n < W * H && d[n] < 0 && free(n) && salto(n, c)) { d[n] = d[c] + 1; Q.push(n); } }
  C.sort((a, b) => a[0] - b[0]); const F = []; for (const [, x, y] of C) { if (F.length >= R.length) break; if (F.every(p => hyp(p[0] - x, p[1] - y) > .9) && !S.guards.some(q => awake(q) && hyp(q.x - x, q.y - y) < .9) && (F.length || near({ x, y }, e.x, e.y))) F.push([x, y]); }
  return R.slice(0, F.length).map((q, i) => { const [x, y] = F[i], a = Math.atan2(e.y - y, e.x - x); return Object.assign(q, { x, y, z: FL[ix(x, y)], dir: a, st: 'patrol', det: 0, path: null, li: 0, wi: 0, wt: 0, found: false, fall: 0, av: 0, ges: undefined, imp: undefined, wp: [{ x, y, look: [[a, 2.2], [a + 1.4, 1.6]] }, { x: Math.floor(e.x) + .5, y: Math.floor(e.y) + .5, look: [[a + Math.PI, 2], [a - 1.4, 1.8]] }] }); });
}
// Si te descubren sin armas en la mazmorra, el resto de la guardia va a por ti y no te pierde
function refuerza() { const e = jefe(); if (S.ref || S.armado || !NIV.dentro?.(e.x, e.y)) return false; const L = S.guards.filter(g => g.st === 'off' && g.reserva === 'den'); if (!L.length) return false; S.ref = true; hooks.sound('bell'); hooks.say('Vienen más guardias', 1); for (const g of L) Object.assign(g, { st: 'alert', caza: true, fuerte: 1, det: 1, tgt: e.id, tx: e.x, ty: e.y, shout: 0, path: null, wt: 0, t: 0, hit: .5 }); return true; }
// La campana de alarma llama a la reserva una sola vez, si nadie ha cortado la cuerda
function campana(x, y) { const c = S.cosas.find(q => q.id === 'campana'); if (!c || c.hecho || S.sono || NIV.dentro?.(x, y)) return []; S.sono = true; hooks.sound('bell'); hooks.say('Suena la campana: llegan refuerzos', 1); FX.push({ k: 'ring', x: c.x, y: c.y, r: 14, d: 1.4, c: 1 }); const L = S.guards.filter(g => g.st === 'off' && g.reserva === true); for (const g of L) g.st = 'patrol'; return L; }
// ---------- Lucha cuerpo a cuerpo ----------
// Cada cual ataca por turnos: los golpes se paran o se esquivan hasta que uno entra. S.lid: quién lucha con quién
const LID = { paso: .86, he: .36, gu: .42 }, gest = (a, k) => { if (a.bi) { if (k === 'tajo' || k === 'alto' || k === 'reves') a.act = .4; return; } a.ges = { k, n: S.gn = (S.gn || 0) + 1 }; }, conArma = () => !!S.armado;
// Cada héroe varía sus golpes y nunca repite el último
const GOLPES = {
  es: { duelo: ['tajo', 'reves', 'giro', 'mandoble', 'molino', 'fondo', 'patada'], fin: ['remate', 'finMolino', 'finGiro'], mata: ['ejecuta', 'ejDoble', 'ejFondo', 'ejMolino'] },
  la: { duelo: ['gancho', 'ganchoZ', 'alza', 'bajaZ', 'aspa', 'patada', 'giro'], fin: ['remate', 'finPunzadas', 'finDerriba'], mata: ['ejecuta', 'ejPunzadas', 'ejAspa', 'ejDerriba', 'ejFondo'], lanza: ['lanza1', 'lanza2', 'lanza3'] },
  al: { duelo: ['tajo', 'reves', 'patada', 'gancho'], fin: ['remate', 'finPunzadas'], mata: ['ejecuta', 'ejPunzadas'] },
  ni: { duelo: ['tajo', 'reves', 'fondo', 'ganchoZ'], fin: ['remate', 'finPunzadas'], mata: ['ejecuta', 'ejFondo'] },
  as: { duelo: ['aspa', 'gancho', 'bajaZ', 'giro', 'alza', 'patada'], fin: ['finPunzadas', 'finDerriba', 'finGiro'], mata: ['ejPunzadas', 'ejAspa', 'ejDerriba', 'ejecuta'] },
  otros: { duelo: ['tajo', 'reves', 'giro'], fin: ['remate'], mata: ['ejecuta'], lanza: ['lanza1'] }
};
function golpe_(e, c) { let L = GOLPES[e.id]?.[c] || GOLPES.otros[c]; if (!S.armado) L = c === 'mata' && !S.preso ? ['ejecuta', 'ejDoble', 'ejFondo'] : GOLPES.otros[c]; const k = c + 'U', M = L.length > 1 ? L.filter(n => n !== e[k]) : L, n = M[Math.floor((Math.sin((S.gn || 0) * 12.9898 + S.t * 7.13) * 43758.5453 % 1 + 1) % 1 * M.length)]; e[k] = n; gest(e, n); }
function choca(a, b, fuerte) { FX.push({ k: 'chispas', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: Math.max(a.z, b.z) + 1.3, suelo: Math.min(a.z, b.z) + .03 }); hooks.sound('choque'); hooks.golpe?.(fuerte ? .7 : .45); const l = dist(a, b); encaja(b, a, fuerte ? .55 : .4, 0, l < 2.5 ? .4 : 0); if (l < 2.5) encaja(a, b, .3, 0, 0); }
// Encajar un golpe: el cuerpo se va con él (animar.js) y los pies ceden terreno. de: quién pega; f: fuerza; z: 1 cabeza, 2 vientre, 3 lo desequilibra, 0 solo la sacudida; cede: cuánto lo echa atrás a la vista, sin mover su sitio en el juego
function encaja(v, de, f, z = 0, cede = f) { if (!v?.id) return; const a = to(de, v), q = v.duro || v.inmune ? .5 : 1; v.imp = { a, f: f * q, z, d: v.inmune || v.high || v.atado ? 0 : .34 * cede * q, t: S.t, n: S.gi = (S.gi || 0) + 1 }; if (z) { gest(v, 'duele' + z); if (v.kind && S.guards.includes(v)) hooks.queja?.(v, 'duele'); } }
function corta(a, b) { FX.push({ k: 'chispas', x: b.x, y: b.y, z: b.z + 1.15, n: 16, a: to(a, b), abre: 1.6, col: '#c9b6ff', s: .06, r: .7, suelo: b.z + .03 }); }
function lucha(e, g) { if (lidDe(e)) return; suelta(g.id); e.nl = (e.nl || 0) + 1; const L = { g: g.id, t: 0, n: 0, hp: g.duro || (g.fuerte ? 5 : conArma() ? 2 : 3), leve: e.aux && e.nl % 2 === 1 && !g.fuerte }; if (e.aux) e.duo = L; else S.lid = L; if (e.order?.k !== 'forzar') e.order = null; e.path = null; e.run = false; g.path = null; g.gol = 0; noise(e.x, e.y, 7.5); }
function stepLid(dt) { const L = S.lid; if (L && !asalto(L, jefe(), dt) && S.lid === L) S.lid = null; for (const e of S.elves) { const d = e.duo; if (d && (!e.aux || !asalto(d, e, dt)) && e.duo === d) e.duo = null; } }
// Un paso del duelo de e. Los acompañantes no sacuden la cámara y salen ilesos de uno de cada dos
function asalto(L, e, dt) {
  const g = who(L.g), D = dist(e, g), cam = (f, r) => { if (!e.aux) hooks.golpe?.(f, r); }; if (g.st !== 'alert' || e.hp <= 0 || D > 2 + (g.cu || 0) || (e.order && e.order.k !== 'forzar') || (e.path && !e.aux) || e.drag || e.dash) return false;
  e.dir += ang(to(e, g), e.dir) * Math.min(1, dt * 12); turn(g, to(g, e), dt, 9); const k = clamp((D - 1.02 - (g.cu || 0)) * dt * 5, -.03, .03), x = e.x + (g.x - e.x) / (D || 1) * k, y = e.y + (g.y - e.y) / (D || 1) * k; if (walk(x, y)) { e.x = x; e.y = y; }
  const mio = L.n % 2 === 0, v = L.n >> 1, hiere = !L.leve && (g.duro ? v % 4 === 1 : g.fuerte ? v % 3 !== 0 : v % 2 === 1), fin = mio && v > 0 && L.hp <= 1, im = fin ? .5 : mio ? LID.he : LID.gu;
  if (!L.t) { L.ya = false; if (mio) { golpe_(e, fin ? 'fin' : 'duelo'); if (!v) gest(g, 'para'); } else { gest(g, v % 2 ? 'alto' : v ? 'reves' : 'tajo'); if (!hiere) gest(e, conArma() ? (v % 4 ? 'para2' : 'para1') : 'esquiva'); } hooks.sound('silba'); }
  L.t += dt; if (!L.ya && L.t >= im) { L.ya = true;
    if (mio) { if (!v) choca(e, g); else { L.hp--; corta(e, g); if (L.hp <= 0) { suelta(g.id); e.act = .2; kill(g, e); cam(1); return false; } encaja(g, e, [.9, .8, 1.1][v % 3], v % 3 + 1); hooks.sound('tajo'); cam(.6); } }
    else if (!hiere) { if (conArma()) choca(g, e, 1); else hooks.sound('silba'); } else { encaja(e, g, g.duro ? 1.15 : .9, g.duro ? 3 : (v >> 1) % 3 + 1); corta(g, e); wound(e); } }
  if (L.t >= LID.paso) { L.t = 0; L.n++; } return true;
}
// Golpe de un guardia que no está en el duelo: uno se para, el siguiente entra
function ataca(g, e) { g.hit = g.fuerte ? 1.15 : 1.5; g.gol = LID.gu; g.ng = (g.ng || 0) + 1; e.nd = (e.nd || 0) + 1; e.def = (g.fuerte ? e.nd % 3 === 1 : e.aux ? e.nd % 3 !== 0 : e.nd % 2 === 1) && (e.aux || !e.run) && !e.drag; gest(g, ['tajo', 'alto', 'reves'][g.ng % 3]); if (e.def && !lidDe(e)) gest(e, conArma() ? (e.nd % 4 === 1 ? 'para1' : 'para2') : 'esquiva'); hooks.sound('silba'); }
function llega(g, e) { if (dist(g, e) > 1.55 + (g.cu || 0) || e.hp <= 0) return; if (e.def) { if (conArma()) choca(g, e, 1); return; } encaja(e, g, .85, lidDe(e) ? 0 : g.ng % 3 + 1, lidDe(e) ? 0 : .8); corta(g, e); wound(e); }
// Ataque por sorpresa: agarra, hiere y remata
function ejecuta(e, dt) {
  const L = e.eje, g = who(L.g), D = dist(e, g); L.t += dt; e.dir += ang(to(e, g), e.dir) * Math.min(1, dt * 16); if (D > .82 + (g.cu || 0) && !S.preso) { const k = Math.min(D - .82 - (g.cu || 0), dt * 4), x = e.x + (g.x - e.x) / D * k, y = e.y + (g.y - e.y) / D * k; if (walk(x, y)) { e.x = x; e.y = y; } }
  if (!L.a && L.t >= .29) { L.a = 1; encaja(g, e, .6, 2, 0); corta(e, g); hooks.sound('tajo'); hooks.golpe?.(.6); } if (L.t >= .56) { e.eje = null; corta(e, g); kill(g, e); hooks.golpe?.(1); if (e.cola) { const o = e.cola; e.cola = null; order(e, o); } }
}
function wound(e) { e.hp--; e.hurt = .4; e.ult = S.t; if (e.aux) { hooks.sound('hurt', e.id === 'la' ? 'F' : ''); if (e.hp <= 0) cae_grupo(e); return; } hooks.golpe?.(.8, 1); hooks.sound('hurt', e.id === 'la' ? 'F' : ''); if (e.hp <= 0) { S.mode = 'lose'; S.why = e.name; hooks.sound('lose'); } }
// Quien muere en lo alto cae hacia delante: se vence sobre la baranda y va a parar al suelo, al hueco libre más cercano a donde miraba
function desploma(g) {
  /* derecho contra una baranda, la que le quede más de frente (y, a igualdad, la más cercana): en diagonal se quedaría en la esquina */
  const T = g.tab || [g.x - 1, g.y - 1, g.x + 1, g.y + 1], borde = a => Math.abs(Math.cos(a)) > .5 ? (Math.cos(a) > 0 ? T[2] - g.x : g.x - T[0]) : Math.sin(a) > 0 ? T[3] - g.y : g.y - T[1];
  for (const a of [0, 1.5708, 3.1416, -1.5708].sort((p, q) => Math.abs(ang(p, g.dir)) + borde(p) * .5 - Math.abs(ang(q, g.dir)) - borde(q) * .5)) for (const e of [.8, 1.2, 1.6]) { const d = borde(a) + e, x = g.x + Math.cos(a) * d, y = g.y + Math.sin(a) * d; if (!walk(x, y) || !walk(x + .3, y) || !walk(x - .3, y) || !walk(x, y + .3) || !walk(x, y - .3)) continue; g.tira = { x, y, a, x0: g.x, y0: g.y, h: floorOf(g), b: borde(a), t: 0 }; g.fall = a; return; }
}
const TIRA = { va: .34, dura: .62 };
function despl(g, dt) {
  const q = g.tira, k = clamp((q.t += dt) - TIRA.va, 0, TIRA.dura) / TIRA.dura, s = FL[ix(q.x, q.y)]; g.mov = 0; turn(g, q.a, dt * 9); g.x = q.x0 + (q.x - q.x0) * k; g.y = q.y0 + (q.y - q.y0) * k; g.z = q.h + (s - q.h) * k * k;
  if (k >= 1) { delete g.tira; delete g.alt; g.high = false; g.z = s; hooks.sound('cuerpo'); FX.push({ k: 'chispas', x: g.x, y: g.y, z: s + .1, n: 5, suelo: s }); }
}
function kill(g, e) { if (g.rinde) return seRinde(g); if (g.av > 0) { g.av = 0; g.vio = null; if (!S.guards.some(q => q.av > 0)) hooks.say('Nadie lo ha oído'); } g.td = S.t; g.st = 'dead'; g.path = null; g.z = Math.max(g.z, floorOf(g)); g.det = 0; g.found = false; g.fall = e ? to(e, g) : g.dir; S.stats.kills++; const ll = g.llave === true ? 'llave' : g.llave; if (ll && !S[ll]) { S[ll] = true; hooks.sound('key'); hooks.say(g.conLlave || NIV.conLlave || 'Tienes la llave'); } hooks.sound('kill'); hooks.queja?.(g, 'muere'); if (g.high && g.alt !== undefined) desploma(g); }

// ---------- Órdenes: {k:'move'|'kill'|'drag'|'chain'|'dagger'|'humo'|'swap'} ----------
function order(e, o) { if (ascLleva(e)) return; if (e.eje || e.coge) { e.cola = o; return; } if (e.hp <= 0 || e.dash || e.salta) return; if (o.k === 'use') { const c = who(o.t), l = experto(c); if (!c.hecho && l && l !== e && (!c.pide || S[c.pide])) return pideA(l, c); if (c.lejos && !c.hecho) return usar(e, c); } if (o.k in SKILLS && e[relojDe(e, o.k)] > 0 || o.k === 'dagger' && !S.armado) return; if (e.drag && o.k !== 'move') e.drag = null; e.order = o; e.path = null; e.rp = 0; e.run = !!o.run && !e.drag && !(S.sigilo && !e.aux); if (o.k === 'move') e.path = findPath(e, o.x, o.y); if (o.k === 'move' && !e.path) { e.order = null; hooks.say('Por ahí no se puede pasar'); } }
// Cerraduras, cargas y tiros son cosa de quien sabe: hay que elegirlo y mandárselo. El héroe no lo hace por su cuenta
const experto = c => c.forzar ? who(c.forzar === true ? 'la' : c.forzar) : null;
function pideA(l, c) { if (l.cap) return hooks.say(c.no || 'Hace falta quien sepa de esto'); if (l.hp <= 0) return hooks.say(`${l.name} no puede ahora`, 1); S.pide = { id: l.id, t: S.t }; hooks.say(`Díselo a ${l.name}: toca su retrato y luego la mano`); }
const reach = (a, b, r) => dist(a, b) <= r && clear(a.x, a.y, b.x, b.y, true) > 0;
function ready(e, o) {
  if (o.k === 'humo' || o.k === 'paso') return reach(e, o, SKILLS[o.k].r); if (o.k === 'alza') return reach(e, who(o.t), SKILLS.alza.r); if (o.k === 'sombra') return reach(e, who(o.t), SKILLS.sombra.r); if (o.k === 'trampa') return dist(e, o) < .4;
  if (o.k === 'swap') return reach(e, who(o.a), SKILLS.swap.r) && reach(e, who(o.b), SKILLS.swap.r);
  const g = who(o.t); if (o.k === 'use') return dist(e, g) < .45; if (o.k === 'dagger' || o.k === 'hueso') return reach(e, g, SKILLS[o.k].r) && Math.abs(floorOf(g) - floorOf(e)) < 2.8;
  if (Math.abs(floorOf(g) - floorOf(e)) > .6) return false; return o.k === 'chain' ? reach(e, g, SKILLS.chain.r) && !entreRejas(e, g) : dist(e, g) < (o.k === 'kill' ? 1.25 + (g.cu || 0) : 1);
}
const ASIR = 1.15; // segundos que tarda en agacharse, coger el cuerpo y levantarlo
function perform(e, o) {
  e.order = null; e.path = null; if (o.k in SKILLS) (S.usadas ||= {})[o.k] = 1;
  if (o.k === 'use') { const c = who(o.t), directo = c.hecho || (c.pide && !S[c.pide]) || c.forzar; e.dir = c.dir ?? e.dir; if (directo) return usar(e, c); const k = c.z < 1 ? 'recoge' : 'acciona'; e.coge = { t: c.id, n: 0, k, d: k === 'recoge' ? 1.1 : .75 }; gest(e, k); return; }
  if (o.k === 'trampa') { e[relojDe(e, 'trampa')] = SKILLS.trampa.cd; const p = { x: e.x + Math.cos(e.dir) * .45, y: e.y + Math.sin(e.dir) * .45 }; if (!walk(p.x, p.y)) Object.assign(p, { x: e.x, y: e.y }); e.coge = { mina: p, n: 0, k: 'recoge', d: 1 }; gest(e, 'recoge'); return; }
  if (o.k === 'paso') return aSombra(e, o); if (o.k === 'alza') return levanta(e, who(o.t)); if (o.k === 'sombra') return who(o.t).inmune || who(o.t).duro || prevenido(who(o.t)) || who(o.t).coraza > 0 ? void aguanta(e, who(o.t), 'sombra') : aSombra(e, o);
  e.act = .35;
  if (o.k === 'humo') { e[relojDe(e, 'humo')] = SKILLS.humo.cd; e.dir = to(e, o); S.humos.push({ x: o.x, y: o.y, X: e.x, Y: e.y, Z: e.z + 1.2, r: HUMO.r, d: HUMO.d, t: -HUMO.vuela }); hooks.sound('throw'); return; }
  const g = who(o.t);
  if (o.k === 'drag') { e.act = 0; e.drag = g.id; e.asir = 0; e.run = false; return; }
  if (o.k === 'swap') { e.cd = SKILLS.swap.cd; const a = who(o.a), b = who(o.b); [a.x, b.x] = [b.x, a.x]; [a.y, b.y] = [b.y, a.y]; [a.z, b.z] = [b.z, a.z]; hooks.sound('swap');
    for (const q of [a, b]) { FX.push({ k: 'beam', x: q.x, y: q.y, z: q.z, d: .6 }); q.path = null; if (q.elf) { q.drag = null; if (q.order?.k === 'move') order(q, q.order); } else if (q.st !== 'dead') { q.st = 'stun'; q.t = 1.6; q.det = 0; q.tx = e.x; q.ty = e.y; } } return; }
  if (g.st === 'dead') return; if (aguanta(e, g, o.k)) return;
  if (o.k === 'dagger') { e.cd = SKILLS.dagger.cd; e.dir = to(e, g); golpe_(e, 'lanza'); FX.push({ k: 'bolt', x: e.x, y: e.y, z: e.z + 1.2, X: g.x, Y: g.y, Z: g.z + 1.1, d: .14, c: 0 }); hooks.sound('throw'); kill(g, e); return; }
  if (o.k === 'chain') { e.cd = SKILLS.chain.cd; const L = [g]; while (L.length < SKILLS.chain.max) { const u = L[L.length - 1], n = S.guards.filter(q => !L.includes(q) && vivo_(q) && !q.duro && !q.inmune && !prevenido(q) && !(q.coraza > 0) && q.alt === undefined && dist(q, u) < SKILLS.chain.salto && Math.abs(floorOf(q) - floorOf(e)) < .6 && clear(u.x, u.y, q.x, q.y, true) && !entreRejas(u, q)).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (!n) break; L.push(n); } hooks.sound('dash'); e.dash = L.map(q => q.id); for (const q of L) if (awake(q)) { q.st = 'stun'; q.t = 1.6; q.path = null; q.det = 0; } return; } /* no les da tiempo a reaccionar */
  
  if (g.st === 'alert' && Math.abs(ang(to(g, e), g.dir)) < 1.2 && (g.fuerte || S.t - (g.al ?? -9) > SORPRESA)) { if (S.preso) hooks.say(`${g.name} te está viendo: espera`, 1); else lucha(e, g); return; }
  if (o.k === 'hueso') { e.cd = SKILLS.hueso.cd; e.dir = to(e, g); }
  e.act = 0; e.eje = { g: g.id, t: 0 }; golpe_(e, 'mata'); g.st = 'stun'; g.t = 1.4; g.path = null; g.det = 0; hooks.sound('silba');
}
// La cimitarra no pasa entre los barrotes
function entreRejas(a, b) { const n = Math.ceil(dist(a, b) / .1); for (let k = 1; k < n; k++) if (cerrada(ix(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n))) return true; return false; }
// Agacharse a por algo, o alargar la mano a una cerradura o una palanca: a mitad del gesto pasa lo que tenga que pasar
function coger(e, dt) { const L = e.coge, c = L.mina ? L : who(L.t); L.n += dt; e.dir += ang(c.dir ?? e.dir, e.dir) * Math.min(1, dt * 12); if (!L.a && L.n >= L.d * .5) { L.a = 1; if (L.mina) { S.minas.push({ x: L.mina.x, y: L.mina.y, t: 0 }); if (S.minas.length > MINA.max) S.minas.shift(); hooks.sound('mina'); } else usar(e, c); } if (L.n >= L.d) { e.coge = null; if (e.cola) { const o = e.cola; e.cola = null; order(e, o); } } }
// Cosas del escenario que se tocan: rejas, tornos y la cuerda de la campana
function usar(e, c) {
  e.dir = c.dir ?? e.dir; if (c.hecho) return; if (c.muerto) return hooks.say(S.con_ni ? 'Orzeth: «Necesito un cuerpo para abrirla»' : 'La losa no cede. Solo obedece a los muertos'); if (c.pide && !S[c.pide]) return hooks.say(c.no);
  if (c.asc) return ascensor(e, c); if (c.forzar) { const l = experto(c); if (l !== e) return pideA(l, c); if (l.order?.t !== c.id || l.order.k !== 'forzar') { l.order = { k: 'forzar', t: c.id, n: c.va ?? c.tarda ?? 1 }; /* si lo dejó a medias, sigue donde estaba */ l.path = null; l.rp = 0; hooks.say(c.tarea || (c.lejos ? 'Nyra apunta' : 'Nyra se pone con la cerradura')); } return; } hecho(e, c);
}
function hecho(e, c) {
  c.hecho = true; if (c.mecha) { S.mechas.push({ t: c.mecha, x: c.boom[0], y: c.boom[1], r: c.boom[2], reja: c.reja, dice: c.luego }); hooks.sound('mecha'); return hooks.say(c.dice || 'Malvek: «¡Atrás!»'); } if (c.estalla) { if (c.reja) S.rejas[c.reja] = true; explota(c.x, c.y, c.estalla); return c.dice && hooks.say(c.dice); }
  if (c.reja) { S.rejas[c.reja] = true; hooks.sound(c.suena || 'free', c.reja); if (c.id === 'celda') S.preso = false; } else hooks.sound(c.suena || 'cuerda'); if (c.libera) { who(c.libera).cap = false; if (c.libera === 'al') S.malvek = true; else if (c.libera === 'la') S.libre = true; else S['con_' + c.libera] = true; } if (c.chispas) for (let i = 0; i < 3; i++) FX.push({ k: 'chispas', x: c.chispas[0] + (i - 1) * .5, y: c.chispas[1], z: c.chispas[2], n: 18, suelo: floorOf(e) + .03 }); if (c.da) { const h = S.elves[0]; S[c.da] = true; if (c.da === 'hueso') { h.cd = 0; h.skill = 'hueso'; } else if (c.da === 'armado') { h.cd = 0; h.skill = 'chain'; h.hp = 3; FX.push({ k: 'beam', x: h.x, y: h.y, z: h.z, d: .6 }); } } if (c.dial) habla(c.dial, c.daDial, c.en); else if (c.dice) hooks.say(c.dice); if (c.ruido) noise(e.x, e.y, c.ruido);
}
// Forzar una cerradura lleva su tiempo, de rodillas ante ella. d: distancia
function forzar(e, o, dt) {
  const g = who(o.t); if (g.hecho) { e.order = e.path = null; return; }
  if (g.lejos) { if (reach(e, g, g.lejos)) { e.path = e.order = null; e.dir = to(e, g); e.act = .35; FX.push({ k: 'bolt', x: e.x, y: e.y, z: e.z + 1.2, X: g.x, Y: g.y, Z: floorOf(e) + g.z, d: .16, c: 0 }); hooks.sound('throw'); return hecho(e, g); } if ((e.rp -= dt) <= 0 || !e.path) { e.rp = .5; const p = g.desde && reach({ x: g.desde[0], y: g.desde[1] }, g, g.lejos) ? g.desde : [g.x, g.y]; e.path = near(e, p[0], p[1]); if (!e.path) { e.order = null; return; } } e.run = !S.sigilo; follow(e, S.sigilo ? 2.3 : 3.4, dt); return; }
  if (g.jaleo && !g.ya && dist(e, g) < 1.1) { g.ya = 1; /* una sola vez, y cuando empiezan los golpes */ for (const q of S.guards) if (g.jaleo.includes(q.id)) { if (q.st === 'off') q.st = 'patrol'; search(q, jefe().x, jefe().y); q.t = 22; q.viene = 1; q.vr = .8; } /* ellos son el refuerzo */ hooks.say(g.avisa || 'Vienen', 1); hooks.sound('cry'); }
  if (dist(e, g) >= 1.1) { if ((e.rp -= dt) <= 0 || !e.path) { e.rp = .4; e.path = near(e, g.x, g.y); if (!e.path) { e.order = null; return; } } e.run = dist(e, g) > 3 && !S.sigilo; follow(e, e.run ? 4.6 : 2.3, dt); return; }
  e.path = null; e.dir += ang(g.dir, e.dir) * Math.min(1, dt * 8); if (o.n > .3 && o.n - dt <= .3) hooks.sound('key'); if ((g.va = o.n -= dt) > 0) { if ((e.tg = (e.tg || 0) - dt) <= 0) { e.tg = .9; gest(e, g.gesto || 'hurga'); } return; }
  if (g.da && !g.suelto && dist(S.elves[0], g) > 2.8) return; e.order = null; e.tg = 0; hecho(e, g);
}
// Quien va de acompañante sigue los pasos del héroe y nadie lo ve
function sigue(e, dt) {
  e.z += (floorOf(e) - e.z) * Math.min(1, dt * 9); e.mov = 0; e.run = false; e.guar = false; if (e.cap) return; const h = jefe(), d = dist(e, h);
  if (e.hp <= 0) { if (S.t - e.ult > 4 && !S.guards.some(g => g.st === 'alert' || g.viene && awake(g))) { e.hp = 1; e.sube = 1.6; e.ult = S.t; } return; } if (e.sube > 0) { e.sube -= dt; return; } e.sig = S.sigilo ? 1 : 0; for (const k of ['cd', 'cd2', 'act', 'hurt', 'gv']) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt);
  e.guar = S.guards.some(g => g.st === 'alert' && !g.high && dist(g, e) < 3.4); if (defiende(e, dt)) return;
  // Encargos: lanzar la daga o forzar una cerradura
  const o = e.order; if (o?.k === 'forzar') return forzar(e, o, dt); if (o) { const g = enSuelo(o.k) ? o : who(o.t);
    if (g.st === 'dead' || g.hecho) { e.order = e.path = null; } else if (ready(e, o)) { e.path = null; return perform(e, o); }
    else { if ((e.rp -= dt) <= 0 || !e.path) { e.rp = .4; e.path = near(e, g.x, g.y); if (!e.path) { e.order = null; return; } } e.run = dist(e, g) > 3; follow(e, e.run ? 4.6 : 2.3, dt); return; } }
  // Guía: va delante hasta el sitio y espera si te quedas atrás
  const G = S.guia && !S[NIV.guia?.fin] && e.id === NIV.guia?.id && NIV.guia; if (G) { if (d > 6.5) e.pierde = 1; else if (d < 3) e.pierde = 0;
    if (!e.pierde) { const q = dist(e, G); if (q < .5 || d > 4.4) { e.path = null; e.dir += ang(to(e, h), e.dir) * Math.min(1, dt * 6); return; } if ((e.rp = (e.rp || 0) - dt) <= 0 || !e.path) { e.rp = .5; e.path = findPath(e, G.x, G.y); } if (e.path) { e.run = h.run && h.mov > 0; follow(e, e.run ? 4.6 : S.sigilo ? 1.35 : 2.3, dt); } return; } }
  if (aborda(e, dt)) return;
  // En fila: el segundo acompañante deja sitio al primero, y ninguno pisa a otro
  const lejos = S.elves.filter(q => q.aux && !q.cap).indexOf(e) * .85; if ((e.rp = (e.rp || 0) - dt) <= 0) { e.rp = .35; e.path = d > 1.7 + lejos ? findPath(e, h.x, h.y) : null; } if (e.path && d > 1.3 + lejos) { e.run = d > 4.5 + lejos || (h.run && h.mov > 0 && d > 2 + lejos); follow(e, e.run ? 4.6 : S.sigilo ? 1.35 : 2.3, dt); }
  if (lejos && !ascLleva(e)) for (const q of S.elves) { if (q === e || q.cap) continue; const D = dist(e, q); if (D < .75) { const k = Math.min(.75 - D, dt * 1.6), a = D > .01 ? to(q, e) : 1, x = e.x + Math.cos(a) * k, y = e.y + Math.sin(a) * k; if (walk(x, y) && Math.abs(FL[ix(x, y)] - FL[ix(e.x, e.y)]) < .1) { e.x = x; e.y = y; } } }
}
function stepElf(e, dt) {
  if (e.aux) return sigue(e, dt);
  e.z += (floorOf(e) - e.z) * Math.min(1, dt * 9); e.mov = 0; if (e.hp <= 0) return;
  for (const k of ['cd', 'cd2', 'act', 'hurt', 'gv']) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt);
  e.guar = S.guards.some(g => g.st === 'alert' && !g.high && dist(g, e) < 3.4); if (e.eje) return ejecuta(e, dt); if (e.coge) return coger(e, dt); if (e.order?.k === 'forzar') { if (!S.lid) forzar(e, e.order, dt); return; }
  if (e.salta) return stepSombra(e, dt);
  if (e.dash) { if (e.gv > .12) return; /* un giro completo antes del siguiente salto */ const g = who(e.dash[0]), d = dist(e, g), l = 24 * dt; e.dir = to(e, g); if ((e.po = (e.po || 0) - dt) <= 0) { e.po = .05; FX.push({ k: 'polvo', x: e.x, y: e.y, z: e.z, n: 2 }); }
    if (d - .55 > l) { e.x += (g.x - e.x) / d * l; e.y += (g.y - e.y) / d * l; } else { const s = Math.max(0, d - .55); const nx = e.x + (g.x - e.x) / (d || 1) * s, ny = e.y + (g.y - e.y) / (d || 1) * s; if (walk(nx, ny)) { e.x = nx; e.y = ny; } if (g.st !== 'dead') { corta(e, g); kill(g, e); hooks.golpe?.(.35); rompe(g.x, g.y, 1.5, 6); } e.act = .3; e.gv = .34; e.nz = (e.nz || 0) % 3 + 1; gest(e, 'danza' + e.nz); if (e.dash.length > 1) hooks.sound('dash'); e.dash.shift(); if (!e.dash.length) { e.dash = null; if (!walk(e.x, e.y)) { const p = { x: Math.floor(g.x) + .5, y: (g.y | 0) + .5 }; e.x = p.x; e.y = p.y; } } } return; }
  if (e.drag && (e.asir ?? 9) < ASIR) { /* se agacha, lo coge y tira: hasta entonces no camina */ const g = who(e.drag), a = e.asir; e.asir += dt; e.dir += ang(to(e, g), e.dir) * Math.min(1, dt * 9); e.sig = 0; g.found = false; if (a < .5 && e.asir >= .5) hooks.sound('agarra'); if (a > .62 && dist(e, g) < 1.3) { /* un paso atrás para tensarlo */ const l = .95 * dt, x = e.x - Math.cos(e.dir) * l, y = e.y - Math.sin(e.dir) * l; if (walk(x, y)) { e.x = x; e.y = y; e.mov = .95; e.ph = (e.ph || 0) + l; } } return; }
  const o = e.order, sp = e.drag ? 1.3 : e.run ? 4.4 : acechando(e) ? (S.sigilo ? 2.1 : 2.5) : S.sigilo ? 1.15 : 2.3; e.sig = S.sigilo ? 1 : 0;
  if (o && o.k !== 'move') {
    if (o.t && o.k !== 'drag' && o.k !== 'alza' && who(o.t).st === 'dead' || o.k === 'alza' && !alzable(who(o.t))) { e.order = null; e.path = null; }
    else if (ready(e, o)) perform(e, o);
    else { const g = enSuelo(o.k) ? o : who(o.k === 'swap' ? (reach(e, who(o.a), SKILLS.swap.r) ? o.b : o.a) : o.t); if ((e.rp -= dt) <= 0 || !e.path) { e.rp = .3; e.path = near(e, g.x, g.y) || (S.preso ? null : tiro(e, g, o.k)); if (S.preso && !e.path) { const c = NIV.calabozo; e.path = findPath(e, clamp(g.x, c[0], c[1]), c[2]); if (!e.path || (e.path.length === 1 && dist(e, e.path[0]) < .05)) e.path = null; e.dir += ang(to(e, g), e.dir) * .3; if (o.k !== 'chain' && o.k !== 'hueso') { hooks.say('La reja está cerrada'); e.order = null; } } else if (!e.path || (e.path.length === 1 && dist(e, e.path[0]) < .05)) { hooks.say(`${e.name} no llega hasta ahí`); e.order = null; e.path = null; } } if (e.path) follow(e, sp, dt); }
  } else if (e.path && follow(e, sp, dt)) { e.order = null; e.run = false; }
  if (e.mov) S.andado = true; /* la primera señal espera a que se mueva */
  if (e.mov && !e.drag && !S.sigilo && !acechando(e) && (e.nt -= dt) <= 0) { e.nt = e.run ? .38 : .62; pisadas(e, e.run ? RUIDO.corre : RUIDO.anda); if (e.run) { hooks.sound('step'); FX.push({ k: 'polvo', x: e.x, y: e.y, z: e.z }); } }
  if (e.drag) { const g = who(e.drag), d = dist(e, g); if (d > 1.3) { g.x += (e.x - g.x) / d * (d - 1.3); g.y += (e.y - g.y) / d * (d - 1.3); } e.dir = to(e, g); /* camina de espaldas, mirando el cuerpo */ g.found = false; }
}
// Conversación: una frase tras otra con el tiempo parado. da: lo que queda dicho al acabar
function habla(L, da, en) { S.dial = { L, i: 0, t: 0, da, en }; hooks.prepara?.(L); for (const e of S.elves) { e.mov = 0; if (!e.aux) { e.order = e.path = null; e.run = false; } } for (const g of S.guards) g.mov = 0; frase(); }
function frase() { const D = S.dial, m = D.L[D.i]; const v = hooks.dura?.(m); /* con voz, lo que dura; sin ella, lo que se tarda en leer */ D.t = v ? Math.max(1.6, v + .45) : Math.max(2.4, 1.2 + m.length * .055); if (D.rie?.[1] === D.i) { D.t += v ? 2.1 : .8; hooks.sound('rie'); } hooks.say(m); }
function sigueCharla() { const D = S.dial; if (!D) return; if (++D.i < D.L.length) return frase(); S.dial = null; if (D.da) S[D.da] = true; hooks.calla?.(); }
function step(dt) {
  if (S.mode !== 'play') return; if (S.dial) { if ((S.dial.t -= dt) <= 0) sigueCharla(); return; } S.t += dt; if (S.llama > 0) S.llama -= dt; ascPaso(dt);
  for (const e of S.elves) stepElf(e, dt); stepHumo(dt); stepMinas(dt); stepLid(dt); for (const g of S.guards) stepGuard(g, dt); NIV.tick?.(dt);
  if (S.mode !== 'play') return; const P = NIV.pasos; while (P && S.paso < P.length - 1 && P[S.paso].ok(S)) { P[S.paso].fin?.(S); S.paso++; }
  for (const a of NIV.avisos || []) if (!S.dichos?.[a.id] && a.ok(S)) { (S.dichos ||= {})[a.id] = 1; if (a.dial) { habla(a.dial, a.da, a.en); if (a.rie) S.dial.rie = a.rie; if (a.gira) { const v = who(a.gira), h = jefe(); v.dir = to(v, h); h.dir = to(h, v); } if (a.cine) hooks.cine?.(a.cine); break; } hooks.say(a.dice); }
  if (S.elves.every(e => e.aux || (e.x > EXIT.x0 && e.x < EXIT.x1 && e.y > EXIT.y0 && e.y < EXIT.y1))) { if (NIV.ciudad && S.guards.some(g => g.st === 'alert')) { if (S.t - (S.aviso || -9) > 4) { S.aviso = S.t; hooks.say('Te persiguen: despístalos antes de cruzar', 1); } } else { S.mode = 'win'; hooks.sound('win'); } }
}
// Adónde hay que ir ahora: [x, y, altura]
function destino() { const p = NIV.pasos?.[S.paso]?.en?.(S); return p ? { x: p[0], y: p[1], z: p[2] ?? 2, mudo: !!p[3] || !!S.preso && !S.andado } : { x: (EXIT.x0 + EXIT.x1) / 2, y: (EXIT.y0 + EXIT.y1) / 2, z: FL[ix((EXIT.x0 + EXIT.x1) / 2, (EXIT.y0 + EXIT.y1) / 2)] + 1.6 }; }
