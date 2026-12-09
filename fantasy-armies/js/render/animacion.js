// Animación por partes sin esqueleto: se detectan piernas, brazo del arma, brazo del escudo y
// torso por la forma del modelo, y la tarjeta gráfica los gira alrededor de cadera, hombros y
// cintura. Cada soldado lleva sus propios ángulos (atributo por instancia), así que cientos de
// soldados se animan sin coste apreciable.
import * as THREE from 'three';

// Medidas de cada modelo en fracciones de su altura (modelo normalizado: base en y=0, frente +z).
// xS: lado del arma (signo), cx: centro del cuerpo, hombro/cadera/cintura: alturas de las articulaciones.
export const PARTES = {
  // humanos_infanteria (prueba retirada: el modelo de una pieza se rasgaba al alzar el brazo): { cx: 0.07, xS: -1, hombroS: [-0.14, 0.71], hombroO: [0.26, 0.70], cadera: 0.33, cintura: 0.42, brazoS: 0.16, escudo: 0.2 },
};

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Pesos por vértice: (pierna derecha, pierna izquierda, brazo del arma, brazo del escudo)
function pesos(geo, P, H) {
  const pos = geo.attributes.position, n = pos.count, w = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const u = pos.getY(i) / H, v = (pos.getX(i) / H - P.cx) * P.xS; // v > 0 hacia el lado del arma
    // brazo del arma: toda la franja lateral de ese lado entre la cadera y el hombro (manga, mano y empuñadura),
    // y por debajo de la cadera solo la hoja (lo que queda fuera de la pierna)
    const wS = u > 0.3 ? ss(P.brazoS - 0.04, P.brazoS, v) * (1 - ss(0.79, 0.83, u)) : ss(0.25, 0.28, v) * ss(0.02, 0.06, u);
    // escudo: rígido entero
    const wO = ss(P.escudo - 0.08, P.escudo - 0.05, -v) * ss(0.12, 0.16, u) * (1 - ss(0.78, 0.82, u)) * (1 - wS);
    const pierna = (1 - ss(P.cadera - 0.06, P.cadera + 0.02, u)) * (1 - wS) * (1 - wO);
    const lado = ss(-0.04, 0.04, -v); // pierna del lado contrario al arma
    w[i * 4] = pierna * (1 - lado); w[i * 4 + 1] = pierna * lado; w[i * 4 + 2] = wS; w[i * 4 + 3] = wO;
  }
  // cada triángulo, entero en una sola parte cuando sus vértices discrepan (evita hilos estirados)
  const g2 = geo.index ? geo.toNonIndexed() : geo, idx = geo.index ? geo.index.array : null;
  const m = g2.attributes.position.count, w2 = new Float32Array(m * 4);
  for (let t = 0; t < m; t += 3) {
    const vs = [0, 1, 2].map(q => idx ? idx[t + q] : t + q);
    for (let c = 0; c < 4; c++) {
      const a = vs.map(v => w[v * 4 + c]), mx = Math.max(...a), mn = Math.min(...a);
      const val = mx - mn > 0.2 ? (Math.max(...a) > 0.5 ? mx : mn) : null; // el triángulo se va con la parte si alguno de sus vértices es de ella
      for (let q = 0; q < 3; q++) w2[(t + q) * 4 + c] = val ?? a[q];
    }
  }
  g2.setAttribute('aParte', new THREE.BufferAttribute(w2, 4));
  return g2;
}

// Prepara mallas instanciadas: pesos en la geometría, ángulos por instancia y deformación en el shader.
export function animarMallas(clave, partes, mallas, H, n) {
  const P = PARTES[clave]; if (!P) return null;
  const anim = new Float32Array(n * 4); // (fase de paso, cantidad de paso, ángulo del brazo, inclinación)
  const at = new THREE.InstancedBufferAttribute(anim, 4); at.setUsage(THREE.DynamicDrawUsage);
  const k = x => (x * H).toFixed(4);
  partes.forEach((p, i) => {
    if (!p.geo.attributes.aParte) p.geo = pesos(p.geo, P, H);
    p.geo.setAttribute('aAnim', at);
    mallas[i].geometry = p.geo;
    const mat = p.mat.clone();
    mat.onBeforeCompile = sh => {
      const func = `
attribute vec4 aParte; attribute vec4 aAnim;
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
vec3 deformar(vec3 p, bool normal) {
  vec3 hR = vec3(${k(P.cx + 0.065 * P.xS)}, ${k(P.cadera)}, 0.0), hL = vec3(${k(P.cx - 0.065 * P.xS)}, ${k(P.cadera)}, 0.0);
  vec3 sS = vec3(${k(P.hombroS[0])}, ${k(P.hombroS[1])}, 0.0);
  vec3 sO = vec3(${k(P.hombroO[0])}, ${k(P.hombroO[1])}, 0.0);
  vec3 cin = vec3(${k(P.cx)}, ${k(P.cintura)}, 0.0);
  float paso = sin(aAnim.x) * aAnim.y;
  mat3 mR = rotX(paso * 0.55), mL = rotX(-paso * 0.55);
  mat3 mS = rotX(aAnim.z) * rotZ(${(-0.3 * P.xS).toFixed(3)} * clamp(-aAnim.z - 0.6, 0.0, 1.5)); // al alzarse, el brazo se abre un poco
  mat3 mO = rotX(-paso * 0.25 + aAnim.w * 0.6);
  vec3 r = p;
  if (normal) {
    r = mix(r, mR * p, aParte.x); r = mix(r, mL * p, aParte.y); r = mix(r, mS * p, aParte.z); r = mix(r, mO * p, aParte.w);
  } else {
    r += aParte.x * (mR * (p - hR) + hR - p) + aParte.y * (mL * (p - hL) + hL - p)
       + aParte.z * (mS * (p - sS) + sS - p) + aParte.w * (mO * (p - sO) + sO - p);
  }
  // el torso (y los brazos) se inclinan hacia delante al golpear
  float wU = smoothstep(${k(P.cintura - 0.04)}, ${k(P.cintura + 0.06)}, p.y);
  mat3 mT = rotX(aAnim.w);
  return normal ? mix(r, mT * r, wU) : mix(r, mT * (r - cin) + cin, wU);
}`;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + func)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(deformar(objectNormal, true));')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = deformar(position, false);');
    };
    mat.customProgramCacheKey = () => 'anim_' + clave;
    mallas[i].material = mat;
  });
  return { anim, at };
}

// Ángulos de un soldado en este instante.
export function angulos(m, t, out, o) {
  const anda = Math.min(1, m.rapidez / 2);
  const fase = m.paso ?? (t * 9 + m.id); // la zancada avanza con lo recorrido (escena.js)
  let brazo, incl = 0;
  if (m.f.enCombate || m.golpe > 0) {
    // ciclo de ataque: tras el golpe se recupera y va alzando la espada hasta el siguiente tajo
    const cad = m.f.s.cad || 1.2, p = 1 - Math.min(1, Math.max(0, m.cd / cad));
    const alza = ss(0.15, 0.8, p), tajo = Math.pow(m.golpe, 0.6);
    brazo = -0.7 + (-2.15 + 0.7) * alza;       // de guardia (-0.7) a espada en alto (-2.15)
    brazo = brazo * (1 - tajo) + (-0.15) * tajo; // tajo: baja de golpe por delante
    incl = 0.22 * tajo - 0.06 * alza;
  } else brazo = -Math.sin(fase) * 0.45 * anda - 0.1;
  out[o] = fase; out[o + 1] = anda; out[o + 2] = brazo; out[o + 3] = incl;
}
