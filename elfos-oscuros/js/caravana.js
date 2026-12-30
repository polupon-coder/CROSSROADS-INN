// Caravanas de esclavos: dos tiran de una carreta cargada y el esclavista va detrás con el látigo. Él es un guardia de la partida; lo demás solo se dibuja y sale de dónde está él.
// NIV.caravanas: [{ g: id del guardia, ruta: [[x, y], …] cerrada }]. Si el guardia se para, se distrae o muere, la carreta se para
Object.assign(FIG, { cq: 'cautivo', cw: 'picador' });
const CARAVA = { L: [], n: 0 };
{
  const tira = (k, o = {}) => STYLE[k] = { ...STYLE.vp, cr: .3, lean: 1.9, amp: .3, ramp: .4, sn: [.62, .1, -.3], ru: [.62, .1, -.3], swing: .06, tw: .1, bob: .02, roll: .05, faena: 1,
    idle: t => ({ torso: [.36 + S_(t * 1.6) * .04, wob(t, .2, .1) * .08, 0], head: [.16 + S_(t * .5) * .08, wob(t, .27, .12) * .4, 0], aR: [.4, .14, -.08], fR: [-.3], hR: [.1], aL: [.4, -.14, .08], fL: [-.3], hL: [.1], lL: [-.3, .12, .05], sL: [.34], lR: [.2, -.12, -.04], sR: [.2] }), ...o };
  tira('cq'); tira('cw', { amp: .34, roll: .06 });
}
const cordelM = () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhongMaterial({ color: '#5e4a40', flatShading: true })); m.userData.n = 0; m.frustumCulled = false; m.castShadow = true; return m; };
// Cuerda de sección triangular por una lista de puntos; r: grosor en cada uno
function cordel(m, P, r) {
  const n = P.length, G = m.geometry; if (m.userData.n !== n) { m.userData.n = n; G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 9), 3)); const I = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 3; k++) { const a = i * 3 + k, b = i * 3 + (k + 1) % 3; I.push(a, b, a + 3, b, b + 3, a + 3); } I.push(0, 2, 1, n * 3 - 3, n * 3 - 2, n * 3 - 1); G.setIndex(I); }
  const A = G.attributes.position; for (let i = 0; i < n; i++) { const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, u = -dz / l, v = dx / l, w = typeof r === 'number' ? r : r(i / (n - 1)); for (let k = 0; k < 3; k++) { const q = k * 2.0944, c = Math.cos(q) * w, s = Math.sin(q) * w; A.setXYZ(i * 3 + k, p[0] + u * c, p[1] + s, p[2] + v * c); } } A.needsUpdate = true; G.computeVertexNormals();
}
// Carreta de dos ruedas grandes, con la caja de tablas llena de mineral y dos varas por delante
function carretaT(k) {
  const a = k.viejo; k.viejo = 1; k.tube([[-.66, .5, -.08], [.66, .5, -.08]], .05, MZ.hi, 'metal', 6); for (const s of [-1, 1]) { k.ruedaZ(s * .62, .5, -.08, .5, .07); for (const z of [-.5, .34]) k.tablaZ(s * .4 - .05, s * .4 + .05, .5, .66, z - .07, z + .07, 1); k.vigaZ([s * .36, .62, -.8], [s * .36, .6, 1.34], .085, s > 0 ? 1 : 0); k.box(s * .36 - .055, s * .36 + .055, .55, .66, 1.24, 1.32, { m: 'metal', c: MZ.hi, e: MZ.h2, b: .01 }); }
  k.tablaZ(-.42, .42, .64, .71, -.78, .66, 2); k.at(0, 0, -.06, 0, () => k.tolvaZ(.8, 1.36, .7, 1.16, 1.18)); k.minaZ(0, 1.08, -.06, .74, 1.24, 34, .15, .3); k.vigaZ([-.42, .6, 1.12], [.42, .6, 1.12], .07, 2); k.viejo = a;
}
async function caravanaInit(yo) {
  CARAVA.L = []; CARAVA.n++; const mia = CARAVA.n, D = NIV.caravanas; if (!D?.length) return; await Promise.all(['cq', 'cw'].map(loadFigure)); if (!yo() || mia !== CARAVA.n) return;
  for (const d of D) {
    const R = d.ruta, T = [0]; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; T.push(T[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const G = new THREE.Group(); G.userData.dentro = 1; const carro = await tramo(G, carretaT, {}); if (!yo() || mia !== CARAVA.n) return;
    const peones = ['cq', 'cw'].map(k => { const m = figure(k); for (const h of m.userData.gh || []) h.visible = false; m.visible = false; velar(m); scene.add(m); return { m, k, mov: 0, ph: k === 'cq' ? 0 : .5, dir: 0, x: 0, y: 0, act: 0, hp: 3, st: 'patrol' }; }), tiros = [cordelM(), cordelM()], lat = cordelM(); lat.material.color.set('#6a463a'); G.add(...tiros, lat); velar(G); world.add(G);
    CARAVA.L.push({ d, R, T, L: T[R.length], G, carro, peones, tiros, lat, s: undefined, v: 0, w: 0, gn: 0, t: 9 });
  }
}
// Punto de la ruta a s metros del principio; las esquinas van redondeadas
function enRuta(c, s) { const q = u => { u = (u % c.L + c.L) % c.L; let i = 0; while (i < c.R.length - 1 && c.T[i + 1] <= u) i++; const a = c.R[i], b = c.R[(i + 1) % c.R.length], f = (u - c.T[i]) / (c.T[i + 1] - c.T[i] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }; let x = 0, y = 0; for (let i = -2; i <= 2; i++) { const p = q(s + i * .45); x += p[0]; y += p[1]; } return [x / 5, y / 5]; }
function sitio(c, g) { let m = 1e9, r = 0; for (let i = 0; i < c.R.length; i++) { const a = c.R[i], b = c.R[(i + 1) % c.R.length], X = b[0] - a[0], Y = b[1] - a[1], l = X * X + Y * Y, f = clamp(((g.x - a[0]) * X + (g.y - a[1]) * Y) / l, 0, 1), d = Math.hypot(a[0] + X * f - g.x, a[1] + Y * f - g.y); if (d < m) { m = d; r = c.T[i] + Math.sqrt(l) * f; } } return r; }
const CV = new THREE.Vector3();
function caravanaPaso(t, dt, solo) {
  for (const c of CARAVA.L) {
    const g = who(c.d.g); if (!g) continue; const T = sitio(c, g) + 2.7, antes = c.s; if (c.s === undefined || Math.abs(S.t - (c.st ?? S.t)) > 1) { c.s = T; c.v = 0; } c.st = S.t;
    let e = ((T - c.s) % c.L + c.L * 1.5) % c.L - c.L / 2; const anda = g.st === 'patrol' && e > .02 ? Math.min(1.5, e * 2.2) : 0; c.v += (anda - c.v) * Math.min(1, dt * 5); c.s += c.v * dt;
    const [x, y] = enRuta(c, c.s), [X, Y] = enRuta(c, c.s + .6), a = Math.atan2(Y - y, X - x), ve = !solo && !!view.den && Math.hypot(x - view.tx, y - view.tz) < 27, z = altura(Math.floor(x), Math.floor(y)); c.G.visible = ve; for (const p of c.peones) p.m.visible = ve; if (!ve) continue;
    c.carro.position.set(x, z + .02 + Math.abs(Math.sin(c.s * 4.1)) * .025, y); c.carro.rotation.set(Math.sin(c.s * 3.3) * .012, Math.PI / 2 - a, Math.sin(c.s * 5.1) * .016);
    /* el latigazo: lo marca el gesto del guardia. Los que tiran se encogen */ if (g.lan !== c.gn) { if (c.gn !== undefined && g.lan) c.t = 0; c.gn = g.lan; } c.t += dt;
    c.peones.forEach((p, i) => { const l = i ? .42 : -.42, [px, py] = enRuta(c, c.s + 2.45 + i * .22), [qx, qy] = enRuta(c, c.s + 3 + i * .22), b = Math.atan2(qy - py, qx - px), da = Math.atan2(Math.sin(b - p.dir), Math.cos(b - p.dir)); p.dir += da * Math.min(1, dt * 6); p.x = px - Math.sin(b) * l; p.y = py + Math.cos(b) * l; p.z = z; p.mov = c.v > .08 ? c.v : 0; p.ph += c.v * dt; const s = c.t > .3 && c.t < 1.1 && i === (g.lan || 0) % 2; if (s && !p.s) p.imp = { a: a, f: .5, z: 0, d: 0, t: S.t, n: (p.imp?.n || 0) + 1 }; p.s = s; pose(p.m, p, t + i * 1.7, dt);
      const m = p.m.userData.b, h = (m.torso || m.hip).getWorldPosition(CV), q0 = [x + Math.cos(a) * 1.3 - Math.sin(a) * l * .86, z + .62, y + Math.sin(a) * 1.3 + Math.cos(a) * l * .86], q1 = [h.x - Math.cos(b) * .1, h.y + .12, h.z - Math.sin(b) * .1]; cordel(c.tiros[i], Array.from({ length: 6 }, (_, j) => { const f = j / 5; return [q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f - Math.sin(f * 3.14) * (c.v > .1 ? .05 : .16), q0[2] + (q1[2] - q0[2]) * f]; }), .022); });
    /* látigo: cuelga de la mano izquierda y, al golpe, sale por encima y restalla delante */ const r = chars[g.id], o = r?.userData.b?.hL; c.lat.visible = !!o && r.visible && g.st !== 'dead' && g.st !== 'off'; if (!c.lat.visible) continue; const h = o.getWorldPosition(CV), k = c.t, N = 16, dx = Math.cos(g.dir), dy = Math.sin(g.dir), sube = smooth(0, .22, k) * (1 - smooth(.22, .42, k)), sale = smooth(.2, .36, k) * (1 - smooth(.5, 1, k)); let P = [[h.x, h.y, h.z]], L = .15; const h0 = z + .05;
    for (let i = 1; i < N; i++) { const f = i / (N - 1), cu = Math.sin(t * 1.3 + f * 5) * .05, px = h.x + dx * (-.22 * f + cu) - dy * .1 * f, pz = h.z + dy * (-.22 * f + cu) + dx * .1 * f, py = Math.max(h0, h.y - f * 1.7), bx = h.x - dx * f * 1.5, bz = h.z - dy * f * 1.5, by = h.y + .5 + Math.sin(f * 3) * .7, on = Math.sin(clamp((k - .2) * 9 - f * 3, 0, 3.14)) * .45, fx = h.x + dx * f * 2.7, fz = h.z + dy * f * 2.7, fy = h.y + .25 * (1 - f) + on - f * .35, m = 1 - Math.min(1, sube + sale); P.push([px * m + bx * sube + fx * sale + (1 - m - sube - sale) * px, py * m + by * sube + fy * sale + (1 - m - sube - sale) * py, pz * m + bz * sube + fz * sale + (1 - m - sube - sale) * pz]); }
    cordel(c.lat, P, f => .027 * (1 - f * .75));
  }
}
