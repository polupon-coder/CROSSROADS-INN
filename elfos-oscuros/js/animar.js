// Los siete personajes: carga del modelo con esqueleto y movimientos propios de cada uno.
// Ángulos: x negativo levanta hacia delante; «abre» separa el brazo del cuerpo.
const FIG = { es: 'guerrero', ep: 'preso', as: 'asesino', la: 'ladrona', lp: 'presa', al: 'alquimista', he: 'hechicera', ni: 'nigromante', ca: 'cambiaformas' };
const both = (x, abre, f, y = 0) => ({ aL: [x, -y, abre], aR: [x, y, -abre], fL: [f], fR: [f] });
const S_ = Math.sin, wob = (t, a, b) => S_(t * a) * .6 + S_(t * b + 1.3) * .4;
// cr: agachado; lean: inclinación; amp/ramp: zancada en sigilo y corriendo; sn/ru: brazos [giro, abre, codo]; tw: giro de hombros; roll: balanceo; bob: rebote
const STYLE = {
  es: { cr: .9, lean: .36, amp: .5, ramp: .82, sn: [-.2, .02, -.7], ru: [.1, .1, -1.3], swing: .65, tw: .3, roll: .03, bob: .02, wide: .07, fall: -1, dur: .62,
    idle: t => ({ torso: [.02 + S_(t * 1.6) * .025, .16, 0], head: [.02, -.12 + wob(t, .5, .23) * .25, 0], aR: [-.12, 0, -.02], fR: [-.32], hR: [.2], aL: [.06, 0, .1], fL: [-.45], lL: [-.16, .15, .04], sL: [.16], lR: [.1, -.25, -.06], sR: [.06], c: .06 }),
    atk: [[.14, { aR: [-2.5, 0, -.5], fR: [-1.15], hR: [-.3], torso: [-.1, -.6, .06], aL: [-.8, 0, .25], fL: [-.9], c: .3, step: .2 }], [.34, { aR: [-1.05, 0, .55], fR: [-.1], hR: [.55], torso: [.4, .7, -.08], aL: [.6, 0, .4], fL: [-.7], c: .65, step: .9 }], [.6, { aR: [-.45, 0, .75], fR: [-.2], hR: [.6], torso: [.48, .85, -.1], aL: [.6, 0, .45], fL: [-.6], c: .7, step: .9 }]] },
  as: { cr: 1.2, lean: .62, amp: .56, ramp: .95, sn: [.35, .16, -1.25], ru: [.75, .22, -.55], swing: .28, tw: .2, roll: .02, bob: .01, wide: .1, fall: 1, dur: .55, rl: .62,
    idle: t => ({ torso: [.16 + S_(t * 1.3) * .015, -.3, 0], head: [-.06, .3 + Math.round(S_(t * .7) * 1.4) * .3, 0], ...both(.12, .12, -.75, .3), lL: [-.34, .1, .08], sL: [.5], lR: [.02, -.35, -.1], sR: [.36], c: .25 }),
    atk: [[.14, { torso: [.55, -.6, 0], aR: [.7, 0, -.15], fR: [-1.9], aL: [-1.1, 0, 0], fL: [-1.3], c: 1.1, step: .2 }], [.28, { torso: [.6, .6, 0], aR: [-1.75, 0, .15], fR: [-.05], aL: [.6, 0, .2], fL: [-1.8], c: .85, step: 1.1 }], [.36, { torso: [.6, .5, 0], aR: [-1.65, 0, .15], fR: [-.1], aL: [.6, 0, .2], fL: [-1.8], c: .85, step: 1.1 }], [.52, { torso: [.58, -.6, 0], aL: [-1.75, 0, -.15], fL: [-.05], aR: [.5, 0, -.25], fR: [-1.7], c: .9, step: 1.1 }], [.66, { torso: [.5, -.5, 0], aL: [-1.6, 0, -.1], fL: [-.2], aR: [.4, 0, -.25], fR: [-1.6], c: .95, step: .9 }]] },
  la: { cr: .5, lean: .24, amp: .46, ramp: .92, sn: [.02, .07, -.38], ru: [.05, .12, -1.35], swing: .62, tw: .14, roll: .03, bob: .02, wide: .015, fall: 1, dur: .7, tip: 0, rl: .3,
    idle: t => ({ hip: [0, 0, -.07 + S_(t * 1.1) * .03], torso: [-.02, .1, .1 - S_(t * 1.1) * .04], head: [0, -.15 + wob(t, .8, .37) * .35, -.12 + S_(t * .6) * .1], aR: [.32, .95, -.62], fR: [-1.5], aL: [-.35 + S_(t * 1.9) * .06, -.2, .06], fL: [-1.5 + S_(t * 3.8) * .12], hL: [S_(t * 3.8) * .3], lL: [-.2, .3, .12], sL: [.3], lR: [.03, -.1, .03], sR: [.03], tapL: Math.max(0, S_(t * 5)) * .25 * (S_(t * .4) > 0 ? 1 : 0), c: .02 }),
    atk: [[.12, { torso: [.35, -.5, 0], aR: [-.3, 0, -.2], fR: [-1.7], aL: [-.7, 0, .2], fL: [-1.2], c: .8, step: .1 }], [.27, { torso: [.75, .7, 0], aR: [-1.75, 0, .2], fR: [-.05], aL: [.9, 0, .5], fL: [-.4], c: .8, step: 1.15 }], [.45, { torso: [.05, -.7, .1], aR: [-.55, .5, 0], fR: [-2.2], aL: [-.2, 0, .5], fL: [-.7], c: .35, step: .1 }], [.74, { torso: [-.08, -.25, .12], head: [-.1, .3, -.15], aR: [-1.25, 0, -.35], fR: [-1.8], aL: [.2, 0, .3], fL: [-.6], c: .1, step: 0 }]] },
  al: { cr: .7, lean: .3, amp: .44, ramp: .75, sn: [-.45, .06, -1.05], ru: [-.1, .14, -1.35], swing: .4, tw: .22, roll: .03, bob: .02, wide: .05, fall: -1, dur: .85, rel: .36,
    idle: t => ({ torso: [.03 + S_(t * 1.5) * .02, .12, -.03], head: [.2 + S_(t * .5) * .1, .28 + S_(t * .5) * .3, .06], aL: [-.42, -.3, .08], fL: [-1.4 + S_(t * .9) * .1], hL: [-.2, S_(t * 1.4) * .5, 0], aR: [-.35, .55, .02], fR: [-1.45 + S_(t * .9 + 1) * .08], lL: [-.12, .2, .05], sL: [.16], lR: [.05, -.15, -.04], sR: [.05], c: .03, glow: 1 }),
    atk: [[.22, { aR: [-2.7, 0, -.35], fR: [-1.6], torso: [-.26, -.65, .08], head: [.1, .5, 0], aL: [-1.4, 0, .1], fL: [-.15], c: .3, step: -.35 }], [.38, { aR: [-1.75, 0, .2], fR: [-.1], torso: [.38, .6, -.05], aL: [.5, 0, .3], fL: [-.8], c: .45, step: .9 }], [.62, { aR: [-.55, 0, .5], fR: [-.35], torso: [.5, .75, -.05], aL: [.5, 0, .35], fL: [-.8], c: .5, step: .9 }]] },
  he: { cr: .3, lean: .1, amp: .34, ramp: .6, sn: [-.12, .3, -.55], ru: [.35, .42, -.45], swing: .16, tw: .1, roll: .015, bob: .012, wide: .0, fall: -1, dur: 1.25, orb: '#b69cff', rel: .6, float: .035,
    idle: t => ({ torso: [-.04 + S_(t * 1.2) * .02, 0, 0], head: [-.06, wob(t, .35, .17) * .2, 0], aL: [-.3 + S_(t * 1.2) * .06, 0, .3 + S_(t * .8) * .05], aR: [-.3 + S_(t * 1.2 + .5) * .06, 0, -.3 - S_(t * .8) * .05], fL: [-.75 + S_(t * 1.2 + .8) * .1], fR: [-.75 + S_(t * 1.2 + 1.3) * .1], hL: [-.4], hR: [-.4], lL: [-.05, 0, .02], sL: [.08], lR: [.04, 0, -.02], sR: [.05], c: 0, glow: .5 }),
    atk: [[.26, { ...both(-.85, -.08, -1.35, .35), torso: [.2, 0, 0], head: [.2, 0, 0], c: .3 }], [.5, { ...both(-2.35, .42, -.45), torso: [-.22, 0, 0], head: [-.25, 0, 0], c: 0 }], [.62, { ...both(-1.55, .02, -.05), torso: [.28, 0, 0], head: [-.15, 0, 0], c: .3, step: .4 }], [.78, { ...both(-1.4, .12, -.2), torso: [.2, 0, 0], head: [-.1, 0, 0], c: .25, step: .4 }]] },
  ni: { cr: .4, lean: .46, amp: .34, ramp: .6, sn: [-.6, .16, -1.25], ru: [-.45, .24, -1.3], swing: .2, tw: .12, roll: .05, bob: .015, wide: .05, fall: 1, dur: 1.35, orb: '#e0456e', rel: .62,
    idle: t => ({ torso: [.3 + S_(t * 1.1) * .03, S_(t * .3) * .08, 0], head: [-.2, wob(t, .4, .19) * .3, S_(t * .45) * .1], aL: [-.55 + S_(t * .9) * .05, -.35, .1], fL: [-1.35 + S_(t * 2.3) * .06], hL: [.35 + S_(t * 3.1) * .15], aR: [-.55 + S_(t * .9 + 1) * .05, .35, -.1], fR: [-1.35 + S_(t * 2.1 + 1) * .06], hR: [.35 + S_(t * 2.9 + 2) * .15], lL: [-.2, .1, .04], sL: [.28], lR: [-.08, -.1, -.04], sR: [.22], c: .12, glow: .35 }),
    atk: [[.26, { ...both(-.7, .75, -1.7), torso: [.5, 0, 0], head: [.15, 0, 0], c: .45 }], [.48, { ...both(-2.2, .6, -.85), torso: [-.24, 0, 0], head: [-.3, 0, 0], c: 0 }], [.6, { ...both(-2.35, .5, -.7), torso: [-.28, 0, 0], head: [-.35, 0, 0], c: 0 }], [.7, { ...both(-1.35, .2, -.2), torso: [.45, 0, 0], head: [-.3, 0, 0], c: .5, step: .5 }], [.84, { ...both(-1.2, .3, -.4), torso: [.42, 0, 0], head: [-.25, 0, 0], c: .5, step: .5 }]] },
  ca: { cr: .7, lean: .42, amp: .46, ramp: .78, sn: [-.15, .24, -.75], ru: [.05, .34, -1.05], swing: .7, tw: .42, roll: .1, bob: .05, wide: .13, fall: -1, dur: .95, rl: .5,
    idle: t => ({ torso: [.14 + S_(t * 1.9) * .05, 0, S_(t * .5) * .03], head: [-.08 - S_(t * 1.9) * .03, wob(t, .6, .29) * .35, S_(t * .37) * .12], aL: [-.12, -.15, .26 + S_(t * 1.9) * .04], aR: [-.12, .15, -.26 - S_(t * 1.9) * .04], fL: [-.6 + S_(t * 1.9) * .06], fR: [-.6 + S_(t * 1.9 + .4) * .06], hL: [.3], hR: [.3], lL: [-.14, .25, .12], sL: [.26], lR: [-.02, -.25, -.12], sR: [.2], c: .1 }),
    atk: [[.3, { ...both(-2.75, -.1, -.95), torso: [-.38, 0, 0], head: [-.1, 0, 0], c: .1, step: -.2 }], [.36, { ...both(-2.8, -.1, -1), torso: [-.4, 0, 0], c: .1, step: -.2 }], [.5, { ...both(-.95, -.14, -.15), torso: [.9, 0, 0], head: [-.4, 0, 0], c: .95, step: .7 }], [.72, { ...both(-.85, -.12, -.2), torso: [.88, 0, 0], head: [-.4, 0, 0], c: 1, step: .7 }]] }
};
STYLE.lp = STYLE.la; STYLE.ep = STYLE.es;                                             // el Guerrero sin armadura se mueve igual
// Silueta de quien queda tapado: lila muy apagado, que solo aclara lo oscuro
const sombraLila = () => new THREE.MeshBasicMaterial({ color: '#3b2f5c', depthFunc: THREE.GreaterDepth, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
const FIGC = {};
function glowMap() { if (FIGC.glow) return FIGC.glow; const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(.22, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return FIGC.glow = new THREE.CanvasTexture(k); }
function loadFigure(kind) { // el Guerrero viene con la página; los demás se piden al verlos
  const n = FIG[kind]; if (window.FIGURAS?.[n]) return Promise.resolve(); if (FIGC['p' + n]) return FIGC['p' + n];
  return FIGC['p' + n] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = `js/figuras/${n}.js`; s.onload = () => ok(); s.onerror = () => { delete FIGC['p' + n]; s.remove(); no(new Error(n)); }; document.head.append(s); });
}
// Normales y colores promediados entre caras vecinas que casi no doblan y se parecen de color: quita el aspecto pixelado sin borrar las aristas
function suaviza(P, X, p, c, g) {
  const n = X.length, m = n / 3, F = new Float32Array(n), N = new Float32Array(n), M = new Map(), R = new Float32Array(n), v = (i, k) => p[i * 3 + k]; for (let t = 0; t < m; t++) { const i = t * 3, a = [0, 1, 2].map(k => v(i + 1, k) - v(i, k)), b = [0, 1, 2].map(k => v(i + 2, k) - v(i, k)), x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = Math.hypot(x, y, z) || 1e-9; F.set([x, y, z], i); N.set([x / l, y / l, z / l], i); }
  for (let i = 0; i < n; i++) { const q = X[i] * 3, k = P[q] + ',' + P[q + 1] + ',' + P[q + 2]; let L = M.get(k); if (!L) M.set(k, L = []); L.push(i / 3 | 0); } const O = new Float32Array(n * 3), K = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const t = (i / 3 | 0) * 3, q = X[i] * 3, L = M.get(P[q] + ',' + P[q + 1] + ',' + P[q + 2]); let x = 0, y = 0, z = 0, r = 0, s = 0, u = 0, w = 0; const C0 = [c[i * 3], c[i * 3 + 1], c[i * 3 + 2]], l0 = C0[0] + C0[1] + C0[2] + .02;
    for (const f of L) { const j = f * 3, d = N[t] * N[j] + N[t + 1] * N[j + 1] + N[t + 2] * N[j + 2]; if (d > .5) { x += F[j]; y += F[j + 1]; z += F[j + 2]; } const o = j * 3, dc = (Math.abs(c[o] - C0[0]) + Math.abs(c[o + 1] - C0[1]) + Math.abs(c[o + 2] - C0[2])) / l0, h = Math.max(0, 1 - dc / 1.1) * (d > 0 ? 1 : .3); r += c[o] * h; s += c[o + 1] * h; u += c[o + 2] * h; w += h; }
    const l = Math.hypot(x, y, z) || 1; O[i * 3] = x / l; O[i * 3 + 1] = y / l; O[i * 3 + 2] = z / l; K[i * 3] = r / w; K[i * 3 + 1] = s / w; K[i * 3 + 2] = u / w; }
  c.set(K); g.setAttribute('normal', new THREE.BufferAttribute(O, 3));
}
// Figura sin textura: cada triángulo trae su color
function facetada(D, raw) {
  const P = new Int16Array(raw(D.pos)), X = new Uint16Array(raw(D.ix)), SI = new Uint8Array(raw(D.si)), SW = new Uint8Array(raw(D.sw)), C = new Uint8Array(raw(D.col)), n = X.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), q = new THREE.Color();
  for (let i = 0; i < n; i++) { const v = X[i], t = i / 3 | 0; if (i % 3 === 0) q.setRGB(C[t * 3] / 255, C[t * 3 + 1] / 255, C[t * 3 + 2] / 255, THREE.SRGBColorSpace); for (let k = 0; k < 3; k++) p[i * 3 + k] = P[v * 3 + k] / 32767 * 2.4; c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; for (let k = 0; k < 4; k++) { si[i * 4 + k] = SI[v * 4 + k]; sw[i * 4 + k] = SW[v * 4 + k]; } }
  const g = new THREE.BufferGeometry(), A = (a, k, z) => new THREE.BufferAttribute(a, k, z); g.setAttribute('position', A(p, 3)); g.setAttribute('color', A(c, 3)); g.setAttribute('skinIndex', A(si, 4)); g.setAttribute('skinWeight', A(sw, 4, true)); suaviza(P, X, p, c, g); g.computeBoundingSphere(); return { g, bones: D.bones };
}
// Material de las figuras: relieve fino, brillo según el material, piel que deja pasar algo de luz y un filo claro que las separa del fondo
function matFigura(brillo, map, piel, mate = piel, rel) {
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: brillo, specular: mate === 'b' ? '#060508' : mate ? '#1b1a22' : '#3a3d55', ...(map ? rel ? { map, normalMap: rel } : { map, alphaTest: .5 } : {}) });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LUX.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRe; varying float vPi;' + (piel ? 'attribute float piel;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
      vRe=position; ${piel ? 'vPi=piel;' : ''} { vec4 e=step(abs(skinIndex-2.),vec4(.1))+step(abs(skinIndex-5.),vec4(.1))+step(abs(skinIndex-8.),vec4(.1)); ${piel ? '' : mate === 'b' ? 'vPi=0.;' : 'vPi=dot(e,skinWeight);'} }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRe; varying float vPi;\n' + LUX_F).replace('#include <lights_phong_pars_fragment>', LUX_PBR)
      .replace('#include <map_fragment>', map ? `#include <map_fragment>
        { vec3 q=pow(max(diffuseColor.rgb*vColor,vec3(0.)),vec3(.4545)); float l=max(dot(q,vec3(.3,.59,.11)),1e-4), n=(l<.5?.5*pow(l/.5,${rel ? '1.12' : '1.42'}):1.-.5*pow((1.-l)/.5,1.45))*1.02; q*=n/l; float g=dot(q,vec3(.3,.59,.11)); q=clamp(g+(q-g)*1.28,0.,1.); diffuseColor.rgb=pow(q,vec3(2.2)); }` : '')
      .replace('#include <color_fragment>', map ? '' : '#include <color_fragment>')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 lN=normalize(cross(dFdx(vRe),dFdy(vRe))); vec4 lD=luxPlano(vRe,lN,3.1); float lA=dot(diffuseColor.rgb,vec3(.3,.59,.11)); gRug=mix(.7,1.35,lD.a); float lP=vPi*smoothstep(.015,.05,lA)*(1.-smoothstep(.3,.5,lA));
        { float b=lD.b*${map ? '.0014' : mate ? '.0022' : '.006'}*(1.-lP*.7)${map && !rel ? '+dot(texture2D(map,vMapUv).rgb,vec3(.3,.59,.11))*.006' : ''}; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float de=dot(sx,r1); vec3 gr=sign(de)*(dFdx(b)*r1+dFdy(b)*r2); float lj=length(sx)+length(sy); normal=normalize(abs(de)*normal-gr*clamp(.02/lj,.0,1.)); }`)
      .replace('#include <opaque_fragment>', `
        { vec3 lV=normalize(vViewPosition); float nv=clamp(dot(normal,lV),0.,1.), ru=mix(.28,.75,lD.a)+lP*.2; vec3 r=inverseTransformDirection(reflect(-lV,normal),viewMatrix); float fr=.05+.6*pow(1.-nv,4.);
          outgoingLight+=luxCielo(r,ru)*fr*(1.-lP*.6)*mix(.1,1.,smoothstep(.0,.08,lA))*uLux*${mate === 'b' ? '0.' : mate ? '.16' : '.6'};
          #if NUM_DIR_LIGHTS > 0
          float tr=pow(clamp(dot(lV,-normalize(directionalLights[0].direction+normal*.35)),0.,1.),3.), en=clamp(dot(normal,directionalLights[0].direction)*.5+.5,0.,1.); outgoingLight+=diffuseColor.rgb*lP*uLux*(vec3(1.,.3,.26)*(tr*1.5+en*en*.42+(1.-nv)*.3)); /* la piel deja pasar luz */
          #endif
        }
      #include <opaque_fragment>
      { float l = dot(gl_FragColor.rgb, vec3(.3,.59,.11)); gl_FragColor.rgb *= mix(.66,1.3,smoothstep(.0,.24,l)); gl_FragColor.rgb += diffuseColor.rgb*${rel ? '.32' : '.22'};
        float f = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6); gl_FragColor.rgb += f * mix(vec3(.30,.34,.86), vec3(.95,.5,.32), smoothstep(-.35,.35,normal.x)) * ${mate === 'b' ? '.03' : '.2'}; }`);
  };
  m.customProgramCacheKey = () => 'figura' + (map ? 'm' : '') + (rel ? 'r' : '') + (piel ? 'p' : '') + (mate === 'b' ? 'b' : mate ? 'm' : ''); return m;
}
// Armas de metal oscuro: se apagan los vértices que cuelgan de los huesos del arma y, en los héroes, lo que sobresale de la mano
const HEROES_ = ['guerrero', 'preso', 'asesino', 'hechicera', 'ladrona', 'presa', 'alquimista', 'cambiaformas', 'nigromante'];
function armasOscuras(n, r) {
  const { g, bones } = r, P = g.attributes.position, C = g.attributes.color, I = g.attributes.skinIndex, W_ = g.attributes.skinWeight, N = bones.map(b => b[0]), heroe = HEROES_.includes(n);
  for (let i = 0; i < P.count; i++) { let m = 0, b = 0; for (let k = 0; k < 4; k++) { const w = W_.getComponent(i, k); if (w > m) { m = w; b = I.getComponent(i, k); } } const h = N[b]; let q = 0; if (h === 'wR' || (h === 'wL' && n !== 'carcelero')) q = 1; else if (heroe && (h === 'hR' || h === 'hL')) { const o = bones[b], d = Math.hypot(P.getX(i) - o[2], P.getY(i) - o[3], P.getZ(i) - o[4]); q = clamp((d - .17) / .05, 0, 1); } if (q) { const a = 1 - q * (n === 'guerrero' || n === 'centinela' ? .84 : .62); C.setXYZ(i, C.getX(i) * a, C.getY(i) * a * (1 - q * .02), C.getZ(i) * a * (1 + q * .06)); } }
  return r;
}
// Espada de Draek: cimitarra con porte de katana. Hoja larga y curva de un solo filo, guarda redonda y empuñadura encordada
const KAT = { o: [-.008, -.132, .121], d: [0, -.386, .9225], u: [0, .9225, .386] };                // arranque en la mano, dirección de la hoja y lomo
function sinEspada(r) {
  const g = r.g, P = g.attributes.position, I = g.attributes.skinIndex, W_ = g.attributes.skinWeight, X = g.index, b = r.bones.findIndex(q => q[0] === 'hR'), o = r.bones[b], fuera = i => { let m = 0, q = 0; for (let k = 0; k < 4; k++) { const w = W_.getComponent(i, k); if (w > m) { m = w; q = I.getComponent(i, k); } } return q === b && Math.hypot(P.getX(i) - o[2], P.getY(i) - o[3], P.getZ(i) - o[4]) > .17; }, L = [];
  for (let i = 0; i < X.count; i += 3) if (![0, 1, 2].some(k => fuera(X.getX(i + k)))) L.push(X.getX(i), X.getX(i + 1), X.getX(i + 2)); g.setIndex(L); if (r.lo) { const Y = r.lo.index.array, M = []; for (let i = 0; i < Y.length; i += 3) if (!fuera(Y[i]) && !fuera(Y[i + 1]) && !fuera(Y[i + 2])) M.push(Y[i], Y[i + 1], Y[i + 2]); r.lo.setIndex(M); } return r;
}
function katana() {
  if (KAT.g) return new THREE.Mesh(KAT.g, KAT.m); const p = [], c = [], C = new THREE.Color(), pt = (s, a, e) => [0, 1, 2].map(n => KAT.o[n] + KAT.d[n] * s + KAT.u[n] * a + (n ? 0 : e)), tri = (A, B, D, col) => { C.set(col); for (const v of [A, B, D]) { p.push(...v); c.push(C.r, C.g, C.b); } }, quad = (A, B, D, E, col) => { tri(A, B, D, col); tri(A, D, E, col); };
  const L = .72, N = 14, cu = u => .15 * u * u - .02 * u, an = u => u < .72 ? .038 + .016 * suave(.2, .72, u) : .054 * Math.sqrt(Math.max(0, 1 - ((u - .72) / .28) ** 2.2)), sec = i => { const u = i / N, s = .06 + u * L, a = cu(u), w = an(u), e = .0085 * (1 - u * .55); return [pt(s, a + .012 * (1 - u), 0), pt(s + w * .1, a - w * .34, e), pt(s + w * .2, a - w * .74, e * .42), pt(s + w * .25, a - w, 0), pt(s + w * .2, a - w * .74, -e * .42), pt(s + w * .1, a - w * .34, -e)]; };
  const T = ['#35323f', '#3f3b4c', '#a39dbb', '#a39dbb', '#3f3b4c', '#35323f']; for (let i = 0; i < N; i++) { const A = sec(i), B = sec(i + 1); for (let k = 0; k < 6; k++) quad(A[k], A[(k + 1) % 6], B[(k + 1) % 6], B[k], T[k]); }
  const tubo = (Z, col) => { const n = 10; for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < n; i++) { const q = (z, k) => { const a = k / n * 6.2832; return pt(z[0], z[1] * Math.cos(a) * 1.25 + (z[2] || 0), z[1] * Math.sin(a)); }; quad(q(Z[j], i), q(Z[j], i + 1), q(Z[j + 1], i + 1), q(Z[j + 1], i), typeof col === 'function' ? col(j, i) : col); } };
  tubo([[.04, .0], [.04, .02, -.012], [.075, .021, -.012], [.075, 0]], '#8a6248'); /* casquillo */ tubo([[.018, 0], [.018, .046], [.024, .052], [.034, .052], [.04, .046], [.04, 0]], (j, i) => j === 2 ? '#a87a55' : '#2b2632'); /* guarda redonda */
  const M = 13; tubo(Array.from({ length: M + 1 }, (_, j) => [.018 - .23 * j / M, .0185 + (j % 2) * .0022 + .003 * Math.abs(j / M - .5), -.02 * (j / M) ** 2]), (j, i) => (i + j) % 2 ? '#241a2c' : '#4b2e46'); tubo([[-.205, .0, -.02], [-.205, .023, -.02], [-.235, .024, -.022], [-.248, .012, -.023], [-.248, 0, -.023]], '#8a6248');
  const g = KAT.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); KAT.m = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, shininess: 62, specular: '#7d7796' }); KAT.a = new V3(...pt(.45, .03, 0)); KAT.z = new V3(...pt(.06 + L, cu(1), 0)); return new THREE.Mesh(g, KAT.m);
}
const SINESC = { lancero: 1 };
function figureData(n) {
  if (FIGC[n]) return FIGC[n]; const D = FIGURAS[n], raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, g = new THREE.BufferGeometry(), q = new Int16Array(raw(D.pos)), sh = new Uint8Array(raw(D.sh || '')), A = (a, k, norm) => new THREE.BufferAttribute(a, k, norm), col = new Float32Array(q.length);
  if (D.col) return FIGC[n] = armasOscuras(n, facetada(D, raw));
  if (D.cv) new Uint8Array(raw(D.cv)).forEach((v, i) => col[i] = (v / 255) ** 2); else sh.forEach((v, i) => col.fill(v / 255, i * 3, i * 3 + 3)); if (D.pi) g.setAttribute('piel', A(new Uint8Array(raw(D.pi)), 1, true)); g.setAttribute('position', A(Float32Array.from(q, v => v / 32767 * 2.4), 3)); g.setAttribute('normal', A(Float32Array.from(new Int8Array(raw(D.nor)), v => v / 127), 3)); g.setAttribute('color', A(col, 3)); if (D.uv) g.setAttribute('uv', A(new Uint16Array(raw(D.uv)), 2, true)); g.setAttribute('skinIndex', A(new Uint8Array(raw(D.si)), 4)); g.setAttribute('skinWeight', A(new Uint8Array(raw(D.sw)), 4, true)); let IX = new Uint16Array(raw(D.ix)), LO = D.lo ? new Uint16Array(raw(D.lo)) : null; if (SINESC[n]) { /* los lanceros van sin escudo: fuera sus caras y su hueso */ const w = D.bones.findIndex(q => q[0] === 'wL'), si = g.attributes.skinIndex; if (w > 0) { IX = IX.filter((_, i) => si.getX(IX[i - i % 3]) !== w); if (LO) LO = LO.filter((_, i) => si.getX(LO[i - i % 3]) !== w); D.bones = D.bones.map((q, i) => i === w ? ['nL', ...q.slice(1)] : q); } } g.setIndex(A(IX, 1)); g.computeBoundingSphere();
  let lo = null; if (LO) { /* versión mínima (meshoptimizer) para sombras y siluetas: mismos vértices, otro índice */ lo = new THREE.BufferGeometry(); lo.attributes = g.attributes; lo.setIndex(A(LO, 1)); lo.boundingSphere = g.boundingSphere; }
  if (!D.tex) return FIGC[n] = armasOscuras(n, { g, lo, bones: D.bones });
  const map = new THREE.TextureLoader().load(D.tex); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; if (D.tripo) { const rel = new THREE.TextureLoader().load(D.rel); rel.anisotropy = 4; return FIGC[n] = { g, lo, map, rel, piel: true, bones: D.bones, mano: D.mano }; } { const r = armasOscuras(n, { g, lo, map, piel: !!D.pi, bones: D.bones }); return FIGC[n] = n === 'guerrero' ? sinEspada(r) : r; }
}
// Con la pose no cambia lo que ocupa: una esfera holgada basta para no dibujar a quien queda fuera de la vista
function cabeEn(o, g) { if (!g.boundingSphere) g.computeBoundingSphere(); o.boundingSphere = new THREE.Sphere(g.boundingSphere.center.clone(), g.boundingSphere.radius * 1.9 + .3); }
function figure(kind) {
  if (kind === 'mu') { /* murciélago: negro y mate, sin contraluz que lo aclare */ const m = bicho(kind); m.traverse(o => { if (o.isSkinnedMesh && !m.userData.gh?.includes(o)) o.material = new THREE.MeshLambertMaterial({ color: '#060509', flatShading: true, side: THREE.DoubleSide }); }); return m; }
  if (STYLE[kind].pose) return bicho(kind);
  const D = figureData(FIG[kind]), map = D.map, list = [], b = {}, B = {};
  for (const [n, up, x, y, z] of D.bones) { const o = new THREE.Bone(), u = D.bones[up]; o.position.set(x - (u ? u[2] : 0), y - (u ? u[3] : 0), z - (u ? u[4] : 0)); if (u) list[up].add(o); list.push(o); b[n] = o; B[n] = [x, y, z]; }
  const root = new THREE.Group(), mat = matFigura(38, map, D.piel, D.piel || !!STYLE[kind].vecino, D.rel), ghost = sombraLila(); if (TINTES[kind]) tinteFigura(mat, kind); root.add(b.hip); root.updateMatrixWorld(true);
  const sk = new THREE.Skeleton(list), m = new THREE.SkinnedMesh(D.g, mat), h = new THREE.SkinnedMesh(D.lo || D.g, ghost); m.userData.lo = D.lo; for (const o of [m, h]) { root.add(o); o.bind(sk, new THREE.Matrix4()); cabeEn(o, D.g); } m.castShadow = true; m.renderOrder = 3; h.renderOrder = 2; if (STYLE[kind].arm || SIN_SOMBRA[kind]) root.remove(h);
  const st = STYLE[kind]; let orb = null; if (st.orb) { orb = new THREE.Mesh(new THREE.OctahedronGeometry(.032, 0), new THREE.MeshBasicMaterial({ color: '#f4efff' })); const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap(), color: st.orb, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(.42); orb.add(halo); orb.renderOrder = halo.renderOrder = 6; root.add(orb); }
  const leg = s => ({ th: [B['s' + s][1] - B['l' + s][1], B['s' + s][2] - B['l' + s][2]], sh: [B['t' + s][1] - B['s' + s][1], B['t' + s][2] - B['s' + s][2]] });
  root.scale.setScalar(1.08); root.userData = { b, skin: true, kind, st, gh: STYLE[kind].arm || SIN_SOMBRA[kind] ? [] : [h], legs: { L: leg('L'), R: leg('R') }, orb, w: { c: .8, mov: 0, run: 0, still: 0, fall: 0, atk: -1, aw: 0, held: 0, step: 0, glow: 0 }, hy: b.hip.position.y, hz: b.hip.position.z, rep: Object.fromEntries(Object.entries(b).map(([k, q]) => [k, q.position.toArray()])), sp: {}, last: null };
  if (kind === 'es') { const k = katana(), o = new V3(); if (D.mano) o.fromArray(D.mano).sub(new V3(...[0, 1, 2].map(i => KAT.o[i] - KAT.d[i] * .05))); k.position.copy(o); k.castShadow = true; b.hR.add(k); root.userData.filo = { b: b.hR, a: KAT.a.clone().add(o), z: KAT.z.clone().add(o) }; }
  if (st.arm) armas(root, B);
  return root;
}
// Viveza de cada articulación: cuanto más lejos del tronco, más tarda en llegar
const VIVO = { hip: 19, torso: 15, head: 13, aL: 14, aR: 14, fL: 12, fR: 12, hL: 10, hR: 10 }, doble_ = st => !!st.arm?.s?.x?.[0];
const JOINTS = ['hip', 'torso', 'head', 'aL', 'fL', 'hL', 'aR', 'fR', 'hR', 'lL', 'sL', 'tL', 'lR', 'sR', 'tR'];
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// Resorte amortiguado para pelo y faldones
function spring(u, k, want, dt, w = 11, z = .42) { const s = u.sp[k] || (u.sp[k] = [want, 0]); for (let n = Math.max(1, Math.ceil(dt / .016)), h = dt / n; n--;) { s[1] += (w * w * (want - s[0]) - 2 * z * w * s[1]) * h; s[0] += s[1] * h; } return s[0]; }
// a: x, y, z, dir, mov, run, ph, act, dash, hp, drag; a.pose: 'idle' fuerza la postura de descanso
function animate(root, a, t, dt) {
  if (root.userData.bicho) return animaBicho(root, a, t, dt);
  if (root.userData.w.prot) { /* la postura propia sigue su curso bajo la captura */ const Z = root.userData.w.prot, B = root.userData.b; for (const j of JOINTS) B[j].rotation.set(Z[j][0], Z[j][1], Z[j][2], B[j].rotation.order); }
  t += root.userData.se ?? (root.userData.se = Math.random() * 40); /* nadie respira a la vez */ dt = Math.max(dt, 1e-4);
  const u = root.userData, { b, st, w } = u, dead = a.hp <= 0 || a.st === 'dead' || !!a.tumbado, ease = (v, x, s) => v + (x - v) * (1 - Math.exp(-dt * s));
  const mov = a.mov > 0 && !dead, run = mov && (a.run || (st.arm && a.mov > 3)), act = a.act > 0 || !!a.dash;
  w.still = mov || act ? 0 : w.still + dt; const repo = a.elf && !a.sig && !mov && !act && !dead && !a.guar && !a.drag && !a.pose && !w.lev && w.still > .12 && !!REPOSO[u.kind], rest = repo || !mov && a.pose === 'idle';
  if (act && !w.held) { w.atk = 0; w.K = null; } w.held = act; if (w.gn === undefined) w.gn = a.ges ? a.ges.n : 0; if (a.ges && a.ges.n !== w.gn) { w.gn = a.ges.n; w.K = gesto(u.kind, st, a.ges.k); w.gk = a.ges.k; w.atk = 0; } if (w.atk >= 0) { w.atk += dt / (w.K ? w.K.d : st.dur) * (a.slow || 1); if (a.dash && !w.K) w.atk = Math.min(w.atk, .3); if (w.atk >= 1) w.atk = -1; } if (dead) w.atk = -1; w.ko = dead && !a.tumbado ? (w.ko || 0) + dt : 0; let giro = 0, salto = 0, lado = 0;
  w.mov = ease(w.mov, mov ? 1 : 0, 10); w.run = ease(w.run, run || a.dash ? 1 : 0, 8); if (a.tumbado) { w.fall = 1; w.lev = 1; } else if (w.fall <= 0 || dead) w.lev = 0; w.fall = dead ? (w.ko < .2 && !a.tumbado && w.fall < .01 ? 0 : Math.min(1, w.fall + dt * (1.1 + w.fall * 1.6))) : Math.max(0, w.fall - dt * (w.lev ? (mov || a.prisa ? 1.1 : .22) : a.lento ? .8 : 4));
  // Levantarse, por fases: enc = encogido en el suelo, ech = cuerpo echado, cuc = en cuclillas
  const lp = 1 - w.fall, lev = w.lev && !dead, enc = a.tumbado ? 1 : lev ? 1 - smooth(.14, .52, lp) : 0, ech = lev ? 1 - smooth(.2, .6, lp) : w.fall ** 2.2, cuc = lev ? smooth(.2, .5, lp) * (1 - smooth(.6, 1, lp)) : 0;
  // --- Postura base: descanso, sigilo o carrera
  const P = {}; for (const j of JOINTS) P[j] = [0, 0, 0]; if (st.arm) armaBase(st, P, rest ? 'i' : run ? 'r' : 's'); const put = (o, k = 1) => { for (const j in o) if (P[j]) for (let i = 0; i < 3; i++) P[j][i] += ((o[j][i] || 0) - P[j][i]) * k; };
  // Velocidad real, giro y fase del paso: el ciclo avanza con el camino recorrido
  const esc = root.scale.y, dph = w.lp === undefined ? 0 : clamp((a.ph || 0) - w.lp, 0, .6) / esc; w.lp = a.ph || 0; w.v = ease(w.v || 0, dph / dt, 11); w.vs = ease(w.vs || 0, w.v, 4.5);
  if (w.dir === undefined || a.tumbado || Math.hypot(a.x - (w.px ?? a.x), a.y - (w.py ?? a.y)) > 1.5) w.dir = a.dir; w.px = a.x; w.py = a.y; { const d = Math.atan2(S_(a.dir - w.dir), Math.cos(a.dir - w.dir)), q = d * (1 - Math.exp(-dt * (act || w.atk >= 0 ? 26 : run ? 13 : 10))); w.dir += q; w.tr = ease(w.tr || 0, clamp(-q / dt, -7, 7), 12); }
  w.sig = ease(w.sig || 0, a.sig && !run && !st.arm ? 1 : 0, 7); w.mg = ease(w.mg || 0, !mov && !dead && Math.abs(w.tr) > .55 ? .85 : 0, 9);
  const G = pCompas(u, Math.max(w.v, .5), w.run, w.sig), mv = dead ? 0 : Math.max(w.mov, w.mg); if (w.fase === undefined || (mv < .03 && !mov)) w.fase = G.D * .86; const atras = a.drag ? -1 : 1; w.fase += atras * dph / G.C + (mov ? 0 : Math.abs(w.tr) * dt * .24 * (w.mg > .1 ? 1 : 0));
  const amp = run ? st.ramp : st.amp, ph = (w.fase - G.D / 2) * G2, A = amp * w.mov, s0 = S_(ph), c0 = Math.cos(ph), sb = S_(ph + .5), br = S_(t * 1.7) * .02, lunge = a.dash ? 1 : 0, carga = clamp((w.v - w.vs) * .085, -.17, .2) * (dead ? 0 : 1), banca = clamp(-w.tr * w.v * .014, -.17, .17);
  let c = run || lunge ? .16 : a.sig === 0 ? st.cr * .5 : a.sig ? 1.56 : st.cr, step = 0, tap = 0, glow = 0;
  if (rest) { const I = repo ? reposa(w, u.kind, t, a.fija) : (REPOSO[u.kind]?.[0] || st.idle)(t); put(I); c = I.c || 0; tap = I.tapL || 0; glow = I.glow || 0; }
  else {
    const Q = run ? st.ru : st.sn, k = st.swing * (run ? 1.25 : .8); glow = .3;
    /* la cadera acompaña a la pierna que avanza y los hombros van a contrapié */
    const cad = A * (run ? .2 : .26), tw = A * (st.tw * 1.25 + .06) + cad, li = (run ? .03 : .045 + st.roll * .4) * w.mov;
    put({ ...both(Q[0], Q[1], Q[2]), hip: [0, -s0 * cad, -c0 * li], torso: [(run ? st.rl || .34 : (a.sig ? .34 : st.lean * Math.min(1, c))) + br + Math.cos(ph * 2 + .6) * (.012 + st.bob * .7) * w.mov, sb * tw, c0 * (li + st.roll * .9 * w.mov)] });
    P.aR[0] -= sb * A * k; P.aL[0] += sb * A * k; P.fR[0] -= (.12 + S_(ph + .1) * .5) * A * (run ? .75 : .6); P.fL[0] -= (.12 - S_(ph + .1) * .5) * A * (run ? .75 : .6); P.aR[1] += sb * A * .12; P.aL[1] += sb * A * .12; P.hL[0] = .15 + S_(ph - .4) * A * .3; P.hR[0] = .15 - S_(ph - .4) * A * .3;
    if (st.arm) { const m = A * (doble_(st) ? .05 : .15); if (P.R) { P.R[2] += sb * m; P.R[1] += (Math.abs(sb) * .5 - .2) * m * .5; } if (P.L && !doble_(st)) { P.L[2] -= sb * m * .7; P.L[1] += Math.cos(ph * 2) * m * .12; } }
    P.head = [-P.torso[0] * .82, -P.torso[1] - P.hip[1] * .6 + (mov ? 0 : wob(t, .55, .31) * .28), -P.torso[2] * .7];
    if (!run && !a.drag) { if (a.guar && !st.arm) { put(GUARDIA(t)); if (!a.sig) c = .62; } else if (a.sig && !st.arm) put(SIGILO(s0, A, t)); }
    if (a.drag) { /* baja a por él y luego tira echado hacia atrás */ const n = a.asir ?? 9, q = smooth(0, .4, n) * (1 - smooth(.55, 1.1, n)); put({ torso: [.3 + q * .75, 0, 0], ...both(-.7, .12, -.35), head: [-.1 - q * .3, 0, 0] }, smooth(0, .3, n)); c = .55 + q * 1.6; }
  }
  w.oc = ease(w.oc || 0, (a.esconde ?? (a.id === 'es' && u.kind === 'ep' && S.hueso && S.preso)) && !run && !act && !dead && !w.lev && !a.drag && !a.guar && w.atk < 0 ? 1 : 0, 7); if (w.oc > .01) put(ESCONDE(t), w.oc);
  // --- Risa: echa la cabeza atrás y se sacude, con la mano en la barriga
  { const D = S.dial, r = D?.rie, si = r && r[0] === a.id && D.i === r[1] ? 1 : 0; w.ri = ease(w.ri || 0, si, si ? 6 : 3); if (w.ri > .01) { const q = Math.abs(S_(t * 11)), l = S_(t * 1.7) * .05; put({ torso: [-.27 + q * .36, .05 + l, l], head: [-.42 + q * .26, -l * 2, l], aR: [-.55 + q * .05, .55, -.1], fR: [-1.55 - q * .1] }, w.ri); } }
  // --- Golpe por fotogramas clave
  let kw = 0; if (w.atk >= 0) {
    const K = w.K ? w.K.k : st.atk, x = w.atk; let i = 0; while (i < K.length && K[i][0] < x) i++;
    const p = K[Math.max(0, i - 1)], q = K[Math.min(K.length - 1, i)], f = p === q ? 1 : smooth(p[0], q[0], x) ** .8, m = {}; for (const j in { ...p[1], ...q[1] }) { const v = p[1][j] ?? (P[j] && st.arm ? P[j] : q[1][j]), z = q[1][j] ?? v; const de = (o, n) => { const e = o[1][j] ?? (P[j] && st.arm ? P[j] : v); return typeof e === 'number' ? e : e[n] || 0; }; m[j] = i > 0 && i < K.length ? (typeof v === 'number' ? curva(K, i, e => de(K[e], 0), x) : [0, 1, 2].map(n => curva(K, i, e => de(K[e], n), x))) : typeof v === 'number' ? v + (z - v) * f : [0, 1, 2].map(n => (v[n] || 0) + ((z[n] || 0) - (v[n] || 0)) * f); }
    kw = smooth(0, K[0][0], x) * (1 - smooth(K[K.length - 1][0], 1, x)); put(m, kw); if (!m.head) P.head = P.head.map((v, n) => v + ((n === 0 ? -P.torso[0] * .7 : n === 1 ? -P.torso[1] * .8 : 0) - v) * kw); c += ((m.c ?? c) - c) * kw; step = (m.step || 0) * kw; giro = m.giro || 0; salto = (m.salto || 0) * kw; lado = (m.lado || 0) * kw;
  }
  if (lunge) step = 1;
  let vaiven = 0; if (!dead) { const q = 1 - kw * .8, re = (1 - mv) * (1 - kw) * (rest ? 1 : .6), pe = S_(t * .47) * .75 + S_(t * .21 + 2) * .45; vaiven = (-c0 * (.024 - .012 * w.run) * w.mov + pe * .024 * re); P.torso[0] += carga * q; P.hip[2] += banca * .5 * q - pe * .022 * re; P.torso[2] += banca * .6 * q + pe * .034 * re; P.head[1] += clamp(w.tr * .1, -.5, .5) * q; P.head[2] -= banca * .7 * q + pe * .012 * re; P.head[0] -= carga * .6 * q; }
  if (dead && !a.tumbado && w.fall < .5) { put({ torso: [-.5, .3, .12], head: [-.6, -.2, .15], aL: [-.35, 0, 1.1], aR: [-.1, 0, -1.1], fL: [-.7], fR: [-.6], R: [.42, -.2, .1], Ru: [.8, .4, .2] }, Math.min(1, w.ko / .13) * (1 - w.fall * 2)); }
  if (dead) { const f = w.fall; put({ torso: [st.fall * .12, .15, .1], head: [.12, .5, .15], aL: [-.3, 0, .75], aR: [.1, 0, -.95], fL: [-.6], fR: [-.35], hip: [0, 0, 0] }, Math.min(1, f * 1.6)); if (st.arm) put({ aR: [.16, 0, -.55], fR: [-.06], hR: [0, 0, 0], aL: [.14, 0, .7], fL: [-.12], hL: [0, 0, 0] }, Math.min(1, f * 1.6)); c = S_(Math.min(1, f * 1.25) * Math.PI) * .85; if (a.tumbado) { c = 0; put({ torso: [1.12 + S_(t * 1.5) * .03, 0, 0], head: [.72 + S_(t * 1.5 - .6) * .02, 0, .06], aL: [-.62, 0, -.2], fL: [-1.35], hL: [-.3], aR: [-1.1, 0, .3], fR: [-2], hR: [-.35] }); } if (a.atado) { c = 0; put({ torso: [.03, 0, 0], head: [.05, .55, .12], aL: [-2.86, 0, .16], fL: [-.16], hL: [-.35], aR: [-2.92, 0, -.1], fR: [-.1], hR: [-.5] }); } }
  if (lev) { const al = smooth(0, .16, lp) * (1 - smooth(.3, .5, lp)); put({ torso: [.78, .06, 0], head: [-.12, .1, 0], aL: [-.75, 0, .3], aR: [-.55, 0, -.3], fL: [-.55], fR: [-.7], hL: [-.3], hR: [-.3] }, Math.max(cuc, enc)); put({ torso: [1.12 - al * .2, 0, 0], head: [.72 - al * .75, al * .2, .06], aL: [-.62, 0, -.2], fL: [-1.35], hL: [-.3], aR: [-1.1 + al * .25, 0, .3], fR: [-2 + al * .5], hR: [-.35] }, enc); c = c * (1 - Math.max(cuc, enc)) + 1.95 * cuc * (1 - enc); }
  w.c = ease(w.c, c, kw ? 26 : 9); w.step = ease(w.step, step, 22); c = w.c;
  // --- Piernas: zancada, rodilla en el vuelo y pie que rueda del talón a la punta
  const roll = { L: 0, R: 0 }; let alt_ = 0;
  for (const [s, o, m] of [['R', 0, -1], ['L', Math.PI, 1]]) {
    const g_ = u.legs[s], pi = pPie((((w.fase + (s === 'L' ? .5 : 0)) % 1) + 1) % 1, G.D, G.a * w.mov + .02, G.alto * w.mov + .055 * (1 - w.mov), G.k, w.run, w.sig), stag = (s === 'L' ? -.26 : .16) * (1 - w.mov) * (rest || dead ? 0 : 1), l = P['l' + s], k = P['s' + s];
    l[0] += -c * .7 + stag * (.4 + c * .6) - w.step * (s === 'R' ? .72 : -.5); k[0] += c * 1.12 + Math.max(0, stag) * .5 + (s === 'R' ? .42 : .22) * Math.abs(w.step) * (w.step > 0 ? 1 : .4);
    l[1] += m * c * .24; l[2] += m * (st.wide * (rest ? .4 : 1) + w.sig * (dead ? 0 : .27)) + (dead ? m * .14 : 0); if (enc) { l[0] -= (s === 'L' ? 2.05 : 1.8) * enc; l[2] -= m * .16 * enc; k[0] += (s === 'L' ? 2.25 : 2.1) * enc; } else if (a.atado) { l[2] += m * .02; k[0] += s === 'L' ? .1 : .03; } else if (dead) { l[0] += (s === 'L' ? -.3 : .05) * w.fall; k[0] += (s === 'L' ? .6 : .12) * w.fall; }
    roll[s] = (s === 'R' ? 0 : .55) * Math.max(0, w.step) - (s === 'L' ? tap : 0) + (dead ? .5 * w.fall : 0);
    if (mv > .002) { /* el pie manda: la pierna se dobla lo justo para llevarlo a su sitio */
      const ya = pTobillo(g_, -c * .7, c * 1.12)[0], q = Math.min(-ya, Math.sqrt((G.L * .985) ** 2 - (G.a * w.mov * .86) ** 2) + .012) - .006 - .02 * w.run; alt_ = q + Math.cos(ph * 2) * (.013 * (1 - w.run) - (.026 + st.bob * .3) * w.run) * w.mov;
      const [y0, z0] = pTobillo(g_, l[0], k[0]), jx = m * .1, zg = pi.z - .015 - .05 * w.run - .03 * w.sig + jx * S_(b.hip.rotation.y) + (st.tip && !run ? 0 : 0), dz = Math.abs(zg - z0), alza = mov ? 0 : 4 * mv * (1 - mv) * Math.min(.07, dz * .3), y = y0 + (-alt_ + pi.y - y0) * mv + alza, z = z0 + (zg - z0) * mv; [l[0], k[0]] = dosHuesos(g_, y, z); roll[s] += (pi.e + (st.tip && !run ? st.tip * .35 : 0) - roll[s]) * mv;
    }
    l[2] += -b.hip.rotation.z - vaiven / G.L; l[1] = l[1] * (1 - mv * .75) - b.hip.rotation.y * mv + m * w.sig * mv * .3; /* en sigilo, rodillas y puntas hacia fuera */ b['l' + s].rotation.order = 'YXZ';
  }
  const rate = kw > .05 ? 30 : lunge ? 24 : run ? 22 : 13; for (const j of JOINTS) if (j[0] !== 't' || j === 'torso') { const r = st.arm && /^[afh][LR]$/.test(j) ? w.fk[j] || (w.fk[j] = new THREE.Euler()) : b[j].rotation, pie = j[0] === 'l' || j[0] === 's';
    if (pie || dead || w.lev || a.tumbado) { const q = pie ? Math.max(rate, 13 + mv * 60) : rate; r.x = ease(r.x, P[j][0], q); r.y = ease(r.y, P[j][1], q); r.z = ease(r.z, P[j][2], q); if (!pie) w.mu = null; }
    else { /* el tronco lleva la iniciativa y codos y manos llegan algo después */ const M = w.mu || (w.mu = {}), n = VIVO[j], V = n * (1 + w.run * .25) * (1 - kw) + (30 + n) * kw + lunge * 14, Z = .74 + .16 * kw; let e = M[j]; if (!e) e = M[j] = [[r.x, 0], [r.y, 0], [r.z, 0]]; r.x = muelle(e[0], P[j][0], V, Z, dt); r.y = muelle(e[1], P[j][1], V, Z, dt); r.z = muelle(e[2], P[j][2], V, Z, dt); } }
  let reach = -9; for (const s of ['L', 'R']) { const g = u.legs[s], h = b['l' + s].rotation, k = h.x + b['s' + s].rotation.x, r = b['t' + s].rotation; r.x = ease(r.x, -k + roll[s], 26); const e = k + r.x, drop = -(g.th[0] * Math.cos(h.x) - g.th[1] * S_(h.x) + g.sh[0] * Math.cos(k) - g.sh[1] * S_(k)) + Math.max(.14 * S_(e), -.06 * S_(e)); r.y = -h.y * .5; r.z = -h.z * .85 * w.sig; reach = Math.max(reach, drop * (1 - w.sig * .035)); }
  const full = -(u.legs.L.th[0] + u.legs.L.sh[0]), alc = reach + (alt_ - reach) * mv; w.hy = ease(w.hy ?? 0, (alc - full) * (w.lev ? 1 - ech : 1), 40 + mv * 40); b.hip.position.x = vaiven; b.hip.position.y = u.hy + w.hy + (st.float ? st.float * (1 + S_(t * 1.6)) * (rest ? .6 : .3) : 0); b.hip.position.z = u.hz - c * .07 + w.step * .1;
  let cae_ = 0; if (ACTOR[u.kind] && typeof CAPTURAS !== 'undefined') { const Z = w.prot || (w.prot = {}); for (const j of JOINTS) { const r = b[j].rotation, z = Z[j] || (Z[j] = [0, 0, 0]); z[0] = r.x; z[1] = r.y; z[2] = r.z; } cae_ = capAnima(u, a, t, dt, { dead, mov, act, repo, dph: dph * atras, kw, lunge, drag: !!a.drag, P, habla: hablaYa(a) }); if (cae_ || w.cg > .02) { giro *= 1 - Math.max(cae_, w.cg); salto *= 1 - w.cg; lado *= 1 - w.cg; } }
  if (!dead && w.prot) sacudeCuerpo(u, a, dt); w.cae = cae_; if (st.arm) empuna(u, P, t, dt, rate);
  const f = ech * (1 - cae_); root.position.set(a.x, (a.z || 0) + (st.fall < 0 ? .27 : .2) * f, a.y); root.rotation.set(0, Math.PI / 2 - w.dir + giro + (a.gv > 0 ? 6.2832 * smooth(0, 1, 1 - a.gv / .34) : 0), 0); if (salto || lado) { root.position.y += salto; root.position.x += Math.sin(a.dir) * lado; root.position.z -= Math.cos(a.dir) * lado; } root.rotateX(st.fall * f * 1.5); if (w.lev) { root.rotateY(1.38 * f); root.position.y += .03 * f; }
  if (w.re) retrocede(root, w, dt);
  // --- Pelo y faldones con inercia
  const L_ = u.last, yaw = -w.dir; let turn = L_ ? Math.atan2(S_(yaw - L_), Math.cos(yaw - L_)) / Math.max(dt, .008) : 0; u.last = yaw; turn = clamp(turn, -9, 9) * .045; const wind = (run ? .5 : mov ? .16 : 0) + lunge * .5 + S_(t * 1.4) * .02, pit = b.torso.rotation.x + b.head.rotation.x, air = 1 - f;
  b.h1.rotation.x = clamp(spring(u, 'h1', (-pit * .55 + wind * .55 + (run ? Math.abs(c0) * .14 : Math.abs(c0) * .05 * w.mov)) * air, dt, 10, .3), -.5, .9); b.h1.rotation.z = clamp(spring(u, 'h1z', (turn * .8 - b.torso.rotation.z) * air, dt, 9, .3), -.5, .5); b.h2.rotation.x = clamp(spring(u, 'h2', (-pit * .3 + wind * .6) * air, dt, 7.5, .25), -.6, 1); b.h2.rotation.z = clamp(spring(u, 'h2z', turn * air, dt, 7, .25), -.5, .5);
  const lx = s => b['l' + s].rotation.x, kx = s => lx(s) + b['s' + s].rotation.x; for (const [s, m] of [['L', 1], ['R', -1]]) { b['k' + s].rotation.x = clamp(Math.min(lx(s) * (b.jL ? .8 : .97), lx(s === 'L' ? 'R' : 'L') * .66, .04), -1.35, 1) + clamp(spring(u, 'k' + s, wind * .2 + lx(s) * .12, dt, 12, .4), -.2, .3); b['k' + s].rotation.z = m * (.03 + c * .05) + turn * .5; }
  b.kB.rotation.x = clamp(spring(u, 'kB', Math.max(0, lx('L'), lx('R')) * .7 + wind * .55 + (kw ? -.05 : 0) - Math.max(0, b.torso.rotation.x) * .05, dt, 11, .4), -.2, 1); b.kB.rotation.z = turn * .7;
  if (b.jL) { for (const s of ['L', 'R']) b['j' + s].rotation.x = clamp(spring(u, 'j' + s, clamp(-b['k' + s].rotation.x * .75 + Math.max(0, kx(s)) * .5 + wind * .4, -.1, 1.2), dt, 9, .4), -.3, 1.4); b.jB.rotation.x = clamp(spring(u, 'jB', Math.max(0, kx('L'), kx('R')) * .55 + wind * .5 - b.kB.rotation.x * .5 + c * .12, dt, 8, .35), -.4, 1.2); }
  // --- Destello mágico o frasco
  if (u.orb && st.arm) orbeVara(root, u, t, dt, dead);
  else if (u.orb) {
    const o = u.orb, x = w.K ? -1 : w.atk; w.glow = ease(w.glow, x < 0 ? glow : 0, 5); root.updateMatrixWorld(true); const pL = b.hL.getWorldPosition(new V3()), pR = b.hR.getWorldPosition(new V3()), hold = u.kind === 'al' ? (x >= 0 && x < st.rel ? pR : pL).clone() : pL.clone().add(pR).multiplyScalar(.5); root.worldToLocal(hold);
    if (u.kind === 'al') hold.add(new V3(0, x >= 0 ? .02 : .13, .07)); else hold.z += .12; let k = w.glow; if (x >= 0 && x < st.rel) { k = u.kind === 'al' ? 1 : .4 + 2 * x / st.rel; o.userData.from = hold.clone(); } else if (x >= st.rel) { const q = (x - st.rel) / (1 - st.rel) * 1.5, F = o.userData.from || hold; hold.copy(F); hold.z += q * 2.4; hold.y += u.kind === 'al' ? q * .9 - q * q * 1.9 : -q * .35; k = q > 1 ? 0 : (u.kind === 'al' ? 1 : 2.2) * (1 - q * q); }
    o.position.copy(hold); o.rotation.set(t * 2, t * 3, 0); o.scale.setScalar(Math.max(.001, k * (1 + S_(t * 9) * .06) * (dead ? 0 : 1))); o.visible = k > .03 && !dead;
  }
  fisPose(root, a, dt); if (u.farol) sueltaFarol(root, a, dt);
}
