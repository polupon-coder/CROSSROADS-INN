// Misión 1: el Guerrero de la casa Velkyr despierta preso bajo la catedral de Nherath y tiene que escapar.
// base(): trazado a mano. mapa: trazado + huella de los edificios (lo genera herramientas/huella.cjs).
const M1 = {
  x0: -13, w: 75, h: 46, C: 2,                                            // C: altura de la ciudad; la sala de torturas está a 0 y las celdas, en lo más hondo, a -2
  den: (x, y) => x < 27 && y < 32,
  // Las celdas son lo más hondo: de ahí se sube a la sala de torturas, y de ella a la ciudad
  cota: (x, y) => x < 0 ? 0 : y <= 12 || (y <= 16 && x > 4 && (x < 16 || x > 20)) ? -2 : 0,
  abre: (x, y) => { x = Math.floor(x); y = Math.floor(y); const B = M1.B0 || (M1.B0 = M1.base()); return x >= M1.x0 && y >= 0 && M1.den(x, y) && B[y][x - M1.x0] !== '#'; },
  base() {
    const D = M1.x0, G = Array.from({ length: 46 }, () => Array(M1.w).fill('.')), R = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x - D] = c; };
    R(D, 0, -1, 45, '#');
    R(0, 0, 26, 31, '#');                                                                // roca de la mazmorra
    for (const [a, b, c, d, z] of M1.grutas) { R(a, c, b, d, '.'); R(a, z, b, z, 'X'); } G[8][9 - D] = 'A'; G[17][19 - D] = 'D'; // grutas con rejas, separadas por roca
    R(1, 9, 25, 11, '.'); R(0, 9, 0, 11, '1'); R(-1, 9, -1, 11, '2'); R(-2, 9, -2, 11, '3'); // galería de las celdas y, en su misma línea, la escalera
    R(-7, 9, -3, 12, '.'); R(-12, 13, 3, 26, '.'); R(4, 20, 15, 23, '.'); R(16, 18, 22, 26, '.'); // sala de torturas, galería baja y cuerpo de guardia
    for (const [x, y] of M1.salientes) G[y][x - D] = '#'; for (const [x, y] of M1.pilares) R(x - 1, y - 1, x, y, '#');
    R(23, 20, 23, 22, 'B'); R(24, 20, 24, 22, '3'); R(25, 20, 25, 22, '2'); R(26, 20, 26, 22, '1'); // rastrillo y escalera a la plaza
    R(16, 27, 17, 27, 'E'); R(16, 28, 17, 28, '.'); R(16, 29, 17, 29, '3'); R(16, 30, 17, 30, '2'); R(16, 31, 17, 31, '1'); // desagüe hacia la calle baja
    R(27, 26, 61, 28, '~'); R(33, 26, 35, 28, '.'); R(53, 26, 55, 28, '.');              // canal y puentes
    R(29, 22, 31, 24, '#');                                                              // torre de la arquera
    R(0, 45, 57, 45, '|');
    for (const [x, y] of M1.setas) G[y][x - D] = 's'; for (const [x, y] of M1.cajas) G[y][x - D] = 'c';
    return G.map(r => r.join(''));
  },
  // Grutas de los presos: x inicial y final, y inicial y final, fila de la reja. La última, abajo, es la de la Ladrona
  grutas: [[1, 3, 4, 7, 8], [7, 11, 3, 7, 8], [15, 18, 3, 7, 8], [22, 25, 4, 7, 8], [6, 8, 13, 16, 12], [12, 14, 13, 16, 12], [22, 25, 13, 16, 12], [17, 20, 13, 16, 17]],
  salientes: [[7, 3], [11, 3], [15, 3], [25, 4], [6, 16], [14, 16], [25, 16], [17, 13], [13, 9], [25, 11], [-12, 13], [3, 13], [-12, 26], [-7, 9]],
  pilares: [[-7, 17], [0, 17], [-7, 24], [0, 24]],
  setas: [[28, 14], [28, 15], [29, 15], [36, 24], [37, 24], [36, 25], [51, 13], [51, 14], [52, 24], [59, 22], [59, 23], [60, 23], [42, 31], [42, 32], [43, 32], [26, 40], [27, 40], [26, 41], [43, 43], [44, 43], [44, 44], [54, 31], [55, 31], [1, 33], [1, 34], [19, 34], [3, 24], [3, 25], [-12, 21], [-12, 22]],
  cajas: [[22, 24], [33, 16], [34, 16], [38, 12], [39, 12], [50, 18], [50, 19], [56, 21], [57, 21], [38, 30], [47, 30], [31, 42], [32, 42], [37, 43], [50, 41], [50, 42], [52, 44], [12, 33], [13, 33], [30, 30], [31, 11], [56, 10], [48, 10], [50, 10], [52, 30], [56, 30], [41, 38], [8, 35], [51, 42]],
  // Atrezo que va en lugar de los bultos genéricos: [grupo, pieza, x, z, giro, escala, casillas que tapa, altura]
  enseres: [
    ['mercado', 4, 34, 16.5, 1.4, 1.05, [[33, 16], [34, 16]]], ['mercado', 0, 38.5, 12.5, .1, 1.1, [[38, 12]]], ['mercado', 3, 39.45, 12.45, .3, 1.15, [[39, 12]]], ['mercado', 2, 56.5, 21.5, .2, 1.15, [[56, 21]]], ['mercado', 1, 57.4, 21.45, -.2, 1, [], .82], ['espionaje', 5, 57.78, 21.75, .3, 1, [], .84],
    ['muelles', 2, 50.5, 19, 1.5708, 1.4, [[50, 18], [50, 19]]], ['muelles', 3, 38.5, 30.4, -.8, 1.05, [[38, 30]]], ['muelles', 5, 47.5, 30.4, .9, 1.25, [[47, 30]]], ['muelles', 1, 30.5, 30.5, .6, 1.35, [[30, 30]]], ['muelles', 0, 31.5, 42.5, .5, .95, [[31, 42]]], ['mercado', 5, 32.42, 42.5, .3, 1.3, [[32, 42]]], ['muelles', 4, 37.5, 43.5, -.4, 1, [[37, 43]]],
    ['alquimia', 4, 50.5, 41.5, .4, 1.25, [[50, 41]]], ['alquimia', 0, 50.5, 42.66, 0, 1.1, [[50, 42], [51, 42]], .82], ['alquimia', 2, 50.5, 42.28, 0, 1.1, [], .82], ['alquimia', 5, 51.35, 42.5, 0, 1.1, [], .82], ['alquimia', 1, 51.72, 42.55, .8, 1, [], .82], ['alquimia', 3, 52.5, 44.5, .5, 1.15, [[52, 44]]],
    ['hogar', 2, 12.5, 33.5, .5, 1.3, [[12, 33]]], ['hogar', 1, 13.5, 33.5, .2, 1.45, [[13, 33]]], ['hogar', 3, 8.5, 35.5, .2, 1.25, [[8, 35]]], ['hogar', 4, 41.5, 38.5, .4, 1.2, [[41, 38]]],
    ['santuario', 5, 31.5, 11.5, .3, 1.35, [[31, 11]]], ['santuario', 5, 56.5, 10.5, -.4, 1.35, [[56, 10]]], ['santuario', 3, 48.5, 10.5, .2, 1.05, [[48, 10]]], ['santuario', 0, 50.5, 10.5, 0, 1.25, [[50, 10]]], ['santuario', 2, 52.5, 30.5, .3, 1.35, [[52, 30]]], ['santuario', 2, 56.5, 30.5, -.3, 1.35, [[56, 30]]],
    // Mesa de los guardias
    ['espionaje', 3, 17.75, 24.4, .2, 1, [], .75], ['santuario', 1, 18.35, 24.2, 0, .85, [], .75], ['hogar', 3, 18.95, 24.36, .3, .62, [], .7], ['espionaje', 0, 17.95, 24.18, .3, 1, [], .75], ['muelles', 0, 22.3, 24.2, .3, .9, [[22, 24]]],
    // Los que no salieron
    ['esqueletos', 0, 11.35, 5.1, -1.1, 1, []], ['huesos', 3, 7.75, 6.95, .4, 1, []], ['huesos', 0, 8.05, 6.35, 2.2, 1.1, []], ['huesos', 5, 1.6, 4.75, .3, .95, []], ['esqueletos', 2, 16.3, 4.6, .4, 1, []], ['esqueletos', 4, 18.4, 5.4, -.9, 1, []], ['esqueletos', 3, 23.3, 5.1, .3, 1, []], ['huesos', 2, 24.9, 6.9, 1.2, 1.1, []],
    ['esqueletos', 1, 7.4, 14.7, .5, 1, []], ['huesos', 4, 13.4, 15.4, .8, 1.05, []], ['esqueletos', 0, 24.5, 15.5, -2.7, 1, []], ['huesos', 1, 22.9, 14.2, .5, 1.1, []], ['huesos', 0, 4.4, 9.5, .6, 1.1, []], ['huesos', 1, 20.2, 11.5, 1.5, 1.1, []],
    ['huesos', 5, -5.4, 26.3, .4, 1.1, []], ['huesos', 3, -11.4, 17, 2, 1, []], ['huesos', 3, 20.3, 16.2, 1, 1, []]
  ]
};
// Vecinos: gente de la calle que ni ayuda ni avisa. Solo se ven; se giran a mirarte y se encogen si hay jaleo
NIVELES.m1 = {
  titulo: 'La noche de las campanas', ciudad: true, x0: M1.x0, oscuro: [28 - M1.x0, 33],
  // Lo que se ve mientras está preso: su celda entera y el pasillo de enfrente, que se apaga hacia los lados
  preso: (x, y) => { const s = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, d = Math.abs(x - 9.5); return y < 8.4 ? 1 - s(2.9, 3.6, d) : (1 - s(2.6, 5.4, d)) * (1 - s(12, 13.6, y)); }, calabozo: [7.6, 11.4, 7.72], dentro: (x, y) => (x < 24 && y < 30) || (x < 27 && y < 17),
  meta: ['Busca algo que sirva de arma', 'Quítale la llave al carcelero', 'Abre tu celda', 'Libera a la Ladrona', 'Recupera tu armadura y tu espada', 'Salid de las mazmorras', 'Llegad al Puente del Arpa'],
  consejo: ['Acércate a los restos de tu celda y recoge el hueso.', 'Arrímate a la reja. Cuando el carcelero pase a tu lado, pulsa el hueso.', 'Tienes la llave. Pulsa su botón para abrir la celda.', 'Sube la escalera y cruza la sala de torturas. En sigilo no te oirán; corriendo, sí.', 'Ella puede forzar la cerradura del baúl. Acércate y pulsa su botón.', 'La palanca alza el rastrillo, pero hace ruido. La Ladrona también puede abrir el desagüe sin que se oiga.', 'La Ladrona va contigo: pulsa su daga y toca a un guardia. El puente está al sureste.'],
  conLlave: 'Tienes la llave: púlsala para abrir',
  historia: 'La casa Ossarn ha pasado a cuchillo a la casa Velkyr. Solo han dejado vivo a su Guerrero: al tercer toque de campana lo sacrificarán en la catedral. Creen que unos barrotes bastan para detenerlo.',
  gana: 'La Ladrona se une a ti',
  exit: { x0: 58, x1: 61.6, y0: 37.6, y1: 42.4 },
  alt: (x, y, c) => x < 3 && y < 12 && '123'.includes(c) ? -2 + c * .5 : c === '3' ? .5 : c === '2' ? 1 : c === '1' ? 1.5 : M1.den(x, y) ? M1.cota(x, y) : 2,
  tope: (x, y, c) => (x === -5 || x === -4) && (y === 19 || y === 20) ? 1.7 : x >= 29 && x <= 31 && y >= 22 && y <= 24 ? 5.6 : 99,
  pasos: [
    { ok: S => S.hueso, en: () => [10.86, 5.72, -.7] },
    { ok: S => S.llave, en: S => { const g = S.guards[0]; return [g.x, g.y, g.z + 2.7]; } },
    { ok: S => S.rejas.A, en: () => [9.5, 8.6, 1.1] },
    { ok: S => S.rejas.D, en: S => { const h = S.elves[0]; return h.z < -.3 ? [-.6, 10.5, 1.6] : [19.5, 17.6, 3.1]; } },
    { ok: S => S.armado, en: () => [16.9, 19.3, 1.9] },
    { ok: S => !NIV.dentro(S.elves[0].x, S.elves[0].y), en: S => S.rejas.E ? [17, 28.4, 2.2] : S.rejas.B ? [23.5, 21.5, 2.4] : [20.5, 25.6, 2.4], vuelo: [[44, -6, 17, 70, 0, .1, 3], [66, 40, 8, 62, 0, .3, 2.6], ['heroe', 1.8]] },
    { ok: () => false }
  ],
  portada: [9.5, 5.35, -2, 17, 0, 1.5, 9], cepo: [9.5, -.92, 3.5],   // cenital: el héroe tirado en el suelo de su celda, encadenado del cuello a la argolla
  // Ratas [x, y] y corros de cucarachas [x, y, cuántas]
  ratas: [[8.1, 5.3], [2.6, 9.6], [15.5, 10.5], [24, 10.4], [-3.4, 12], [-5.4, 23], [18.4, 14.4], [21, 20], [30, 14.5], [41, 27], [51, 32.5], [24, 34.5]],
  cucarachas: [[8.5, 4.4, 6], [11.2, 6.9, 5], [8.3, 9.7, 6], [17, 10.5, 5], [23.6, 6.2, 5], [13, 14.4, 5], [7.4, 14, 4], [2.6, 19.6, 6], [-10.4, 23.6, 6], [19, 20.6, 6], [-3, 25.8, 5]],
  cosas: [{ id: 'hueso', n: 'Hueso', x: 10.6, y: 5.6, dir: -.4, z: .8, reja: 'hueso', da: 'hueso', dice: 'Un hueso afilado. Servirá' }, { id: 'celda', n: 'Puerta de la celda', x: 9.5, y: 7.4, dir: NL, z: 1.6, reja: 'A', pide: 'llave', no: 'Está cerrada. El carcelero lleva las llaves.' }, { id: 'reja', n: 'Celda de la Ladrona', x: 19.5, y: 18.5, dir: NL, z: 1.6, reja: 'D', pide: 'llave', no: 'Está cerrada.', libera: 'la', dice: 'Ladrona: «Tus cosas están en ese baúl. Déjame a mí»' },
    { id: 'baul', n: 'Baúl', x: 18.35, y: 19.3, dir: WL, z: 1, reja: 'baul', pide: 'libre', no: 'Cerrado. Quien sepa de cerraduras está presa aquí al lado.', forzar: true, da: 'armado', dice: 'Tu armadura, tu espada y tu cadena' }, { id: 'desague', n: 'Reja del desagüe', x: 17, y: 26.4, dir: SL, z: .8, reja: 'E', pide: 'armado', no: 'Antes, tu armadura y tu espada', forzar: true, dice: 'Ladrona: «Por aquí no nos oirá nadie»' },
    { id: 'torno', n: 'Palanca del rastrillo', x: 20.5, y: 25.4, dir: EL, z: 1.4, reja: 'B', pide: 'armado', no: 'Antes, tu armadura y tu espada', dice: 'El rastrillo se alza, y se ha oído', ruido: 7 }, { id: 'campana', n: 'Cuerda de la campana', x: 56.5, y: 16.6, dir: NL, z: 1.8, dice: 'Cuerda cortada: la campana no sonará' }],
  elfos: [{ id: 'es', name: 'Guerrero', x: 9.5, y: 4.6, dir0: SL, skill: 'chain', locked: ['Desviar', 'Duelo'] }, { id: 'la', name: 'Ladrona', x: 18.7, y: 15.2, dir0: SL, skill: 'dagger', aux: true, cap: true }],
  vecinos: [['vp', 2.6, 5.7, 1.35], ['vp', 13.1, 14.3, -1.2], ['v1', 36.4, 9.5, .15], ['v5', 37.7, 9.6, 2.9], ['v4', 33.6, 17.7, 1.1], ['v2', 57, 20.4, 1.8], ['v9', 46.6, 9.4, 1.9], ['vk', 38.7, 38.4, 1.3], ['v8', 42.6, 38.4, .5], ['vm', 43.9, 38.7, 3.5], ['v7', 9.75, 35.5, 3.0], ['v6', 15.6, 34.4, -2], ['v3', 60.5, 32.6, 1.9], ['vj', 52.5, 43.5, 3.6]],
  guardias: [
    { id: 'd1', kind: 'cc', name: 'El carcelero', llave: true, sp: .8, wp: [{ x: 20.5, y: 10.4, look: [[WL, 1.4]] }, { x: 9.5, y: 9.42, look: [[NL, 2.6]] }, { x: 2.8, y: 10.5, look: [[WL, 1.2]] }, { x: 9.5, y: 9.42, look: [[NL, 2]] }] },
    { id: 'd3', kind: 'ce', name: 'El centinela del rastrillo', wp: [{ x: 21.6, y: 21.5, look: [[WL, 3], [SL + .2, 5], [WL, 2], [SL + .4, 4]] }] },
    { id: 'd4', kind: 'ln', name: 'La patrulla', wp: [{ x: -4, y: 15.6, look: [[NL, 1.4]] }, { x: 2.2, y: 20.4, look: [[EL, 1.4]] }, { x: -4, y: 24.8, look: [[SL, 1.2]] }, { x: -10.2, y: 20, look: [[WL, 1.8]] }] },
    { id: 'g1', kind: 'ln', name: 'La patrulla de la plaza', wp: [{ x: 31.5, y: 12.6, look: [[SL, 2]] }, { x: 57.5, y: 12.6, look: [[SL, 2]] }] },
    { id: 'g2', kind: 'sg', name: 'El sargento', wp: [{ x: 37.4, y: 20.5, look: [[WL, 2.2]] }, { x: 44, y: 24.4, look: [[SL, 1.8]] }, { x: 51.6, y: 21.5, look: [[EL, 2.2]] }, { x: 44, y: 24.4, look: [[SL, 1.4]] }] },
    { id: 'g3', kind: 'ar', name: 'La arquera', alt: 5.6, high: true, R: 10, near: 7, wp: [{ x: 30.5, y: 23.5, look: [[EL - .5, 4], [SL - .35, 3.5]] }] },
    { id: 'g4', kind: 'ce', name: 'El centinela del canal', wp: [{ x: 34.5, y: 29.4, look: [[NL, 4], [NL + .7, 2], [EL, 2.4], [NL - .7, 2]] }] },
    { id: 'g5', kind: 'ce', name: 'El centinela del puente chico', wp: [{ x: 54.5, y: 29.4, look: [[NL, 3.4], [WL, 2.6], [SL, 2.4]] }] },
    { id: 'g6', kind: 'rc', name: 'El recluta', wp: [{ x: 47.4, y: 40.6, look: [[EL, 4], [SL + .5, 2.5], [EL, 3]] }] },
    { id: 'g7', kind: 'rc', name: 'El otro recluta', wp: [{ x: 48.9, y: 41.4, look: [[WL - .4, 5], [SL, 2.5], [WL - .4, 3]] }] },
    { id: 'g8', kind: 'pt', name: 'La pantera', bestia: true, oido: 6.5, fov: .8, R: 5.5, near: 3.6, sp: 1.15, wp: [{ x: 21.5, y: 43.4, look: [[WL, 1.5]] }, { x: 38.5, y: 41.4, look: [[EL, 2]] }] },
    { id: 'g9', kind: 'gd', name: 'El Guardián del puente', sp: .7, wp: [{ x: 56.4, y: 38.4, look: [[WL, 3.4], [NL - .4, 2.4]] }, { x: 56.4, y: 42, look: [[WL, 3], [SL + .5, 2]] }] },
    { id: 'g10', kind: 'ln', name: 'La patrulla de la calle baja', wp: [{ x: 13, y: 34.4, look: [[SL, 2.6]] }, { x: 4, y: 33.6, look: [[WL, 2.2]] }] },
    { id: 'r1', kind: 'rc', name: 'Un refuerzo', reserva: true, wp: [{ x: 43.4, y: 12.4, look: [[SL, 3]] }, { x: 40, y: 13, look: [[SL, 3]] }] },
    { id: 'r2', kind: 'rc', name: 'Un refuerzo', reserva: true, wp: [{ x: 45, y: 12.4, look: [[SL, 3]] }, { x: 48, y: 13, look: [[SL, 3]] }] }
  ],
  mapa: ['########################################..........##############...........', '########################################........#.################.........', '########################################.......####################........', '#####################...#####...########........##################.........', '##############...###.....###....###...##........##################.........', '##############...###.....###....###....#........##################.........', '##############...###.....###....###....##.......##################.........', '##############...###.....###....###....##......####################........', '##############XXX###XXAXX###XXXX###XXXX##.......##cc##c#cc#c##cc##.........', '########...321............#............#...................................', '######.#...321.........................#.....................c.c.....c.....', '######.....321........................##....c.........#....#...............', '######.....########XXX###XXX#######XXXX#...........cc.#....#...............', '####............###...###...###...#....#........#...............s..........', '#.#..............##...###...##....#....#.s...........########...s.c#c.c#c..', '#................##...###...##....#....#.ss..........########.....c#c.c#c..', '#....##.....##...###..###..###....#...##......cc.....########....cc........', '#....##.....##...#############XXDX######.............########....c.........', '#...............#############c.....#####.c...........########..c...........', '##......##.......############cc.....####.............########..c...........', '#.......##..........................B321.............########..............', '#s............c#....................B321.............########........cc....', '#s..................................B321..####.......########...........s..', '#....##.....##.................c....####.#####..........................ss.', '#cccc##.....##..s############.ccc..c####..####...ssc..........c..s.........', '#cccc...........s############.....######..###....scc..........c............', '##...............############..###c#####~~~~~~...~~~~~~~~~~~~~~~~~...~~~~~~', '#############################EE#########~~~~~~...~~~~~~~~~~~~~~~~~...~~~~~~', '#############################..#########~~~~~~...~~~~~~~~~~~~~~~~~...~~~~~~', '#############################33#########...................................', '#############################22#########.#.c...#...c.#......c....c...c###..', '#############################11#######################.s..########.ss.###..', '#############..........###......###......#ccccc#ccccc#.ss..#ccccc#.....#...', '#############.s..........cc..............#ccccc#ccccc#.....#ccccc#.........', '#############.s...cc............sc.#.....#ccccc#ccccc#.....#ccccc#..cc..###', '#############.....c#.c..#..c.cc.#####....#ccccc#ccccc#.....#ccccc#......###', '#############.....c#....#..c...#######...#ccccc#ccccc#.....#ccccc#......###', '#############......#..c#.......#######..c#############....########.......##', '#############.....##..##..#....#######......ccc#ccc...c..c..c..c...........', '#############......#.....###...#######.....................................', '#############......#............#####c.ss..................................', '#############......#.###.........c.#c..s......###..............c...........', '#############.....##########................cc####c............cc........c#', '#############.....c#########c.................###cc.....ss..#...........###', '#############............................................s.......c.....####', '#############||||||||||||||||||||||||||||||||||||||||||||||||||||||||||####'] /*mapa*/
};
M1.cepoLibre = (x, y) => y < 5 && [2, 8, 9, 10, 16, 23].includes(x);   // junto a las argollas no caen pedruscos
// Pavimento de cada casilla: irregular en la roca y las calles, con filete de bronce en la plaza y bajo el gran brasero, y diagonal entre ambos
M1.piso = (x, y) => M1.den(x, y) ? 'irregular' : y < 26 && x > 26 ? (x > 31 && x < 56 && y > 7 && y < 24 ? 'bronce' : 'diagonal') : y > 35 && x > 51 ? 'diagonal' : 'irregular';
// Tono del suelo por zonas
M1.tono = (x, y) => M1.den(x, y) ? (y < 9 ? ['#6d6580', 1] : y < 13 ? ['#7f7592', 1.05] : M1.piso(x, y) === 'bronce' ? ['#8f7f9c', 1.08] : ['#746b88', 1.05]) : y < 26 ? (x > 42 && x < 46 && y < 15 ? ['#95506a', 1.05] : ['#857a96', 1.05]) : y > 35 && x > 55 ? ['#837696', 1.05] : ['#6c6684', 1];
M1.monta = async g => {
  const Q = Math.PI / 2, P = (k, G, i, x, z, ry = 0, sc = 1, y = 2) => pon(k, G, i, x, y, z, ry, sc), D = [], C = 2, F = '#ff7a3c', VI = '#7a4cff', HM = 8.6;
  // zona: dentro (mazmorra) o fuera (ciudad); solo se dibuja aquella en la que está el héroe
  let zona = 'dentro'; const T = (fn, o = {}) => tramo(g, fn, { [zona]: 1, ...o }), alza = async (fn, o) => { const q = await T(fn, o); if (o?.huella) D.push(q); return q; };
  g.add(...suelos(), ...suelos(1), losas()); const mueve = g.userData.mueve = [];
  // --- Mazmorras: excavadas en la roca. Cada zona de roca es un sólido aparte, para rebajar solo la que tapa
  const B = M1.B0 = M1.base(), pil = (x, y) => M1.pilares.some(([a, b]) => (x === a || x === a - 1) && (y === b || y === b - 1));
  const FO = -2;                                                   // desde dónde arranca la roca
  const hueco = (x, y) => { const c = M1.den(x, y) && x >= M1.x0 && y >= 0 ? B[y][x - M1.x0] : '#'; return c === '#' ? 0 : y === 8 || y === 12 && c === 'X' ? 1.4 : y === 17 && x > 16 ? 3.95 : x === 15 && y > 19 ? 4 : x >= 23 && y >= 20 ? 4.6 : y >= 27 ? 3.8 : 0; };
  const base = (x, y) => { if (!M1.den(x, y) || x < M1.x0 || y < 0) return FO; const h = hueco(x, y); return h || (B[y][x - M1.x0] === '#' && !pil(x, y) ? FO : null); };
  // Tramos de roca. alt: alturas de corte que se preparan antes de jugar; baja: corte más hondo con el héroe abajo o arriba
  const TR = { n: { alt_: [-.1], sombra: .5 }, o: { alt_: [2.3], sombra: 2.6 }, e: { alt_: [-.1, 2.3], sombra: 1.4 }, s: { alt_: [1], baja: [1, 0] }, m: { alt_: [-.55, 2.3], baja: [0, -.55], sombra: .5 }, w: { alt_: [-1.6, 1], baja: [1, -1.6], sombra: 1 }, d: { alt_: [2.3] }, c4: { alt_: [-.1] }, c12: { alt_: [-.1] }, c19: { alt_: [-.1] }, f: { alt_: [-.1] }, f2: { alt_: [-.1] } };
  const grupo = (x, y) => y >= 27 || (y >= 24 && x >= 4 && x < 15) ? 's' : y < 3 || (x < 0 && y < 9) || (x >= -12 && x < -7 && y < 13) ? 'n' : x < -12 ? 'o' : x < 6 && y >= 12 && y < 20 ? 'w' : x >= 26 || (x >= 23 && y >= 18) || (x === 25 && y < 5) ? 'e' : hueco(x, y) && y === 8 ? 'f' : hueco(x, y) && y === 12 ? 'f2' : y < 10 ? (x < 8 ? 'c4' : x < 16 ? 'c12' : 'c19') : x === 15 && y > 17 ? 'd' : 'm';
  const col = { m: [[10.4, 12.4, .6], [16.6, 12.3, .65], [20, 12.3, .5], [6.4, 19.9, .5], [13.4, 19.9, .5]], w: [[4, 18.4, .7]], s: [[2.4, 27, .8], [-8.8, 27, .9], [-2.6, 27, .6], [20.6, 27, .6]], o: [[-12, 18.4, .8]], e: [[26, 10.2, .5], [23, 18.6, .55], [23, 25, .6]], n: [[-7.2, 12.6, .7], [13, 3, .5], [20.4, 3, .5]], c4: [[5.3, 8.8, .55]], c12: [[12.7, 8.7, .5], [14.3, 8.8, .45]], c19: [[20.5, 8.8, .6]] };
  for (const id in TR) await alza(k => { cueva(k, id, base, grupo, [-24, -11, 38, 43]); for (const [x, z, s] of col[id] || []) k.at(0, FO, 0, 0, () => k.columna(x, z, HM - FO, s, { lisa: 1 })); }, { corte: 1, mudo: 1, roca: 2, s: 7, sombra: id === 's' || id === 'd' ? 2.6 : .5, ...TR[id] });
  for (const [x, y] of M1.pilares) await alza(k => { k.columna(x, y, HM, .8); for (const [a, b, r, h] of [[1.05, .5, .24, .8], [-1.1, -.5, .28, 1]]) k.pincho(x + a, 0, y + b, r, h); }, { corte: 1, mudo: 1, roca: 2, fino: 1, max: 3.1, sombra: 3.4, alt_: [2.3] });
  const lv = (x, z) => altura(Math.floor(x), Math.floor(z));
  await T(k => { for (const [x, z, r, h] of [[1.3, 9.4, .24, .9], [22, 9.35, .26, 1], [4.4, 11.7, .22, .7], [3.7, 4.5, .2, .8], [12.4, 9.3, .2, .6], [18.7, 3.5, .24, .9], [22.4, 4.4, .24, .9], [8.6, 16.6, .22, .8], [12.3, 16.6, .26, 1], [22.4, 16.6, .24, .9], [20.6, 13.4, .24, 1], [17.4, 14.3, .2, .7], [-11.6, 15.4, .3, 1.3], [-11.3, 15.9, .2, .7], [3.6, 16.2, .3, 1.2], [3.5, 26.5, .26, .9], [-7.4, 11.6, .24, .9], [22.6, 26.6, .3, 1.2], [16.4, 23.4, .22, .8]]) k.pincho(x, lv(x, z) - .05, z, r, h); k.crystals(18.6, -2, 6.9, 4, .35); k.crystals(3.6, -2, 7, 3, .3); k.crystals(20.6, 0, 14.6, 4, .4); k.lichen(16, -2, 9.4, 1.1); k.lichen(-3, 0, 26.6, 1.4); }, { mudo: 1 });
  // Rejas de las grutas; la puerta gira sobre las bisagras
  const verja = (k, x0, x1, z, y, o = {}) => k.at(0, y, z, 0, () => k.rejaF(x0, x1, o.y0 || 0, 3.42, { r: .042, alto: .85, ...o })), marco = (k, x, z, y) => { for (const q of [x - .55, x + .55]) k.box(q - .07, q + .07, y, y + 3.42, z - .09, z + .09, FM); verja(k, x - .5, x + .5, z, y, { y0: 2.52, arcos: 1, n: 4, h: [2.56], alto: .72 }); };
  await T(k => { for (const [a, b, , , z] of M1.grutas) { const y = z === 17 ? 0 : -2, p = a === 7 ? 9.5 : z === 17 ? 19.5 : 0; if (!p) verja(k, a - .15, b + 1.15, z + .5, y); else { verja(k, a - .15, p - .6, z + .5, y); verja(k, p + .6, b + 1.15, z + .5, y); marco(k, p, z + .5, y); } } });
  for (const [id, x, y, z] of [['A', 9.03, -1.98, 8.5], ['D', 19.03, .02, 17.5]]) { const hoja = await T(k => k.hojaF(.96, 2.48, { n: 3, h: [.2, .9] })); hoja.position.set(x, y, z); mueve.push([id, hoja, 'rotation.y', 0, -1.85]); }
  const rastrillo = await tramo(g, k => k.at(23.7, 0, 21.5, Q, () => rastrilloF(k, 2.94, .42, 4.4, 7))); mueve.push(['B', rastrillo, 'position.y', 0, 3.7]);
  const reja = await tramo(g, k => k.at(17, 0, 27.4, 0, () => k.rejaF(-1.05, 1.05, .04, 1.95, { r: .04, alto: 0 }))); mueve.push(['E', reja, 'position.y', 0, 2]);
  tinte(await tramo(g, k => { k.at(27, 0, 21.5, -Q, () => k.steps(3, 8, .25, .375)); k.at(17, 0, 32, Math.PI, () => k.steps(2, 8, .25, .375)); })); // Escalera tallada en las mismas losas del pasillo, de pared a pared y en su misma dirección
  tinte(await T(k => k.at(14, 0, 8, -Q, () => { const az = (a, b) => { const s = Math.sin(a * 91.7 + b * 263.3) * 43758.5453; return s - Math.floor(s); }, TN = ['#574a62', '#66495e', '#4d4358', '#5e4e62']; for (let i = 0; i < 8; i++) { const y = -1.75 + i * .25, z = 13 + i * .375; k.box(.7, 4.3, -2.1, y - .1, z, z + .5, { b: 0, c: '#1b1725', tc: '#1b1725' }); let x = .7 + az(i, 1) * .2; const n = 2 + (az(i, 2) > .45 ? 1 : 0); let X = .7; for (let j = 0; j < n; j++) { const f = j === n - 1 ? 4.3 : .7 + 3.6 * (j + 1 + (az(i, j + 5) - .5) * .5) / n, q = az(i, j + 9), v = 1 + q * .3, C = new THREE.Color(TN[az(j, i + 3) * 4 | 0]).multiplyScalar(v), H = '#' + C.getHexString(), h = '#' + C.clone().multiplyScalar(.55).getHexString(); k.box(X + .015, f - .015, y - .26, y + .012 + (q - .5) * .035, z - .03 - az(i, j + 20) * .04, z + .39, { c: h, tc: H, e: '#' + C.clone().multiplyScalar(1.5).getHexString(), b: .03 }); X = f; } } })));
  const huesoS = await T(k => k.at(0, 0, 0, 0, () => k.lathe([[-.24, .012], [-.235, .036], [-.2, .042], [-.165, .024], [.08, .02], [.16, .017], [.25, .004]], 7, { c: '#cdbca6' }), 0, Q)); huesoS.position.set(10.86, -1.925, 5.72); huesoS.rotation.y = .5; mueve.push(['hueso', huesoS, 'position.y', -1.925, -9]);
  await alza(k => k.at(22.7, 0, 21.5, -Q, () => { k.molduraF(3.3, 2.6, 4.6, .12, { w: .36, t: .5, conopial: 1 }); k.star(0, 5.3, .38, .3, .6, .5, FZ.br); for (const s of [-1, 1]) k.pilarF(s * 1.86, 5.1, .46, -.4, .3);
    k.at(0, 3.9, .3, 0, () => { k.at(0, 0, 0, 0, () => k.lathe([[-1.3, .06], [-.8, .06], [-.8, .2, FZ.br], [-.74, .2], ...Array.from({ length: 15 }, (_, i) => [-.7 + i * .1, i % 2 ? .16 : .13]), [.74, .2, FZ.br], [.8, .2], [.8, .06], [1.3, .06]], 8, { c: FZ.bd }), 0, Q); for (const s of [-1, 1]) k.box(s * 1.05 - .08, s * 1.05 + .08, -.28, .28, -.3, .12, FM); }); }), { corte: 1, mudo: 1 });
  // El arco roto del desagüe con su hilo de agua
  await alza(k => k.at(17, 0, 26.95, Math.PI, () => { anilloF(k, 1.02, 1.85, .2, { a0: -1.5708, a1: 1.5708, n: 9, w: .32, t: .45 }); for (const s of [-1, 1]) { k.box(s * 1.18 - .16, s * 1.18 + .16, 0, 1.84, -.25, .2, FB); k.pilarF(s * 1.62, 3.5, .42, -.35, .3); } }), { corte: 1, mudo: 1, fino: 1 });
  await T(async k => { k.river([[17, .03, 29.2, .8], [17.05, .03, 28, .75], [17, .03, 26.9, .9]], { fo: .04 }); for (const [x, z, a, c] of [[-11.4, 24.6, .6, .36], [22.3, 19.2, -1.2, .36]]) await P(k, 'froca', 5, x, z, a, c, lv(x, z)); }, { mudo: 1 });
  // Sala de torturas: el fuego en medio y las máquinas alrededor
  await alza(async k => {
    await P(k, 'fuegos', 5, -4, 20, 0, 1.5, 0); for (const [i, x, z, a, s] of [[1, -9.8, 14.1, 0, 1.05], [3, -5.7, 9.95, 0, 1], [0, -10, 25, .1, 1.05], [2, 2, 21.2, -1.2, 1]]) await P(k, 'tormento', i, x, z, a, s, 0);
    for (const [x, z] of [[-11.3, 19.4], [3.3, 18.3], [22.3, 18.6]]) await P(k, 'fuegos', 3, x, z, 0, 1.15, 0); await P(k, 'fuegos', 3, 24.6, 9.5, 0, 1.15, -2);
  }, { huella: 1 });
  // Cuerpo de guardia: el baúl, la mesa, las armas y la palanca
  await alza(async k => {
    k.at(16.7, 0, 19.3, Q, () => baulT(k)); k.at(21.55, 0, 25.66, -Q, () => palancaF(k), 0, 0, .9); await P(k, 'arsenal', 0, 19.35, 26.5, 0, .95, 0);
    await P(k, 'comedor', 0, 18.4, 24.4, 0, .95, 0); k.at(18.4, .75, 24.4, 0, () => { k.jarraA(.2, 0, -.28, 1.1, undefined, 2); k.tazaA(.16, 0, .3, .4); k.tazaA(-.85, 0, .1, 2.4); }); await P(k, 'comedor', 1, 19.8, 24.4, -Q, 1.1, 0);
  }, { huella: 1 });
  const tapaB = await T(tapaT); tapaB.position.set(16.24, .5, 19.3); tapaB.rotation.order = 'YXZ'; tapaB.rotation.y = Q; mueve.push(['baul', tapaB, 'rotation.x', 0, -1.75]);
  const vara = await T(varaF); vara.position.set(21.55, 1.026, 25.66); vara.scale.setScalar(.9); mueve.push(['B', vara, 'rotation.z', -.6, .6]);
  const cosas = (k, d) => { for (const [x, y] of M1.setas) if (!!M1.den(x, y) === d) k.setal(x, y, d ? lv(x, y) : 2); for (const [x, y] of M1.cajas) if (!!M1.den(x, y) === d && !M1.enseres.flatMap(e => e[6]).some(m => m[0] === x && m[1] === y)) k.bultos(x, y, d ? lv(x, y) : 2); };
  const enseres = async (k, d) => { for (const [g_, i, x, z, a, s, , y = 0] of M1.enseres) if (!!M1.den(x, z) === d) await P(k, g_, i, x, z, a, s, y + (d ? lv(x, z) + .02 : 2)); };
  await T(async k => {
    for (const x of [5.4, 13.5, 20.5]) await P(k, 'fuegos', 1, x, x === 13.5 ? 10.12 : 9.12, 0, 1, -.95); await P(k, 'fuegos', 1, 11.2, 20.12, 0, 1, 1.05);
    cosas(k, true); await enseres(k, true);
  }, { mudo: 1 });
  // Sumidero del pasillo: un hueco negro bajo la reja
  tinte(await T(k => { k.at(11.7, -2, 10.1, 0, () => { const N = { b: 0, c: '#020104', tc: '#020104' }, M = { b: 0, c: '#1b1724', tc: '#2a2436' }; k.box(-.42, .42, .0, .056, -.42, .42, N); for (const s of [-1, 1]) { k.box(-.48, .48, .02, .085, s * .45 - .035, s * .45 + .035, M); k.box(s * .45 - .035, s * .45 + .035, .02, .085, -.42, .42, M); } for (let i = 0; i < 6; i++) k.box(-.35 + i * .14 - .015, -.35 + i * .14 + .015, .05, .075, -.42, .42, M); for (const z of [-.14, .14]) k.box(-.42, .42, .05, .07, z - .013, z + .013, M); }); }, { mudo: 1 }));
  tinte(await T(k => { k.at(17, .02, 26.55, 0, () => { k.box(-.6, .6, -.02, .03, -.26, .26, { b: 0, c: '#07050b', tc: '#07050b' }); for (let i = 0; i < 7; i++) k.box(-.54 + i * .18 - .025, -.54 + i * .18 + .025, .02, .06, -.26, .26, FM); }); }, { mudo: 1 }));
  // Cadenas: una argolla en la pared de cada celda, con su cadena y un collar. La del héroe se mueve (js/cadena.js); las otras yacen abiertas en el suelo
  const HR = '#a79db8', aro = (k, x, y, z, r, t, N = 10) => k.tube(Array.from({ length: N + 1 }, (_, i) => [x + r * Math.sin(i / N * 6.2832), y + r * Math.cos(i / N * 6.2832), z]), t, HR, 'plain', 5), argolla = (k, x, y, z) => { k.box(x - .11, x + .11, y - .11, y + .11, z - .5, z, { b: .02, c: IN.sl, e: IN.br }); aro(k, x, y - .05, z + .035, .07, .018); }, cad = (k, ...L) => { for (let i = 1; i < L.length; i++) k.chain(L[i - 1], L[i], 0, .078, HR); };
  await T(k => {
    for (const [c, z] of [[2.5, 4.44], [9.5, 3.44], [17, 3.44], [23.5, 4.44]]) argolla(k, c, -.8, z);
    for (const [c, s, z] of [[2.5, -1, 1], [17, -1, 0], [23.5, 1, 1]]) k.at(0, -2, z, 0, () => { cad(k, [c, 1.08, 3.5], [c, .06, 3.56], [c + s * .5, .03, 3.9], [c + s * .75, .03, 4.6], [c + s * .3, .03, 5.1], [c - s * .3, .03, 4.9], [c - s * .55, .03, 5.4]); k.lathe([[.01, .1], [.01, .115], [.07, .115], [.07, .1]], 10, { x: c - s * .6, z: 5.52, c: HR, cap: false }); });
    for (const [x, z] of [[-11, 13.42]]) for (const s of [-.5, .5]) { argolla(k, x + s, 1.7, z); cad(k, [x + s, 1.58, z + .06], [x + s, 1.05, z + .08]); aro(k, x + s, .96, z + .08, .09, .02); }
  }, { mudo: 1 });
  // --- La prisión vista desde la ciudad: un peñón macizo con las dos bocas
  zona = 'fuera'; await T(async k => { cosas(k, false); for (const x of [50.5, 51.5]) k.at(x, 2, 42.5, 0, () => k.cajaZ(.94, .82, .88)); await enseres(k, false); }, { mudo: 1 });
  const boca = (x, y) => x >= 23 && x < 27 && y >= 20 && y < 23 ? 6.2 : x >= 16 && x < 18 && y >= 29 && y < 32 ? 4.8 : 0;
  await alza(async k => {
    cueva(k, 'e', (x, y) => x < 26 && y < 31 && x >= 0 && y >= 0 ? boca(x, y) : null, () => 'e', [0, 0, 27, 32], 1); k.box(23, 23.1, 0, 6.2, 20, 23, { c: '#0f0c18' }); k.box(16, 18, 0, 4.8, 28.9, 29, { c: '#0f0c18' });
    k.box(-1.4, 26.4, HM - .2, HM + .7, -.4, 31.4, { m: 'brick', c: IN.st, tm: 'tile', tc: IN.fl, e: IN.br, b: .08 }); for (const [a, b, c, d] of [[-1.2, 31.2, 26.2, 31.2], [26.2, 31.2, 26.2, 0], [-1.2, 0, -1.2, 31.2]]) k.almenasF(a, b, c, d, HM + .7, 1.7, 1);
    k.at(20.5, HM + .7, 24, 0, () => { k.spire(8, 2.6, 0, 2.6, { dome: 1 }); }); await P(k, 'torres', 2, 8, 23, .2, 1.7, HM + .6); await P(k, 'torres', 0, 14, 9, .3, 1.7, HM + .6);
  }, { corte: 1, mudo: 1, roca: 1 });
  // Fachada de la fortaleza: arquerías, ventanas y las dos puertas de la prisión
  await alza(k => { k.at(26.66, 2, 21.5, Q, () => { k.molduraF(3.3, 2.6, 4.5, .1, { w: .36, t: .6, conopial: 1 }); k.star(0, 5.2, .42, .34, .7, .55, FZ.br); for (const s of [-1, 1]) k.pilarF(s * 1.9, 5.3, .5, -.4, .34); }); k.at(17, 2, 31.66, 0, () => { k.molduraF(2.2, 1.5, 2.7, .1, { w: .3, t: .5 }); for (const s of [-1, 1]) k.pilarF(s * 1.4, 4, .44, -.4, .3); }); }, { mudo: 1 });
  await alza(async k => { for (const [a, b] of [[.6, 5.25], [9.55, 13.9], [17.1, 19.5]]) k.murallaF(26.5, b, 26.5, a, 2, 4.7, { t: .5, una: 1 }); k.murallaF(26.5, 25.9, 26.5, 23.5, 2, 4.7, { t: .5, una: 1 }); k.murallaF(26.5, 31.5, 26.5, 29.4, 2, 4.7, { t: .5, una: 1 }); await P(k, 'fventanas', 4, 26.32, 7.4, Q, 1.34); await P(k, 'fventanas', 3, 26.5, 15.5, Q, 1.02); }, { corte: 1, huella: 1, mudo: 1 });
  await alza(async k => { for (const [a, b] of [[4.2, 9.6], [13.9, 15.55], [22.6, 26.9]]) k.murallaF(a, 31.5, b, 31.5, 2, 4.7, { t: .5, una: 1 }); k.murallaF(-1.2, 31.5, 4.2, 31.5, 2, 4.7, { t: .5, una: 1 }); for (const x of [11.75, 20.45]) await P(k, 'fventanas', 4, x, 31.32, 0, 1.34); }, { corte: 1, huella: 1, mudo: 1 });
  await alza(async k => { await P(k, 'fmazmorra', 5, 28.1, 17.9, Math.PI, 1.05); }, { mudo: 1 });
  // --- Catedral de las Campanas, a tamaño real
  await alza(async k => { await P(k, 'obras', 4, 44, -21.5, 0, 1); }, { corte: 1, huella: 1, mudo: 1, poda: (x, y, z) => (z < -30 && y < 26) || (z < 7 && Math.abs(x - 44) < 5.4 && y < 17) || y < 1.2 });
  // --- Plaza
  await alza(async k => P(k, 'estatuas', 0, 44, 18.5, 0, 1.35), { corte: 1, huella: 1, fino: 1 });
  await alza(async k => { await P(k, 'mobiliario', 3, 56.5, 15.2, 0, 1.15); }, { corte: 1, huella: 1, fino: 1 });
  await alza(async k => { for (const [x, z, a] of [[35.5, 13.4, 0], [52.6, 16.8, 0], [38.2, 25, 0], [49.4, 25, Math.PI], [28.6, 18.6, Q]]) await P(k, 'mobiliario', 4, x, z, a, 1); for (const x of [41.6, 46.4]) await P(k, 'fuegos', 5, x, 11.8, 0, 1.5); }, { huella: 1 });
  // Torre de la arquera
  await alza(k => k.at(0, 2, 0, 0, () => { k.box(29, 32, -.1, 3.5, 22, 25, { m: 'brick', c: FZ.st, tm: 'plain', tc: FZ.sl, b: 0 }); for (const [a, x, z] of [[0, 30.5, 25], [Q, 32, 23.5], [Math.PI, 30.5, 22], [-Q, 29, 23.5]]) k.at(x, 0, z, a, () => { k.hiladaF(-1.5, 1.5, 0, .24, 0, .12, .75); k.hiladaF(-1.5, 1.5, 3.3, 3.56, -.2, .2, .75); if (a === 0) { k.at(0, 0, .05, 0, () => { maderaF(k, 1, 1.5, 2.2, 5); for (const y of [.45, 1.4]) { k.box(-.5, .3, y - .05, y + .05, .01, .05, FM); k.lance(.34, y + .02, .03, .14, .2); } }); k.molduraF(1.2, 1.5, 2.4, .12, { w: .2, t: .26 }); } else if (a !== Math.PI) k.at(0, .7, .02, 0, () => { k.lancetaF(0, 0, .5, 1.1, 1.7, 0); k.molduraF(.76, 1.1, 1.92, .1, { w: .12 }); k.box(-.5, .5, -.12, .02, -.05, .12, FB); }); k.almenasF(-1.4, .06, 1.4, .06, 3.5, .95); }); for (const [x, z] of [[29.1, 22.1], [31.9, 22.1], [29.1, 24.9], [31.9, 24.9]]) k.pilarF(x, 4.3, .44, z - .22, z + .22); }), { huella: 1 });
  // --- Canal y puentes
  await T(k => k.at(0, 2, 0, 0, () => {
    k.river([[27, -.62, 27.5, 3.6], [40, -.62, 27.5, 3.6], [52, -.62, 27.5, 3.6], [62.4, -.62, 27.5, 3.6]], { fo: .05, n: 44 }); k.wall(27, 62.5, -2.2, -.005, 25.72, 26, { c: IN.dk, tc: IN.sl }); k.wall(27, 62.5, -2.2, -.005, 29, 29.28, { c: IN.dk, tc: IN.sl }); k.fall([62.4, -.6, 29], [62.4, -.6, 26], -22, { out: 2 });
    for (const [a, b] of [[33, 36], [53, 56]]) { k.wall(a, b, -.5, -.02, 26, 29, { c: IN.st }); for (const s of [a, b]) { k.pretilF(s, 25.8, s, 29.2, 0, .8, { t: .28 }); for (const z of [25.8, 29.2]) { k.stack([[1, .16], [1.1, .13], [1.12, .19, FZ.br], [1.18, .19]].map(q => [q[0], s - q[1], s + q[1], z - q[1], z + q[1], q[2]]), { m: 'plain', c: FZ.st, tc: FZ.bd, e: FZ.br }); k.lantern(s, 1.28, z, { s: 1.2, pie: 1 }); } } }
    for (const [a, b] of [[27.2, 32.8], [36.2, 52.8], [56.2, 62]]) for (const z of [25.86, 29.14]) k.pretilF(a, z, b, z, 0, .66, { t: .26 });
  }));
  // --- Casas altas de la ciudad baja
  for (const [i, x, z, a, s] of [[4, 34.6, 34.4, 0, 1.5], [1, 49.2, 34.4, 0, 1.5], [3, 10.4, 40, Math.PI, 1.45]]) await alza(async k => P(k, 'casas', i, x, z, a, s), { corte: 1, huella: 1 });
  await alza(async k => P(k, 'torres', 3, 21.4, 38, 0, 1.75), { corte: 1, huella: 1 });
  await alza(async k => { for (const [x, z, a] of [[44.6, 38.4, 0], [28, 37.6, 0], [56, 34.4, Q], [6, 34.6, 0], [17, 35.4, Math.PI]]) await P(k, 'mobiliario', 4, x, z, a, .95); await P(k, 'mobiliario', 5, 34.6, 42.8, 1.5, .8); await P(k, 'fuegos', 3, 47.6, 43.6, 0, 1.3); k.pretilF(0, 45.5, 57.4, 45.5, 2, .8, { t: .42, g: -2, una: -1 }); }, { huella: 1 });
  // --- Puente del Arpa sobre el abismo
  await alza(async k => P(k, 'obras', 2, 84, 40, 0, 1, -6.98), { huella: 1, mudo: 1 });
  // --- Alrededores
  const riscos = [[-9, 34, 7, 30], [-12, 14, 9, 52], [-10, -8, 9, 60], [14, -13, 8, 48], [22, -26, 9, 66], [69, -10, 8, 58], [76, 12, 9, 50], [92, -20, 12, 84], [66, -34, 10, 74], [-26, 48, 10, 56]]; for (const [x, z, r, h] of riscos) await alza(k => k.estalagmita(x, z, r, h, { y: 1 }), { corte: 1, mudo: 1, roca: 1, s: 3 + r + h });
  for (const [x, z, r, h, y] of [[112, 58, 12, 76, -30], [120, 24, 12, 84, -30], [70, 84, 10, 60, -40], [30, 92, 12, 64, -40], [-8, 80, 11, 60, -40]]) await alza(k => k.estalagmita(x, z, r, h, { y }), { corte: 1, mudo: 1, roca: 1, s: r + h });
  await alza(async k => { for (let i = 0; i < 6; i++) await P(k, 'acantilados', 3, -9 + i * 14, 48.4, 0, 1.75, -11.3); await P(k, 'acantilados', 3, 64.2, 20, Q, 1.75, -11.3); await P(k, 'acantilados', 3, 64.2, 6, Q, 1.75, -11.3); }, { mudo: 1 });
  const AZ_ = '#7f8cff', LZ = [[9.5, 10, 3.4, F, .4], [5.4, 10.3, 3.2, F, .55], [13.5, 11, 3, F, .5], [20.5, 10.3, 3.2, F, .55], [24.4, 10, 2.2, F, .7], [2.2, 10.4, 2.4, F, .35], [-.8, 10.5, 2.2, F, .3], [-5, 11, 2.8, F, .45], [9.5, 5.4, 2.6, AZ_, .4], [16.8, 5.6, 2.3, AZ_, .35], [23.6, 6, 2.3, AZ_, .35], [2.5, 6, 2, AZ_, .35], [7.4, 14.6, 2, AZ_, .3], [13.4, 14.6, 2, AZ_, .3], [23.8, 14.6, 2, AZ_, .3], [18.8, 15, 2.6, VI, .8], [-4, 20, 6.4, F, .95], [-10.8, 19.6, 3, F, .75], [2.8, 18.6, 3, F, .75], [-9.6, 14.8, 2.4, AZ_, .4], [1.6, 14.8, 2.4, AZ_, .4], [-9.6, 24.6, 2.4, AZ_, .35], [11.2, 21.4, 3.2, F, .6], [6, 22, 2.4, AZ_, .3], [22, 19.2, 3, F, .8], [18.4, 24.4, 2.2, F, .4], [17.6, 19.6, 2.2, F, .45], [2, 25, 2.2, VI, .4], [17, 27, 2.2, VI, .6], [41.6, 12, 3.6, F, .8], [46.4, 12, 3.6, F, .8], [44, 24, 5, F, .3], [35.5, 13.8, 3.2, F, .55], [52.6, 17.2, 3.2, F, .55], [38.2, 25, 3, F, .5], [49.4, 25, 3, F, .5], [28.8, 18.6, 3, F, .5], [28.4, 21.5, 3, F, .5], [34.5, 25.6, 2.6, F, .5], [34.5, 29.6, 2.6, F, .5], [54.5, 25.6, 2.6, F, .5], [54.5, 29.6, 2.6, F, .5], [44.6, 38.8, 3.2, F, .5], [28, 38, 3, F, .5], [34, 40.4, 4, F, .4], [49.2, 40, 3.4, F, .45], [56, 34.6, 3, F, .5], [47.6, 43.4, 3, F, .7], [6, 34.6, 3, F, .45], [17, 35, 3, F, .45], [60, 40, 4, VI, .6], ...M1.setas.filter((_, i) => i % 3 === 0).map(([x, y]) => [x + .8, y + .8, 2.6, VI, .5])]; g.add(manchas(true), manchas(false), charcos(LZ.filter(l => M1.den(l[0], l[1]))), charcos(LZ.filter(l => !M1.den(l[0], l[1])), 1));
  g.userData.huellas = D;
};
