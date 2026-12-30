// Misión 3: las minas de Zorath. Draek y Nyra bajan a buscar a Malvek, el viejo boticario, que sabe cómo abrir el montacargas.
// Arriba (0): la boca, la gran sala del tajo, el laboratorio, la sala de máquinas y el muelle. Abajo (-2): la gruta de los cristales.
const M3 = {
  w: 70, h: 52, C: 0, den: () => true, lim: [0, 70, 0, 52], losa: [69, 51], pie: [68, 50],
  // El tajo: un pozo escalonado de cuatro vueltas, cruzado por un puente de madera. [x, y, radio x, radio y, vueltas, caída por vuelta]
  tajo: [21.5, 16.5, 8.2, 6.7, 4, 3.3], ang0: 2.5,
  dentroTajo: (x, y, k = 1) => { const [a, b, r, s] = M3.tajo; return ((x - a) / r) ** 2 + ((y - b) / s) ** 2 < k * k; },
  puente: (x, y) => y > 14 && y < 18 && M3.dentroTajo(x + .5, y + .5),
  sinBase: (x, y) => M3.dentroTajo(x + .5, y + .5, 1.02),
  bajo: (x, y) => x >= 1 && x <= 46 && y > 30 || x <= 59 && y > 37,
  // Lo añadido después: galería del norte, gruta del oeste, la cantera honda del sur y su salida al muelle
  nueva: (x, y) => y > 37 || y < 5 && x > 30 || x > 57 && x < 63 && y < 16 || x < 22 && y > 30 || x > 6 && x < 12 && y > 27 || x > 60 && x < 66 && y > 31,
  cota: (x, y) => M3.bajo(x, y) ? -2 : 0,
  abre: (x, y) => { x = Math.floor(x); y = Math.floor(y); const B = M3.B0 || (M3.B0 = M3.base()); return x >= 0 && y >= 0 && x < M3.w && y < M3.h && B[y][x] !== '#'; },
  recorta: () => {},
  // Solo el laboratorio está pavimentado; lo demás es tierra y roca. vias: por ahí no asoman piedras [x0, x1, y]
  losada: (x, y) => (x > 43 && x < 58 && y > 4 && y < 17) || (x > 39 && x < 44 && y > 5 && y < 12), vias: [[1, 36, 16.5], [58, 66, 24.5]],
  manchas: ({ HO, SA, AG }) => [[48, 24, 1.6, HO, .42, 0], [55.4, 23.4, 1.2, HO, .36, 1], [9.6, 22, 1.2, SA, .3, 0], [30.5, 34.6, 1.1, AG, .34, 1], [64.6, 22, 1.2, HO, .32, 0], [33.4, 11.4, 1.3, SA, .3, 1]],
  pilares: [[10, 10, 1.05], [34, 24, 1.05], [33, 9], [64, 28, 1.05], [30, 46, 1], [39, 46, 1], [13, 35]],
  salientes: [[6, 5], [7, 5], [6, 6], [36, 5], [35, 5], [36, 6], [6, 27], [6, 26], [36, 27], [35, 27], [36, 26], [17, 27], [18, 27], [13, 5], [19, 5], [6, 12], [6, 20], [36, 19], [22, 31], [22, 37], [43, 31], [29, 37], [28, 37], [3, 31], [4, 31], [3, 37], [20, 37], [19, 31], [24, 42], [24, 49], [44, 42], [25, 49], [43, 49], [60, 43], [67, 43], [67, 49], [60, 49], [57, 6], [45, 15], [46, 28], [68, 16], [68, 31], [60, 31], [40, 16], [43, 7]],
  base() {
    const G = Array.from({ length: M3.h }, () => Array(M3.w).fill('#')), R = (x0, y0, x1, y1, c = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x] = c; };
    R(1, 15, 5, 18); R(6, 5, 36, 27);                                                                                              // la boca y la gran sala
    for (let y = 8; y < 25; y++) for (let x = 11; x < 33; x++) if (M3.dentroTajo(x + .5, y + .5)) G[y][x] = M3.puente(x, y) ? '.' : '~';
    R(37, 13, 39, 15); R(40, 12, 43, 16);                                                                                          // paso a la antesala
    R(40, 11, 43, 11, 'X'); G[11][41] = 'D'; R(40, 7, 43, 10); R(44, 7, 44, 10); R(45, 6, 57, 15); R(52, 16, 54, 16, 'A'); R(52, 17, 54, 19); R(46, 20, 57, 28);       // laboratorio y sala de máquinas
    R(27, 28, 29, 28, '3'); R(27, 29, 29, 29, '2'); R(27, 30, 29, 30, '1'); R(22, 31, 43, 37); R(44, 33, 44, 35, '1'); R(45, 33, 45, 35, '2'); R(46, 33, 46, 35, '3'); R(47, 32, 51, 36); R(49, 29, 51, 31); // por la gruta de los cristales también se llega
    R(58, 23, 58, 25, 'B'); R(59, 23, 59, 25); R(60, 16, 68, 31);                                                                   // el muelle del montacargas
    R(32, 2, 34, 4); R(35, 1, 61, 3); R(59, 4, 61, 13); R(58, 7, 58, 8); R(59, 14, 61, 14, 'F'); R(60, 15, 61, 15);                  // al norte, por detrás del laboratorio; el final está hundido
    R(8, 28, 10, 28, '3'); R(8, 29, 10, 29, '2'); R(8, 30, 10, 30, '1'); R(3, 31, 20, 37); R(2, 33, 2, 35, 'H'); R(20, 33, 22, 35);   // al oeste, otra bajada a la gruta
    R(32, 38, 34, 41); R(24, 42, 44, 49); R(45, 44, 56, 46); R(57, 44, 57, 46, '1'); R(58, 44, 58, 46, '2'); R(59, 44, 59, 46, '3'); R(60, 43, 67, 49); R(62, 32, 64, 42); R(61, 40, 65, 40, '#'); R(62, 40, 64, 40, 'X'); G[40][63] = 'G';   // al sur, la cantera honda
    for (const [x, y] of M3.salientes) G[y][x] = '#'; for (const [x, y] of M3.pilares) R(x - 1, y - 1, x, y, '#');
    return G.map(r => r.join(''));
  },
  mapa() { const G = M3.base().map(r => [...r]); for (const [, , , , , , L, , alto] of M3.enseres) for (const [x, y] of L) G[y][x] = alto ? '#' : 'c'; for (const [x, y] of [...M3.cajas, ...M3.bajos]) G[y][x] = 'c'; for (const [x, y] of M3.altos) G[y][x] = '#'; for (const [x, y] of [[10, 16], [11, 16]]) G[y][x] = 'E'; return G.map(r => r.join('')); },
  piso: () => 'irregular', tono: (x, y) => y > 30 && x < 47 || y > 37 && x < 60 ? ['#565468', 1.05] : x > 44 && y < 17 ? ['#686676', 1.06] : x > 45 ? ['#655850', 1.02] : ['#68594f', 1],
  // Bultos bajos, y máquinas que tapan del todo
  cajas: [[8, 23], [9, 23], [30, 26], [31, 26], [33, 13], [34, 13], [61, 20], [62, 20], [67, 25], [67, 26], [61, 28], [48, 14], [48, 1], [49, 1], [17, 36], [18, 36], [26, 48], [27, 48], [41, 48], [66, 48], [66, 47]],
  bajos: [[33, 16], [34, 16], [35, 16], [20, 8], [23, 8], [51, 21]], altos: [[24, 5], [25, 5], [26, 5], [27, 5], [28, 5], [24, 6], [25, 6], [26, 6], [27, 6], [28, 6], [50, 20], [51, 20], [55, 20], [56, 20], [11, 5], [12, 5], [60, 19], [60, 20], [30, 42], [31, 42], [35, 42], [36, 42]],
  // Trenes de ruedas dentadas contra la pared: [x, z, giro, escala, altura]
  trenes: [[51, 20.62, 0, .82], [56.05, 20.62, 0, .82], [12, 5.6, 0, 1], [60.55, 20, Math.PI / 2, .95], [31, 42.6, 0, .95, -2], [36, 42.6, 0, .95, -2]],
  // [grupo, pieza, x, z, giro, escala, casillas que ocupa, altura sobre el suelo, si tapa del todo]
  enseres: (() => { const Q = Math.PI / 2; return [
    ['galerias', 0, 2.4, 17, Q, 1.42, []], ['galerias', 0, 5.6, 17, Q, 1.42, []], ['galerias', 0, 38, 14.5, Q, 1.3, []],
    // La gran sala: vetas, sacas, herramienta y mineral
    ['gemas', 5, 15.6, 5.6, 0, 1.25, [[14, 5], [15, 5], [16, 5]], 0, 1], ['ingenios', 4, 8.5, 7.6, .5, 1.1, [[8, 7]]], ['fundicion', 5, 12.4, 26.9, Math.PI, .95, [[11, 26], [12, 26]]], ['gemas', 6, 14.6, 25.8, .3, 1.05, [[14, 25]]], ['cantera', 1, 35.8, 21.2, 1.3, 1, [[35, 20], [35, 21], [36, 21]], 0, 1], ['cantera', 3, 21.6, 26.6, .1, 1.05, [[20, 26], [21, 26], [22, 26]]], ['ingenios', 2, 30.6, 6.2, 0, 1, [[30, 5], [31, 5], [30, 6], [31, 6]]], ['gemas', 6, 35.6, 9.6, .4, 1.05, [[35, 9]]], ['fundicion', 5, 7.2, 13.6, Q, .95, [[7, 13], [7, 14]]],
    // Laboratorio de refinado
    ['laboratorio', 0, 50.5, 7.5, 0, 1.15, [[49, 7], [50, 7], [51, 7]]], ['laboratorio', 1, 47.2, 6.42, 0, 1.2, [[46, 6], [47, 6]], 0, 1], ['laboratorio', 1, 48.6, 6.42, 0, 1.2, [[48, 6]], 0, 1], ['laboratorio', 1, 53.6, 6.42, 0, 1.2, [[53, 6]], 0, 1], ['laboratorio', 1, 55, 6.42, 0, 1.2, [[54, 6], [55, 6]], 0, 1], ['fundicion', 2, 52.6, 8.5, -.6, 1, [[52, 8]], 0, 1],
    ['alquimia', 4, 56.5, 9.6, -Q, 1.3, [[56, 9]]], ['laboratorio', 5, 56.4, 13.4, .4, 1.15, [[56, 13]]], ['laboratorio', 3, 55.6, 13.9, .2, 1.1, []], ['laboratorio', 4, 48.6, 9.4, 0, 1, [[48, 9]]], ['laboratorio', 2, 46.6, 9.3, .8, 1, [[46, 9]]], ['gemas', 6, 45.5, 12.5, .2, 1, [[45, 12]]], ['gemas', 0, 57.4, 11.6, .4, .9, [[57, 11]], 0, 1],
    // Sala de máquinas
    ['fundicion', 0, 48.1, 21.5, 0, 1.55, [[46, 20], [47, 20], [48, 20], [49, 20], [46, 21], [47, 21], [48, 21], [49, 21]], 0, 1], ['fundicion', 1, 47, 25.2, .5, 1.1, [[46, 25], [47, 25]]], ['galerias', 4, 55.8, 28.2, 0, 1.15, [[54, 28], [55, 28], [56, 28]], 0, 1], ['gemas', 6, 47.4, 27.5, -.2, 1.05, [[47, 27]]], ['fundicion', 4, 57.4, 26.5, 0, 1, [[57, 26]]],
    // Gruta de los cristales
    ['gemas', 4, 24.2, 32.2, .4, 1.5, [[23, 31], [24, 31], [23, 32], [24, 32]], 0, 1], ['gemas', 0, 33, 32, -.3, 1.5, [[32, 31], [33, 31], [32, 32], [33, 32]], 0, 1], ['gemas', 5, 40.6, 31.8, 0, 1.4, [[39, 31], [40, 31], [41, 31], [40, 32]], 0, 1], ['gemas', 1, 36.4, 36.7, 1, 1.5, [[35, 36], [36, 36], [37, 36]]], ['gemas', 3, 25.6, 36.6, .3, 1.3, [[25, 36], [26, 36]]], ['cantera', 4, 30.6, 36.9, .4, 1.2, [[30, 36], [31, 36]]], ['cantera', 6, 42.2, 36.6, -.5, 1.1, [[41, 36], [42, 36]]], ['gemas', 2, 37.4, 33.2, .8, .9, []], ['cantera', 4, 49.6, 36.3, 1, 1, [[49, 36], [50, 36]]],
    // Muelle
    ['galerias', 3, 65, 17.2, 0, 2, [[63, 16], [64, 16], [65, 16], [66, 16], [62, 16], [67, 16]], 0, 1], ['galerias', 2, 63.9, 24.5, Q, 1, [[63, 24], [64, 24]]], ['galerias', 0, 59.2, 24.5, Q, 1.22, []], ['fundicion', 5, 65.6, 30.9, Math.PI, 1, [[65, 30], [66, 30]]], ['gemas', 6, 61.4, 17.5, .3, 1.1, [[61, 17]]], ['ingenios', 2, 68.4, 22, -Q, 1, [[68, 21], [68, 22]]],
    // Galería del norte, gruta del oeste, cantera honda
    ['galerias', 0, 33.5, 4.2, 0, 1.3, []], ['galerias', 0, 40.5, 2.5, Q, 1.3, []], ['galerias', 0, 47.5, 2.5, Q, 1.3, []], ['galerias', 0, 55, 2.5, Q, 1.3, []], ['galerias', 0, 60.5, 11.6, 0, 1.3, []], ['gemas', 6, 51.6, 1.6, .2, 1, [[51, 1]]], ['esqueletos', 2, 60.4, 12.8, 2.4, 1, []],
    ['galerias', 0, 4.4, 34.5, Q, 1.3, []], ['gemas', 5, 14.6, 31.7, 0, 1.3, [[13, 31], [14, 31], [15, 31]], 0, 1], ['fundicion', 5, 6.2, 37.2, Math.PI, .95, [[5, 37], [6, 37]]], ['ingenios', 0, 11.6, 36.6, 0, 1.1, [[11, 36]]], ['huesos', 1, 4.4, 32.6, .8, 1, []], ['huesos', 3, 19.4, 32.4, 1.4, 1, []],
    ['galerias', 0, 33.5, 39.8, 0, 1.3, []], ['gemas', 5, 27.4, 42.7, 0, 1.35, [[26, 42], [27, 42], [28, 42]], 0, 1], ['gemas', 4, 25.2, 45.2, .4, 1.5, [[24, 44], [24, 45], [25, 45]], 0, 1], ['gemas', 0, 42.6, 43, -.3, 1.5, [[42, 42], [43, 42], [42, 43]], 0, 1], ['cantera', 4, 34.2, 49, .3, 1.1, [[33, 49], [34, 49], [35, 49]]], ['galerias', 2, 36.4, 47.5, Q, 1, [[35, 47], [36, 47]]], ['gemas', 6, 30.4, 48.8, .3, 1.05, [[30, 48]]], ['galerias', 0, 48, 45.5, Q, 1.3, []], ['galerias', 0, 54, 45.5, Q, 1.3, []], ['galerias', 0, 63.5, 36.4, 0, 1.3, []], ['cantera', 1, 61.8, 48, .6, 1, [[61, 48], [62, 48]], 0, 1], ['gemas', 6, 65.6, 44.2, .3, 1, [[65, 43]]], ['esqueletos', 0, 38.4, 43.8, 1.2, 1, []], ['huesos', 0, 53, 46.4, .4, 1, []],
    // Los que no salieron
    ['huesos', 3, 8.4, 25.4, .4, 1, []], ['esqueletos', 2, 38.6, 32.6, -.6, 1, []], ['huesos', 0, 27.4, 32.4, 1.2, 1.1, []], ['huesos', 1, 48.2, 33, .5, 1, []], ['esqueletos', 0, 34.6, 26.4, -2.4, 1, []]
  ]; })()
};
// La cuesta del tajo baja en espiral. u: vueltas dadas; devuelve ángulo, escala del borde de fuera y altura
M3.cuesta = u => [M3.ang0 + u * 6.28319, 1 - u * .2, -M3.tajo[5] * u];
M3.enTajo = (u, r) => { const [a, , h] = M3.cuesta(u), [x, y, X, Y] = M3.tajo; return [x + Math.cos(a) * X * r, h, y + Math.sin(a) * Y * r]; };
// Altura de la roca del tajo en un punto
M3.fondo = (x, y) => { const [a, b, X, Y, n, D] = M3.tajo, p = (x - a) / X, q = (y - b) / Y, r = Math.hypot(p, q); let f = ((Math.atan2(q, p) - M3.ang0) / 6.28319) % 1; if (f < 0) f++; for (let k = 0; k < n; k++) { const u = f + k, s = 1 - u * .2; if (r > s) return -D * (u - Math.min(1, (r - s) / .085)); if (r > s - .115) return -D * u; } return -D * n; };
// Un esclavo picando en la cuesta, de cara a la pared
M3.peon = (k, u, da = 0) => { const [x, h, y] = M3.enTajo(u, 1 - u * .2 - .06), [a, b] = M3.tajo; return [k, x, y, Math.atan2(y - b, x - a) + da, { z: h }]; };
// La vagoneta tira al pozo a quien embiste en el puente: sale despedido por un lado, rebota de terraza en terraza y se pierde en el fondo
function despena(g, v) { const s = 1; g.found = true; g.caida = { t: 0, vx: clamp(v * .3, .6, 1.8) * (g.x > 24 ? -.4 : 1), vy: s * 4.4, vz: 3.6, n: 0 }; }
function cae_(g, dt) {
  const c = g.caida, [X, Y, , , n, D] = M3.tajo, hondo = -D * n; c.t += dt; if (c.fin) { if (c.t > c.fin + .6) { g.st = 'off'; g.caido = true; delete g.caida; } return; }
  c.vz -= 9.8 * dt; g.x += c.vx * dt; g.y += c.vy * dt; g.z += c.vz * dt; const f = !c.n && Math.abs(g.y - 16.5) < 1.7 ? -99 : M3.dentroTajo(g.x, g.y) ? M3.fondo(g.x, g.y) : 0;
  if (g.z <= f + .05 && c.vz < 0) { g.z = f + .05; const d = hyp(X - g.x, Y - g.y) || 1; if (g.z < hondo + 1.4 || c.n > 6) { c.fin = c.t; g.z = Math.max(g.z, hondo); hooks.sound('cuerpo'); return; } if (!c.n) hooks.sound('cuerpo'); c.n++; c.vz = 2.3; const q = Math.min(2.6, d * 1.6); c.vx = (X - g.x) / d * q; c.vy = (Y - g.y) / d * q; FX.push({ k: 'chispas', x: g.x, y: g.y, z: g.z + .2, n: 5, suelo: g.z }); }
}
NIVELES.m3 = {
  n: 3, mundo: M3, libre: true, opacas: 'FH', titulo: 'Las minas de Zorath',
  // El collar de Malvek, encadenado al poste de los grilletes hasta que Nyra lo abre
  cadena: { a: 'al', de: [52.45, .95, 8.62], atada: S => !S.malvek, anilla: [0, -.125, .165], cuello: [0, -.105, .02], talla: 1.5, giro: [.2, Math.PI, 0, 'YXZ'], camino: [[52.45, .95, 8.62], [52.4, .4, 8.75], [52.2, .05, 9], [51.7, .05, 9.7], [51, .05, 9.9], [50.6, .05, 9.6], [50.9, .05, 9.2], [50.6, .5, 9], [50.5, 1.2, 8.85]] }, ojo: [15, 20], ciudad: true, x0: 0, oscuro: [M3.w, M3.h], dentro: () => true,
  meta: ['Cruza el tajo y entra en el laboratorio', 'Libera a Malvek', 'Llega a la sala de máquinas', 'Sabotea la maquinaria', 'Subid al montacargas'],
  consejo: ['Al otro lado del tajo, al noreste. El puente es lo más corto; bordear el pozo, lo más discreto.', 'Es el viejo encadenado junto a su mesa. Las cerraduras son cosa de Nyra: elígela y toca la mano.', 'La puerta del sur lleva a las máquinas. También se llega desde el tajo por la gruta de los cristales.', 'Elige a Malvek: sabe qué pieza tocar. Hará mucho ruido: despeja antes la sala.', 'Toca el retrato de Malvek y entierra una trampa por donde vayan a pasar. Aguanta unos segundos: silba para que acudan.'],
  gana: 'Malvek se une a ti.', estrena: ['al'], sigue: 'm4',
  exit: { x0: 63, x1: 67, y0: 17.2, y1: 20 }, alt: (x, y, c) => '123'.includes(c) ? -2 + c * .5 : M3.cota(x, y),
  pasos: [
    { ok: S => S.rejas.D || S.malvek, en: () => { const h = jefe(); return h.x < 36.5 && h.y < 31 ? [38, 14.5, .6, 1] : [41.5, 11.6, 1.2]; } },
    { ok: S => S.malvek, en: () => [50.5, 8.7, 1.9] },
    { ok: S => S.rejas.A || (jefe().x > 45.8 && jefe().y > 19.8 && jefe().x < 58), en: () => [53, 15.6, 1.4] },
    { ok: S => S.rejas.B, en: () => [51.2, 22.7, 1.4] },
    { ok: () => false, en: () => jefe().x < 58 ? [58.5, 24.5, 1.8, 1] : [65, 18.6, .3] }
  ],
  avisos: [
    { id: 'boca', ok: S => S.t > 1.4, dial: ['Draek: «Esto está plagado de guardias»', 'Nyra: «Sé de alguien que podría ayudarnos a salir de aquí…»', 'Nyra: «Si es que aún sigue vivo»', 'Draek: «¿Dónde está?»', 'Nyra: «Encadenado en el laboratorio, al otro lado del pozo. Se llama Malvek»'] },
    { id: 'malvek', ok: S => !S.malvek && dist(jefe(), { x: 50.5, y: 9.5 }) < 3.2 && !S.guards.some(g => g.st === 'alert' || g.st !== 'dead' && dist(g, jefe()) < 4), da: 'trato', cine: 'malvek', gira: 'al', en: [50.6, 8.9], dial: ['Viejo: «Si venís a robar, llegáis tarde. Ya se lo llevaron todo»', 'Nyra: «Así que sigues vivo, Malvek. Dicen que nadie más conoce estas minas»', 'Malvek: «Las conozco de sobra. Cuarenta años encadenado dan para mucho»', 'Draek: «Te soltamos y tú nos enseñas la salida»', 'Malvek: «Trato hecho. Quitadme este hierro del cuello»'] },
    { id: 'norte', ok: S => !S.malvek && jefe().y < 4.6 && !S.guards.some(g => g.st === 'alert'), dice: 'Nyra: «Por aquí se rodea el laboratorio. Lástima que lo sepan ellos también»' },
    { id: 'hundida', ok: S => dist(jefe(), { x: 60.5, y: 12.4 }) < 2 || dist(jefe(), { x: 61, y: 16.4 }) < 1.4 || dist(jefe(), { x: 4, y: 34.5 }) < 2, dice: 'Nyra: «Hundida. Por ahí no pasa ni una rata»' },
    { id: 'honda', ok: S => jefe().y > 41 && jefe().x < 45 && !S.guards.some(g => g.st === 'alert'), dice: 'Nyra: «Demasiados ojos. Busquemos otro camino»' },
    { id: 'maquinas', ok: S => S.malvek && !S.rejas.B && jefe().x > 46 && jefe().x < 58 && jefe().y > 20 && !S.guards.some(g => g.st === 'alert' || g.st !== 'dead' && dist(g, jefe()) < 5), dial: ['Malvek: «Ahí la tenéis. Mueve la noria, la jaula y la verja del muelle»', 'Nyra: «¿Y cómo se apaga?»', 'Malvek: «Con cariño. O con ácido»'] },
    { id: 'muelle', ok: S => S.rejas.B && jefe().x > 56.6, dice: 'Malvek: «Son muchos. Dejadme enterrarles algo en el camino»' }],
  // La vagoneta: rueda por el puente, se lleva por delante a quien pille en las vías y revienta contra el tope
  pulsos: [{ id: 'vagoneta', x: 10.95, y: 16.5, r: 1.5 }],
  tick: dt => { for (const g of S.guards) if (g.caida) cae_(g, dt); if (!S.vag) return; const v = S.vag === true ? S.vag = { x: 11, v: .5 } : S.vag; if (v.fin) return; v.v = Math.min(7.5, v.v + dt * 3.2); v.x += v.v * dt; for (const g of S.guards) if (g.st !== 'dead' && g.st !== 'off' && Math.abs(g.y - 16.5) < 1 && Math.abs(g.x - v.x) < 1) { kill(g); g.fall = 0; choca(g, { x: v.x, y: 16.5, z: 0 }, 1); if (g.x > 14.3 && g.x < 28.9) despena(g, v.v); } if (v.x >= 33.6) { v.x = 33.6; v.fin = S.t; noise(33.6, 16.5, 9); rompe(33.6, 16.5, 4); FX.push({ k: 'chispas', x: 34.2, y: 16.5, z: .7, n: 26, suelo: .03 }); hooks.sound('freeB'); hooks.golpe?.(.8); } },
  portada: [21.5, 17.4, -2, 38, 0, 1.12, 20],
  ratas: [[4.6, 15.6], [8.4, 21.4], [34.6, 6.4], [30.4, 25.6], [39.6, 35.4], [50.4, 35], [47.6, 13], [57, 24.4], [62, 30], [67.4, 23.4]],
  cucarachas: [[3.2, 18.4, 5], [9.6, 25.4, 6], [35.6, 11.6, 5], [42.6, 12.6, 4], [46.4, 11.4, 5], [52.6, 27, 6], [31.8, 35.4, 5], [61.4, 22.4, 5]],
  cosas: [
    { id: 'vagoneta', n: 'Empujar la vagoneta', ico: 'vagoneta', x: 9.5, y: 16.5, dir: EL, z: 1.2, reja: 'E', da: 'vag' },
    { id: 'lab', n: 'Puerta del laboratorio', ico: 'baul', x: 41.5, y: 12.4, dir: NL, z: 1.4, reja: 'D', forzar: true, tarda: 1.4, dice: 'Nyra: «Cerraduras de mina. Las hacen para esclavos, no para mí»' },
    { id: 'malvek', n: 'El collar de Malvek', ico: 'baul', x: 50.5, y: 9.5, dir: NL, z: 1.2, reja: 'M', forzar: true, tarda: 1.8, libera: 'al', en: [50.6, 8.9], dial: ['Malvek: «Años sin poder mover el cuello. Qué placer»', 'Nyra: «¿Por dónde?»', 'Malvek: «Por la sala de máquinas. Si la bestia no para, el montacargas no sube»'] },
    { id: 'labsur', n: 'Verja de las máquinas', ico: 'baul', x: 53.5, y: 15.4, dir: SL, z: 1.4, reja: 'A', pide: 'malvek', no: 'Nyra: «Puedo abrirla, pero sin el viejo no sabremos qué hacer ahí»', forzar: true, tarda: 2, dice: 'Malvek: «Bonitas manos. Yo llevaba años mirándola»' },
    { id: 'maquina', n: 'La maquinaria', ico: 'torno', x: 51.2, y: 22.8, dir: NL, z: 1.3, reja: 'B', pide: 'malvek', no: 'Mueve la verja del muelle, pero nadie aquí entiende cómo', forzar: 'al', tarda: 3.2, tarea: 'Malvek hurga en los engranajes', ruido: 8, chispas: [51, 21.2, 1.7], dice: 'Malvek: «Vía libre. Lo del ruido… era inevitable»' },
    { id: 'cantera', n: 'Verja de la cantera', ico: 'baul', x: 63.5, y: 41.4, dir: NL, z: 1.4, reja: 'G', forzar: true, tarda: 2, dice: 'Nyra: «El muelle. Hemos entrado por la cocina»' }],
  elfos: [{ id: 'es', name: 'Draek', x: 3.4, y: 16.6, dir0: EL, skill: 'chain', locked: ['Desviar', 'Duelo'] }, { id: 'la', name: 'Nyra', x: 2.4, y: 17.5, dir0: EL, skill: 'dagger', aux: true }, { id: 'al', name: 'Malvek', x: 50.5, y: 8.7, dir0: NL, skill: 'trampa', aux: true, cap: true }],
  vecinos: [['z1', 14.4, 6.7, NL], ['z1', 16.6, 6.8, NL], ['z4', 13.6, 24.9, SL], ['z5', 22.4, 25.6, SL], ['z2', 31.6, 9.2, 2.6], ['z6', 47.6, 10.6, -1.9], ['z4', 34.6, 34.6, -1.2], ['z3', 60.8, 26.6, -.3], ['z1', 14.4, 33, NL], ['z1', 27.6, 44, NL], ['z4', 42.4, 44.6, NL],
    M3.peon('z1', .62), M3.peon('z1', .84), M3.peon('z4', 1.2, 1.2), M3.peon('z1', 1.34), M3.peon('z1', 1.72), M3.peon('z1', 2.3), M3.peon('z1', 2.66)],
  guardias: [
    { id: 'e1', kind: 'ce', name: 'El guardia del puente', wp: [{ x: 28.4, y: 16.5, look: [[EL, 1.8]] }, { x: 14.8, y: 16.5, look: [[WL, 2.6]] }] },
    { id: 'e2', kind: 'ln', name: 'La patrulla de la noria', wp: [{ x: 10.4, y: 7.6, look: [[SL, 2]] }, { x: 21.6, y: 7.4, look: [[SL, 1.6]] }, { x: 33.4, y: 11, look: [[SL, 1.8], [WL, 1.2]] }, { x: 21.6, y: 7.4, look: [[SL, 1.2]] }] },
    { id: 'e3', kind: 'sg', name: 'El capataz', wp: [{ x: 17.6, y: 24.6, look: [[NL, 2.6], [WL, 1.8], [NL, 2], [EL, 1.8]] }] },
    { id: 'e4', kind: 'rc', name: 'La patrulla del borde sur', wp: [{ x: 32.4, y: 26, look: [[NL, 1.8]] }, { x: 24, y: 25, look: [[WL, 1.6]] }] },
    { id: 'e12', kind: 'ln', name: 'El vigía del este', wp: [{ x: 34.4, y: 18.6, look: [[WL, 2.8], [NL, 1.8], [WL, 2.4], [SL, 1.8]] }] },
    { id: 'e5', kind: 'ce', name: 'El guardia del laboratorio', wp: [{ x: 42.4, y: 14, look: [[WL, 3.6], [SL, 1.8], [WL, 3], [NL, 1.8]] }] },
    { id: 'e6', kind: 'rc', name: 'El vigilante de Malvek', wp: [{ x: 54.6, y: 11, look: [[WL, 2.2]] }, { x: 47.4, y: 12.4, look: [[WL, 2]] }, { x: 53, y: 13.4, look: [[SL, 1.8]] }] },
    { id: 'e7', kind: 'cc', name: 'El vigilante de la gruta', sp: .85, wp: [{ x: 41.6, y: 34.4, look: [[EL, 2]] }, { x: 34.4, y: 35.4, look: [[NL, 1.4]] }, { x: 24.4, y: 34.6, look: [[WL, 2.2]] }, { x: 34.4, y: 34, look: [[SL, 1.2]] }] },
    { id: 'e8', kind: 'ln', name: 'La patrulla de las máquinas', wp: [{ x: 53.4, y: 26.4, look: [[EL, 1.8]] }, { x: 48.6, y: 23.4, look: [[NL, 2.4]] }, { x: 48.8, y: 26.6, look: [[SL, 1.8]] }] },
    { id: 'e9', kind: 'gd', name: 'El Guardián del montacargas', sp: .7, wp: [{ x: 64, y: 21.4, look: [[WL + .5, 3.6], [SL, 2.4]] }, { x: 66.6, y: 21.6, look: [[SL, 2.6], [WL, 2]] }] },
    { id: 'e10', kind: 'ln', name: 'La patrulla del muelle', wp: [{ x: 61.6, y: 29.8, look: [[EL, 1.6]] }, { x: 66.6, y: 28, look: [[NL, 1.8]] }, { x: 62, y: 26.4, look: [[WL, 2]] }] },
    { id: 'e11', kind: 'ce', name: 'El centinela del muelle', wp: [{ x: 61.8, y: 21.8, look: [[SL, 3.4], [WL, 2], [EL, 1.6]] }] },
    // Caminos demasiado vigilados
    { id: 'e13', kind: 'ln', name: 'La patrulla del norte', wp: [{ x: 38, y: 2.5, look: [[WL, 2]] }, { x: 46.4, y: 2.5, look: [[EL, 1.6]] }] }, { id: 'e14', kind: 'ce', name: 'El centinela del norte', wp: [{ x: 50.4, y: 2.8, look: [[WL, 2.4]] }, { x: 57, y: 2.5, look: [[EL, 1.6]] }] }, { id: 'e15', kind: 'sg', name: 'El sargento del norte', wp: [{ x: 60.4, y: 5.4, look: [[WL, 2.6], [NL, 2.4], [SL, 1.8]] }] },
    { id: 'e16', kind: 'ce', name: 'El guardia de la gruta', wp: [{ x: 6.4, y: 34.4, look: [[EL, 2.2]] }, { x: 16.4, y: 34, look: [[NL, 1.6], [EL, 1.6]] }] }, { id: 'e17', kind: 'rc', name: 'El guardia de la bajada', wp: [{ x: 9.6, y: 33, look: [[NL, 2.4], [EL, 1.8]] }] },
    { id: 'e18', kind: 'ln', name: 'La patrulla de la cantera', wp: [{ x: 26.6, y: 47, look: [[EL, 2]] }, { x: 41, y: 47.4, look: [[NL, 2]] }] }, { id: 'e19', kind: 'ce', name: 'El guardia de la cantera', wp: [{ x: 41, y: 44.4, look: [[WL, 2]] }, { x: 28.4, y: 44.4, look: [[EL, 1.8]] }] }, { id: 'e20', kind: 'sg', name: 'El capataz de la cantera', wp: [{ x: 33.6, y: 46.4, look: [[NL, 3], [EL, 2], [NL, 2.4], [WL, 2]] }] }, { id: 'e21', kind: 'ln', name: 'La patrulla del túnel', wp: [{ x: 47, y: 45.5, look: [[WL, 2]] }, { x: 55.4, y: 45.5, look: [[EL, 1.6]] }] }
  ],
  mapa: M3.mapa()
};
// ---------- Obra de la mina ----------
const MIN = { m: { c: '#3d302f', tc: '#46393a', e: '#4c3d3b', ev: '#3a2e2e', b: .02, m: 'lena' }, m2: { c: '#352a2b', tc: '#3e3233', e: '#443636', ev: '#322829', b: .02, m: 'lena' }, h: { c: '#2b2932', tc: '#34313c', e: '#454150', ev: '#312e39', b: .012, m: 'oxido' } };
// Un madero entre dos puntos
const maderoT = (k, a, b, w = .16, M = MIN.m) => { const A = V(...a), B = V(...b); k.sweep([A, B], { N: Math.abs(B.clone().sub(A).normalize().z) > .8 ? [0, 1, 0] : [0, 0, 1], w, t: w, ch: w * .12, c: M.c, e: M.e, m: M.m }); };
// Vías a lo largo de x, de hierro oscuro. tr: con traviesas
function viaT(k, x0, x1, z, y = 0, tr = 1) {
  if (tr) for (let x = x0 + .3, i = 0; x < x1; x += .72, i++) { const d = k.r(-.05, .05); k.at(x, y, z, k.r(-.05, .05), () => k.box(-.11, .11, -.06, .05, -.66 + d, .66 + d, i % 3 ? MIN.m : MIN.m2)); }
  for (const s of [-1, 1]) for (let x = x0; x < x1 - .01; x += 2.4) k.box(x + .01, Math.min(x1, x + 2.4) - .01, y + .03, y + .13, z + s * .4 - .032, z + s * .4 + .032, MIN.h);
}
// Paredes del tajo: cuesta en espiral y taludes de grandes facetas
function tajoT(k) {
  const N = 84, [X0, Y0, , , n, D] = M3.tajo, C = new THREE.Color(), TI = new THREE.Color('#6a5a5c'); k.ao = [-D * n, 1, .3];
  const P = (u, r, h) => { const [x, y, z] = M3.enTajo(u, r); return V(x, h ?? y, z); }, giro = u => { const a = M3.cuesta(u)[0]; return [-Math.cos(a), -Math.sin(a)]; }, O = u => P(u, 1 - u * .2 - .012), I = u => P(u, 1 - u * .2 - .115), FO_ = u => u < n ? O(u) : P(u, 1 - n * .2 - .03, -D * n), nj = 7;
  /* cada talud va del borde de una vuelta al arranque de la siguiente; arriba se mueve poco, para no comerse la cuesta, y abajo casa con ella */
  const pared_ = (de, a, i0, n_) => talud(k, (i, j) => { const u = (i + i0) / N, p = de(u), q = a(u), f = j / nj, al = Math.min(1, (p.y - q.y) / 1.6); return [p.clone().lerp(q, f), ...giro(u), al * (j === 0 ? .28 : j === nj ? 0 : 1 - .5 * f ** 3), 1.5]; }, n_, nj, { sale: .3, entra: .42 });
  pared_(u => P(u % 1, 1.03, -.06), u => O(u), 0, N); const T_ = pared_(I, u => FO_(u + 1), 0, N * n);
  for (let i = 0; i < N * n; i++) { const u = i / N, w = (i + 1) / N, a = O(u), b = O(w), c = T_(i, 0).v, d = T_(i + 1, 0).v, m1 = a.clone().lerp(c, .5), m2 = b.clone().lerp(d, .5); m1.y -= .05; m2.y -= .05; C.set(piedra(2, Math.floor(i / 5) * 1.7)).lerp(TI, .72).multiplyScalar(1.45 + .12 * Math.sin(i * .7)); const h = '#' + C.getHexString(); /* la cuesta: roca pisada, algo hundida en medio */
    for (const [p, q, r, s] of [[a, m1, m2, b], [m1, c, d, m2]]) { k.f('cueva', [p, q, r], h, { sh: [.86, 1, 1], liso: 1 }); k.f('cueva', [p, r, s], h, { sh: [.86, 1, .86], liso: 1 }); } }
  { const a = P(0, 1.03, -.06), b = I(0), c = O(1), h = piedra(1, 2.2); k.f('cueva', [a, c, b], h, { liso: 1 }); }
  // Vetas de cristal en los taludes y, en el fondo, un lago que alumbra
  for (const [u, s] of [[.4, .5], [.95, .55], [1.5, .5], [1.92, .6], [2.45, .6], [2.9, .7], [3.3, .8], [3.6, .8], [3.85, .7]]) { const [x, y, z] = M3.enTajo(u, 1 - u * .2 - .02); k.crystals(x, y, z, 5, s, u > 2 ? '#a985ea' : '#9a78e0'); }
  for (const [u, c] of [[.3, '#ff8a4a'], [.72, '#ff8a4a'], [1.08, '#ff8a4a'], [1.58, '#ff8a4a'], [2.1, '#ff8a4a'], [2.55, '#ff8a4a'], [3.05, '#ff8a4a']]) { const [x, y, z] = M3.enTajo(u, 1 - u * .2 - .105); k.box(x - .05, x + .05, y - .1, y + 1.5, z - .05, z + .05, MIN.m); k.box(x - .1, x + .1, y + 1.28, y + 1.52, z - .1, z + .1, { m: 'glow', c, b: 0 }); k.box(x - .13, x + .13, y + 1.52, y + 1.58, z - .13, z + .13, MIN.h); k.shine(x, y + 1.4, z, 2.6, '#ff7a3c', .34); }
  k.shine(X0, -D * n + 2, Y0, 10, '#5a64b8', .14); k.shine(X0 - 1, -D * n + 4, Y0 + .4, 15, '#5f4ca8', .09);
}
// El puente: tablones, dos vigas y caballetes que bajan hasta la roca
function puenteT(k) {
  const x0 = 13.1, x1 = 29.9; for (let x = x0, i = 0; x < x1 - .1; x += .4, i++) { const y = k.r(-.012, .012); k.box(x + .012, x + .388, -.12 + y, .012 + y, 14.98 - k.r(0, .16), 18.02 + k.r(0, .16), i % 4 === 1 ? MIN.m2 : { ...MIN.m, tc: ['#51403d', '#4a3a38', '#584642'][i % 3] }); }
}
function caballetesT(k) {
  k.ao = [-13, .5, .3]; for (const z of [15.35, 17.65]) k.box(13.2, 29.8, -.46, -.12, z - .16, z + .16, MIN.m2);
  for (const x of [15.1, 17.6, 20.2, 22.8, 25.4, 27.9]) { const P = [15.35, 17.65].map((z, i) => { const s = i ? 1 : -1, h = Math.min(M3.fondo(x, z + s * .5), M3.fondo(x, z)) - .3, Z = y => z + s * -y * .055; maderoT(k, [x, -.3, z], [x, h, Z(h)], .3); return [z, h, Z]; }), h = Math.max(P[0][1], P[1][1]) + .4;
    for (let y = -.9, i = 0; y > h; y -= 2.5, i++) { maderoT(k, [x + .12, y, P[0][2](y) - .3], [x + .12, y, P[1][2](y) + .3], .2, MIN.m2); if (y - 2.5 > h) maderoT(k, i % 2 ? [x - .12, y, P[0][2](y)] : [x - .12, y, P[1][2](y)], i % 2 ? [x - .12, y - 2.5, P[1][2](y - 2.5)] : [x - .12, y - 2.5, P[0][2](y - 2.5)], .14); } }
  k.ao = [0, 2.4, .7]; for (const z of [14.9, 18.1]) { const L = []; for (let x = 13.4; x < 29.8; x += 2.3) { k.box(x - .07, x + .07, -.5, .92, z - .07, z + .07, MIN.m); k.box(x - .085, x + .085, .74, .82, z - .085, z + .085, MIN.h); L.push(x); } for (let i = 0; i < L.length - 1; i++) k.sogaZ(spline([[L[i], .78, z], [(L[i] + L[i + 1]) / 2, .6, z], [L[i + 1], .78, z]], 6), .024, 4); }
}
// La noria que mueve la jaula: aro doble, radios y palas
function noriaT(k, r = 2.3) {
  const n = 18; for (const z of [-.3, .3]) { for (const [q, w, t, c] of [[0, .2, .12, MIN.m], [.012, .07, .15, MIN.h]]) k.sweep(Array.from({ length: n * 2 + 2 }, (_, i) => { const a = i / n * 3.1416; return V(Math.cos(a) * (r + q), Math.sin(a) * (r + q), z); }), { N: [0, 0, 1], w, t, ch: .02, ...c }); /* aro de una pieza: sin cuñas abiertas en las juntas */ for (let i = 0; i < 6; i++) { const a = i / 6 * 3.1416 * 2; maderoT(k, [0, 0, z], [Math.cos(a) * r, Math.sin(a) * r, z], .15, MIN.m2); } }
  for (let i = 0; i < n; i++) k.at(0, 0, 0, 0, () => k.box(r - .34, r + .3, -.03, .03, -.42, .42, i % 2 ? MIN.m : MIN.m2), 0, i / n * 6.2832); k.at(0, 0, 0, 0, () => k.lathe([[-.6, .12], [-.6, .24], [-.42, .26], [.42, .26], [.6, .24], [.6, .12]], 8, { m: 'oxido', c: '#3a3743' }), Q_2); k.at(0, 0, .32, 0, () => k.star(0, 0, .08, .4, .5, .5, '#8a5c40'));
}
const Q_2 = Math.PI / 2;
// Bastidor de la noria y grúa que cuelga la jaula sobre el pozo
function gruaT(k) {
  for (const z of [5.35, 6.75]) { for (const s of [-1, 1]) maderoT(k, [26.2 + s * 1.5, 0, z], [26.2 + s * .12, 2.95, z], .26); k.box(24.6, 27.8, .5, .7, z - .1, z + .1, MIN.m2); } k.box(25.9, 26.5, 2.62, 3, 5.2, 5.55, MIN.h); k.box(25.9, 26.5, 2.62, 3, 6.6, 6.95, MIN.h);
  for (const s of [-1, 1]) { maderoT(k, [22 + s * 1.5, 0, 8.5], [22 + s * .22, 5.2, 8.7], .28); k.box(22 + s * 1.5 - .28, 22 + s * 1.5 + .28, 0, .22, 8.2, 8.8, MIN.h); } k.box(20.9, 23.1, 1.9, 2.1, 8.45, 8.66, MIN.m2); k.box(21.4, 22.6, 3.8, 4, 8.52, 8.74, MIN.m2);
  maderoT(k, [22, 5.1, 6.4], [22, 5.35, 13.5], .3); maderoT(k, [22, 2, 8.55], [22, 5.1, 11.6], .2); maderoT(k, [22, 5.1, 6.6], [22, .2, 6], .12, MIN.h);
  for (const [y, z] of [[5.62, 8.7], [5.42, 13.2]]) { k.box(21.84, 21.9, y - .4, y + .12, z - .14, z + .14, MIN.h); k.box(22.1, 22.16, y - .4, y + .12, z - .14, z + .14, MIN.h); k.at(22, y, z, 0, () => k.lathe([[-.07, .26], [-.05, .2], [.05, .2], [.07, .26]], 12, { m: 'oxido', c: '#3a3743' }), 0, Q_2); }
  k.tube([[26.2, 3.05, 6.1], [22, 5.88, 8.6], [22, 5.67, 13.2]], .03, '#2b262e', 'plain', 5);
}
function jaulaT(k) {
  k.box(-.62, .62, 0, .1, -.55, .55, MIN.m); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * .56 - .04, a * .56 + .04, .1, 1.5, b * .49 - .04, b * .49 + .04, MIN.h); for (const y of [.55, 1.46]) for (const s of [-1, 1]) { k.box(-.6, .6, y, y + .06, s * .49 - .03, s * .49 + .03, MIN.h); k.box(s * .56 - .03, s * .56 + .03, y, y + .06, -.5, .5, MIN.h); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.tube([[a * .56, 1.5, b * .49], [0, 2.3, 0]], .02, '#3a3542', 'metal', 4); k.minaZ(0, .2, 0, .9, .7, 16, .16, .3); k.shine(0, .5, 0, 1.4, '#7a4cff', .3);
}
function topeT(k) { for (const s of [-1, 1]) { maderoT(k, [35.3, -.1, 16.5 + s * .5], [35.3, 1.15, 16.5 + s * .5], .26); maderoT(k, [36, 0, 16.5 + s * .5], [35.3, .9, 16.5 + s * .5], .18, MIN.m2); } k.box(35.06, 35.28, .5, .86, 15.7, 17.3, MIN.m); k.box(35.03, 35.31, .58, .68, 15.66, 17.34, MIN.h); k.minaZ(34.6, .08, 15.9, .8, .5, 9, .13, .3); k.minaZ(34.5, .08, 17.3, .7, .5, 8, .12, .2); }
// Rueda dentada de fundición: llanta con canal, dientes en cuña (alguno mellado), brazos con nervio, roblones y cubo engrasado sobre su eje
function engranajeT(k, r, n, c) {
  const g = .17, H = { c, tc: c, e: '#4e4650', ev: '#352f38', m: 'oxido' }, me = [Math.floor(k.r(0, n)), Math.floor(k.r(0, n))], F = Array.from({ length: n }, (_, i) => i), P5 = 5;
  k.at(0, 0, 0, 0, () => {
    k.lathe([[0, r * .77], [0, r * .8], [.012, r * .98], [g - .012, r * .98], [g, r * .95], [g, r * .9], [g - .035, r * .88], [g - .035, r * .8], [g, r * .78], [g, r * .75], [g * .5, r * .73], [0, r * .77]], Math.max(20, n * 2), { m: 'oxido', c, cap: false });
    for (const i of F) k.at(0, 0, 0, i / n * 6.2832 + k.r(-.012, .012), () => { const w = r * 2.7 / n, h = me[0] === i ? .5 : me[1] === i ? .74 : k.r(.94, 1.03), t = h < .9 ? .8 : .52; k.prism([[-w / 2, r * .95], [w / 2, r * .95], [w / 2 * t, r * (.98 + .13 * h)], [-w / 2 * t, r * (.98 + .13 * h)]], .008, [[-w / 2, r * .95], [w / 2, r * .95], [w / 2 * t, r * (.98 + .13 * h)], [-w / 2 * t, r * (.98 + .13 * h)]], g - .008, { ...H, b: .01 }); });
    for (let i = 0; i < P5; i++) k.at(0, 0, 0, i / P5 * 6.2832, () => {
      const A = r * .2, B = r * .8, a = r * .1, b = r * .062; k.prism([[-a, A], [a, A], [b, B], [-b, B]], g * .22, [[-a, A], [a, A], [b, B], [-b, B]], g * .66, { ...H, b: .012 }); k.prism([[-a * .3, A], [a * .3, A], [b * .3, B], [-b * .3, B]], g * .6, [[-a * .2, A], [a * .2, A], [b * .2, B], [-b * .2, B]], g * .86, { ...H, b: .006 });
      for (const u of [-1, 1]) k.at(u * r * .13, g - .034, r * .835, 0, () => k.lathe([[0, .021], [.014, .019], [.022, .009]], 6, { m: 'oxido', c: '#3d3944' })); });
    k.grasa = .75; k.lathe([[-.05, r * .27], [g * .9, r * .27], [g * .95, r * .24], [g * 1.2, r * .22], [g * 1.25, r * .19], [g * 1.25, r * .1]], 12, { m: 'oxido', c: '#2b2932' }); k.grasa = .35; k.lathe([[-.3, r * .1], [g * 1.7, r * .1], [g * 1.75, r * .075]], 8, { m: 'oxido', c: '#3a3743' }); k.box(-r * .17, r * .17, g * 1.42, g * 1.55, -.018, .018, { ...H, c: '#3d3944', b: .005 }); k.grasa = 0;
  }, Q_2);
}
// Bastidor: zócalo de sillares gastados, pies de madera con zunchos y roblones, y un cojinete de hierro por eje
function bastidorT(k, s) {
  k.sem = 0; const F = { m: 'rock', tm: 'rock', b: .03 }, Z0 = -.52 * s, Z1 = .16 * s, B = [-1.42, -.86, -.12, .5, 1.08, 1.44]; k.ao = [-.2, 1.6, .6];
  for (let i = 0; i < 5; i++) { const h = k.r(.2, .29), a = B[i] * s + .008, b = B[i + 1] * s - .008, j = () => k.r(-.025, .025), q = [[a + j(), Z0], [b + j(), Z0], [b + j(), Z1 + k.r(-.05, .05)], [a + j(), Z1 + k.r(-.05, .05)]]; k.prism(q, -.05, q.map(([x, z]) => [x * .985 + (a + b) * .0075, z - (z > 0 ? .03 : 0)]), h, { ...F, c: ['#3f3a47', '#38343f', '#454049'][i % 3], tc: ['#4a4552', '#423d4a', '#504a55'][i % 3], e: '#57515d', ev: '#36313c' }); }
  k.rubble(-1.5 * s, 1.5 * s, Z1 + .04, Z1 + .24, 6, .11, { m: 'rock' });
  const pie = (x, y0, y1, z0, z1, w, M) => { k.box(x - w, x + w, y0, y1, z0, z1, M); };
  for (const u of [-1.14, 1.14]) { pie(u * s, .2, 3.72 * s, -.43 * s, -.17 * s, .12 * s, MIN.m); for (const y of [.42, 1.9, 3.3]) { k.box((u - .135) * s, (u + .135) * s, y * s, (y + .085) * s, -.445 * s, -.155 * s, { ...MIN.h, b: .008 }); for (const v of [-.07, .07]) k.at((u + v) * s, (y + .042) * s, -.155 * s, 0, () => k.lathe([[0, .02], [.012, .018], [.02, .008]], 6, { m: 'oxido', c: '#3d3944' }), Q_2); } }
  k.box(-1.4 * s, 1.4 * s, 3.6 * s, 3.86 * s, -.47 * s, -.13 * s, MIN.m2); k.box(-1.02 * s, 1.02 * s, .28, .28 + .2 * s, -.42 * s, -.2 * s, MIN.m2);
  for (const u of [-1, 1]) maderoT(k, [u * 1.08 * s, 2.95 * s, -.31 * s], [u * .56 * s, 3.62 * s, -.31 * s], .13 * s, MIN.m2);
  TREN.forEach(([u, h], i) => { pie(u * s, .26, (h + .22) * s, -.41 * s, -.21 * s, .095 * s, MIN.m2); k.grasa = .5; k.box((u - .15) * s, (u + .15) * s, (h - .13) * s, (h + .13) * s, -.215 * s, -.12 * s, { ...MIN.h, b: .02 }); k.grasa = 0; for (const a of [-1, 1]) for (const b of [-1, 1]) k.at((u + a * .115) * s, (h + b * .095) * s, -.12 * s, 0, () => k.lathe([[0, .018], [.012, .016], [.018, .007]], 6, { m: 'oxido', c: '#454150' }), Q_2); });
  k.ao = [0, 2.4, .7];
}
// Tren de ruedas dentadas en su bastidor, siempre arrimado a una pared. L: [x, z, giro, escala, altura]; vel: a qué ritmo giran
const TREN = [[-.42, 1.36, .86, 17, '#37303a'], [.62, 2.2, .56, 12, '#3b3238'], [-.26, 2.86, .46, 10, '#343039']];
async function trenes({ T, anima }, L, vel = () => 1) {
  const R_ = []; for (const [x, z, a = 0, s = 1, y = 0] of L || []) {
    await T(k => k.at(x, y, z, a, () => bastidorT(k, s)), { s: 5 + Math.round(x + z) });
    for (const [u, h, r, n, c] of TREN) { const m = await T(k => engranajeT(k, r * s, n, c), { s: 3 + Math.round(x * 3 + r * 40) }); m.position.set(x + u * s * Math.cos(a), y + h * s, z - u * s * Math.sin(a)); m.rotation.y = a; R_.push([m, r]); } }
  let gi = 0; if (R_.length) anima.push(dt => { gi += dt * vel() * .7; R_.forEach(([m, r], i) => { m.rotation.z = (i % 3 === 1 ? -1 : 1) * gi / r; }); });
}
M3.monta = async g => {
  const Q = Math.PI / 2, B = M3.B0 = M3.base(), F = '#ff7a3c', VI = '#7a4cff', CI = '#5a8cff', HM_ = 8.6, FO = -2, mueve = g.userData.mueve = [], anima = g.userData.anima = []; g.userData.huellas = [];
  const T = (fn, o = {}) => tramo(g, fn, { dentro: 1, ...o }), P = (k, G, i, x, z, ry = 0, sc = 1, y = 0) => pon(k, G, i, x, y, z, ry, sc), lv = (x, z) => altura(Math.floor(x), Math.floor(z)), pil = (x, y) => M3.pilares.some(([a, b]) => (x === a || x === a - 1) && (y === b || y === b - 1));
  g.add(tierra(), lajas(), losas());
  // Roca: cada macizo es un sólido aparte, para rebajar solo el que tapa
  const hueco = (x, y) => { const c = B[y]?.[x] ?? '#'; return c === '#' ? 0 : M3.nueva(x, y) ? (x === 58 && y < 9 || y === 14 || y === 40 && x > 61 ? 3.95 : y === 29 && x < 12 ? 1.9 : 0) : x === 5 && y < 19 ? 5 : x === 38 && y < 17 ? 4.2 : y === 29 && x < 30 ? 1.9 : y === 11 && x > 39 && x < 44 ? 3.95 : x === 44 && y < 17 ? 3.8 : y === 16 && x > 51 && x < 55 ? 3.95 : x === 58 ? 4.6 : y === 30 && x > 48 && x < 53 ? 3.8 : 0; };
  const base = (x, y) => { if (x < 0 || y < 0 || x >= M3.w || y >= M3.h) return FO; const h = hueco(x, y); return h || (B[y][x] === '#' && !pil(x, y) ? FO : null); };
  const grupo = (x, y) => { const h = hueco(x, y); if (M3.nueva(x, y)) return h ? 'h' + (x >> 3) + '_' + y : 'z' + ladoRoca(B, x, y) + clamp(Math.floor(x / 9), 0, 7); return h && x === 5 ? 'bo' : h && x === 38 ? 'ph' : h && y === 29 ? 'ps' : x < 1 && y < 24 ? 'o' : x < 7 && y > 6 && y < 15 ? 'nw' : x < 7 && y > 14 && y < 25 ? 'sw' : x < 37 && y < 8 ? 'n' : x > 39 && x < 45 && y > 6 && y < 13 ? (x === 44 ? 'pl' : 'pt') : x < 45 && y < 13 ? 'n2' : x === 44 && y < 17 ? 'pm' : x > 35 && x < 46 && y < 26 ? 'm' : x < 27 && y < 31 ? 's1' : x < 46 && y < 32 ? 's3' : x < 47 && y > 35 || (y > 36 && x < 53) ? 's2' : x < 22 ? 'go' : x < 47 ? 'g2' : x < 59 && y < 7 ? 'ln' : x < 58 && y > 15 && y < 21 ? 'lm' : x === 58 && h ? 'pb' : x > 56 && x < 61 ? (y < 24 ? 'e1' : 'e2') : x < 57 && y > 27 ? 'sm' : y < 17 ? 'mn' : y > 30 ? 'ms' : 'me'; };
  const S_ = { alt_: [.4], baja: [.4, -.1], sombra: 2.6 }, SB = { alt_: [-.1, .4], baja: [.4, -.1], sombra: 1 }, TR = { o: { sombra: 1 }, bo: { alt_: [2.3] }, nw: { alt_: [2.3] }, sw: { ...S_, peso: 4 }, n: { sombra: .6 }, ph: { alt_: [2.3] }, ps: { alt_: [.4, -.1], baja: [.4, -.1] }, n2: { alt_: [2.3, .4], baja: [.4, -.1] }, pl: { alt_: [2.3] }, pt: { alt_: [2.3] }, pm: { alt_: [2.3, .4], baja: [.4, -.1] }, m: SB, s1: { ...SB, peso: 4 }, s3: { ...SB, peso: 4 }, s2: SB, go: { alt_: [-.1] }, g2: { alt_: [-.1, .4], baja: [.4, -.1] }, ln: {}, lm: S_, pb: { alt_: [2.3] }, e1: { alt_: [2.3], sombra: 2.6 }, e2: S_, sm: S_, mn: {}, ms: S_, me: S_ };
  const col = { n: [[12.8, 5, .8], [19.6, 5, .85]], nw: [[6.6, 11.6, .7]], sw: [[6.6, 20.6, .8]], n2: [[37, 11.4, .7]], m: [[37, 19.6, .8]], s1: [[17, 28, .9], [25.2, 28.3, .7]], s3: [[33.4, 28.2, .8], [36, 30.7, .6]], s2: [[27.4, 38, .7], [39.2, 38, .8]], lm: [[48, 16.2, .5]], mn: [[61.6, 16, .7], [68.4, 16, .6]] };
  const hay = new Set(); for (let y = -14; y < 68; y++) for (let x = -26; x < 92; x++) if (base(x, y) !== null) { const id = grupo(x, y); hay.add(id); if (!TR[id]) TR[id] = id[0] === 'h' ? { alt_: [2.3, .4], sombra: 1 } : { alt_: [-.1, .4], baja: [.4, -.1], sombra: 1, peso: 5 }; }
  for (const id in TR) if (hay.has(id)) await T(k => { cueva(k, id, base, grupo, [-26, -14, 92, 68]); for (const [x, z, s] of col[id] || []) k.at(0, FO, 0, 0, () => k.columna(x, z, HM_ - FO, s, { lisa: 1 })); }, { corte: 1, mudo: 1, roca: 2, s: 7, sombra: .5, ...TR[id] });
  for (const [x, y, gr = .8] of M3.pilares) { const h = lv(x + 1, y + 1); await T(k => k.at(0, h, 0, 0, () => { k.columna(x, y, HM_ - h, gr); for (const [a, b, r, q] of gr > 1 ? [] : [[1.05, .5, .24, .8], [-1.1, -.5, .28, 1]]) k.pincho(x + a, 0, y + b, r, q); }), { corte: 1, mudo: 1, roca: 2, fino: 1, max: 3 + h, sombra: 3.4 + h, alt_: [h < 0 ? -.1 : 2.3] }); }
  for (const [ex, ez, eq] of [[31, 44, Math.PI], [31, 37, Q], [12, 44, Math.PI], [44, 48, Q]]) tinte(await T(k => k.at(ex, 0, ez, eq, () => escaleraRoca(k))));
  // ---------- El tajo ----------
  await T(tajoT, { mudo: 1 }); tinte(await T(puenteT)); await T(caballetesT);
  { const [X0, Y0, X, Y, n, D] = M3.tajo, G = new THREE.CircleGeometry(1, 30).rotateX(-Q), c = [], a = new THREE.Color('#465492'), b = new THREE.Color('#1c1740'), q = new THREE.Color(); for (let i = 0; i < G.attributes.position.count; i++) { q.copy(i ? b : a); c.push(q.r, q.g, q.b); } G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ vertexColors: true })); m.scale.set(X * .38, 1, Y * .38); m.position.set(X0, -D * n + .9, Y0); m.userData.dentro = 1; g.add(m);
    // Bruma que se espesa hacia el fondo
    const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.55, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(k); for (const [h, s, op] of [[-10.6, .95, .2], [-7.6, 1.2, .12], [-4.4, 1.5, .06]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Q), new THREE.MeshBasicMaterial({ map: t, color: '#5b60b4', transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.material.userData.luz = 1; m.scale.set(X * s * .72, 1, Y * s * .72); m.position.set(X0, h, Y0); m.renderOrder = 2; m.userData.dentro = 1; g.add(m); } }
  await T(gruaT); await T(topeT); await T(k => { viaT(k, 1.2, 13.1, 16.5); viaT(k, 13.1, 29.9, 16.5, .01, 0); viaT(k, 29.9, 35, 16.5); viaT(k, 58.8, 65.2, 24.5); viaT(k, 26, 43.6, 47.5, -2); });
  // Lo que se mueve: la noria, la jaula, las vagonetas de la cuesta y los engranajes. Todo se para cuando Malvek sabotea la máquina
  const noria = await T(k => noriaT(k)); noria.position.set(26.2, 2.82, 6.05); const jaula = await T(jaulaT), cable = await T(k => k.tube([[0, 0, 0], [0, 1, 0]], .03, '#2b262e', 'plain', 5)); jaula.position.set(22, -2, 13.5); cable.position.set(22, 0, 13.5);
  const car = []; for (let i = 0; i < 3; i++) car.push(await T(k => P(k, 'galerias', 2, 0, 0, 0, .74), { mudo: 1 }));
  let vel = 1, ta = 0; anima.push(dt => { vel += ((S.rejas.B ? 0 : 1) - vel) * Math.min(1, dt * (S.rejas.B ? 1.3 : 3)); ta += dt * vel; const y = -3.9 + 3.3 * Math.sin(ta * .24), a = y / 1.15; noria.rotation.z = a; jaula.position.y = y; jaula.rotation.y = Math.sin(ta * .5) * .12; cable.position.y = y + 2.28; cable.scale.y = 5.42 - y - 2.28;
    car.forEach((c, i) => { const f = (ta * .011 + i / 3) % 2, u = .12 + 3 * (f > 1 ? 2 - f : f), r = 1 - u * .2 - .062, [x, h, z] = M3.enTajo(u, r), [X, H_, Z] = M3.enTajo(u + .01, r - .002); c.position.set(x, h + .02, z); c.lookAt(X, H_ + .02, Z); }); });
  await trenes({ T, anima }, M3.trenes, () => vel);
  // La vagoneta del puente
  const vag = await T(k => P(k, 'galerias', 2, 0, 0, Q, 1.2)); anima.push(dt => { /* la cámara acompaña a la carreta sin perder de vista al héroe */ { const q = S.vag?.x ? S.vag : null, h = jefe(), g = S.guards.find(g => g.caida), va = S.mode === 'play' && !S.dial && (g || q && !q.fin) && dist(h, { x: 15, y: 16.5 }) < 9; if (va && view.sigue) { const d = clamp((g ? g.x : q.x) - h.x, 0, 13) / 2; view.mira = { x: h.x + d, y: h.y }; view.vagon = 1; } else if (view.vagon) { view.vagon = 0; view.mira = null; } } const v = S.vag?.x ? S.vag : null, x = v ? v.x : 11, fin = v?.fin ? 1 : 0; vag.position.set(x, fin ? .3 : .08 + (v ? Math.abs(Math.sin(x * 5)) * .02 : 0), 16.5); vag.rotation.z += ((fin ? -.62 : 0) - vag.rotation.z) * Math.min(1, dt * 12); vag.rotation.x = fin ? .1 : 0; });
  // Estalagmitas, cristales y musgo que brilla
  await T(k => {
    for (const [x, z, r, h] of [[8.6, 6.6, .28, 1.2], [6.6, 13.2, .22, .8], [12, 5.6, .24, .9], [34.6, 5.6, .3, 1.3], [36.4, 11.6, .24, .9], [8, 26.4, .3, 1.2], [16, 26.7, .26, 1], [33.5, 26.6, .24, .9], [36.6, 3.6, .2, .8], [58.4, 1.5, .24, .9], [61.5, 9.4, .22, .8], [19.4, 36.8, .26, 1.1], [3.6, 36.4, .28, 1.2], [44.4, 47.4, .28, 1.2], [24.6, 47, .24, .9], [60.6, 45.4, .24, .9], [67.4, 46, .28, 1.1], [36.4, 23.2, .28, 1.1], [22.6, 33.6, .3, 1.3], [22.5, 35.4, .24, .9], [35.4, 31.4, .26, 1.1], [43.5, 36.6, .28, 1.2], [47.4, 32.5, .24, .9], [51.6, 36.4, .26, 1], [40.4, 7.5, .22, .8], [68.5, 29, .3, 1.2], [60.5, 30.6, .26, 1], [68.5, 18.4, .24, .9], [57.6, 28.5, .22, .8]]) k.pincho(x, lv(x, z) - .05, z, r, h);
    for (const [x, z, n, s] of [[22.4, 31.9, 6, .7], [34.6, 31.6, 7, .75], [38.4, 31.5, 5, .55], [42.6, 32.4, 6, .7], [23, 36.6, 6, .65], [53.5, 1.5, 5, .45], [4.4, 36.4, 6, .6], [17.6, 31.6, 5, .5], [44.4, 48.4, 6, .7], [24.6, 48.4, 5, .6], [40.4, 42.4, 6, .6], [67.4, 44.6, 5, .5], [39.6, 36.7, 7, .7], [28.6, 36.7, 5, .45], [7.6, 24.6, 5, .5], [36.4, 7.6, 5, .55], [18.4, 5.6, 5, .5], [57.5, 7.6, 4, .35], [51.5, 32.4, 4, .4], [68.4, 26.5, 4, .4]]) k.crystals(x, lv(x, z), z, n, s);
    k.lichen(31, -2, 33.4, 1.6); k.lichen(24.6, -2, 34.2, 1.2); k.lichen(8, 0, 11.6, 1); k.lichen(35, 0, 22.4, 1.1); k.lichen(62, 0, 30.4, 1.1);
  }, { mudo: 1 });
  // Rejas y puertas
  await T(k => k.at(41.5, 0, 11.5, 0, () => { verjaT(k, -1.65, -.6, 0, 0); verjaT(k, .6, 2.65, 0, 0); marcoT(k, 0, 0, 0); }));
  const hoja = await T(k => hojaT(k, .94, 2.46)); hoja.position.set(41.03, .02, 11.5); mueve.push(['D', hoja, 'rotation.y', 0, 1.85]);
  const sur = await T(k => k.at(53.5, 0, 16.5, 0, () => k.rejaF(-1.55, 1.55, .04, 2.7, { r: .04, alto: 0 }))); mueve.push(['A', sur, 'position.y', 0, 3]);
  const rast = await T(k => k.at(58.5, 0, 24.5, Q, () => rastrilloF(k, 2.94, .42, 4.4, 7))); mueve.push(['B', rast, 'position.y', 0, 3.8]);
  // La verja de la cantera y las galerías hundidas
  await T(k => k.at(63.5, 0, 40.5, 0, () => { verjaT(k, -1.6, -.53, 0, 0); verjaT(k, .53, 1.6, 0, 0); marcoT(k, 0, 0, 0); })); const hojaG = await T(k => hojaT(k, .94, 2.46)); hojaG.position.set(63.03, .02, 40.5); mueve.push(['G', hojaG, 'rotation.y', 0, 1.85]);
  for (const [x, y, z, a] of [[60.5, 0, 14.5, 0], [2.5, -2, 34.5, Q]]) await T(k => k.at(x, y, z, a, () => derrumbeT(k, 3)), { sombra: 3 });
  // Mobiliario de mina. Lo alto se corta si tapa; lo demás va junto por zonas
  const zona = (x, z) => z > 30.9 && x < 47 ? 0 : x < 20 ? 1 : x < 44 ? 2 : x > 58.4 ? 3 : z < 17 ? 4 : 5; for (let q = 0; q < 6; q++) await T(async k => { for (const [G, i, x, z, a, s, , y = 0, al] of M3.enseres.filter(e => !rompible(e))) if (zona(x, z) === q && !(al && s > 1.5)) await P(k, G, i, x, z, a, s, y + lv(x, z) + .02); });
  for (const [G, i, x, z, a, s, , y = 0, al] of M3.enseres) if (al && s > 1.5) await T(k => P(k, G, i, x, z, a, s, y + lv(x, z) + .02), { corte: 1, fino: 1 });
  await T(k => k.at(51.2, 0, 21.7, 0, () => palancaF(k), 0, 0, 1)); const vara = await T(varaF); vara.position.set(51.2, 1.14, 21.7); mueve.push(['B', vara, 'rotation.z', -.6, .6]);
  // Fuegos: de pie en el suelo o colgados de la pared
  const FU = [[4.4, 15.4], [7.6, 19.6], [11.6, 8.4], [17, 8.6], [29.6, 8.6], [35.6, 12.4], [31.6, 21.4], [26.4, 24.8], [15.6, 24.6], [36.4, 25.4], [40.6, 15.6], [45.6, 14.5], [57.4, 14.5], [46.6, 23.5], [57.4, 27.6], [47.5, 35.6], [36, 1.5], [44.4, 3.5], [57.6, 1.5], [59.6, 9.6], [7.4, 32.4], [18.6, 35.4], [29.4, 43], [37.4, 43], [28.4, 48.6], [39.6, 48.6], [51, 44.5], [61, 44], [62.5, 34], [60.5, 22.5], [60.5, 26.5], [68.4, 20], [67.6, 30.4]];
  await T(async k => { for (const [x, z] of FU) await P(k, 'fuegos', 3, x, z, 0, 1.15, lv(x, z)); for (const [x, z] of [[51.9, 6.12], [46, 6.12]]) await P(k, 'fuegos', 1, x, z, 0, 1, lv(x, z + .5) + 1.05); }, { mudo: 1 });
  const LZ = [...FU.map(([x, z]) => [x, z, 3.2, F, .72]), [50.5, 9, 3.4, F, .55], [54.6, 12, 3, F, .35], [48.1, 23.6, 4.6, F, .95], [55.4, 23, 3.2, F, .5], [65, 19, 4, F, .6], [9.4, 14.4, 3.2, CI, .45], [9.4, 24, 2.8, CI, .35], [25, 26.2, 2.6, CI, .3], [33.6, 15.6, 3, CI, .4], [32.6, 7.6, 2.8, VI, .4], [14.4, 7, 2.6, VI, .4], [24.6, 33.6, 3.4, VI, .8], [33.4, 33.6, 3.6, VI, .8], [40, 33.4, 3.4, VI, .85], [36.4, 35.6, 3, VI, .7], [28.6, 35.6, 2.8, VI, .5], [49.6, 34, 2.8, VI, .5], [64, 26, 3, CI, .35], [50.4, 13, 2.8, CI, .3], [42, 14.5, 2.4, CI, .35], [41.6, 9, 2.6, CI, .5], [52.4, 2.2, 2.6, VI, .5], [14.6, 32.8, 3, VI, .7], [5, 35.6, 2.6, VI, .5], [26.4, 44.4, 3.4, VI, .85], [42.4, 44.4, 3.2, VI, .8], [35, 45, 3, CI, .35], [64.4, 46.4, 3, CI, .4], [63.5, 38, 2.4, CI, .35], [47.2, 9.6, 2.4, CI, .3]];
  M3.haces = [...LZ.filter(l => l[3] !== F).map(([x, y, r, c]) => [x, altura(Math.floor(x), Math.floor(y)), y, r * .72, 5.8, c === CI ? '#8fa0d8' : '#9a84d8', .14])]; g.add(guijarros(true), manchas(true), aguaSuelta(), charcos(LZ));
};
