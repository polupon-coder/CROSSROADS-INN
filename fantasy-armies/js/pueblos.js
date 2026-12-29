// Edificios de los pueblos de cada raza, modelados por código (low-poly facetado, color por vértice).
// La entrada mira a +z. En los que echan humo, la boca de la chimenea (o la llama) es el punto más alto.
import { PROCEDURALES } from './activos.js';
import { Casa, PIEDRA, PIEDRA_OSC } from './casas.js';

const PI = Math.PI, TAU = Math.PI * 2;
const MAD = [0.3, 0.18, 0.1], MAD_C = [0.44, 0.29, 0.16], MAD_GRIS = [0.34, 0.28, 0.22], HUECO = [0.06, 0.05, 0.05];
// PLANOS: cómo se construye cada edificio, para poder levantarlo con otra clase de Casa (las ruinas por raza)
export const PLANOS = {};
const def = (clave, sem, f) => { PLANOS[clave] = [sem, f]; PROCEDURALES[clave] = () => { const c = new Casa(sem); f(c, c.r); return c.partes(); }; };
// puerta en +z de una pared curva o recta
function puertaArco(c, x, z, w, h, madera = MAD_C, marco = PIEDRA, n = 5) {
  c.caja(w, h, 0.2, x, h / 2, z, madera, { varia: 0.06 });
  for (let k = 0; k <= n; k++) { const a = PI - k / n * PI; c.caja(0.3, 0.36, 0.3, x + Math.cos(a) * (w / 2 + 0.12), h + Math.sin(a) * w * 0.32, z + 0.05, marco, { rz: a - PI / 2, tor: 0.04 }); }
  for (const l of [-1, 1]) c.caja(0.28, h, 0.3, x + l * (w / 2 + 0.14), h / 2, z + 0.05, marco, { tor: 0.04 });
}

// ======================= HUMANOS =======================
// Molino de viento: torre de piedra troncocónica, capuchón de paja y cuatro aspas de celosía
def('molino_humano', 601, (c, r) => {
  const n = 8;
  for (let k = 0; k < 9; k++) { const y = k * 0.95, ra = 2.6 - k * 0.12; c.prisma(n, ra - 0.12, ra, 0.95, 0, y + 0.47, 0, k % 2 ? [0.78, 0.72, 0.6] : [0.72, 0.66, 0.55], { ry: k * 0.2, tor: 0.06, varia: 0.14 }); }
  c.prisma(n, 0.4, 1.85, 2.6, 0, 8.55 + 1.3, 0, [0.72, 0.58, 0.3], { ry: 0.2, tor: 0.08, varia: 0.2 }); // capuchón de paja
  c.prisma(n, 1.95, 2.0, 0.3, 0, 8.6, 0, [0.6, 0.47, 0.24], { ry: 0.2 });
  puertaArco(c, 0, 2.55, 1.1, 1.9);
  for (const y of [3.6, 6.2]) c.caja(0.6, 0.8, 0.3, 0, y, 2.6 - y * 0.12, HUECO, { varia: 0 });
  // eje y aspas (en el frente, algo inclinadas hacia arriba)
  const ex = 0, ey = 8.2, ez = 2.4;
  c.prisma(6, 0.22, 0.22, 1.4, ex, ey, ez, MAD, { rx: PI / 2 - 0.12 });
  for (let k = 0; k < 4; k++) {
    const a = k * PI / 2 + 0.4, ca = Math.cos(a), sa = Math.sin(a);
    c.caja(0.24, 6.4, 0.18, ex + ca * 3.2, ey + sa * 3.2, ez + 0.6, MAD, { rz: a - PI / 2 });
    // celosía de la vela
    for (let t = 1; t <= 5; t++) { const d = t * 1.15; c.caja(1.3, 0.1, 0.08, ex + ca * d - sa * 0.62, ey + sa * d + ca * 0.62, ez + 0.66, MAD_C, { rz: a - PI / 2 + PI / 2 }); }
    c.caja(0.1, 5.4, 0.08, ex + ca * 3.5 - sa * 1.25, ey + sa * 3.5 + ca * 1.25, ez + 0.66, MAD_C, { rz: a - PI / 2 });
    c.caja(1.2, 4.6, 0.04, ex + ca * 3.7 - sa * 0.65, ey + sa * 3.7 + ca * 0.65, ez + 0.62, [0.86, 0.8, 0.66], { rz: a - PI / 2, varia: 0.05 });
  }
});
// Pozo con tejadillo
def('pozo_humano', 607, (c, r) => {
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; c.caja(0.6, 0.9, 0.4, Math.cos(a) * 1.05, 0.45, Math.sin(a) * 1.05, k % 3 ? PIEDRA : PIEDRA_OSC, { ry: -a + PI / 2, tor: 0.06, varia: 0.2 }); }
  c.prisma(10, 0.9, 0.9, 0.1, 0, 0.75, 0, [0.12, 0.22, 0.28], { varia: 0 });
  for (const l of [-1, 1]) c.caja(0.2, 2.4, 0.2, l * 1.1, 1.6, 0, MAD);
  c.caja(2.4, 0.16, 0.16, 0, 2.2, 0, MAD_C); c.prisma(8, 0.18, 0.18, 1.2, 0, 2.2, 0, MAD_C, { rz: PI / 2 });
  c.tejado(2.9, 0.95, 2.62, 3.42, [0.52, 0.22, 0.12]); // tejadillo de tejas
  c.aro(1.12, 0.06, 0, 0.88, 0, PIEDRA_OSC, { rx: PI / 2, n: 10 }); c.caja(0.08, 0.9, 0.08, 0.2, 1.75, 0, [0.3, 0.3, 0.3]); // brocal y cuerda
  c.caja(0.4, 0.4, 0.4, 0.2, 1.4, 0, MAD_C);
});
// Granero: tablas rojas con tapajuntas, remates blancos, cubierta holandesa (dos pendientes por faldón) de tejas de
// madera, hastiales macizos, portón doble con cruces, puerta del pajar con su viga y linterna de ventilación con veleta
def('granero_humano', 613, (c, r) => {
  const W = 7, D = 5.5, E = 4.1, ROJO = [0.5, 0.17, 0.11], ROJO_O = [0.36, 0.12, 0.08], BLANCO = [0.86, 0.82, 0.72], TEJA = [0.42, 0.31, 0.22];
  const cara = (a, b, d, rgb) => { c.tri(a, b, d, rgb); c.tri(a, d, b, rgb); }; // triángulo visible por las dos caras
  // perfil de la cubierta (z ≥ 0): alero, quiebro y cumbrera
  const AL = [D / 2 + 0.5, E - 0.3], QU = [1.75, E + 1.5], CU = [0, E + 2.4];
  const yTecho = z => z >= QU[0] ? AL[1] + (AL[0] - z) / (AL[0] - QU[0]) * (QU[1] - AL[1]) : QU[1] + (QU[0] - z) / QU[0] * (CU[1] - QU[1]);
  // zócalo de piedra
  c.caja(W + 0.3, 0.5, D + 0.3, 0, 0.25, 0, PIEDRA_OSC, { tor: 0.05 });
  c.piedras(-W / 2 - 0.1, W / 2 + 0.1, 0, 0.5, D / 2 + 0.1, true, 1, 0.3); c.piedras(-W / 2 - 0.1, W / 2 + 0.1, 0, 0.5, -D / 2 - 0.1, true, -1, 0.3);
  c.piedras(-D / 2, D / 2, 0, 0.5, W / 2 + 0.1, false, 1, 0.3); c.piedras(-D / 2, D / 2, 0, 0.5, -W / 2 - 0.1, false, -1, 0.3);
  c.caja(W - 0.1, E - 0.5, D - 0.1, 0, 0.5 + (E - 0.5) / 2, 0, ROJO_O, { varia: 0 }); // núcleo
  // tablas verticales con tapajuntas en los muros largos (±z); hueco del portón en +z
  for (const sz of [-1, 1]) for (let u = -W / 2 + 0.32; u < W / 2 - 0.1; u += 0.5) {
    if (sz > 0 && Math.abs(u) < 1.45) continue;
    c.caja(0.46, E - 0.55, 0.1, u, 0.5 + (E - 0.55) / 2, sz * (D / 2 + 0.02), ROJO, { varia: 0.16, tor: 0.02 });
    c.caja(0.07, E - 0.6, 0.06, u + 0.25, 0.5 + (E - 0.6) / 2, sz * (D / 2 + 0.09), ROJO_O, { varia: 0.1 });
  }
  // hastiales (±x): tablas hasta el perfil de la cubierta, relleno macizo detrás
  for (const sx of [-1, 1]) {
    const x = sx * (W / 2 + 0.02);
    for (let u = -D / 2 + 0.28; u < D / 2; u += 0.5) {
      const top = Math.min(yTecho(Math.abs(u) + 0.25), yTecho(Math.abs(u) - 0.25)) - 0.08;
      c.caja(0.1, top - 0.5, 0.46, x, 0.5 + (top - 0.5) / 2, u, ROJO, { varia: 0.16, tor: 0.02 });
      if (u + 0.25 < D / 2) c.caja(0.06, top - 0.55, 0.07, x + sx * 0.07, 0.5 + (top - 0.55) / 2, u + 0.25, ROJO_O, { varia: 0.1 });
    }
    const xi = sx * (W / 2 - 0.05), P = (z, y) => [xi, y, z];
    cara(P(-D / 2, E - 0.05), P(D / 2, E - 0.05), P(QU[0], yTecho(QU[0])), ROJO_O); cara(P(-D / 2, E - 0.05), P(QU[0], yTecho(QU[0])), P(-QU[0], yTecho(QU[0])), ROJO_O);
    cara(P(-QU[0], yTecho(QU[0])), P(QU[0], yTecho(QU[0])), P(0, CU[1]), ROJO_O);
    // tablas de remate blancas siguiendo el perfil, y puerta del pajar con su viga y polea
    const xb = sx * (W / 2 + 0.45);
    for (const sz of [-1, 1]) { c.palo([xb, AL[1] - 0.1, sz * AL[0]], [xb, QU[1] - 0.1, sz * QU[0]], 0.16, BLANCO, { varia: 0.06 }); c.palo([xb, QU[1] - 0.1, sz * QU[0]], [xb, CU[1] - 0.06, 0], 0.16, BLANCO, { varia: 0.06 }); }
    c.caja(0.08, 1.3, 1.1, x + sx * 0.06, E + 0.6, 0, HUECO, { varia: 0 });
    c.caja(0.12, 0.14, 1.4, x + sx * 0.1, E + 1.3, 0, BLANCO); c.caja(0.12, 0.14, 1.4, x + sx * 0.1, E - 0.1, 0, BLANCO);
    for (const l of [-1, 1]) c.caja(0.12, 1.4, 0.14, x + sx * 0.1, E + 0.6, l * 0.62, BLANCO);
    c.caja(1.6, 0.2, 0.2, sx * (W / 2 + 0.7), E + 2.0, 0, MAD); c.caja(0.04, 1.3, 0.04, sx * (W / 2 + 1.35), E + 1.25, 0, [0.62, 0.55, 0.4], { varia: 0 });
    c.prisma(6, 0.1, 0.1, 0.1, sx * (W / 2 + 1.35), E + 1.88, 0, MAD_C, { rx: PI / 2 });
    // ventanita en la planta baja
    c.caja(0.08, 0.7, 0.8, x + sx * 0.05, 2.4, 1.2 * sx, HUECO, { varia: 0 }); c.caja(0.12, 0.1, 1.0, x + sx * 0.1, 2.0, 1.2 * sx, BLANCO); c.caja(0.12, 0.1, 1.0, x + sx * 0.1, 2.8, 1.2 * sx, BLANCO);
  }
  // remates blancos: esquineras y cornisa bajo el alero
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.caja(0.24, E - 0.5, 0.24, sx * (W / 2 + 0.04), 0.5 + (E - 0.5) / 2, sz * (D / 2 + 0.04), BLANCO, { varia: 0.06 });
  for (const sz of [-1, 1]) c.caja(W + 0.3, 0.16, 0.16, 0, E - 0.1, sz * (D / 2 + 0.1), BLANCO, { varia: 0.06 });
  // cubierta: cuatro faldones de tejas de madera en hiladas alternas
  const L = W + 0.9;
  const faldon = (A, B, sz) => {
    const lado = Math.hypot(A[0] - B[0], B[1] - A[1]), ang = Math.atan2(B[1] - A[1], A[0] - B[0]), filas = Math.max(2, Math.round(lado / 0.42));
    const a = [-L / 2, B[1] - 0.04, sz * B[0]], b = [L / 2, B[1] - 0.04, sz * B[0]], cc = [L / 2, A[1] - 0.04, sz * A[0]], d = [-L / 2, A[1] - 0.04, sz * A[0]];
    cara(a, b, cc, TEJA.map(v => v * 0.6)); cara(a, cc, d, TEJA.map(v => v * 0.6));
    for (let f = 0; f < filas; f++) {
      const t = (f + 0.5) / filas, z = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t + 0.06;
      let u = -L / 2 + (f % 2 ? 0.22 : 0);
      while (u < L / 2) {
        const w = 0.4 + r() * 0.14, ca = Math.max(u, -L / 2), cb = Math.min(u + w, L / 2);
        if (cb - ca > 0.12) { const k = 0.8 + r() * 0.32; c.caja(cb - ca - 0.04, 0.07, lado / filas * 1.3, (ca + cb) / 2, y, sz * z, [TEJA[0] * k, TEJA[1] * k, TEJA[2] * k * (0.9 + r() * 0.2)], { ry: (r() - 0.5) * 0.06, rx: sz * (ang - 0.1 - r() * 0.06), varia: 0.1, tor: 0.03 }); }
        u += w;
      }
    }
  };
  for (const sz of [-1, 1]) { faldon(AL, QU, sz); faldon(QU, CU, sz); c.caja(L, 0.14, 0.2, 0, QU[1] + 0.06, sz * QU[0], MAD, { varia: 0.08 }); }
  c.caja(L + 0.1, 0.22, 0.5, 0, CU[1] + 0.12, 0, MAD); // cumbrera
  // linterna de ventilación con lamas, tejadillo y veleta
  c.caja(1.0, 0.9, 1.0, 0, CU[1] + 0.6, 0, BLANCO, { varia: 0.05 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { c.caja(0.75, 0.08, 0.06, 0, CU[1] + 0.4 + k * 0.22, s * 0.52, HUECO, { varia: 0, rx: s * 0.4 }); c.caja(0.06, 0.08, 0.75, s * 0.52, CU[1] + 0.4 + k * 0.22, 0, HUECO, { varia: 0, rz: -s * 0.4 }); }
  c.prisma(4, 0.05, 0.98, 0.7, 0, CU[1] + 1.4, 0, TEJA, { ry: PI / 4, varia: 0.1 });
  c.caja(0.05, 0.9, 0.05, 0, CU[1] + 2.1, 0, [0.2, 0.2, 0.2], { varia: 0 }); c.caja(0.7, 0.05, 0.05, 0, CU[1] + 2.3, 0, [0.2, 0.2, 0.2], { varia: 0 });
  c.caja(0.35, 0.22, 0.03, 0.22, CU[1] + 2.45, 0, [0.2, 0.2, 0.2], { varia: 0, rz: 0.2 });
  // portón doble en +z: tablas, marco blanco, cruces de san Andrés y riel con tejadillo
  const zp = D / 2;
  c.caja(2.9, 3.0, 0.12, 0, 0.5 + 1.5, zp - 0.04, HUECO, { varia: 0 });
  for (const l of [-1, 1]) {
    for (let k = 0; k < 3; k++) c.caja(0.42, 2.9, 0.1, l * (0.24 + k * 0.45), 0.5 + 1.45, zp + 0.06, [0.46, 0.16, 0.1], { varia: 0.14, tor: 0.02 });
    const xc = l * 0.7;
    for (const s of [-1, 1]) c.palo([xc - s * 0.55, 0.7, zp + 0.13], [xc + s * 0.55, 3.2, zp + 0.13], 0.13, BLANCO, { varia: 0.05 });
    c.caja(1.38, 0.14, 0.1, xc, 0.6, zp + 0.14, BLANCO); c.caja(1.38, 0.14, 0.1, xc, 1.95, zp + 0.14, BLANCO); c.caja(1.38, 0.14, 0.1, xc, 3.3, zp + 0.14, BLANCO);
    c.caja(0.14, 2.86, 0.1, l * 1.38, 1.95, zp + 0.14, BLANCO); c.caja(0.1, 2.86, 0.1, l * 0.04, 1.95, zp + 0.14, BLANCO);
  }
  c.caja(3.4, 0.12, 0.16, 0, 3.55, zp + 0.14, [0.22, 0.22, 0.22], { varia: 0 });
  c.caja(3.6, 0.1, 0.55, 0, 3.82, zp + 0.3, TEJA, { rx: 0.35 });
  // ventanas en los muros largos
  for (const [u, sz] of [[-2.4, 1], [2.4, 1], [-1.6, -1], [1.6, -1]]) {
    c.caja(0.7, 0.7, 0.08, u, 2.5, sz * (D / 2 + 0.08), HUECO, { varia: 0 });
    c.caja(0.95, 0.1, 0.1, u, 2.1, sz * (D / 2 + 0.13), BLANCO); c.caja(0.95, 0.1, 0.1, u, 2.9, sz * (D / 2 + 0.13), BLANCO);
    for (const l of [-1, 1]) c.caja(0.1, 0.8, 0.1, u + l * 0.42, 2.5, sz * (D / 2 + 0.13), BLANCO);
    c.caja(0.06, 0.7, 0.06, u, 2.5, sz * (D / 2 + 0.13), BLANCO);
  }
  for (let k = 0; k < 3; k++) c.prisma(8, 0.55, 0.55, 0.9, -W / 2 - 1 + k * 0.4, 0.45 + (k === 2 ? 0.9 : 0), D / 2 + 1 - k * 1.1 + (k === 2 ? 1.1 : 0), [0.86, 0.7, 0.32], { rz: PI / 2, ry: k, varia: 0.1 }); // balas de heno
});
// Torre de vigía: piedra abajo, madera arriba, tejado de cono
def('torre_vigia_humana', 619, (c, r) => {
  for (let k = 0; k < 10; k++) c.prisma(4, 1.75, 1.8, 0.62, 0, k * 0.62 + 0.31, 0, k % 2 ? PIEDRA : PIEDRA_OSC, { ry: PI / 4, tor: 0.06, varia: 0.15 });
  puertaArco(c, 0, 1.3, 0.9, 1.6);
  c.caja(3.6, 0.3, 3.6, 0, 6.35, 0, MAD);
  for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) c.caja(0.22, 2.4, 0.22, x, 7.7, z, MAD);
  for (const s of [-1, 1]) { c.caja(3.4, 0.9, 0.1, 0, 6.95, s * 1.62, MAD_C, { varia: 0.15 }); c.caja(0.1, 0.9, 3.4, s * 1.62, 6.95, 0, MAD_C, { varia: 0.15 }); }
  c.prisma(4, 0.05, 3.0, 2.6, 0, 10.2, 0, [0.5, 0.2, 0.11], { ry: PI / 4, tor: 0.05, varia: 0.2 });
  c.caja(0.08, 1.2, 0.08, 0, 12.0, 0, MAD); c.caja(0.9, 0.5, 0.04, 0.45, 12.3, 0, [0.24, 0.38, 0.8], { varia: 0 });
});

// ======================= ELFOS =======================
const BLANCO = [0.86, 0.85, 0.8], BLANCO_S = [0.72, 0.72, 0.7], VIOLETA = [0.34, 0.24, 0.55], ORO = [0.85, 0.66, 0.26], HOJA = [0.42, 0.56, 0.3];
// Torre élfica: fuste octogonal blanco esbelto, balcones en anillo, aguja violeta con remate de oro
def('torre_elfa', 701, (c, r) => {
  c.prisma(8, 2.2, 2.6, 0.8, 0, 0.4, 0, BLANCO_S, { ry: PI / 8 });
  for (let k = 0; k < 7; k++) { const y = 0.8 + k * 1.5, ra = 1.6 - k * 0.07; c.prisma(8, ra - 0.07, ra, 1.5, 0, y + 0.75, 0, BLANCO, { ry: PI / 8, varia: 0.08 }); }
  for (let k = 1; k < 7; k++) c.aro(1.6 - k * 0.07 + 0.02, 0.06, 0, 0.8 + k * 1.5, 0, BLANCO_S, { rx: PI / 2, n: 8, varia: 0.04 });
  for (const y of [4.6, 9.4]) { c.prisma(8, 2.2, 1.6, 0.4, 0, y, 0, BLANCO_S, { ry: PI / 8 }); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + PI / 8; c.caja(0.12, 0.7, 0.12, Math.cos(a) * 2.05, y + 0.55, Math.sin(a) * 2.05, ORO, { varia: 0.05 }); } c.aro(2.05, 0.07, 0, y + 0.9, 0, ORO, { rx: PI / 2, n: 8 }); }
  // ventanas ojivales
  for (let k = 0; k < 4; k++) for (const y of [3.0, 6.6, 8.2]) { const a = k / 4 * TAU + 0.3 + y; c.caja(0.4, 1.0, 0.2, Math.sin(a) * 1.45, y, Math.cos(a) * 1.45, [0.25, 0.3, 0.5], { ry: a, varia: 0 }); c.prisma(4, 0.01, 0.3, 0.4, Math.sin(a) * 1.46, y + 0.7, Math.cos(a) * 1.46, BLANCO_S, { ry: a + PI / 4 }); }
  puertaArco(c, 0, 1.55, 0.9, 2.0, [0.5, 0.36, 0.62], BLANCO_S);
  c.prisma(8, 1.4, 1.4, 0.5, 0, 11.6, 0, BLANCO_S, { ry: PI / 8 });
  c.prisma(8, 0.02, 1.75, 4.6, 0, 14.1, 0, VIOLETA, { ry: PI / 8, varia: 0.14 });
  c.prisma(6, 0.02, 0.18, 1.4, 0, 17.0, 0, ORO); c.bola(0.22, 0, 16.4, 0, ORO);
});
// Casa élfica: sala redonda blanca, cubierta de hojas superpuestas como pétalos, porche de columnas
def('casa_elfa', 709, (c, r) => {
  c.prisma(10, 3.4, 3.6, 0.5, 0, 0.25, 0, BLANCO_S, { ry: 0.3 });
  c.prisma(10, 3.0, 3.1, 3.2, 0, 2.1, 0, BLANCO, { ry: 0.3, varia: 0.06 });
  molduras(c, 3.08, [0.62, 1.15, 3.45]);
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.3 + PI / 10; if (Math.abs(Math.sin(a) - 1) < 0.2) continue; c.caja(0.5, 1.6, 0.2, Math.cos(a) * 3.0, 2.2, Math.sin(a) * 3.0, [0.25, 0.3, 0.5], { ry: -a + PI / 2, varia: 0 }); }
  c.prisma(10, 3.4, 3.2, 0.3, 0, 3.85, 0, ORO, { ry: 0.3 });
  // pétalos: tres coronas de hojas que se cierran hacia arriba
  for (let f = 0; f < 3; f++) for (let k = 0; k < 9; k++) {
    const a = k / 9 * TAU + f * 0.35, rr = 3.1 - f * 0.95, y = 4.6 + f * 1.3;
    c.caja(1.9 - f * 0.4, 0.12, 2.6, Math.cos(a) * rr, y, Math.sin(a) * rr, f % 2 ? [0.36, 0.5, 0.28] : HOJA, { ry: -a + PI / 2, rx: -0.75 - f * 0.12, varia: 0.18, tor: 0.08 });
  }
  c.prisma(6, 0.02, 0.4, 2.4, 0, 8.6, 0, ORO); c.bola(0.35, 0, 7.6, 0, VIOLETA);
  // porche frontal
  for (const l of [-1, 1]) c.prisma(6, 0.18, 0.2, 3.2, l * 1.1, 1.8, 3.8, BLANCO_S);
  c.caja(3.0, 0.25, 1.4, 0, 3.5, 3.6, BLANCO, {}); c.caja(2.8, 0.06, 1.3, 0, 3.66, 3.6, ORO, {});
  puertaArco(c, 0, 3.05, 1.0, 2.2, [0.5, 0.36, 0.62], BLANCO_S);
});
// Casa élfica de dos alturas: cuerpo redondo, planta alta retranqueada y cubierta cónica violeta con aguja de oro
const VIOLETA_C = [0.46, 0.34, 0.68], VIDRIO_E = [0.25, 0.3, 0.5];
// molduras: anillos finos de piedra a varias alturas de un fuste redondo (y uno de oro arriba)
function molduras(c, R, ys, x = 0, z = 0, n = 10, oro = -1) { ys.forEach((y, i) => c.aro(R + 0.04, i === oro ? 0.07 : 0.08, x, y, z, i === oro ? ORO : BLANCO_S, { rx: PI / 2, n, varia: 0.04 })); }
function conoVioleta(c, x, y, z, R, h, n = 8, aguja = true) {
  c.prisma(n, R * 0.55, R, h * 0.45, x, y + h * 0.225, z, VIOLETA, { ry: PI / n, varia: 0.12 });
  c.prisma(n, 0.02, R * 0.55, h * 0.55, x, y + h * 0.45 + h * 0.275, z, VIOLETA_C, { ry: PI / n, varia: 0.12 });
  c.aro(R * 0.98, 0.07, x, y + 0.05, z, ORO, { rx: PI / 2, n });
  if (aguja) { c.prisma(6, 0.02, 0.14, 1.1, x, y + h + 0.5, z, ORO); c.bola(0.18, x, y + h + 0.05, z, ORO); }
}
function ventanasE(c, R, y, n, x = 0, z = 0, salto = PI / 2) {
  for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.4; if (Math.abs(((a - salto) % TAU + TAU) % TAU) < 0.45) continue; c.caja(0.42, 1.0, 0.16, x + Math.sin(a) * R, y, z + Math.cos(a) * R, VIDRIO_E, { ry: a, varia: 0 });
    c.caja(0.62, 0.08, 0.26, x + Math.sin(a) * (R + 0.06), y - 0.55, z + Math.cos(a) * (R + 0.06), ORO, { ry: a, varia: 0.05 }); // alféizar
    for (const l of [-1, 1]) c.caja(0.08, 1.0, 0.1, x + Math.sin(a) * (R + 0.05) + Math.cos(a) * l * 0.25, y, z + Math.cos(a) * (R + 0.05) - Math.sin(a) * l * 0.25, BLANCO_S, { ry: a }); // jambas
    c.prisma(4, 0.01, 0.3, 0.36, x + Math.sin(a) * (R + 0.01), y + 0.68, z + Math.cos(a) * (R + 0.01), BLANCO_S, { ry: a + PI / 4 }); }
}
def('casa_elfa_02', 711, (c, r) => {
  c.prisma(10, 3.0, 3.2, 0.5, 0, 0.25, 0, BLANCO_S, { ry: 0.3 });
  c.prisma(10, 2.6, 2.7, 3.0, 0, 2.0, 0, BLANCO, { ry: 0.3, varia: 0.06 });
  c.prisma(10, 3.0, 2.7, 0.35, 0, 3.6, 0, BLANCO_S, { ry: 0.3 }); // balcón
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; c.caja(0.1, 0.6, 0.1, Math.cos(a) * 2.9, 4.05, Math.sin(a) * 2.9, ORO, { varia: 0 }); }
  c.prisma(10, 1.9, 2.0, 2.4, 0, 4.95, 0, BLANCO, { ry: 0.3, varia: 0.06 });
  molduras(c, 2.68, [0.62, 1.2]); molduras(c, 1.96, [4.0, 6.05], 0, 0, 10, 1);
  ventanasE(c, 2.7, 2.2, 8); ventanasE(c, 2.0, 5.0, 6, 0, 0, -9);
  conoVioleta(c, 0, 6.15, 0, 2.5, 4.2, 10);
  puertaArco(c, 0, 2.75, 0.95, 2.1, [0.5, 0.36, 0.62], BLANCO_S);
});
// Sala élfica alargada: muros blancos con contrafuertes, cubierta violeta a dos aguas muy inclinada y torrecillas en las esquinas
def('casa_elfa_03', 713, (c, r) => {
  const L = 7.6, A = 4.4, hm = 3.2;
  c.caja(L + 0.6, 0.5, A + 0.6, 0, 0.25, 0, BLANCO_S);
  c.caja(L, hm, A, 0, 0.5 + hm / 2, 0, BLANCO, { varia: 0.05 });
  c.caja(L + 0.24, 0.2, A + 0.24, 0, 0.5 + hm - 0.1, 0, BLANCO_S); c.caja(L + 0.12, 0.1, A + 0.12, 0, 1.25, 0, BLANCO_S); // cornisa e imposta
  for (const sx of [-1, 1]) for (const x of [-1.2, 1.2]) { c.caja(0.4, hm - 0.3, 0.36, x, 0.5 + (hm - 0.3) / 2, sx * (A / 2 + 0.16), BLANCO_S, { varia: 0.06 }); c.prisma(4, 0.02, 0.3, 0.5, x, hm + 0.55, sx * (A / 2 + 0.16), ORO, { ry: PI / 4 }); } // contrafuertes con pináculo
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const x = (k - 1) * 2.4; c.caja(0.5, 1.4, 0.14, x, 2.2, sx * (A / 2 + 0.02), VIDRIO_E, { varia: 0 }); c.prisma(4, 0.01, 0.36, 0.45, x, 3.1, sx * (A / 2 + 0.03), BLANCO_S, { ry: PI / 4 }); }
  const y0 = 0.5 + hm, hr = 3.6, ang = Math.atan2(hr, A / 2 + 0.5), lado = Math.hypot(hr, A / 2 + 0.5);
  c.tejado(L + 0.8, A / 2 + 0.5, y0, y0 + hr, VIOLETA_C); // cubierta de tejas violetas
  for (const ex of [-1, 1]) { const x = ex * L / 2; c.tri([x, y0, -A / 2], [x, y0, A / 2], [x, y0 + hr - 0.2, 0], BLANCO); c.tri([x, y0, A / 2], [x, y0, -A / 2], [x, y0 + hr - 0.2, 0], BLANCO); }
  c.caja(L + 1.0, 0.14, 0.2, 0, y0 + hr + 0.05, 0, ORO);
  for (const ex of [-1, 1]) for (const ez of [-1, 1]) { const x = ex * (L / 2 + 0.2), z = ez * (A / 2 + 0.2); c.prisma(8, 0.55, 0.6, hm + 1.4, x, (hm + 1.4) / 2 + 0.3, z, BLANCO_S, { ry: PI / 8 }); conoVioleta(c, x, hm + 1.7, z, 0.75, 2.4, 8); }
  puertaArco(c, 0, A / 2 + 0.05, 1.1, 2.3, [0.5, 0.36, 0.62], BLANCO_S);
});
// Casa élfica de dos torres: cuerpo central con cúpula violeta y dos torres finas a los lados
def('casa_elfa_04', 715, (c, r) => {
  c.prisma(10, 3.0, 3.2, 0.5, 0, 0.25, 0, BLANCO_S);
  c.prisma(10, 2.6, 2.7, 3.6, 0, 2.3, 0, BLANCO, { varia: 0.06 });
  molduras(c, 2.68, [0.62, 1.25, 3.9], 0, 0, 10, 2);
  ventanasE(c, 2.6, 2.4, 8);
  for (let f = 0; f < 4; f++) { const a0 = f / 4 * PI / 2, a1 = (f + 1) / 4 * PI / 2; c.prisma(10, 2.8 * Math.cos(a1) + 0.02, 2.8 * Math.cos(a0), 2.4 * (Math.sin(a1) - Math.sin(a0)), 0, 4.1 + 2.4 * (Math.sin(a0) + Math.sin(a1)) / 2, 0, f % 2 ? VIOLETA_C : VIOLETA, { varia: 0.1 }); }
  c.aro(2.75, 0.08, 0, 4.12, 0, ORO, { rx: PI / 2, n: 10 }); c.prisma(6, 0.02, 0.16, 1.4, 0, 7.2, 0, ORO); c.bola(0.22, 0, 6.6, 0, ORO);
  for (const l of [-1, 1]) { const x = l * 3.4; c.prisma(8, 0.85, 0.95, 7.2, x, 3.6, -0.4, BLANCO, { ry: PI / 8, varia: 0.05 }); c.prisma(8, 1.15, 0.9, 0.3, x, 7.3, -0.4, BLANCO_S, { ry: PI / 8 }); ventanasE(c, 0.9, 5.6, 4, x, -0.4); conoVioleta(c, x, 7.45, -0.4, 1.15, 3.4, 8); }
  puertaArco(c, 0, 2.65, 1.0, 2.2, [0.5, 0.36, 0.62], BLANCO_S);
});
// Arco élfico (puerta ceremonial; se puede pasar por debajo)
def('arco_elfo', 717, (c, r) => {
  for (const l of [-1, 1]) { c.prisma(8, 0.35, 0.45, 6.2, l * 3, 3.1, 0, BLANCO, { ry: PI / 8 }); c.prisma(8, 0.6, 0.6, 0.4, l * 3, 0.2, 0, BLANCO_S); c.bola(0.4, l * 3, 6.4, 0, ORO); }
  for (let k = 0; k <= 12; k++) { const t = k / 12, a = PI - t * PI, x = Math.cos(a) * 3, y = 6.2 + Math.sin(a) * 1.6; c.caja(0.65, 0.35, 0.45, x, y, 0, k % 4 === 0 ? ORO : BLANCO, { rz: Math.atan2(Math.cos(a) * 1.6, -Math.sin(a) * 3), varia: 0.05 }); }
  for (let k = 0; k < 10; k++) c.bola(0.3 + r() * 0.2, (r() - 0.5) * 6, 6.6 + r() * 1.4, (r() - 0.5) * 0.6, HOJA, { varia: 0.2 }); // enredadera
});
// Fuente élfica con estanque
def('fuente_elfa', 723, (c, r) => {
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; c.caja(1.1, 0.6, 0.4, Math.cos(a) * 3, 0.3, Math.sin(a) * 3, BLANCO_S, { ry: -a + PI / 2, varia: 0.08 }); }
  c.prisma(12, 2.85, 2.85, 0.1, 0, 0.45, 0, [0.25, 0.48, 0.62], { varia: 0.1 });
  c.prisma(8, 0.4, 0.6, 2.4, 0, 1.4, 0, BLANCO); c.prisma(8, 1.3, 0.5, 0.4, 0, 2.7, 0, BLANCO_S); c.prisma(8, 1.15, 1.15, 0.06, 0, 2.92, 0, [0.35, 0.6, 0.75]);
  c.prisma(6, 0.15, 0.25, 1.2, 0, 3.5, 0, BLANCO); c.bola(0.32, 0, 4.2, 0, ORO);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.caja(0.08, 1.0, 0.08, Math.cos(a) * 1.4, 2.4, Math.sin(a) * 1.4, [0.6, 0.8, 0.9], { rz: Math.cos(a) * 0.5, rx: -Math.sin(a) * 0.5, varia: 0 }); }
});

// ======================= ENANOS =======================
const PIZ = [0.24, 0.26, 0.3], PIZ_C = [0.32, 0.34, 0.38], GRANITO = [0.46, 0.44, 0.42], GRANITO_O = [0.33, 0.31, 0.3], BRONCE = [0.62, 0.42, 0.18], FUEGO = [1.0, 0.5, 0.12];
function sillares(c, W, D, h, sx = 0, sz = 0) { // muros de sillares grandes
  for (let y = 0, f = 0; y < h - 0.05; y += 0.7, f++) {
    for (let u = -W / 2 + (f % 2) * 0.5; u < W / 2; u += 1.0) { const a = Math.max(u, -W / 2), b = Math.min(u + 1.0, W / 2); if (b - a < 0.2) continue; for (const s of [-1, 1]) c.caja(b - a - 0.04, 0.66, 0.6, sx + (a + b) / 2, y + 0.35, sz + s * (D / 2 - 0.3), f % 3 ? GRANITO : GRANITO_O, { tor: 0.06, varia: 0.18 }); }
    for (let u = -D / 2 + 0.6 + (f % 2) * 0.5; u < D / 2 - 0.6; u += 1.0) { const a = Math.max(u, -D / 2 + 0.6), b = Math.min(u + 1.0, D / 2 - 0.6); if (b - a < 0.2) continue; for (const s of [-1, 1]) c.caja(0.6, 0.66, b - a - 0.04, sx + s * (W / 2 - 0.3), y + 0.35, sz + (a + b) / 2, f % 3 ? GRANITO : GRANITO_O, { tor: 0.06, varia: 0.18 }); }
  }
}
function losas(c, W, D, y0, alto, rot = 0) { // tejado bajo de losas de pizarra
  const s = D / 2 + 0.5, lado = Math.hypot(s, alto), ang = Math.atan2(alto, s);
  for (const sz of [-1, 1]) for (let f = 0; f < 4; f++) {
    const t = (f + 0.5) / 4, z = sz * s * (1 - t), y = y0 + alto * t + 0.1;
    for (let u = -W / 2 - 0.4 + (f % 2) * 0.45; u < W / 2 + 0.4; u += 0.9) c.caja(0.86, 0.2, lado / 4 * 1.3, u + 0.45, y, z, f % 2 ? PIZ : PIZ_C, { rx: sz * (ang - 0.06), varia: 0.2, tor: 0.06 });
  }
  // hastiales: hiladas que se estrechan siguiendo la pendiente, siempre por debajo de las losas (no las atraviesan)
  const n = 8;
  for (const sx of [-1, 1]) for (let k = 0; k < n; k++) {
    const yb = y0 + alto * k / n, ancho = Math.min(D - 0.4, 2 * (s * (1 - (k + 1) / n) - 0.25)); if (ancho < 0.3) break;
    c.caja(0.6, alto / n + 0.02, ancho, sx * (W / 2 - 0.3), yb + alto / n / 2, 0, GRANITO_O, { tor: 0.03 });
  }
  c.caja(W + 1, 0.35, 0.5, 0, y0 + alto + 0.15, 0, BRONCE, { varia: 0.08 });
}
function puertaRedonda(c, x, z, r0 = 1.1) {
  c.prisma(12, r0, r0, 0.22, x, r0, z, [0.38, 0.24, 0.12], { rx: PI / 2, varia: 0.08 });
  c.aro(r0 + 0.12, 0.14, x, r0, z + 0.12, BRONCE, { n: 12 });
  c.caja(r0 * 2.6, r0 * 1.0, 0.3, x, 0.4, z - 0.05, GRANITO_O, { varia: 0.1 });
  for (let k = 0; k < 3; k++) c.caja(0.28, 0.28, 0.06, x - 0.4 + k * 0.4, r0 + 0.2, z + 0.14, ORO, { rz: PI / 4, varia: 0 }); // runas
}
// Casa enana: baja y maciza, sillares, tejado de pizarra y chimenea gruesa
def('casa_enana', 801, (c, r) => {
  const W = 7, D = 6, h = 2.8;
  sillares(c, W, D, h); c.caja(W - 1, h, D - 1, 0, h / 2, 0, GRANITO_O, { varia: 0 });
  losas(c, W, D, h, 1.9);
  puertaRedonda(c, -1.0, D / 2 + 0.05);
  for (const x of [1.7]) { c.caja(0.9, 0.8, 0.2, x, 1.6, D / 2 + 0.02, [0.9, 0.62, 0.25], { varia: 0 }); c.caja(1.2, 0.2, 0.4, x, 1.1, D / 2 + 0.1, GRANITO_O); c.caja(1.2, 0.3, 0.4, x, 2.1, D / 2 + 0.1, GRANITO_O); }
  for (let k = 0; k < 9; k++) c.caja(1.3, 0.5, 1.2, 2.2, 2.4 + k * 0.5, -1.2, k % 2 ? GRANITO : GRANITO_O, { tor: 0.08 });
  c.caja(1.6, 0.3, 1.5, 2.2, 6.95, -1.2, PIZ); c.caja(0.6, 0.06, 0.6, 2.2, 6.75, -1.2, HUECO, { varia: 0 });
  for (const sx of [-1, 1]) c.caja(0.6, 0.5, 0.6, sx * 3.6, 0.25, D / 2 + 0.3, GRANITO_O, { tor: 0.1 });
});
// Forja: nave de piedra con hornada encendida y una chimenea enorme
def('forja_enana', 809, (c, r) => {
  const W = 9, D = 7, h = 3.6;
  sillares(c, W, D, h); c.caja(W - 1, h, D - 1, 0, h / 2, 0, GRANITO_O, { varia: 0 });
  losas(c, W, D, h, 2.2);
  // boca de la forja abierta al frente, con resplandor
  c.caja(2.6, 2.0, 0.3, 1.6, 1.0, D / 2 + 0.02, FUEGO, { varia: 0.2 });
  c.caja(3.4, 0.6, 0.7, 1.6, 2.3, D / 2 + 0.1, GRANITO_O, { tor: 0.05 }); for (const l of [-1, 1]) c.caja(0.5, 2.3, 0.7, 1.6 + l * 1.5, 1.15, D / 2 + 0.1, GRANITO_O, { tor: 0.05 });
  puertaRedonda(c, -2.4, D / 2 + 0.05, 1.0);
  // yunque y barril delante
  c.caja(1.0, 0.6, 0.5, 1.4, 0.3, D / 2 + 1.6, PIZ); c.caja(1.4, 0.35, 0.55, 1.4, 0.78, D / 2 + 1.6, [0.2, 0.2, 0.22]);
  c.prisma(8, 0.45, 0.45, 1.0, -0.6, 0.5, D / 2 + 1.7, MAD_C); c.aro(0.46, 0.05, -0.6, 0.75, D / 2 + 1.7, BRONCE, { rx: PI / 2, n: 8 });
  // chimenea troncocónica
  for (let k = 0; k < 14; k++) { const ra = 1.4 - k * 0.04; c.prisma(8, ra - 0.04, ra, 0.6, -2.6, 3.6 + k * 0.6 + 0.3, -1.4, k % 2 ? GRANITO : GRANITO_O, { ry: k * 0.3, tor: 0.07 }); }
  c.aro(1.0, 0.18, -2.6, 12.1, -1.4, BRONCE, { rx: PI / 2, n: 8 });
});
// Torre enana: cuadrada y achaparrada, almenas, estandarte
def('torre_enana', 817, (c, r) => {
  sillares(c, 5, 5, 8.4); c.caja(4, 8.4, 4, 0, 4.2, 0, GRANITO_O, { varia: 0 });
  c.caja(6, 0.5, 6, 0, 8.65, 0, GRANITO);
  for (let k = 0; k < 4; k++) for (let m = -1; m <= 1; m++) { const a = k * PI / 2, ca = Math.cos(a), sa = Math.sin(a); c.caja(1.1, 1.0, 0.6, ca * 2.7 - sa * m * 1.9, 9.4, sa * 2.7 + ca * m * 1.9, GRANITO, { ry: a, tor: 0.06 }); }
  puertaRedonda(c, 0, 2.55, 1.0);
  for (const y of [4.2, 6.6]) c.caja(0.45, 0.9, 0.2, 0, y, 2.52, [0.9, 0.62, 0.25], { varia: 0 });
  c.caja(0.12, 3.4, 0.12, 1.8, 10.4, 1.8, MAD); c.caja(1.4, 1.0, 0.05, 2.5, 11.4, 1.8, [0.46, 0.09, 0.16], { varia: 0 });
  c.caja(1.5, 0.12, 0.06, 2.55, 11.45, 1.84, ORO, { varia: 0 });
});

// ======================= ORCOS =======================
const PIEL = [0.27, 0.17, 0.09], PIEL_O = [0.19, 0.11, 0.06], BARRO = [0.36, 0.28, 0.2], HUESO = [0.86, 0.8, 0.66], ROJO_O = [0.55, 0.12, 0.08], TRONCO = [0.3, 0.22, 0.15];
// Choza orca: muro de barro y palos, techo cónico de pieles cosidas con colmillos
def('choza_orca', 901, (c, r) => {
  c.prisma(9, 2.9, 3.1, 2.4, 0, 1.2, 0, BARRO, { tor: 0.2, varia: 0.25 });
  for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; if (Math.abs(a - PI / 2) < 0.4) continue; c.prisma(5, 0.12, 0.16, 2.8, Math.cos(a) * 3.05, 1.3, Math.sin(a) * 3.05, TRONCO, { rz: (r() - 0.5) * 0.15, varia: 0.2 }); }
  // techo de pieles: paños triangulares de tonos distintos
  const n = 9;
  for (let k = 0; k < n; k++) { const a0 = k / n * TAU, a1 = (k + 1) / n * TAU, R = 3.9, y0 = 2.2, yc = 6.0;
    const tono = [PIEL, PIEL_O, [0.32, 0.22, 0.12]][k % 3];
    c.tri([Math.cos(a0) * R, y0 + (r() - 0.5) * 0.3, Math.sin(a0) * R], [0, yc, 0], [Math.cos(a1) * R, y0 + (r() - 0.5) * 0.3, Math.sin(a1) * R], tono);
    c.tri([Math.cos(a1) * R, y0, Math.sin(a1) * R], [0, yc, 0], [Math.cos(a0) * R, y0, Math.sin(a0) * R], PIEL_O);
  }
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 0.4; c.prisma(5, 0.05, 0.12, 2.2, Math.cos(a) * 0.3, 6.4, Math.sin(a) * 0.3, TRONCO, { rz: Math.cos(a) * 0.4, rx: -Math.sin(a) * 0.4 }); }
  for (let k = 0; k < n; k++) { const a = k / n * TAU; c.palo([Math.cos(a) * 4.0, 2.1, Math.sin(a) * 4.0], [Math.cos(a) * 0.3, 5.9, Math.sin(a) * 0.3], 0.13, TRONCO, { varia: 0.15 }); } // costillas sobre las costuras
  for (const y of [0.55, 1.45, 2.15]) c.aro(3.06 - y * 0.04, 0.08, 0, y, 0, y > 2 ? PIEL_O : TRONCO, { rx: PI / 2, n: 9, varia: 0.2 }); // zarzo
  for (const a of [0.9, 2.3]) { c.bola(0.28, Math.cos(a) * 3.25, 1.9, Math.sin(a) * 3.25, HUESO, { sy: 1.1 }); c.caja(0.2, 0.1, 0.05, Math.cos(a) * 3.5, 1.85, Math.sin(a) * 3.5, HUECO, { ry: -a + PI / 2, varia: 0 }); } // calaveras
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.2; c.prisma(5, 0.02, 0.16, 1.2, Math.cos(a) * 3.6, 2.6, Math.sin(a) * 3.6, HUESO, { rz: -Math.cos(a) * 1.0, rx: Math.sin(a) * 1.0, varia: 0.05 }); } // colmillos en el alero
  c.caja(1.4, 2.0, 0.3, 0, 1.0, 3.0, HUECO, { varia: 0 }); c.caja(1.8, 1.5, 0.08, 0.1, 1.5, 3.25, PIEL_O, { rz: 0.1 });
  c.bola(0.45, 0, 2.7, 3.3, HUESO, { sx: 1.1, sy: 0.9 }); for (const l of [-1, 1]) c.prisma(5, 0.02, 0.12, 0.9, l * 0.5, 3.1, 3.3, HUESO, { rz: -l * 0.8 });
});
// Torre orca: atalaya de troncos inclinados, plataforma con pinchos y techo de pieles
def('torre_orca', 909, (c, r) => {
  for (const [x, z] of [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]]) c.prisma(6, 0.2, 0.28, 9, x * 0.85, 4.5, z * 0.85, TRONCO, { rz: -x * 0.05, rx: z * 0.05, tor: 0.1 });
  for (const y of [2.2, 5.0]) for (const s of [-1, 1]) { c.caja(3.4, 0.2, 0.2, 0, y, s * 1.4, TRONCO, { rz: s * 0.6 }); c.caja(0.2, 0.2, 3.4, s * 1.4, y, 0, TRONCO, { rx: s * 0.6 }); }
  c.caja(4.6, 0.35, 4.6, 0, 7.6, 0, MAD_GRIS, { tor: 0.1 });
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, R = 2.3; c.prisma(5, 0.02, 0.14, 1.6, Math.cos(a) * R, 8.4, Math.sin(a) * R, TRONCO, { rz: -Math.cos(a) * 0.3, rx: Math.sin(a) * 0.3 }); }
  c.prisma(6, 0.05, 3.1, 2.2, 0, 10.7, 0, PIEL, { tor: 0.25, varia: 0.25 });
  c.caja(0.1, 2.6, 0.1, 0, 12.4, 0, TRONCO); c.caja(1.4, 1.0, 0.04, 0.7, 13.2, 0, ROJO_O, { rz: 0.05, varia: 0 });
  for (let k = 0; k < 7; k++) c.caja(1.0, 0.12, 0.3, 0, 0.8 + k * 1.0, 1.6, TRONCO, {}); // escalera
});
// Tótem orco: caras talladas apiladas, cuernos y pintura roja
def('totem_orco', 917, (c, r) => {
  c.prisma(6, 0.55, 0.65, 6, 0, 3, 0, TRONCO, { tor: 0.08 });
  for (let k = 0; k < 3; k++) { const y = 1.3 + k * 1.7; c.caja(1.4, 1.2, 1.3, 0, y, 0, [TRONCO, MAD_GRIS, PIEL_O][k], { tor: 0.12 });
    c.caja(0.9, 0.2, 0.1, 0, y + 0.25, 0.67, ROJO_O, { varia: 0 }); c.caja(0.8, 0.25, 0.1, 0, y - 0.35, 0.67, HUECO, { varia: 0 });
    for (const l of [-1, 1]) c.prisma(4, 0.01, 0.1, 0.45, l * 0.3, y - 0.2, 0.68, HUESO, { rx: 0.3 }); }
  for (const l of [-1, 1]) c.prisma(5, 0.02, 0.25, 2.2, l * 1.2, 6.4, 0, HUESO, { rz: -l * 0.9, tor: 0.05 });
  c.bola(0.6, 0, 6.3, 0.1, HUESO, { sy: 0.85 });
});
// Estacas: empalizada corta de troncos afilados
def('estacas_orcas', 923, (c, r) => {
  for (let k = 0; k < 9; k++) { const x = -4 + k, h = 3 + r() * 1.2; c.prisma(6, 0.25, 0.3, h, x, h / 2, (r() - 0.5) * 0.3, TRONCO, { rz: (r() - 0.5) * 0.12, tor: 0.08 }); c.prisma(6, 0.02, 0.25, 0.8, x, h + 0.4, 0, MAD_GRIS, {}); }
  for (const y of [1.0, 2.2]) c.caja(9, 0.2, 0.15, 0, y, 0.35, MAD_GRIS, { rz: (r() - 0.5) * 0.05 });
});

// ======================= GNOMOS =======================
const LADRILLO = [0.62, 0.36, 0.24], LAD_O = [0.48, 0.27, 0.18], COBRE = [0.72, 0.42, 0.2], VERDIN = [0.3, 0.55, 0.48], LATON = [0.82, 0.66, 0.3], VIDRIO = [0.55, 0.75, 0.8];
function engranaje(c, x, y, z, R, dientes, rgb, op = {}) {
  c.prisma(dientes, R * 0.85, R * 0.85, 0.25, x, y, z, rgb, { rx: PI / 2, ...op });
  for (let k = 0; k < dientes; k++) { const a = k / dientes * TAU; c.caja(0.26, R * 0.32, 0.24, x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92, z, rgb, { rz: a - PI / 2, varia: 0.08 }); }
  c.prisma(6, R * 0.22, R * 0.22, 0.4, x, y, z + 0.05, MAD, { rx: PI / 2 });
}
// Cúpula en cuatro anillos (y punta de cebolla si se pide)
function cupula(c, x, y, z, R, h, cols, punta = 0) {
  for (let f = 0; f < 4; f++) { const a0 = f / 4 * PI / 2, a1 = (f + 1) / 4 * PI / 2; c.prisma(12, R * Math.cos(a1) + 0.02, R * Math.cos(a0), h * (Math.sin(a1) - Math.sin(a0)), x, y + h * (Math.sin(a0) + Math.sin(a1)) / 2, z, cols[f % 2], { ry: 0.13, varia: 0.14 }); }
  if (punta) { c.prisma(8, 0.02, R * 0.28, punta, x, y + h + punta / 2 - 0.05, z, cols[0], { varia: 0.1 }); c.bola(0.16, x, y + h + punta, z, LATON); }
}
function cuerpo(c, x, z, R, y0, h, ventanas = 4) { // cilindro de ladrillo con ojos de buey
  for (let k = 0; k < Math.round(h / 0.5); k++) c.prisma(12, R, R, 0.5, x, y0 + k * 0.5 + 0.25, z, k % 2 ? LADRILLO : LAD_O, { ry: k * 0.13, tor: 0.04, varia: 0.12 });
  c.prisma(12, R + 0.22, R + 0.28, 0.28, x, y0 + Math.round(h / 0.5) * 0.5 + 0.05, z, LATON, { varia: 0.06 });
  for (let k = 0; k < ventanas; k++) { const a = k / ventanas * TAU + PI / 4, yv = y0 + h * 0.6; c.aro(0.38, 0.09, x + Math.sin(a) * R, yv, z + Math.cos(a) * R, LATON, { ry: a, n: 8 }); c.prisma(8, 0.32, 0.32, 0.1, x + Math.sin(a) * R, yv, z + Math.cos(a) * R, VIDRIO, { rx: PI / 2, ry: a, varia: 0 }); }
}
// Casa gnoma: cuerpo redondo de ladrillo, cúpula de cobre o verdín, ojos de buey y chimenea de tubo (lo más alto)
// o: { R, h, dh, cols, punta, piso: {R, h}, anexo: [x, z, R, h], puerta }
function gnoma(c, r, o) {
  c.contraste = 1.3; // casas gnomas: colores más marcados
  const R = o.R, h = o.h, cols = o.cols || [COBRE, VERDIN];
  cuerpo(c, 0, 0, R, 0, h);
  puertaArco(c, 0, R - 0.05, 1.0, Math.min(1.7, h - 0.5), o.puerta || [0.3, 0.45, 0.6], LAD_O);
  let top = Math.round(h / 0.5) * 0.5 + 0.2;
  if (o.piso) { // segundo cuerpo más estrecho con balconada
    c.prisma(12, R + 0.1, R + 0.1, 0.12, 0, top, 0, MAD_C); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; c.caja(0.07, 0.6, 0.07, Math.cos(a) * (R - 0.05), top + 0.35, Math.sin(a) * (R - 0.05), LATON, { varia: 0 }); }
    cuerpo(c, 0, 0, o.piso.R, top, o.piso.h, 3); top += Math.round(o.piso.h / 0.5) * 0.5 + 0.2;
    cupula(c, 0, top, 0, o.piso.R + 0.25, o.dh, cols, o.punta);
  } else cupula(c, 0, top, 0, R + 0.25, o.dh, cols, o.punta);
  let alto = top + o.dh + (o.punta || 0);
  if (o.anexo) { const [ax, az, ar, ah] = o.anexo; cuerpo(c, ax, az, ar, 0, ah, 2); const t2 = Math.round(ah / 0.5) * 0.5 + 0.2; cupula(c, ax, t2, az, ar + 0.2, ar * 0.8, [cols[1], cols[0]]); alto = Math.max(alto, t2 + ar * 0.8); }
  engranaje(c, -R * 0.62, Math.min(2.4, h * 0.75), R * 0.8, 0.6, 8, LATON, { ry: -0.6 });
  // chimenea: tubo de latón pegado a la pared trasera, por encima de todo
  const cx = R * 0.55, cz = -R * 0.78, H = alto + 1.1;
  c.prisma(8, 0.28, 0.28, H - 1, cx, 1 + (H - 1) / 2, cz, LATON, { varia: 0.08 }); c.aro(0.32, 0.08, cx, H * 0.55, cz, COBRE, { rx: PI / 2, n: 8 }); c.aro(0.32, 0.08, cx, H - 0.6, cz, COBRE, { rx: PI / 2, n: 8 });
  c.prisma(8, 0.48, 0.3, 0.45, cx, H + 0.2, cz, COBRE);
}
def('casa_gnoma', 1001, (c, r) => gnoma(c, r, { R: 2.6, h: 3, dh: 2.2 }));
def('casa_gnoma_02', 1003, (c, r) => gnoma(c, r, { R: 2.4, h: 2.5, dh: 1.5, piso: { R: 1.7, h: 1.5 }, punta: 0.8, cols: [VERDIN, COBRE], puerta: [0.55, 0.25, 0.18] }));
def('casa_gnoma_03', 1005, (c, r) => gnoma(c, r, { R: 3.1, h: 2.0, dh: 1.5, anexo: [-3.3, -0.8, 1.4, 1.5], cols: [COBRE, LATON], puerta: [0.32, 0.5, 0.36] }));
def('casa_gnoma_04', 1007, (c, r) => gnoma(c, r, { R: 1.7, h: 4.0, dh: 1.7, punta: 1.3, cols: [VERDIN, [0.24, 0.46, 0.42]], puerta: [0.6, 0.45, 0.2] }));
// Torre de engranajes: fuste delgado, ruedas dentadas y una hélice arriba
def('torre_engranaje', 1017, (c, r) => {
  c.prisma(8, 1.5, 1.8, 1.2, 0, 0.6, 0, LAD_O, { tor: 0.05 });
  for (let k = 0; k < 8; k++) c.prisma(8, 1.0 - k * 0.03, 1.05 - k * 0.03, 1.2, 0, 1.2 + k * 1.2 + 0.6, 0, k % 2 ? LADRILLO : LAD_O, { ry: k * 0.2, varia: 0.1 });
  for (const [y, R, z] of [[4.0, 1.1, 0.95], [6.4, 0.7, 0.9], [8.4, 0.9, -0.95]]) engranaje(c, 0, y, z, R, 10, LATON, z < 0 ? { ry: PI } : {});
  c.prisma(8, 1.6, 0.9, 0.6, 0, 11.0, 0, COBRE); c.prisma(8, 0.02, 1.5, 1.8, 0, 12.2, 0, VERDIN, { varia: 0.15 });
  c.prisma(6, 0.1, 0.1, 1.4, 0, 13.6, 0, LATON);
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; c.caja(2.2, 0.06, 0.45, Math.cos(a) * 1.1, 14.3, Math.sin(a) * 1.1, [0.85, 0.82, 0.74], { ry: -a, rx: 0.4, varia: 0.05 }); }
  puertaArco(c, 0, 1.6, 0.8, 1.5, [0.3, 0.45, 0.6], LAD_O);
});

// ======================= BESTIALES =======================
const CUERO = [0.45, 0.33, 0.2], CUERO_O = [0.33, 0.23, 0.15], PELO = [0.27, 0.21, 0.16], OCRE = [0.7, 0.42, 0.18];
// Tienda bestial: yurta de pieles con varas que asoman y cuernos sobre la entrada
def('tienda_bestial', 1101, (c, r) => {
  c.prisma(10, 3.0, 3.1, 2.0, 0, 1.0, 0, CUERO, { tor: 0.15, varia: 0.25 });
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.31; c.caja(0.1, 2.0, 0.6, Math.cos(a) * 3.08, 1.0, Math.sin(a) * 3.08, k % 2 ? OCRE : CUERO_O, { ry: -a, varia: 0.1 }); } // franjas pintadas
  c.prisma(10, 0.5, 3.5, 2.3, 0, 3.1, 0, PELO, { tor: 0.2, varia: 0.25 });
  for (const y of [0.35, 1.95]) c.aro(3.12, 0.06, 0, y, 0, [0.62, 0.52, 0.34], { rx: PI / 2, n: 10, varia: 0.1 }); // cuerdas
  c.aro(3.5, 0.16, 0, 1.98, 0, PELO, { rx: PI / 2, n: 10, varia: 0.25, tor: 0.06 }); // borde de pelo del techo
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.8; if (Math.abs(Math.sin(a) - 1) < 0.3) continue; const ca = Math.cos(a), sa = Math.sin(a);
    c.palo([ca * 3.45, 2.0, sa * 3.45], [ca * 4.9, 0.15, sa * 4.9], 0.04, [0.62, 0.52, 0.34], { varia: 0.05 }); c.palo([ca * 5.0, -0.2, sa * 5.0], [ca * 5.15, 0.5, sa * 5.15], 0.1, TRONCO); } // vientos y estacas
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; c.prisma(5, 0.06, 0.1, 2.0, Math.cos(a) * 0.4, 4.7, Math.sin(a) * 0.4, TRONCO, { rz: Math.cos(a) * 0.5, rx: -Math.sin(a) * 0.5 }); }
  c.caja(1.3, 1.8, 0.3, 0, 0.9, 3.0, HUECO, { varia: 0 });
  for (const l of [-1, 1]) { c.caja(0.9, 2.0, 0.08, l * 0.75, 1.0, 3.25, CUERO_O, { ry: l * 0.4 }); c.prisma(5, 0.02, 0.2, 1.4, l * 0.7, 2.8, 3.2, HUESO, { rz: -l * 1.0, rx: 0.3 }); }
  c.bola(0.4, 0, 2.5, 3.3, HUESO, { sy: 0.8 });
});
// Tótem bestial: poste con gran cráneo cornudo, plumas y cintas
def('totem_bestial', 1109, (c, r) => {
  c.prisma(6, 0.28, 0.36, 6.2, 0, 3.1, 0, TRONCO, { tor: 0.1 });
  c.bola(0.75, 0, 6.2, 0.2, HUESO, { sx: 0.9, sz: 1.2 }); c.caja(0.7, 0.4, 0.6, 0, 5.8, 0.75, HUESO);
  for (const l of [-1, 1]) { c.caja(0.2, 0.18, 0.1, l * 0.28, 6.3, 0.9, HUECO, { varia: 0 }); c.prisma(6, 0.03, 0.22, 1.6, l * 1.0, 6.9, 0.1, HUESO, { rz: -l * 0.9 }); c.prisma(6, 0.02, 0.14, 1.0, l * 1.7, 7.6, 0.1, HUESO, { rz: -l * 0.1 }); }
  for (let k = 0; k < 5; k++) c.caja(0.2, 1.0, 0.04, (r() - 0.5) * 0.7, 4.6 - r() * 0.6, 0.35, [OCRE, ROJO_O, [0.9, 0.9, 0.85]][k % 3], { rz: (r() - 0.5) * 0.5 });
  c.caja(1.8, 0.14, 0.14, 0, 4.0, 0, TRONCO); for (const l of [-1, 1]) c.prisma(5, 0.05, 0.1, 0.8, l * 0.9, 3.6, 0, PELO);
});
// Hoguera: círculo de piedras, troncos y llama facetada (la punta echa humo)
def('hoguera_bestial', 1117, (c, r) => {
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; c.bola(0.38, Math.cos(a) * 1.5, 0.22, Math.sin(a) * 1.5, k % 2 ? PIEDRA : PIEDRA_OSC, { sy: 0.7 }); }
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.prisma(6, 0.14, 0.16, 1.9, Math.cos(a) * 0.4, 0.5, Math.sin(a) * 0.4, TRONCO, { ry: -a, rz: PI / 2 - 0.5 }); }
  c.prisma(5, 0.02, 0.75, 1.6, 0, 1.1, 0, [1.0, 0.45, 0.1], { varia: 0.2 }); c.prisma(5, 0.02, 0.45, 1.5, 0.1, 1.5, 0.05, [1.0, 0.78, 0.25], { ry: 0.6, varia: 0.1 });
  for (const l of [-1, 1]) c.caja(0.12, 1.8, 0.12, l * 1.8, 0.9, 0, TRONCO); c.caja(3.8, 0.12, 0.12, 0, 1.75, 0, TRONCO);
});

// ======================= SILVANOS =======================
const CORTEZA = [0.34, 0.26, 0.18], CORTEZA_O = [0.24, 0.18, 0.13], MUSGO = [0.32, 0.46, 0.2], COPA = [0.3, 0.48, 0.22], SETA = [0.62, 0.2, 0.14], SETA_C = [0.92, 0.86, 0.72], LUZ = [0.95, 0.8, 0.4];
// Árbol hogar: tronco enorme y retorcido con raíces, puerta y ventanas, copa de poliedros
def('hogar_silvano', 1201, (c, r) => {
  for (let k = 0; k < 9; k++) { const y = k * 1.1, ra = 2.4 - k * 0.12 + (k < 2 ? 0.6 - k * 0.3 : 0); c.prisma(9, ra - 0.1, ra, 1.1, Math.sin(k * 0.7) * 0.25, y + 0.55, Math.cos(k * 0.5) * 0.2, k % 2 ? CORTEZA : CORTEZA_O, { ry: k * 0.35, tor: 0.25, varia: 0.2 }); }
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + 0.5; if (Math.abs(a % TAU - PI / 2) < 0.5) continue; c.prisma(5, 0.2, 0.6, 3.6, Math.cos(a) * 2.6, 0.6, Math.sin(a) * 2.6, CORTEZA_O, { ry: -a, rz: PI / 2 - 0.35, tor: 0.12 }); }
  // ramas y copa
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 0.2; c.prisma(5, 0.25, 0.5, 4.2, Math.cos(a) * 1.6, 10.8, Math.sin(a) * 1.6, CORTEZA, { ry: -a, rz: 0.9, tor: 0.1 }); }
  c.prisma(5, 0.05, 0.3, 6.6, 0, 13.3, 0, CORTEZA_O); // guía central (queda dentro de la copa) // núcleo de la copa: la copa visible es la de los árboles del bosque (se añade al cargar el modelo)
  // puerta en arco orgánico, ventanas redondas iluminadas y un farolillo
  c.caja(1.2, 2.0, 0.4, 0, 1.0, 2.55, [0.42, 0.3, 0.16]); c.aro(0.75, 0.16, 0, 1.9, 2.6, MUSGO, { n: 8 });
  for (const [a, y] of [[0.5, 4.6], [-0.7, 6.4], [2.4, 5.2]]) { c.prisma(8, 0.4, 0.4, 0.2, Math.sin(a) * 2.05, y, Math.cos(a) * 2.05, LUZ, { rx: PI / 2, ry: a, varia: 0 }); c.aro(0.45, 0.08, Math.sin(a) * 2.1, y, Math.cos(a) * 2.1, CORTEZA_O, { ry: a, n: 8 }); }
  c.caja(0.08, 0.8, 0.08, 1.3, 2.9, 2.7, CORTEZA_O); c.bola(0.22, 1.3, 2.4, 2.7, LUZ);
});
// Morada silvana (antes casa seta): un tronco vivo y hueco que se abre en dos estancias ovaladas a distinta altura,
// raíces que la sujetan al suelo, cubiertas de hojas largas que se curvan hacia arriba en punta, puerta ojival
// de madera clara, rendijas de luz y una enredadera en espiral; un farol cuelga de una rama.
const MADV = [0.4, 0.29, 0.19], MADV_C = [0.56, 0.42, 0.26], HOJA_S = [0.095, 0.19, 0.045], HOJA_O = [0.07, 0.15, 0.035], ORO_S = [0.86, 0.72, 0.34];
function copaHojas(c, r, x, y, z, R, alto, n, curva) { // corona de hojas alargadas alrededor de un eje: forman un tejado que se cierra en punta
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU + r() * 0.2, col = tono3(k % 2 ? HOJA_S : HOJA_O, 0.85 + r() * 0.3);
    c.bola(1, x + Math.sin(a) * R * 0.55, y + alto * 0.32, z + Math.cos(a) * R * 0.55, col, { sx: R * 0.42, sy: alto * 0.62, sz: 0.14, ry: a, rx: -0.62 - r() * 0.1 });
  }
  for (let k = 0; k < 4; k++) c.prisma(6, 0.02 + (3 - k) * 0.05 * R, 0.04 + (4 - k) * 0.05 * R, alto * 0.3, x + curva * k * k * 0.06, y + alto * (0.72 + k * 0.27), z, k === 3 ? ORO_S : HOJA_S, { rz: -curva * k * 0.18, varia: 0.1 }); // aguja curvada
}
def('casa_seta', 1209, (c, r) => {
  // raíces
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r() * 0.3, d = 2.2 + r() * 0.5; c.prisma(5, 0.1, 0.45, 2.8, Math.sin(a) * d, 0.75, Math.cos(a) * d, k % 2 ? CORTEZA : MADV, { ry: a, rx: 2.0 + r() * 0.2, tor: 0.12 }); }
  // tronco-estancia baja: ovalado, con nervios de madera viva
  c.prisma(9, 2.0, 2.35, 3.6, 0, 1.8, 0, MADV, { varia: 0.1, tor: 0.12 });
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + 0.2; c.prisma(5, 0.1, 0.2, 3.9, Math.sin(a) * 2.18, 1.95, Math.cos(a) * 2.18, CORTEZA, { ry: a, rx: -0.08, rz: 0.12, varia: 0.1 }); }
  c.aro(2.1, 0.16, 0, 3.55, 0, MADV_C, { rx: PI / 2, n: 12 });
  copaHojas(c, r, 0, 3.4, 0, 3.1, 2.6, 9, 0);
  // puerta ojival
  c.caja(1.0, 1.9, 0.3, 0, 1.0, 2.25, [0.2, 0.14, 0.09]);
  c.caja(0.7, 0.7, 0.3, 0, 2.05, 2.25, [0.2, 0.14, 0.09], { rz: PI / 4 });
  for (const l of [-1, 1]) { c.caja(0.2, 2.2, 0.3, l * 0.6, 1.1, 2.33, MADV_C); c.caja(0.2, 1.0, 0.3, l * 0.3, 2.55, 2.35, MADV_C, { rz: l * 0.75 }); }
  c.bola(0.16, 0, 3.0, 2.4, ORO_S);
  // rendijas de luz
  for (const [a, y, h] of [[1.2, 1.9, 1.3], [-1.3, 2.1, 1.0], [2.6, 1.8, 1.2], [-2.5, 2.0, 1.1]]) c.caja(0.34, h, 0.2, Math.sin(a) * 2.2, y, Math.cos(a) * 2.2, LUZ, { ry: a, varia: 0 });
  // enredadera en espiral
  for (let k = 0; k < 16; k++) { const a = k * 0.62 + 0.8, y = 0.5 + k * 0.2; c.bola(0.32, Math.sin(a) * 2.4, y, Math.cos(a) * 2.4, tono3(k % 3 ? HOJA_S : ORO_S, 0.9 + r() * 0.3), { sx: 0.5, sy: 1, sz: 0.25, ry: a, rz: 0.8 }); }
  // rama con farol
  c.prisma(5, 0.06, 0.16, 1.9, -2.95, 3.2, 0.9, CORTEZA, { rz: 1.4 }); c.caja(0.04, 0.6, 0.04, -3.85, 3.05, 0.9, CORTEZA_O); c.bola(0.26, -3.85, 2.65, 0.9, LUZ, { sy: 1.4 });
});
const tono3 = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
// Círculo de piedras: un anillo de trilitos gigantes (dos menhires y un dintel), algunos caídos, cubiertos de musgo
// y con runas que brillan; en el centro, un altar escalonado con una piedra de luz (no bloquea el paso)
const RUNA = [0.4, 0.95, 0.7];
def('circulo_silvano', 1217, (c, r) => {
  const R0 = 9, N = 6;
  for (let k = 0; k < N; k++) {
    const a = k / N * TAU + 0.26, ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca; // tangente al anillo
    const caido = k === 1 || k === 4, h = 6.2 + r() * 1.6, sep = 1.55;
    for (const lado of [-1, 1]) {
      const x = ca * R0 + tx * sep * lado, z = sa * R0 + tz * sep * lado;
      if (caido && lado === 1) { // menhir derribado, tumbado en el suelo y roto en dos
        c.caja(1.2, h * 0.55, 0.9, x + ca * 1.6, 0.5, z + sa * 1.6, PIEDRA, { ry: -a, rx: PI / 2 - 0.08, tor: 0.3, varia: 0.25 });
        c.caja(1.1, h * 0.35, 0.85, x + ca * 4.6 + tx * 0.6, 0.45, z + sa * 4.6 + tz * 0.6, PIEDRA_OSC, { ry: -a + 0.4, rx: PI / 2 + 0.1, tor: 0.3, varia: 0.25 });
        c.caja(1.2, 1.6, 0.9, x, 0.8, z, PIEDRA, { ry: -a, rz: 0.2, tor: 0.3, varia: 0.3 }); // muñón
        continue;
      }
      c.caja(1.3, h, 1.0, x, h / 2, z, k % 2 ? PIEDRA : PIEDRA_OSC, { ry: -a, rz: (r() - 0.5) * 0.06, tor: 0.25, varia: 0.18 });
      c.caja(1.5, 0.5, 1.2, x, 0.25, z, MUSGO, { ry: -a, tor: 0.2 }); // musgo al pie
      c.caja(0.35, 0.7, 0.08, x - ca * 0.68, h * 0.45, z - sa * 0.68, RUNA, { ry: -a + PI / 2, varia: 0 });
      c.caja(0.35, 0.4, 0.08, x - ca * 0.68, h * 0.62, z - sa * 0.68, RUNA, { ry: -a + PI / 2, varia: 0 });
    }
    if (!caido) { // dintel con musgo encima y enredaderas colgando
      const x = ca * R0, z = sa * R0;
      c.caja(sep * 2 + 2.2, 1.0, 1.25, x, h + 0.5, z, PIEDRA, { ry: -a + PI / 2, tor: 0.2, varia: 0.2 });
      c.caja(sep * 2 + 1.4, 0.3, 1.0, x, h + 1.12, z, MUSGO, { ry: -a + PI / 2, tor: 0.15, varia: 0.2 });
      for (let v = 0; v < 3; v++) { const o = (v - 1) * 1.1; c.caja(0.14, 1.4 + r() * 1.4, 0.14, x + tx * o - ca * 0.66, h - 0.6, z + tz * o - sa * 0.66, MUSGO, { varia: 0.1 }); }
    } else { // dintel caído, apoyado en el suelo
      c.caja(sep * 2 + 2, 1.0, 1.2, ca * (R0 + 2.4) + tx * 0.5, 0.6, sa * (R0 + 2.4) + tz * 0.5, PIEDRA_OSC, { ry: -a + PI / 2 + 0.35, rz: 0.12, tor: 0.25, varia: 0.2 });
    }
  }
  // altar escalonado en el centro con piedra de luz flotante
  c.prisma(8, 4.2, 4.6, 0.6, 0, 0.3, 0, PIEDRA_OSC, { tor: 0.2, varia: 0.12 });
  c.prisma(8, 3.0, 3.4, 0.6, 0, 0.9, 0, PIEDRA, { tor: 0.2, varia: 0.12, ry: 0.2 });
  c.prisma(8, 1.6, 2.0, 0.8, 0, 1.6, 0, PIEDRA_OSC, { tor: 0.2, varia: 0.12 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.caja(0.5, 0.08, 0.2, Math.cos(a) * 3.25, 1.22, Math.sin(a) * 3.25, RUNA, { ry: -a, varia: 0 }); }
  c.bola(0.75, 0, 3.4, 0, RUNA, { varia: 0.05 });
  for (let k = 0; k < 10; k++) { const a = r() * TAU, d = 4 + r() * 8; c.bola(0.6 + r() * 0.5, Math.cos(a) * d, 0.15, Math.sin(a) * d, MUSGO, { sy: 0.35 }); } // matas de musgo
});

// ======================= ÁRBOLES SIN HOJAS =======================
// Rama recursiva: tramo troncocónico en la dirección d y dos o tres ramas hijas
function ramaje(c, r, x, y, z, d, len, rad, nivel, col, abre = 0.6, sube = 0.25) {
  const L = Math.hypot(d[0], d[1], d[2]); d = d.map(v => v / L);
  const th = Math.acos(Math.max(-1, Math.min(1, d[1]))), ph = Math.atan2(d[0], d[2]);
  c.prisma(5, rad * 0.7, rad, len, x + d[0] * len / 2, y + d[1] * len / 2, z + d[2] * len / 2, col, { rx: th, ry: ph, varia: 0.16 });
  if (nivel <= 0) return;
  const ex = x + d[0] * len * 0.97, ey = y + d[1] * len * 0.97, ez = z + d[2] * len * 0.97, n = nivel >= 3 ? 3 : 2;
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU + r() * 1.4, ab = abre * (0.7 + r() * 0.6);
    ramaje(c, r, ex, ey, ez, [d[0] + Math.cos(a) * ab, d[1] + sube, d[2] + Math.sin(a) * ab], len * (0.72 + r() * 0.16), rad * 0.64, nivel - 1, col, abre, sube);
  }
}
function arbolSeco(c, r, o) {
  const col = o.col;
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + r(); c.prisma(5, 0.05, o.rad * 0.9, 1.4, Math.cos(a) * o.rad * 0.9, 0.25, Math.sin(a) * o.rad * 0.9, col, { ry: -a + PI / 2, rx: 1.2, varia: 0.2 }); } // raíces
  // tronco en dos tramos algo torcidos
  const d1 = [o.incl, 1, o.incl * 0.4], L1 = o.tronco * 0.55;
  ramaje(c, r, 0, 0, 0, d1, L1, o.rad, 0, col);
  const n1 = Math.hypot(...d1), p = [d1[0] / n1 * L1, d1[1] / n1 * L1, d1[2] / n1 * L1];
  ramaje(c, r, p[0], p[1], p[2], [-o.incl * 0.6, 1, o.incl * 0.3], o.tronco * 0.36, o.rad * 0.8, o.nivel, col, o.abre, o.sube);
}
def('seco_01', 1301, (c, r) => arbolSeco(c, r, { tronco: 4.2, rad: 0.42, incl: 0.12, nivel: 4, abre: 0.62, sube: 0.35, col: [0.3, 0.25, 0.2] }));
def('seco_02', 1303, (c, r) => arbolSeco(c, r, { tronco: 3.4, rad: 0.36, incl: 0.32, nivel: 3, abre: 0.75, sube: 0.15, col: [0.46, 0.41, 0.35] }));
def('seco_03', 1305, (c, r) => arbolSeco(c, r, { tronco: 3.6, rad: 0.4, incl: 0.08, nivel: 3, abre: 1.25, sube: -0.05, col: [0.27, 0.21, 0.16] })); // copa plana, como una acacia

// ======================= CRISTALES MORADOS =======================
const MORADO = [0.5, 0.2, 0.8], MORADO_C = [0.76, 0.5, 0.96], MORADO_O = [0.3, 0.1, 0.52], ROCA_N = [0.16, 0.15, 0.17];
function fragmento(c, x, z, h, rad, inc, ang, col) { // prisma hexagonal con punta, inclinado
  const d = [Math.sin(inc) * Math.sin(ang), Math.cos(inc), Math.sin(inc) * Math.cos(ang)], cu = h * 0.74, pu = h * 0.26;
  c.prisma(6, rad * 0.92, rad, cu, x + d[0] * cu / 2, d[1] * cu / 2 - 0.2, z + d[2] * cu / 2, col, { rx: inc, ry: ang, varia: 0.3 });
  c.prisma(6, 0.01, rad * 0.92, pu, x + d[0] * (cu + pu / 2), d[1] * (cu + pu / 2) - 0.2, z + d[2] * (cu + pu / 2), col.map(v => Math.min(1, v * 1.25)), { rx: inc, ry: ang, varia: 0.3 });
}
// Cristal con aspecto real: más oscuro y denso en la base y claro y traslúcido hacia las puntas, cada cara con su
// propio brillo interior, destellos del sol en las facetas, la luz que lo atraviesa por el lado contrario al sol
// y un filo claro en los contornos (fresnel)
function cristalReal(mat) {
  const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.roughness = 0.16; mat.metalness = 0.05;
  mat.onBeforeCompile = (sh, rd) => {
    if (prev) prev.call(mat, sh, rd);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCrY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrY = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCrY;')
      .replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb *= mix(0.5, 1.22, smoothstep(0.2, 3.8, vCrY)); // denso abajo, claro arriba`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 V = normalize(vViewPosition), N = normalize(normal);
  float fr = pow(1.0 - abs(dot(N, V)), 3.0);
  float h = fract(sin(dot(floor(N * 7.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453); // un brillo interior por cara
  float atr = 0.0;
#if NUM_DIR_LIGHTS > 0
  atr = clamp(-dot(N, directionalLights[0].direction), 0.0, 1.0); // la luz del sol que lo atraviesa
#endif
  vec3 lila = vec3(0.62, 0.3, 1.0), claro = vec3(0.92, 0.82, 1.0);
  float alto = smoothstep(0.3, 3.8, vCrY);
  totalEmissiveRadiance += lila * (0.1 + 0.32 * h * h) * (0.5 + 0.7 * alto) + lila * atr * 0.38 * (0.4 + alto) + claro * fr * 0.55; }`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= 2.6;');
  };
  mat.customProgramCacheKey = () => k0 + '|cristalReal1';
  mat.needsUpdate = true;
}
function racimo(sem, lista, base) {
  const roca = new Casa(sem), cr = new Casa(sem + 1), r = cr.r;
  for (let k = 0; k < base; k++) { const a = k / base * TAU; roca.bola(0.5 + r() * 0.4, Math.cos(a) * 0.8, 0.1, Math.sin(a) * 0.8, ROCA_N, { sy: 0.55, varia: 0.3 }); }
  for (const [x, z, h, rad, inc, ang] of lista) fragmento(cr, x, z, h, rad, inc, ang, [MORADO, MORADO_C, MORADO_O][Math.floor(r() * 3)]);
  const pc = cr.partes(); pc[0].mat.emissive.setRGB(0.32, 0.06, 0.55); pc[0].mat.emissiveIntensity = 0.55; pc[0].mat.roughness = 0.35;
  cristalReal(pc[0].mat);
  return [...roca.partes(), ...pc];
}
PROCEDURALES.cristal_morado = () => racimo(1401, [[0, 0, 4.2, 0.55, 0.08, 0], [0.7, 0.3, 2.8, 0.4, 0.45, 1.2], [-0.6, 0.4, 3.1, 0.42, 0.5, -1.0], [0.2, -0.7, 2.4, 0.36, 0.55, 3.0], [-0.4, -0.5, 1.6, 0.3, 0.7, 2.2], [0.9, -0.4, 1.3, 0.26, 0.8, 1.9]], 5);
PROCEDURALES.cristal_morado_02 = () => racimo(1403, [[0, 0, 7, 0.8, 0.12, 0.5], [0.9, 0.4, 2.6, 0.4, 0.6, 1.4], [-0.8, -0.3, 2.0, 0.34, 0.7, -1.8]], 6);
PROCEDURALES.cristal_morado_03 = () => racimo(1405, [[0, 0, 1.6, 0.3, 0.2, 0], [0.4, 0.2, 1.1, 0.24, 0.6, 1.3], [-0.35, 0.15, 0.9, 0.2, 0.7, -1.2]], 3);
