// Luz de verdad: cada fuego, farol, cristal o grieta alumbra lo que tiene alrededor, y las sombras salen de él.
// Al cargar se saca un plano de alturas del nivel visto desde arriba y se calcula, foco a foco, cuánta luz llega a cada punto y de dónde viene (sombras de muros, columnas y objetos).
// En el juego cada material lee ese mapa: el coste no depende de cuántos focos haya. Las sombras de los personajes se proyectan aparte, desde los focos que los alumbran.
const LUZ = { on: false, focos: [], C2: 2.6, u: { uLzA: { value: null }, uLzB: { value: null }, uLz: { value: new THREE.Vector4(0, 1.05, .3, 0) }, uSbA: { value: null }, uSbB: { value: null }, uSbC: { value: new THREE.Vector3(0, 0, 1) }, uDin: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uDinC: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) } } };
// Cómo respira un fuego: vaivén lento, temblor y algún bajón. El mismo cálculo mueve la llama, el halo, la luz del suelo y las sombras. p: dónde está; t: segundos
const LLAMEA = `float llamea(vec2 p,float t){ float a=dot(p,vec2(.45,.31)); return .5*sin(t*2.3+a)+.32*sin(t*6.1+a*1.7+1.3*sin(t*1.1+a))+.2*sin(t*13.3+a*2.9)-.75*smoothstep(.45,1.,sin(t*.83+a)*sin(t*2.1+a*2.)); }
vec2 mece(vec2 p,float t){ float a=dot(p,vec2(.45,.31)); return vec2(sin(t*3.1+a)+.6*sin(t*7.7+a*2.),sin(t*2.6+a*1.3+2.)+.6*sin(t*8.9+a)); }\n`;
const llamea_ = (x, z, t) => { const a = x * .45 + z * .31, q = clamp((Math.sin(t * .83 + a) * Math.sin(t * 2.1 + a * 2) - .45) / .55, 0, 1); return .5 * Math.sin(t * 2.3 + a) + .32 * Math.sin(t * 6.1 + a * 1.7 + 1.3 * Math.sin(t * 1.1 + a)) + .2 * Math.sin(t * 13.3 + a * 2.9) - .75 * q * q * (3 - 2 * q); };
const mece_ = (x, z, t) => { const a = x * .45 + z * .31; return [Math.sin(t * 3.1 + a) + .6 * Math.sin(t * 7.7 + a * 2), Math.sin(t * 2.6 + a * 1.3 + 2) + .6 * Math.sin(t * 8.9 + a)]; };
const LUZ_V = 'uniform sampler2D uLzA, uLzB, uSbA, uSbB; uniform vec4 uLz, uDin[4]; uniform vec3 uSbC, uDinC[4];\n' + LLAMEA;
// Va justo después de las luces de three.js. k: 'e' escenario, 'f' figura. zS: sombra de personajes en el suelo (r focos, g farol, b contacto)
const luzFrag = k => `#include <lights_fragment_begin>
  vec3 zC=vec3(0.), zD=vec3(0.,1.,0.); vec4 zS=vec4(0.);
  if(uLz.x>.5){ vec3 zN=inverseTransformDirection(normal,viewMatrix); vec2 zu=(vPo.xz${k === 'e' ? '+zN.xz*.24' : ''}-vec2(uNieX,0.))/uNieWH; vec4 zA=texture2D(uLzA,zu), zB=texture2D(uLzB,zu);
    ${k === 'e' ? `if(zN.y>.6){ vec2 zp=(vPo.xz-uSbC.xy)/(2.*uSbC.z)+.5; if(min(min(zp.x,zp.y),min(1.-zp.x,1.-zp.y))>0.){ vec4 z1=texture2D(uSbA,zp), z2=texture2D(uSbB,zp); zS=mix(z1,z2,vec4(vec2(smoothstep(.02,.45,z2.a)*.85+.15),1.,1.)); } }` : ''}
    if(zB.w>1e-4){ vec3 zL=zB.xyz/zB.w; zL.y-=vPo.y; float h2=dot(zL.xz,zL.xz), fu=smoothstep(.02,.35,(zA.r-zA.b)/(zA.r+1e-4)); if(fu>.01) zA.rgb=mix(zA.rgb,texture2D(uLzA,zu+mece(zB.xz/zB.w,uLz.w)*.085*clamp(sqrt(h2),.3,3.4)/uNieWH).rgb,fu); /* las sombras de los muros se mecen con la llama, más cuanto más lejos */
      zC=zA.rgb*uLz.y*((${LUZ.C2.toFixed(2)}+h2)/(${LUZ.C2.toFixed(2)}+h2+zL.y*zL.y))*(1.+fu*.27*llamea(zB.xz/zB.w,uLz.w)); zC/=1.+.12*dot(zC,vec3(.3,.59,.11)); ${k === 'e' ? `float zO=zN.y>.6?smoothstep(.15,.7,zA.a):1.; /* 1 en los objetos, 0 en el suelo */
      #if defined(LENA)||defined(OXIDO)
      zO=max(zO,smoothstep(1.2,1.7,vPo.y)); zC*=1.-.45*smoothstep(1.2,2.2,vPo.y)*step(.6,zN.y); /* una viga en lo alto no es suelo: de cerca, el foco la quemaba */
      #endif
      #ifndef ROCA
      { vec4 zm=luxPlano(vPo+1.3,xN,.37), zn=luxPlano(vPo,xN,1.3); float zt=mix(.62,1.12,smoothstep(.3,.72,zm.b*.62+zn.b*.38)); /* piedra, madera y hierro gastados: nada de un solo tono */
        zt*=mix(1.,.52+.48*smoothstep(.0,1.5,h2),smoothstep(.05,.45,zL.y)); /* la copa tapa a su propio pie */ zt*=1.-.4*smoothstep(1.1,.1,h2)*smoothstep(.5,.8,zm.r); /* hollín */
        zC*=mix(1.,zt/(1.+.16*dot(zC,vec3(.3,.59,.11))),zO); material.diffuseColor*=mix(1.,.72+.28*zt,zO); }
      #endif
      if(zN.y>.6){ zL.y+=1.7*(1.-zO); zC*=mix(mix(3.1,1.05,smoothstep(.05,.2,dot(diffuseColor.rgb,vec3(.3,.59,.11)))),.8,zO); } /* el suelo recibe además lo que rebota en techo y paredes */ ` : ''}zD=normalize(zL); directLight.direction=normalize((viewMatrix*vec4(zD,0.)).xyz); directLight.color=zC*(1.-zS.r); directLight.visible=true;
      RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); reflectedLight.indirectDiffuse+=zC*uLz.z*BRDF_Lambert(diffuseColor.rgb); }
    for(int i=0;i<4;i++){ float zr=uDin[i].w; if(zr<=0.) continue; vec3 l=uDin[i].xyz-vPo; float d2=dot(l,l); if(d2>zr*zr) continue; float w=1.-d2/(zr*zr); w*=w/(1.+d2*.4); /* focos vivos; un muro por medio los tapa */
      vec2 pa=vPo.xz${k === 'e' ? '+zN.xz*.5' : ''}; float ab=1.; for(int j=1;j<6;j++) ab=min(ab,smoothstep(.0,.14,texture2D(uNie,(mix(pa,uDin[i].xz,float(j)/6.)-vec2(uNieX,0.))/uNieWH).b)); if(ab<.01) continue;
      directLight.direction=normalize((viewMatrix*vec4(normalize(l+vec3(0.,${k === 'e' ? 'zN.y>.6?.9:0.' : '0.'},0.)),0.)).xyz); directLight.color=uDinC[i]*w*ab*(1.-zS.b*.6)${k === 'e' ? '*(zN.y>.6?1.9:1.)' : ''}; directLight.visible=true; RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); reflectedLight.indirectDiffuse+=directLight.color*.16*BRDF_Lambert(diffuseColor.rgb); }
    }`;
// ---------- Focos ----------
// De las manchas de luz de cada nivel (dónde y cuánto) y de los halos (a qué altura). Un fuego sin llama a la vista no alumbra
function luzFocos() {
  const H = [], L = [], v = new THREE.Vector3(), q = new THREE.Color(), pon = (x, y, z, c, r, k, blando) => L.push({ x, y, z, c: c.clone(), r, k, blando });
  world.traverse(o => { if (!o.isSprite) return; for (let p = o; p; p = p.parent) if (p.userData.fuera) return; o.getWorldPosition(v); const fl = altura(Math.floor(v.x), Math.floor(v.z)); if (!inB(v.x, v.z) || v.y < fl - .3 || v.y > fl + 7) return; const c = o.material.color, e = Math.max(o.scale.x, .3); const u = H.find(h => Math.hypot(h.x - v.x, h.z - v.z) < .9 && Math.abs(h.y - v.y) < 1.2 && (h.c.r > h.c.b) === (c.r > c.b)); if (u) { if (e > u.e) { u.e = e; u.y = v.y; } return; } H.push({ x: v.x, y: v.y, z: v.z, c: c.clone(), e, o: o.material.opacity }); });
  for (const [x, z, r, col, k = .5] of MUN.LZ || []) { q.set(col); const calido = q.r > q.b, h = H.filter(a => !a.ya && (a.c.r > a.c.b) === calido && Math.hypot(a.x - x, a.z - z) < (calido ? 2.2 : 1.3)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], fl = altura(Math.floor(x), Math.floor(z));
    if (h) { h.ya = 1; pon(h.x, Math.max(h.y, fl + .5), h.z, q, calido ? 5 + r * 1.35 : 2.4 + r, k * (calido ? 1.25 : .8), .16); } else if (!calido) pon(x, fl + 6, z, q, 3 + r * 1.7, k * 13, .9); }
  for (const h of H) if (!h.ya) { const calido = h.c.r > h.c.b; pon(h.x, h.y, h.z, h.c, calido ? 4 + Math.min(4, h.e * 1.5) : 2 + h.e * .9, h.o * Math.min(1.3, .3 + h.e * .32) * (calido ? 1 : .55), .14); }
  const claro_ = new THREE.Color('#ffc890'), frio = new THREE.Color('#b9bfe2'); for (const f of L) { const cal = f.c.r > f.c.b; f.c.lerp(cal ? claro_ : frio, cal ? .36 : .55); f.k *= cal ? 15 : 3.8; if (cal) f.r *= 1.12; f.l = (f.c.r * .3 + f.c.g * .59 + f.c.b * .11) * f.k; f.m = 0; }
  return L.sort((a, b) => b.l * b.r - a.l * a.r).slice(0, LUX.q > 1 ? 190 : 140);
}
// ---------- Mapa de luz ----------
function luzInit() {
  luzFuera(); const gl2 = R.capabilities.isWebGL2, X = R.extensions; LUZ.on = !!(gl2 && THREE.WebGLMultipleRenderTargets && (X.has('EXT_color_buffer_float') || X.has('EXT_color_buffer_half_float'))); LUZ.u.uLz.value.x = LUZ.on ? 1 : 0; if (!LUZ.on) return;
  const n = Math.min(LUX.q > 1 ? 10 : 7, 1100 / Math.max(W, H)), w = Math.round(W * n), h = Math.round(H * n), op = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, stencilBuffer: false };
  LUZ.alt = new THREE.WebGLRenderTarget(w, h, { ...op, depthBuffer: true }); LUZ.par = [0, 1].map(() => new THREE.WebGLMultipleRenderTargets(w, h, 2, { ...op, depthBuffer: false })); LUZ.cual = 0;
  const F = new Float32Array(W * H * 4); for (let i = 0; i < W * H; i++) { F[i * 4] = FL[i]; F[i * 4 + 1] = TALL[i] ? 1 : 0; } LUZ.piso = new THREE.DataTexture(F, W, H, THREE.RGBAFormat, THREE.FloatType); LUZ.piso.needsUpdate = true;
  const V_ = { uX0: { value: WX }, uWH: { value: new THREE.Vector2(W, H) }, uPiso: { value: LUZ.piso } };
  // Alturas: lo que queda por encima de un paso (dinteles, tejados, toldos) no cuenta
  LUZ.mAlt = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: V_, vertexShader: `uniform float uX0; uniform vec2 uWH; varying vec3 vW; void main(){ vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    #endif
    vW=(modelMatrix*p).xyz; gl_Position=vec4((vW.x-uX0)/uWH.x*2.-1.,vW.z/uWH.y*2.-1.,-clamp(vW.y,-20.,20.)/24.,1.); }`, fragmentShader: 'uniform float uX0; uniform vec2 uWH; uniform sampler2D uPiso; varying vec3 vW; void main(){ vec4 c=texture2D(uPiso,vec2(vW.x-uX0,vW.z)/uWH); if(c.g<.5&&vW.y>c.r+1.95) discard; gl_FragColor=vec4(vW.y,0.,0.,1.); }' });
  LUZ.mFoco = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, uniforms: { ...V_, uAlt: { value: LUZ.alt.texture }, uL: { value: new THREE.Vector4() }, uC: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() } },
    vertexShader: 'uniform vec4 uL; uniform float uX0; uniform vec2 uWH; out vec2 vW; void main(){ vW=uL.xz+position.xy*uL.w; gl_Position=vec4((vW.x-uX0)/uWH.x*2.-1.,vW.y/uWH.y*2.-1.,0.,1.); }',
    fragmentShader: `precision highp float; layout(location=0) out vec4 oA; layout(location=1) out vec4 oB; in vec2 vW; uniform sampler2D uAlt, uPiso; uniform vec4 uL, uC, uG; uniform float uX0; uniform vec2 uWH;
      vec2 a_(vec2 p){ return vec2(p.x-uX0,p.y)/uWH; }
      void main(){ vec2 d2=uL.xz-vW; float D=length(d2); if(D>uL.w) discard; float fl=texture(uPiso,a_(vW)).r, h=texture(uAlt,a_(vW)).r, y0=fl+.1, sal=.04;
        if(h>fl+.14){ if(h<fl+1.35) y0=h+.06; else { y0=fl+.6; sal=.62; } } /* dentro de un objeto bajo: su tapa; dentro de un muro: su cara más cercana */
        float v=0.; const int NS=9; for(int s=0;s<NS;s++){ float a=float(s)*2.39996, r=sqrt((float(s)+.5)/float(NS))*uC.w; vec3 P=vec3(vW.x,y0,vW.y), Q=vec3(uL.x+cos(a)*r,uL.y+sin(a*1.7)*r*.4,uL.z+sin(a)*r), K=Q-P; float l=length(K.xz), t0=sal/max(l,.001), t1=1.-uG.x/max(l,.001), ok=1.; int n=int(clamp(l/.17,6.,34.));
          for(int i=0;i<n;i++){ float t=t0+(t1-t0)*(float(i)+.3+.7*fract(float(s)*.618))/float(n); if(t>=t1) break; vec3 p=P+K*t; vec2 q=abs(fract(p.xz)-.5); if(texture(uAlt,a_(p.xz)).r>p.y+.05||(max(q.x,q.y)<.3&&texture(uPiso,a_(p.xz)).g>.5&&sal<.1)){ ok=0.; break; } } v+=ok; }
        v/=float(NS); float w=1.-D/uL.w; w=w*w*(3.-2.*w); w=w*min(1.,1.35-.35*D/uL.w)/(1.+D*D/${LUZ.C2.toFixed(2)}); vec3 E=uC.rgb*w*v; oA=vec4(E,h>fl+.14?1.:0.); float l=dot(E,vec3(.3,.59,.11)); oB=l*vec4(uL.x-vW.x,uL.y,uL.z-vW.y,1.); }` });
  LUZ.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), LUZ.mFoco); LUZ.q.frustumCulled = false; LUZ.sc = new THREE.Scene(); LUZ.sc.add(LUZ.q); LUZ.cam = new THREE.Camera(); LUZ.focos = luzFocos(); LUZ.firma = luzFirma(); luzEmpieza(); while (LUZ.obra) luzTanda(12); sombraInit();
  if (MUN.charcosM) { MUN.charcosM.visible = false; delete MUN.charcosM.userData.dentro; MUN.charcosM.userData.fuera = 1; } /* las manchas de luz pintadas ya no hacen falta */
}
const luzFirma = () => Object.keys(S.rejas || {}).filter(k => S.rejas[k]).join() + '|' + Object.keys(S.rotos || {}).join();
function luzFuera() { for (const q of [LUZ.alt, ...(LUZ.par || []), LUZ.s1, LUZ.s2, LUZ.piso]) q?.dispose(); LUZ.obra = null; LUZ.par = LUZ.alt = LUZ.s1 = LUZ.s2 = LUZ.piso = null; LUZ.clon = new Map(); LUZ.espera = 0; LUZ.sol = ''; }
function luzEmpieza() {
  // Plano de alturas: solo el escenario, tal como está ahora (puertas abiertas o cerradas)
  const vis = [], off = o => { if (o.visible) { vis.push(o); o.visible = false; } }, bg = scene.background, fo = scene.fog, au = R.shadowMap.autoUpdate, C_ = LUZ.camAlt || (LUZ.camAlt = new THREE.OrthographicCamera(-400, 400, 400, -400, .1, 900)); C_.position.set(WX + W / 2, 300, H / 2); C_.lookAt(WX + W / 2, 0, H / 2); C_.updateMatrixWorld();
  for (const o of scene.children) if (o !== world) off(o); world.traverse(o => { if (o.isSprite || o.isPoints || o.isInstancedMesh || o.userData.tapa || (o.isMesh && (o.material.isShaderMaterial || o.material.transparent))) off(o); }); for (const q of world.children) if (q.userData.fuera) off(q);
  scene.overrideMaterial = LUZ.mAlt; scene.background = null; scene.fog = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(LUZ.alt); R.setClearColor(0x000000, 0); R.getContext(); LUZ.mAlt.blending = THREE.NoBlending; R.clear(); R.render(scene, C_); scene.overrideMaterial = null; scene.background = bg; scene.fog = fo; R.shadowMap.autoUpdate = au; for (const o of vis) o.visible = true;
  const rt = LUZ.par[1 - LUZ.cual]; R.setRenderTarget(rt); R.clear(); R.setRenderTarget(null); LUZ.obra = { i: 0, rt };
}
// Unos cuantos focos por vez; al acabar se cambia de mapa de golpe, sin que se note
function luzTanda(n) {
  const O = LUZ.obra, U = LUZ.mFoco.uniforms, ac = R.autoClear, au = R.shadowMap.autoUpdate; R.autoClear = false; R.shadowMap.autoUpdate = false; R.setRenderTarget(O.rt);
  for (; n-- && O.i < LUZ.focos.length; O.i++) { const f = LUZ.focos[O.i]; U.uL.value.set(f.x, f.y, f.z, f.r); U.uC.value.set(f.c.r * f.k, f.c.g * f.k, f.c.b * f.k, f.blando); U.uG.value.x = f.blando > .5 ? 0 : .72; R.render(LUZ.sc, LUZ.cam); } R.setRenderTarget(null); R.autoClear = ac; R.shadowMap.autoUpdate = au;
  if (O.i >= LUZ.focos.length) { LUZ.cual = 1 - LUZ.cual; [LUZ.u.uLzA.value, LUZ.u.uLzB.value] = O.rt.texture; LUZ.obra = null; }
}
// ---------- Sombras de los personajes ----------
// Se dibujan vistas desde arriba en un lienzo que sigue a la cámara: cada figura, tumbada en el suelo desde el foco que la alumbra. r focos, g farol, b contacto bajo los pies, a altura (para el difuminado)
function sombraInit() {
  const t = LUX.q > 1 ? 1024 : 640, op = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, stencilBuffer: false }; LUZ.s1 = new THREE.WebGLRenderTarget(t, t, op); LUZ.s2 = new THREE.WebGLRenderTarget(t / 2, t / 2, op); LUZ.u.uSbA.value = LUZ.s1.texture; LUZ.u.uSbB.value = LUZ.s2.texture; LUZ.ss = new THREE.Scene(); LUZ.ss.matrixWorldAutoUpdate = false;
  LUZ.mB = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { a: { value: null }, d: { value: 1 / t } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D a; uniform float d; void main(){ vec4 s=texture2D(a,u)*.16; for(int i=0;i<12;i++){ float g=float(i)*2.39996, r=(1.2+float(i)*.42)*d; s+=texture2D(a,u+vec2(cos(g),sin(g))*r)*.07; } gl_FragColor=s; }' });
}
const SMB = { side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
const sombraMat = () => new THREE.ShaderMaterial({ ...SMB, uniforms: { uL: { value: new THREE.Vector4() }, uM: { value: new THREE.Vector4() }, uSbC: LUZ.u.uSbC }, vertexShader: `#include <common>
  #include <skinning_pars_vertex>
  uniform vec4 uL; uniform vec3 uSbC; varying float vH; void main(){
  #include <skinbase_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w=modelMatrix*vec4(transformed,1.); float h=max(w.y-uL.w,0.), Y=max(uL.y-uL.w,h+.35); vec2 d=w.xz-uL.xz; float l=length(d)+1e-3; vH=h; vec2 p=w.xz+d/l*min(l*h/(Y-h),h*1.7); gl_Position=vec4((p-uSbC.xy)/uSbC.z,0.,1.); }`,
  fragmentShader: 'uniform vec4 uM; varying float vH; void main(){ float k=mix(1.,.42,clamp(vH/1.9,0.,1.)); gl_FragColor=vec4(uM.rgb*k,clamp(vH/2.,0.,1.)); }' });
const sombraPie = () => new THREE.ShaderMaterial({ ...SMB, uniforms: { uM: { value: new THREE.Vector4() }, uSbC: LUZ.u.uSbC }, vertexShader: 'uniform vec4 uM; uniform vec3 uSbC; varying vec2 v; void main(){ v=position.xy; gl_Position=vec4((uM.xy+v*uM.z-uSbC.xy)/uSbC.z,0.,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=1.-min(1.,length(v)); gl_FragColor=vec4(0.,0.,d*d*.6,0.); }' });
const luzPeso = (f, x, y, z) => { const D = Math.hypot(f.x - x, f.z - z); if (D >= f.r) return 0; const w = 1 - D / f.r, dy = f.y - y - .6; return f.l * w * w * (3 - 2 * w) * Math.min(1, 1.35 - .35 * D / f.r) / (1 + (D * D + dy * dy) / LUZ.C2); };
const luzVe = (f, x, z) => { const D = Math.hypot(f.x - x, f.z - z), n = Math.ceil(D / .3); for (let i = 1; i < n - 1; i++) { const X = x + (f.x - x) * i / n, Z = z + (f.z - z) * i / n; if (inB(X, Z) && TALL[ix(X, Z)]) return 0; } return 1; };
// Copias ligeras de cada figura: comparten malla y esqueleto, solo cambia el material
function sombraDe(c, n) {
  let q = LUZ.clon.get(c); if (!q) { q = { L: [], pie: null, luces: [], t: 0 }; c.traverse(m => { if (m.isMesh && m.userData.sombra === undefined) m.userData.sombra = m.castShadow; }); q.base = []; c.traverse(m => { if (m.isMesh && m.userData.sombra) { m.castShadow = false; q.base.push(m); } }); q.pie = new THREE.Mesh(LUZ.q.geometry, sombraPie()); q.pie.frustumCulled = false; q.pie.matrixWorldAutoUpdate = false; LUZ.ss.add(q.pie); LUZ.clon.set(c, q); }
  while (q.L.length < n) { const mat = sombraMat(); q.L.push({ mat, M: q.base.map(m => { const k = m.isSkinnedMesh ? new THREE.SkinnedMesh(m.userData.lo || m.geometry, mat) : new THREE.Mesh(m.geometry, mat); if (m.isSkinnedMesh) { k.skeleton = m.skeleton; k.bindMode = m.bindMode; } k.frustumCulled = false; k.matrixAutoUpdate = k.matrixWorldAutoUpdate = false; LUZ.ss.add(k); return k; }) }); } return q;
}
function sombraPaso(t, dt) {
  const N = LUX.q > 1 ? 3 : 2, max = LUX.q > 1 ? 16 : 9, C_ = LUZ.u.uSbC.value, s = clamp(view.dist * .5, 14, 24), px = 2 * s / LUZ.s1.width; C_.set(Math.round(view.tx / px) * px, Math.round(view.tz / px) * px, s); for (const o of LUZ.ss.children) o.visible = false;
  const G = [...[...S.elves, ...S.guards].filter(a => chars[a.id]?.visible).map(a => [chars[a.id], a.z ?? 0]), ...gente.filter(v => v.m.visible).map(v => [v.m, v.z])].map(([c, z]) => [c, z, Math.hypot(c.position.x - view.tx, c.position.z - view.tz)]).filter(g => g[2] < s + 2).sort((a, b) => a[2] - b[2]).slice(0, max), fa = LUX.far, T_L = LUZ.u.uLz.value.w;
  for (const [c, z] of G) { const x = c.position.x, y = c.position.z, q = sombraDe(c, N + 1); q.t -= dt;
    if (q.t <= 0) { q.t = .16 + Math.random() * .06; q.cand = LUZ.focos.filter(f => Math.hypot(f.x - x, f.z - y) < f.r + 1).map(f => [f, luzVe(f, x, y)]); q.v = q.v || new Map(); }
    let tot = .55; const L = []; for (const [f, ve] of q.cand) { const a = q.v.get(f) ?? ve, b = a + (ve - a) * Math.min(1, dt * 8); q.v.set(f, b); const p = luzPeso(f, x, z, y) * b; tot += p; if (p > .02) L.push([p, f]); } L.sort((a, b) => b[0] - a[0]);
    c.updateWorldMatrix(false, true); q.pie.visible = true; q.pie.material.uniforms.uM.value.set(x, y, .62 * (c.userData.w?.fall > .5 ? 1.5 : 1), 0); q.pie.material.uniformsNeedUpdate = true;
    q.L.forEach((k, i) => { const far = i === N, p = far ? (fa && fa.on > .1 && Math.hypot(fa.x - x, fa.z - y) > .55 && Math.hypot(fa.x - x, fa.z - y) < 8 ? 1 : 0) : L[i] ? L[i][0] / tot : 0; if (p < .05) return; const f = far ? fa : L[i][1], u = k.mat.uniforms; if (!far && f.vivo === undefined) f.vivo = f.c.r > f.c.b * 1.15 ? 1 : 0; const mz = f.vivo ? mece_(f.x, f.z, T_L) : [0, 0], ll = f.vivo ? llamea_(f.x, f.z, T_L) : 0; u.uL.value.set(f.x + mz[0] * .13, f.y + ll * .2, f.z + mz[1] * .13, z); u.uM.value.set(far ? 0 : Math.min(1, Math.pow(p, .55) * (1.05 + ll * .2)), far ? .85 : 0, 0, 1);
      k.M.forEach((m, j) => { const b = q.base[j]; m.visible = true; m.matrixWorld.copy(b.matrixWorld); if (b.isSkinnedMesh) { m.bindMatrix.copy(b.bindMatrix); m.bindMatrixInverse.copy(b.bindMatrixInverse); } m.geometry = b.userData.lo || b.geometry; }); }); }
  const au = R.shadowMap.autoUpdate, bg = R.getClearAlpha(); R.shadowMap.autoUpdate = false; R.setRenderTarget(LUZ.s1); R.setClearColor(0, 0); R.clear(); R.render(LUZ.ss, LUZ.cam); LUZ.q.material = LUZ.mB; LUZ.mB.uniforms.a.value = LUZ.s1.texture; R.setRenderTarget(LUZ.s2); R.render(LUZ.sc, LUZ.cam); LUZ.q.material = LUZ.mFoco; R.setRenderTarget(null); R.shadowMap.autoUpdate = au;
}
// Cada fotograma: parpadeo de los fuegos, mapa nuevo si se abre o se cierra algo, y sombras
function luzPaso(t, dt) {
  LUZ.u.uLz.value.w = t % 1000; if (!LUZ.on || !view.den) { LUZ.u.uLz.value.x = 0; return; } LUZ.u.uLz.value.x = 1;
  const f = luzFirma(); if (f !== LUZ.firma) { LUZ.firma = f; LUZ.espera = 1.3; } if (LUZ.espera > 0 && (LUZ.espera -= dt) <= 0) { luzEmpieza(); LUZ.sol = ''; } if (LUZ.obra) luzTanda(LUX.q > 1 ? 8 : 4); sombraPaso(t, dt);
}
// La sombra de la claridad de arriba solo se rehace al moverse la vista o abrirse algo
function luzSol() { const l = view.sol, k = [l.target.position.x, l.target.position.z, view.sr, LUZ.firma, LUZ.espera > 0 ? performance.now() / 120 | 0 : 0].join(); R.shadowMap.autoUpdate = false; if (k !== LUZ.sol) { LUZ.sol = k; R.shadowMap.needsUpdate = true; } }
