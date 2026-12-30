// Luz y materiales: cielo HDR hecho por código para los reflejos, relieve y rugosidad procedurales, y nivel de calidad según el aparato.
// Calidad: 2 = ordenador, 1 = móvil, 0 = lo mínimo. Si el juego no llega, baja sola (ritmo, en juego.js)
const LUX = { q: matchMedia('(pointer:coarse)').matches ? 1 : 2, u: { uEnv: { value: null }, uDet: { value: null }, uLux: { value: 1 }, uT: { value: 0 } } };
// Cielo de alto rango: se guarda v = c² · 8, así que caben focos ocho veces más claros que el blanco
function luxCielo() {
  const w = 256, h = 128, d = new Uint8Array(w * h * 4), F = [[.7, .5, .55, 7, [1, .97, 1.15], 26], [-.75, .08, .3, 5.2, [1.3, .62, .3], 60], [.35, .02, -.9, 4.6, [1.35, .58, .26], 80], [.95, .12, -.1, 3.4, [1.25, .55, .3], 70], [-.4, .35, -.8, 2.6, [.62, .46, 1.3], 22], [-.1, .75, .6, 1.7, [.5, .56, 1.1], 10], [.2, .1, .95, 1.5, [.8, .5, 1.1], 30]].map(([x, y, z, k, c, p]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, k, c, p]; });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = ((j + .5) / h - .5) * Math.PI, a = ((i + .5) / w - .5) * 2 * Math.PI, x = Math.cos(e) * Math.cos(a), y = Math.sin(e), z = Math.cos(e) * Math.sin(a), t = .5 + .5 * y, c = [.016 + .05 * t * t, .015 + .046 * t * t, .022 + .095 * t * t];
    for (const f of F) { const k = f[3] * Math.max(0, x * f[0] + y * f[1] + z * f[2]) ** f[5]; for (let n = 0; n < 3; n++) c[n] += k * f[4][n]; } const o = (j * w + i) * 4; for (let n = 0; n < 3; n++) d[o + n] = Math.min(255, Math.sqrt(c[n] / 8) * 255); d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, w, h); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// Relieve de piedra que se repite sin costuras: ruido en capas y grietas. rg = normal, b = altura, a = rugosidad
function luxDetalle() {
  const n = 256, H = new Float32Array(n * n), G = new Float32Array(n * n), az = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const ru = (x, y, p, k) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = a => ((a % p) + p) % p, h = (a, b) => az(m(a), m(b), k); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const vo = (x, y, p, k) => { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const I = ((i + u) % p + p) % p, J = ((j + v) % p + p) % p, d = Math.hypot(i + u + az(I, J, k) - x, j + v + az(I, J, k + 1) - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n; let s = 0, a = .5; for (let o = 0; o < 5; o++) { const p = 4 << o; s += a * ru(u * p, v * p, p, o); a *= .52; } const w = ru(u * 8, v * 8, 8, 9) * .12, g = Math.min(1, vo(u * 5 + w * 3, v * 5 + w * 2, 5, 20) * 7), q = Math.min(1, vo(u * 13 + w * 5, v * 13, 13, 30) * 5); H[y * n + x] = s * .85 + .2 * g + .1 * q; G[y * n + x] = clamp_(.35 + ru(u * 16, v * 16, 16, 40) * .5 + (1 - g) * .4 - s * .15); }
  const d = new Uint8Array(n * n * 4), h = (x, y) => H[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (h(x - 1, y) - h(x + 1, y)) * 5, b = (h(x, y - 1) - h(x, y + 1)) * 5, o = (y * n + x) * 4; d[o] = clamp_(a * .5 + .5) * 255; d[o + 1] = clamp_(b * .5 + .5) * 255; d[o + 2] = clamp_(H[y * n + x] * .95) * 255; d[o + 3] = G[y * n + x] * 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// Fractura de la roca, sin costuras. r: distancia a la grieta; g y b: inclinación propia de cada esquirla; a: grietas menudas
function luxRoca() {
  const n = 320, d = new Uint8Array(n * n * 4), az = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); }, vo = (P, k) => { const C = []; for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) C.push([.1 + az(i, j, k) * .8, .1 + az(i, j, k + 1) * .8, az(i, j, k + 2), az(i, j, k + 3)]); return (u, v) => { const x = u * P, y = v * P, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, A = null, ax = 0, ay = 0, bx = 0, by = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const c = C[((j + q + P) % P) * P + (i + p + P) % P], X = i + p + c[0], Y = j + q + c[1], D = (X - x) ** 2 + (Y - y) ** 2; if (D < a) { b = a; bx = ax; by = ay; a = D; A = c; ax = X; ay = Y; } else if (D < b) { b = D; bx = X; by = Y; } } return [(b - a) / (2 * Math.hypot(bx - ax, by - ay) || 1), A]; }; };
  const G = vo(6, 3), M = vo(19, 11); for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o += 4) { const [e, c] = G(x / n, y / n), m = M(x / n, y / n)[0]; d[o] = Math.min(255, e * 510); d[o + 1] = c[2] * 255; d[o + 2] = c[3] * 255; d[o + 3] = Math.min(255, m * 510); }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const clamp_ = v => v < 0 ? 0 : v > 1 ? 1 : v;
LUX.u.uEnv.value = luxCielo(); LUX.u.uDet.value = luxDetalle(); LUX.u.uRoc = { value: luxRoca() };
// Funciones para los sombreadores
const LUX_F = `uniform sampler2D uEnv, uDet; uniform sampler2D uRoc; uniform float uLux, uT; vec2 roN=vec2(0.);
vec3 luxCielo(vec3 r, float ru){ vec3 c = textureLod(uEnv, vec2(atan(r.z, r.x)*.159155+.5, asin(clamp(r.y,-1.,1.))*.31831+.5), ru*6.).rgb; return c*c*8.; }
vec4 luxPlano(vec3 p, vec3 n, float e){ vec3 a = abs(n); return texture2D(uDet, (a.y>.62 ? p.xz : a.x>a.z ? p.zy : p.xy)*e); }
vec3 luxNormal(vec3 n, vec2 d){ vec3 a = abs(n); return a.y>.62 ? vec3(d.x,0.,d.y) : a.x>a.z ? vec3(0.,d.y,d.x) : vec3(d.x,d.y,0.); }
`;
// Brillo PBR de microfacetas (GGX, Smith y Fresnel): la rugosidad sale del brillo del material y de la textura de relieve; el metal tiñe su reflejo
const LUX_PBR = 'float gRug=1.;\n' + THREE.ShaderChunk.lights_phong_pars_fragment.replace('void RE_Direct_BlinnPhong', `vec3 luxGGX(vec3 l, vec3 v, vec3 n, vec3 f0, float br){ vec3 h=normalize(l+v); float al=clamp(sqrt(2./(br+2.))*gRug,.06,1.), a2=al*al, nl=saturate(dot(n,l)), nv=saturate(dot(n,v))+1e-4, nh=saturate(dot(n,h)), d=nh*nh*(a2-1.)+1.;
  return (f0+(vec3(1.)-f0)*pow(1.-saturate(dot(v,h)),5.)*(1.-al))*(a2/(3.14159*d*d))*(.5/max(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl),1e-4)); }
void RE_Direct_BlinnPhong`).replace(/BRDF_BlinnPhong\([^;]*?specularShininess \)/, 'luxGGX( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess )');
// ---------- Materiales de la ciudad ----------
Object.assign(LUX.u, { uRef: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uRefOn: { value: 0 }, uRefY: { value: 0 }, uFar: { value: new THREE.Vector4(0, -99, 0, 0) }, uFarC: { value: new THREE.Vector3(1.25, .74, .4) } });
// Se aplica dentro de velo(): relieve y rugosidad en el sombreado, oclusión junto a los muros, farol y reflejo del suelo mojado
function luxMat(m, s) {
  Object.assign(s.uniforms, LUX.u, LUZ.u); const fg = s.fragmentShader; if (!m.isMeshPhongMaterial || !fg.includes('#include <specularmap_fragment>')) return false; const figu = fg.includes('varying float vPi');
  if (!figu) s.fragmentShader = fg.replace('#include <common>', '#include <common>\n' + LUX_F).replace('#include <specularmap_fragment>', `#include <specularmap_fragment>
      vec3 xN=normalize(cross(dFdx(vPo),dFdy(vPo))); vec4 xD=vec4(.5,.5,.5,.55); float xF=step(.62,abs(xN.y)), xW=0.;
      #ifdef ROCA
      { vec4 r1=luxPlano(vPo,xN,.23), r2=luxPlano(vPo+3.7,xN,.71); vec2 ru=abs(xN.y)>.62?vPo.xz:abs(xN.x)>abs(xN.z)?vPo.zy:vPo.xy, rw=(r1.rg-.5)*.09;
        vec4 k1=texture2D(uRoc,ru*vec2(.16,.125)+rw), k2=texture2D(uRoc,ru*vec2(.43,.37)+rw*2.+.37); float V_=1.-xF;
        float es=ru.y*.95+(r1.b-.5)*1.7+sin(ru.x*.6)*.3+k1.g*.5, ef=1.-abs(fract(es)-.5)*2., eb=fract(sin(floor(es+.5)*12.9898)*43758.5453); /* estratos: capas de tono distinto con su junta */
        float g1=smoothstep(.02,.13,k1.r), g2=smoothstep(.0,.16,k2.r), gm=smoothstep(.0,.3,k1.a), jt=mix(1.,smoothstep(.0,.1,ef),.45*V_);
        float to=mix(.84,1.36,smoothstep(.52,.78,r1.b*.55+r2.b*.45))*mix(1.,.84+.32*eb,V_)*(.86+.28*k1.b)*(.92+.16*k2.g)*mix(.34,1.,g1)*mix(.66,1.,g2)*mix(.84,1.,gm)*jt;
        to*=1.+.34*g1*(1.-smoothstep(.13,.3,k1.r)); /* el labio de la grieta, gastado, coge más luz */
        float hu=smoothstep(.68,.8,texture2D(uDet,vec2(ru.x*.31,ru.y*.035+.4)).b)*V_; to*=1.-.34*hu; /* chorreones de humedad */
        diffuseColor.rgb*=to*mix(vec3(.92,.97,1.07),vec3(1.09,1.,.9),eb*.5+k1.g*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*vec3(1.16,1.08,1.),xF*.4*r2.b);
        xD=vec4(.5,.5,r1.b,mix(.5+.5*r2.a,.2,hu*.7)); roN=(k1.gb-.5)*.62*g1+(k2.gb-.5)*.42*g2+(r1.rg-.5)*.9+(r2.rg-.5)*.8; }
      #endif
      #ifdef OXIDO
      float xO;
      { vec3 n=normalize(cross(dFdx(vLo),dFdy(vLo))), a=abs(n), L=vLo+vVe.w*vec3(3.1,1.7,2.3); vec2 p=a.y>.62?L.xz:a.x>a.z?L.zy:L.xy;
        vec4 t1=texture2D(uDet,p*.62), t2=texture2D(uDet,p*2.3+.31), t3=texture2D(uDet,p*.21+.6); float br=texture2D(uDet,vec2(p.x*5.,p.y*.45)).b;
        float bo=1.-smoothstep(0.,.8,bD); xO=smoothstep(.44,.66,t1.b*.5+t2.b*.34+t3.b*.2+bo*.09-vVe.x*.3); float ho=smoothstep(.46,.3,t2.b), lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));
        vec3 fe=mix(vec3(lu),diffuseColor.rgb,.55)*vec3(.98,.92,1.2)*(1.05+.9*t2.b)*mix(.8,1.2,br), ox=mix(vec3(.056,.027,.029),vec3(.138,.056,.05),smoothstep(.35,.75,t2.b))*(.55+lu*7.);
        diffuseColor.rgb=mix(fe,ox,xO*.86)*mix(1.,.5,ho*.8)*(1.-.5*smoothstep(.5,.72,texture2D(uDet,vec2(p.x*1.7,p.y*.12)).b)*(1.-vVe.x));
        float ga=(1.-smoothstep(.0,.22,bD))*smoothstep(.47,.62,t2.b*.6+t1.a*.4); /* cantos pulidos por el roce, solo a trechos */ diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.165,.19),ga*.5); xO*=1.-ga;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.009,.012),vVe.x*(.55+.45*t1.b)); xD=vec4(.5,.5,t1.b,mix(mix(.3,.95,xO),.18,vVe.x*.8)); roN.x=(t2.b*.6+t1.b*.4+xO*.25-ho*.2)*.012; }
      #endif
      #ifdef LENA
      { vec3 d=normalize(vVe.xyz), n=normalize(cross(dFdx(vLo),dFdy(vLo))); float al=dot(vLo,d)+vVe.w*9., te=step(.72,abs(dot(n,d))), ac=dot(vLo,normalize(cross(n,d)+1e-4))+vVe.w*5.; vec3 a=abs(n); vec2 p=a.y>.62?vLo.xz:a.x>a.z?vLo.zy:vLo.xy;
        float on=(texture2D(uDet,vec2(al*.16,ac*.4)).b-.5)*.09, f1=texture2D(uDet,vec2(al*.13,(ac+on)*2.1)).b, f2=texture2D(uDet,vec2(al*.34+.4,(ac+on)*6.3)).b, m=texture2D(uDet,p*.43+vVe.w).b, m2=texture2D(uDet,p*1.3).b;
        float fi=f1*.55+f2*.45, gr=smoothstep(.035,.0,abs(f1-.44))*smoothstep(.42,.6,m), lu=dot(diffuseColor.rgb,vec3(.3,.59,.11)); if(te>.5){ fi=m2; gr=smoothstep(.45,.3,m2); }
        vec3 c=mix(diffuseColor.rgb,vec3(lu)*vec3(.98,1.,1.12),.25+.45*smoothstep(.4,.65,m))*mix(.95,3.1,smoothstep(.28,.74,fi)); c*=mix(1.,.2,gr)*mix(.5,1.12,smoothstep(.3,.58,m))*mix(.55,1.,smoothstep(-.1,.9,bD+(m2-.5)*1.1))*mix(1.,.6,te);
        diffuseColor.rgb=c; xD=vec4(.5,.5,fi,.8); roN.x=(fi*.8-gr*.7)*.014; }
      #endif
      #if defined(METAL_)||defined(CHARCO)
      float xC=1.;
      #ifdef OXIDO
      xC=.42;
      #endif
      #else
      float xC=mix(.3,xW*.5,xF);
      #endif
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*vec3(.98,1.,1.05),xF*.38); specularStrength*=mix(1.9,.12,xD.a)*xC; gRug=mix(.62,1.4,xD.a);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      #ifdef ROCA
      normal=normalize(normal+(viewMatrix*vec4(luxNormal(xN,roN),0.)).xyz);
      #endif
      #if defined(OXIDO)||defined(LENA)
      { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); normal=normalize(abs(dt)*normal-sign(dt)*(clamp(dFdx(roN.x)*1.,-.02,.02)*r1+clamp(dFdy(roN.x),-.02,.02)*r2)); }
      #endif`).replace('#include <lights_phong_pars_fragment>', LUX_PBR).replace('#include <lights_phong_fragment>', `#include <lights_phong_fragment>
      #ifdef METAL_
      material.specularColor=mix(specular,diffuseColor.rgb*2.4,.6); material.diffuseColor*=.72;
      #ifdef OXIDO
      material.specularColor*=mix(.75,.1,xO); material.diffuseColor*=mix(1.,1.35,xO);
      #endif
      #endif`)
    .replace('#include <opaque_fragment>', `if(uLux>.5){ vec3 xV=normalize(vViewPosition), xR=inverseTransformDirection(reflect(-xV,normal),viewMatrix); float xE=.03+.5*pow(1.-clamp(dot(normal,xV),0.,1.),4.); outgoingLight+=luxCielo(xR,xD.a)*xE*xC*mix(1.25,.2,xD.a)*mix(vec3(.6),diffuseColor.rgb*5.,.45)*smoothstep(.002,.05,dot(diffuseColor.rgb,vec3(.3,.59,.11))); }
      #include <opaque_fragment>`);
  s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', luzFrag(figu ? 'f' : 'e'));
  if (figu) s.fragmentShader = s.fragmentShader.replace(/gl_FragColor\.rgb \+= diffuseColor\.rgb\*\.(32|22);/, (_, a) => `gl_FragColor.rgb += diffuseColor.rgb*mix(.${a},.15,uLz.x);`)
    .replace(/gl_FragColor\.rgb \+= f \* mix\(vec3\(\.30,\.34,\.86\), vec3\(\.95,\.5,\.32\), smoothstep\(-\.35,\.35,normal\.x\)\) \* (\.\d+);/, (a, k) => `if(uLz.x<.5){ ${a} } else { vec3 zc=zC/(1.+dot(zC,vec3(.33))); gl_FragColor.rgb += f*(vec3(.30,.34,.62)*.34+zc*(.15+.85*smoothstep(-.5,.6,dot(normal,normalize((viewMatrix*vec4(zD,0.)).xyz)))))*${k}; }`);
  return figu ? 'f' : 'e';
}
// Lo que se suma después de la oscuridad, ya en color de pantalla. q: textura de lo descubierto (r visto, g farol, b oclusión)
const LUX_V = `uniform vec4 uFar; uniform vec3 uFarC; uniform sampler2D uRef; uniform vec2 uRes; uniform float uRefOn, uRefY;` + LUZ_V;
const luxFin = k => `{ vec4 xq=texture2D(uNie,vec2(vPo.x-uNieX,vPo.z)/uNieWH); vec3 xn=normalize(cross(dFdx(vPo),dFdy(vPo))); float xp=step(.6,xn.y);
  if(uNieOn>.5) gl_FragColor.rgb*=mix(1.,mix(mix(.42,.66,uLz.x),1.,xq.b),xp${k === 'f' ? '*0.' : ''});
  ${k === 'e' ? `if(xp>.5&&uNieOn>.5){ float xg=dot(gl_FragColor.rgb,vec3(.3,.59,.11)); gl_FragColor.rgb=mix(vec3(xg),gl_FragColor.rgb,.84); }` : ''}
  vec3 xl=uFar.xyz-vPo; float xd=length(xl), xi=uFar.w*xq.g/(1.+xd*xd*.16)*(.3+.7*max(0.,dot(${k === 'f' ? 'inverseTransformDirection(normal,viewMatrix)' : 'xn'},xl/xd))); gl_FragColor.rgb*=1.-zS.b; xFar=(1.-zS.g)*pow(max(diffuseColor.rgb,vec3(.012)),vec3(.62))*uFarC*xi; }`;
// ---------- Partículas y luz volumétrica ----------
// Motas de polvo que flotan alrededor de la cámara y chispas que suben de cada fuego
function luxMotas(n, F) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(n * 4), p = new Float32Array(n * 3); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4));
  if (F) for (let i = 0; i < n; i++) p.set(F[i % F.length], i * 3);
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...LUX.u, uC: { value: new THREE.Vector3() }, uP: { value: 1 }, uNie: NIE.tex, uNieWH: NIE.wh, uNieX: NIE.x0, uNieOn: NIE.on }, vertexShader: `attribute vec4 a; uniform float uT, uP, uNieX, uNieOn; uniform vec2 uNieWH; uniform vec3 uC; uniform sampler2D uNie; uniform vec4 uFar; varying float vA; varying vec3 vC;
    void main(){ ${F ? `float k=fract(uT*(.22+a.x*.3)+a.y); vec3 p=position+vec3(sin(uT*1.7+a.z*40.)*.16*k+(a.x-.5)*.16, .05+k*(1.1+a.z*.9), cos(uT*1.3+a.w*40.)*.16*k+(a.w-.5)*.16); vA=(1.-k)*smoothstep(0.,.1,k)*(.5+.5*sin(uT*9.+a.x*60.)); vC=mix(vec3(1.,.42,.12),vec3(1.,.75,.36),a.z); float z=.034+.03*a.w;`
      : `vec3 b=vec3(20.,3.4,20.), p=a.xyz*b+vec3(sin(uT*.21+a.w*50.),sin(uT*.17+a.x*50.)*.4,cos(uT*.19+a.y*50.))*.7; p=mod(p-uC,b)-b*.5+uC; float fa=uFar.w/(1.+dot(uFar.xyz-p,uFar.xyz-p)*.3); vA=(.12+.16*a.w)*(.55+.45*sin(uT*.8+a.x*40.))+fa*.4; vC=mix(vec3(.6,.62,1.),vec3(1.,.72,.42),min(1.,fa)); float z=.02+.022*a.w;`}
      if(uNieOn>.5) vA*=smoothstep(.2,.9,texture2D(uNie,vec2(p.x-uNieX,p.z)/uNieWH).r); else vA*=.5; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=max(1.,z*uP/-q.z); }`,
    fragmentShader: 'varying float vA; varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=max(0.,1.-d); gl_FragColor=vec4(vC*vA*k*k*1.6,1.); }' })); m.frustumCulled = false; m.renderOrder = 7; return m;
}
// Haz de luz que cae de una grieta: tres cortinas inclinadas que se cruzan, sin borde ni base redonda, con humo que se mueve dentro
function luxHaz(x, y, z, r, alto, c, k) {
  const G = new THREE.Group(), q = x * 1.7 + z * .9, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...LUX.u, uC: { value: new THREE.Color(c) }, uK: { value: k * .8 }, uNie: NIE.tex, uNieWH: NIE.wh, uNieX: NIE.x0, uNieOn: NIE.on },
    vertexShader: 'varying vec2 vU; varying vec3 vP, vN, vE; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vec4 q=viewMatrix*w; vE=-q.xyz; vN=normalMatrix*normal; gl_Position=projectionMatrix*q; }',
    fragmentShader: `varying vec2 vU; varying vec3 vP, vN, vE; uniform vec3 uC; uniform float uK, uT, uNieX, uNieOn; uniform vec2 uNieWH; uniform sampler2D uNie, uDet;
      void main(){ float a=(vU.x-.5)*2., w=mix(1.,.42,vU.y), g=exp(-a*a*4.5/(w*w)), h=smoothstep(0.,.55,vU.y)*smoothstep(1.,.6,vU.y), l=texture2D(uDet,vec2(vP.x*.21+vP.z*.17,.37+uT*.004)).b, n=texture2D(uDet,vec2(vP.x*.09+uT*.01,vP.y*.1-uT*.012)).b, e=smoothstep(.05,.45,abs(dot(normalize(vN),normalize(vE)))); float v=uNieOn>.5?smoothstep(.1,.9,texture2D(uNie,vec2(vP.x-uNieX,vP.z)/uNieWH).r):0.; gl_FragColor=vec4(uC*g*h*e*(.35+1.1*smoothstep(.3,.75,l))*(.5+.8*n)*uK*v,1.); }` });
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.6, alto), m); p.position.y = alto / 2 - .1; p.rotation.y = q + i * 1.047; p.renderOrder = 6; G.add(p); } G.position.set(x, y, z); G.rotation.set(.1 * Math.sin(q), 0, .16 + .06 * Math.cos(q)); return G;
}
// ---------- Montaje, paso y dibujo ----------
function luxInit(haces) {
  LUX.g = new THREE.Group(); scene.add(LUX.g); const F = [], v = new THREE.Vector3(); world.updateMatrixWorld(true); world.traverse(o => { if (o.isSprite) { o.getWorldPosition(v); if (MUN.den(v.x, v.z) && v.y > altura(Math.floor(v.x), Math.floor(v.z)) - .6) { F.push([v.x, v.y - .05, v.z]); o.layers.enable(1); } } });
  LUX.g.add(LUX.polvo = luxMotas(LUX.q > 1 ? 420 : 200)); if (F.length) LUX.g.add(LUX.chispa = luxMotas(F.length * (LUX.q > 1 ? 9 : 5), F)); for (const h of haces) LUX.g.add(luxHaz(...h));
  scene.traverse(o => { if (o.isLight) o.layers.enable(1); }); LUX.far = { on: 0, x: 0, y: -9, z: 0 }; LUX.golpe = 0;
}
// Oclusión: cuánto muro hay alrededor de cada punto del suelo. Va en el canal b de la textura de lo descubierto
function luxOclusion(w, h, n, d) {
  const A = new Float32Array(w * h), r = Math.round(n * .62); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (i + .5) / n + WX, y = (j + .5) / n; A[j * w + i] = TALL[ix(x, y)] ? 1 : 0; }
  const bl = (S, a) => { const o = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0, k = 0; for (let q = -r; q <= r; q++) { const I = a ? i : i + q, J = a ? j + q : j; if (I < 0 || J < 0 || I >= w || J >= h) continue; const p = 1 + r - Math.abs(q); s += S[J * w + I] * p; k += p; } o[j * w + i] = s / k; } return o; }; const B = bl(bl(A, 0), 1); for (let i = 0; i < w * h; i++) d[i * 4 + 2] = 255 * (1 - clamp_(B[i] * 1.7)) ;
}
// Luz del farol: llega a donde hay línea recta desde quien lo lleva
function luxFarol(w, h, n, d) {
  const f = LUX.far; if (!LUX.fl || LUX.fl.length !== w * h) { LUX.fl = new Float32Array(w * h); LUX.fv = new Float32Array(w * h); } const V_ = LUX.fv, R_ = 8.5; V_.fill(0); if (f.on > .02) { const i0 = Math.max(0, ((f.x - R_ - WX) * n) | 0), i1 = Math.min(w - 1, ((f.x + R_ - WX) * n) | 0), j0 = Math.max(0, ((f.z - R_) * n) | 0), j1 = Math.min(h - 1, ((f.z + R_) * n) | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + .5) / n + WX, y = (j + .5) / n, D = Math.hypot(x - f.x, y - f.z); if (D > R_) continue; let ok = 1, ho = 0; for (let r = .25; r < D; r += .25) { if (NIE.muro[ix(f.x + (x - f.x) * r / D, f.z + (y - f.z) * r / D)]) { if ((ho += .25) > 1.3) { ok = 0; break; } } else if (ho) { ok = 0; break; } } if (ok) V_[j * w + i] = 1 - suave(R_ * .55, R_, D); } }
}
function luxFunde(w, h, d, dt) { const k = 1 - Math.exp(-dt * 9), A = LUX.fl, V_ = LUX.fv; if (!A) return 0; let c = 0; for (let j = 1; j < h - 1; j++) for (let i = 1, o = j * w + 1; i < w - 1; i++, o++) { const s = (V_[o] * 2 + V_[o - 1] + V_[o + 1] + V_[o - w] + V_[o + w]) / 6; if (Math.abs(s - A[o]) > .004) { A[o] += (s - A[o]) * k; d[o * 4 + 1] = A[o] * 255; c = 1; } } return c; }
function luxPaso(t, dt) {
  LUX.u.uT.value = t; LUX.u.uLux.value = LUX.q > 0 ? 1 : 0; if (!LUX.g) return; const den = !!view.den; LUX.g.visible = LUX.q > 0 && (den || !view.vuelo); const P = R.getDrawingBufferSize(LUX.v2 || (LUX.v2 = new THREE.Vector2())), px = P.y / (2 * fv());
  LUX.polvo.material.uniforms.uC.value.set(view.tx, (view.ty || 0) + 1.7, view.tz); for (const m of [LUX.polvo, LUX.chispa]) if (m) m.material.uniforms.uP.value = px; if (LUX.chispa) LUX.chispa.visible = den;
  // farol: lo lleva el carcelero
  const g = S.guards.find(q => FAROL[q.kind]), f = LUX.far, vivo_ = g && chars[g.id]?.visible !== undefined && den; let q = 0; if (vivo_ && g.st !== 'off') { const L = chars[g.id].userData.farol; if (L) { L.getWorldPosition(LUX.v3 || (LUX.v3 = new THREE.Vector3())); if (LUX.v3.lengthSq() > .01 && chars[g.id].visible) { f.x = LUX.v3.x; f.y = LUX.v3.y; f.z = LUX.v3.z; } else { f.x = g.x; f.y = g.z + .9; f.z = g.y; } } q = g.st === 'dead' ? .7 : 1; } f.on += (q - f.on) * Math.min(1, dt * 4);
  const ca = g && chars[g.id]?.userData.cae; /* en el suelo la llama titubea, y con cada golpe casi se apaga */ LUX.u.uFar.value.set(f.x, f.y + (ca ? .12 : 0), f.z, f.on * (2.1 + .16 * Math.sin(t * 11) + .07 * Math.sin(t * 23.7 + 1)) * (ca ? (.9 + .16 * Math.sin(t * 7.3) * Math.sin(t * 2.9)) * (1 - .75 * (ca.golpe || 0)) : 1));
}
const FAROL = { cc: 1 };
// Lente final: suavizado, gradación de color, viñeta, grano y desenfoque de movimiento
const LENTE = { vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u; uniform sampler2D a, h, n, p; uniform float k, g, t, r, f, nk, pk; uniform vec2 px;
  void main(){ vec3 c=texture2D(a,u).rgb; vec2 d=u-.5; float v=dot(d*vec2(1.12,1.),d*vec2(1.12,1.));
    if(k>.003){ vec3 s=c; vec2 q=d*k*.05; for(int i=1;i<5;i++) s+=texture2D(a,u-q*float(i)*.5).rgb; c=s*.2; }
    if(nk>.5){ vec4 b=texture2D(n,u)*(1.-.55*smoothstep(.03,.16,c.r-1.35*max(c.g,c.b))); /* sobre el haz rojo de los guardias se aclara */ c=c*(1.-b.a)+b.rgb; } /* niebla baja */
    if(pk>.01){ vec4 b=texture2D(p,u); float m=b.a*pk; if(m>.015){ vec2 q=px*m*3.2; vec3 s=c*.2; s+=(texture2D(a,u+q*vec2(1.,.4)).rgb+texture2D(a,u+q*vec2(-.4,1.)).rgb+texture2D(a,u+q*vec2(-1.,-.4)).rgb+texture2D(a,u+q*vec2(.4,-1.)).rgb)*.12+(texture2D(a,u+q*vec2(1.5,-1.5)).rgb+texture2D(a,u+q*vec2(1.5,1.5)).rgb+texture2D(a,u+q*vec2(-1.5,1.5)).rgb+texture2D(a,u+q*vec2(-1.5,-1.5)).rgb)*.08; c=mix(mix(c,s,smoothstep(.0,.12,m)),b.rgb/max(b.a,.004),.6*smoothstep(.45,1.,m))*(1.-.12*m); } } /* primer plano: el desenfoque crece poco a poco cuanto más cerca de la cámara */
    vec3 re=texture2D(h,u).rgb*f; c=c+re*(1.-c*.75); /* resplandor de lo que emite luz */
    float l=dot(c,vec3(.3,.59,.11)); c+=vec3(-.006,-.001,.014)*(1.-smoothstep(.0,.35,l)); c*=mix(vec3(1.),vec3(1.06,.995,.95),smoothstep(.2,.75,l)); c=mix(vec3(l),c,1.09); c=mix(c,c*c*(3.-2.*c),.2);
    c*=1.-smoothstep(.12,.62,v)*.55; c+=(fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*g*(1.-l*.6); c=mix(c,vec3(c.r*1.2+.03,c.gb*.72),r); gl_FragColor=vec4(c,1.); }` };
// Resplandor: primero se queda con lo muy claro o muy encendido; después difumina
const BRILLA = { vertexShader: LENTE.vertexShader, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u; uniform sampler2D a; uniform vec2 d; uniform float c;
  void main(){ vec4 s=vec4(0.); if(c>.5){ s.a=1.; for(int i=0;i<4;i++){ vec3 q=texture2D(a,u+d*(vec2(float(i-(i/2)*2),float(i/2))*2.-1.)).rgb; float m=max(q.r,max(q.g,q.b)), n=min(q.r,min(q.g,q.b)), e=smoothstep(.62,.95,m)*smoothstep(.18,.5,m-n)+smoothstep(.93,1.,n)*.4; s.rgb+=q*q*e*.25; } }
    else { s=texture2D(a,u)*.227; s+=(texture2D(a,u+d*1.385)+texture2D(a,u-d*1.385))*.316+(texture2D(a,u+d*3.231)+texture2D(a,u-d*3.231))*.0702; } gl_FragColor=s; }` };
// Primer plano: lo alto que queda entre la cámara y el héroe (muros, columnas, barandas, tejados). El suelo y quien anda por él nunca se desenfocan. ce: toma cenital, donde solo cuenta la altura. he: héroe; fr: hacia la cámara
const CERCANO = { vertexShader: LENTE.vertexShader, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u; uniform sampler2D a; uniform highp sampler2D z; uniform mat4 inv; uniform vec3 he; uniform vec2 fr, d; uniform float ce;
  void main(){ vec4 s=vec4(0.); for(int i=0;i<4;i++){ vec2 q=u+d*(vec2(float(i-(i/2)*2),float(i/2))*2.-1.); vec4 w=inv*vec4(vec3(q,texture2D(z,q).r)*2.-1.,1.); w/=w.w; vec3 c=texture2D(a,q).rgb; float al=w.y-he.y, f=dot(w.xz-he.xz,fr), k=mix(max(smoothstep(1.8,5.5,al)*smoothstep(2.,14.,f),/* la roca cortada, casi negra */ smoothstep(1.5,2.6,al)*smoothstep(1.5,11.,f)*(1.-smoothstep(.05,.1,max(c.r,max(c.g,c.b))))),smoothstep(3.4,12.,al),ce); s+=vec4(c*k,k)*.25; } gl_FragColor=s; }` };
function luxCerca(w, h) {
  if (!LUX.a.depthTexture || view.side) return null; const m = LUX.mc || (LUX.mc = new THREE.ShaderMaterial({ ...CERCANO, uniforms: { a: { value: null }, z: { value: null }, inv: { value: new THREE.Matrix4() }, he: { value: new THREE.Vector3() }, fr: { value: new THREE.Vector2() }, d: { value: new THREE.Vector2() }, ce: { value: 0 } } })), u = m.uniforms, e = jefe(), x = camera.position.x - view.tx, z = camera.position.z - view.tz, l = Math.hypot(x, z) || 1, W_ = LUX.p1.width, H_ = LUX.p1.height, U = LUX.br.uniforms;
  u.a.value = LUX.a.texture; u.z.value = LUX.a.depthTexture; u.inv.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert(); u.he.value.set(e.x, e.z, e.y); u.fr.value.set(x / l, z / l); u.d.value.set(1.2 / w, 1.2 / h); u.ce.value = view.ce || 0;
  LUX.pl.material = m; R.setRenderTarget(LUX.p1); R.render(LUX.sc, LUX.cam); LUX.pl.material = LUX.br; U.c.value = 0; for (const [de, a, i, j] of [['p1', 'p2', 1, 0], ['p2', 'p1', 0, 1]]) { U.a.value = LUX[de].texture; U.d.value.set(i / W_, j / H_); R.setRenderTarget(LUX[a]); R.render(LUX.sc, LUX.cam); } LUX.pl.material = LUX.m; return LUX.p1.texture;
}
function luxLienzo(w, h, s) { const t = new THREE.WebGLRenderTarget(w, h, { samples: s, depthBuffer: s > 0, stencilBuffer: false }); t.texture.generateMipmaps = false; t.isXRRenderTarget = true; t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; return t; }
function luxDibuja(t, dt) {
  if (!NIV.ciudad || LUX.q < 1 || LUX.roto) { LUX.u.uRefOn.value = 0; return R.render(scene, camera); }
  const P = R.getDrawingBufferSize(LUX.v2 || (LUX.v2 = new THREE.Vector2())), w = P.x, h = P.y; LUX.u.uRes.value.set(w, h);
  if (!LUX.a || LUX.a.width !== w || LUX.a.height !== h) { LUX.a?.depthTexture?.dispose(); for (const k of ['a', 'ref', 'h1', 'h2', 'p1', 'p2']) LUX[k]?.dispose(); { const n = LUX.q > 1 ? 4 : 6; for (const k of ['h1', 'h2', 'p1', 'p2']) LUX[k] = luxLienzo(Math.max(2, w / n | 0), Math.max(2, h / n | 0), 0); } LUX.a = luxLienzo(w, h, LUX.q > 1 ? 4 : 2); if (brumaVale()) { const D = LUX.a.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); D.format = THREE.DepthFormat; } LUX.ref = luxLienzo(Math.max(2, w * (LUX.q > 1 ? .5 : .34) | 0), Math.max(2, h * (LUX.q > 1 ? .5 : .34) | 0), 0); LUX.ref.depthBuffer = true; LUX.u.uRef.value = LUX.ref.texture;
    if (!LUX.sc) { LUX.sc = new THREE.Scene(); LUX.cam = new THREE.Camera(); LUX.m = new THREE.ShaderMaterial({ ...LENTE, uniforms: { a: { value: null }, k: { value: 0 }, g: { value: .02 }, t: { value: 0 }, r: { value: 0 }, h: { value: null }, f: { value: .85 }, n: { value: null }, nk: { value: 0 }, p: { value: null }, pk: { value: 0 }, px: { value: new THREE.Vector2() } } }); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), LUX.m); q.frustumCulled = false; LUX.sc.add(q); LUX.br = new THREE.ShaderMaterial({ ...BRILLA, uniforms: { a: { value: null }, d: { value: new THREE.Vector2() }, c: { value: 0 } } }); LUX.pl = q; } }
  // Reflejo: las figuras y los fuegos, vistos desde debajo del suelo que pisa el personaje
  const den = LUX.q > 0 && !view.vuelo?.quieto && !view.side && !(view.vuelo && !view.den); LUX.moja = den ? Math.min(1, (LUX.moja || 0) + dt / 2.6) : 0; /* el brillo mojado entra poco a poco */ LUX.u.uRefOn.value = LUX.moja;
  if (den) { const e = jefe(), y = e.z + .02; LUX.u.uRefY.value = e.z; const V_ = LUX.rc || (LUX.rc = Object.assign(new THREE.PerspectiveCamera(), { matrixAutoUpdate: false, matrixWorldAutoUpdate: false })), M = LUX.mm || (LUX.mm = new THREE.Matrix4()); camera.updateMatrixWorld(); V_.near = camera.near; V_.far = camera.far; V_.projectionMatrix.copy(camera.projectionMatrix); V_.projectionMatrixInverse.copy(camera.projectionMatrixInverse); V_.matrixWorldInverse.makeScale(-1, 1, 1).multiply(camera.matrixWorldInverse).multiply(M.set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1)); V_.matrixWorld.copy(V_.matrixWorldInverse).invert(); V_.layers.set(1);
    for (const k in chars) { const c = chars[k]; if (!c.userData.capa) { c.userData.capa = 1; c.traverse(o => o.layers.enable(1)); } } const bg = scene.background, sh = R.shadowMap.autoUpdate; scene.background = null; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.setRenderTarget(LUX.ref); R.setClearColor(0, 0); R.clear(); LUX.u.uRefOn.value = 0; R.render(scene, V_); LUX.u.uRefOn.value = LUX.moja; scene.background = bg; R.shadowMap.autoUpdate = sh; }
  { const b = scene.background, c = LUX.fo || (LUX.fo = new THREE.Color()); if (b?.isColor) { b.getRGB(c, THREE.SRGBColorSpace); scene.background = c; } /* en el lienzo el fondo se escribe tal cual: así tiene el mismo tono que lo que está a oscuras */ R.setRenderTarget(LUX.a); R.render(scene, camera); scene.background = b; }
  { const n = brumaBaja(w, h, dt), u = LUX.m.uniforms; u.n.value = n; u.nk.value = n ? 1 : 0; }
  // Resplandor: lo que brilla, reducido y difuminado a lo ancho y a lo alto
  if (LUX.q > 0) { const U = LUX.br.uniforms, W_ = LUX.h1.width, H_ = LUX.h1.height; LUX.pl.material = LUX.br; for (const [de, a, x, y, c] of [['a', 'h1', 1 / w, 1 / h, 1], ['h1', 'h2', 1 / W_, 0, 0], ['h2', 'h1', 0, 1 / H_, 0], ['h1', 'h2', 2.4 / W_, 0, 0], ['h2', 'h1', 0, 2.4 / H_, 0]]) { U.a.value = LUX[de].texture; U.d.value.set(x, y); U.c.value = c; R.setRenderTarget(LUX[a]); R.render(LUX.sc, LUX.cam); } LUX.pl.material = LUX.m; }
  { const p = luxCerca(w, h), q = LUX.m.uniforms; q.p.value = p; LUX.pk = p ? Math.min(1, (LUX.pk || 0) + dt / 1.6) : 0; q.pk.value = LUX.pk * LUX.pk * (3 - 2 * LUX.pk); { const e = Math.max(1, h / 720); q.px.value.set(e / w, e / h); } }
  LUX.m.uniforms.h.value = LUX.h1.texture; LUX.m.uniforms.f.value = LUX.q > 0 ? .85 : 0;
  // Desenfoque: solo en los golpes. Al girar la cámara oscurecía la imagen y parecía un parpadeo
  const u = LUX.m.uniforms; LUX.golpe = Math.max(0, (LUX.golpe || 0) - dt * 3.2); const k = LUX.golpe;
  u.a.value = LUX.a.texture; u.k.value = k; u.t.value = t % 10; u.g.value = LUX.q > 1 ? .022 : .016; u.r.value = LUX.rojo ? LUX.golpe * 1.1 : 0; if (!LUX.golpe) LUX.rojo = 0; R.setRenderTarget(null); R.render(LUX.sc, LUX.cam);
}
