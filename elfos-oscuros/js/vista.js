// Dibujo en 3D: cámara, conos de visión, planes y efectos.
const view = { cam: null, tx: W / 2, tz: H / 2, dist: 30, user: false };
let R, scene, camera, chars = {}, gem = {}, dots, ringSel, ringRange, world, fxLive = [], tint;
// Medida útil de la pantalla. En un móvil en vertical la página se gira para jugar siempre en horizontal
let VW = 1, VH = 1, ROT = false; const fv = () => (NIV.ciudad ? 17 : 13) * Math.PI / 180;
function medida() { const w = window.innerWidth, h = window.innerHeight, b = document.body; ROT = h > w && matchMedia('(pointer:coarse)').matches; VW = ROT ? h : w; VH = ROT ? w : h; b.classList.toggle('rot', ROT); b.classList.toggle('ap', VH <= 480 && VW >= 560); b.classList.toggle('mv', VW <= 430); b.classList.toggle('gr', VW >= 760 || VH <= 480); b.style.setProperty('--vw', VW / 100 + 'px'); b.style.setProperty('--W', VW + 'px'); b.style.setProperty('--H', VH + 'px'); }
const punto = e => ROT ? { x: e.clientY, y: window.innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
const YAW0 = 0, PITCH0 = .93; Object.assign(view, { yaw: YAW0, pitch: PITCH0, goal: null });
const basic = (color, opacity, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, ...o });
const LILA = '#b08cff'; const COLS = { es: '#a48fe6', la: '#c9a2ff', al: '#b9b0d6', as: '#d8486c', he: '#8fa6f5' };

function initView(cv) { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; camera = new THREE.PerspectiveCamera(26, 1, 1, 320); }
// Monta el nivel actual. La ciudad se pide y se levanta por tramos, así que tarda un poco
const PX0 = matchMedia('(pointer:coarse)').matches ? 1.4 : 1.75; let turno = 0;
// Pulsación en el suelo que señala adónde ir o qué recoger: dos ondas que se abren y un resplandor
function pulso(c = '#d9c8ff') { const g = new THREE.Group(), pl = (G, op, o) => { const m = new THREE.Mesh(G, basic(c, op, o)); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; g.add(m); return m; }; g.userData.o = [0, 1].map(() => pl(new THREE.RingGeometry(.93, 1, 48), .5, { depthTest: false })); g.userData.l = pl(new THREE.PlaneGeometry(2, 2), .5, { map: glowMap(), blending: THREE.AdditiveBlending, depthTest: false }); return g; }
function pulsa(t, x, y, z, r, m = view.mark) { m.position.set(x, z, y); m.userData.o.forEach((q, i) => { const k = (t * .42 + i * .5) % 1; q.scale.setScalar(r * .82 * (.3 + .7 * Math.sqrt(k))); q.material.opacity = .58 * (1 - k) ** 1.3 * Math.min(1, k * 4); }); m.userData.l.scale.setScalar(r); m.userData.l.material.opacity = .22 + .08 * Math.sin(t * 2.4); }
// Hasta dónde oye correr cada guardia: un círculo continuo y muy tenue que parpadea despacio
function anilloOido() { const m = new THREE.Mesh(new THREE.RingGeometry(.987, 1, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#b7a4f2', transparent: true, opacity: .06, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 2; m.visible = false; return m; }
async function montaNivel(aviso = () => {}) {
  const yo = ++turno, C = !!NIV.ciudad; view.listo = false; for (const k of ['user', 'side', 'ty', 'name', 'skin', 'mira']) view[k] = undefined; Object.assign(view, { yaw: YAW0, pitch: C ? .86 : PITCH0, vuelo: null, goal: null, sigue: true, tx: S.elves[0].x, tz: S.elves[0].y, ty: S.elves[0].z });
  let G = null; if (C) { aviso('Tallando la ciudad…'); await loadPieces(); await cargaJs('js/ciudad.js'); if (yo !== turno) return false; G = new THREE.Group(); await MUN.monta(G); await rompeMonta(G); if (yo !== turno) return false; aviso('Llegan los guardias…'); await Promise.all([...new Set([...GUARDS.map(g => g.kind), ...ELVES.map(e => e.id), ...(NIV.libre ? [] : ['ep', ...ELVES.some(e => e.id === 'la') ? ['lp'] : []])])].map(k => loadFigure(k).catch(() => {}))); if (yo !== turno) return false; }
  if (scene) scene.traverse(m => { if (m.isMesh && !m.isSkinnedMesh) m.geometry.dispose(); }); chars = {}; gem = {}; fxLive = [];
  scene = new THREE.Scene(); if (C) { scene.background = new THREE.Color('#08060d'); scene.fog = new THREE.Fog('#08060d', 40, 90); scene.add(view.bov = boveda()); }
  scene.add(view.hemi = new THREE.HemisphereLight(C ? '#b9b4ea' : '#cfc8ee', C ? '#3a2438' : '#2c2444', C ? .5 : 1));
  const s = new THREE.DirectionalLight('#dfe2ff', C ? 1.85 : 2.1); s.position.set(13, 17, 15); s.target.position.set(W / 2, 0, H / 2); s.castShadow = true; s.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); Object.assign(s.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); s.shadow.bias = -.0012; s.shadow.radius = C ? 2.6 : 1.6; s.shadow.normalBias = C ? .07 : .03; scene.add(s, s.target); view.sol = s;
  const c = new THREE.DirectionalLight('#7f86e0', C ? .34 : .5); c.position.set(-10, 8, -4); scene.add(view.contra = c);
  world = G || scenery(); scene.add(world); if (C) { vistaInit(); nieblaInit(); cadenaInit(); colgantesInit(); for (const q of world.children) if (!q.userData.fuera) velar(q); }
  if (!C) {
  // Resplandor frío bajo la maqueta
  const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'), gr = x.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(140,125,215,.34)'); gr.addColorStop(1, 'rgba(140,125,215,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.6, H * 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(W / 2 - 1, -4.5, H / 2 - 1); scene.add(sh);
  }
  /* la salida solo se señala con la pulsación */ scene.add(view.mark = pulso());
  for (const e of ELVES) { scene.add(chars[e.id] = character(e.id)); }
  view.cuerpos = null; if (C && !NIV.libre) { view.cuerpos = {}; for (const [k, p] of [['es', 'ep'], ['la', 'lp']]) { if (!chars[k]) continue; const q = character(p); q.visible = false; scene.add(q); q.traverse(m => { if (m.isSkinnedMesh) q.userData.malla = m; }); view.cuerpos[k] = [q, chars[k]]; } }
  const aro = new THREE.RingGeometry(.44, .52, 6).rotateX(-Math.PI / 2);   // a quién se puede apuntar
  for (const g of GUARDS) { scene.add(chars[g.id] = window.FIGURAS?.[FIG[g.kind]] ? figure(g.kind) : character('gu')); if (g.esc) chars[g.id].scale.multiplyScalar(g.esc); const q = new THREE.Mesh(aro, basic('#f2efff', .85)); scene.add(gem[g.id] = q); scene.add(gem['o' + g.id] = anilloOido()); }
  poblar(yo); plagaInit(() => yo === turno).catch(() => {});
  dots = new THREE.InstancedMesh(new THREE.CircleGeometry(.052, 14).rotateX(-Math.PI / 2), basic('#fff', .95, { depthTest: false }), 1100); dots.frustumCulled = false; dots.renderOrder = 9; scene.add(dots); scene.add(view.meta = pulso(LILA));
  // Única marca del personaje: un aro lila
  ringSel = new THREE.Mesh(new THREE.RingGeometry(.435, .5, 48).rotateX(-Math.PI / 2), basic('#a274ff', 1)); ringSel.renderOrder = 2; scene.add(ringSel);
  ringRange = alcanceMalla(); scene.add(ringRange);
  for (const g of GUARDS) if (!window.FIGURAS?.[FIG[g.kind]]) loadFigure(g.kind).then(() => { if (yo === turno && chars[g.id]?.userData.kind === 'gu') uniforme(g.id, g.kind); }, () => {});
  if (C) for (const m of G.userData.huellas) delete m.userData.huella;
  if (C) { luxInit(MUN.haces || []); luzInit(); brumaInit(); if (yo !== turno) return false; if (LUZ.on) { view.hemi.intensity = .52; view.sol.intensity = .5; view.sol.color.set('#c3c9f2'); view.contra.intensity = .2; } } if (C) trocea(world); view.den = undefined; view.listo = true; fit(); if (C) preparaTapas(yo); return true;
}
// Vecinos del nivel: figuras que solo se ven, fuera de la simulación. Llegan después, sin hacer esperar
let gente = [];
function poblar(yo) { gente = []; for (const [k, x, y, dir, mas = {}] of NIV.vecinos || []) loadFigure(k).then(() => { if (yo !== turno) return; const m = figure(k); m.visible = false; for (const h of m.userData.gh) h.visible = false; const den = !!NIV.dentro?.(x, y); if (den) velar(m); scene.add(m); if (mas.hp === 0) Object.assign(m.userData.w, { fall: 1, ko: 9 }); gente.push({ m, den, base: dir, x, y, dir, mov: 0, ph: 0, act: 0, hp: 3, pose: 'idle', id: k, ...mas, z: FL[ix(x, y)] + (mas.z || 0), t: gente.length * .37 }); }, () => {}); }
function vecindario(t, dt, cerca, solo) {
  const h = jefe(); for (const v of gente) {
    v.m.visible = !solo && v.den === !!view.den && Math.hypot(v.x - view.tx, v.y - view.tz) < cerca; if (!v.m.visible) continue;
    const fa = STYLE[v.id]?.faena, jaleo = !fa && S.guards.some(g => (g.st === 'alert' || g.st === 'search') && Math.hypot(g.x - v.x, g.y - v.y) < 9), d = Math.hypot(h.x - v.x, h.y - v.y), q = !fa && (jaleo || d < (v.den ? 7 : 5) && v.den === !!NIV.dentro(h.x, h.y)) ? Math.atan2(h.y - v.y, h.x - v.x) : v.base, e = Math.atan2(Math.sin(q - v.dir), Math.cos(q - v.dir));
    v.dir += clamp(e, -.9, .9) * Math.min(1, dt * 3); v.act = 0; if (jaleo) { v.t += dt; if (v.t > 1.3) { v.t = 0; v.act = 1; } } // Se apartan un paso si alguien pasa pegado
    let ox = 0, oy = 0; if (!fa) for (const a of [h, ...S.guards]) { if (a.st === 'off' || a.st === 'dead') continue; const X = v.x - a.x, Y = v.y - a.y, D = Math.hypot(X, Y); if (D < .8) { ox += X / (D || 1) * (.8 - D); oy += Y / (D || 1) * (.8 - D); } }
    if (!inB(v.x + ox, v.y + oy) || v.hp <= 0 || Math.abs(FL[ix(v.x + ox, v.y + oy)] - v.z) > .05) ox = oy = 0; const s = Math.min(1, dt * 7); v.ox = (v.ox || 0) + (ox - (v.ox || 0)) * s; v.oy = (v.oy || 0) + (oy - (v.oy || 0)) * s;
    pose(v.m, { ...v, x: v.x + v.ox, y: v.y + v.oy }, t + v.x, dt);
  }
}
// ---------- Lo descubierto ----------
// En la mazmorra todo empieza a oscuras. Preso: solo su celda y el trozo de pasillo de delante. Libre: lo que alcanza a ver, y queda descubierto
const NIE = { n: 3, on: { value: 0 }, tex: { value: null }, wh: { value: new THREE.Vector2(1, 1) }, x0: { value: 0 }, gan: { value: 1 } };
function nieblaInit() { const B = MUN.B0 || MUN.base(); NIE.muro = Uint8Array.from(TALL, (t, i) => { const x = i % W + WX, y = i / W | 0; return t && MUN.den(x, y) && B[y][x - WX] === '#' && !MUN.pilares.some(([a, b]) => (x === a || x === a - 1) && (y === b || y === b - 1)) ? 1 : 0; }); // la roca tapa; los muebles y las columnas, no
  const [w, h] = NIV.oscuro.map(v => v * NIE.n); NIE.w = w; NIE.h = h; NIE.vis = new Float32Array(w * h); NIE.fin = new Float32Array(w * h); NIE.cur = new Float32Array(w * h); NIE.d = new Uint8Array(w * h * 4); const t = NIE.tex.value = new THREE.DataTexture(NIE.d, w, h); t.minFilter = t.magFilter = THREE.LinearFilter; NIE.wh.value.set(...NIV.oscuro); NIE.x0.value = WX; luxOclusion(w, h, NIE.n, NIE.d); NIE.t = 0; NIE.ya = false; }
const suave = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// Alrededor de lo descubierto queda una penumbra de unos metros: las paredes se adivinan enteras en vez de acabar en negro
function penumbra(vis, w, h, n) {
  const W_ = Math.ceil(w / n), H_ = Math.ceil(h / n), N_ = W_ * H_; if (NIE.pe?.length !== N_) { NIE.pe = new Float32Array(N_); NIE.pa = new Float32Array(N_); } let A = NIE.pe, B = NIE.pa; A.fill(0);
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const q = (j / n | 0) * W_ + (k / n | 0); if (vis[i] > A[q]) A[q] = vis[i]; }
  for (const [R_, mx] of [[4, 1], [2, 0]]) for (const [dx, dy] of [[1, 0], [0, 1]]) { for (let y = 0; y < H_; y++) for (let x = 0; x < W_; x++) { let v = 0; for (let r = -R_; r <= R_; r++) { const X = x + dx * r, Y = y + dy * r, u = X < 0 || Y < 0 || X >= W_ || Y >= H_ ? 0 : A[Y * W_ + X]; if (mx) { if (u > v) v = u; } else v += u / (R_ * 2 + 1); } B[y * W_ + x] = v; } [A, B] = [B, A]; }
  return (x, y) => { x = Math.max(0, x - .33); y = Math.max(0, y - .33); const X = Math.min(W_ - 1, x | 0), Y = Math.min(H_ - 1, y | 0), X1 = Math.min(W_ - 1, X + 1), Y1 = Math.min(H_ - 1, Y + 1), u = x - X, v = y - Y; return CORTE.pen * ((A[Y * W_ + X] * (1 - u) + A[Y * W_ + X1] * u) * (1 - v) + (A[Y1 * W_ + X] * (1 - u) + A[Y1 * W_ + X1] * u) * v); };
}
function niebla(dt) {
  NIE.on.value = view.den ? 1 : 0; NIE.gan.value += ((S.preso ? .74 : 1) - NIE.gan.value) * (NIE.ya ? 1 - Math.exp(-dt * 1.3) : 1); if (!view.den) return; const { n, w, h, vis, fin, cur, d } = NIE, e = jefe();
  if ((NIE.t -= dt) <= 0) { NIE.t = .12;
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const x = (k + .5) / n + WX, y = (j + .5) / n;
      if (S.preso) { vis[i] = NIV.preso(x, y); continue; }
      const D = Math.hypot(x - e.x, y - e.y), v = 1 - suave(...(NIV.ojo || [9, 12.5]), D); if (v <= vis[i]) continue;
      // Rayo hasta ese punto: un muro se ve por su cara, no lo que hay detrás
      let hondo = 0, ok = 1; for (let r = .3; r < D; r += .3) { const q = ix(e.x + (x - e.x) * r / D, e.y + (y - e.y) * r / D); if (NIE.muro[q]) { if ((hondo += .3) > 1.9) { ok = 0; break; } } else if (hondo) { ok = 0; break; } } if (ok) vis[i] = v; }
    const pe = S.preso ? null : penumbra(vis, w, h, n);
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { let s = 0, m = 0; for (let b = Math.max(0, j - 1); b <= Math.min(h - 1, j + 1); b++) for (let a = Math.max(0, k - 1); a <= Math.min(w - 1, k + 1); a++) { s += vis[b * w + a]; m++; } fin[i] = pe ? Math.max(s / m, pe(k / n, j / n)) : s / m; } luxFarol(w, h, n, d); }
  const q = NIE.ya ? 1 - Math.exp(-Math.max(dt, .001) * 3.4) : 1; NIE.ya = true; let c = 0; for (let i = 0; i < cur.length; i++) { const u = fin[i] - cur[i]; if (Math.abs(u) > .002) { cur[i] += u * q; d[i * 4] = cur[i] * 255; c = 1; } } if (luxFunde(w, h, d, dt) || c) NIE.tex.value.needsUpdate = true;
}
const claro = (x, y) => !view.den || !NIE.cur || x < WX || y < 0 || (x - WX) * NIE.n >= NIE.w || y * NIE.n >= NIE.h ? 1 : Math.max(0, (NIE.cur[(y * NIE.n | 0) * NIE.w + ((x - WX) * NIE.n | 0)] - CORTE.pen) / (1 - CORTE.pen)); // lo que está en penumbra no cuenta como visto
// Añade la oscuridad a un material, sea cual sea
function velo(m) {
  if (m.isShaderMaterial || m.userData.velo) return; m.userData.velo = 1; const antes = m.onBeforeCompile, clave = m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? antes.toString() : m.customProgramCacheKey();
  const vivo = m.isSpriteMaterial && m.blending === THREE.AdditiveBlending && m.color.r > m.color.b * 1.3; /* el halo de un fuego respira con él */ m.onBeforeCompile = (s, r) => { antes.call(m, s, r); s.uniforms.uNie = NIE.tex; s.uniforms.uNieOn = NIE.on; s.uniforms.uNieWH = NIE.wh; s.uniforms.uNieX = NIE.x0; s.uniforms.uGan = NIE.gan;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPo;').replace('#include <fog_vertex>', `#include <fog_vertex>\nvPo=${m.isSpriteMaterial ? 'modelMatrix[3].xyz' : m.userData.copias ? '(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz' : '(modelMatrix*vec4(transformed,1.)).xyz'};`);
    const lx = luxMat(m, s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPo;' + (lx ? LUX_V : '') + ' uniform sampler2D uNie; uniform float uNieOn; uniform vec2 uNieWH; uniform float uNieX; uniform float uGan;').replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.rgb*=uGan;\n' + (lx ? 'vec3 xFar=vec3(0.);' + luxFin(lx) : '') + '\nif(uNieOn>.5) '+(m.blending===THREE.AdditiveBlending||m.userData.luz?'gl_FragColor.rgb*=':'gl_FragColor.rgb=mix(vec3(.031,.024,.051),gl_FragColor.rgb,')+'smoothstep(.04,.96,texture2D(uNie,vec2(vPo.x-uNieX,vPo.z)/uNieWH).r*smoothstep(uNieX-.9,uNieX+.3,vPo.x))'+(m.blending===THREE.AdditiveBlending||m.userData.luz?';':');') + (lx ? '\ngl_FragColor.rgb+=xFar;' : '')); if (vivo) { s.uniforms.uLzT = LUZ.u.uLz; s.fragmentShader = s.fragmentShader.replace('varying vec3 vPo;', 'varying vec3 vPo; uniform vec4 uLzT;\n' + LLAMEA).replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.rgb*=1.+.34*llamea(vPo.xz,uLzT.w);'); } };
  m.customProgramCacheKey = () => 'velo' + (vivo ? 'v' : m.isSpriteMaterial ? 's' : m.userData.copias ? 'c' : '') + m.blending + clave; m.needsUpdate = true;
}
// El Guerrero empieza en harapos y con un hueso; su figura cambia al recuperar la armadura
function viste() { for (const k in view.cuerpos || {}) { const q = view.cuerpos[k][S.armado ? 1 : 0], c = chars[k]; if (!S.armado && k === 'es') { const { g, lo: l } = figureData('preso'), n = g.index.count - (S.hueso ? 0 : (FIGURAS.preso.hueso || 0) * 3); g.setDrawRange(0, n); if (l) l.setDrawRange(0, l.index.count - (S.hueso ? 0 : (FIGURAS.preso.hlo || 0) * 3)); } if (q === c) continue; Object.assign(q.userData.w, c.userData.w); c.visible = false; chars[k] = q; } }
const velar = g => g.traverse(o => { if (o.material) for (const m of [].concat(o.material)) velo(m); });
const NR = 44;
function camUpdate() {
  camera.fov = fv() * 360 / Math.PI; camera.near = view.vuelo?.quieto ? view.dist - view.corta : 1;
  camera.aspect = VW / VH; view.side ? camera.setViewOffset(VW, VH, -view.side, 0, VW, VH) : camera.clearViewOffset(); camera.updateProjectionMatrix();
  const { yaw: a, pitch: b, dist: d } = view; if (scene?.fog) { scene.fog.near = d + 9; scene.fog.far = d + 95; } camera.position.set(view.tx + Math.sin(a) * Math.cos(b) * d, Math.sin(b) * d, view.tz + Math.cos(a) * Math.cos(b) * d); camera.position.y += view.ty || 0; camera.lookAt(view.tx, view.ty || 0, view.tz); if (IMP.ti > .01) { const q = IMP.ti * IMP.ti * .07, n = performance.now() / 1000; camera.position.x += Math.sin(n * 71) * q; camera.position.y += Math.sin(n * 83 + 1) * q; } camera.updateMatrixWorld();
}
function fit() { medida(); if (!view.listo) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, NIV.ciudad ? view.px || PX0 : 2)); R.setSize(VW, VH, false); frame_(); }
// Encuadra la maqueta entera en el hueco libre, con cualquier giro; si la persona ha hecho zoom o ha movido la vista, se respeta
function frame_() {
  const wide = VH <= 480 && VW >= 560; view.side = 0; if (NIV.ciudad) { if (view.vuelo?.quieto) return camUpdate(); if (!view.user) { const T = 2 * Math.tan(fv()); view.dist = clamp(Math.max((wide ? 16.5 : 21) / T, 15 / T / ((VW - 130) / VH)), 24, 66); view.min = view.dist * .73; } view.fit = 70; return camUpdate(); } if (view.user) return camUpdate();
  const top = wide ? 8 : VW < 500 ? 96 : 64, bot = wide ? 8 : 24, v = new V3(), room = VW - 150; let lo = 14, hi = 90, mid = 0;
  view.tx = W / 2; view.tz = H / 2;
  for (let k = 0; k < 12; k++) { view.dist = (lo + hi) / 2; camUpdate(); let a = 1e9, b = -1e9, l = 1e9, r = -1e9; for (const x of [0, W]) for (const z of [0, H]) for (const y of [-.3, x === 0 || z === 0 ? 2.5 : .5]) { v.set(x, y, z).project(camera); const X = (v.x + 1) / 2 * VW, Y = (1 - v.y) / 2 * VH; a = Math.min(a, Y); b = Math.max(b, Y); l = Math.min(l, X); r = Math.max(r, X); } mid = (a + b) / 2; if (b - a > VH - top - bot || r - l > room) lo = view.dist; else hi = view.dist; }
  view.dist = view.fit = hi; view.min = hi * .75; const px = VH / (2 * Math.tan(fv()) * view.dist), k = (mid - (top + VH - bot) / 2) / px / Math.sin(view.pitch); view.tx += Math.sin(view.yaw) * k; view.tz += Math.cos(view.yaw) * k; camUpdate();
}
function orbit(da, db = 0) { view.goal = null; view.yaw += da; view.pitch = clamp(view.pitch + db, .5, 1.4); frame_(); }
function quarter() { const q = Math.PI / 2, base = view.goal ?? view.yaw; view.goal = Math.round((base - YAW0) / q) * q + YAW0 + q; }
// En la ciudad la cámara acompaña al héroe; si se arrastra el mapa, espera a la siguiente orden
function acompana(dt) {
  const e = jefe(), D = S.dial?.en, m = D ? { x: D[0], y: D[1] } : view.mira; /* al hablar, la cámara se desliza hacia quien habla, sin acercarse */
  if (!m && !view.sigue) return; const X = m ? m.x : e.x, Z = (m ? m.y : e.y) + (S.preso && !m ? 2.4 : 0), k = 1 - Math.exp(-dt * (D ? 2.4 : m ? 5 : 3.2)); view.tx += (X - view.tx) * k; view.tz += (Z - view.tz) * k; if (!m) view.ty = (view.ty || 0) + (e.z - (view.ty || 0)) * k; if (m && !D && Math.hypot(X - view.tx, Z - view.tz) < .3) view.mira = null; camUpdate();
}
// Vuelo de cámara para presentar la ciudad: [x, z, altura, distancia, giro, inclinación, segundos]. Un toque lo salta
const calma = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function vuelo(L) { if (calma()) return; view.vuelo = { L, i: 0, t: 0, a: [view.tx, view.tz, view.ty || 0, view.dist, view.yaw, view.pitch] }; view.vuelo.lejos = true; view.antes = { yaw: view.yaw, pitch: view.pitch, dist: view.dist }; document.body.classList.add('cine'); if (L[0][6] === 0) { view.vuelo.a = L[0].slice(0, 6); view.vuelo.i = 1; } }
// Portada: encuadre fijo y de frente. Lo que queda por delante del corte no se dibuja: [x, z, altura, distancia, giro, inclinación, corte]
function encuadraPortada(F) { view.tumba = true; view.antes = { yaw: view.yaw, pitch: view.pitch, dist: view.dist }; view.vuelo = { quieto: true }; [view.tx, view.tz, view.ty, view.dist, view.yaw, view.pitch, view.corta] = F; document.body.classList.add('cine'); }
// Al pulsar jugar se levanta mientras la cámara baja a la vista de juego
function despierta() { view.tumba = false; if (calma()) return finVuelo(); view.vuelo = { alza: true, L: [['heroe', 4.4]], i: 0, t: 0, a: [view.tx, view.tz, view.ty || 0, view.dist, view.yaw, view.pitch] }; }
function finVuelo() { if (!view.vuelo) return; view.tumba = false; view.vuelo = null; view.ce = 0; Object.assign(view, view.antes, { ty: jefe().z, sigue: true, mira: null }); const e = jefe(); view.tx = e.x; view.tz = e.y; document.body.classList.remove('cine'); frame_(); acompana(9); }
function vuela(dt) {
  if (view.vuelo.quieto) { view.ce = 1; camUpdate(); return alrededor(dt); }
  const v = view.vuelo, e = jefe(), fin = v.i === v.L.length - 1, q = v.L[v.i], b = q === 'heroe' || q[0] === 'heroe' ? [e.x, e.y + (S.preso ? 2.4 : 0), e.z, view.antes.dist, view.antes.yaw, view.antes.pitch, q[1]] : q; v.t += dt; const u = Math.min(1, v.t / b[6]), k = v.alza ? u * u * u * (u * (u * 6 - 15) + 10) : u * u * (3 - 2 * u), m = j => v.a[j] + (b[j] - v.a[j]) * k;
  view.tx = m(0); view.tz = m(1); view.ty = m(2); view.dist = m(3); view.yaw = m(4); view.pitch = m(5); v.cerca = fin ? k : 0; view.ce = v.alza ? 1 - k : 0; camUpdate(); alrededor(dt); if (u >= 1) { if (fin) finVuelo(); else { v.a = b.slice(0, 6); v.i++; v.t = 0; } }
}
// Corte macizo: lo que tapa al personaje se rebaja a la altura de una puerta y se cierra con su sección. La roca de la mazmorra siempre está seccionada
const enDen = (x, z) => !!NIV.dentro && NIV.dentro(x, z), TAPA_Y = 8.3;
function tapa(q, y) { const o = q.userData, k = y.toFixed(1); if (!(k in o.tapas)) { const t = o.tapas[k] = seccion(q, y, o.roca); if (t) { velar(t); q.add(t); } } return o.tapas[k]; }
function rebaja(q, y) { const o = q.userData; if (o.y === y) return; const s_ = o.uC.sale.value; if (o.y && (!y || y > o.y)) s_.set(o.y, 0); else s_.set(999, 1); o.y = y;  /* al volver a crecer, sale de la oscuridad poco a poco */ for (const k in o.tapas) if (o.tapas[k]) o.tapas[k].visible = false; if (y) { const t = tapa(q, y), M = o.roca === 2 && (o.max || TAPA_Y), T = M && M !== y && tapa(q, M); /* lo que sigue entero por detrás lleva su propia tapa arriba */ if (t) { t.visible = true; if (M === y) t.material.userData.solo.value = 0; } if (T) { T.visible = true; T.material.userData.solo.value = 1; } } o.uC.value = y || 999; luces_(o); }
function oculta(p, d, o, y0) { const { x0, z0, w, h, A } = o.alt, t1 = (o.caja.max.y - p[1]) / d.y; for (let t = Math.max(.3, (y0 - p[1]) / d.y); t < t1; t += .5) { const x = Math.floor(p[0] + d.x * t - x0), z = Math.floor(p[2] + d.z * t - z0); if (x >= 0 && z >= 0 && x < w && z < h && A[z * w + x] > p[1] + d.y * t + .2) return true; } return false; }
// Qué roca se rebaja: solo la que se interpone entre la cámara y el suelo por donde anda el héroe. Toda la demás se ve entera
// los: hasta dónde importa el suelo a la vista. del: qué se considera delante del héroe. cer: suelo que se despeja siempre a su alrededor. pen: luz de la penumbra
const CORTE = { los: 15, del: .4, cer: 3.5, pen: .4 };
const ZONA = { r: 26, d: null, m: null, Q: [] }, honda = i => !(TALL[i] && HT[i] > 2.4), LADOS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Suelo que hay que ver: el que se alcanza andando y queda a la vista (m = 1). Las celdas cerradas sin nada dentro no obligan a rebajar; si se ven de lado, sus paredes van enteras (m = 2)
function zona(X, Y, cx, cz) {
  const n_ = W * H; if (ZONA.d?.length !== n_) { ZONA.d = new Float32Array(n_); ZONA.m = new Uint8Array(n_); } const { d: D_, m: M_ } = ZONA, x0 = Math.floor(X), y0 = Math.floor(Y); if (!inB(x0, y0) || !honda(ix(x0, y0))) return; const L = [[x0, y0]], F_ = new Set(); D_.fill(0); D_[ix(x0, y0)] = 1;
  const ve = (x, y) => { const l = Math.hypot(x - X, y - Y), k = Math.ceil(l / .45); if (l > CORTE.los) return false; for (let i = 1; i < k; i++) if (!honda(ix(X + (x - X) * i / k, Y + (y - Y) * i / k))) return false; return true; };
  for (let n = 0; n < L.length; n++) { const [x, y] = L[n], i = ix(x, y), d = D_[i]; if (d < 6 || ve(x + .5, y + .5)) { if (M_[i] !== 1) { M_[i] = 1; ZONA.Q.push([x, y, d]); } } else if (d < 24 && !F_.has(i)) M_[i] ||= 2; if (d > ZONA.r) continue;
    for (const [a, b] of LADOS4) { const u = x + a, v = y + b; if (!inB(u, v)) continue; const k = ix(u, v); if (!honda(k) || D_[k] > 0) continue; if (REJ[k] && !REJ[i]) { const c = celda_(u, v, a, b), cerca = a * cx + b * cz < .5; if (c) { for (const e of [k, ...c]) cerca ? M_[e] ||= 2 : F_.add(e); if (vana(c)) { D_[k] = 99; continue; } } } D_[k] = d + 1; L.push([u, v]); } }
}
function celda_(x, y, a, b) { /* lo de detrás de la reja, si es un calabozo pequeño */
  const v = new Set(), L = [[x + a, y + b]]; for (let n = 0; n < L.length; n++) { const [X, Y] = L[n]; if (!inB(X, Y)) continue; const i = ix(X, Y); if (v.has(i) || !honda(i) || REJ[i]) continue; v.add(i); if (v.size > 34) return null; for (const [p, q] of LADOS4) L.push([X + p, Y + q]); } return v;
}
function vana(v) { const den = p => inB(p.x, p.y) && v.has(ix(p.x, p.y)); return !(S.elves.some(e => e.st !== 'off' && den(e)) || S.cosas.some(c => !c.hecho && den(c)) || S.guards.some(g => g.st !== 'off' && den(g)));
}
function fachadas(e, cx, cz, dt, si) {
  const M = 6, w = W + M * 2, h = H + M * 2; let f = FON.m; if (!f || f.map !== MAP || f.w !== w || f.h !== h) { f?.t.dispose(); f = FON.m = { map: MAP, w, h, v: new Float32Array(w * h), q: new Uint8Array(w * h), a: new Uint8Array(w * h * 2), k: '', vivo: 0 }; f.t = new THREE.DataTexture(f.a, w, h, THREE.RGFormat); f.t.minFilter = f.t.magFilter = THREE.NearestFilter; f.t.unpackAlignment = 1; f.t.needsUpdate = true; FON.u.uFon.value = f.t; FON.u.uFonW.value.set(WX - M, -M, 1 / w, 1 / h); }
  const lib = view.sigue ? 0 : 1, k = !si ? 'no' : [Math.floor(e.x * 2), Math.floor(e.y * 2), Math.round(Math.atan2(cx, cz) * 25), Math.round(view.dist / 2), Math.round(view.pitch * 20), lib && Math.floor(view.tx), lib && Math.floor(view.tz)].join();
  if (k !== f.k) { f.k = k; f.vivo = 1; const X0 = WX - M, q = f.q, a = f.a, sol = (x, z) => { const i = inB(x, z) ? ix(x, z) : -1; return i < 0 || TALL[i] && HT[i] > 2.4 && !REJ[i]; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i; a[n * 2 + 1] = sol(X0 + i, j - M) ? 255 : 0; q[n] = si ? 1 : 0; }
    if (si) {
      if (ZONA.m) ZONA.m.fill(0); ZONA.Q.length = 0; zona(e.x, e.y, cx, cz); if (lib) zona(view.tx, view.tz, cx, cz);
      const ox = camera.position.x - view.tx, oz = camera.position.z - view.tz, oy = camera.position.y, bx = lib ? view.tx : e.x, bz = lib ? view.tz : e.y;
      const he = e.x * cx + e.y * cz, del_ = (i, j) => (X0 + i + .5) * cx + (j - M + .5) * cz > he + CORTE.del; /* ¿queda por delante del héroe? */
      for (const [x, z, dg] of ZONA.Q) { const y = FL[ix(x, z)] + .4, dx = bx + ox - x - .5, dz = bz + oz - z - .5, dy = oy - y, l = Math.hypot(dx, dz), T = l * (TAPA_Y - y) / dy; for (let r = .5; r < T; r += .5) { const i = Math.floor(x + .5 + dx / l * r) - X0, j = Math.floor(z + .5 + dz / l * r) + M; if (i < 0 || j < 0 || i >= w || j >= h) break; if (dg <= CORTE.cer || del_(i, j)) q[j * w + i] = 0; } }
      /* y la de delante, solo si su cara da al sitio donde está el héroe */
      const dan = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i; if (!q[n] || !a[n * 2 + 1] || !del_(i, j)) continue; let x = X0 + i + .5, z = j - M + .5, ok = 0; for (let r = 0; r < 14; r += .5) { x += cx * .5; z += cz * .5; const X = Math.floor(x), Z = Math.floor(z); if (!sol(X, Z)) { ok = ZONA.m && inB(X, Z) && ZONA.m[ix(X, Z)]; break; } } if (!ok) dan.push(n); } for (const n of dan) q[n] = 0;
      for (let v = 0; v < 2; v++) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const n = j * w + i; if (!q[n] || !a[n * 2 + 1] || !del_(i, j)) continue; let c = 0; for (const m of [n - 1, n + 1, n - w, n + w, n - w - 1, n - w + 1, n + w - 1, n + w + 1]) if (a[m * 2 + 1] && !q[m]) c++; if (c > 4) q[n] = 0; } /* sin dientes sueltos */
      const ve = new Uint8Array(w * h); for (let s = 0; s < w * h; s++) { if (!q[s] || !a[s * 2 + 1] || ve[s]) continue; const L = [s]; ve[s] = 1; let toca = 0; for (let n = 0; n < L.length; n++) { const m = L[n], i = m % w, j = m / w | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = (j + v) * w + i + u; if (i + u < 0 || j + v < 0 || i + u >= w || j + v >= h || !a[p * 2 + 1]) continue; if (!q[p]) toca = 1; else if (!ve[p]) { ve[p] = 1; L.push(p); } } } if (toca && L.length < 9 && del_(L[0] % w, L[0] / w | 0)) for (const m of L) q[m] = 0; } /* ni trozos aislados */
      /* la pared que queda detrás del héroe va siempre entera: se avanza por la roca hacia la cámara hasta su cara visible */
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i; if (q[n] || !a[n * 2 + 1]) continue; let x = X0 + i + .5, z = j - M + .5, p = x * cx + z * cz; const li = Math.abs((x - e.x) * cz - (z - e.y) * cx) > 1 ? 1.4 : .1; if (p > he + li + .5) continue; let ok = 0; for (let r = 0; r < 34; r += .5) { x += cx * .5; z += cz * .5; p += .5; if (p > he + li + .5) break; if (!sol(Math.floor(x), Math.floor(z))) { ok = 1; break; } } if (ok && p < he + li) q[n] = 1; }
      /* una lámina en pie con roca rebajada justo detrás no tapa nada útil: se rebaja también */
      const lam = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i; if (!q[n] || !a[n * 2 + 1] || !del_(i, j)) continue; for (let r = .5; r < 3.6; r += .5) { const X = Math.floor(i + .5 - cx * r), Z = Math.floor(j + .5 - cz * r), m = Z * w + X; if (X < 0 || Z < 0 || X >= w || Z >= h || !a[m * 2 + 1]) break; if (!q[m]) { lam.push(n); break; } } } for (const n of lam) q[n] = 0;
      const toca = Uint8Array.from(q); for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) { const n = j * w + i; if (a[n * 2 + 1]) continue; let v = -1; for (let r = .5; r < 1.6; r += .5) { const m = Math.floor(j + .5 - cz * r) * w + Math.floor(i + .5 - cx * r); if (a[m * 2 + 1]) { v = q[m]; break; } } if (v < 0 || !v && toca[n]) { let b = 0, s = 0; for (const m of [n - 1, n + 1, n - w, n + w, n - w - 1, n - w + 1, n + w - 1, n + w + 1]) if (a[m * 2 + 1]) q[m] ? s++ : b++; v = toca[n] && s && !b ? 1 : 0; } q[n] = v; } /* lo que la roca sobresale de su casilla va con ella; un dintel, con los muros que lo sostienen */
      for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) { const n = j * w + i; if (!a[n * 2 + 1] || !q[n]) continue; let c = 128; for (const m of [n - 1, n + 1, n - w, n + w]) if (a[m * 2 + 1] && !q[m]) c = 255; a[n * 2 + 1] = c; } /* solo el canto que linda con roca rebajada se pinta macizo */
    } f.nuevo = 1; }
  if (f.vivo) { let m = 0; const s = dt / .7, b = dt / .3; for (let n = 0; n < f.v.length; n++) { const a = f.v[n], q = f.q[n]; if (a !== q) { f.v[n] = q ? Math.min(1, Math.max(a, .1) + s) : Math.max(0, a - b); f.a[n * 2] = f.v[n] * 255; m = 1; } } if (m || f.nuevo) { f.t.needsUpdate = true; f.nuevo = 0; } else f.vivo = 0; }
}
// ¿Hay en este macizo alguna casilla que rebajar?
function corta_(o) { const f = FON.m, { x0, z0, w, h, A } = o.alt; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (A[j * w + i] < 2) continue; const m = (z0 + j + 6) * f.w + x0 + i - WX + 6; if (x0 + i - WX + 6 >= 0 && x0 + i - WX + 6 < f.w && z0 + j + 6 >= 0 && z0 + j + 6 < f.h && !f.q[m]) return true; } return false; }
function luces_(o) { const f = FON.m, c = o.uC.value; for (const s of o.luces) { const x = Math.floor(s.position.x) - WX + 6, z = Math.floor(s.position.z) + 6; s.visible = s.position.y < c || !!f && x >= 0 && z >= 0 && x < f.w && z < f.h && f.v[z * f.w + x] > .5; } }
function cortes(dt) {
  const e = jefe(), v = view.vuelo, D = v?.lejos ? false : enDen(e.x, e.y), bajo = D ? (e.z < -.6 ? -.1 : 2.3) : e.z < 1.9 ? 3.2 : 4.3, P = [], d = new V3(), quiero = !v || v.quieto || v.alza || v.cerca > .35;
  if (view.den !== D) { view.den = D; view.bov.visible = !D; world.traverse(m => { if (m.material?.isShaderMaterial && m.material.uniforms.t === WATER.uniforms.t) m.visible = !D; }); for (const q of world.children) q.visible = D ? !q.userData.fuera : !q.userData.dentro; view.tc = 0; }
  for (const q of world.children) { const s = q.userData.uC?.sale.value; if (s && s.y < 1) s.y = Math.min(1, s.y + dt / 1.1); }
  { const X = camera.position.x - view.tx, Z = camera.position.z - view.tz, l = Math.hypot(X, Z) || 1; fachadas(e, X / l, Z / l, dt, D && quiero); }
  if ((view.tc = (view.tc || 0) - dt) > 0) return; view.tc = .12;
  // Bajo tierra solo se recorta lo que queda por delante; lo del fondo se ve entero
  let cx = camera.position.x - view.tx, cz = camera.position.z - view.tz; const cl = Math.hypot(cx, cz) || 1; cx /= cl; cz /= cl;
  const C = NIV.encierro && e.y < NIV.encierro[2] && Math.abs(e.x - NIV.encierro[0]) < NIV.encierro[1] ? NIV.encierro : null; /* dentro de su celda no se rebajan las paredes para enseñar las vecinas */
  if (quiero) for (const [x, z] of [[e.x, e.y], ...(v || view.sigue ? [] : [[view.tx, view.tz]])]) for (const [r, n] of [[0, 1], [1.2, 6], [2.6, 8], [5.6, 12], ...(D && (!v || v.alza) ? [[9, 16], [12.5, 22]] : [])]) for (let i = 0; i < n; i++) { const X = x + r * Math.cos(i / n * 6.283), Z = z + r * Math.sin(i / n * 6.283); if (!r || (inB(X, Z) && !TALL[ix(X, Z)] && MUN.den(X, Z) === D && (r < 3 || !D || Math.abs(FL[ix(X, Z)] - FL[ix(x, z)]) < 1.1) && (!D || (X - x) * cx + (Z - z) * cz > (r < 2 ? -.3 : -1.5)) && (!C || Z > C[2] || Math.abs(X - C[0]) < C[1] - 1.1))) P.push([X, e.z + .3, Z, r]); }
  for (const q of world.children) { const o = q.userData; if (!o.uC || !q.visible) continue; if (C && (v?.quieto || o.lado && Math.abs(cx) < .35 || o.fondo && cz > .25)) { /* ni los lados ni el fondo de la celda se rebajan */ o.hasta = 0; rebaja(q, o.max || TAPA_Y); continue; } const baja = Math.min(bajo, D && o.baja?.[e.z < -.6 ? 1 : 0] || 99); let n = 0; for (const p of P) { if (o.fino && p[3] > 1.5 || o.casa && p[3] > 6) break; d.set(camera.position.x - p[0], camera.position.y - p[1], camera.position.z - p[2]).normalize(); if (oculta(p, d, o, baja)) { n += p[3] < 1.5 ? 9 : p[3] < 3 ? 2 : p[3] < 6 ? .9 : .4; if (n * (o.peso || 1) > 1.5) break; } }
    n = n * (o.peso || 1) > 1.5 ? 2 : 0; if (D && quiero && o.roca === 2) n = corta_(o) ? 2 : 0; /* dos rincones lejanos tapados no bastan para rebajar toda una pared */ if (n > 1) o.hasta = 4; else o.hasta = (o.hasta || 0) - 1; rebaja(q, n > 1 || (quiero && o.hasta > 0 && o.y === baja) ? baja : o.roca === 2 ? o.max || TAPA_Y : 0); if (o.luces.length && o.uC.value < 900) luces_(o); }
}
// Las secciones que más se usan se preparan mientras se lee la historia
async function preparaTapas(yo) { for (const q of world.children) { const o = q.userData; if (!o.uC || (!o.dentro && o.caja.min.x > 62)) continue; for (const y of o.dentro ? [...(o.alt_ || [2.3]), ...(o.roca === 2 ? [o.max || TAPA_Y] : [])] : [4.3]) { if (yo !== turno) return; if (!o.dentro && o.roca && o.alt.w < 26) continue; tapa(q, y); await new Promise(r => setTimeout(r, 8)); } } }
// Bóveda de la caverna: cristales lejanos que brillan como estrellas
function boveda() { const n = 420, p = [], c = [], q = new THREE.Color(); for (let i = 0; i < n; i++) { const a = i * 2.39996, y = Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1), r = 150; p.push(W / 2 + Math.cos(a) * r * Math.sqrt(1 - y * y * .8), -14 + y * 130, H / 2 + Math.sin(a) * r * Math.sqrt(1 - y * y * .8)); q.set(i % 7 ? '#6a58b8' : '#c46a7a').multiplyScalar(.35 + (i * 7 % 10) / 12); c.push(q.r, q.g, q.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, vertexColors: true, fog: false, map: glowMap(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); }
function alrededor(dt) {
  const u = world.userData;
  cortes(dt); for (const [k, q, eje, de, a, vel = 2.4] of u.mueve || []) { const [o, c] = eje.split('.'); q[o][c] += ((S.rejas[k] ? a : de) - q[o][c]) * Math.min(1, dt * vel); if (eje === 'position.y' && a > de) q.visible = q.position.y < Math.max(de, a) - .12; }
  for (const f of u.anima || []) f(dt);
  const l = view.sol, c = Math.round(view.tx / 2) * 2, z = Math.round(view.tz / 2) * 2, s = clamp(view.dist * .52, 17, 28); l.target.position.set(c, 0, z); l.position.set(c + (LUZ.on ? 4 : 9), 21, z + (LUZ.on ? 5.5 : 12)); if (view.sr !== s) { view.sr = s; Object.assign(l.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 60 }).updateProjectionMatrix(); }
  if (PMAT.water) WATER.uniforms.t.value += dt;
}
function stepView(dt) {
  if (view.vuelo) return vuela(dt);
  if (NIV.ciudad) acompana(dt);
  if (view.goal !== null) { const d = view.goal - view.yaw; if (Math.abs(d) < .004) { view.yaw = view.goal; view.goal = null; } else view.yaw += d * Math.min(1, dt * 9); frame_(); }
  if (NIV.ciudad) return alrededor(dt); const { gN, gO } = world.userData, k = Math.min(1, dt * 9); gN.scale.y += ((Math.cos(view.yaw) < -.05 ? .17 : 1) - gN.scale.y) * k; gO.scale.y += ((Math.sin(view.yaw) < -.05 ? .17 : 1) - gO.scale.y) * k;
}
const screen_ = (x, y, z) => { const v = new V3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * VW, y: (1 - v.y) / 2 * VH }; };
const ray_ = new THREE.Raycaster();
function ground(px, py) { ray_.setFromCamera(new THREE.Vector2(px / VW * 2 - 1, 1 - py / VH * 2), camera); const o = ray_.ray.origin, d = ray_.ray.direction; for (const h of NIV.ciudad ? ALTURAS : [PH, 0]) { const t = (h - o.y) / d.y, x = o.x + d.x * t, y = o.z + d.z * t; if (x > WX && y > 0 && x < WR && y < H && FL[ix(x, y)] === h && (!NIV.ciudad || (view.den ? MUN.den(x, y) : !enDen(x, y)))) return { x, y }; } return null; }
function pick(px, py, f) { let b = null, m = Math.max(26, VH / view.dist * 1.15); for (const a of [...S.elves, ...S.guards, ...S.cosas]) { if (a.st === 'off' || a.aux || a.hecho || (a.id === 'celda' && !S.llave) || (NIV.ciudad && (enDen(a.x, a.y) !== view.den || claro(a.x, a.y) < .2))) continue; if (f ? !f(a) : false) continue; if (a.n) { if (f) continue; const p = screen_(a.x, a.z + FL[ix(a.x, a.y)] - .6, a.y), d = Math.hypot(p.x - px, p.y - py); if (d < m * 1.25 && d < (b ? m : 1e9)) { m = d; b = a; } continue; } const dead = a.st === 'dead' || a.st === 'yace', p = screen_(a.x, a.z + (dead ? .15 : .85), a.y), d = Math.hypot(p.x - px, (p.y - py) * .75) + (dead ? 8 : 0); if (d < m) { m = d; b = a; } } return b; }

const FXG = { slash: (() => { const n = 22, p = [], i_ = []; for (let i = 0; i <= n; i++) { const u = i / n, a = u * 3.5, w = .02 + .2 * Math.sin(u * Math.PI) ** .8 * (.35 + u * .65), r = 1.02 + .05 * u; p.push(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a) * (r - w), Math.sin(a) * (r - w), 0); if (i < n) i_.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i_); return g; })() /* media luna afilada: el rastro de la hoja */, ring: new THREE.RingGeometry(.96, 1, 48), cadena: new THREE.CylinderGeometry(.045, .045, 1, 5).rotateX(Math.PI / 2), beam: new THREE.CylinderGeometry(.45, .45, 3, 6, 1, true), hit: new THREE.OctahedronGeometry(.2, 0), bolt: new THREE.BoxGeometry(.06, .06, .7), trail: new THREE.PlaneGeometry(.5, .5) };
function spawn(f) { if (NIV.ciudad && efecto(f)) return; if (f.k === 'nube') return nubeFx(f); if (f.k === 'chispas') return chispas(f); if (f.k === 'boom') return boom(f); const col = f.k === 'beam' ? '#cdb9ff' : f.k === 'trail' ? '#b49af0' : f.k === 'slash' ? '#b9a6ee' : f.k === 'cadena' ? '#b9aee0' : ['#eceaff', '#e0305a', '#d4c4ff'][f.c || 0], m = new THREE.Mesh(FXG[f.k], basic(col, f.o || .9)); m.userData = { o: .9, ...f, t: 0 }; m.renderOrder = 8; m.position.set(f.x, (f.z ?? FL[ix(f.x, f.y)] ?? 0) + (f.k === 'beam' ? 1.5 : f.k === 'ring' ? .06 : f.k === 'slash' ? 1 : f.k === 'trail' ? .8 : 0), f.y); if (f.k === 'ring' || f.k === 'slash') m.rotation.x = -Math.PI / 2; if (f.k === 'slash') m.rotation.z = -f.a - 1.2; if (f.k === 'trail') m.rotation.y = -f.a; if (f.k === 'bolt') m.lookAt(f.X, f.Z, f.Y); if (f.k === 'cadena') { m.lookAt(f.X, f.Z, f.Y); m.scale.z = Math.hypot(f.X - f.x, f.Y - f.y, f.Z - f.z); m.position.set((f.x + f.X) / 2, (f.z + f.Z) / 2, (f.y + f.Y) / 2); } scene.add(m); fxLive.push(m); }
function stepFx(dt) { for (const f of FX) spawn(f); FX.length = 0; fxLive = fxLive.filter(m => { const u = m.userData, k = (u.t += dt) / u.d; if (k >= 1) { scene.remove(m); m.material.dispose(); return false; } m.material.opacity = u.o * (1 - k); if (u.k === 'ring') m.scale.setScalar(.2 + u.r * Math.sqrt(k)); if (u.k === 'hit') m.scale.setScalar(1 + k * 3); if (u.k === 'slash') m.scale.setScalar(.8 + k * .5); if (u.k === 'beam') m.scale.set(1 - k * .8, 1 + k, 1 - k * .8); if (u.k === 'bolt') m.position.set(u.x + (u.X - u.x) * k, u.z + (u.Z - u.z) * k, u.y + (u.Y - u.y) * k); return true; }); }

const M4 = new THREE.Matrix4(), hid = new THREE.Matrix4().makeScale(0, 0, 0);
// Camino a trazos que avanzan hacia el destino, y destino con una pulsación
// Alcance de un arma o una habilidad: crece desde los pies al abrirse, el borde respira con un brillo que da la vuelta y salen ondas suaves hacia fuera
function alcanceMalla() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { t: { value: 0 }, k: { value: 0 }, o: { value: 1 }, r: { value: 1 }, c: { value: new THREE.Color(LILA) } },
    vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float t,k,o,r; uniform vec3 c; void main(){ float d=length(p), w=max(fwidth(d)*1.1,.03/r), b=1.-smoothstep(w*.4,w,abs(d-1.+w)), a=atan(p.y,p.x), g=pow(.5+.5*cos(a-t*1.5),7.)+pow(.5+.5*cos(a-t*1.5+3.1416),7.), e=fract(t*.42), q=exp(-pow((d-e)/(.16/sqrt(r)),2.))*step(d,e+.02)*sin(e*3.1416), n=exp(-(1.-d)*(1.-d)*r*r*3.)*step(d,1.);
      float al=b*(.34+.5*g+.1*sin(t*3.))+q*.2+n*(.07+.13*g)+.028*step(d,1.); if(d>1.) al=b*.3; gl_FragColor=vec4(mix(c,vec3(1.),b*g*.45),clamp(al*k*o,0.,1.)); }` }));
  m.renderOrder = 7; m.visible = false; m.frustumCulled = false; m.userData = { k: 0, r: 0 }; return m;
}
function alcancePinta(t, dt, a, r, o) {
  const m = ringRange, u = m.userData, q = m.material.uniforms, ab = !!a; if (ab) { if (!u.on || u.a !== a.id) u.k = 0; u.r = r; u.a = a.id; u.x = a.x; u.y = a.y; u.z = a.z; } u.on = ab; u.k += ((ab ? 1 : 0) - u.k) * Math.min(1, dt * (ab ? 6 : 9)); m.visible = u.k > .02; if (!m.visible) return;
  m.position.set(u.x, u.z + .08, u.y); m.scale.setScalar(u.r * (ab ? .35 + .65 * u.k + Math.sin(Math.min(1, u.k) * Math.PI) * .06 : 1)); q.t.value = t; q.k.value = u.k; q.o.value = o; q.r.value = u.r;
}
// Curva suave que pasa por los puntos del camino. En cada esquina entra y sale con la misma dirección; si roza un muro, ese tramo se tensa
function curvado(L) {
  const A = L.filter((p, i) => !i || dist(p, L[i - 1]) > .02), n = A.length - 1; if (L.fijo || n < 2) return Object.assign(n > 0 ? A : L, { fijo: L.fijo }); const O = [A[0]], muro = (x, y) => !inB(x, y) || TALL[ix(x, y)];
  const un = (a, b) => { const l = dist(a, b) || 1; return [(b.x - a.x) / l, (b.y - a.y) / l]; }, D = A.map((p, i) => { const u = un(A[Math.max(0, i - 1)], A[Math.max(1, i)]), v = un(A[Math.min(n - 1, i)], A[Math.min(n, i + 1)]), x = u[0] + v[0], y = u[1] + v[1], l = Math.hypot(x, y); return l < .2 ? v : [x / l, y / l]; });
  for (let i = 0; i < n; i++) { const a = A[i], b = A[i + 1], l = dist(a, b), N = Math.max(4, Math.ceil(l * 5)), tr = m => Array.from({ length: N }, (_, j) => { const t = (j + 1) / N, u = 1 - t, h = t * t * (3 - 2 * t), p = t * u * u * m, q = -t * t * u * m; return { x: a.x + (b.x - a.x) * h + D[i][0] * p + D[i + 1][0] * q, y: a.y + (b.y - a.y) * h + D[i][1] * p + D[i + 1][1] * q }; }); let m = Math.min(l * 1.15, 6), Q = tr(m); for (let k = 0; k < 4 && Q.some(v => muro(v.x, v.y)); k++) Q = tr(m *= .65); O.push(...Q); }
  return O;
}
function planDots(t) {
  let n = 0; const col = new THREE.Color(), q = new THREE.Quaternion(), P = new V3(), E = new V3(), Y = new V3(0, 1, 0), alto = p => p.z ?? FL[ix(p.x, p.y)], trazo = (x, z, y, a, s) => { if (n >= 1100) return; q.setFromAxisAngle(Y, -a); M4.compose(P.set(x, z + .1, y), q, E.set(s, 1, s)); dots.setMatrixAt(n, M4); dots.setColorAt(n++, col); };
  // Se mide desde el destino para que los trazos no salten al andar
  const linea = L => { L = curvado(L); const pa = 0, gr = 1, hu = .27; let j = 0, d0 = hu * (1 - t * 1.4 % 1) - hu, d = d0; const T = L.slice(1).reduce((s, p, i) => s + dist(L[i], p), 0); let h = 0; for (let i = L.length - 1; i > 0; i--) { const a = L[i], b = L[i - 1], l = dist(a, b), g = to(b, a); for (; d < h + l; j++, d = d0 + (j / gr | 0) * hu + j % gr * pa) { if (d < h) continue; const k = (d - h) / (l || 1), x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k; if (d > .3 && T - d > .5) trazo(x, L.fijo ? alto(a) + (alto(b) - alto(a)) * k : FL[ix(x, y)], y, g, Math.min(1, (d - .1) * 1.6, (T - d) * 1.3)); } h += l; } };
  let m = null; for (const e of S.elves) { if (e.aux) continue; const o = e.order; col.set(LILA); if (!o) continue; const C = e.path ? [e, ...e.path] : null; if (C) linea(C); if (o.k === 'move') { const f = e.path?.[e.path.length - 1]; if (f) m = [f.x, f.y, FL[ix(f.x, f.y)], .5]; } else if (enSuelo(o.k)) { const z = FL[ix(o.x, o.y)]; if (!C) linea(Object.assign([{ x: e.x, y: e.y, z: e.z }, { x: o.x, y: o.y, z }], { fijo: 1 })); m = [o.x, o.y, z, o.k === 'humo' ? HUMO.r * .5 : .6]; } else if (o.k === 'swap') { linea(Object.assign([who(o.a), who(o.b)], { fijo: 1 })); } else { const g = who(o.t); if (!C) linea(Object.assign([e, g].map(v => ({ x: v.x, y: v.y, z: v.n ? FL[ix(v.x, v.y)] : v.z })), { fijo: 1 })); m = [g.x, g.y, g.n ? FL[ix(g.x, g.y)] : g.z, .7]; } }
  view.meta.visible = !!m && !view.vuelo; if (view.meta.visible) pulsa(t * 1.5, m[0], m[1], m[2] + .1, m[3], view.meta);
  for (let i = n; i < 1100; i++) dots.setMatrixAt(i, hid); dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
}
const inB = (x, y) => x >= WX && y >= 0 && x < WR && y < H;
// Quien cae al pozo da vueltas en el aire, con brazos y piernas sueltos
function voltea(c, k) { const T = k.fin || k.t, a = T * 5.2, b = c.userData.b, h = (c.userData.w.fall > .5 ? .25 : .9) * c.scale.y, p = new V3(0, h, 0); c.userData.vol = 1; c.rotation.x = k.fin ? 0 : a * .8; c.rotation.z = k.fin ? 0 : a * .35; c.updateMatrix(); c.position.y += h; c.position.sub(p.applyQuaternion(c.quaternion)); if (!k.fin) for (const [n, f, q] of [['aL', 9, 1], ['aR', 8, -1], ['lL', 7, .6], ['lR', 6.3, -.6]]) if (b[n]) { b[n].rotation.x += Math.sin(T * f) * .7; b[n].rotation.z += q * (.5 + .4 * Math.sin(T * f * 1.3)); } }
function render(t, dt, sel, aim) {
  if (NIV.ciudad) niebla(dt); viste(); if (NIV.ciudad) fisPaso(dt);
  for (const k in chars) for (const h of chars[k].userData.gh) h.visible = !view.vuelo && !(chars[k].userData.w?.fall > .2);
  const solo = !!view.vuelo?.quieto, alza = solo || !!view.vuelo?.alza, cerca = NIV.ciudad ? (view.vuelo ? 60 : view.dist * Math.tan(fv()) * 1.5 + 8) : 1e9; for (const a of [...S.elves, ...S.guards]) { const c = chars[a.id]; if (!c) continue; c.visible = a.st !== 'off' && !a.oculta && (!solo || a === S.elves[0]) && Math.hypot(a.x - view.tx, a.y - view.tz) < cerca * (VW > VH ? 1.5 : 1.15) && (!NIV.ciudad || enDen(a.x, a.y) === view.den && claro(a.x, a.y) > .05); if (c.visible) { if (NIV.ciudad && !c.userData.velo) { c.userData.velo = 1; velar(c); } const w = c.userData.w; if (a === S.elves[0] && w && NIV.cepo && (view.tumba || w.lev)) pose(c, { ...a, tumbado: view.tumba, prisa: !view.vuelo, x: a.x - .32 * suave(0, 1, w.fall), y: a.y + 1.62 * suave(0, 1, w.fall), dir: a.dir + .2 * w.fall }, t, dt); else pose(c, a.st === 'yace' ? { ...a, st: 'dead', yace: 1 } : a, t, dt); if (a.caida) voltea(c, a.caida); else if (c.userData.vol) { c.userData.vol = 0; c.rotation.x = c.rotation.z = 0; } } } if (NIV.ciudad) { arrastraVista(dt); cadenaMueve(dt); colgantesMueve(dt); plagaMueve(t, dt); }
  if (gente.length) vecindario(t, dt, cerca, solo);
  const s = who(sel); ringSel.position.set(s.x, s.z + .075, s.y); ringSel.scale.setScalar(1 + .05 * Math.sin(t * 3.4)); ringSel.visible = !alza && s.hp > 0;
  const mano = !aim && !alza && s.skill === 'hueso' && !!S.hueso && (S.preso ? !S.llave : !S.armado && S.guards.some(g => vivo_(g) && g.st !== 'alert' && dist(g, s) < 5.5 && Math.abs(floorOf(g) - floorOf(s)) < 2.2)); alcancePinta(t, dt, aim ? who(aim.de || sel) : mano ? s : null, aim ? SKILLS[aim.k].r : SKILLS.hueso.r, aim ? 1 : .62);
  if (NIV.ciudad) vistaPinta(alza ? [] : S.guards); for (const g of S.guards) { const o_ = gem['o' + g.id], h_ = jefe(), d_ = dist(g, h_); o_.visible = !alza && (awake(g) || g.st === 'yace') && (!NIV.ciudad || enDen(g.x, g.y) === view.den && claro(g.x, g.y) > .2); if (o_.visible) { o_.position.set(g.x, (g.high ? FL[ix(h_.x, h_.y)] : g.z) + .08, g.y); o_.scale.setScalar(g.oido); const f_ = S.t - (g.oye ?? -9) < .5 ? .5 : (h_.run && h_.mov ? .24 : d_ < g.oido + 1.5 ? .15 : .08) * (.7 + .3 * Math.sin(t * 2.1 + g.wp[0].x)); o_.material.opacity += (f_ - o_.material.opacity) * Math.min(1, dt * 8); } const q = gem[g.id]; q.visible = !!(aim && g.st !== 'off' && (aim.k === 'alza' ? alzable(g) : aim.k === 'swap' || g.st !== 'dead' && g.st !== 'alza')) && (!NIV.ciudad || enDen(g.x, g.y) === view.den && claro(g.x, g.y) > .2); if (q.visible) { q.position.set(g.x, g.z + .08, g.y); q.rotation.y = t * .8; } }
  world.userData.fires?.forEach((l, i) => l.intensity = 9 + Math.sin(t * 7 + i * 2) * .9 + Math.sin(t * 13 + i) * .5);
  const de = destino(), so = S.guards.some(g => g.st !== 'dead' && dist(g, de) < .1); view.mark.visible = !view.vuelo && !so && !de.mudo && (!NIV.ciudad || claro(de.x, de.y) > .2); if (view.mark.visible) pulsa(t, de.x, de.y, (NIV.ciudad ? FL[ix(de.x, de.y)] : 0) + .1, S.preso && !S.hueso ? .75 : 1.05);
  for (const [i, p] of (NIV.pulsos || []).entries()) { const m = (view.pul ||= [])[i]?.parent === scene ? view.pul[i] : (scene.add(view.pul[i] = pulso()), view.pul[i]); m.visible = !view.vuelo && !who(p.id).hecho && (!NIV.ciudad || claro(p.x, p.y) > .2); if (m.visible) pulsa(t, p.x, p.y, FL[ix(p.x, p.y)] + .16, p.r, m); }
  planDots(t); stepFx(dt); humoPaso(t); trampaPaso(t, dt); almasPaso(t); luchaPaso(t, dt); if (NIV.ciudad) { luxPaso(t, dt); luzPaso(t, dt); if (LUZ.on) luzSol(); efectosPaso(t, dt); huellasPaso(t, dt); } luxDibuja(t, dt);
}
