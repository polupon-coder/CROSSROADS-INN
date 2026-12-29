import sys
src,dst=sys.argv[1:3]; s=open(src,encoding="utf8").read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# la capa se prende de la espalda de referencia y sale por debajo de la esclavina nueva
r('let cuerpo = null; figura.traverse(o => { if (o.isSkinnedMesh && !cuerpo) cuerpo = o; });\n  const g = cuerpo.geometry','let cuerpo = null, telaC = null; figura.traverse(o => { if (o.isSkinnedMesh && !cuerpo) cuerpo = o; });\n  cuerpo.geometry.computeBoundingBox(); const altoC = cuerpo.geometry.boundingBox.max.y - cuerpo.geometry.boundingBox.min.y, espalda = figura.getObjectByName("espalda"); if (espalda) { cuerpo = espalda; telaC = espalda.material; espalda.visible = false; }   /* (el personaje nuevo trae la espalda lisa donde se prende la capa, y la tela de la capa) */\n  const g = cuerpo.geometry')
r('g.computeBoundingBox();\n  const m = (g.boundingBox.max.y - g.boundingBox.min.y) / 1.75, C =','const m = altoC / 1.75, C =')
r('yTope = cuello.y + 0.03 * m;','yTope = cuello.y + (telaC ? -0.012 : 0.03) * m;')
r('const sepDe = y => (0.014 + ','const sepDe = y => ((telaC ? 0.012 + 0.022 * suave(cuello.y - 0.03 * m, cuello.y - 0.11 * m, y) : 0.014) + ')
r('const malla = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: AMARILLO, roughness: 1, metalness: 0, skinning: true, side: THREE.DoubleSide }));',
'''if (telaC) { const uvE = []; for (let v = 0; v < pos.length / 3; v++) { _p.set(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]).sub(cuello); uvE.push(_p.dot(ladoV) / (2 * L) + 0.5, 0.98 + (pos[v * 3 + 1] - yCostura) / m * 0.3); } geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvE, 2)); }
  const malla = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: AMARILLO, roughness: 1, metalness: 0, skinning: true, side: THREE.DoubleSide, map: telaC ? telaC.map : null, normalMap: telaC ? telaC.normalMap : null }));
  if (telaC) { malla.material.name = "capa"; malla.material.color.multiplyScalar(1.16); hacerTela(malla.material, 300, 500); }''')
r('  return {\n    malla,\n    // Las dos filas de anclas','  return {\n    malla, telaC,\n    // Las dos filas de anclas')
r('// ─── Esclavina ───','''// La tela de cerca: su trama (hilos cruzados, solo a corta distancia) y la pelusa que coge la luz al sesgo.
function hacerTela(mat, hu, hv) {
  const prev = mat.onBeforeCompile, ck = mat.customProgramCacheKey();
  mat.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r);
    sh.fragmentShader = `vec2 tramaT(vec2 uv) { vec2 p = uv * vec2(${hu.toFixed(1)}, ${hv.toFixed(1)}), w = fwidth(p); float f = 1.0 - smoothstep(0.18, 0.55, max(w.x, w.y)); if (f <= 0.0) return vec2(0.0);
  vec2 c = floor(p), q = fract(p) - 0.5; float s = mod(c.x + c.y, 2.0); return f * 0.42 * (s < 0.5 ? vec2(q.x * 1.6, q.y * 0.5) : vec2(q.x * 0.5, q.y * 1.6)); }
` + sh.fragmentShader.replace("#include <normal_fragment_maps>", THREE.ShaderChunk.normal_fragment_maps.replace("mapN.xy *= normalScale;", "mapN.xy *= normalScale; mapN.xy += tramaT(vUv);") + `
    { float rasT = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0); diffuseColor.rgb *= 0.98 + 0.35 * rasT * rasT * rasT; }`); };
  mat.customProgramCacheKey = () => ck + "|tela" + hu; mat.needsUpdate = true; }
{ const c = figura.getObjectByName("cuerpo"); if (c && c.material && c.material.name === "tela") hacerTela(c.material, 800, 800); }

// ─── Esclavina ───''')
# la capa: más fina de malla, con su tela, su dobladillo y pliegues de verdad
r('const NR = 30, NC = 24;','const telaC = esclavina.telaC, NR = 30, NC = telaC ? 40 : 24;')
r('uv[(l + r * NC + c) * 2 + 1] = 1 - r / (NR - 1); }','uv[(l + r * NC + c) * 2 + 1] = l && telaC ? 0.012 + (1 - r / (NR - 1)) * 0.976 : 1 - r / (NR - 1); }')
r('2, 0, 1, 2, 0, 1, 0, 0, 2, 1, 0, 1][c] || 0;','2, 0, 1, 2, 0, 1, 0, 0, 2, 1, 0, 1][Math.floor(c * 24 / NC)] || 0;')
r('side: THREE.DoubleSide, vertexColors: true });   // como la capucha','side: THREE.DoubleSide, vertexColors: true, map: telaC ? telaC.map : null, normalMap: telaC ? telaC.normalMap : null });   // como la capucha')
r('  const malla = new THREE.Mesh(geo, mat); malla.frustumCulled = false; malla.castShadow = false;','  if (telaC) { mat.name = "capa"; mat.defines.SIN_RELIEVE = ""; hacerTela(mat, 300, 500); }   /* (sin el relieve de las rocas: resbalaba sobre la tela) */\n  const malla = new THREE.Mesh(geo, mat); malla.frustumCulled = false; malla.castShadow = false;')
r('const u = c / (NC - 1), onda = Math.sin(u * Math.PI * 5 + 0.5) * 0.65 + Math.sin(u * Math.PI * 11 + 1.3) * 0.35, pl = onda * 0.026 *','const u = c / (NC - 1), onda = telaC ? pliegue(u, r / (NR - 1)) : Math.sin(u * Math.PI * 5 + 0.5) * 0.65 + Math.sin(u * Math.PI * 11 + 1.3) * 0.35, pl = onda * (telaC ? 0.044 : 0.026) *')
r('const sombra = 1.1 * (1 - 0.13','const sombra = (telaC ? 1.27 : 1.1) * (1 - 0.13')
r('  const catmull = (p0, p1, p2, p3, t) =>','''  // Pliegues: lomos anchos y redondos con valles estrechos, de anchos distintos, que nacen de la costura y se abren al caer.
  const pliegue = (u, b) => { const w = u + 0.012 * Math.sin(b * 3.1 + u * 9), a = w * 6.6 + 0.35 * Math.sin(w * 7.3 + 0.6), f = Math.abs(Math.sin(a * Math.PI * 0.5 + 0.4)), g = Math.abs(Math.sin(w * 17.5 + 0.9 + 0.5 * Math.sin(w * 5.1))); return (Math.pow(f, 0.65) * 1.7 - 1.05) * 0.75 + (Math.pow(g, 0.7) * 1.4 - 0.85) * 0.32 * (0.4 + 0.6 * b); };
  const catmull = (p0, p1, p2, p3, t) =>''')
r('      fila.push(a || fila[fila.length - 1]);','      if (a && telaC) a.fuera = 0.008 * m;\n      fila.push(a || fila[fila.length - 1]);')
r('o.material.map.anisotropy = 8; o.material.map.needsUpdate = true; }\n});','o.material.map.anisotropy = 8; o.material.map.needsUpdate = true; }\n  if (g === gPersonaje && o.material.normalMap) o.material.normalMap.anisotropy = 8;\n});')
r('vec3 nWP = normalize((vec4(normal, 0.0) * viewMatrix).xyz);','vec3 nWP = normalize((vec4(${mat.name === "tela" || mat.name === "capa" ? "mix(normalize(vNormal), normal, 0.25)" : "normal"}, 0.0) * viewMatrix).xyz);   /* (la escarcha sigue el volumen de la tela, no cada arruga) */')
r('const yCostura = yAbajo + 0.17 * m;','const yCostura = telaC ? cuello.y - 0.03 * m : yAbajo + 0.17 * m;   /* (con la esclavina nueva, la capa nace debajo de ella, de una pieza) */')
r('  const filas = [yAbajo + 0.2 * m, yAbajo + 0.035 * m].map(y => {','  const filas = (telaC ? [cuello.y - 0.028 * m, cuello.y - 0.115 * m] : [yAbajo + 0.2 * m, yAbajo + 0.035 * m]).map((y, nf) => {')
r('a = anclar((j / 10 * 2 - 1) * L * enc, y);','a = anclar((j / 10 * 2 - 1) * L * enc * (telaC ? (nf ? 0.9 : 0.74) : 1), y);')
r('LARGO_CAPA = 0.8, VUELO_ABAJO = 1.9;','LARGO_CAPA = esclavina.telaC ? 0.99 : 0.8, VUELO_ABAJO = esclavina.telaC ? 2.05 : 1.9;')
r('for (const l of [0, N]) { uv[(l + r * NC + c) * 2] = c / (NC - 1);','for (const l of [0, N]) { uv[(l + r * NC + c) * 2] = l && telaC ? 0.015 + 0.97 * c / (NC - 1) : c / (NC - 1);')
r('max(hombro, max(brazo, pant * 0.5)) * granoH * 0.5);','max(hombro, max(brazo, pant * 0.5)) * granoH * ${mat.name === "tela" ? "0.3 * smoothstep(0.05, 0.12, dot(diffuseColor.rgb, vec3(0.333)))" : "0.5"});   /* (dentro de la capucha, negro: sin escarcha) */')
r('const fila = d => catmull(','const fila = d => curva(')
r('vert[o + e] = catmull(fila(-1)','vert[o + e] = curva(fila(-1)')
r('  const pliegue = (u, b) =>','  const curva = (a, b, c, d, t) => { if (!telaC) return catmull(a, b, c, d, t); const s = 1 - t, B = (s * s * s * a + (3 * t * t * t - 6 * t * t + 4) * b + (-3 * t * t * t + 3 * t * t + 3 * t + 1) * c + t * t * t * d) / 6; return lerp(catmull(a, b, c, d, t), B, 0.9); };   /* (tela pesada: la curva alisa el temblor de la red; si no, al correr parecía papel de aluminio) */\n  const pliegue = (u, b) =>')
# bastón: madera petrificada torneada a mano, empuñadura liada y media luna afilada
i=s.index("function crearBaston(etapa) {"); j=s.index("const baston = crearBaston(1);"); s=s[:i]+open("/tmp/claude-0/s/850596906556/scratchpad/bl/baston.js").read()+s[j:]
i=s.index("function crecerBaston(etapa) {"); j=s.index("\n",i); s=s[:i]+"function crecerBaston(etapa) { const m = baston.userData.remate; m.geometry.dispose(); m.geometry = geoLuna(etapa); }   // (un trozo más del aro)"+s[j:]
open(dst,"w",encoding="utf8").write(s)
