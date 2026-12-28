// Andar, trotar y correr: cada pie sigue una trayectoria (apoya, empuja, vuela) y la pierna se resuelve para llegar a él, así no patina.
// Fase p de una pierna, de 0 a 1: hasta D el pie está en el suelo; de D a 1 va por el aire. a: medio recorrido del apoyo en metros
const pTramo = (K, x) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < x) i++; const p = K[i], q = K[i + 1]; return p[1] + (q[1] - p[1]) * smooth(p[0], q[0], x); };
// Giro del pie (+ punta abajo, talón arriba): pisa de talón, planta, despega por la punta y recoge
const PIE = {
  anda: [[0, -.34], [.13, 0], [.5, .02], [.8, .3], [1, .82]], andaV: [[0, .82], [.18, .92], [.62, .05], [.88, -.3], [1, -.34]],
  corre: [[0, -.12], [.16, 0], [.42, .08], [1, .98]], correV: [[0, .98], [.3, 1.25], [.72, .15], [1, -.12]],
  sigil: [[0, .1], [.2, .02], [.6, .06], [1, .62]], sigilV: [[0, .62], [.25, .74], [.75, .22], [1, .1]]
};
const alza_ = e => Math.max(.14 * Math.sin(e), -.06 * Math.sin(e));
// Dónde va el tobillo respecto a la cadera (z delante, y arriba) y cuánto gira el pie
function pPie(p, D, a, alto, k, run, sig) {
  const g = (A, B, C, x) => pTramo(PIE[A], x) * (1 - run) * (1 - sig) + pTramo(PIE[B], x) * run + pTramo(PIE[C], x) * sig * (1 - run); let z, y = 0, e;
  if (p < D) { const s = p / D; z = a - 2 * a * s; e = g('anda', 'corre', 'sigil', s); }
  else { const q = (p - D) / (1 - D), m = -2 * a * (1 - D) / D * k, q2 = q * q, q3 = q2 * q; z = -a * (2 * q3 - 3 * q2 + 1) + m * (q3 - 2 * q2 + q) + a * (3 * q2 - 2 * q3) + m * (q3 - q2); e = g('andaV', 'correV', 'sigilV', q); y = alto * (Math.sin(Math.PI * q ** (.86 - .16 * run + .1 * sig)) ** (1.15 - .15 * run)); }
  return { z: z + .14 * (1 - Math.cos(e)) * (e > 0 ? 1 : 0), y: y + alza_(e), e };
}
// Pierna de dos huesos en el plano de avance: [muslo, rodilla] para llevar el tobillo a (y, z)
function dosHuesos(g, y, z) {
  const A = Math.hypot(...g.th), B = Math.hypot(...g.sh), a1 = Math.atan2(g.th[1], -g.th[0]), a2 = Math.atan2(g.sh[1], -g.sh[0]), d = clamp(Math.hypot(y, z), Math.abs(A - B) + .02, (A + B) * .9985), b = Math.atan2(-z, -y);
  const u = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), v = Math.acos(clamp((B * B + d * d - A * A) / (2 * B * d), -1, 1)), t = b - u + a1; return [t, b + v + a2 - t];
}
const pTobillo = (g, l, s) => { const k = l + s; return [g.th[0] * Math.cos(l) - g.th[1] * Math.sin(l) + g.sh[0] * Math.cos(k) - g.sh[1] * Math.sin(k), g.th[0] * Math.sin(l) + g.th[1] * Math.cos(l) + g.sh[0] * Math.sin(k) + g.sh[1] * Math.cos(k)]; };
// Paso de cada uno según a qué velocidad va: largo del ciclo (dos pasos), parte apoyada, altura del pie
function pCompas(u, v, run, sig, dt) {
  const st = u.st, w = u.w, L = -(u.legs.L.th[0] + u.legs.L.sh[0]), per = (st.amp / .46) ** .45, rp = (st.ramp / .82) ** .4;
  const an = L * (.98 + .36 * Math.min(v, 2.6)) * per * (1 - sig * .16), co = L * (1.35 + .37 * Math.min(v, 5.5)) * rp, C = an + (co - an) * run, D = (clamp(.63 - .045 * (v - 1.3), .55, .66) + sig * .03) * (1 - run) + clamp(.44 - .025 * (v - 3), .33, .46) * run;
  return { C, D, a: D * C / 2 * (.96 - .05 * run), alto: (.075 + .012 * v) * (1 - run) * (1 + sig * .35) + (.24 + .02 * v) * run, k: .92 - .42 * run, L };
}
// Resorte de segundo orden: arranca y frena con suavidad y conserva el impulso. w: viveza, z: freno
function muelle(m, x, w, z, dt) { for (let n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; n--;) { m[1] += (w * w * (x - m[0]) - 2 * z * w * m[1]) * h; m[0] += m[1] * h; } return m[0]; }
// Curva que pasa por las posturas clave sin pararse en cada una; donde la pose se mantiene o cambia de sentido, la velocidad es cero
function curva(K, i, val, x) {
  const n = K.length, t = j => K[clamp(j, 0, n - 1)][0], p = j => val(clamp(j, 0, n - 1)), d = j => t(j + 1) === t(j) ? 0 : (p(j + 1) - p(j)) / (t(j + 1) - t(j)), m = j => { if (j <= 0 || j >= n - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = t(i) - t(i - 1); if (h <= 0) return p(i); const s = clamp((x - t(i - 1)) / h, 0, 1), s2 = s * s, s3 = s2 * s; return p(i - 1) * (2 * s3 - 3 * s2 + 1) + p(i) * (3 * s2 - 2 * s3) + (m(i - 1) * (s3 - 2 * s2 + s) + m(i) * (s3 - s2)) * h;
}
