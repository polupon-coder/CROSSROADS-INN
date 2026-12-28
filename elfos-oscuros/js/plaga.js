// Ratas y cucarachas: solo ambiente. Van pegadas a las paredes, se paran a olisquear y huyen de quien se acerque
const PLAGA = { r: [], c: [] };
const pisable = (x, y) => { if (x < WX + .3 || y < .3 || x > WR - .3 || y > H - .3) return false; const i = ix(x, y); return !TALL[i] && !LOW[i] && !WAT[i] && !STA[i]; };
const paso_ = (a, x, y, r) => pisable(x, y) && pisable(x + r, y) && pisable(x - r, y) && pisable(x, y + r) && pisable(x, y - r) && Math.abs(FL[ix(x, y)] - a.z) < .05;
async function plagaInit(yo) {
  PLAGA.r = []; PLAGA.c = []; PLAGA.on = !!NIV.ratas; if (!PLAGA.on) return; await loadFigure('rt'); if (yo && !yo()) return;
  if (!FIGC.rt_cola) { /* cola apagada: clara y al sol parecía un aro bajo la rata */ FIGC.rt_cola = 1; const D = figureData('rata'), I = D.g.attributes.skinIndex, C = D.g.attributes.color, q = D.bones.map(b => b[0].startsWith('cola')); for (let i = 0; i < C.count; i++) if (q[I.getX(i)]) { const l = (C.getX(i) + C.getY(i) + C.getZ(i)) / 3; C.setXYZ(i, l * .42, l * .34, l * .38); } C.needsUpdate = true; }
  const az = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  NIV.ratas.forEach(([x, y], i) => { const m = figure('rt'); m.scale.multiplyScalar(.6); for (const h of m.userData.gh || []) h.visible = false; if (NIV.dentro(x, y)) velar(m); world.add(m); PLAGA.r.push({ m, x, y, z: FL[ix(x, y)], dir: az(i) * 6.28, mov: 0, run: false, ph: 0, act: 0, t: az(i + 9) * 3, bx: x, by: y }); });
  // Cucaracha: caparazón por segmentos, cabeza, antenas y dos juegos de patas que se alternan
  const C = new THREE.Color(), hace = L => { const p = [], c = []; for (const [T, col] of L) { C.set(col); for (const v of T) { p.push(...v); c.push(C.r, C.g, C.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  const S_ = [[-.5, .02, .03], [-.42, .15, .1], [-.2, .21, .15], [.06, .21, .16], [.12, .2, .15], [.3, .16, .12], [.34, .1, .08], [.46, .07, .05], [.5, .02, .03]], cu = [], tono = ['#3a1a20', '#5a262a', '#6b2f2c', '#5a262a', '#7a3a30', '#8a4a38', '#3a1a20', '#2c1518'];
  for (let i = 0; i < S_.length - 1; i++) for (let j = 0; j < 5; j++) { const q = ([x, w, h], a) => [x, .05 + h * Math.sin(a), w * Math.cos(a)], a = j / 5 * Math.PI, b = (j + 1) / 5 * Math.PI, A = q(S_[i], a), B = q(S_[i + 1], a), D = q(S_[i + 1], b), E = q(S_[i], b); cu.push([[A, E, D], tono[i]], [[A, D, B], j % 2 ? tono[i] : tono[(i + 1) % 8]]); }
  const palo = (L, a, b, w, col) => { const d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(...d) || 1, n = [-d[1] / l * w, d[0] / l * w]; L.push([[[a[0] - n[0], a[1], a[2] - n[1]], [b[0], b[1], b[2]], [a[0] + n[0], a[1], a[2] + n[1]]], col]); };
  for (const s of [-1, 1]) { palo(cu, [.46, .07, s * .03], [.78, .12, s * .2], .012, '#5a3230'); palo(cu, [.76, .12, s * .19], [1.02, .06, s * .12], .01, '#5a3230'); }
  const patas = q => { const L = []; for (const [i, x] of [[0, .24], [1, .02], [2, -.18]]) for (const s of [-1, 1]) if ((i + (s > 0)) % 2 === q) { const k = [x + [.12, 0, -.14][i], .13, s * .33], f = [x + [.24, -.04, -.34][i], .0, s * .5]; palo(L, [x, .07, s * .13], k, .024, '#4a2424'); palo(L, k, f, .02, '#4a2424'); } return hace(L); };
  const M = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, shininess: 50, specular: '#5e444c' }); M.userData.copias = 1; velo(M); const D = NIV.cucarachas, n = D.reduce((s, d) => s + d[2], 0);
  PLAGA.g = [hace(cu), patas(0), patas(1)].map(g => { const m = new THREE.InstancedMesh(g, M, n); m.frustumCulled = false; m.userData.dentro = 1; m.castShadow = false; m.receiveShadow = true; world.add(m); return m; });
  let i = 0; for (const [x, y, k] of D) for (let j = 0; j < k; j++, i++) { let a, b, v = 0; const h = FL[ix(x, y)]; do { a = x + (az(i * 3 + v) - .5) * 2.4; b = y + (az(i * 3 + 1 + v) - .5) * 2.4; v += 17; } while (!paso_({ z: h }, a, b, .12) && v < 400); PLAGA.c.push({ x: a, y: b, z: h, dir: az(i * 3 + 2) * 6.28, t: az(i) * 4, v: 0, ph: 0, s: .085 + az(i + 50) * .045 }); }
}
// Un paso: elige rumbo, corre un tramo y se para. Si topa, gira hacia donde haya sitio
function anda(a, dt, r, miedo, lento, rapido, quieto) {
  let sx = 0, sy = 0; for (const o of [S.elves[0], ...S.guards]) { if (o.st === 'off' || o.st === 'dead' || (view.tumba && o.elf)) continue; const X = a.x - o.x, Y = a.y - o.y, d = Math.hypot(X, Y); if (d < miedo) { sx += X / (d || 1); sy += Y / (d || 1); } }
  if (sx || sy) { if (!a.huye) a.rumbo = Math.atan2(sy, sx) + (Math.random() - .5) * .9; a.huye = .7; a.v = rapido; a.t = .6; } else a.huye = Math.max(0, (a.huye || 0) - dt);
  if ((a.t -= dt) <= 0) { if (a.v > 0 && !a.huye) { a.v = 0; a.t = quieto * (.4 + Math.random() * 1.6); } else { a.v = lento * (.7 + Math.random() * .7); a.t = .3 + Math.random() * 1.1; a.rumbo = a.dir + (Math.random() - .5) * 2.6; if (a.bx !== undefined && Math.hypot(a.x - a.bx, a.y - a.by) > 5) a.rumbo = Math.atan2(a.by - a.y, a.bx - a.x); } }
  if (a.v > 0) { const d = Math.atan2(Math.sin(a.rumbo - a.dir), Math.cos(a.rumbo - a.dir)); a.dir += clamp(d, -1, 1) * Math.min(1, dt * 11); const q = a.v * dt, x = a.x + Math.cos(a.dir) * q, y = a.y + Math.sin(a.dir) * q; if (paso_(a, x, y, r)) { a.x = x; a.y = y; a.ph += q; } else { let k = 1; for (const g of [.5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) if (paso_(a, a.x + Math.cos(a.dir + g) * .3, a.y + Math.sin(a.dir + g) * .3, r)) { a.rumbo = a.dir + g; k = 0; break; } if (k) a.v = 0; } }
}
const pM = new THREE.Matrix4(), pQ = new THREE.Quaternion(), pV = new THREE.Vector3(), pE = new THREE.Vector3(), pY = new THREE.Vector3(0, 1, 0);
function plagaMueve(t, dt) {
  if (!PLAGA.on || !PLAGA.g) return; dt = Math.min(dt, .05);
  for (const a of PLAGA.r) { const d = enDen(a.x, a.y); a.m.visible = d === view.den && Math.hypot(a.x - view.tx, a.y - view.tz) < 24; if (!a.m.visible) continue; anda(a, dt, .16, 2, 1, 3.2, 1.8); a.mov = a.v; a.run = a.v > 2; pose(a.m, { ...a, z: a.z + .02 }, t + a.bx, dt); }
  if (!view.den) return; PLAGA.c.forEach((a, i) => { anda(a, dt, .08, 1.5, .9, 2.3, 2.6); pE.setScalar(a.s); pV.set(a.x, a.z + .04, a.y); for (let k = 0; k < 3; k++) { pQ.setFromAxisAngle(pY, -a.dir + (k && a.v > 0 ? Math.sin(a.ph * 60 + k * Math.PI) * .22 : 0)); PLAGA.g[k].setMatrixAt(i, pM.compose(pV, pQ, pE)); } }); for (const g of PLAGA.g) g.instanceMatrix.needsUpdate = true;
}
