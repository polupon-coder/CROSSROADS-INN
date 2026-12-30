// Misión 1: Draek Vhalmor, príncipe heredero de la Primera Casa de Zorath, despierta preso de la Segunda Casa y tiene que escapar.
// Todo ocurre en las celdas. La ciudad que venía después está guardada en archivo/ciudad-mision1.js.
// base(): trazado a mano. mapa: trazado + huella de los edificios (lo genera herramientas/huella.cjs).
const M1 = {
  x0: -32, w: 64, h: 32, C: 0,                                            // la sala central está a 0; las celdas y la salida, en lo más hondo, a -2
  den: () => true,
  // Hasta dónde llega la roca, las losas del suelo y los pedruscos; cortes de las losas junto a las escaleras y manchas a mano
  lim: [-29, 30, 0, 29], losa: [31, 31], pie: [25, 26],
  recorta: (o, pis, corta) => { if (o[1] > 17 && o[0] > 22) pis === -2 ? corta(-1, 0, -27) : corta(1, 0, 24); else corta(1, 0, 26.6); if (o[1] > 8.6 && o[1] < 12.4) { if (pis === -2) o[0] > -4.5 ? corta(-1, 0, -1) : corta(1, 0, -10); else { corta(1, 0, -2); corta(-1, 0, 7); } } },
  manchas: ({ HO, SA, AG }) => [[-4, 20, 2.1, HO, .5, 0], [-9.4, 25.4, .9, SA, .34, 0], [1.8, 25.2, .8, HO, .32, 1], [-9.7, 14.6, .8, SA, .34, 1], [11.7, 10.1, .8, AG, .4, 0], [17, 25.6, .8, AG, .4, 1], [-4.5, 5, 1.5, HO, .4, 0]],
  // Las celdas son lo más hondo: de ahí se sube a la sala de torturas, y del cuerpo de guardia se baja a las mazmorras hondas
  cota: (x, y) => x > 26 ? -2 : x < 0 ? (x <= -10 && y <= 12) || (x < -14 && y <= 16) ? -2 : 0 : y <= 12 || (y <= 16 && x > 4 && (x < 16 || x > 20)) ? -2 : 0,
  abre: (x, y) => { x = Math.floor(x); y = Math.floor(y); const B = M1.B0 || (M1.B0 = M1.base()); return x >= M1.x0 && y >= 0 && x < 32 && y < 32 && B[y][x - M1.x0] !== '#'; },
  base() {
    const D = M1.x0, G = Array.from({ length: M1.h }, () => Array(M1.w).fill('#')), R = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x - D] = c; };
    for (const [a, b, c, d, z] of M1.grutas) { R(a, c, b, d, '.'); R(a, z, b, z, 'X'); } G[8][9 - D] = 'A'; // grutas con rejas, separadas por roca
    R(1, 9, 25, 11, '.'); R(0, 9, 0, 11, '1'); R(-1, 9, -1, 11, '2'); R(-2, 9, -2, 11, '3'); // galería de las celdas y, en su misma línea, la escalera
    R(-29, 9, -11, 11, '.'); R(-10, 9, -10, 11, '1'); R(-9, 9, -9, 11, '2'); R(-8, 9, -8, 11, '3'); // la otra ala, simétrica: escalera y más celdas
    R(-7, 9, -3, 12, '.'); R(-12, 13, 3, 26, '.'); R(4, 20, 15, 23, '.'); R(5, 19, 14, 24, '.'); R(16, 14, 20, 17, '.'); R(16, 18, 22, 26, '.'); // sala central, galería baja y cuerpo de guardia
    R(-9, 2, -1, 7, '.'); R(-6, 8, -4, 8, '.'); // sala de torturas, aparte, al fondo: se entra desde el rellano
    for (const [x, y] of M1.salientes) G[y][x - D] = '#'; for (const [x, y] of M1.pilares) R(x - 1, y - 1, x, y, '#');
    R(23, 20, 23, 22, 'B'); R(24, 20, 24, 22, '3'); R(25, 20, 25, 22, '2'); R(26, 20, 26, 22, '1'); R(27, 20, 30, 22, '.'); // rastrillo y escalera hacia lo hondo
    for (const [x, y] of M1.setas) G[y][x - D] = 's'; for (const [x, y] of M1.cajas) G[y][x - D] = 'c';
    return G.map(r => r.join(''));
  },
  // Grutas de los presos: x inicial y final, y inicial y final, fila de la reja
  grutas: [[1, 3, 4, 7, 8], [7, 11, 3, 7, 8], [15, 18, 3, 7, 8], [22, 25, 4, 7, 8], [6, 8, 13, 16, 12], [12, 14, 13, 16, 12], [22, 25, 13, 16, 12], [-13, -11, 4, 7, 8], [-21, -17, 3, 7, 8], [-28, -25, 3, 7, 8], [-18, -16, 13, 16, 12], [-24, -22, 13, 16, 12]],
  salientes: [[7, 3], [11, 3], [15, 3], [25, 4], [6, 16], [14, 16], [25, 16], [16, 14], [-9, 2], [-1, 2], [13, 9], [25, 11], [-12, 13], [3, 13], [-12, 26], [-17, 3], [-21, 3], [-25, 3], [-16, 16], [-24, 16], [-23, 9], [-29, 11]],
  pilares: [[-7, 17], [0, 17], [-7, 24], [0, 24], [10, 22, 1.06]],
  setas: [],
  charcos: [[8.7, 5.05, 1.05]], // en la celda de Draek
  cajas: [[22, 24], [16, 18], [16, 19], [-29, 9], [-29, 10], [-25, 11], [-16, 9], [-15, 9], [-22, 11]],
  // Atrezo que va en lugar de los bultos genéricos: [grupo, pieza, x, z, giro, escala, casillas que tapa, altura]
  enseres: [
    // Mesa de los guardias
    ['espionaje', 3, 17.75, 24.4, .2, 1, [], .75], ['santuario', 1, 18.35, 24.2, 0, .85, [], .75], ['hogar', 3, 18.95, 24.36, .3, .62, [], .7], ['espionaje', 0, 17.95, 24.18, .3, 1, [], .75], ['muelles', 0, 22.3, 24.2, .3, .9, [[22, 24]]],
    // Frente de mina, al fondo de la otra ala: la veta, las vías hundidas en el suelo y lo que sacan
    ['gemas', 5, -28.75, 9.95, 1.5708, 1.15, [[-29, 9], [-29, 10]]],
    ['fundicion', 5, -14.95, 9.3, 0, .95, [[-16, 9], [-15, 9]]], ['gemas', 6, -21.5, 11.5, .3, .95, [[-22, 11]]], ['ingenios', 0, -26.4, 11.35, .2, .85, []], ['gemas', 2, -20.7, 11.72, .6, .5, []],
    // Los que no salieron
    ['huesos', 5, 11.3, 4.75, -.6, 1, []], ['huesos', 2, 10.75, 4.3, .5, 1.05, []], ['huesos', 0, 11.45, 5.75, -1.2, 1.05, []], ['huesos', 1, 10.2, 4.1, .9, 1.05, []], ['huesos', 3, 7.75, 6.95, .4, 1, []], ['huesos', 0, 8.05, 6.35, 2.2, 1.1, []], ['huesos', 5, 1.6, 4.75, .3, .95, []], ['esqueletos', 2, 16.3, 4.6, .4, 1, []], ['esqueletos', 3, 23.3, 5.1, .3, 1, []], ['huesos', 2, 24.9, 6.9, 1.2, 1.1, []],
    ['esqueletos', 1, 7.4, 14.7, .5, 1, []], ['huesos', 4, 13.4, 15.4, .8, 1.05, []], ['esqueletos', 0, 24.5, 15.5, -2.7, 1, []], ['huesos', 1, 22.9, 14.2, .5, 1.1, []], ['huesos', 0, 4.4, 9.5, .6, 1.1, []], ['huesos', 1, 20.2, 11.5, 1.5, 1.1, []],
    ['huesos', 5, -5.4, 26.3, .4, 1.1, []], ['huesos', 3, -10.4, 14.3, 2, 1, []], ['huesos', 3, 20.3, 16.2, 1, 1, []],
    
    ['esqueletos', 3, -11.6, 5.4, .4, 1, []], ['huesos', 0, -12.6, 6.6, 1, 1.1, []], ['esqueletos', 1, -26.4, 5, -.3, 1, []], ['huesos', 2, -25.4, 6.7, 1.2, 1.1, []],
    ['esqueletos', 4, -20.6, 4.7, .5, 1, []], ['esqueletos', 0, -22.6, 14.8, -2.6, 1, []], ['huesos', 5, -15.2, 9.5, .4, 1, []], ['huesos', 1, -27.2, 11.6, 1.4, 1.1, []], ['huesos', 3, -2.2, 7.1, .6, 1.05, []]
  ]
};
// Vecinos: aquí, los otros presos. Ni ayudan ni avisan: te miran pasar, y alguno habla
NIVELES.m1 = {
  n: 1, mundo: M1, titulo: 'Las celdas de la Segunda Casa', ciudad: true, sigue: 'm2', x0: M1.x0, oscuro: [M1.w, M1.h],
  // Lo que se ve mientras está preso: su celda entera y el pasillo de enfrente, que se apaga hacia los lados
  preso: (x, y) => { const s = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, d = Math.abs(x - 9.5); return y < 8.4 ? 1 - s(2.9, 3.6, d) : (1 - s(2.6, 5.4, d)) * (1 - s(12, 13.6, y)); }, calabozo: [7.6, 11.4, 7.72], dentro: () => true,
  meta: ['Busca algo que sirva de arma', 'Quítale las llaves al carcelero', 'Abre tu celda', 'Abre el rastrillo', 'Baja a las mazmorras hondas'],
  consejo: ['Acércate a los restos de tu celda y recoge el hueso.', 'Arrímate a la reja. Cuando el carcelero pase a tu lado, pulsa el hueso.', 'Tienes las llaves. Pulsa la mano para abrir la celda.', 'Las llaves del carcelero abren también el rastrillo. El torno está en el cuerpo de guardia, pasada la galería baja. Un guardia da vueltas al pilar: ve por el otro lado o síguelo por detrás.', 'Detrás del rastrillo hay una escalera que baja.'],
  conLlave: 'Tienes las llaves: púlsalas para abrir',
  historia: 'Draek Vhalmor era el príncipe heredero de la Primera Casa de Zorath. Una conspiración de las casas nobles ha exterminado a su familia. La Segunda Casa lo mantiene con vida hasta tener de él un heredero; después lo ejecutará. Despierta encadenado, herido y sin memoria.',
  gana: 'Más abajo hay otras mazmorras, y alguien que sabe abrir puertas.',
  exit: { x0: 27.6, x1: 30.6, y0: 20, y1: 23 },
  alt: (x, y, c) => '123'.includes(c) ? -2 + c * .5 : M1.cota(x, y),
  pasos: [
    { ok: S => S.hueso, en: () => [10.86, 5.72, -.7] },
    { ok: S => S.llave, en: S => { const g = S.guards[0]; return [g.x, g.y, g.z + 2.7]; } },
    { ok: S => S.rejas.A, en: () => [9.5, 8.6, 1.1] },
    { ok: S => S.rejas.B, en: () => [20.5, 25.4, 2.4] },
    { ok: () => false, en: () => [25.6, 21.5, 1, 1] }
  ],
  // Su celda [centro, medio ancho, hasta dónde]: desde dentro se ven enteras las paredes de los lados
  encierro: [9.5, 2.6, 8.4],
  // Al despertar habla solo; el carcelero, al pasar, le contesta sin querer
  avisos: [{ id: 'donde', ok: S => S.preso && S.t > .5, dice: '«¿Dónde estoy?»' }, { id: 'quien', ok: S => S.preso && S.t > 3.6, dice: '«¿Quién soy?»' },
    { id: 'principito', ok: S => S.preso && S.t > 6.8 && S.guards[0].st === 'patrol' && Math.abs(S.guards[0].x - 9.5) < 5, dice: 'Carcelero: «Vaya, por fin despiertas»' },
    { id: 'pregunta', ok: S => S.preso && S.t > 9.6 && S.guards[0].st === 'patrol' && !S.guards[0].mov && Math.abs(S.guards[0].x - 9.5) < .5, gira: 'd1', rie: ['d1', 1], dial: ['«¿Qué hago aquí?»', 'Carcelero: «Ja, ja, ja… Esa es una buena pregunta»'] }, { id: 'soplo', ok: S => !S.preso && !S.rejas.B && dist(jefe(), { x: 13, y: 12 }) < 3.4, dice: 'Preso: «¡Eh, tú! ¡Sácame de aquí!»' },
    { id: 'viejo', ok: S => !S.preso && dist(jefe(), { x: 2.2, y: 8.6 }) < 2.6, dice: 'Preso: «Por favor… Sácanos de aquí»' }, { id: 'olvido', ok: S => !S.preso && dist(jefe(), { x: -18.6, y: 9 }) < 3, dice: 'Presa: «Por favor… Ayúdanos»' }],
  portada: [9.5, 5.25, -2, 12.7, 0, 1.5, 11.7], cepo: [9.5, -.92, 3.5],   // cenital: el héroe tirado en el suelo de su celda, encadenado del cuello a la argolla
  // Ratas [x, y] y corros de cucarachas [x, y, cuántas]
  fuegos: [[-11.3, 19.4], [3.3, 18.3], [22.3, 18.6], [-2.1, 2.9], [-8.2, 6.6]],
  ratas: [[8.1, 5.3], [2.6, 9.6], [15.5, 10.5], [24, 10.4], [-3.4, 12], [-5.4, 23], [18.4, 15.4], [-7.6, 5.4], [21, 20], [-14, 10.5], [-23.4, 9.6], [28.4, 21.6]],
  cucarachas: [[8.5, 4.4, 6], [11.2, 6.9, 5], [8.3, 9.7, 6], [17, 10.5, 5], [23.6, 6.2, 5], [13, 14.4, 5], [7.4, 14, 4], [2.6, 19.6, 6], [-10.4, 23.6, 6], [19, 20.6, 6], [-3, 25.8, 5], [-20, 4.6, 5], [-2.4, 3.6, 5], [-12.6, 10, 5]],
  cosas: [{ id: 'hueso', n: 'Hueso', x: 10.6, y: 5.6, dir: -.4, z: .8, reja: 'hueso', da: 'hueso', dice: 'Un hueso afilado. Servirá' }, { id: 'celda', n: 'Puerta de la celda', x: 9.5, y: 7.4, dir: NL, z: 1.6, reja: 'A', pide: 'llave', no: 'Está cerrada. El carcelero lleva las llaves.' },
    { id: 'torno', n: 'Torno del rastrillo', x: 20.5, y: 25.4, dir: EL, z: 1.4, reja: 'B', pide: 'llave', no: 'El torno tiene un candado', dice: 'El rastrillo se alza, y se ha oído', ruido: 7 }],
  elfos: [{ id: 'es', name: 'Draek', x: 9.5, y: 4.6, dir0: SL, skill: 'chain', locked: ['Desviar', 'Duelo'] }],
  vecinos: [['p3', 2.2, 5.1, SL + .2], ['p1', 17.7, 5.4, SL + .5], ['p2', 13, 13.42, NL], ['p2', -18.5, 7.42, SL], ['p1', -18, 4.5, SL - .4], ['p3', -16.6, 14.9, NL - .3],
    ['pm', -1.62, 6.12, SL, { hp: 0, z: .60, atado: 1 }], ['z4', -20.6, 11.25, -1.9], ['z5', -14.3, 11.55, -1.5]],
  guardias: [
    { id: 'd1', kind: 'cc', name: 'El carcelero', llave: true, sp: .8, wp: [{ x: 20.5, y: 10.4, look: [[WL, 1.4]] }, { x: 9.5, y: 9.42, look: [[NL, 2.6]] }, { x: 2.8, y: 10.5, look: [[WL, 1.2]] }, { x: 9.5, y: 9.42, look: [[NL, 2]] }] },
    { id: 'd3', kind: 'ce', name: 'El guardia de la galería', wp: [{ x: 6.6, y: 20, look: [[WL, 1.8]] }, { x: 12.6, y: 19.9, look: [[EL, 1.2]] }, { x: 12.8, y: 24, look: [[EL, 2.4]] }, { x: 7.4, y: 24.1, look: [[NL, 1]] }] },
    { id: 'd2', kind: 'sg', name: 'El guardia de los presos', wp: [{ x: -25.6, y: 9.9, look: [[WL, 2]] }, { x: -18.5, y: 9.7, look: [[NL, 2.4]] }, { x: -5, y: 10, look: [[NL, 2.6]] }, { x: -13, y: 10.4, look: [[SL, 1.4]] }] },
    { id: 'd4', kind: 'ln', name: 'La patrulla', wp: [{ x: -10.2, y: 21.6, look: [[WL, 1.6]] }, { x: -4, y: 25, look: [[SL, 1.2]] }, { x: 2.2, y: 21.6, look: [[EL, 1.4]] }, { x: -4, y: 25, look: [[SL, 1]] }] },
    ...[[20.6, 21.4, 'rc'], [18.6, 22.6, 'ce'], [20.6, 23.4, 'rc'], [2.4, 10.6, 'rc']].map(([x, y, kind], i) => ({ id: 'q' + (i + 1), kind, name: 'Otro guardia', reserva: 'den', wp: [{ x, y, look: [[WL, 3]] }] }))
  ],
  mapa: ['################################################################', '################################################################', '#########################..#.###################################', '####...#####...#########c..#.cc.########...#####...#############', '####....###.....###...##......c.#...###.....###....###...#######', '####....###.....###...##......c.#...###.....###....###....######', '####....###.....###...##......c.#...###.....###....###....######', '####....###.....###...#.........#...###.....###....###....######', '####XXXX###XXXXX###XXX####...####XXX###XXAXX###XXXX###XXXX######', '###c.....#......cc....123.....321............#............######', '###c...cc.............123.....321.........................######', '####......c...........123.....321........................#######', '########XXX###XXX########.....########XXX###XXX#######XXXX######', '########...###...####..............###...###...#######....######', '########...###...###................##...###...##....#....######', '########...###...###................##...###...#.....#....######', '#########..###..####....##.....##...###..###..##.....#...#######', '####################....##.....##...############.....###########', '####################...............#############c.....##########', '#####################......##.......#..........#c......#########', '####################.......##..........................B321....#', '####################.....................##............B321....#', '####################.....................##............B321....#', '####################....##.....##.................c....#########', '####################....##.....##...#..........#.ccc..c#########', '####################................############.....###########', '#####################...............############..###c##########', '################################################################', '################################################################', '################################################################', '################################################################', '################################################################'] /*mapa*/
};
M1.cepoLibre = (x, y) => y < 5 && [2, 8, 9, 10, 16, 23, -12, -18, -19, -20, -26, -27].includes(x);   // junto a las argollas no caen pedruscos
// Pavimento y tono del suelo por zonas
M1.piso = () => 'irregular';
M1.tono = (x, y) => x > 26 ? ['#5a5f70', 1] : y < 9 ? ['#60616d', 1] : y < 13 ? ['#6f6f7c', 1.05] : ['#696973', 1.05];
// Barrotes, verjas, marcos y hojas de reja, y la escalera tallada en la roca: los usan todas las misiones
const HBT = { c: '#4b4155', tc: '#4b4155', e: '#6f647c', ev: '#3a3244', b: .01 }, HBCT = '#574c63', barrotesT = (k, x0, x1, y0, y1, hs) => { const n = Math.max(2, Math.round((x1 - x0) / .235)); for (let i = 1; i < n; i++) k.tube([[x0 + (x1 - x0) * i / n, y0, 0], [x0 + (x1 - x0) * i / n, y1, 0]], .026, HBCT, 'plain', 5); for (const h of hs) k.box(x0, x1, h - .035, h + .035, -.032, .032, HBT); };
const verjaT = (k, x0, x1, z, y) => k.at(0, y, z, 0, () => barrotesT(k, x0, x1, 0, 3.42, [.16, 1.3, 2.52, 3.38])), marcoT = (k, x, z, y) => { for (const q of [x - .53, x + .53]) k.box(q - .045, q + .045, y, y + 3.42, z - .05, z + .05, HBT); k.at(0, y, z, 0, () => barrotesT(k, x - .5, x + .5, 2.52, 3.42, [2.52, 3.38])); };
const hojaT = (k, w, h) => { for (const q of [.03, w - .03]) k.box(q - .03, q + .03, 0, h, -.035, .035, HBT); barrotesT(k, .03, w - .03, .02, h - .02, [.05, 1.24, h - .05]); k.box(w - .22, w - .02, 1.12, 1.36, -.06, .06, HBT); };
// Piedra tallada a mano: contorno quebrado, esquinas rotas, cara algo inclinada y manchas de humedad que siguen de una piedra a otra
const piedraRota = (k, x0, x1, y0, y1, z0, z1, sd, tono, o = {}) => {
  const az = n => { const s = Math.sin(n * 91.7 + sd * 37.31) * 43758.5453; return s - Math.floor(s); }, W = x1 - x0, D = z1 - z0, ch = o.ch ?? .1, on = o.on ?? .022, A = [], m = Math.min(W, D);
  /* recorrido: x0z0 → x0z1 → x1z1 → x1z0, con cada esquina mellada de forma distinta */
  const E = [[x0, z0, 0, 1], [x0, z1, 1, 0], [x1, z1, 0, -1], [x1, z0, -1, 0]];
  E.forEach(([x, z, dx, dz], i) => { const L = dx ? W : D, c = Math.min(m * .42, ch * (az(i) > .7 ? 1.7 : .25 + az(i + 4) * .7)), c2 = Math.min(m * .42, ch * (az((i + 1) % 4) > .7 ? 1.7 : .25 + az((i + 1) % 4 + 4) * .7)), nx = dz, nz = -dx, q = Math.max(1, Math.round(L / .42)); A.push([x + dx * c, z + dz * c]); for (let j = 1; j < q; j++) { const t = c + (L - c - c2) * (j + (az(i * 7 + j) - .5) * .5) / q, h = az(i * 11 + j + 20) * on * 1.6; A.push([x + dx * t + nx * h, z + dz * t + nz * h]); } A.push([x + dx * (L - c2), z + dz * (L - c2)]); });
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ix_ = (az(31) - .5) * (o.inc ?? .03), iz_ = (az(32) - .5) * (o.inc ?? .03), alto = (x, z, i) => y1 + (x - cx) / W * ix_ * 2 + (z - cz) / D * iz_ * 2 + (az(i + 40) - .6) * .012, r = Math.min(.045, m * .14);
  const T_ = A.map(([x, z], i) => { const u = cx - x, v = cz - z, l = Math.hypot(u, v) || 1, d = r * (.5 + az(i + 60)); return [x + u / l * d, alto(x, z, i), z + v / l * d]; }), H = A.map(([x, z], i) => [x, T_[i][1] - r * (.5 + az(i + 80) * .8), z]), C = new THREE.Color(tono), h = q => '#' + C.clone().multiplyScalar(q).getHexString(), w = new THREE.Vector3();
  const sucio = ([x, y, z]) => { w.set(x, y, z).applyMatrix4(k.M); const n = ruido(w.x * .85 + 3.1, w.y * .6, w.z * .85) * .6 + ruido(w.x * 2.7, w.y * 1.4 + 5, w.z * 2.7) * .4; return 1 - .42 * suave(.02, .5, n); };
  k.f('plain', T_, h(1), { sh: T_.map(sucio) });
  for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length, a = A[i], b = A[j]; k.f('plain', [H[i], H[j], T_[j], T_[i]], h(.72 + az(i + 90) * .2), { sh: [H[i], H[j], T_[j], T_[i]].map(sucio) }); k.f('plain', [[a[0], y0, a[1]], [b[0], y0, b[1]], H[j], H[i]], h(.4 + az(i + 100) * .12)); }
};
const TONOS_P = ['#4d4a56', '#554c53', '#434149', '#514e57', '#484650'];
const escaleraRoca = k => { const az = (a, b) => { const s = Math.sin(a * 91.7 + b * 263.3) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < 8; i++) { const y = -1.75 + i * .25, z = 13 + i * .375, n = 2 + (az(i, 2) * 2.6 | 0); k.box(.7, 4.3, -2.1, y - .12, z + .04, z + .5, { b: 0, c: '#1b1725', tc: '#1b1725' });
    let X = .7 + az(i, 3) * .05; const C = Array.from({ length: n - 1 }, (_, j) => .7 + 3.6 * (j + 1 + (az(i, j + 5) - .5) * .62) / n); C.push(4.3 - az(i, 4) * .05);
    C.forEach((f, j) => { const q = az(i, j + 9), hundida = az(i, j + 30) > .8 ? .05 : 0; piedraRota(k, X + .012, f - .012, y - .28, y + .01 + (q - .5) * .05 - hundida, z - .06 + az(i, j + 20) * .1, z + .4, i * 9 + j * 3.7 + 1, TONOS_P[az(j, i + 3) * 5 | 0], { ch: .1, on: .03, inc: .045 }); X = f; });
    /* cascotes caídos contra la pared */
    if (az(i, 50) > .45) { const s = az(i, 51) > .5 ? 1 : 0, r = .06 + az(i, 52) * .07; k.at(s ? 4.12 - r : .88 + r, y, z + .2, az(i, 53) * 6, () => piedraRota(k, -r, r, -.05, r * .9, -r * .8, r * .8, i + 70, TONOS_P[i % 5], { ch: .06, on: .02, inc: .08 })); } } };
M1.monta = async g => {
  const Q = Math.PI / 2, P = (k, G, i, x, z, ry = 0, sc = 1, y = 0) => pon(k, G, i, x, y, z, ry, sc), D = [], F = '#ff7a3c', VI = '#7a4cff', HM = 8.6;
  const T = (fn, o = {}) => tramo(g, fn, { dentro: 1, ...o }), alza = async (fn, o) => { const q = await T(fn, o); if (o?.huella) D.push(q); return q; };
  g.add(...suelos(1), losas()); const mueve = g.userData.mueve = [];
  // --- Mazmorras: excavadas en la roca. Cada zona de roca es un sólido aparte, para rebajar solo la que tapa
  const B = M1.B0 = M1.base(), pil = (x, y) => M1.pilares.some(([a, b]) => (x === a || x === a - 1) && (y === b || y === b - 1));
  const FO = -2;                                                   // desde dónde arranca la roca
  const hueco = (x, y) => { const c = B[y]?.[x - M1.x0] ?? '#'; return c === '#' ? 0 : y === 8 || y === 12 && c === 'X' ? (x < 0 && x > -10 ? 3.6 : 1.4) : x === 15 && y > 19 ? 4 : x === 23 && y >= 20 ? 4.6 : x > 23 && y >= 20 ? 0 : 0; };
  const base = (x, y) => { if (x < M1.x0 || y < 0 || x > 31 || y > 31) return FO; const h = hueco(x, y); return h || (B[y][x - M1.x0] === '#' && !pil(x, y) ? FO : null); };
  // Tramos de roca. alt: alturas de corte que se preparan antes de jugar; baja: corte más hondo con el héroe abajo o arriba
  const TR = { ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['b' + i, { alt_: [-.1], sombra: .5, fondo: 1 }])), n: { alt_: [-.1], sombra: .5 }, t: { alt_: [.4], baja: [.4, -.1], sombra: .6 }, r: { alt_: [-.1, 2.3], sombra: 1.4 }, o: { alt_: [2.3], sombra: 2.6 }, e: { alt_: [-.1, 2.3], sombra: 1.4 }, s: { alt_: [1], baja: [1, 0] }, es: { alt_: [-.1, 1], baja: [1, -.1], sombra: 1 }, ww: { alt_: [-1.6, 1], baja: [1, -1.6], sombra: 1 }, mw: { alt_: [-.55, 2.3], baja: [0, -.55], sombra: .5 }, k4: { alt_: [-.1] }, k12: { alt_: [-.1] }, k19: { alt_: [-.1] }, fw: { alt_: [-.1] }, f2w: { alt_: [-.1] }, m: { alt_: [-.55, 2.3], baja: [0, -.55], sombra: .5 }, w: { alt_: [-1.6, 1], baja: [1, -1.6], sombra: 1 }, d: { alt_: [2.3] }, c4: { alt_: [-.1], lado: 1 }, c12: { alt_: [-.1], lado: 1 }, c19: { alt_: [-.1] }, f: { alt_: [-.1] }, f2: { alt_: [-.1] } };
  const grupo = (x, y) => (x >= 23 && y >= 23) || (x > 30 && y > 14) ? 'es' : x === 23 && y > 19 ? 'r' : y >= 27 || (y >= 24 && x >= 4 && x < 15) ? 's' : y === 8 && x > -11 && x < 1 ? 't' : y < 3 && (x > 0 || x < -10) ? 'b' + (x < -22 ? 0 : x < 0 ? 1 : x < 6 ? 2 : x < 13 ? 3 : x < 20 ? 4 : 5) /* el fondo de las celdas va por tramos: rebajar uno no toca a los demás */ : y < 3 || (x < 0 && x > -11 && y < 9) ? 'n' : x < -12 && y >= 20 ? 'o' : x < -10 && hueco(x, y) ? (y === 8 ? 'fw' : 'f2w') : x < -10 && y < 10 ? (x > -18 ? 'k4' : x > -26 ? 'k12' : 'k19') : x < -15 ? 'mw' : x < -4 ? 'ww' : x < 6 && y >= 12 && y < 20 ? 'w' : (x >= 23 && y >= 18) || x >= 26 || (x === 25 && y < 5) ? 'e' : hueco(x, y) && y === 8 ? 'f' : hueco(x, y) && y === 12 ? 'f2' : y < 10 ? (x < 8 ? 'c4' : x < 16 ? 'c12' : 'c19') : x === 15 && y > 17 ? 'd' : 'm';
  const col = { m: [[10.4, 12.4, .6], [16.6, 12.3, .65], [20, 12.3, .5], [6.6, 18.9, .5], [13.2, 18.9, .5]], w: [[4, 18.4, .7]], s: [[2.4, 27, .8], [-8.8, 27, .9], [-2.6, 27, .6], [20.6, 27, .6]], ww: [[-12, 18.4, .8]], mw: [[-19.4, 12.4, .6], [-25.6, 12.3, .65]], k4: [[-14.3, 8.8, .55]], k12: [[-21.7, 8.7, .5]], k19: [[-29.5, 8.8, .6]], e: [[26, 10.2, .5], [23, 18.6, .55]], es: [[23, 25, .6]], n: [[13, 3, .5], [20.4, 3, .5]], c4: [[5.3, 8.8, .55]], c12: [[12.7, 8.7, .5], [14.3, 8.8, .45]], c19: [[20.5, 8.8, .6]] };
  for (const id in TR) await alza(k => { cueva(k, id, base, grupo, [-42, -11, 42, 43]); for (const [x, z, s] of col[id] || []) k.at(0, FO, 0, 0, () => k.columna(x, z, HM - FO, s, { lisa: 1 })); }, { corte: 1, mudo: 1, roca: 2, s: 7, sombra: id === 's' || id === 'd' ? 2.6 : .5, ...TR[id] });
  for (const [x, y, gr = .8] of M1.pilares) await alza(k => { k.columna(x, y, HM, gr); for (const [a, b, r, h] of gr > 1 ? [] : [[1.05, .5, .24, .8], [-1.1, -.5, .28, 1]]) k.pincho(x + a, 0, y + b, r, h); }, { corte: 1, mudo: 1, roca: 2, fino: 1, max: 3, sombra: 3.4, alt_: [2.3] });
  const lv = (x, z) => altura(Math.floor(x), Math.floor(z));
  await T(k => { for (const [x, z, r, h] of [[1.3, 9.4, .24, .9], [22, 9.35, .26, 1], [4.4, 11.7, .22, .7], [3.7, 4.5, .2, .8], [12.4, 9.3, .2, .6], [18.7, 3.5, .24, .9], [22.4, 4.4, .24, .9], [8.6, 16.6, .22, .8], [12.3, 16.6, .26, 1], [22.4, 16.6, .24, .9], [20.6, 13.4, .24, 1], [17.4, 14.3, .2, .7], [-11.6, 15.4, .3, 1.3], [-11.3, 15.9, .2, .7], [3.6, 16.2, .3, 1.2], [3.5, 26.5, .26, .9], [-13.4, 11.7, .22, .7], [-12.7, 4.5, .2, .8], [-21.4, 9.3, .2, .6], [-27.7, 3.5, .24, .9], [-17.6, 16.6, .22, .8], [-21.3, 16.6, .26, 1], [22.6, 26.6, .3, 1.2], [16.4, 23.4, .22, .8]]) k.pincho(x, lv(x, z) - .05, z, r, h); k.crystals(18.6, -2, 6.9, 4, .35); k.crystals(3.6, -2, 7, 3, .3); k.crystals(20.6, 0, 14.6, 4, .4); k.crystals(-12.6, -2, 7, 3, .3); k.crystals(-27.6, -2, 6.9, 4, .35); k.lichen(-25, -2, 9.4, 1.1); k.lichen(16, -2, 9.4, 1.1); k.lichen(-3, 0, 26.6, 1.4); }, { mudo: 1 });
  // Rejas de las grutas; la puerta gira sobre las bisagras
  await T(k => { for (const [a, b, , , z] of M1.grutas) { const y = -2, p = a === 7 ? 9.5 : 0; if (!p) verjaT(k, a - .15, b + 1.15, z + .5, y); else { verjaT(k, a - .15, p - .6, z + .5, y); verjaT(k, p + .6, b + 1.15, z + .5, y); marcoT(k, p, z + .5, y); } } });
  for (const [id, x, y, z] of [['A', 9.03, -1.98, 8.5]]) { const hoja = await T(k => hojaT(k, .94, 2.46)); hoja.position.set(x, y, z); mueve.push([id, hoja, 'rotation.y', 0, -1.85]); }
  const rastrillo = await tramo(g, k => k.at(23.7, 0, 21.5, Q, () => rastrilloF(k, 2.94, .42, 4.4, 7))); mueve.push(['B', rastrillo, 'position.y', 0, 3.7]);
  // Escalera tallada en las mismas losas del pasillo, de pared a pared y en su misma dirección
  for (const [ex, ez, eq] of [[14, 8, -Q], [-23, 13, Q], [40, 19, -Q]]) tinte(await T(k => k.at(ex, 0, ez, eq, () => escaleraRoca(k))));
  const huesoS = await T(k => k.at(0, 0, 0, 0, () => k.lathe([[-.24, .012], [-.235, .036], [-.2, .042], [-.165, .024], [.08, .02], [.16, .017], [.25, .004]], 7, { c: '#cdbca6' }), 0, Q)); huesoS.position.set(10.86, -1.925, 5.72); huesoS.rotation.y = .5; mueve.push(['hueso', huesoS, 'position.y', -1.925, -9]);
  await alza(k => k.at(22.7, 0, 21.5, -Q, () => { k.molduraF(3.3, 2.6, 4.6, .12, { w: .36, t: .5, conopial: 1 }); k.star(0, 5.3, .38, .3, .6, .5, FZ.br); for (const s of [-1, 1]) k.pilarF(s * 1.86, 5.1, .46, -.4, .3);
    k.at(0, 3.9, .3, 0, () => { k.at(0, 0, 0, 0, () => k.lathe([[-1.3, .06], [-.8, .06], [-.8, .2, FZ.br], [-.74, .2], ...Array.from({ length: 15 }, (_, i) => [-.7 + i * .1, i % 2 ? .16 : .13]), [.74, .2, FZ.br], [.8, .2], [.8, .06], [1.3, .06]], 8, { c: FZ.bd }), 0, Q); for (const s of [-1, 1]) k.box(s * 1.05 - .08, s * 1.05 + .08, -.28, .28, -.3, .12, FM); }); }), { corte: 1, mudo: 1 });
  await T(async k => { for (const [x, z, a, c] of [[-11.4, 24.6, .6, .36], [22.3, 19.2, -1.2, .36]]) await P(k, 'froca', 5, x, z, a, c, lv(x, z)); }, { mudo: 1 });
  // Sala central: solo el gran fuego y los pilares. Al fondo, aparte, la sala de torturas con sus máquinas
  await alza(async k => {
    await P(k, 'fuegos', 5, -4, 20, 0, 1.5, 0); for (const [i, x, z, a, s] of [[1, -8.3, 4.7, Q, 1.05], [3, -4.5, 2.85, 0, 1], [0, -1.65, 5.1, Q, 1.05], [2, -7.3, 2.9, .5, 1]]) await P(k, 'tormento', i, x, z, a, s, 0);
    for (const [x, z] of [[-11.3, 19.4], [3.3, 18.3], [22.3, 18.6], [-2.1, 2.9], [-8.2, 6.6]]) await P(k, 'fuegos', 3, x, z, 0, 1.15, 0); for (const x of [24.6, -28.4]) await P(k, 'fuegos', 3, x, 9.5, 0, 1.15, -2);
  }, { huella: 1 });
  // Cuerpo de guardia: la mesa, las armas y el torno
  await alza(async k => {
    k.at(21.55, 0, 25.66, -Q, () => palancaF(k), 0, 0, .9); await P(k, 'arsenal', 0, 19.35, 26.5, 0, .95, 0);
    await P(k, 'comedor', 0, 18.4, 24.4, 0, .95, 0); k.at(18.4, .75, 24.4, 0, () => { k.jarraA(.2, 0, -.28, 1.1, undefined, 2); k.tazaA(.16, 0, .3, .4); k.tazaA(-.85, 0, .1, 2.4); }); await P(k, 'comedor', 1, 19.8, 24.4, -Q, 1.1, 0);
  }, { huella: 1 });
  const vara = await T(varaF); vara.position.set(21.55, 1.026, 25.66); vara.scale.setScalar(.9); mueve.push(['B', vara, 'rotation.z', -.6, .6]);
  const cosas = k => { for (const [x, y] of M1.cajas) if (!M1.enseres.flatMap(e => e[6]).some(m => m[0] === x && m[1] === y)) k.bultos(x, y, lv(x, y)); }, enseres = async k => { for (const [g_, i, x, z, a, s, , y = 0] of M1.enseres) await P(k, g_, i, x, z, a, s, y + lv(x, z) + .02); };
  await T(async k => {
    for (const x of [5.4, 13.5, 20.5, -14.4, -22.5]) await P(k, 'fuegos', 1, x, x === 13.5 || x === -22.5 ? 10.12 : 9.12, 0, 1, -.95); await P(k, 'fuegos', 1, 9.6, 19.12, 0, 1, 1.05);
    cosas(k); await enseres(k); for (const x of [27.6]) await P(k, 'fuegos', 3, x, 20.45, 0, 1.15, -2);
  }, { mudo: 1 });
  // Sumidero del pasillo: un hueco negro bajo la reja
  tinte(await T(k => { k.at(11.7, -2, 10.1, 0, () => { const N = { b: 0, c: '#020104', tc: '#020104' }, M = { b: 0, c: '#1b1724', tc: '#2a2436' }; k.box(-.42, .42, .0, .056, -.42, .42, N); for (const s of [-1, 1]) { k.box(-.48, .48, .02, .085, s * .45 - .035, s * .45 + .035, M); k.box(s * .45 - .035, s * .45 + .035, .02, .085, -.42, .42, M); } for (let i = 0; i < 6; i++) k.box(-.35 + i * .14 - .015, -.35 + i * .14 + .015, .05, .075, -.42, .42, M); for (const z of [-.14, .14]) k.box(-.42, .42, .05, .07, z - .013, z + .013, M); }); }, { mudo: 1 }));
  const AZ_ = '#7f8cff', LZ = [[9.5, 10, 3.4, F, .4], [5.4, 10.3, 3.2, F, .55], [13.5, 11, 3, F, .5], [20.5, 10.3, 3.2, F, .55], [24.4, 10, 2.2, F, .7], [2.2, 10.4, 2.4, F, .35], [-.8, 10.5, 2.2, F, .3], [-8.2, 10.5, 2.2, F, .3], [-11.2, 10.4, 2.4, F, .35], [-14.4, 10.3, 3.2, F, .55], [-18.5, 10, 3.2, F, .35], [-22.5, 11, 3, F, .5], [-28.2, 10, 2.4, F, .7], [-18.5, 5.4, 2.6, AZ_, .4], [-25.8, 5.6, 2.3, AZ_, .35], [-11.5, 6, 2, AZ_, .35], [-16.4, 14.6, 2, AZ_, .3], [-22.4, 14.6, 2, AZ_, .3], [-5, 11, 2.8, F, .45], [9.5, 5.4, 2.6, AZ_, .4], [16.8, 5.6, 2.3, AZ_, .35], [23.6, 6, 2.3, AZ_, .35], [2.5, 6, 2, AZ_, .35], [7.4, 14.6, 2, AZ_, .3], [13.4, 14.6, 2, AZ_, .3], [23.8, 14.6, 2, AZ_, .3], [18.4, 15.2, 2.6, VI, .55], [-4.5, 5, 3.6, F, .8], [-2.1, 3.2, 2.2, F, .55], [-7.8, 6.3, 2.4, F, .6], [-4, 20, 6.4, F, .95], [-10.8, 19.6, 3, F, .75], [2.8, 18.6, 3, F, .75], [-9.6, 14.8, 2.4, AZ_, .4], [1.6, 14.8, 2.4, AZ_, .4], [-9.6, 24.6, 2.4, AZ_, .35], [9.6, 20.2, 2.8, F, .6], [6, 22, 2.4, AZ_, .3], [22, 19.2, 3, F, .8], [18.4, 24.4, 2.2, F, .4], [17.6, 19.6, 2.2, F, .45], [2, 25, 2.2, VI, .4], [27.8, 21.6, 3, F, .7], [30, 21.5, 2.4, AZ_, .4]]; M1.haces = LZ.filter(l => l[3] === AZ_ && M1.den(l[0], l[1])).map(([x, y, r]) => [x, altura(x, y), y, r * .72, 5.6, '#9aa0c4', .13]); g.add(guijarros(true), manchas(true), aguaSuelta(), charcos(LZ));
  g.userData.huellas = D;
};
usaNivel('m1');
