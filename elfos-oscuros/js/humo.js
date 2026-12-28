// Bomba de humo de Malvek: vuela en arco y revienta en una nube de volutas. Se dibuja desde S.humos, así que también se rebobina
const NUBE = { n: 34, L: [] };
function volutaMapa() {
  if (NUBE.map) return NUBE.map; const n = 128, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'), I = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * 2 - 1, v = j / n * 2 - 1, w = ruido(u * 2.2, v * 2.2, 3) * .5 + ruido(u * 5, v * 5, 8) * .28, d = Math.hypot(u, v) * (1 + w * .7), a = suave(.95, .1, d) * suave(1, .8, Math.hypot(u, v)) * (1.15 + .6 * w), l = clamp(.62 + .3 * w - v * .28, 0, 1) * 255, o = (j * n + i) * 4; I.data[o] = l; I.data[o + 1] = l * .97; I.data[o + 2] = Math.min(255, l * 1.08); I.data[o + 3] = clamp(a, 0, 1) * 255; }
  x.putImageData(I, 0, 0); const t = NUBE.map = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function nube(i) {
  if (NUBE.L[i]?.e === scene) return NUBE.L[i]; const g = new THREE.Group(), P = []; for (let k = 0; k < NUBE.n; k++) { const a = k * 2.4, r = Math.sqrt((k + .5) / NUBE.n), f = q => { const s = Math.sin(k * 12.9 + q * 78.2) * 43758.5; return s - Math.floor(s); }, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: volutaMapa(), color: new THREE.Color('#c9c0e0').lerp(new THREE.Color('#7c7296'), f(1) * .8), transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 7; m.userData = { a, r, y: .25 + (1 - r * .6) * f(2) * 1.7, s: 1.7 + f(3) * 1.2, g: (f(4) - .5) * .5, w: f(5) * .16, q: f(6) * 6.28 }; g.add(m); P.push(m); }
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.11, 0), new THREE.MeshPhongMaterial({ color: '#2f2b38', flatShading: true, shininess: 50 })); scene.add(g, b); return NUBE.L[i] = { e: scene, g, P, b };
}
function humoPaso(t) {
  for (let i = 0; i < 3; i++) {
    const h = S.humos[i]; if (!h) { const c = NUBE.L[i]; if (c) c.g.visible = c.b.visible = false; continue; }
    const c = nube(i), z = FL[ix(h.x, h.y)], vuela_ = h.t < 0; c.b.visible = vuela_; c.g.visible = !vuela_;
    if (vuela_) { const k = 1 + h.t / HUMO.vuela; c.b.position.set(h.X + (h.x - h.X) * k, h.Z + (z + .1 - h.Z) * k + Math.sin(k * Math.PI) * 1.5, h.Y + (h.y - h.Y) * k); c.b.rotation.set(t * 9, t * 7, 0); continue; }
    const fin = suave(h.d, h.d - 2, h.t); for (const m of c.P) { const u = m.userData, k = 1 - Math.exp(-Math.max(0, h.t - u.w) * 3.4), A = u.a + h.t * .1; m.position.set(h.x + Math.cos(A) * u.r * h.r * .82 * k, z + .2 + u.y * k + h.t * .05, h.y + Math.sin(A) * u.r * h.r * .82 * k); m.scale.setScalar(u.s * (.25 + .75 * k) * (1 + h.t * .03)); m.material.rotation = u.q + h.t * u.g; m.material.opacity = .95 * Math.min(1, k * 1.6) * fin; }
  }
}
