// Trampas de Malvek, mechas y explosiones. Se dibujan desde S.minas y S.mechas, así que también se rebobinan
const TRA = { L: [], F: [] };
function brillo(c, op, s) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap(), color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.scale.setScalar(s); m.renderOrder = 6; return m; }
function minaMalla() {
  const g = new THREE.Group(), H_ = new THREE.MeshPhongMaterial({ color: '#2b2834', flatShading: true, shininess: 40, specular: '#4a4458' }), B = new THREE.MeshPhongMaterial({ color: '#7d5a42', flatShading: true, shininess: 40, specular: '#6b4c39' }), pon_ = (G, M, x, y, z) => { const m = new THREE.Mesh(G, M); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  pon_(new THREE.CylinderGeometry(.19, .27, .09, 8), H_, 0, .045, 0); pon_(new THREE.CylinderGeometry(.21, .215, .025, 8), B, 0, .085, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4, m = pon_(new THREE.BoxGeometry(.2, .03, .06), H_, Math.cos(a) * .3, .02, Math.sin(a) * .3); m.rotation.y = -a; m.rotation.z = -.12; }
  const o = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 5), new THREE.MeshBasicMaterial({ color: '#ffb070' })); o.position.y = .11; g.add(o); const l = brillo('#ff8a4a', .5, .9); l.position.y = .2; g.add(l); return { g, o, l };
}
function trampaPaso(t, dt) {
  for (let i = 0; i < MINA.max; i++) { const m = S.minas[i]; let c = TRA.L[i]; if (!m) { if (c) c.g.visible = false; continue; } if (c?.e !== scene) { c = TRA.L[i] = Object.assign(minaMalla(), { e: scene }); scene.add(c.g); } c.g.visible = true; c.g.position.set(m.x, FL[ix(m.x, m.y)], m.y); c.g.scale.setScalar(Math.min(1, .4 + m.t * 2)); const v = m.t < .9 ? .25 : .55 + .45 * Math.sin(t * 5 + i); c.l.material.opacity = v * .55; c.o.material.color.set('#ff9a5a').multiplyScalar(.4 + v * .7); }
  for (let i = 0; i < 2; i++) { const m = S.mechas[i]; let c = TRA.F[i]; if (!m) { if (c) c.l.visible = false; continue; } if (c?.e !== scene) { c = TRA.F[i] = { e: scene, l: brillo('#ffb068', 1, 1.6) }; scene.add(c.l); } c.l.visible = true; c.l.position.set(m.x, FL[ix(clamp(m.x, WX, WR - 1), clamp(m.y, 0, H - 1))] + .4, m.y); c.l.scale.setScalar(1.1 + Math.random() * .9); if (Math.random() < dt * 22) chispas({ x: m.x, y: m.y, z: c.l.position.y, n: 3, suelo: .03 }); }
  // Bolas de fuego y humo vivas
  TRA.V = (TRA.V || []).filter(b => { b.t += dt; if (b.t > 2.6 || b.e !== scene) { b.g.parent?.remove(b.g); for (const m of b.P) m.material.dispose(); return false; }
    for (const m of b.P) { const u = m.userData, q = b.t / u.d, k = 1 - Math.exp(-b.t * u.v); if (q >= 1) { m.visible = false; continue; } m.position.set(b.x + u.x * k, b.z + u.y * k + (u.f ? 0 : b.t * .5), b.y + u.w * k); m.scale.setScalar(u.s * (.35 + .65 * k) * (u.f ? 1 : 1 + b.t * .35)); m.material.opacity = u.o * (u.f ? (1 - q) ** 1.6 : Math.min(1, b.t * 7) * (1 - q) ** 1.2); m.material.rotation = u.g + b.t * u.gi; } return true; });
}
function boom(f) {
  const g = new THREE.Group(), P = [], a_ = (map, c, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: c, transparent: true, depthWrite: false, depthTest: !o.f, opacity: 0, blending: o.f ? THREE.AdditiveBlending : THREE.NormalBlending })); m.userData = o; m.renderOrder = o.f ? 9 : 8; g.add(m); P.push(m); }, r = f.r, R_ = (a, b) => a + Math.random() * (b - a);
  a_(glowMap(), '#ffc890', { f: 1, x: 0, y: .8, w: 0, s: r * 4.4, d: .5, v: 30, o: 1, g: 0, gi: 0 });
  for (let i = 0; i < 16; i++) { const a = R_(0, 6.28), q = Math.sqrt(Math.random()) * r * .72; a_(volutaMapa(), ['#ff8a3c', '#ffb468', '#e0502a'][i % 3], { f: 1, x: Math.cos(a) * q, w: Math.sin(a) * q, y: R_(.4, 2), s: R_(1.5, 2.7), d: R_(.5, .95), v: 8, o: 1, g: a, gi: R_(-1, 1) }); }
  for (let i = 0; i < 22; i++) { const a = R_(0, 6.28), q = Math.sqrt(Math.random()) * r * .95; a_(volutaMapa(), ['#8f8498', '#6d6378', '#a59aae'][i % 3], { x: Math.cos(a) * q, w: Math.sin(a) * q, y: R_(.5, 2.4), s: R_(1.8, 3), d: R_(1.4, 2.6), v: 4, o: .9, g: a, gi: R_(-.4, .4) }); }
  scene.add(g); (TRA.V ||= []).push({ e: scene, g, P, t: 0, x: f.x, y: f.y, z: f.z }); for (let i = 0; i < 3; i++) chispas({ x: f.x + R_(-.4, .4), y: f.y + R_(-.4, .4), z: f.z + .5, n: 22, suelo: f.z + .03 });
}
