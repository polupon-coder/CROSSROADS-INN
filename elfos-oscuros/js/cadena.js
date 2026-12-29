// La cadena del preso: sale de una argolla de la pared y acaba en un collar al cuello del héroe. Tiene peso, se arrastra y cae al abrir la celda
const CAD = { n: 58, l: .08, on: false, inc: new THREE.Quaternion().setFromEuler(new THREE.Euler(.16, 0, 0)) };
function cadenaInit() {
  CAD.de = NIV.cadena || (NIV.cepo && { a: 'es', de: NIV.cepo, pared: 1, atada: S => S.preso }); CAD.on = !!CAD.de; if (!CAD.on) return; CAD.incl = CAD.de.giro ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...CAD.de.giro)) : CAD.inc; const g = eslabonG(CAD.l); const M = new THREE.MeshPhongMaterial({ color: '#5a5364', specular: '#8f88b0', shininess: 40, flatShading: true, side: THREE.DoubleSide });
  const Mc = M.clone(); Mc.userData.copias = 1; CAD.m = new THREE.InstancedMesh(g, Mc, CAD.n); CAD.m.frustumCulled = false; CAD.m.castShadow = true;
  CAD.aro = collar(); for (const m of [CAD.m, CAD.aro]) { m.traverse(q => { if (q.isMesh) { q.userData.dentro = 1; q.renderOrder = 9; q.material.transparent = true; } }) /* se pinta tras la silueta lila del héroe, que si no la teñiría */; velar(m); world.add(m); }
  cadenaPon();
}
// Eslabón de largo l: aro alargado de sección cuadrada, siempre cerrado
function eslabonG(l_) {
  const s = l_ / 1.35, p = [], R = Array.from({ length: 8 }, (_, i) => [s * .85 * Math.cos(i * .7854), s * .4 * Math.sin(i * .7854)]), t = s * .15;
  for (let i = 0; i < 8; i++) { const [x0, y0] = R[i], [x1, y1] = R[(i + 1) % 8], k = (x, y, d) => { const l = Math.hypot(x / .85, y / .4); return [x * (1 + d * t / l * .9), y * (1 + d * t / l * 2)]; }, q = d => [k(x0, y0, d), k(x1, y1, d)], [a, b] = q(1), [c, e] = q(-1); for (const Q of [[[...a, t], [...b, t], [...e, t], [...c, t]], [[...b, -t], [...a, -t], [...c, -t], [...e, -t]], [[...a, -t], [...b, -t], [...b, t], [...a, t]], [[...e, -t], [...c, -t], [...c, t], [...e, t]]]) for (const j of [0, 1, 2, 0, 2, 3]) p.push(...Q[j]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
// Collar de hierro: banda ceñida con dos rebordes, bisagra a un lado, cierre remachado delante y la anilla de la cadena detrás. Origen: centro del cuello
function collar() {
  const G = new THREE.Group(), H = new THREE.MeshPhongMaterial({ color: '#37323f', specular: '#8a84a8', shininess: 34, flatShading: true, side: THREE.DoubleSide }), O = new THREE.MeshPhongMaterial({ color: '#191620', specular: '#5a5570', shininess: 20, flatShading: true }), N = 22;
  const mete = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = true; G.add(q); return q; }, V = (r, y) => new THREE.Vector2(r, y);
  mete(new THREE.LatheGeometry([V(.066, -.021), V(.076, -.022), V(.0785, -.017), V(.0785, -.013), V(.075, -.01), V(.075, .01), V(.0785, .013), V(.0785, .017), V(.076, .022), V(.066, .021), V(.066, -.021)], N), H);
  mete(new THREE.CylinderGeometry(.0085, .0085, .05, 7), O, .079, 0, 0); mete(new THREE.BoxGeometry(.04, .034, .012), O, 0, 0, .077); mete(new THREE.CylinderGeometry(.005, .005, .006, 6), H, 0, .004, .085, Math.PI / 2); mete(new THREE.BoxGeometry(.004, .012, .006), H, 0, -.006, .0835);
  for (const a of [.55, 1.05, 2.2, -.55, -1.05, -2.2]) mete(new THREE.SphereGeometry(.0055, 6, 4), O, Math.sin(a) * .076, 0, Math.cos(a) * .076);
  mete(new THREE.BoxGeometry(.03, .024, .014), O, 0, 0, -.078); mete(new THREE.TorusGeometry(.0175, .0046, 6, 14), H, 0, -.008, -.097, 0, Math.PI / 2, 0); return G;
}
// Reparto inicial: baja por la pared, da una vuelta por el suelo y llega al cuello
function cadenaPon() {
  const [x, y, z] = CAD.de.de, h = CAD.h = FL[ix(x, z + .5)], C = spline(CAD.de.camino || [[x, y, z], [x, h + .5, z + .12], [x - .1, h + .04, z + .3], [x - .75, h + .04, z + .55], [x - 1.2, h + .04, z + 1.15], [x - .85, h + .04, z + 1.6], [x - .35, h + .04, z + 1.35], [x - .1, h + .06, z + 1.1]], 12), L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + C[i].distanceTo(C[i - 1])); const T = L[L.length - 1];
  CAD.p = Array.from({ length: CAD.n + 1 }, (_, i) => { const d = i / CAD.n * T; let j = 1; while (j < L.length - 1 && L[j] < d) j++; return C[j - 1].clone().lerp(C[j], (d - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1])); }); CAD.q = CAD.p.map(v => v.clone()); CAD.ya = 0;
}
const bA = new THREE.Vector3(), bD = new THREE.Vector3(), bD2 = new THREE.Vector3(), kA = new THREE.Vector3(), kB_ = new THREE.Vector3(), kC = new THREE.Vector3(), kM = new THREE.Matrix4(), kQ = new THREE.Quaternion();
function cadenaMueve(dt) {
  if (!CAD.on || !view.den) return; const { p, q, n, l } = CAD, E_ = CAD.de, c = chars[E_.a], atada = E_.atada(S), [ax, ay, az] = E_.de, cab = c.userData.b.head; c.updateMatrixWorld(true); kA.set(...(E_.anilla || [0, -.07, -.106])).applyMatrix4(cab.matrixWorld); c.userData.b.hip.getWorldPosition(bA); bD2.copy(kA).sub(bA); bD.copy(bD2).divideScalar(bD2.lengthSq() || 1);
  const N = CAD.ya ? Math.min(4, Math.max(1, Math.round(dt * 60))) : 90; CAD.ya = 1; if (dt > 0) for (let s = 0; s < N; s++) {
    for (let i = 1; i <= n; i++) { const a = p[i], b = q[i], r = a.y < CAD.h + .07 ? .6 : .97, vx = (a.x - b.x) * r, vy = (a.y - b.y) * .97, vz = (a.z - b.z) * r; b.copy(a); a.x += clamp(vx, -.2, .2); a.y += clamp(vy, -.2, .2) - .0026; a.z += clamp(vz, -.2, .2); }
    for (let k = 0; k < 22; k++) { p[0].set(ax, ay, az); if (atada) p[n].copy(kA); for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6, f = (d - l) / d, wa = i === 0 ? 0 : atada && i + 1 === n ? 1 : .5, wb = atada && i + 1 === n ? 0 : i === 0 ? 1 : .5; a.x += dx * f * wa; a.y += dy * f * wa; a.z += dz * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb; b.z -= dz * f * wb; }
      for (let i = 1; i <= n - (atada ? 1 : 0); i++) { const a = p[i]; if (a.y < CAD.h + .055) a.y = CAD.h + .055; if (E_.pared && a.z < az) a.z = az;
        if (atada && i < n - 1) { /* no atraviesa la espalda: resbala por fuera de una cápsula de la cadera al cuello */ const t = clamp((a.x - bA.x) * bD.x + (a.y - bA.y) * bD.y + (a.z - bA.z) * bD.z, 0, 1), X = a.x - bA.x - bD2.x * t, Y = a.y - bA.y - bD2.y * t, Z = a.z - bA.z - bD2.z * t, D = Math.hypot(X, Y, Z) || 1e-6, r = t > .8 ? .15 - (t - .8) * .25 : .15; if (D < r) { const f = (r - D) / D; a.x += X * f; a.y = Math.max(CAD.h + .055, a.y + Y * f); a.z = Math.max(E_.pared ? az : -99, a.z + Z * f); } } } } }
  for (let i = 0; i < n; i++) { kA.copy(p[i + 1]).sub(p[i]).normalize(); kB_.set(0, 1, 0); if (Math.abs(kA.y) > .92) kB_.set(1, 0, 0); kC.crossVectors(kA, kB_).normalize(); kB_.crossVectors(kC, kA); const w = i % 2 ? .35 : 1.92, u = kC.clone().multiplyScalar(Math.cos(w)).addScaledVector(kB_, Math.sin(w)); kM.makeBasis(kA, u, kB_.crossVectors(kA, u).clone()); kM.setPosition((p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2, (p[i].z + p[i + 1].z) / 2); CAD.m.setMatrixAt(i, kM); } CAD.m.instanceMatrix.needsUpdate = true;
  const o = CAD.aro; if (atada) { o.scale.setScalar(E_.talla || 1); o.position.set(...(E_.cuello || [0, -.062, .004])).applyMatrix4(cab.matrixWorld); cab.getWorldQuaternion(o.quaternion); o.quaternion.multiply(CAD.incl); } else { const e = p[n], f = p[n - 1]; kA.set(e.x - f.x, 0, e.z - f.z).normalize(); o.position.set(e.x + kA.x * .1, Math.max(CAD.h + .035, e.y - .03), e.z + kA.z * .1); o.quaternion.slerp(kQ.identity(), .15); }
}
