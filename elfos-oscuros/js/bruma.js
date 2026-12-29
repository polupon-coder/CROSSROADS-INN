// Niebla baja que se arrastra por el suelo: un fluido de verdad (velocidad, presión y densidad) que se simula en una textura plana de 48 m de lado, repetida y fija al mundo.
// Los personajes la empujan y abren surcos, y las explosiones la apartan. Después se dibuja con volumen: cada píxel avanza por ella leyendo la densidad como altura, con la luz de los fuegos.
// Es la misma técnica que la niebla de Blizzard. Solo es dibujo: no cambia la partida
const NB = { L: 48, on: 0, prim: 0, T: 0, an: {}, golpe: null, k: 1 };
const NB_VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
function brumaVale() { if (NB.vale === undefined) { const g = R.getContext(); NB.vale = !!(R.capabilities.isWebGL2 && (g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'))); } return NB.vale; }
function brumaMonta() {
  const HF = THREE.HalfFloatType, V_ = LUX.q > 1 ? 128 : 96, D_ = LUX.q > 1 ? 256 : 192, rt = (n, rep) => new THREE.WebGLRenderTarget(n, n, { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, ...(rep ? { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping } : {}) });
  for (const k of ['vA', 'vB', 'pA', 'pB', 'dv']) NB[k] = rt(V_, 1); for (const k of ['dA', 'dB']) NB[k] = rt(D_, 1); for (const k of ['n1', 'n2']) NB[k] = rt(2, 0);
  const U = v => ({ value: v }), f = NB.f = { tVel: U(null), tDen: U(null), tPre: U(null), tDiv: U(null), uDet: LUX.u.uDet, dt: U(.016), T: U(0), px: U(1 / V_), go: U(Array.from({ length: 8 }, () => new THREE.Vector4())), gr: U(Array.from({ length: 8 }, () => new THREE.Vector4())) };
  const CAB = `varying vec2 vUv; uniform highp sampler2D tVel,tDen,tPre,tDiv,uDet; uniform float dt,T,px; uniform vec4 go[8],gr[8]; const float L=${NB.L}.; vec2 hacia(vec2 g){ return mod(vUv*L-g+L*.5,L)-L*.5; }\n`;
  const mat = (fs, u, d = {}) => new THREE.ShaderMaterial({ vertexShader: NB_VS, fragmentShader: fs, uniforms: u, defines: d, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  NB.mVel = mat(CAB + `void main(){ vec2 v=texture2D(tVel,vUv-texture2D(tVel,vUv).xy*dt/L).xy*exp(-dt*.75); float e=1./128.; vec2 q=vUv*2.+vec2(T*.006,-T*.004); float a=texture2D(uDet,q).b; v+=vec2(texture2D(uDet,q+vec2(0.,e)).b-a,a-texture2D(uDet,q+vec2(e,0.)).b)*dt*7.; /* remolinos lentos */
    for(int i=0;i<8;i++){ float R=gr[i].x; if(R<=0.) continue; vec2 d=hacia(go[i].xy); float g=exp(-dot(d,d)/(R*R)); v+=(go[i].zw-v)*g*min(1.,dt*9.)*gr[i].w+normalize(d+1e-4)*gr[i].y*g*dt; } gl_FragColor=vec4(clamp(v,-9.,9.),0.,1.); }`, f);
  NB.mDiv = mat(CAB + 'void main(){ gl_FragColor=vec4(.5*(texture2D(tVel,vUv+vec2(px,0.)).x-texture2D(tVel,vUv-vec2(px,0.)).x+texture2D(tVel,vUv+vec2(0.,px)).y-texture2D(tVel,vUv-vec2(0.,px)).y),0.,0.,1.); }', f);
  NB.mPre = mat(CAB + 'void main(){ gl_FragColor=vec4((texture2D(tPre,vUv+vec2(px,0.)).x+texture2D(tPre,vUv-vec2(px,0.)).x+texture2D(tPre,vUv+vec2(0.,px)).x+texture2D(tPre,vUv-vec2(0.,px)).x-texture2D(tDiv,vUv).x)*.25,0.,0.,1.); }', f);
  NB.mGra = mat(CAB + 'void main(){ vec2 v=texture2D(tVel,vUv).xy-.5*vec2(texture2D(tPre,vUv+vec2(px,0.)).x-texture2D(tPre,vUv-vec2(px,0.)).x,texture2D(tPre,vUv+vec2(0.,px)).x-texture2D(tPre,vUv-vec2(0.,px)).x); gl_FragColor=vec4(v,0.,1.); }', f);
  NB.mDen = mat(CAB + `void main(){ vec2 v=texture2D(tVel,vUv).xy, vi=vec2(.3,.1); vec4 d=texture2D(tDen,vUv-(v+vi)*dt/L); float n=texture2D(uDet,(vUv-vi*T/L)*2.).b*.62+texture2D(uDet,(vUv-vi*T*1.4/L)*5.+.3).b*.38;
    d.r+=(.1+.8*smoothstep(.56,.72,n)-d.r)*(1.-exp(-dt*.35)); for(int i=0;i<8;i++){ float R=gr[i].x; if(R<=0.) continue; vec2 e=hacia(go[i].xy); d.r*=1.-min(1.,dt*gr[i].z)*exp(-dot(e,e)/(R*R*.6)); } gl_FragColor=vec4(clamp(d.r,0.,1.5),0.,0.,1.); }`, f);
  const c = NB.c = { ...LUX.u, ...LUZ.u, uNie: NIE.tex, uNieWH: NIE.wh, uNieX: NIE.x0, tDepth: U(null), tDen: U(null), tAlt: U(null), tF: U(null), inv: U(new THREE.Matrix4()), ojo: U(new THREE.Vector3()), ce: U(new THREE.Vector3()), nf: U(new THREE.Vector2()), pa: U(new THREE.Vector2()), eje: U(new THREE.Vector2()), uDe: U(1), uAl: U(1) };
  const COM = `varying vec2 vUv; uniform highp sampler2D tDepth,tDen,tAlt,tF,uDet,uNie,uLzA; uniform mat4 inv; uniform vec3 ojo,ce; uniform vec2 nf,pa,eje,uNieWH; uniform vec4 uLz,uDin[4],uFar; uniform vec3 uDinC[4],uFarC; uniform float uNieX,uT,uDe,uAl;
${LLAMEA}    vec2 fijo(vec2 u){ return (floor(u/pa+.01)+.5)*pa; }
    float prof(vec2 u){ float z=texture2D(tDepth,fijo(u)).x*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x)); }
    float damero(vec2 p){ vec2 a=mod(floor(p),4.),b=mod(a,2.),c=floor(a*.5); return (4.*(2.*mod(b.x+b.y,2.)+b.y)+2.*mod(c.x+c.y,2.)+c.y+.5)/16.; }\n`;
  NB.mNie = mat(COM + `const float L=${NB.L}.; void main(){ vec2 u0=fijo(vUv); vec4 w4=inv*vec4(vec3(u0,texture2D(tDepth,u0).x)*2.-1.,1.); vec3 w=w4.xyz/w4.w, d=w-ojo; float D=max(length(d),1e-3); d/=D; float t1=D, t0=max(t1-min(1.15*uAl/max(abs(d.y),.1),7.),.6), paso=(t1-t0)/float(PASOS), t=t0+paso*damero(gl_FragCoord.xy), tr=1.; vec3 suma=vec3(0.);
    for(int i=0;i<PASOS;i++){ vec3 p=ojo+d*t; vec2 c=(p.xz-vec2(uNieX,0.))/uNieWH; vec4 a=textureLod(tAlt,c,0.); float h=p.y-a.r; vec4 q=textureLod(uNie,c,0.);
      float vis=smoothstep(.25,.95,q.r)*smoothstep(.06,.5,q.b)*a.g*step(0.,min(min(c.x,c.y),min(1.-c.x,1.-c.y)))*(1.-smoothstep(.72,1.,distance(p.xz,ce.xy)/ce.z));
      if(vis>.01&&h>-.25&&h<1.2*uAl){ vec2 uv=p.xz/L; float dn=textureLod(tDen,uv,0.).r;
        if(dn>.04){ float r=textureLod(uDet,p.xz*.11+vec2(-uT*.01,p.y*.14),1.5).b*.6+textureLod(uDet,p.xz*.31+vec2(-uT*.024,p.y*.45),2.5).b*.4; r=(r-.5)*3.6; float bu=smoothstep(.06,.95,dn), te=uAl*(.1+.95*bu), s=smoothstep(1.,.45,h/te-(r-.5)*1.1)*(.05+1.15*bu)*vis;
          if(s>.003){ vec3 l=textureLod(uLzA,c,0.).rgb*uLz.x; l*=1.+.2*step(l.b*1.3,l.r)*llamea(w.xz,uLz.w); for(int k=0;k<4;k++) if(uDin[k].w>0.){ vec3 e=uDin[k].xyz-p; float E=dot(e,e), W=max(0.,1.-E/(uDin[k].w*uDin[k].w)); l+=uDinC[k]*W*W/(1.+E*.55); }
            { vec3 e=uFar.xyz-p; l+=uFarC*uFar.w*q.g*.5/(1.+dot(e,e)*.3); } float g=dot(l,vec3(.3,.59,.11)); l=mix(vec3(g),l,.5)/(1.+.8*g);
            float ar=exp(-max(te-h,0.)*2.4), lado=clamp(.45+(dn-textureLod(tDen,uv+vec2(.55,-.4)/L,0.).r)*2.6+(r-.5)*.9,0.,1.), k2=clamp(ar*.4+lado*.7-.08,0.,1.); vec3 col=mix(vec3(.046,.048,.082),vec3(.19,.192,.28),k2)+l*mix(.04,.24,k2);
            float ab=1.-exp(-s*paso*3.4*uDe); suma+=tr*ab*col; tr*=1.-ab; if(tr<.05) break; } } } t+=paso; }
    float al=1.-tr; gl_FragColor=vec4(suma,al)*mix(1.,.8,al); /* nunca tapa del todo: siempre se ve quién anda debajo */ }`, c, { PASOS: LUX.q > 1 ? 13 : 9 });
  NB.mSua = mat(COM + 'void main(){ float d0=prof(vUv),n=0.; vec4 s=vec4(0.); for(int y=-1;y<=2;y++) for(int x=-1;x<=2;x++){ vec2 u=vUv+(vec2(float(x),float(y))-.5)*eje; float k=exp(-abs(prof(u)-d0)/(.12+d0*.03))+1e-3; s+=texture2D(tF,u)*k; n+=k; } gl_FragColor=s/n; }', c);
  NB.sc = new THREE.Scene(); NB.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); NB.q.frustumCulled = false; NB.sc.add(NB.q); NB.cam = new THREE.Camera(); NB.nivel = LUX.q;
}
// Alturas del suelo y dónde puede haber niebla: no la hay dentro de la roca ni sobre la lava
function brumaSuelo() {
  const [w, h] = NIV.oscuro, d = new Uint16Array(w * h * 4), hf = THREE.DataUtils.toHalfFloat, lava = NIV.id === 'm5' ? MUN.canal : null; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { let z = altura(x + WX, y) || 0, m = inB(x + WX, y) && TALL[ix(x + WX, y)] ? 9 : 0; if (m) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a + WX, Y = y + b; if (inB(X, Y) && !TALL[ix(X, Y)]) m = Math.min(m, altura(X, Y)); } if (m < 9) z = m; }
    const ca = lava && x + WX >= lava.x0 - 1 && x + WX <= lava.x1 && y >= lava.y0 - 1 && y <= lava.y1; d[i * 4] = hf(z); d[i * 4 + 1] = hf(ca ? 0 : 1); d[i * 4 + 3] = hf(1); }
  NB.alt?.dispose(); const t = NB.alt = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; NB.niv = scene; NB.prim = 40; NB.an = {}; NB.golpe = null; NB.k = 0;
}
const nbPasa = (m, a) => { NB.q.material = m; R.setRenderTarget(a); R.render(NB.sc, NB.cam); }, brumaGolpe = (x, y, k = 1) => { NB.golpe = { x, y, k, r: 1 }; };
function nbFluido(dt, quieta) {
  const f = NB.f, G = f.go.value, Q = f.gr.value; f.dt.value = dt; f.T.value += dt; for (const q of Q) q.set(0, 0, 0, 0);
  if (!quieta) { let n = 0; const e0 = jefe(), A = [...S.elves.filter(a => a.hp > 0 && !a.cap), ...S.guards.filter(g => g.st !== 'off' && g.st !== 'dead' && Math.abs(g.x - e0.x) + Math.abs(g.y - e0.y) < 22).sort((a, b) => Math.hypot(a.x - e0.x, a.y - e0.y) - Math.hypot(b.x - e0.x, b.y - e0.y))];
    for (const a of A) { if (n > 6) break; const p = NB.an[a.id] || (NB.an[a.id] = [a.x, a.y]); let vx = (a.x - p[0]) / Math.max(dt, .004), vy = (a.y - p[1]) / Math.max(dt, .004); if (vx * vx + vy * vy > 200) vx = vy = 0; p[0] = a.x; p[1] = a.y; const v = Math.hypot(vx, vy); G[n].set(a.x, a.y, vx * .85, vy * .85); Q[n++].set(.62, 3.5 + v * 2, 1.6 + v * 1.5, 1); }
    const o = NB.golpe; if (o) { G[7].set(o.x, o.y, 0, 0); Q[7].set(1.6 + (1 - o.r) * 4 * o.k, 95 * o.r * o.k, 8 * o.r, 0); if ((o.r *= Math.exp(-dt * 3)) < .03) NB.golpe = null; } }
  const gira = (a, b) => { const t = NB[a]; NB[a] = NB[b]; NB[b] = t; }; f.tVel.value = NB.vA.texture; nbPasa(NB.mVel, NB.vB); gira('vA', 'vB'); f.tVel.value = NB.vA.texture; nbPasa(NB.mDiv, NB.dv); f.tDiv.value = NB.dv.texture;
  for (let i = 0, n = LUX.q > 1 ? 10 : 5; i < n; i++) { f.tPre.value = NB.pA.texture; nbPasa(NB.mPre, NB.pB); gira('pA', 'pB'); } f.tPre.value = NB.pA.texture; nbPasa(NB.mGra, NB.vB); gira('vA', 'vB'); f.tVel.value = NB.vA.texture; f.tDen.value = NB.dA.texture; nbPasa(NB.mDen, NB.dB); gira('dA', 'dB');
}
// Se llama con la escena ya pintada en LUX.a (con su profundidad). Devuelve la textura de niebla, o null si no toca
function brumaBaja(w, h, dt) {
  if (!brumaVale() || !view.den || !LUZ.on || view.vuelo?.quieto || view.side || NIV.niebla === 0 || NB.corta || !LUX.a.depthTexture) { NB.on = 0; return null; }
  if (NB.nivel !== LUX.q) { for (const k of ['vA', 'vB', 'pA', 'pB', 'dv', 'dA', 'dB', 'n1', 'n2']) NB[k]?.dispose(); brumaMonta(); NB.niv = null; } if (NB.niv !== scene) brumaSuelo();
  const c = NB.c, W_ = Math.ceil(w / 2), H_ = Math.ceil(h / 2); if (NB.n1.width !== W_ || NB.n1.height !== H_) { NB.n1.setSize(W_, H_); NB.n2.setSize(W_, H_); }
  const s = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; dt = clamp(dt, .004, .034); if (NB.prim) { for (; NB.prim > 0; NB.prim--) nbFluido(.2, true); } if (LUX.q > 1) nbFluido(dt); else if ((NB.par = !NB.par)) NB.dt = dt; else nbFluido(Math.min(.05, dt + (NB.dt || 0))); /* en el móvil, un fotograma sí y otro no */ NB.k = Math.min(1, NB.k + dt / 1.6); NB.on = 1;
  camera.updateMatrixWorld(); c.inv.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert(); c.ojo.value.copy(camera.position); c.nf.value.set(camera.near, camera.far); c.pa.value.set(1 / w, 1 / h); c.ce.value.set(view.tx, view.tz, clamp(view.dist * 1.1, 20, 23.5)); c.tDepth.value = LUX.a.depthTexture; c.tDen.value = NB.dA.texture; c.tAlt.value = NB.alt; c.uDe.value = (NIV.niebla ?? .75) * NB.k; c.uAl.value = NIV.nieblaAlta ?? .62;
  nbPasa(NB.mNie, NB.n1); c.tF.value = NB.n1.texture; c.eje.value.set(2 / w, 2 / h); nbPasa(NB.mSua, NB.n2); R.shadowMap.autoUpdate = s; return NB.n2.texture;
}
