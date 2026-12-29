// Cadenas con grillete colgadas de los muros: cada una pesa, se mece cuando alguien la roza o cuando algo estalla cerca, y se queda quieta sola
// Sitios: x, z, hacia el muro, y a qué distancia queda la roca a 1.75, 1.3 y .85 de altura (medido de antemano)
const COLG_S = {
  m1: [[7.5,4.5,0,-1,0.56,0.56,0.56],[-18.5,3.5,0,-1,0.87,0.83,0.82],[3.5,4.5,0,-1,0.67,0.63,0.54],[24.5,4.5,0,-1,0.31,0.3,0.29],[-16.5,4.5,0,-1,0.56,0.54,0.47],[12.5,9.5,0,-1,0.42,0.38,0.35],[-24.5,4.5,0,-1,0.53,0.53,0.53],[-0.5,13.5,0,-1,0.48,0.44,0.4],[7.5,19.5,0,-1,0.37,0.38,0.39],[25.5,7.5,1,0,0.48,0.49,0.46],[6.5,13.5,-1,0,0.48,0.48,0.46],[-20.5,4.5,0,-1,0.39,0.38,0.36],[-10.5,13.5,-1,0,0.52,0.49,0.46],[14.5,19.5,1,0,0.44,0.43,0.41]],
  m2: [[53.5,3.5,0,-1,0.53,0.52,0.45],[19.5,1.5,0,-1,0.5,0.5,0.57],[29.5,5.5,0,-1,0.65,0.65,0.5],[34.5,26.5,0,-1,0.48,0.48,0.47],[24.5,25.5,0,-1,0.32,0.34,0.36],[49.5,3.5,0,-1,0.59,0.59,0.58],[30.5,24.5,0,-1,0.32,0.32,0.31],[27.5,1.5,0,-1,0.39,0.39,0.35],[11.5,14.5,-1,0,0.32,0.29,0.25],[41.5,8.5,-1,0,0.45,0.45,0.4],[14.5,1.5,1,0,0.62,0.6,0.57],[43.5,5.5,1,0,0.58,0.57,0.54],[4.5,8.5,0,-1,0.42,0.41,0.34],[22.5,23.5,1,0,0.61,0.6,0.58]],
  m3: [[46.5,1.5,0,-1,0.48,0.4,0.42],[20.5,5.5,0,-1,0.36,0.36,0.36],[26.5,31.5,0,-1,0.54,0.54,0.52],[36.5,31.5,0,-1,0.27,0.26,0.25],[59.5,1.5,0,-1,0.59,0.59,0.56],[1.5,15.5,0,-1,0.61,0.6,0.59],[55.5,1.5,0,-1,0.48,0.44,0.39]],
  m4: [[27.5,39.5,0,-1,0.47,0.46,0.43],[17.5,42.5,0,-1,0.47,0.42,0.37],[45.5,7.5,0,-1,0.58,0.56,0.54],[38.5,42.5,0,-1,0.42,0.4,0.38],[27.5,3.5,0,-1,0.38,0.41,0.3],[14.5,42.5,0,-1,0.37,0.55,0.48],[42.5,7.5,0,-1,0.4,0.28,0.26]],
  m5: [[41.5,45.5,0,-1,0.61,0.57,0.55],[15.5,44.5,0,-1,0.72,0.72,0.64],[5.5,15.5,0,-1,0.5,0.49,0.47],[7.5,41.5,0,-1,0.48,0.55,0.56],[35.5,39.5,0,-1,0.44,0.42,0.38],[42.5,3.5,0,-1,0.42,0.38,0.36]]
};
const COLG = { n: 13, l: .08, L: [], m: null, g: null, a: null };
function colgantesInit() {
  COLG.L = []; COLG.m = null; for (const [x, z, dx, dz, ...F] of COLG_S[NIV.id] || []) if (!NIV.cepo || Math.hypot(NIV.cepo[0] - x, NIV.cepo[2] - z) > 3) colganteNueva(x, z, dx, dz, FL[ix(x, z)], F, hashC(x, z));
  if (!COLG.L.length) return; const M = new THREE.MeshPhongMaterial({ color: '#7a7288', specular: '#a39cc4', shininess: 38, flatShading: true, side: THREE.DoubleSide }), N = COLG.L.length; M.userData.copias = 1; const pon = (g, n) => { const m = new THREE.InstancedMesh(g, M, n); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.userData.fijo = 1; world.add(m); return m; };
  COLG.m = pon(eslabonG(COLG.l), N * COLG.n); COLG.a = pon(new THREE.TorusGeometry(.06, .015, 6, 14), N); /* argolla del muro */ COLG.g = pon(new THREE.LatheGeometry([[.062, -.026], [.074, -.026], [.078, -.018], [.074, 0], [.078, .018], [.074, .026], [.062, .026], [.062, -.026]].map(q => new THREE.Vector2(...q)), 14), N); COLG.L.forEach((c, i) => { colgantePaso(c, 1 / 60, 50); colgantePinta(c, i); });
}
const hashC = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function colganteNueva(x, z, dx, dz, fl, F, h) {
  const n = COLG.n - (h * 997 % 1 > .6 ? 3 : 0), y = fl + 1.75, ax = x + dx * (F[0] - .05), az = z + dz * (F[0] - .05), P = Array.from({ length: n + 1 }, (_, i) => new V3(ax, y - i * COLG.l, az)); COLG.L.push({ x: ax, z: az, y, dx, dz, n, p: P, q: P.map(v => v.clone()), d: F.map(f => x * dx + z * dz + f - .035), fl, quieta: 0, t: 0 });
}
const colgaEmpuja = [];
function colgantePaso(c, h, veces) {
  const { p, q, n } = c, l = COLG.l, cx = c.x, cz = c.z; let mx = 0; for (let v = 0; v < veces; v++) {
    for (let i = 1; i <= n; i++) { const a = p[i], b = q[i], k = .986, X = (a.x - b.x) * k, Y = (a.y - b.y) * k, Z = (a.z - b.z) * k; b.copy(a); a.x += clamp(X, -.12, .12); a.y += clamp(Y, -.12, .12) - .0036 * (h * 60) ** 2; a.z += clamp(Z, -.12, .12); if (v === veces - 1) mx = Math.max(mx, Math.abs(X) + Math.abs(Z)); }
    for (let k = 0; k < 14; k++) { p[0].set(cx, c.y, cz); for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, D = Math.hypot(X, Y, Z) || 1e-6, f = (D - l) / D, wa = i ? (i === n - 1 ? .8 : .5) : 0, wb = i ? 1 - wa : 1; a.x += X * f * wa; a.y += Y * f * wa; a.z += Z * f * wa; b.x -= X * f * wb; b.y -= Y * f * wb; b.z -= Z * f * wb; }
      for (let i = 1; i <= n; i++) { const a = p[i], y = a.y - c.fl, m = y > 1.3 ? c.d[1] + (c.d[0] - c.d[1]) * Math.min(1, (y - 1.3) / .45) : c.d[2] + (c.d[1] - c.d[2]) * Math.max(0, Math.min(1, (y - .85) / .45)), e = a.x * c.dx + a.z * c.dz - m + (i === n ? .03 : 0); if (e > 0) { a.x -= c.dx * e; a.z -= c.dz * e; } if (y < .07) a.y = c.fl + .07;
        for (const o of colgaEmpuja) { const X = a.x - o.x, Z = a.z - o.z, D = Math.hypot(X, Z); if (D < o.r && y < o.h) { const f = (o.r - D) / (D || .01); a.x += X * f; a.z += Z * f; } } } } } return mx;
}
const colM = new THREE.Matrix4(), colQ = new THREE.Quaternion(), colX = new THREE.Vector3(), colY = new THREE.Vector3(), colZ = new THREE.Vector3(), colU = new THREE.Vector3(1, 1, 1);
function colgantePinta(c, j) {
  const { p, n } = c; for (let i = 0; i < COLG.n; i++) { if (i >= n) { COLG.m.setMatrixAt(j * COLG.n + i, hid); continue; } colX.copy(p[i + 1]).sub(p[i]).normalize(); colZ.set(c.dz, 0, -c.dx); colY.crossVectors(colZ, colX).normalize(); colZ.crossVectors(colX, colY); if (i % 2) { const k = colY.clone(); colY.copy(colZ); colZ.copy(k).negate(); } colM.makeBasis(colX, colY, colZ).setPosition((p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2, (p[i].z + p[i + 1].z) / 2); COLG.m.setMatrixAt(j * COLG.n + i, colM); }
  const f = p[n], T = colX.copy(p[n]).sub(p[n - 1]).normalize(); colZ.set(c.dx, 0, c.dz); colQ.setFromUnitVectors(colU.set(0, 1, 0), colZ); colU.set(1, 1, 1); COLG.g.setMatrixAt(j, colM.compose(colY.copy(f).addScaledVector(T, .07), colQ, colU)); colQ.setFromUnitVectors(colZ.set(0, 0, 1), colY.set(c.dz, 0, -c.dx)); COLG.a.setMatrixAt(j, colM.compose(colY.set(c.x + c.dx * .015, c.y + .03, c.z + c.dz * .015), colQ, colU)); COLG.m.instanceMatrix.needsUpdate = COLG.g.instanceMatrix.needsUpdate = COLG.a.instanceMatrix.needsUpdate = true;
}
function colgantesMueve(dt) {
  if (!COLG.m || COLG.m.parent !== world || !(dt > 0)) return; COLG.r = Math.min(.1, (COLG.r || 0) + dt); const n = Math.floor(COLG.r * 60); if (!n) return; COLG.r -= n / 60; const bo = FIS.boom, A = [...S.elves, ...S.guards]; for (let j = 0; j < COLG.L.length; j++) { const c = COLG.L[j]; if (Math.hypot(c.x - view.tx, c.z - view.tz) > 22) continue; colgaEmpuja.length = 0;
    for (const a of A) { if (a.st === 'off' || a.aux) continue; const D = Math.hypot(a.x - c.x, a.y - c.z); if (D < 1.1 && Math.abs((a.z || 0) - c.fl) < 1) { const cae = a.st === 'dead' || a.hp <= 0; colgaEmpuja.push({ x: a.x, z: a.y, r: .24, h: cae ? .35 : 1.7 }); if (D < .6 && a.mov && c.quieta > 20 && S.t - (c.son || -9) > 3) { c.son = S.t; hooks.sound('cadena'); } } }
    if (bo && c.bo !== bo) { c.bo = bo; const X = c.x - bo.x, Z = c.z - bo.z, D = Math.hypot(X, Z); if (D < bo.r * 3.2) { const f = .11 * (1 - D / (bo.r * 3.4)); c.p.forEach((v, i) => { if (i) { c.q[i].x -= X / (D || 1) * f * i / c.n * (.6 + hashC(i, j)); c.q[i].z -= Z / (D || 1) * f * i / c.n; c.q[i].y -= f * .5 * i / c.n; } }); c.quieta = 0; } }
    if (!colgaEmpuja.length && c.quieta > 40) continue; const m = colgantePaso(c, 1 / 60, n); c.quieta = m < 5e-4 ? c.quieta + 1 : 0; colgantePinta(c, j); }
}
