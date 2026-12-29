// Orzeth levanta a los caídos y Ilzar camina por la sombra. También los muertos que duermen en las criptas y los campeones que se rinden.
// Estados nuevos de un guardia: alza (cuerpo levantado, de nuestro lado), lidia (pelea con un levantado), yace (muerto que duerme), surge (se está levantando)
const MUERTO = { d: 17, sube: 1.3, anda: 2.7, busca: 11, pega: 3.3, roza: 1.9, tumba: 16 }, SOMBRA = { va: .16, llega: .34, cd: 11 };
const alzable = g => !!g.wp && !g.usado && (g.st === 'yace' || (g.st === 'dead' && (!g.bi || g.kind === 'mt')));
// Se levanta: durante unos segundos pelea, distrae o abre lo que solo obedece a los muertos
function levanta(e, g) {
  e.cd = SKILLS.alza.cd; e.act = .9; e.dir = to(e, g); g.usado = 1; Object.assign(g, { st: 'alza', vida: MUERTO.d, sur: MUERTO.sube, lento: 1, path: null, det: 0, con: null, rp: 0, hit: 0, dir: to(g, e) }); for (const q of S.elves) if (q.drag === g.id) q.drag = null;
  hooks.sound('alza'); FX.push({ k: 'nube', x: g.x, y: g.y, z: g.z, r: 1.3, col: '#7a5cff' }, { k: 'ring', x: g.x, y: g.y, r: 2.2, d: .8, c: 2, o: .6 });
}
function cae(z) { const d = !!z.difunto; Object.assign(z, { st: 'dead', path: null, mov: 0, found: d, fall: z.dir, con: null }); FX.push({ k: 'nube', x: z.x, y: z.y, z: z.z, r: .9, col: '#5a44b8' }); hooks.sound('cae'); }
function stepAlza(z, dt) {
  if (z.sur > 0) { z.sur -= dt; return; } if (!z.fiel && (z.vida -= dt) <= 0) return cae(z); const j = jefe();
  // Primero, las puertas que solo se abren a los muertos
  const p = !z.fiel && S.cosas.find(c => c.muerto && !c.hecho && dist(c, z) < MUERTO.tumba); if (p) { if (dist(z, p) < .75) { z.path = null; z.act = .4; z.hit += dt; z.dir += ang(p.dir, z.dir) * Math.min(1, dt * 6); if (z.hit > .8) { z.hit = 0; hecho(z, p); } return; } if ((z.rp -= dt) <= 0 || !z.path) { z.rp = .5; z.path = near(z, p.x, p.y); } if (z.path) { follow(z, MUERTO.anda, dt); return; } }
  let b = null, m = z.fiel ? 40 : MUERTO.busca; for (const g of S.guards) if (g !== z && vivo_(g) && g.st !== 'yace' && !g.bi && !g.high && !g.pacto) { const d = dist(g, z); if (d < m) { m = d; b = g; } }
  if (b && m < 1.15 + (b.cu || 0) + (z.cu || 0)) { z.path = null; z.dir += ang(to(z, b), z.dir) * Math.min(1, dt * 9); if (b.st !== 'lidia') planta(b, z); return; }
  if (b) { if ((z.rp -= dt) <= 0 || !z.path) { z.rp = .4; z.path = near(z, b.x, b.y); } if (z.path) { follow(z, MUERTO.anda * (z.fiel ? .9 : 1), dt); return; } }
  if (dist(z, j) > 2.4) { if ((z.rp -= dt) <= 0) { z.rp = .5; z.path = near(z, j.x, j.y); } if (z.path) follow(z, 2.2, dt); } else z.path = null;
}
function planta(g, z) { if (S.lid?.g === g.id) S.lid = null; Object.assign(g, { st: 'lidia', con: z.id, t: 0, hit: .3, path: null, det: 0, rp: 0 }); if (!S.susto || S.t - S.susto > 12) { S.susto = S.t; hooks.say(z.fiel ? 'El guardián pelea por vosotros' : `${g.name}: «¡Se ha levantado! ¡Se ha levantado!»`); } }
// Quien ve a un muerto en pie deja lo que esté haciendo y va a por él
function ve_muerto(g) { if (g.bi || g.high || g.pacto) return false; for (const z of S.guards) if (z.st === 'alza' && !(z.sur > 0) && (g.st === 'alert' ? dist(g, z) < 4.5 : zone(g, z.x, z.y) > 0) && clear(g.x, g.y, z.x, z.y, true)) { planta(g, z); return true; } return false; }
function stepLidia(g, dt) {
  const z = who(g.con); if (!z || z.st !== 'alza') { g.st = 'patrol'; g.con = null; search(g, g.x, g.y); g.t = 6; return; } const D = dist(g, z), al = 1.2 + (g.cu || 0) + (z.cu || 0);
  if (D > al) { if ((g.rp -= dt) <= 0 || !g.path) { g.rp = .35; g.path = near(g, z.x, z.y); } follow(g, 2.9, dt); return; }
  g.path = null; g.dir += ang(to(g, z), g.dir) * Math.min(1, dt * 9); { const q = z.rival && who(z.rival); if (!q || q.st !== 'lidia' || q.con !== z.id) z.rival = g.id; } if (z.rival === g.id) g.t += dt; if (!z.fiel) z.vida -= MUERTO.roza * dt;
  if ((g.hit -= dt) <= 0) { g.hit = .95; g.ng = (g.ng || 0) + 1; if (g.ng % 2) { gest(g, ['tajo', 'alto', 'reves'][g.ng % 3]); z.act = .1; encaja(z, g, .7, 0, .3); } else { gest(g, 'para'); encaja(g, z, .5, 0, .2); z.act = .4; if (!z.bi) gest(z, 'tajo'); } hooks.sound('silba'); FX.push({ k: 'chispas', x: (g.x + z.x) / 2, y: (g.y + z.y) / 2, z: g.z + 1.2, n: 9, suelo: g.z + .03 }); noise(g.x, g.y, 5, 1); }
  if (g.t < (z.fiel ? 1.9 : MUERTO.pega)) return; if (g.duro && !z.fiel || g.coraza > 0) { cae(z); aturde(g, 2.6); encaja(g, z, 1, 3); return; } if (g.duro > 2 && z.fiel) { g.duro--; g.t = 0; aturde(g, 1.4); encaja(g, z, 1.2, 2); g.st = 'lidia'; return; } corta(z, g); kill(g); g.fall = to(z, g); hooks.golpe?.(.6);
}
// Los que duermen en las criptas despiertan con cualquier ruido
function desvela(x, y, r) { for (const g of S.guards) if (g.st === 'yace' && hyp(g.x - x, g.y - y) < r) { Object.assign(g, { st: 'surge', t: 1.5, lento: 1, tx: x, ty: y, dir: Math.atan2(y - g.y, x - g.x) }); hooks.sound('bicho', 'mt'); FX.push({ k: 'nube', x: g.x, y: g.y, z: g.z, r: .9, col: '#4f6cc8' }); } }
function surge(g, dt) { if ((g.t -= dt) <= 0) { g.st = 'patrol'; g.path = null; suspect(g, g.tx, g.ty); } }
// Campeón que se rinde en vez de morir: el personaje que lleva dentro se une al grupo
function seRinde(g) { const e = who(g.rinde); S.lid = null; Object.assign(g, { st: 'off', path: null }); Object.assign(e, { x: g.x, y: g.y, z: g.z, dir: g.dir, cap: false, aux: true }); S[g.pacta || 'pacto'] = true; hooks.sound('choque'); if (g.dial) habla(g.dial); return true; }
// Paso de sombra: [desaparece, aparece]. Con un guardia delante, sale a su espalda y remata
function aSombra(e, o) {
  const g = o.t && who(o.t); let x = o.x, y = o.y; if (g) { e.dir = to(e, g); if (g.high) { x = e.x; y = e.y; } else { const L = [0, .7, -.7, 1.5, -1.5, 3.14].map(a => [g.x - Math.cos(g.dir + a) * .82, g.y - Math.sin(g.dir + a) * .82]).find(p => walk(...p) && Math.abs(FL[ix(...p)] - floorOf(g)) < .6); if (!L) { hooks.say('No hay sitio a su espalda', 1); return; } [x, y] = L; } }
  e.cd = SKILLS.sombra.cd; e.salta = { x, y, g: g ? g.id : null, t: 0, alto: !!g?.high }; e.path = null; hooks.sound('sombra'); FX.push({ k: 'nube', x: e.x, y: e.y, z: e.z, r: 1, col: '#3a2a6e', n: 1 });
}
function stepSombra(e, dt) {
  const L = e.salta, g = L.g && who(L.g); L.t += dt; e.oculta = L.t > SOMBRA.va * .5 && L.t < SOMBRA.llega; if (!L.a && L.t >= SOMBRA.va) { L.a = 1; e.x = L.x; e.y = L.y; e.z = FL[ix(L.x, L.y)]; const q = L.alto ? g : e; FX.push({ k: 'nube', x: q.x, y: q.y, z: q.z, r: 1, col: '#3a2a6e', n: 1 }); if (L.alto && g.st !== 'dead') { corta(e, g); kill(g, e); } }
  if (L.t < SOMBRA.llega) return; e.salta = null; e.oculta = false; if (!g || L.alto || g.st === 'dead' || g.st === 'off') return; e.dir = to(e, g); e.act = 0; e.eje = { g: g.id, t: .12 }; gest(e, 'ejecuta'); g.st = 'stun'; g.t = 1.4; g.path = null; g.det = 0; hooks.sound('silba');
}
// Sitio más cercano al que se puede llegar y desde el que se alcanza a alguien subido a una atalaya o al otro lado del agua
const DE_LEJOS = { dagger: 1, sombra: 1, paso: 1, alza: 1, humo: 1 };
function tiro(e, g, k) {
  if (!DE_LEJOS[k]) return null; const r = SKILLS[k].r - .15, D = new Int16Array(W * H).fill(-1), Q = [ix(e.x, e.y)]; D[Q[0]] = 0;
  for (let q = 0; q < Q.length; q++) { const c = Q[q], cx = c % W, cy = c / W | 0, p = { x: cx + .5 + WX, y: cy + .5 }; if (q && reach(p, g, r)) return findPath(e, p.x, p.y); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (cy + v) * W + cx + u; if (cx + u < 0 || cy + v < 0 || cx + u >= W || cy + v >= H || D[n] >= 0 || !free(n) || !salto(c, n)) continue; D[n] = D[c] + 1; Q.push(n); } }
  return null;
}
// ---------- Dibujo ----------
// Bruma que se abre donde alguien se levanta o desaparece
function nubeFx(f) {
  const g = new THREE.Group(), P = [], R_ = (a, b) => a + Math.random() * (b - a), a_ = (c, o, add) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: volutaMapa(), color: c, transparent: true, depthWrite: false, opacity: 0, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.userData = o; m.renderOrder = 8; g.add(m); P.push(m); };
  for (let i = 0; i < 14; i++) { const a = R_(0, 6.28), q = Math.sqrt(Math.random()) * f.r * .75; a_(f.n ? ['#0c0914', '#181226', '#241a3c'][i % 3] : f.col, { x: Math.cos(a) * q, w: Math.sin(a) * q, y: R_(.1, 1.5), s: R_(.7, 1.4), d: R_(.7, 1.3), v: 4, o: f.n ? .8 : .3, g: a, gi: R_(-1.2, 1.2) }, !f.n); }
  scene.add(g); (TRA.V ||= []).push({ e: scene, g, P, t: 0, x: f.x, y: f.y, z: f.z });
}
// Luz fría que acompaña a los levantados
const ALMA = []; function almasPaso(t) {
  let n = 0; for (const g of S.guards) { if (g.st !== 'alza' && g.st !== 'surge') continue; let s = ALMA[n]; if (!s || s.e !== scene) { s = ALMA[n] = { e: scene, l: brillo('#7a68ff', 0, 1.7), p: brillo('#7a68ff', 0, 2.4) }; s.p.material.depthTest = false; scene.add(s.l, s.p); } n++; const mio = g.st === 'alza', k = (mio ? g.fiel ? 1 : Math.min(1, g.vida / 3) : .7) * (.8 + .2 * Math.sin(t * 5 + g.x)), h = 1 + ((g.esc || 1) - 1) * 1.1; s.l.visible = s.p.visible = !NIV.ciudad || claro(g.x, g.y) > .2;
    s.l.material.color.set(mio ? '#8a6cff' : '#5a7cff'); s.p.material.color.copy(s.l.material.color); s.l.position.set(g.x, g.z + 1.25 * h, g.y); s.l.scale.setScalar(1.5 * h); s.l.material.opacity = .34 * k; s.p.position.set(g.x, g.z + .25, g.y); s.p.scale.setScalar(2.3 * h); s.p.material.opacity = .2 * k; }
  for (let i = n; i < ALMA.length; i++) if (ALMA[i]) ALMA[i].l.visible = ALMA[i].p.visible = false;
}
