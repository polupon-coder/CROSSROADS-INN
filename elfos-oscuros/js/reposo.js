// Quieto: varias posturas de descanso para cada héroe, el arma escondida tras la espalda y lo que se suelta al morir
const REPOSO = {
  es: [
    // Peso en una pierna, un brazo caído y el otro a medio doblar
    t => ({ hip: [0, 0, .045], torso: [.03 + S_(t * 1.5) * .022, .16, -.05], head: [.04, -.14 + wob(t, .5, .23) * .22, .03], aL: [.14, -.2, .07], fL: [-.2 + S_(t * 1.5 - .5) * .03], hL: [.12, 0, .05], aR: [-.1, .25, -.05], fR: [-.5], hR: [.2], lL: [-.2, .3, .07], sL: [.3], lR: [.04, -.16, -.02], sR: [.02], c: .03 }),
    // Una mano en la cadera
    t => ({ hip: [0, 0, -.05], torso: [.01 + S_(t * 1.4) * .02, -.14, .06], head: [.02, .22 + wob(t, .4, .19) * .2, -.05], aL: [.5, -1.5, .72], fL: [-1.42], hL: [.35, 0, 0], aR: [.05, .1, -.05], fR: [-.24 + S_(t * 1.4 - .5) * .03], hR: [.1], lL: [.04, .16, .03], sL: [.02], lR: [-.16, -.34, -.08], sR: [.26], c: .02 }),
    // Se lleva la mano al cuello
    t => ({ hip: [0, 0, .03], torso: [.06 + S_(t * 1.3) * .02, .1, .03], head: [.2, .2 + S_(t * 1.1) * .05, .14], aL: [-.92, -.95, .12], fL: [-2.2 + S_(t * 2.6) * .07], hL: [-.2, 0, 0], aR: [.08, .15, -.04], fR: [-.28], hR: [.1], lL: [-.12, .22, .05], sL: [.17], lR: [.06, -.2, -.03], sR: [.05], c: .03 }),
    // Escucha y mira a los lados
    t => { const m = S_(t * .55), q = Math.sign(m) * smooth(.15, .6, Math.abs(m)); return { hip: [0, q * .06, .02 * q], torso: [.05 + S_(t * 1.5) * .018, q * .22, -.02 * q], head: [-.03, q * .62, .04 * q], aL: [-.05 - q * .07, -.12, .1], fL: [-.42], hL: [.1], aR: [.12 + q * .07, .2, -.06], fR: [-.2], hR: [.12], lL: [-.1, .2, .06], sL: [.14], lR: [.05, -.22, -.04], sR: [.07], c: .05 }; },
    // Cansado: hombros vencidos y la respiración honda
    t => { const r = S_(t * 1.15); return { hip: [0, 0, -.03], torso: [.15 + r * .04, -.08, .04], head: [.24 - r * .05, .06, -.05], aL: [-.18 + r * .02, -.05, .06 + r * .015], fL: [-.12], hL: [.05], aR: [-.1 + r * .02, .1, -.03 - r * .015], fR: [-.36], hR: [.18], lL: [.03, .14, .03], sL: [.05], lR: [-.18, -.26, -.05], sR: [.28], c: .06 }; }],
  la: [
    STYLE.la.idle,
    // Se mira las uñas
    t => ({ hip: [0, 0, .07], torso: [-.02 + S_(t * 1.4) * .02, -.12, -.09], head: [.26, -.24, .08], aR: [-.34, .5, -.06], fR: [-1.72 + S_(t * .9) * .06], hR: [-.35 + S_(t * 1.7) * .2, S_(t * .8) * .4, 0], aL: [.5, -1.5, .72], fL: [-1.42], hL: [.35, 0, 0], lL: [.03, .1, .02], sL: [.02], lR: [-.2, -.34, -.1], sR: [.3], c: .02 }),
    // Curiosea por encima del hombro
    t => { const q = smooth(-.3, .5, S_(t * .5)); return { hip: [0, .1 * q, -.05], torso: [.02, .12 + .34 * q, .06], head: [-.02, .2 + .6 * q, -.08], aL: [.1, -.2, .08], fL: [-.35], aR: [-.12, .3, -.1], fR: [-.75], hR: [.2], lL: [-.16, .3, .08], sL: [.24], lR: [.04, -.12, -.02], sR: [.02], c: .02 }; },
    // Se ajusta la muñeca
    t => { const q = S_(t * 2.1) * smooth(.1, .6, S_(t * .6)); return { hip: [0, 0, .04], torso: [.06 + S_(t * 1.4) * .02, .1, -.05], head: [.34, -.05, .04], aR: [-.42, .6, -.1], fR: [-1.3], hR: [.1, q * .25, 0], aL: [-.36, -.85, .14], fL: [-1.42 + q * .06], hL: [.1, q * .3, 0], lL: [-.12, .24, .06], sL: [.16], lR: [.04, -.2, -.05], sR: [.04], c: .02 }; }],
  ni: [
    STYLE.ni.idle,
    // Escucha a los muertos, con la cabeza ladeada
    t => ({ hip: [0, 0, .03], torso: [.3 + S_(t * .9) * .025, .16, .05], head: [.1, -.3 + wob(t, .3, .13) * .15, .3], aR: [-.95, .5, -.05], fR: [-2.05 + S_(t * 1.2) * .05], hR: [-.2, 0, 0], aL: [.02, -.2, .08], fL: [-.5], hL: [.2 + S_(t * 1.6) * .1], lL: [-.12, .14, .04], sL: [.2], lR: [-.02, -.14, -.04], sR: [.12], c: .08, glow: .1 }),
    // Las manos juntas a la espalda
    t => ({ torso: [.24 + S_(t * 1.1) * .02, wob(t, .25, .11) * .12, 0], head: [-.12 + S_(t * .5) * .06, wob(t, .4, .17) * .35, .03], aL: [.5, -2.05, .2], fL: [-.8], hL: [.1], aR: [.44, 2.05, -.18], fR: [-.9], hR: [.1], lL: [-.08, .14, .03], sL: [.14], lR: [.02, -.18, -.04], sR: [.08], c: .06, glow: 0 })],
  as: [
    // Brazos cruzados, el peso en una pierna
    t => ({ hip: [0, 0, .06], torso: [.02 + S_(t * 1.3) * .02, .14, -.06], head: [.06, -.2 + wob(t, .35, .16) * .2, .05], aR: [-.62, 1.02, .02], fR: [-1.62], hR: [.1], aL: [-.52, -1.12, -.02], fL: [-1.72], hL: [.1], lL: [-.2, .3, .06], sL: [.3], lR: [.04, -.16, -.02], sR: [.02], c: .03 }),
    STYLE.as.idle,
    // Vigila de reojo, con la mano en la cadera
    t => ({ hip: [0, 0, -.05], torso: [.04 + S_(t * 1.4) * .02, -.18, .06], head: [.02, .4 + Math.round(S_(t * .5) * 1.3) * .22, -.05], aL: [.5, -1.5, .72], fL: [-1.42], hL: [.35, 0, 0], aR: [.05, .1, -.05], fR: [-.3], hR: [.1], lL: [.04, .16, .03], sL: [.02], lR: [-.18, -.34, -.08], sR: [.28], c: .02 })],
  al: [
    STYLE.al.idle,
    // Se rasca la barbilla
    t => ({ torso: [.1 + S_(t * 1.4) * .02, .06, .03], head: [.12, .16 + wob(t, .5, .21) * .12, .1], aR: [-.5, 1.15, -.04], fR: [-2.12 + S_(t * 3.2) * .05], hR: [-.25, 0, 0], aL: [-.42, -.95, .05], fL: [-1.5], hL: [0, 0, 0], lL: [-.12, .2, .05], sL: [.16], lR: [.05, -.15, -.04], sR: [.05], c: .05, glow: 0 }),
    // Manos a la espalda, encorvado
    t => ({ torso: [.2 + S_(t * 1.2) * .02, wob(t, .3, .13) * .12, 0], head: [-.02 + S_(t * .6) * .08, wob(t, .45, .2) * .4, .03], aL: [.5, -2.05, .2], fL: [-.8], hL: [.1], aR: [.44, 2.05, -.18], fR: [-.9], hR: [.1], lL: [-.06, .14, .03], sL: [.1], lR: [.03, -.2, -.05], sR: [.06], c: .05, glow: 0 }),
    // Cuentas en voz baja
    t => ({ torso: [.08 + S_(t * 1.6) * .02, -.1, -.03], head: [.1 + S_(t * 2.3) * .04, -.2 + S_(t * .7) * .2, -.05], aR: [-.5 + S_(t * 2.3) * .08, .3, -.12], fR: [-1.5 + S_(t * 2.3 - .6) * .22], hR: [S_(t * 2.3 - 1) * .3, 0, 0], aL: [.05, -.25, .08], fL: [-.45], lL: [.03, .14, .04], sL: [.03], lR: [-.14, -.25, -.05], sR: [.2], c: .04, glow: 0 })]
};
REPOSO.ep = REPOSO.es; REPOSO.lp = REPOSO.la;
// Postura del momento: cambia sola cada pocos segundos y pasa de una a otra sin saltos
function reposa(w, kind, t, fija) {
  const L = REPOSO[kind], N = L.length; if (!w.rp || w.still < .3) w.rp = { i: fija ?? (Math.random() * Math.min(2, N) | 0), de: null, k: 1, t: t, dura: 4 + Math.random() * 3 }; const r = w.rp;
  if (fija === undefined && t - r.t > r.dura) { r.de = r.i; r.i = (r.i + 1 + (Math.random() * (N - 1) | 0)) % N; r.t = t; r.dura = 5 + Math.random() * 5; } r.k = r.de === null ? 1 : smooth(0, 1.3, t - r.t);
  const B = L[r.i](t); if (r.k >= 1) return B; const A = L[r.de](t), o = {}; for (const j of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[j] ?? (typeof B[j] === 'number' ? 0 : [0, 0, 0]), b = B[j] ?? (typeof a === 'number' ? 0 : [0, 0, 0]); o[j] = typeof a === 'number' ? a + (b - a) * r.k : [0, 1, 2].map(n => (a[n] || 0) + ((b[n] || 0) - (a[n] || 0)) * r.k); } return o;
}
// El hueso afilado, escondido tras la espalda para que nadie lo vea
const ESCONDE = t => ({ aR: [.66, 1.78, -.14], fR: [-.66 + S_(t * 1.5) * .02], hR: [1.38, -.75, 0] });

// ---------- Lo que se suelta al morir ----------
// El farolillo del carcelero: se le va de la mano, rebota, rueda un poco y se queda encendido en el suelo
const CAE = { q: new THREE.Quaternion(), q2: new THREE.Quaternion(), m: new THREE.Matrix4(), v: new THREE.Vector3(), e: new THREE.Vector3(1, 1, 1) };
function sueltaFarol(root, a, dt) {
  const u = root.userData, B = u.b.wL, w = u.w; if (!u.farol || !B) return; if (a.st !== 'dead') { u.cae = null; return; }
  root.updateMatrixWorld(true); const r = .085, alt = .3; let F = u.cae;
  if (!F) { const p = B.getWorldPosition(new V3()), k = a.dir + (Math.random() - .5) * .8, V_ = .75; F = u.cae = { p, q: B.getWorldQuaternion(new THREE.Quaternion()), v: [Math.cos(k) * V_, .5, Math.sin(k) * V_], n: 0, quieto: 0 }; const y = Math.random() * 6.283; F.eje = new V3(Math.cos(y), 0, Math.sin(y)); F.fin = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), F.eje); if (w.fall > .8) F.v = [0, 0, 0]; }
  if (!F.quieto) { const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { F.v[1] -= 9.8 * h; for (const [j, x] of [[0, 'x'], [2, 'z']]) { const s = F.p[x]; F.p[x] += F.v[j] * h; if (!libreEn(F.p.x, F.p.z)) { F.p[x] = s; F.v[j] *= -.4; } } F.p.y += F.v[1] * h;
      /* de pie toca antes con la base; tumbado, con el costado */
      CAE.v.set(0, -1, 0).applyQuaternion(F.q); const bajo = r + Math.max(0, -CAE.v.y) * (alt - r) + (CAE.v.y > 0 ? 0 : 0), s = FL[ix(F.p.x, F.p.z)] + .055 + bajo; if (F.p.y < s) { F.p.y = s; if (F.v[1] < -.6) { F.n++; if (F.n < 4) hooks.sound(F.n === 1 ? 'farol' : 'farol2'); F.golpe = 1; } F.v[1] = F.v[1] < -.6 ? -F.v[1] * .34 : 0; F.v[0] *= F.v[1] ? .72 : 1 - 2.6 * h; F.v[2] *= F.v[1] ? .72 : 1 - 2.6 * h; } }
    F.q.slerp(F.fin, 1 - Math.exp(-dt * (F.n ? 11 : 3.2))); if (F.n && Math.hypot(...F.v) < .05 && F.q.angleTo(F.fin) < .02) F.quieto = 1; }
  F.golpe = Math.max(0, (F.golpe || 0) - dt * 2.2);
  CAE.m.compose(F.p, F.q, root.getWorldScale(CAE.e)).premultiply(new THREE.Matrix4().copy(B.parent.matrixWorld).invert()).decompose(B.position, B.quaternion, B.scale); B.updateMatrixWorld(true);
}
const libreEn = (x, y) => { const i = ix(Math.floor(x), Math.floor(y)); return !TALL[i] && !WAT[i]; };
