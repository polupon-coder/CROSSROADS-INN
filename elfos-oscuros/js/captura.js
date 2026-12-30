// Movimientos capturados de actores reales. Cada muestra trae el giro de los 15 huesos en el espacio del cuerpo y la cadera medida en largos de pierna,
// así que sirven para cualquier figura: aquí se pasan a sus proporciones y se mezclan entre sí y con las posturas propias del juego.
const CAP = { c: {}, H: ['hip', 'torso', 'head', 'aL', 'fL', 'hL', 'aR', 'fR', 'hR', 'lL', 'sL', 'tL', 'lR', 'sR', 'tR'], Up: [-1, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 10, 0, 12, 13] };
CAP.q = Array.from({ length: 15 }, () => new THREE.Quaternion()); CAP.t = new THREE.Quaternion(); CAP.v = new THREE.Vector3(); CAP.w = new THREE.Vector3();
const PARTES = { todo: CAP.H, piernas: ['lL', 'sL', 'tL', 'lR', 'sR', 'tR'], brazos: ['aL', 'fL', 'hL', 'aR', 'fR', 'hR'], tronco: ['hip', 'torso', 'head'], iz: ['aL', 'fL', 'hL'], de: ['aR', 'fR', 'hR'] };
function capClip(n) {
  if (CAP.c[n]) return CAP.c[n]; if (n.startsWith('z:')) return CAP.c[n] = capEspejo(capClip(n.slice(2)), n); if (n.includes('+')) return CAP.c[n] = capBrazos(...n.split('+'), n); if (n.includes('<')) return CAP.c[n] = capAtras(...n.split('<'), n); const D = CAPTURAS[n]; if (!D) return null; const [N, dur, zan, loop, s] = D, I = new Int16Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), q = new Float32Array(N * 60), h = new Float32Array(N * 3);
  for (let i = 0; i < N * 15; i++) { const x = I[i * 3] / 32767, y = I[i * 3 + 1] / 32767, z = I[i * 3 + 2] / 32767; q[i * 4] = x; q[i * 4 + 1] = y; q[i * 4 + 2] = z; q[i * 4 + 3] = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z)); } for (let i = 0; i < N * 3; i++) h[i] = I[N * 45 + i] / 8000;
  const c = CAP.c[n] = { n, N, dur, zan, loop, q, h }; if (zan && loop && !/zombi|sigilo/.test(n)) endereza(c); return c;
}
// El mismo movimiento con la otra mano
// «a+b»: el cuerpo de una captura con el braceo de otra, las dos con el mismo pie en la fase cero
function capBrazos(a, b, n) { const A = capClip(a), B = capClip(b), q = A.q.slice(), o = capNueva(); for (let i = 0; i < A.N; i++) { capEn(B, i / A.N, o); for (const h of PARTES.brazos) { const j = CAP.H.indexOf(h) * 4; for (let k = 0; k < 4; k++) q[i * 60 + j + k] = o.q[j + k]; } } return { ...A, n, q }; }
// «a<g»: la misma captura con los brazos echados g grados hacia atrás
function capAtras(a, g, n) { const A = capClip(a), q = A.q.slice(), Q = new THREE.Quaternion(), G = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), g / 57.3); for (let i = 0; i < A.N; i++) for (const h of PARTES.brazos) { const j = (i * 15 + CAP.H.indexOf(h)) * 4; Q.fromArray(q, j).premultiply(G).toArray(q, j); } return { ...A, n, q }; }
function capEspejo(c, n) { const O = [0, 1, 2, 6, 7, 8, 3, 4, 5, 12, 13, 14, 9, 10, 11], q = new Float32Array(c.q.length), h = c.h.slice(); for (let i = 0; i < c.N; i++) { h[i * 3] *= -1; for (let b = 0; b < 15; b++) { const a = (i * 15 + b) * 4, k = (i * 15 + O[b]) * 4; q[a] = c.q[k]; q[a + 1] = -c.q[k + 1]; q[a + 2] = -c.q[k + 2]; q[a + 3] = c.q[k + 3]; } } return { ...c, n, q, h }; }
// Nadie anda ladeado ni dando bandazos: a cada paso capturado se le quita la inclinación media hacia un lado y se le recorta el balanceo. En la cadera, el tronco y la cabeza
function endereza(c) {
  const { N, q, h } = c, Q = CAP.q[0], v = CAP.v, t = CAP.t; for (const [b, la, gi] of [[0, 3, 9], [1, 3, 9], [2, 2.5, 7]]) {
    const L = [], G = []; let ml = 0, mg = 0; for (let i = 0; i < N; i++) { Q.fromArray(q, (i * 15 + b) * 4); v.set(0, 1, 0).applyQuaternion(Q); L.push(Math.asin(clamp(v.x, -1, 1))); v.set(0, 0, 1).applyQuaternion(Q); G.push(Math.atan2(v.x, v.z)); ml += L[i] / N; mg += G[i] / N; }
    let al = 0, ag = 0; for (let i = 0; i < N; i++) { al = Math.max(al, Math.abs(L[i] - ml)); ag = Math.max(ag, Math.abs(G[i] - mg)); } const kl = Math.min(1, la / 57.3 / (al || 1)), kg = Math.min(1, gi / 57.3 / (ag || 1));
    for (let i = 0; i < N; i++) { Q.fromArray(q, (i * 15 + b) * 4); Q.premultiply(t.setFromAxisAngle(v.set(0, 0, 1), L[i] - (L[i] - ml) * kl)); Q.premultiply(t.setFromAxisAngle(v.set(0, 1, 0), (G[i] - mg) * kg + mg * .25 - G[i])); Q.toArray(q, (i * 15 + b) * 4); }
  }
  let m = 0, a = 0; for (let i = 0; i < N; i++) m += h[i * 3] / N; for (let i = 0; i < N; i++) a = Math.max(a, Math.abs(h[i * 3] - m)); const k = Math.min(1, .026 / (a || 1)); for (let i = 0; i < N; i++) h[i * 3] = (h[i * 3] - m) * k;
}
const capNueva = () => ({ q: new Float32Array(60), h: [0, 0, 0] });
// Mezcla dos giros por el camino corto
function capGiro(o, i, a, j, b, m, k) { const d = a[j] * b[m] + a[j + 1] * b[m + 1] + a[j + 2] * b[m + 2] + a[j + 3] * b[m + 3] < 0 ? -k : k, r = 1 - k, x = a[j] * r + b[m] * d, y = a[j + 1] * r + b[m + 1] * d, z = a[j + 2] * r + b[m + 2] * d, w = a[j + 3] * r + b[m + 3] * d, l = 1 / Math.sqrt(x * x + y * y + z * z + w * w || 1); o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; o[i + 3] = w * l; }
// Postura de un movimiento en el momento x (de 0 a 1)
function capEn(c, x, o) {
  const f = c.loop ? (((x % 1) + 1) % 1) * c.N : clamp(x, 0, 1) * (c.N - 1), i = Math.min(Math.floor(f), c.N - 1), j = c.loop ? (i + 1) % c.N : Math.min(i + 1, c.N - 1), k = f - i;
  for (let b = 0; b < 15; b++) capGiro(o.q, b * 4, c.q, (i * 15 + b) * 4, c.q, (j * 15 + b) * 4, k); for (let b = 0; b < 3; b++) o.h[b] = c.h[i * 3 + b] + (c.h[j * 3 + b] - c.h[i * 3 + b]) * k; return o;
}
function capMezcla(o, b, k, P) { if (k <= 0) return o; for (let i = 0; i < 15; i++) if (!P || P.includes(CAP.H[i])) capGiro(o.q, i * 4, o.q, i * 4, b.q, i * 4, k); if (!P || P.includes('hip')) for (let i = 0; i < 3; i++) o.h[i] += (b.h[i] - o.h[i]) * k; return o; }
// Medidas de una figura: hacia dónde cuelga cada miembro en reposo, largo de pierna y altura del tobillo
function capMedidas(u) {
  if (u.cap) return u.cap; const b = u.b, dn = new V3(0, -1, 0), q = (x, y, z) => new THREE.Quaternion().setFromUnitVectors(new V3(x, y, z).normalize(), dn), I = new THREE.Quaternion(), p = k => u.rep[k], C = CAP.H.map(() => I);
  for (const s of ['L', 'R']) { const o = s === 'L' ? 0 : 3; C[3 + o] = q(...p('f' + s)); C[4 + o] = C[5 + o] = q(...p('h' + s)); C[9 + o] = q(...p('s' + s)); C[10 + o] = q(...p('t' + s)); }
  const L = new V3(...p('sL')).length() + new V3(...p('tL')).length(), lo = [0, (p('lL')[1] + p('lR')[1]) / 2, (p('lL')[2] + p('lR')[2]) / 2], tob = u.hy + p('lL')[1] + p('sL')[1] + p('tL')[1]; return u.cap = { C, L, lo, tob };
}
// Pone la postura en los huesos con el peso k; P: qué huesos. Devuelve nada; la cadera la coloca capCadera
function capPon(u, o, k, P) {
  if (k <= 0) return; const M = capMedidas(u), Q = CAP.q; for (let i = 0; i < 15; i++) Q[i].fromArray(o.q, i * 4).multiply(M.C[i]);
  for (let i = 0; i < 15; i++) { const n = CAP.H[i]; if (P && !P.includes(n)) continue; const up = CAP.Up[i], t = CAP.t; if (up < 0) t.copy(Q[i]); else t.copy(Q[up]).invert().multiply(Q[i]); u.b[n].quaternion.slerp(t, k); }
}
// Altura y vaivén de la cadera: los de la captura, a la medida de esta pierna; el pie más bajo queda apoyado
function capCadera(u, o, k, ras = 1) {
  const M = capMedidas(u), b = u.b, v = CAP.v.set(M.lo[0], M.lo[1], M.lo[2]).applyQuaternion(b.hip.quaternion), x = o.h[0] * M.L - v.x, y = M.tob + o.h[1] * M.L - v.y, z = u.hz + M.lo[2] + o.h[2] * M.L - v.z, p = b.hip.position;
  p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.z += (z - p.z) * k;
}
// ---------- Reparto: qué captura usa cada cual ----------
// anda, corre: ciclos que avanzan con el camino recorrido; q: reposos (0 = las posturas propias de reposo.js)
const ACTOR = {
  es: { anda: 'andaEs', corre: 'correEs', q: ['qEs1', 0, 'qEs3', 'mira', 0, 'qEs2'] }, la: { anda: 'andaLa+andaEs', corre: 'correLa<16', q: ['qLa2', 0, 'qLa2', 0, 0] },
  al: { anda: 'andaAl', corre: 'trota', q: [0, 'qAl1', 0, 0] }, as: { anda: 'andaAs', corre: 'correAs', q: [0, 'mira', 0, 0] }, ni: { anda: 'andaNi', corre: 'trota', q: [0, 0, 'qEs2'] },
  he: { anda: 'andaLa+andaEs', corre: 'correLa<16', q: [0, 'qLa2'] }, ca: { anda: 'andaAs', corre: 'correAs', q: [0, 'mira'] },
  ce: { anda: 'ronda1', corre: 'trota', q: ['qEs3', 'qEs1'] }, ln: { anda: 'ronda3', corre: 'trota', q: ['qEs1'] }, gd: { anda: 'pesado+ronda3', corre: 'trota', q: [0] }, du: { anda: 'ronda5', corre: 'correAs', q: ['qEs2', 'qEs1'] }, cc: { anda: 'ronda2', corre: 'trota', q: ['qEs3', 'qEs1'] }, rc: { anda: 'ronda2', corre: 'trota', q: ['mira', 'qEs3'] },
  ar: { anda: 'ronda5', corre: 'trota', q: [0] }, sg: { anda: 'ronda3', corre: 'trota', q: ['qEs1'] }, ab: { anda: 'ronda3', corre: 'trota', q: ['qEs1'] }, vi: { anda: 'viejo', corre: 'trota', q: [0] }
};
ACTOR.ep = ACTOR.es; ACTOR.lp = ACTOR.la; for (const [k, c] of Object.entries({ v1: 'ronda5', v2: 'ronda1', v3: 'andaLa+andaEs', v4: 'ronda2', v5: 'ronda5', v6: 'ronda2', v7: 'viejo', v8: 'andaLa+andaEs', v9: 'ronda1', vm: 'andaLa+andaEs', vk: 'pesado+ronda3', vj: 'ronda3' })) ACTOR[k] = { anda: c, corre: 'trota', q: [0] };
// Gestos: [captura, [[momento del gesto, momento de la captura], …], partes]. El instante del golpe es el mismo que en sim.js
const ACTUA = {
  tajo: ['tajo', [[0, .06], [.42, .3], [1, .74]]], reves: ['comboA', [[0, .06], [.42, .38], [1, .66]]], giro: ['comboC', [[0, .06], [.45, .35], [1, .8]]], remate: ['remate', [[0, .14], [.43, .44], [1, .92]]],
  para1: ['para', [[0, .02], [.24, .2], [.5, .5], [1, .9]]], para2: ['para', [[0, .02], [.24, .2], [.5, .5], [1, .9]], 'piernas'], duele1: ['dolC', [[0, 0], [.22, .3], [.7, .85], [1, 1]], 'piernas'], duele2: ['dolP', [[0, 0], [.22, .3], [.7, .85], [1, 1]], 'piernas'], duele3: ['golpe', [[0, .02], [.2, .15], [1, .75]]],
  recoge: ['hurga', [[0, 0], [.4, .2], [.6, .27], [1, 1]]], acciona: ['acciona', [[0, .1], [.52, .36], [1, .8]]], alto: ['tajo', [[0, .06], [.42, .3], [1, .74]]]
};
ACTUA.recoge = ['hurga', [[0, 0], [.42, .2], [.6, .24]], 0, [[.6, .8], [1, 1]]];
// Más golpes: Draek a dos manos, a fondo o de una patada; Nyra con un puñal en cada mano
Object.assign(ACTUA, {
  mandoble: ['mandoble', [[0, .12], [.43, .47], [1, 1]]], molino: ['molino', [[0, .28], [.43, .71], [1, 1]]], fondo: ['fondo', [[0, .03], [.43, .24], [.7, .45], [1, .8]]], patada: ['patada', [[0, .1], [.43, .5], [1, 1]]],
  gancho: ['gancho', [[0, 0], [.43, .6], [1, 1]]], ganchoZ: ['z:gancho', [[0, 0], [.43, .6], [1, 1]]], alza: ['alza1', [[0, .1], [.43, .55], [1, 1]]], bajaZ: ['z:baja1', [[0, 0], [.43, .42], [1, 1]]], aspa: ['aspa', [[0, .05], [.22, .26], [.43, .6], [1, 1]]],
  ejDoble: ['comboA', [[0, .04], [.305, .15], [.59, .41], [1, .66]]], ejFondo: ['fondo', [[0, .03], [.305, .23], [.59, .42], [1, .85]]], ejMolino: ['molino', [[0, 0], [.305, .15], [.59, .7], [1, 1]]],
  ejPunzadas: ['punzadas', [[0, 0], [.305, .35], [.59, .74], [1, 1]]], ejAspa: ['aspa', [[0, .02], [.305, .27], [.59, .6], [1, 1]]], ejDerriba: ['derriba', [[0, .08], [.305, .41], [.59, .84], [1, 1]]],
  finMolino: ['molino', [[0, 0], [.2, .2], [.43, .7], [1, 1]]], finGiro: ['comboC', [[0, .06], [.43, .35], [1, .8]]], finPunzadas: ['punzadas', [[0, 0], [.26, .34], [.43, .73], [1, 1]]], finDerriba: ['derriba', [[0, .05], [.22, .4], [.43, .83], [1, 1]]],
  danza1: ['comboA', [[0, .39], [1, .62]]], danza2: ['comboC', [[0, .3], [1, .6]]], danza3: ['mandoble', [[0, .45], [1, 1]]],
  lanza1: ['lanza', [[0, .12], [.2, .27], [1, .8]]], lanza2: ['z:lanza', [[0, .12], [.2, .27], [1, .8]]], lanza3: ['alza1', [[0, .2], [.2, .55], [1, 1]]]
});
const ACTUA_ST = { la: ['lanza', [[0, .06], [.36, .27], [1, .8]]], al: ['lanza', [[0, .06], [.36, .27], [1, .8]]], es: ['reves'], ni: ['invoca', [[0, .36], [.5, .72], [1, .95]]], lp: ['lanza', [[0, .06], [.36, .27], [1, .8]]] };
const UNA_MANO = { ce: 1, rc: 1 }, TRAMO = (L, x) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < x) i++; const p = L[i], q = L[i + 1]; return p[1] + (q[1] - p[1]) * clamp((x - p[0]) / (q[0] - p[0]), 0, 1); };
const CAPO = capNueva(), CAPA = capNueva(), CAPB = capNueva(), MUERTES = ['muere1', 'muere2', 'muere3'];
// Suela más baja respecto al suelo del personaje: cadera, muslo, espinilla y pie ya colocados
const SUE = { q: new THREE.Quaternion(), v: new THREE.Vector3(), p: new THREE.Vector3() };
function capSuela(u) {
  const b = u.b; let lo = 9; for (const s of ['L', 'R']) { const q = SUE.q.copy(b.hip.quaternion), p = SUE.p.copy(b.hip.position), v = SUE.v; for (const k of ['l', 's', 't']) { p.add(v.copy(b[k + s].position).applyQuaternion(q)); q.multiply(b[k + s].quaternion); } const h = u.cap.tob; for (const z of [-.05, .15]) lo = Math.min(lo, p.y + v.set(0, -h, z).applyQuaternion(q).y); } return lo;
}
// La capa de captura: decide qué movimiento toca, lo mezcla y lo pone encima de la postura propia. Devuelve cuánto manda la caída capturada
function capAnima(u, a, t, dt, o) {
  const { w, b, st, kind } = u, A = ACTOR[a.fiel || a.st === 'alza' && !(a.sur > 0) ? 'mu' : kind] || ACTOR[kind]; if (!A || a.nocap) return 0;
  const ea = (n, x, s) => w[n] = (w[n] ?? x) + (x - (w[n] ?? x)) * (1 - Math.exp(-dt * s)), M = capMedidas(u), armado = !!st.arm, mu = A === ACTOR.mu, vec = !!st.vecino;
  const suelo = a.tumbado || a.atado || w.lev, sur = !suelo && !o.dead && a.lento && w.fall > .001;
  // Caer y levantarse
  if (o.dead && !suelo) {
    if (w.mc === undefined) { let n = 0; for (const c of String(a.id || a.x)) n += c.charCodeAt(0); w.mc = a.tira ? 'muere1' : MUERTES[n % 3]; /* de lo alto, doblándose hacia delante */ w.mk = w.ko > 5 || w.fall > .95 ? 1 : 0; w.mv0 = w.mk; }
    const c = capClip(w.mc), x = w.mv0 ? 1 : clamp(w.ko / (c.dur / { muere1: 1.4, muere2: 1.1, muere3: .75 }[w.mc]), 0, 1); w.mk = Math.min(1, w.mk + dt * 9); capEn(c, x, CAPO); capPon(u, CAPO, w.mk); capCadera(u, CAPO, w.mk); b.hip.position.y = Math.max(b.hip.position.y, .13); w.cg = 0; w.cv = 0; return w.mk;
  }
  if (sur) { capEn(capClip('alza'), 1 - w.fall, CAPO); capPon(u, CAPO, 1); capCadera(u, CAPO, 1); b.hip.position.y = Math.max(b.hip.position.y, .13); return 1; }
  w.mc = undefined; if (suelo) { w.cv = 0; return 0; }
  // Paso: la fase avanza con el camino; andar, trotar y sigilo comparten el mismo pie en la fase cero
  const ca = capClip(A.anda), cr = capClip(A.corre), cs = capClip('sigilo'), sg = armado ? 0 : w.sig * (1 - w.run), za = (ca.zan + (cs.zan - ca.zan) * sg) * (1 - w.run) + cr.zan * w.run, gm = Math.max(w.mov, (w.mg || 0) * .55) * (vec ? smooth(.15, .6, w.mov) : 1);
  if (w.cf === undefined) w.cf = 0; w.cf += o.dph / (za * M.L) + (o.mov ? 0 : Math.abs(w.tr) * dt * .2 * (w.mg > .1 ? 1 : 0)); if (gm < .02) w.cf = Math.round(w.cf * 2) / 2 + .02;
  // Reposo: se van turnando las capturas y las posturas propias
  let kq = 0; const D = S.dial, hab = D && !D.rie && o.habla, quiere = hab ? 'habla' : mu ? 'zombiQ' : a.guar && !armado ? 'alerta' : armado && (a.st === 'alert' || a.st === 'lidia' || a.st === 'chase') ? 'alerta' : null, L = A.q;
  if (w.qn === undefined || (!quiere && t > w.qt)) { w.qi = w.qn === undefined ? Math.random() * L.length | 0 : (w.qi + 1) % L.length; w.qt = t + 6 + Math.random() * 6; w.qr = L[w.qi]; w.qn ??= 0; }
  const nq = quiere || (o.repo || armado && !o.act || vec && 0 ? w.qr : 0) || 0; if (nq !== w.qn) { w.qp = w.qn; w.qn = nq; w.qm = 0; w.qu = Math.random() * 9; } w.qm = Math.min(1, (w.qm ?? 1) + dt / (quiere ? .35 : 1.1));
  const sm = w.qm * w.qm * (3 - 2 * w.qm); let hay = 0; const pose = (n, x) => { const c = capClip(n); return capEn(c, c.loop ? x / c.dur : x, CAPB); };
  if (w.qp && sm < 1) { capEn(capClip(w.qp), (t + 3) / capClip(w.qp).dur, CAPO); hay = 1; kq = 1 - sm; } if (w.qn) { pose(w.qn, t + 3); if (hay) capMezcla(CAPO, CAPB, sm), kq = 1; else { CAPO.q.set(CAPB.q); CAPO.h = [...CAPB.h]; kq = w.qp ? 1 : sm; } hay = 1; }
  // El sigilo parado conserva la postura propia (brazos abiertos, piernas anchas)
  kq *= 1 - sg; let K = kq; if (gm > .002) {
    capEn(ca, w.cf, CAPA); if (sg > .01) capMezcla(CAPA, capEn(cs, w.cf, CAPB), sg); if (w.run > .01) capMezcla(CAPA, capEn(cr, w.cf, CAPB), w.run); K = 1 - (1 - kq) * (1 - gm); if (kq < .01) { CAPO.q.set(CAPA.q); CAPO.h = [...CAPA.h]; } else capMezcla(CAPO, CAPA, gm / Math.max(K, .001));
  }
  // Gesto de lucha o de manos
  const N = w.K ? w.gk : null; let R = w.atk >= 0 ? (N ? ACTUA[N] : a.dash ? null : ACTUA_ST[kind]) : null; if (R && R.length === 1) R = ACTUA[R[0]]; if (R && armado && !(UNA_MANO[kind] || N?.startsWith('duele') && !mu)) R = mu ? ['garra', [[0, .1], [.42, .4], [1, .85]]] : null; if (mu && w.atk >= 0) R = ['garra', [[0, .1], [.42, .4], [1, .85]]]; if (armado && !N && w.atk >= 0 && UNA_MANO[kind]) R = ['tajo', [[0, .06], [.37, .3], [1, .74]]];
  if (N === 'hurga' && w.atk >= 0 && !o.mov && !armado) { /* solo mientras dura: al terminar, o si echa a andar, se levanta */ R = ['hurga', null]; w.hx = Math.min((w.hx ?? 0) + dt * .75, 1); } else w.hx = undefined;
  const fin = w.atk > .82 && N !== 'hurga' ? 0 : 1, kg = ea('cg', R ? fin : 0, R ? (fin ? 20 : 9) : 9); if (R) { w.cr = R; w.cx = R[1] ? (R[3] && w.atk > R[3][0][0] ? TRAMO(R[3], w.atk) : TRAMO(R[1], w.atk)) : w.hx < .3 ? w.hx / .3 * .2 : .2 + (Math.abs((t * .11) % 1 - .5) * 2) * .5; }
  let kP = K, kT = K, kB = K; const pr = o.kw * (1 - kg); kP *= 1 - pr; kT *= 1 - pr; kB *= 1 - pr;
  if (kg > .003 && w.cr) { capEn(capClip(w.cr[0]), w.cx, CAPB); CAPB.h[0] *= .5; CAPB.h[2] *= .45; const solo = w.cr[2] === 'piernas', T_ = Math.max(K, kg); if (K < .01) { CAPO.q.set(CAPB.q); CAPO.h = [...CAPB.h]; } else capMezcla(CAPO, CAPB, kg); kP = T_ * (1 - pr); kT = solo ? kT * (1 - kg) : kP; kB = solo ? kB * (1 - kg) : kP; w.cs = solo; }
  // Lo que sigue siendo propio: risa, hueso escondido, arrastre, brazos del sigilo y armas de los guardias
  const pro = Math.max(w.ri || 0, o.drag ? .85 : 0, o.lunge); kT *= 1 - pro; kB *= 1 - pro; if (o.lunge) kP *= 1 - o.lunge; const abre = sg * (1 - kg);
  if (kP + kT + kB < .005) { w.cv = 0; return 0; }
  capPon(u, CAPO, kP, PARTES.piernas); capPon(u, CAPO, kT * (1 - abre * .45), PARTES.tronco); if (!armado) { capPon(u, CAPO, kB * (1 - abre * .82), PARTES.iz); capPon(u, CAPO, kB * (1 - abre * .82) * (1 - (w.oc || 0)), PARTES.de); }
  if (abre > .01 && gm > .01) for (const [s, m] of [['L', 1], ['R', -1]]) { CAP.t.setFromAxisAngle(CAP.v.set(0, 0, 1), m * .17 * abre * gm); b['l' + s].quaternion.premultiply(CAP.t); b['t' + s].quaternion.multiply(CAP.t.invert()); }
  if (kT > .01) { /* la cabeza sigue mirando adonde va y donde gira */ CAP.t.setFromAxisAngle(CAP.v.set(0, 1, 0), clamp(w.tr * .09, -.45, .45) * kT * (1 - kg)); b.head.quaternion.premultiply(CAP.t); }
  const kc = kP; capCadera(u, CAPO, kc); { const y = capSuela(u), sube = y < 0 ? 1 : (1 - w.run * gm) * (kg > .3 && (w.cr[0] === 'comboC' || w.cr[0] === 'comboA') ? 0 : 1); b.hip.position.y -= y * sube * Math.min(1, kc * 1.2); }
  // Guardias de una mano: la captura dice adónde va la mano y hacia dónde apunta el filo
  if (armado && kg > .01 && UNA_MANO[kind] && w.cr) capMano(u, o.P, kg);
  w.cv = kP; return 0;
}
function capMano(u, P, k) {
  const v = CAP.v, z = CAP.w, qi = CAP.t, A = u.ar.R; if (!KAT.dir) { katana(); KAT.dir = KAT.z.clone().sub(KAT.a).normalize(); }
  v.set(0, -A.la, 0).applyQuaternion(z2(CAPB, 6)).add(z.set(0, -A.lb, 0).applyQuaternion(z2(CAPB, 7))); qi.copy(z2(CAPB, 1)).invert(); v.applyQuaternion(qi); const h = z2(CAPB, 8).multiply(u.cap.C[8]), d = z.copy(KAT.dir).applyQuaternion(h).applyQuaternion(qi), m = A.m;
  const pon = (n, x) => { for (let i = 0; i < 3; i++) P[n][i] += (x[i] - P[n][i]) * k; }; pon('R', [v.x * m, v.y, v.z]); pon('Ru', [d.x * m, d.y, d.z]);
}
// Habla quien nombra la frase: «Nombre: …»; si no hay nombre, el protagonista
function hablaYa(a) { const D = S.dial, m = D && D.L[D.i]; if (!m) return false; const n = /^([^:«]{2,28}):/.exec(m); return n ? !!a.name && n[1].includes(a.name.split(' ')[0]) : false; }
const Z2 = new THREE.Quaternion(), z2 = (o, i) => Z2.fromArray(o.q, i * 4);
ACTOR.mu = { anda: 'zombi', corre: 'zombi', q: ['zombiQ'] };
