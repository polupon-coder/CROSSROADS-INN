// Modelos low-poly hechos por código: anillos facetados con color por cara y contraluz violeta y bronce.
const V3 = THREE.Vector3;
let mseed = 9; const mr = () => (mseed = mseed * 16807 % 2147483647) / 2147483647;
const C = h => new THREE.Color(h);
class Part {
  constructor() { this.p = []; this.c = []; this.m = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { this.m.makeRotationFromEuler(new THREE.Euler(rx, ry, rz)); this.m.setPosition(x, y, z); return this; }
  tri(a, b, c, col, j = .13) { const k = 1 + (mr() - .5) * 2 * j; for (const v of [a, b, c]) { const q = new V3(...v).applyMatrix4(this.m); this.p.push(q.x, q.y, q.z); this.c.push(col.r * k, col.g * k, col.b * k); } return this; }
  quad(a, b, c, d, col, j) { this.tri(a, b, c, col, j); return this.tri(a, c, d, col, j); }
  // rs: [y, radioX, radioZ, despX, despZ]; jag: dobladillo en picos
  loft(rs, n, color, { j = .13, jag = 0, cap = true, tw = .5 } = {}) {
    const col = color.isColor ? color : C(color), up = rs[rs.length - 1][0] >= rs[0][0], R = up ? rs : [...rs].reverse(), low = up ? 0 : R.length - 1;
    const P = R.map(([y, a, b, x = 0, z = 0], ri) => Array.from({ length: n }, (_, k) => { const t = (k + tw) / n * Math.PI * 2; return [x + a * Math.sin(t), y - (jag && ri === 0 && k % 2 ? jag : 0), z + b * Math.cos(t)]; }));
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const l = (k + 1) % n; this.quad(P[i][k], P[i][l], P[i + 1][l], P[i + 1][k], col, j); }
    if (cap) for (const [i, s] of [[0, 1], [P.length - 1, 0]]) { const r = R[i], m = [r[3] || 0, r[0], r[4] || 0]; for (let k = 0; k < n; k++) { const l = (k + 1) % n; s ? this.tri(m, P[i][l], P[i][k], col, j) : this.tri(m, P[i][k], P[i][l], col, j); } }
    return this;
  }
  box(x0, y0, z0, x1, y1, z1, col, j) { col = col.isColor ? col : C(col); const v = (a, b, c) => [a ? x1 : x0, b ? y1 : y0, c ? z1 : z0], q = (...s) => this.quad(...s.map(t => v(...t)), col, j); q([0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]); q([1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]); q([1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]); q([0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]); q([0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]); return this; }
  // pincho de sección triangular entre dos puntos
  spike(a, b, w, color, flat = 1) { const col = C(color), A = new V3(...a), B = new V3(...b), d = B.clone().sub(A).normalize(), s = new V3(0, 1, 0).cross(d); if (s.length() < .1) s.set(1, 0, 0); s.normalize(); const t = d.clone().cross(s).normalize(), P = [0, 1, 2].map(k => { const r = k / 3 * Math.PI * 2; return A.clone().addScaledVector(s, Math.cos(r) * w).addScaledVector(t, Math.sin(r) * w * flat).toArray(); }); for (let k = 0; k < 3; k++) this.tri(P[k], P[(k + 1) % 3], b, col); return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
}
function paint(rim, o = {}) {
  const m = new THREE.MeshPhongMaterial({ specular: '#59607c', shininess: 26, vertexColors: true, flatShading: true, side: THREE.DoubleSide, ...o });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
    { float f = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.2); gl_FragColor.rgb += f * mix(vec3(.36,.36,.78), vec3(.95,.52,.34), smoothstep(-.35,.35,normal.x)) * ${rim.toFixed(2)}; }`); };
  m.customProgramCacheKey = () => 'rim' + rim; return m;
}
const MAT = { char: paint(.75), env: paint(.1) };
const METAL = '#b88a70', SKIN = '#77597c', HAIR = '#dcdae8';

function character(kind) {
  if (FIG[kind]) return figure(kind);
  mseed = 31 + kind.length * 7;
  const K = { es: { arm: '#3a3a5c', cloth: '#4b3f58', acc: '#4fd0bd', w: 1 }, as: { arm: '#332c38', cloth: '#6e1f38', acc: '#c23a5c', w: .9 }, he: { arm: '#5a4a86', cloth: '#3b3a63', acc: '#b79cf0', w: .84 }, gu: { arm: '#8b90a0', cloth: '#7a2038', acc: '#c23a5c', w: 1.18 } }[kind];
  const { arm, cloth, w } = K, G = kind === 'gu', b = {}, P = () => new Part(), dark = C(cloth).multiplyScalar(.8);
  // Torso
  const T = P().loft([[-.04, .15 * w, .115], [.12, .135 * w, .105], [.32, .215 * w, .15, 0, .01], [.47, .225 * w, .14], [.56, .1, .085]], 8, arm);
  T.loft([[-.05, .165 * w, .13], [.015, .165 * w, .13]], 8, G ? '#3a2030' : '#262638').box(-.045, -.06, .115, .045, .03, .15, METAL);
  T.spike([.17 * w, .42, .1], [0, .1, .15], .022, METAL).spike([-.17 * w, .42, .1], [0, .1, .15], .022, METAL);
  T.loft([[.51, .12, .1], [.63, .105, .095]], 7, arm, { cap: false }).loft([[.625, .112, .102], [.65, .112, .102]], 7, METAL, { cap: false });
  // Falda o túnica
  const S1 = P();
  if (kind === 'he') S1.loft([[-.02, .15, .12], [-.35, .2, .19], [-.74, .3, .3]], 10, cloth, { jag: .07 }).loft([[-.02, .165, .135], [-.3, .235, .22]], 8, arm, { jag: .12 }).spike([0, -.03, .15], [0, -.6, .27], .03, METAL);
  else S1.loft([[-.02, .155 * w, .125], [-.34, .235 * w, .2]], 8, cloth, { jag: .1 }).loft([[-.02, .17 * w, .14], [-.17, .22 * w, .18]], 8, dark, { jag: .06 });
  // Cabeza (algo grande para que se lea de lejos)
  const Hd = P();
  Hd.loft([[-.04, .055, .055], [.05, .06, .06, 0, .01], [.08, .075, .085, 0, .03], [.18, .115, .125, 0, .01], [.28, .108, .12], [.35, .06, .07]], 8, G ? '#5d5a70' : SKIN);
  for (const s of [-1, 1]) { Hd.spike([s * .1, .17, -.01], [s * .27, .25, -.06], .04, SKIN, .5); if (!G) Hd.box(s * .055 - .022, .185, .118, s * .055 + .022, .2, .142, C(kind === 'he' ? '#c9b4ff' : '#ffae52').multiplyScalar(1.7)); }
  if (!G) { // ceño, nariz, pómulos y barbilla
    Hd.spike([0, .2, .115], [0, .125, .165], .022, '#8a6a8c').spike([.085, .15, .075], [.02, .115, .125], .03, '#8a6a8c').spike([-.085, .15, .075], [-.02, .115, .125], .03, '#8a6a8c').box(-.028, .07, .1, .028, .082, .128, '#3c3850').box(-.03, .02, .06, .03, .05, .112, '#7d5f80');
    for (const s of [-1, 1]) Hd.spike([s * .1, .235, .09], [s * .012, .2, .14], .02, '#2a2840');
  }
  if (kind === 'es') { Hd.loft([[.2, .118, .11, 0, -.03], [.3, .118, .125, 0, -.015], [.38, .06, .07, 0, -.02]], 8, HAIR).loft([[.37, .035, .035, 0, -.05], [.42, .08, .08, 0, -.06], [.5, .09, .085, 0, -.08], [.56, .04, .04, 0, -.09]], 7, HAIR); for (const [x, y, z] of [[.12, .5, -.3], [-.1, .42, -.34], [.02, .32, -.33], [.2, .38, -.2]]) Hd.spike([0, .5, -.09], [x, y, z], .06, HAIR); Hd.spike([.06, .34, .1], [.12, -.02, .15], .035, HAIR); }
  if (kind === 'as') { Hd.loft([[-.03, .15, .14, 0, -.03], [.16, .16, .16, 0, -.035], [.3, .135, .15, 0, -.02], [.42, .03, .04, 0, -.1]], 7, K.cloth, { tw: 0, cap: false }); Hd.loft([[.04, .085, .1, 0, .03], [.15, .12, .135, 0, .01]], 8, '#2c2530'); Hd.spike([0, .05, -.12], [.12, -.35, -.36], .09, K.cloth, .4).spike([0, .05, -.12], [-.06, -.28, -.42], .08, K.cloth, .4); }
  if (kind === 'he') { Hd.loft([[-.42, .05, .03, 0, -.17], [-.2, .12, .06, 0, -.15], [.1, .14, .1, 0, -.06], [.28, .128, .135, 0, -.012], [.39, .06, .07, 0, -.01]], 8, HAIR); Hd.spike([.09, .3, .08], [.15, -.12, .1], .04, HAIR).spike([-.09, .3, .08], [-.15, -.12, .1], .04, HAIR); for (const [x, y] of [[0, .56], [.09, .48], [-.09, .48]]) Hd.spike([x * .8, .32, .09], [x * 1.4, y, .08], .028, METAL); }
  if (G) { Hd.loft([[.02, .13, .13], [.16, .15, .155], [.3, .135, .145], [.44, .04, .05]], 7, arm, { cap: false }).box(-.1, .17, .13, .1, .2, .17, C('#e0305a').multiplyScalar(1.7)); Hd.spike([0, .38, .04], [0, .74, -.16], .06, K.cloth).spike([.12, .24, 0], [.24, .5, -.08], .045, METAL).spike([-.12, .24, 0], [-.24, .5, -.08], .045, METAL); }
  // Brazos
  const mk = s => { const A = P(); A.loft([[.03, .06, .07], [-.05, .078 * w, .082], [-.24, .055 * w, .06], [-.28, .06, .063]], 6, kind === 'he' ? cloth : arm).loft([[-.25, .066, .07], [-.285, .066, .07]], 6, METAL).loft([[-.28, .058, .06, 0, .01], [-.48, .042, .045, 0, .05]], 6, G ? arm : dark).loft([[-.47, .05, .052, 0, .05], [-.495, .05, .052, 0, .05]], 6, METAL).loft([[-.49, .04, .045, 0, .055], [-.6, .025, .035, 0, .08]], 5, SKIN);
    if (G || (kind === 'es' && s > 0)) for (let k = 0; k < 3; k++) { const y = .1 - k * .085, r = .125 - k * .012; A.loft([[y, .05, .06, 0], [y - .05, r, r + .015, s * .02], [y - .12, r + .012, r + .02, s * .03]], 7, arm, { cap: false }).loft([[y - .115, r + .018, r + .026, s * .03], [y - .138, r + .018, r + .026, s * .03]], 7, METAL, { cap: false }); }
    if (kind === 'he') { A.loft([[-.3, .07, .07, 0, .02], [-.52, .13, .12, 0, .04]], 6, cloth, { jag: .06, cap: false }); } return A; };
  const AR = mk(-1), AL = mk(1);
  const steel = '#c9ccd8';
  if (kind === 'es') AR.at(0, -.56, .08, 1.15).loft([[-.14, .02, .02], [.02, .022, .022]], 5, '#262638').loft([[.02, .09, .03], [.05, .09, .03]], 4, METAL).loft([[.05, .035, .012], [.75, .03, .01], [.92, .004, .004]], 4, steel, { tw: 0 });
  if (kind === 'as') for (const A of [AR, AL]) A.at(0, -.56, .08, 2.1).loft([[-.06, .018, .018], [.03, .05, .02]], 4, METAL).loft([[.03, .03, .01], [.34, .003, .003]], 4, steel, { tw: 0 });
  if (kind === 'he') AL.at(0, -.68, .16).loft([[-.07, .01, .01], [0, .075, .075], [.07, .01, .01]], 6, C('#c6adff').multiplyScalar(1.5));
  if (G) AR.at(0, -.55, .1, .12).loft([[-.75, .018, .018], [1.15, .018, .018]], 5, '#34343f').loft([[1.13, .05, .02], [1.25, .055, .02], [1.55, .003, .003]], 4, steel, { tw: 0 }).loft([[1.1, .04, .04], [1.15, .04, .04]], 5, METAL);
  // Piernas
  const leg = G ? '#5d6070' : kind === 'he' ? '#2c2d4a' : '#3a3a58', Th = P().loft([[.02, .09 * w, .1], [-.18, .092 * w, .1], [-.4, .062, .068]], 6, leg);
  const Sh = P().loft([[.03, .066, .075], [-.05, .08, .085], [-.14, .068, .078], [-.36, .05, .055]], 6, G ? arm : leg).loft([[-.02, .083, .09], [-.055, .083, .09]], 6, G ? METAL : '#22233a').loft([[-.33, .055, .06], [-.41, .06, .09, 0, .025], [-.455, .065, .125, 0, .05]], 6, '#22233a');
  const root = new THREE.Group(), hip = new THREE.Group(), solid = [], ghost = new THREE.MeshBasicMaterial({ color: G ? '#a23452' : K.acc, depthFunc: THREE.GreaterDepth, depthWrite: false });
  const add = (part, parent, x, y, z) => { const g = new THREE.Group(), m = new THREE.Mesh(part.geo(), MAT.char), h = new THREE.Mesh(m.geometry, ghost); m.castShadow = true; m.renderOrder = 3; h.renderOrder = 2; g.add(m, h); g.position.set(x, y, z); parent.add(g); solid.push(m); return g; };
  hip.position.y = .9; root.add(hip); b.hip = hip;
  b.torso = add(T, hip, 0, .04, 0); b.skirt = add(S1, hip, 0, .02, 0); b.head = add(Hd, b.torso, 0, .62, .01);
  b.aR = add(AR, b.torso, -.26 * w, .45, 0); b.aL = add(AL, b.torso, .26 * w, .45, 0);
  b.lR = add(Th, hip, -.095 * w, 0, 0); b.lL = add(Th, hip, .095 * w, 0, 0); b.sR = add(Sh, b.lR, 0, -.42, 0); b.sL = add(Sh, b.lL, 0, -.42, 0);
  root.scale.setScalar(1.08); root.userData = { gh: solid.map(m => m.parent.children[1]), b, kind, crouch: 0, fall: 0, ghost }; return root;
}
function pose(root, a, t, dt) {
  if (root.userData.skin) return animate(root, a, t, dt);
  const u = root.userData, b = u.b, G = u.kind === 'gu', dead = a.elf ? a.hp <= 0 : a.st === 'dead', L = (o, k, v, s = 14) => o.rotation[k] += (v - o.rotation[k]) * Math.min(1, dt * s);
  const want = a.elf && !a.run && !a.dash && !dead ? 1 : 0; u.crouch += (want - u.crouch) * Math.min(1, dt * 10); u.fall += ((dead ? 1 : 0) - u.fall) * Math.min(1, dt * 9);
  const c = u.crouch, w = a.mov ? Math.sin(a.ph * (a.run ? 3.1 : 4.2)) : 0, amp = a.run || a.mov > 3 ? .95 : .5, br = Math.sin(t * 1.8 + a.x) * .02, hit = a.act > 0 || a.dash ? 1 : 0;
  root.position.set(a.x, a.z + (dead ? .1 * u.fall : 0), a.y); root.rotation.set(0, Math.PI / 2 - a.dir, 0); root.rotateX(-u.fall * 1.45);
  b.hip.position.y = .9 - c * .24 - Math.abs(w) * .03; b.torso.rotation.x = c * .42 + (a.run ? .25 : 0) + br; b.head.rotation.x = -c * .36;
  L(b.lR, 'x', -c * .85 + w * amp); L(b.lL, 'x', -c * .85 - w * amp); L(b.sR, 'x', c * 1.35 + (a.mov ? Math.max(0, w) * amp : 0)); L(b.sL, 'x', c * 1.35 + (a.mov ? Math.max(0, -w) * amp : 0));
  L(b.aR, 'x', hit ? -1.9 : G ? -.25 : -w * amp * .6 - c * .3, 20); L(b.aL, 'x', hit && u.kind !== 'es' ? -1.6 : w * amp * .6 - (u.kind === 'he' ? .7 : c * .3), 20); b.aR.rotation.z = -.14; b.aL.rotation.z = .14; b.skirt.rotation.x = -c * .25;
  if (a.st === 'stun') b.head.rotation.z = Math.sin(t * 9) * .25; else b.head.rotation.z = 0;
}

// ---------- Escenario ----------
function scenery() {
  mseed = 5; const F = new Part(), N = new Part(), O = new Part(), g = new THREE.Group(), gN = new THREE.Group(), gO = new THREE.Group(),   // N y O: muros exteriores que bajan si tapan la vista
    j = () => (mr() - .5) * .05;
  const stone = [C('#5a566f'), C('#514d67'), C('#656079')], wall = C('#403c58'), edge = C('#2a2740');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = at(x, y), h = c === 'P' ? PH : 0, s = stone[(x * 7 + y * 5 + (x * y) % 3) % 3], e = .02, m = [x + .5 + j() * 4, h + .012, y + .5 + j() * 4], q = [[x + e, h, y + 1 - e], [x + 1 - e, h, y + 1 - e], [x + 1 - e, h, y + e], [x + e, h, y + e]];
    for (let k = 0; k < 4; k++) F.tri(q[k], q[(k + 1) % 4], m, s, .08);
    if (c === 'P') { F.box(x, -.02, y, x + 1, h - .01, y + 1, wall, .1); }
  }
  // Losa y roca colgante de la maqueta
  F.box(-.15, -.35, -.15, W + .15, -.03, H + .15, edge, .06).box(-.18, -.12, -.18, W + .18, -.05, H + .18, C(METAL), .05);
  F.at(W / 2, 0, H / 2).loft([[-.35, W * .6, H * .6], [-.9, W * .54, H * .54], [-2, W * .36, H * .36], [-3.2, W * .1, H * .1]], 12, edge, { j: .16 }).at();
  // Muros con remate dorado
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = at(x, y), hh = y === 0 ? 2.5 : x === 0 && y !== 5 && y !== 11 ? 2.1 : 1.55;
    if (c === '#') { const door = y === 0 && x >= DX && x <= DX + 1; if (door) continue; const Q = y === 0 ? N : x === 0 ? O : F; Q.box(x, 0, y, x + 1, hh, y + 1, wall, .12).box(x - .03, hh, y - .03, x + 1.03, hh + .1, y + 1.03, edge, .06); if (at(x, y + 1) !== '#') Q.box(x, hh - .16, y + 1, x + 1, hh - .1, y + 1.04, C(METAL), .1).box(x + .42, 0, y + 1, x + .58, hh - .16, y + 1.07, edge, .1); if (x === 0 && at(1, y) !== '#') Q.box(1, hh - .16, y, 1.04, hh - .1, y + 1, C(METAL), .1).box(1, 0, y + .42, 1.07, hh - .16, y + .58, edge, .1); }
    if (c === '|') F.box(x + .1, 0, y + .1, x + .9, .42, y + .9, wall, .1).box(x, .42, y, x + 1, .5, y + 1, C('#4c4862'), .1);
    if (c === 'c') F.at(x + .5, 0, y + .5, 0, .2 * (x % 3 - 1)).loft([[0, .6, .6], [.08, .64, .64], [.1, .56, .56], [.74, .5, .5]], 4, C('#686378'), { j: .16 }).loft([[.74, .58, .58], [.84, .58, .58]], 4, C(METAL), { j: .1 }).loft([[.84, .5, .5], [.92, .3, .3]], 4, C('#686378')).at();
    if (c === 'C') F.at(x + .5, 0, y + .5).loft([[0, .52, .52], [.2, .46, .46], [.24, .34, .34], [2.4, .27, .27], [2.7, .46, .46], [2.9, .5, .5]], 6, wall, { j: .16 }).loft([[.24, .37, .37], [.3, .37, .37]], 6, METAL).loft([[2.32, .33, .33], [2.4, .33, .33]], 6, METAL).at();
  }
  // Borde de la plataforma del vigía
  if (MAP.join('').includes('P')) F.box(.98, PH - .1, 3, 3.05, PH, 5.05, C(METAL), .1).box(.98, 0, 3, 3.02, PH - .1, 5.02, wall, .12);
  // Puerta de salida: arco apuntado
  const d0 = DX, d1 = DX + 2, dc = DX + 1;
  N.box(d0, 2.35, 0, d1, 2.6, 1, wall).box(d0, 0, 0, d1, 2.35, .3, C('#1a1c30'));
  for (const s of [-1, 1]) { N.box(dc + s * 1.02 - .09, 0, .95, dc + s * 1.02 + .09, 1.55, 1.14, C(METAL), .1); N.spike([dc + s * 1.02, 1.5, 1.05], [dc, 3.35, 1.05], .11, METAL); }
  const door = new Part().quad([dc - .95, 0, 1.03], [dc + .95, 0, 1.03], [dc + .95, 1.5, 1.03], [dc - .95, 1.5, 1.03], C('#8f79cf'), .12).tri([dc - .95, 1.5, 1.03], [dc + .95, 1.5, 1.03], [dc, 3.1, 1.03], C('#c3b0f5'), .1);
  gN.add(new THREE.Mesh(door.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  // Estandartes, braseros y cristales
  for (const x of [2.4, W - 2.4]) N.quad([x - .4, 2.2, 1.09], [x - .4, .9, 1.12], [x, .6, 1.14], [x, 2.2, 1.12], C('#7f1d3a'), .1).quad([x, 2.2, 1.12], [x, .6, 1.14], [x + .4, .9, 1.12], [x + .4, 2.2, 1.09], C('#6a1731'), .1).spike([x - .2, 1.7, 1.16], [x, 1.1, 1.17], .05, METAL).spike([x + .2, 1.7, 1.16], [x, 1.1, 1.17], .05, METAL);
  const glow = new Part(); g.userData.fires = [];
  for (const [x, y, z] of [[1.3, 1.4, 0], [8.7, 1.4, 0], [1.3, 5.4, 0]]) { F.at(x, z, y).loft([[0, .16, .16], [.06, .05, .05], [.7, .05, .05], [.95, .19, .19]], 6, '#2a2f48').loft([[.93, .2, .2], [.98, .2, .2]], 6, METAL).at(); for (let k = 0; k < 4; k++) glow.spike([x + (k % 2 - .5) * .12, .96, y + (k > 1 ? .06 : -.06)], [x + (mr() - .5) * .1, 1.25 + mr() * .22, y], .08, '#ff6a48'); const l = new THREE.PointLight('#ff4a3a', 9, 5, 1.6); l.position.set(x, 1.5, y); g.add(l); g.userData.fires.push(l); }
  for (const [x, y] of [[8.75, 4.5], [1.25, 9.6], [8.7, 10.6]]) for (let k = 0; k < 5; k++) glow.spike([x + (mr() - .5) * .3, -.05, y + (mr() - .5) * .3], [x + (mr() - .5) * .6, .3 + mr() * .6, y + (mr() - .5) * .5], .09, k % 2 ? '#8d78d8' : '#c4b4f4');
  const l2 = new THREE.PointLight('#a48cf0', 9, 7, 1.5); l2.position.set(dc, 1.4, 1.8); g.add(l2);
  for (const [q, p] of [[gN, N], [gO, O]]) { const m = new THREE.Mesh(p.geo(), MAT.env); m.receiveShadow = m.castShadow = true; q.add(m); g.add(q); } Object.assign(g.userData, { gN, gO });
  const fm = new THREE.Mesh(F.geo(), MAT.env); fm.receiveShadow = fm.castShadow = true; g.add(fm, new THREE.Mesh(glow.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  return g;
}
