import sys,re
src,dst=sys.argv[1:3]; s=open(src,encoding="utf8").read(); V="/home/user/CROSSROADS-INN/blizzard/personaje_nuevo/aplica.py"
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r('let cuerpo = null; figura.traverse(o => { if (o.isSkinnedMesh && !cuerpo) cuerpo = o; });\n  const g = cuerpo.geometry','let cuerpo = null, telaC = null; figura.traverse(o => { if (o.isSkinnedMesh && !cuerpo) cuerpo = o; });\n  { const t = figura.getObjectByName("telaCapa"); if (t) { telaC = t.material; t.parent.remove(t); for (const x of [telaC.map, telaC.normalMap]) x.anisotropy = 8; } }   /* (el personaje trae también la tela de la capa) */\n  const g = cuerpo.geometry')
r('const malla = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: AMARILLO, roughness: 1, metalness: 0, skinning: true, side: THREE.DoubleSide }));',
'''if (telaC) { const uvE = []; for (let v = 0; v < pos.length / 3; v++) { _p.set(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]).sub(cuello); uvE.push(_p.dot(ladoV) / (2 * L) * 0.94 + 0.5, 0.97 - (pos[v * 3 + 1] - yCostura) / m * 0.6); } geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvE, 2)); }
  const malla = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: AMARILLO, roughness: 1, metalness: 0, skinning: true, side: THREE.DoubleSide, map: telaC ? telaC.map : null, normalMap: telaC ? telaC.normalMap : null }));
  if (telaC) { malla.material.name = "capa"; malla.material.color.multiplyScalar(1.22); malla.material.normalScale.multiplyScalar(0.3); hacerTela(malla.material, 300, 500, true); }''')
r('  return {\n    malla,\n    // Las dos filas de anclas','  return {\n    malla, telaC,\n    // Las dos filas de anclas')
r('// ─── Esclavina ───','''// La tela de cerca: su trama (hilos cruzados, solo a corta distancia) y la pelusa que coge la luz al sesgo.
const corteCapa = { value: 0.25 };   /* (el bajo de la capa: gastado; 0.5, rasgado del todo) */
function hacerTela(mat, hu, hv, capa) {
  const prev = mat.onBeforeCompile, ck = mat.customProgramCacheKey();
  mat.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.corteCapa = corteCapa;
    sh.fragmentShader = `uniform float corteCapa; vec2 tramaT(vec2 uv) { vec2 p = uv * vec2(${hu.toFixed(1)}, ${hv.toFixed(1)}), w = fwidth(p); float f = 1.0 - smoothstep(0.18, 0.55, max(w.x, w.y)); if (f <= 0.0) return vec2(0.0);
  vec2 c = floor(p), q = fract(p) - 0.5; float s = mod(c.x + c.y, 2.0); return f * 0.42 * (s < 0.5 ? vec2(q.x * 1.6, q.y * 0.5) : vec2(q.x * 0.5, q.y * 1.6)); }
` + sh.fragmentShader.replace("#include <normal_fragment_maps>", THREE.ShaderChunk.normal_fragment_maps.replace("mapN.xy *= normalScale;", `${capa ? "mapN.z = sqrt(max(0.05, 1.0 - dot(mapN.xy, mapN.xy)));" : ""} mapN.xy *= normalScale; mapN.xy += tramaT(vUv);`) + `
    { float rasT = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0); diffuseColor.rgb *= 0.97 + 0.4 * rasT * rasT * rasT; }`);
    if (capa === "bajo") sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\\n if (texture2D(normalMap, vUv).b < corteCapa) discard;"); };
  mat.customProgramCacheKey = () => ck + "|tela" + hu + (capa || ""); mat.needsUpdate = true; }
{ const c = figura.getObjectByName("cuerpo"); if (c && c.material && c.material.name === "tela") { hacerTela(c.material, 800, 800); for (const x of [c.material.map, c.material.normalMap]) x.anisotropy = 8; } }

// ─── Esclavina ───''')
r('const yCostura = yAbajo + 0.17 * m;','const yCostura = yAbajo + (telaC ? 0.135 : 0.17) * m;')
r('const NR = 30, NC = 24;','const telaC = esclavina.telaC, NR = 30, NC = telaC ? 40 : 24;')
r('][c] || 0;   // (el borde de abajo, rasgado','][Math.floor(c * 24 / NC)] || 0;   // (el borde de abajo, rasgado')
r('rasgar(si) { geo.setIndex(si ? idxRasgada : idxEntera); }','rasgar(si) { if (telaC) corteCapa.value = si ? 0.5 : 0.25; else geo.setIndex(si ? idxRasgada : idxEntera); }')
r('side: THREE.DoubleSide, vertexColors: true });   // como la capucha','side: THREE.DoubleSide, vertexColors: true, map: telaC ? telaC.map : null, normalMap: telaC ? telaC.normalMap : null });   // como la capucha')
r('  const malla = new THREE.Mesh(geo, mat); malla.frustumCulled = false; malla.castShadow = false;','  if (telaC) { mat.name = "capa"; mat.defines.SIN_RELIEVE = ""; hacerTela(mat, 300, 500, "bajo"); }   /* (sin el relieve de las rocas) */\n  const malla = new THREE.Mesh(geo, mat); malla.frustumCulled = false; malla.castShadow = false;')
i=s.index("onda = Math.sin(u * Math.PI * 5 + 0.5)"); print(s[i-120:i+260])
r('const u = c / (NC - 1), onda = Math.sin(u * Math.PI * 5 + 0.5) * 0.65 + Math.sin(u * Math.PI * 11 + 1.3) * 0.35, pl = onda * 0.026 *','const u = c / (NC - 1), onda = telaC ? pliegue(u, r / (NR - 1)) : Math.sin(u * Math.PI * 5 + 0.5) * 0.65 + Math.sin(u * Math.PI * 11 + 1.3) * 0.35, pl = onda * (telaC ? 0.036 : 0.026) *')
r('LARGO_CAPA = 0.8, VUELO_ABAJO = 1.9;','LARGO_CAPA = esclavina.telaC ? 1.04 : 0.8, VUELO_ABAJO = esclavina.telaC ? 2.0 : 1.9;')
r('const sombra = 1.1 * (1 - 0.13','const sombra = (telaC ? 1.38 : 1.1) * (1 - 0.13')
r('  const catmull = (p0, p1, p2, p3, t) =>','''  // Pliegues: lomos anchos y redondos con valles estrechos, de anchos distintos, que nacen de la costura y se abren al caer.
  const curva = (a, b, c, d, t) => { if (!telaC) return catmull(a, b, c, d, t); const s = 1 - t, B = (s * s * s * a + (3 * t * t * t - 6 * t * t + 4) * b + (-3 * t * t * t + 3 * t * t + 3 * t + 1) * c + t * t * t * d) / 6; return lerp(catmull(a, b, c, d, t), B, 0.9); };   /* (tela pesada: la curva alisa el temblor de la red) */
  const pliegue = (u, b) => { const w = u + 0.012 * Math.sin(b * 3.1 + u * 9), a = w * 3.3 + 0.3 * Math.sin(w * 5.3 + 0.6), f = Math.abs(Math.sin(a * Math.PI * 0.5 + 0.4)), g = Math.abs(Math.sin(w * 17.5 + 0.9 + 0.5 * Math.sin(w * 5.1))); return (Math.pow(f, 0.65) * 1.7 - 1.05) * (0.25 + 0.75 * b) * 0.8 + (Math.pow(g, 0.7) * 1.4 - 0.85) * 0.07; };
  const catmull = (p0, p1, p2, p3, t) =>''')
r('const fila = d => catmull(','const fila = d => curva('); r('vert[o + e] = catmull(fila(-1)','vert[o + e] = curva(fila(-1)')
r('vec3 nWP = normalize((vec4(normal, 0.0) * viewMatrix).xyz);','vec3 nWP = normalize((vec4(${mat.name === "tela" || mat.name === "capa" ? "mix(normalize(vNormal), normal, 0.25)" : "normal"}, 0.0) * viewMatrix).xyz);   /* (la escarcha sigue el volumen de la tela, no cada arruga) */')
r('max(hombro, max(brazo, pant * 0.5)) * granoH * 0.5);','max(hombro, max(brazo, pant * 0.5)) * granoH * ${mat.name === "tela" ? "0.34 * smoothstep(0.012, 0.05, dot(diffuseColor.rgb, vec3(0.333)))" : "0.5"});   /* (dentro de la capucha, negro: sin escarcha) */')
i=s.index("function crearBaston(etapa) {"); j=s.index("const baston = crearBaston(1);"); s=s[:i]+open(__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"baston.js")).read()+s[j:]
i=s.index("function crecerBaston(etapa) {"); j=s.index("\n",i); s=s[:i]+"function crecerBaston(etapa) { const m = baston.userData.remate; m.geometry.dispose(); m.geometry = geoLuna(etapa); }   // (un trozo más del aro)"+s[j:]
open(dst,"w",encoding="utf8").write(s)
