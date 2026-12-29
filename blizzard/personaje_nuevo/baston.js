// El bastón: fuste oscuro algo torcido, con vetas y golpes, empuñadura liada con cuero, anillas y media luna afilada.
const ruidoB = (a, b) => Math.sin(a * 3.1 + 1.7 * Math.sin(b * 2.3)) * 0.5 + Math.sin(a * 7.9 + b * 5.3) * 0.3 + Math.sin(a * 17.3 - b * 11.1) * 0.2;
function tuboB(filas, lados, centro, radio, tono) {   // superficie de revolución a lo largo de una curva, con su desgaste en el color de cada vértice
  const p = [], c = [], uv = [], ix = [], P = Array.from({ length: filas + 1 }, (_, i) => centro(i / filas)), U = new THREE.Vector3(), V = new THREE.Vector3(), T = new THREE.Vector3();
  for (let i = 0; i <= filas; i++) { T.subVectors(P[Math.min(filas, i + 1)].p, P[Math.max(0, i - 1)].p).normalize(); U.copy(P[i].u).addScaledVector(T, -T.dot(P[i].u)).normalize(); V.crossVectors(T, U);
    for (let j = 0; j <= lados; j++) { const a = j % lados / lados * Math.PI * 2, r = radio(i / filas, a), k = tono(i / filas, a);
      p.push(P[i].p.x + (U.x * Math.cos(a) * r[0] + V.x * Math.sin(a) * r[1]), P[i].p.y + (U.y * Math.cos(a) * r[0] + V.y * Math.sin(a) * r[1]), P[i].p.z + (U.z * Math.cos(a) * r[0] + V.z * Math.sin(a) * r[1])); c.push(k[0], k[1], k[2]); uv.push(j / lados, i / filas); } }
  for (let i = 0; i < filas; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = a + lados + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= filas; i++) { const a = i * (lados + 1), b = a + lados; for (const e of ["X", "Y", "Z"]) { const m = (n["get" + e](a) + n["get" + e](b)) / 2; n["set" + e](a, m); n["set" + e](b, m); } }   // (sin raya en la costura)
  return g; }
const R_LUNA = 0.105;
// La media luna: sección de hoja (filo hacia fuera, lomo grueso por dentro), más gruesa en el nacimiento y rematada en punta. Con cada etapa, un trozo más del aro.
function geoLuna(etapa) { const arco = Math.PI * 2 * (0.22 + (etapa - 1) / 6 * 0.78), cerrado = etapa >= 7;
  return tuboB(56, 12, t => { const a = -Math.PI / 2 + arco * t, R = R_LUNA * (1 + 0.02 * Math.sin(a * 3)); return { p: new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0.002 * Math.sin(a * 5)), u: new THREE.Vector3(Math.cos(a), Math.sin(a), 0) }; },
    (t, a) => { const g = 0.026 * (cerrado ? 1 : Math.pow(1 - Math.max(0, (t - 0.45) / 0.55) ** 2, 0.55) * 0.97 + 0.03) * (1 + 0.05 * ruidoB(t * 9, a)), filo = Math.max(0, Math.cos(a)); return [g * (1 + 0.35 * filo ** 6 - 0.12 * Math.max(0, -Math.cos(a))), g * (0.78 - 0.22 * filo ** 2)]; },
    (t, a) => { const w = Math.max(0, Math.cos(a)) ** 5 * (0.55 + 0.45 * ruidoB(t * 14, 2)), k = 0.92 + 0.12 * ruidoB(t * 11, a * 1.5) + 0.75 * w; return [k, k * 0.99, k * 0.97]; }); }
function crearBaston(etapa) {
  const g = new THREE.Group(), piedra = new THREE.MeshStandardMaterial({ color: "#3e3834", roughness: 0.78, vertexColors: true });
  // Lo fino, en el sombreado: vetas a lo largo, arañazos y brillo desigual.
  piedra.onBeforeCompile = sh => { sh.vertexShader = "varying vec3 vPB;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vPB = position;");
    sh.fragmentShader = `varying vec3 vPB; float hB(vec2 p) { vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nB(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hB(i), hB(i + vec2(1, 0)), f.x), mix(hB(i + vec2(0, 1)), hB(i + 1.0), f.x), f.y); }
float vetaB(vec3 p) { float a = atan(p.z, p.x) * 3.0; return nB(vec2(a * 4.0 + nB(vec2(p.y * 9.0, a)) * 2.0, p.y * 14.0)) * 0.6 + nB(vec2(a * 11.0, p.y * 40.0)) * 0.4; }
` + sh.fragmentShader.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n float veB = vetaB(vPB), arB = smoothstep(0.86, 0.95, nB(vec2(vPB.y * 160.0 + vPB.x * 90.0, vPB.x * 30.0 - vPB.y * 22.0))); diffuseColor.rgb *= 0.72 + 0.5 * veB + 0.35 * arB; roughnessFactor = clamp(roughnessFactor + (veB - 0.5) * 0.3 - arB * 0.2, 0.3, 1.0);"); };
  piedra.customProgramCacheKey = () => "bastonNuevo";
  const L = LARGO_BASTON, mano0 = 0.60, mano1 = 0.74;   // (tramo de la empuñadura)
  const fuste = new THREE.Mesh(tuboB(120, 12, t => ({ p: new THREE.Vector3(0.0045 * Math.sin(t * 7.1) + 0.002 * Math.sin(t * 17), t * L, 0.004 * Math.sin(t * 5.3 + 1)), u: new THREE.Vector3(1, 0, 0) }),
    (t, a) => { const m = t > mano0 && t < mano1, an = [0.585, 0.755, 0.965].some(q => Math.abs(t - q) < 0.007), base = 0.0165 + 0.004 * t - 0.003 * Math.max(0, 1 - t * 18); let r = base * (1 + 0.07 * ruidoB(t * 13, a) + 0.05 * Math.cos(a * 3 + t * 6)); if (m) r = base * 1.16 * (1 + 0.075 * Math.abs(Math.sin(t * 118 + a * 0.5))); if (an) r = base * 1.42; return [r, r]; },
    (t, a) => { const m = t > mano0 && t < mano1, an = [0.585, 0.755, 0.965].some(q => Math.abs(t - q) < 0.007), k = 0.9 + 0.16 * ruidoB(t * 21, a) - 0.25 * Math.max(0, 1 - t * 9); return m ? [0.95 * k, 0.72 * k, 0.55 * k] : an ? [1.55, 1.45, 1.25] : [k, k, k]; }), piedra);
  const remate = new THREE.Mesh(geoLuna(etapa), piedra);
  remate.position.y = L + 0.06 + R_LUNA;                         // empieza abajo, en la unión con el fuste
  const horquilla = new THREE.Mesh(tuboB(18, 12, t => ({ p: new THREE.Vector3(0.0045 * Math.sin(7.1) * (1 - t), L - 0.004 + t * 0.075, 0), u: new THREE.Vector3(1, 0, 0) }),
    (t, a) => { const r = 0.021 + 0.017 * t * t * (3 - 2 * t) + 0.002 * ruidoB(t * 5, a); return [r, r * (1 - 0.35 * t)]; }, (t, a) => { const k = 0.95 + 0.15 * ruidoB(t * 6, a); return [k, k, k]; }), piedra);
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false }));
  luz.position.y = remate.position.y;                            // en el centro del futuro círculo
  const hl = halo(0xe8f2ff); hl.scale.setScalar(1.3); luz.add(hl); luz.userData.halo = hl;   // su resplandor
  g.add(fuste, remate, horquilla, luz);
  g.userData = { luz, piedra, remate };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
