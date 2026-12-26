// La cadena del preso: sale de una argolla de la pared y acaba en un collar al cuello del héroe. Tiene peso, se arrastra y cae al abrir la celda
const CAD = { n: 44, l: .105, on: false };
function cadenaInit() {
  CAD.on = !!NIV.cepo; if (!CAD.on) return; const s = CAD.l / 1.35, p = [], R = Array.from({ length: 8 }, (_, i) => [s * .85 * Math.cos(i * .7854), s * .4 * Math.sin(i * .7854)]), t = s * .15;
  // Eslabón: aro alargado de sección cuadrada
  for (let i = 0; i < 8; i++) { const [x0, y0] = R[i], [x1, y1] = R[(i + 1) % 8], k = (x, y, d) => { const l = Math.hypot(x / .85, y / .4); return [x * (1 + d * t / l * .9), y * (1 + d * t / l * 2)]; }, q = d => [k(x0, y0, d), k(x1, y1, d)], [a, b] = q(1), [c, e] = q(-1); for (const Q of [[[...a, t], [...b, t], [...e, t], [...c, t]], [[...b, -t], [...a, -t], [...c, -t], [...e, -t]], [[...a, -t], [...b, -t], [...b, t], [...a, t]], [[...e, -t], [...c, -t], [...c, t], [...e, t]]]) for (const j of [0, 1, 2, 0, 2, 3]) p.push(...Q[j]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); const M = new THREE.MeshPhongMaterial({ color: '#8f869f', specular: '#8f88b0', shininess: 40, flatShading: true, side: THREE.DoubleSide });
  const Mc = M.clone(); Mc.userData.copias = 1; CAD.m = new THREE.InstancedMesh(g, Mc, CAD.n); CAD.m.frustumCulled = false; CAD.m.castShadow = true;
  CAD.aro = new THREE.Mesh(new THREE.CylinderGeometry(.098, .108, .062, 10, 1, true), M); CAD.aro.castShadow = true; for (const m of [CAD.m, CAD.aro]) { m.userData.dentro = 1; velar(m); world.add(m); }
  cadenaPon();
}
// Reparto inicial: baja por la pared, da una vuelta por el suelo y llega al cuello
function cadenaPon() {
  const [x, y, z] = NIV.cepo, h = CAD.h = FL[ix(x, z + .5)], C = spline([[x, y, z], [x, h + .5, z + .12], [x - .1, h + .04, z + .3], [x - .75, h + .04, z + .55], [x - 1.2, h + .04, z + 1.15], [x - .85, h + .04, z + 1.6], [x - .35, h + .04, z + 1.35], [x - .1, h + .06, z + 1.1]], 12), L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + C[i].distanceTo(C[i - 1])); const T = L[L.length - 1];
  CAD.p = Array.from({ length: CAD.n + 1 }, (_, i) => { const d = i / CAD.n * T; let j = 1; while (j < L.length - 1 && L[j] < d) j++; return C[j - 1].clone().lerp(C[j], (d - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1])); }); CAD.q = CAD.p.map(v => v.clone()); CAD.ya = 0;
}
const kA = new THREE.Vector3(), kB_ = new THREE.Vector3(), kC = new THREE.Vector3(), kM = new THREE.Matrix4(), kQ = new THREE.Quaternion();
function cadenaMueve(dt) {
  if (!CAD.on || !view.den) return; const { p, q, n, l } = CAD, c = chars[S.elves[0].id], atada = S.preso, [ax, ay, az] = NIV.cepo, cab = c.userData.b.head; c.updateMatrixWorld(true); kA.set(0, -.015, -.075).applyMatrix4(cab.matrixWorld);
  const N = CAD.ya ? Math.min(4, Math.max(1, Math.round(dt * 60))) : 90; CAD.ya = 1; if (dt > 0) for (let s = 0; s < N; s++) {
    for (let i = 1; i <= n; i++) { const a = p[i], b = q[i], r = a.y < CAD.h + .07 ? .6 : .97, vx = (a.x - b.x) * r, vy = (a.y - b.y) * .97, vz = (a.z - b.z) * r; b.copy(a); a.x += clamp(vx, -.2, .2); a.y += clamp(vy, -.2, .2) - .0026; a.z += clamp(vz, -.2, .2); }
    for (let k = 0; k < 16; k++) { p[0].set(ax, ay, az); if (atada) p[n].copy(kA); for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6, f = (d - l) / d, wa = i === 0 ? 0 : atada && i + 1 === n ? 1 : .5, wb = atada && i + 1 === n ? 0 : i === 0 ? 1 : .5; a.x += dx * f * wa; a.y += dy * f * wa; a.z += dz * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb; b.z -= dz * f * wb; }
      for (let i = 1; i <= n - (atada ? 1 : 0); i++) { const a = p[i]; if (a.y < CAD.h + .055) a.y = CAD.h + .055; if (a.z < az) a.z = az; } } }
  for (let i = 0; i < n; i++) { kA.copy(p[i + 1]).sub(p[i]).normalize(); kB_.set(0, 1, 0); if (Math.abs(kA.y) > .92) kB_.set(1, 0, 0); kC.crossVectors(kA, kB_).normalize(); kB_.crossVectors(kC, kA); const w = i % 2 ? .35 : 1.92, u = kC.clone().multiplyScalar(Math.cos(w)).addScaledVector(kB_, Math.sin(w)); kM.makeBasis(kA, u, kB_.crossVectors(kA, u).clone()); kM.setPosition((p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2, (p[i].z + p[i + 1].z) / 2); CAD.m.setMatrixAt(i, kM); } CAD.m.instanceMatrix.needsUpdate = true;
  const o = CAD.aro; if (atada) { o.position.set(0, -.015, .012).applyMatrix4(cab.matrixWorld); cab.getWorldQuaternion(o.quaternion); } else { const e = p[n], f = p[n - 1]; kA.set(e.x - f.x, 0, e.z - f.z).normalize(); o.position.set(e.x + kA.x * .1, Math.max(CAD.h + .07, e.y), e.z + kA.z * .1); o.quaternion.slerp(kQ.identity(), .15); }
}
