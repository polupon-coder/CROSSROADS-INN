// Luz que se mueve, estallidos de partículas, piezas que se rompen y niebla con volumen. Nada de esto decide la partida: se dibuja a partir de S y de FX, así que también se rebobina
// ---------- Luz dinámica ----------
// Hasta cuatro focos vivos a la vez, los más fuertes cerca de la vista: explosiones, mechas, trampas, faroles de las rondas y magia. Alumbran suelo, paredes, objetos y personajes
const DIN = { L: [], F: [], col: new THREE.Color() };
function destello(x, y, z, c, k, r, d) { DIN.L.push({ x, y, z, c, k, r, d, t: 0 }); if (DIN.L.length > 24) DIN.L.shift(); }
// Farol de mano de las rondas
function farolRonda() {
  const g = new THREE.Group(), H_ = new THREE.MeshPhongMaterial({ color: '#3a3038', flatShading: true, shininess: 40, specular: '#6b4c39' }), pon_ = (G, M, y) => { const m = new THREE.Mesh(G, M); m.position.y = y; g.add(m); return m; };
  pon_(new THREE.CylinderGeometry(.075, .06, .15, 6), new THREE.MeshBasicMaterial({ color: '#ffb873' }), 0); pon_(new THREE.CylinderGeometry(.02, .1, .07, 6), H_, .11); pon_(new THREE.CylinderGeometry(.085, .07, .03, 6), H_, -.085); for (let i = 0; i < 6; i++) { const a = i * 1.0472, m = pon_(new THREE.BoxGeometry(.014, .16, .014), H_, 0); m.position.x = Math.cos(a) * .072; m.position.z = Math.sin(a) * .072; } const o = pon_(new THREE.TorusGeometry(.05, .008, 4, 10), H_, .18); o.rotation.y = .6;
  const l = brillo('#ff9a50', .5, .95); g.add(l); return { g, l, e: scene, x: 0, z: 0 };
}
function dinPaso(t, dt) {
  const C = [], den = !!view.den; if (view.ce > .01 && NIV.encierro) C.push([NIV.encierro[0], 4.6, 5.3, 7.2, '#8f93e0', 5 * view.ce]); /* en la toma inicial, claridad fría en lo alto de la celda */ DIN.L = DIN.L.filter(l => (l.t += dt) < l.d); for (const l of DIN.L) C.push([l.x, l.z, l.y, l.r, l.c, l.k * (1 - l.t / l.d) ** 2]);
  for (const m of S.minas || []) if (m.t > .4) C.push([m.x, FL[ix(m.x, m.y)] + .35, m.y, 3.2, '#ff8a48', m.t < .9 ? 1.2 : 2.6 + 2 * Math.sin(t * (m.t > MINA.dura * .75 ? 14 : 5))]);
  for (const m of S.mechas || []) C.push([m.x, .6, m.y, 5.5, '#ffb068', 6 + 3 * Math.sin(t * 31) + 2 * Math.sin(t * 47)]);
  let n = 0; for (const g of S.guards) { if (g.kind !== 'rc' || g.st === 'off' || g.st === 'yace') continue; let f = DIN.F[n]; if (!f || f.e !== scene) { f = DIN.F[n] = farolRonda(); scene.add(f.g); velar(f.g); } n++; const c = chars[g.id], v = !!c && c.visible && den; f.g.visible = v; if (!v) continue;
    const cae = g.st === 'dead', b = g.dir + 1.25, fijo = cae && f.de === g.id && f.g.position.y < g.z + .3 && f.cae, s = Math.sin((g.ph || 0) * 4.2) * .05 * (g.mov ? 1 : .15); f.g.position.set(g.x + Math.cos(b) * (cae ? .75 : .4) + Math.cos(g.dir) * (.1 + s), g.z + (cae ? .1 : .92 + Math.abs(s) * .4), g.y + Math.sin(b) * (cae ? .75 : .4) + Math.sin(g.dir) * (.1 + s)); f.g.rotation.set(cae ? 1.45 : s * 2, -g.dir, cae ? 0 : s); if (!cae && c.userData.b?.hL) { const h = c.userData.b.hL.getWorldPosition(DIN.v || (DIN.v = new THREE.Vector3())); if (h.distanceToSquared(c.position) < 9) f.g.position.set(h.x, h.y - .27, h.z); } /* colgado de la izquierda: la derecha es para el arma */ if (fijo) f.g.position.copy(f.cae); f.de = g.id; f.cae = cae ? f.g.position.clone() : null; /* si arrastran el cuerpo, el farol no va detrás */ const p = (cae ? .42 : 1) * (.9 + .07 * Math.sin(t * 9.1 + g.x) + .05 * Math.sin(t * 17.3)); f.l.material.opacity = .5 * p; C.push([f.g.position.x, f.g.position.y + .25, f.g.position.z, 6.4, '#ff9c58', 5.2 * p]); }
  for (let i = n; i < DIN.F.length; i++) if (DIN.F[i]) DIN.F[i].g.visible = false;
  for (const g of S.guards) if (g.st === 'alza') C.push([g.x, g.z + 1.1, g.y, 3.6, '#8a6cff', 2.6 + .5 * Math.sin(t * 5 + g.x)]);
  const w = q => q[5] / (1 + .012 * ((q[0] - view.tx) ** 2 + (q[2] - view.tz) ** 2)); C.sort((a, b) => w(b) - w(a)); const U = LUZ.u.uDin.value, K = LUZ.u.uDinC.value;
  for (let i = 0; i < 4; i++) { const q = den && C[i]; if (!q || q[5] < .03) { U[i].w = 0; continue; } U[i].set(q[0], q[1], q[2], q[3]); DIN.col.set(q[4]); K[i].set(DIN.col.r, DIN.col.g, DIN.col.b).multiplyScalar(q[5]); }
}
// ---------- Estallidos ----------
// Esquirlas de piedra y madera que saltan, rebotan y se quedan un momento; van todas en una sola malla
const ESQ = { n: 150, L: [], i: 0, m: null, o: new THREE.Object3D(), P: [] };
function esquirlas(x, y, z, n, o = {}) {
  if (LUX.q < 1) n >>= 1; if (ESQ.m?.parent !== scene) { const M = new THREE.MeshPhongMaterial({ flatShading: true, shininess: 12, specular: '#2a2634' }); M.userData.copias = 1; velo(M); ESQ.m = new THREE.InstancedMesh(fisCanto(), M, ESQ.n); ESQ.m.frustumCulled = false; ESQ.m.castShadow = false; ESQ.m.receiveShadow = true; ESQ.L = []; for (let i = 0; i < ESQ.n; i++) ESQ.m.setMatrixAt(i, hid); scene.add(ESQ.m); }
  const R_ = (a, b) => a + Math.random() * (b - a), C_ = o.col || ['#4a4653', '#5a5360', '#3b3946']; for (let k = 0; k < n; k++) { const a = o.a !== undefined ? o.a + R_(-1, 1) * (o.abre || 1) : R_(0, 6.28), v = R_(.35, 1) * (o.v || 4), s = R_(.4, 1) * (o.s || .09), i = ESQ.i = (ESQ.i + 1) % ESQ.n, l = o.largo || 1; ESQ.L[i] = { x: x + Math.cos(a) * .15, y: y + R_(0, .5) * (o.h || 1), z: z + Math.sin(a) * .15, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: R_(.4, 1) * (o.sube || 5), a: R_(0, 6), b: R_(0, 6), ga: R_(-9, 9), gb: R_(-9, 9), sx: s * l, sy: s * R_(.35, .8), sz: s * R_(.5, 1), t: 0, d: R_(1.3, 2.3), y0: o.suelo ?? FL[ix(x, z)] ?? 0 }; ESQ.m.setColorAt(i, DIN.col.set(C_[k % C_.length])); } if (ESQ.m.instanceColor) ESQ.m.instanceColor.needsUpdate = true;
}
// Polvo que se levanta y se abre: discos blandos que reutilizan los mismos sprites
function polvo(x, y, z, n, o = {}) {
  if (n > 7) brumaGolpe(x, z, Math.min(1, n / 14));
  const R_ = (a, b) => a + Math.random() * (b - a); for (let k = 0; k < n; k++) { let p = ESQ.P.find(q => q.t >= q.d && q.m.parent === scene); if (!p) { if (ESQ.P.length > 70) ESQ.P = ESQ.P.filter(q => q.m.parent === scene); if (ESQ.P.length > 70) return; p = { m: new THREE.Sprite(new THREE.SpriteMaterial({ map: volutaMapa(), transparent: true, depthWrite: false, opacity: 0 })), t: 9, d: 0 }; p.m.renderOrder = 7; scene.add(p.m); velo(p.m.material); ESQ.P.push(p); }
    const a = o.aro ? k / n * 6.283 + R_(-.2, .2) : R_(0, 6.28), v = R_(.5, 1) * (o.v || 1); Object.assign(p, { t: 0, d: R_(.7, 1.2) * (o.d || 1), x: x + Math.cos(a) * .1, y: y + R_(.05, .2), z: z + Math.sin(a) * .1, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: R_(.1, .5) * (o.sube || 1), s: R_(.6, 1) * (o.s || .8), o: o.o || .3 }); p.m.material.color.set(o.col || '#77707e'); p.m.material.rotation = R_(0, 6); }
}
function estalloPaso(dt) {
  if (ESQ.m?.parent === scene) { let c = 0; const q = ESQ.o; ESQ.L.forEach((p, i) => { if (!p) return; c = 1; p.t += dt; if (p.t > p.d) { ESQ.m.setMatrixAt(i, hid); ESQ.L[i] = null; return; } p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (inB(p.x, p.z) && TALL[ix(p.x, p.z)]) { p.vx *= -.4; p.vz *= -.4; p.x += p.vx * dt * 2; p.z += p.vz * dt * 2; } if (p.y < p.y0 + p.sy * .6) { p.y = p.y0 + p.sy * .6; p.vy *= -.34; const f = Math.exp(-dt * 12); p.vx *= f; p.vz *= f; p.ga *= .8; p.gb *= .8; } p.a += p.ga * dt; p.b += p.gb * dt; const k = Math.min(1, (p.d - p.t) * 3); q.position.set(p.x, p.y, p.z); q.rotation.set(p.a, p.b, 0); q.scale.set(p.sx * k, p.sy * k, p.sz * k); q.updateMatrix(); ESQ.m.setMatrixAt(i, q.matrix); }); if (c) ESQ.m.instanceMatrix.needsUpdate = true; }
  for (const p of ESQ.P) { if (p.t >= p.d) { p.m.visible = false; continue; } p.t += dt; const k = Math.min(1, p.t / p.d), f = Math.exp(-p.t * 3.2); p.x += p.vx * f * dt * 2; p.z += p.vz * f * dt * 2; p.y += p.vy * dt; p.m.visible = true; p.m.position.set(p.x, p.y, p.z); p.m.scale.setScalar(p.s * (.4 + 1.3 * Math.sqrt(k))); p.m.material.opacity = p.o * Math.min(1, p.t * 14) * (1 - k) ** 1.4; }
}
// Lo que añade cada suceso. Devuelve true si no hay nada más que dibujar
function efecto(f) {
  const z = f.z ?? FL[ix(f.x, f.y)] ?? 0;
  if (f.k === 'polvo') { polvo(f.x, z, f.y, f.n || 2, { s: .5, o: .16, v: .5, col: '#6f6874' }); return true; }
  if (f.k === 'roto') { const M_ = ['#4a3a38', '#5c4a42', '#382c30', '#6b5445'], fi = fisRoto(f, z); esquirlas(f.x, z + .3, f.y, fi ? 7 : 15, { a: f.a, abre: 1.5, v: 5, sube: 4.6, s: fi ? .07 : .12, largo: 1.9, col: M_, suelo: z }); polvo(f.x, z + .2, f.y, 6, { s: 1.1, o: .3, v: 1.2, col: '#6d6068' }); return true; }
  if (f.k === 'boom') { const r = f.r; fisExplota(f, z); destello(f.x, f.y, z + 1.3, '#ffa860', 46, r * 4.2, .75); esquirlas(f.x, z + .2, f.y, 34, { v: r * 2.4, sube: 8, s: .12, suelo: z }); polvo(f.x, z + .1, f.y, 14, { aro: 1, v: r * 1.5, s: 1.5, o: .3, d: 1.5, col: '#7d7280' }); chispas({ x: f.x, y: f.y, z: z + .6, n: 36, d: 1.25, s: .06, r: .1, col: '#ff9a48', suelo: z + .03 }); return false; }
  if (f.k === 'chispas' && (f.n || 26) >= 16) destello(f.x, f.y, (f.z ?? 1.1) + .1, f.col || '#ffd9a0', 5, 3.6, .2);
  if (f.k === 'nube' && !f.n) destello(f.x, f.y, z + 1, f.col, 9, 5, .6);
  return false;
}
// ---------- Piezas que se rompen ----------
// Barriles y cajas llevan sus dos versiones en la misma malla, la entera y la rota: al romperse se cambia una por otra sin cargar nada
const ROTO = { L: [], v: {}, q: null };
function restosT(k, x, y, z, a, barril) {
  const c = ['#3a2e33', '#463841', '#54443f', '#2e262c'], M_ = i => ({ m: 'wood', c: c[i % 4], tm: 'wood', tc: c[(i + 1) % 4], e: '#5e4b4c', ev: '#5e4b4c', b: .008 }), r = i => azarO(x * 3.1, z * 1.7, i);
  k.at(x, y, z, a, () => { for (let i = 0; i < (barril ? 9 : 8); i++) { const g = r(i) * 6.28, d = .12 + r(i + 20) * .42, l = barril ? .42 : .3 + r(i + 40) * .2; k.at(Math.cos(g) * d, .02 + (i % 3) * .035, Math.sin(g) * d, r(i + 60) * 6.28, () => { if (barril) k.solid([[-l, 0, -.06], [l, 0, -.06], [l, 0, .06], [-l, 0, .06], [-l, .03, -.05], [l, .03, -.05], [l, .03, .05], [-l, .03, .05]], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], M_(i)); else k.box(-l, l, 0, .04, -.08, .08, M_(i)); }, (r(i + 80) - .5) * .2, (r(i + 90) - .5) * .5); }
    for (let i = 0; i < 2; i++) { const g = r(i + 100) * 6.28, q = .3; k.tube(Array.from({ length: barril ? 11 : 4 }, (_, j) => [Math.cos(g) * .3 + Math.cos(j * .62) * q, .03 + .05 * Math.sin(j * 1.3 + i) + .04, Math.sin(g) * .3 + Math.sin(j * .62) * q * .8]), .016, '#7d5a42', 'metal', 4); } if (barril) k.at(.3, .05, -.22, 0, () => k.lathe([[-.02, .26], [.02, .26]], 10, { m: 'wood', c: c[0], tc: c[2] }), .25, .1); });
}
async function rompeMonta(g) {
  Object.assign(ROTO, { L: [], v: {}, q: null }); if (!ROMPE.length) return; const corte = k => { const o = {}; for (const m in k.b) o[m] = k.b[m].p.length; return o; }; let mats = [];
  const q = await tramo(g, async k => { for (const c of ROMPE) { const y = altura(c.c[0], c.c[1]), a = corte(k); if (c.i < 0) k.bultos(c.c[0], c.c[1], y); else await pon(k, 'muelles', c.i, c.x, y + .02, c.y, c.a, c.s); const b = corte(k); restosT(k, c.x, y + .02, c.y, c.a || 0, c.i === 0 || c.i < 0 && (c.c[0] * 5 + c.c[1] * 3) % 3 === 2); ROTO.L.push([a, b, corte(k)]); } mats = Object.keys(k.b); }, { dentro: 1 });
  const hijos = []; q.traverse(m => { if (m.isMesh) { hijos.push(m); m.userData.fijo = 1; } }); ROTO.q = hijos.map((m, i) => ({ P: m.geometry.attributes.position, o: m.geometry.attributes.position.array.slice(), k: mats[i] })); ROMPE.forEach((c, i) => rotoPon(i, 0));
}
function rotoPon(i, si) { const [a, b, c] = ROTO.L[i]; for (const m of ROTO.q) { const A = a[m.k] || 0, B = b[m.k] || A, C = c[m.k] || B; if (C === A) continue; const P = m.P.array; if (si) { P.fill(0, A, B); if (FIS.rotos?.[i] === scene) P.fill(0, B, C); else P.set(m.o.subarray(B, C), B); } else { P.set(m.o.subarray(A, B), A); P.fill(0, B, C); } m.P.needsUpdate = true; } ROTO.v[i] = si; }
function rotoPaso() { if (ROTO.q) for (let i = 0; i < ROTO.L.length; i++) { const s = S.rotos?.[i] ? 1 : 0; if (s !== ROTO.v[i]) rotoPon(i, s); } }
// ---------- Niebla con volumen ----------
// Capas de bruma a distintas alturas, con hebras que se mueven. Cada una recoge la luz que hay en ese punto, así que se enciende junto a los fuegos y al paso de un farol
const BRUMA = { L: [], g: null };
function brumaInit() {
  BRUMA.L = []; BRUMA.g = new THREE.Group(); scene.add(BRUMA.g); const N = LUX.q > 1 ? 7 : 4, G = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  for (let i = 0; i < N; i++) { const h = .12 + 1.75 * ((i + .5) / N) ** 1.25, m = new THREE.Mesh(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...LUX.u, ...LUZ.u, uNie: NIE.tex, uNieWH: NIE.wh, uNieX: NIE.x0, uH: { value: h }, uK: { value: 1 / N }, uCe: { value: new THREE.Vector3() }, uDe: { value: 1 } },
    vertexShader: 'varying vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 p; uniform sampler2D uNie, uDet, uLzA; uniform vec2 uNieWH; uniform vec4 uLz, uDin[4]; uniform vec3 uDinC[4], uCe; uniform float uNieX, uT, uH, uK, uDe;
      void main(){ vec2 u=(p.xz-vec2(uNieX,0.))/uNieWH; if(min(min(u.x,u.y),min(1.-u.x,1.-u.y))<0.) discard; vec4 q=texture2D(uNie,u); float a=smoothstep(.25,.95,q.r)*smoothstep(.1,.55,q.b)*(1.-smoothstep(.72,1.,length(p.xz-uCe.xy)/uCe.z)); if(a<.01) discard;
        float n=texture2D(uDet,p.xz*.021+vec2(uT*.0042+uH*.17,uH*.31-uT*.0021)).b, m=texture2D(uDet,p.xz*.063+vec2(-uT*.0075+uH*.4,uT*.0052+n*.12)).b, d=smoothstep(.6,.84,n*.66+m*.44-uH*.03);
        vec3 l=texture2D(uLzA,u).rgb*uLz.x; for(int i=0;i<4;i++) if(uDin[i].w>0.){ vec3 e=uDin[i].xyz-p; float D=dot(e,e), w=max(0.,1.-D/(uDin[i].w*uDin[i].w)); l+=uDinC[i]*w*w/(1.+D*.55); }
        float g=dot(l,vec3(.3,.59,.11)); l=mix(vec3(g),l,.42)/(1.+.8*g); gl_FragColor=vec4(vec3(.085,.088,.13)+l*.12,min(.5,a*d*(1.-uH*.36)*uK*uDe)); }` })); m.frustumCulled = false; m.renderOrder = 5; m.userData.h = h; BRUMA.g.add(m); BRUMA.L.push(m); }
}
function brumaPaso(dt) {
  if (BRUMA.g?.parent !== scene) return; const v = !!view.den && LUX.q > 0 && LUZ.on && (!brumaVale() || !!NB.corta); /* con la niebla de fluido (js/bruma.js) estas láminas sobran */ BRUMA.g.visible = v; if (!v) return; const y = jefe().z, r = clamp(view.dist * 1.05, 20, 48); BRUMA.y = BRUMA.y === undefined || Math.abs(BRUMA.y - y) > 3 ? y : BRUMA.y + (y - BRUMA.y) * Math.min(1, dt * 3);
  for (const m of BRUMA.L) { m.position.set(view.tx, BRUMA.y + m.userData.h, view.tz); m.scale.set(r, 1, r); const U = m.material.uniforms; U.uCe.value.set(view.tx, view.tz, r); U.uDe.value = NIV.bruma ?? 1.1; }
}
function efectosPaso(t, dt) { dinPaso(t, dt); estalloPaso(dt); rotoPaso(); brumaPaso(dt); }
// ---------- Pisadas mojadas ----------
// Quien pisa un charco deja huellas húmedas unos metros: cada vez más flojas, y se secan solas. m: metros de agua que le quedan a cada uno
const HUE = { n: 120, dura: 11, metros: 7, L: [], i: 0, m: {}, f: {}, v: null };
function enCharco(x, y) { for (const [cx, cy, A, r] of MUN.charcas || []) { const d = Math.hypot(x - cx, y - cy); if (d > 2.6) continue; let a = Math.atan2(y - cy, x - cx); if (a < A[0]) a += G2; let i = 0; while (i < A.length - 1 && A[i + 1] <= a) i++; if (d < Math.min(r[i], r[(i + 1) % r.length]) * .85 + .04) return true; } return false; }
function suelaTex() {
  const w = 48, h = 128, k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'), I = x.createImageData(w, h), e = (u, v, cx, cy, a, b) => 1 - Math.hypot((u - cx) / a, (v - cy) / b);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / w * 2 - 1, v = j / h * 2 - 1, f = Math.max(e(u, v, .04, -.36, .82, .6), e(u, v, -.06, .62, .64, .36), e(u, v, .06, .2, .5, .62)), n = ruido(u * 3, v * 6, 3) * .1 + ruido(u * 8, v * 17, 8) * .06, o = (j * w + i) * 4; I.data[o] = I.data[o + 1] = I.data[o + 2] = 255; I.data[o + 3] = suave(.02, .26, f + n) * Math.min(1, .92 + n) * 255; } x.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(k); t.anisotropy = 4; return t;
}
function huella(x, y, h, a, zurdo, k) {
  const i = HUE.i = (HUE.i + 1) % HUE.n, P = HUE.g.attributes.position, c = Math.cos(a), s = Math.sin(a), l = .23, w = zurdo ? -.105 : .105; HUE.L[i] = { t: HUE.t, k };
  /* la punta mira hacia donde anda; el pie izquierdo es el espejo del derecho */ [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([p, q], j) => P.setXYZ(i * 4 + j, x + c * l * p - s * w * q, h + .058, y + s * l * p + c * w * q)); P.needsUpdate = true;
}
// El haz de un guardia tapa las huellas: donde mira no se ven
function bajoHaz(M) {
  if (M.userData.haz) return; M.userData.haz = 1; M.customProgramCacheKey = () => 'huella'; M.onBeforeCompile = s => { Object.assign(s.uniforms, UC); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMh;').replace('#include <project_vertex>', '#include <project_vertex>\nvMh=(modelMatrix*vec4(transformed,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMh; uniform sampler2D uVis; uniform vec2 uWH; uniform float uWX;').replace('#include <opaque_fragment>', `#include <opaque_fragment>
    { vec2 v=texture2D(uVis,vec2(vMh.x-uWX,vMh.y)/uWH).rg; gl_FragColor.a*=1.-max(smoothstep(.12,.5,v.r),smoothstep(.12,.5,v.g)*.9); }`); };
}
function huellasPaso(t, dt) {
  if (!HUE.g || HUE.v?.parent !== scene) {
    const n = HUE.n, g = HUE.g = new THREE.BufferGeometry(), I = [], U = []; for (let i = 0; i < n; i++) { I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2); U.push(0, 1, 1, 1, 1, 0, 0, 0); } g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 16), 4));
    HUE.v = new THREE.Mesh(g, HUE.mat || (HUE.mat = new THREE.MeshBasicMaterial({ map: suelaTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }))); bajoHaz(HUE.mat); HUE.v.frustumCulled = false; HUE.v.renderOrder = 1; scene.add(HUE.v); HUE.L = []; HUE.m = {}; HUE.f = {}; HUE.t = 0;
  }
  HUE.t += dt; for (const a of [...S.elves, ...S.guards]) {
    const u = chars[a.id]?.userData; if (!u?.legs?.L || u.bicho || a.st === 'off' || a.st === 'dead' || a.hp <= 0 || !(a.mov > 0)) continue; const n = Math.floor((u.w.fase || 0) * 2), an = HUE.f[a.id]; HUE.f[a.id] = n; const den = enCharco(a.x, a.y); if (den) HUE.m[a.id] = HUE.metros; const m = HUE.m[a.id]; if (!(m > 0)) continue; if (!den) HUE.m[a.id] = m - a.mov * dt; if (an === undefined || n === an || den) continue;
    const c = Math.cos(a.dir), s = Math.sin(a.dir), p = ['L', 'R'].map(q => u.b['t' + q].getWorldPosition(new V3())), i = p[0].x * c + p[0].z * s > p[1].x * c + p[1].z * s ? 0 : 1, q = p[i], x = q.x + c * .06, y = q.z + s * .06; if (!inB(x, y) || !walk(x, y) || STA[ix(x, y)] || WAT[ix(x, y)] || enCharco(x, y)) continue; huella(x, y, altura(Math.floor(x), Math.floor(y)), a.dir + (i ? .14 : -.14), !i, Math.min(1, m / HUE.metros) ** .6);
  }
  const C = HUE.g.attributes.color; let vivas = 0; HUE.L.forEach((h, i) => { if (!h) return; const v = (HUE.t - h.t) / (HUE.dura * (.45 + .55 * h.k)), k = v >= 1 ? 0 : h.k * (1 - v * v) * .95; for (let j = 0; j < 4; j++) C.setXYZW(i * 4 + j, .006, .007, .012, k); if (v >= 1) HUE.L[i] = null; else vivas++; }); HUE.v.visible = vivas > 0; if (vivas || HUE.viv) C.needsUpdate = true; HUE.viv = vivas;
}
