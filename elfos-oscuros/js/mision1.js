// Misión 1: el Guerrero de la casa Velkyr despierta preso bajo la catedral de Nherath y tiene que escapar.
// base(): trazado a mano. mapa: trazado + huella de los edificios (lo genera herramientas/huella.cjs).
const M1 = {
  w: 62, h: 46, C: 2,                                            // C: altura de la ciudad; la mazmorra está a 0
  den: (x, y) => x < 27 && y < 32,
  abre: (x, y) => { x = Math.floor(x); y = Math.floor(y); const B = M1.B0 || (M1.B0 = M1.base()); return x >= 0 && y >= 0 && M1.den(x, y) && B[y][x] !== '#'; },
  base() {
    const G = Array.from({ length: 46 }, () => Array(62).fill('.')), R = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x] = c; };
    R(0, 0, 26, 31, '#');                                                                // roca de la mazmorra
    for (const x of [1, 7, 13]) { R(x, 3, x + 4, 7, '.'); R(x, 8, x + 4, 8, 'X'); } G[8][9] = 'A'; R(19, 3, 22, 8, '.'); // celdas, rejas y cuarto de llaves
    R(1, 9, 22, 12, '.'); R(18, 13, 20, 14, '.'); R(1, 15, 22, 26, '.');                 // galería, paso y sala de guardia
    for (const [x, y] of M1.pilares) R(x - 1, y - 1, x, y, '#');
    R(23, 20, 23, 22, 'B'); R(24, 20, 24, 22, '3'); R(25, 20, 25, 22, '2'); R(26, 20, 26, 22, '1'); // rastrillo y escalera a la plaza
    R(3, 27, 4, 28, '.'); R(3, 29, 4, 29, '3'); R(3, 30, 4, 30, '2'); R(3, 31, 4, 31, '1');         // desagüe hacia la calle baja
    R(27, 26, 61, 28, '~'); R(33, 26, 35, 28, '.'); R(53, 26, 55, 28, '.');              // canal y puentes
    R(29, 22, 31, 24, '#');                                                              // torre de la arquera
    R(0, 45, 57, 45, '|');
    for (const [x, y] of M1.setas) G[y][x] = 's'; for (const [x, y] of M1.cajas) G[y][x] = 'c';
    return G.map(r => r.join(''));
  },
  pilares: [[6, 19], [6, 24], [17, 19], [17, 24]],
  muebles: [[10, 25], [11, 25], [8, 16], [9, 16], [2, 20], [2, 21], [20, 23], [19, 4], [22, 4], [22, 5]],
  setas: [[28, 14], [28, 15], [29, 15], [36, 24], [37, 24], [36, 25], [51, 13], [51, 14], [52, 24], [59, 22], [59, 23], [60, 23], [42, 31], [42, 32], [43, 32], [26, 40], [27, 40], [26, 41], [43, 43], [44, 43], [44, 44], [54, 31], [55, 31], [1, 33], [1, 34], [19, 34], [2, 25], [2, 26]],
  cajas: [[19, 4], [22, 4], [22, 5], [8, 16], [9, 16], [13, 16], [20, 17], [21, 17], [10, 25], [11, 25], [13, 25], [2, 20], [2, 21], [20, 23], [33, 16], [34, 16], [38, 12], [39, 12], [50, 18], [50, 19], [56, 21], [57, 21], [38, 30], [47, 30], [31, 42], [32, 42], [37, 43], [50, 41], [50, 42], [52, 44], [12, 33], [13, 33], [30, 30], [31, 11], [56, 10], [48, 10], [50, 10], [52, 30], [56, 30], [41, 38], [8, 35], [51, 42]],
  // Atrezo que va en lugar de los bultos genéricos: [grupo, pieza, x, z, giro, escala, casillas que tapa, altura]
  enseres: [
    ['mercado', 4, 34, 16.5, 1.4, 1.05, [[33, 16], [34, 16]]], ['mercado', 0, 38.5, 12.5, .1, 1.1, [[38, 12]]], ['mercado', 3, 39.45, 12.45, .3, 1.15, [[39, 12]]], ['mercado', 2, 56.5, 21.5, .2, 1.15, [[56, 21]]], ['mercado', 1, 57.4, 21.45, -.2, 1, [], .82], ['espionaje', 5, 57.78, 21.75, .3, 1, [], .84],
    ['muelles', 2, 50.5, 19, 1.5708, 1.4, [[50, 18], [50, 19]]], ['muelles', 3, 38.5, 30.4, -.8, 1.05, [[38, 30]]], ['muelles', 5, 47.5, 30.4, .9, 1.25, [[47, 30]]], ['muelles', 1, 30.5, 30.5, .6, 1.35, [[30, 30]]], ['muelles', 0, 31.5, 42.5, .5, .95, [[31, 42]]], ['mercado', 5, 32.42, 42.5, .3, 1.3, [[32, 42]]], ['muelles', 4, 37.5, 43.5, -.4, 1, [[37, 43]]],
    ['alquimia', 4, 50.5, 41.5, .4, 1.25, [[50, 41]]], ['alquimia', 0, 50.5, 42.66, 0, 1.1, [[50, 42], [51, 42]], .82], ['alquimia', 2, 50.5, 42.28, 0, 1.1, [], .82], ['alquimia', 5, 51.35, 42.5, 0, 1.1, [], .82], ['alquimia', 1, 51.72, 42.55, .8, 1, [], .82], ['alquimia', 3, 52.5, 44.5, .5, 1.15, [[52, 44]]],
    ['hogar', 2, 12.5, 33.5, .5, 1.3, [[12, 33]]], ['hogar', 1, 13.5, 33.5, .2, 1.45, [[13, 33]]], ['hogar', 3, 8.5, 35.5, .2, 1.25, [[8, 35]]], ['hogar', 4, 41.5, 38.5, .4, 1.2, [[41, 38]]],
    ['santuario', 5, 31.5, 11.5, .3, 1.35, [[31, 11]]], ['santuario', 5, 56.5, 10.5, -.4, 1.35, [[56, 10]]], ['santuario', 3, 48.5, 10.5, .2, 1.05, [[48, 10]]], ['santuario', 0, 50.5, 10.5, 0, 1.25, [[50, 10]]], ['santuario', 2, 52.5, 30.5, .3, 1.35, [[52, 30]]], ['santuario', 2, 56.5, 30.5, -.3, 1.35, [[56, 30]]],
    ['muelles', 2, 21, 17.5, .05, 1.35, [[20, 17], [21, 17]]], ['espionaje', 4, 21.05, 17.45, .5, 1.1, [], 1.24], ['muelles', 0, 13.5, 25.5, 1.4, .95, [[13, 25]]],
    ['espionaje', 3, 10.35, 25.5, .2, 1, [], .75], ['espionaje', 1, 10.75, 25.72, .5, 1.1, [], .75], ['santuario', 1, 10.95, 25.3, 0, .85, [], .75], ['hogar', 3, 11.55, 25.46, .3, .62, [], .7], ['hogar', 5, 9, 16.5, 0, 1.05, [], .68], ['santuario', 1, 8.5, 16.45, 1, .8, [], .68], ['espionaje', 2, 9.55, 16.5, -.2, 1, [], .68], ['hogar', 0, 20.5, 23.6, .3, .9, [], .83], ['espionaje', 0, 10.15, 25.28, .3, 1, [], .75],
    // Los que no salieron
    ['esqueletos', 0, 11.2, 4.25, -.7, 1, []], ['huesos', 3, 7.95, 6.85, .4, 1, []], ['huesos', 0, 8.2, 6.4, 2.2, 1.1, []], ['huesos', 5, 1.95, 4.2, .3, 1.05, []], ['esqueletos', 2, 13.95, 4.5, .4, 1, []], ['esqueletos', 4, 16.9, 4.5, -.5, 1, []], ['esqueletos', 3, 6.7, 26.05, 1.5708, 1, []], ['esqueletos', 1, 18.6, 26.05, -1.5, 1, []], ['huesos', 2, 2, 19.1, 1.2, 1.15, []], ['huesos', 4, 15.2, 16.1, .8, 1.05, []], ['huesos', 1, 18.6, 12.3, .5, 1.1, []], ['huesos', 3, 3.6, 25.1, 2, 1, []], ['huesos', 0, 5.2, 9.7, .6, 1.1, []]
  ]
};
// Vecinos: gente de la calle que ni ayuda ni avisa. Solo se ven; se giran a mirarte y se encogen si hay jaleo
NIVELES.m1 = {
  titulo: 'La noche de las campanas', ciudad: true, oscuro: [28, 33],
  // Lo que se ve mientras está preso: su celda entera y el pasillo de enfrente, que se apaga hacia los lados
  preso: (x, y) => { const s = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, d = Math.abs(x - 9.5); return y < 8.4 ? 1 - s(2.9, 3.6, d) : (1 - s(2.6, 5.4, d)) * (1 - s(12, 13.6, y)); }, calabozo: [7.6, 11.4, 7.5], dentro: (x, y) => x < 24 && y < 30,
  meta: ['Atrapa al carcelero con tu cadena', 'Abre tu celda', 'Sal de las mazmorras', 'Llega al Puente del Arpa'],
  consejo: ['Pulsa Encadenar y toca al carcelero cuando pase ante tus barrotes.', 'Tienes la llave. Pulsa su botón para abrir la celda.', 'Tira de la palanca para alzar el rastrillo, o busca el desagüe del suroeste.', 'Cruza la plaza y el canal. El puente está al sureste.'],
  conLlave: 'Tienes la llave: púlsala para abrir',
  historia: 'La casa Ossarn ha pasado a cuchillo a la casa Velkyr. Solo han dejado vivo a su Guerrero: al tercer toque de campana lo sacrificarán en la catedral. Creen que unos barrotes bastan para detenerlo.',
  gana: 'La Ladrona se une a ti',
  exit: { x0: 58, x1: 61.6, y0: 37.6, y1: 42.4 },
  alt: (x, y, c) => c === '3' ? .5 : c === '2' ? 1 : c === '1' ? 1.5 : M1.den(x, y) ? 0 : 2,
  tope: (x, y, c) => x >= 29 && x <= 31 && y >= 22 && y <= 24 ? 5.6 : 99,
  pasos: [
    { ok: S => S.llave, en: S => { const g = S.guards[0]; return [g.x, g.y, g.z + 2.7]; } },
    { ok: S => S.rejas.A, en: () => [9.5, 8.6, 3.1] },
    { ok: S => !NIV.dentro(S.elves[0].x, S.elves[0].y), en: S => S.rejas.B ? [23.5, 21.5, 2.4] : [20.5, 25.6, 2.4], vuelo: [[44, -6, 17, 70, 0, .1, 3], [66, 40, 8, 62, 0, .3, 2.6], ['heroe', 1.8]], fin: S => { const l = S.elves[1]; l.x = 60.4; l.y = 39; l.z = 2; l.dir = WL; } },
    { ok: () => false }
  ],
  portada: [9.5, 5.35, 0, 17, 0, 1.5, 9], cepo: [9.5, 1.08, 3.5],   // cenital: el héroe tirado en el suelo de su celda, encadenado del cuello a la argolla
  // Ratas [x, y] y corros de cucarachas [x, y, cuántas]
  ratas: [[8.1, 5.3], [2.6, 9.6], [15.5, 11.4], [20, 14.6], [3, 16.4], [13, 23], [21, 6.6], [30, 14.5], [41, 27], [51, 32.5], [24, 34.5]],
  cucarachas: [[7.9, 3.9, 6], [11, 6.7, 6], [8.3, 9.7, 6], [16, 10.5, 5], [20.3, 6.4, 5], [20, 16, 6], [5, 22, 7], [10, 19.2, 5], [13, 24, 6], [4, 26, 5]],
  cosas: [{ id: 'celda', n: 'Puerta de la celda', x: 9.5, y: 7.4, dir: NL, z: 1.6, reja: 'A', pide: 'llave', no: 'Está cerrada. El carcelero lleva las llaves.', dice: 'Ladrona: «Yo salgo sola. Nos vemos en el puente»' }, { id: 'torno', n: 'Palanca del rastrillo', x: 20.5, y: 25.4, dir: EL, z: 1.4, reja: 'B', dice: 'El rastrillo se alza, y se ha oído', ruido: 7 }, { id: 'campana', n: 'Cuerda de la campana', x: 56.5, y: 16.6, dir: NL, z: 1.8, dice: 'Cuerda cortada: la campana no sonará' }],
  elfos: [{ id: 'es', name: 'Guerrero', x: 9.5, y: 4.6, dir0: SL, skill: 'chain', locked: ['Desviar', 'Duelo'] }, { id: 'la', name: 'Ladrona', x: 15.5, y: 6.6, dir0: SL, aux: true, cap: true }],
  vecinos: [['vp', 3.4, 5.1, 1.35], ['v1', 36.4, 9.5, .15], ['v5', 37.7, 9.6, 2.9], ['v4', 33.6, 17.7, 1.1], ['v2', 57, 20.4, 1.8], ['v9', 46.6, 9.4, 1.9], ['vk', 38.7, 38.4, 1.3], ['v8', 42.6, 38.4, .5], ['vm', 43.9, 38.7, 3.5], ['v7', 9.75, 35.5, 3.0], ['v6', 15.6, 34.4, -2], ['v3', 60.5, 32.6, 1.9], ['vj', 52.5, 43.5, 3.6]],
  guardias: [
    { id: 'd1', kind: 'cc', name: 'El carcelero', llave: true, sp: .8, wp: [{ x: 20.5, y: 10.4, look: [[WL, 1.4]] }, { x: 9.5, y: 10.4, look: [[NL, 2.2]] }, { x: 2.8, y: 10.6, look: [[SL, 1.4]] }, { x: 9.5, y: 10.4, look: [[NL, 1.6]] }] },
    { id: 'd3', kind: 'ce', name: 'El centinela del rastrillo', wp: [{ x: 21.6, y: 21.5, look: [[WL, 4], [SL + .3, 2.6], [WL, 2], [NL - .3, 2.4]] }] },
    { id: 'd4', kind: 'ln', name: 'La patrulla', wp: [{ x: 3, y: 17.5, look: [[SL, 1.6]] }, { x: 11.5, y: 17.6, look: [[EL, 1.2]] }, { x: 14.5, y: 21.5, look: [[SL, 1.6]] }, { x: 8.5, y: 26.2, look: [[WL, 1.4]] }] },
    { id: 'g1', kind: 'ln', name: 'La patrulla de la plaza', wp: [{ x: 31.5, y: 12.6, look: [[SL, 2]] }, { x: 57.5, y: 12.6, look: [[SL, 2]] }] },
    { id: 'g2', kind: 'sg', name: 'El sargento', wp: [{ x: 37.4, y: 20.5, look: [[WL, 2.2]] }, { x: 44, y: 24.4, look: [[SL, 1.8]] }, { x: 51.6, y: 21.5, look: [[EL, 2.2]] }, { x: 44, y: 24.4, look: [[SL, 1.4]] }] },
    { id: 'g3', kind: 'ar', name: 'La arquera', alt: 5.6, high: true, R: 10, near: 7, wp: [{ x: 30.5, y: 23.5, look: [[EL - .5, 4], [SL - .35, 3.5]] }] },
    { id: 'g4', kind: 'ce', name: 'El centinela del canal', wp: [{ x: 34.5, y: 29.4, look: [[NL, 4], [NL + .7, 2], [EL, 2.4], [NL - .7, 2]] }] },
    { id: 'g5', kind: 'ce', name: 'El centinela del puente chico', wp: [{ x: 54.5, y: 29.4, look: [[NL, 3.4], [WL, 2.6], [SL, 2.4]] }] },
    { id: 'g6', kind: 'rc', name: 'El recluta', wp: [{ x: 47.4, y: 40.6, look: [[EL, 4], [SL + .5, 2.5], [EL, 3]] }] },
    { id: 'g7', kind: 'rc', name: 'El otro recluta', wp: [{ x: 48.9, y: 41.4, look: [[WL - .4, 5], [SL, 2.5], [WL - .4, 3]] }] },
    { id: 'g8', kind: 'pt', name: 'La pantera', bestia: true, fov: .8, R: 5.5, near: 3.6, sp: 1.15, wp: [{ x: 21.5, y: 43.4, look: [[WL, 1.5]] }, { x: 38.5, y: 41.4, look: [[EL, 2]] }] },
    { id: 'g9', kind: 'gd', name: 'El Guardián del puente', sp: .7, wp: [{ x: 56.4, y: 38.4, look: [[WL, 3.4], [NL - .4, 2.4]] }, { x: 56.4, y: 42, look: [[WL, 3], [SL + .5, 2]] }] },
    { id: 'g10', kind: 'ln', name: 'La patrulla de la calle baja', wp: [{ x: 24.5, y: 33.6, look: [[EL, 2]] }, { x: 7, y: 33.6, look: [[WL, 1.8]] }] },
    { id: 'r1', kind: 'rc', name: 'Un refuerzo', reserva: true, wp: [{ x: 43.4, y: 12.4, look: [[SL, 3]] }, { x: 40, y: 13, look: [[SL, 3]] }] },
    { id: 'r2', kind: 'rc', name: 'Un refuerzo', reserva: true, wp: [{ x: 45, y: 12.4, look: [[SL, 3]] }, { x: 48, y: 13, look: [[SL, 3]] }] }
  ],
  mapa: ['###########################..........##############...........', '###########################........#.################.........', '###########################.......####################........', '#.....#.....#.....#########........##################.........', '#.....#.....#.....##..#####........##################.........', '#.....#.....#.....#..c#####........##################.........', '#.....#.....#.....#....#####.......##################.........', '#.....#.....#.....#....#####......####################........', '#XXXXX#XXAXX#XXXXX#....#####.......##cc##c#cc#c##cc##.........', '#......................####...................................', '#......................####.....................c.c.....c.....', '#......................####....c.........#....#...............', '##....................#####...........cc.#....#...............', '##################...######........#...............s..........', '##################...######.s...........########...s.c#c.c#c..', '#......c##...#.........####.ss..........########.....c#c.c#c..', '##......cc...c.........####......cc.....########....cc........', '#...................cc#####.............########....c.........', '#....##.........##....#####.c...........########..c...........', '#....##.........##.....####.............########..c...........', '#.c....................B321.............########..............', '#.c........#...........B321.............########........cc....', '#......................B321.#####.......########...........s..', '###..##.........##..c..####.#####..........................ss.', '###..##.........##.....####..####...ssc..........c..s.........', '#.s.......cccc.......#.####..###....scc..........c............', '#.s..................c.####~~~~~~...~~~~~~~~~~~~~~~~~...~~~~~~', '###..######################~~~~~~...~~~~~~~~~~~~~~~~~...~~~~~~', '###..######################~~~~~~...~~~~~~~~~~~~~~~~~...~~~~~~', '###33######################...................................', '###22######################.#.c...#...c.#......c....c...c###..', '###11####################################.s..########.ss.###..', '..........###......###......#ccccc#ccccc#.ss..#ccccc#.....#...', '.s..........cc..............#ccccc#ccccc#.....#ccccc#.........', '.s...cc............sc.#.....#ccccc#ccccc#.....#ccccc#..cc..###', '.....c#.c..#..c.cc.#####....#ccccc#ccccc#.....#ccccc#......###', '.....c#....#..c...#######...#ccccc#ccccc#.....#ccccc#......###', '......#..c#.......#######..c#############....########.......##', '.....##..##..#....#######......ccc#ccc...c..c..c..c...........', '......#.....###...#######.....................................', '......#............#####c.ss..................................', '......#.###.........c.#c..s......###..............c...........', '.....##########................cc####c............cc........c#', '.....c#########c.................###cc.....ss..#...........###', '............................................s.......c.....####', '||||||||||||||||||||||||||||||||||||||||||||||||||||||||||####'] /*mapa*/
};
M1.cepoLibre = (x, y) => y === 3 && [3, 9, 15].includes(x);   // junto a las argollas no caen pedruscos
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
  const B = M1.base(), pil = (x, y) => M1.pilares.some(([a, b]) => (x === a || x === a - 1) && (y === b || y === b - 1));
  const hueco = (x, y) => x >= 1 && x < 18 && y === 8 && 'XA'.includes(B[y][x]) ? 3.5 : x >= 18 && x < 21 && (y === 13 || y === 14) ? 5 : x >= 23 && x < 27 && y >= 20 && y < 23 ? 4.6 : x >= 3 && x < 5 && y >= 27 && y < 32 ? 3.8 : 0;
  const base = (x, y) => { if (!M1.den(x, y) || x < 0 || y < 0) return 0; const h = hueco(x, y); return h || (B[y][x] === '#' && !pil(x, y) ? 0 : null); };
  const grupo = (x, y) => y < 3 ? 'n' : y >= 27 ? 's' : x < 1 ? 'o' : x >= 23 ? 'e' : y >= 13 ? 'm' : hueco(x, y) ? 'f' : 'c' + x, col = { m: [[3.4, 13, .6], [9.4, 13.1, .7], [15, 13, .55], [4.6, 15, .7], [12.2, 15, .6], [21.6, 14.9, .6]], s: [[8, 27, .7], [15, 27, .8], [20.6, 27, .6]], o: [[1, 11.4, .5], [1, 22.6, .8]], e: [[23, 10.6, .6], [23, 16.4, .7], [23, 25, .6]], n: [[3.4, 3, .45], [20.6, 3, .5]] };
  for (const id of ['n', 'o', 'e', 's', 'm', 'c6', 'c12', 'c18', 'f']) await alza(k => {
    cueva(k, id, base, grupo, [-11, -11, 38, 43]); for (const [x, z, s] of col[id] || []) k.columna(x, z, HM, s, { lisa: 1 });
    if (id[0] === 'c') k.columna(+id.slice(1) + .5, 8.8, HM, .5); if (id === 'o') k.columna(.7, 8.7, HM, .5);
  }, { corte: 1, mudo: 1, roca: 2, s: 7, sombra: 2.6, baja: { s: 1, m: 1.45 }[id] });
  for (const [x, y] of M1.pilares) await alza(k => { k.columna(x, y, HM, .95); for (const [a, b, r, h] of [[1.15, .5, .26, .9], [-.6, 1.2, .22, .6], [-1.2, -.5, .3, 1.1]]) k.pincho(x + a, 0, y + b, r, h); }, { corte: 1, mudo: 1, roca: 2, fino: 1, sombra: 3.4 });
  await T(k => { for (const [x, z, r, h] of [[1.5, 15.7, .3, 1.3], [2, 15.4, .2, .7], [22.5, 26.5, .34, 1.5], [22, 26.7, .22, .8], [16.6, 26.7, .3, 1], [6.3, 26.7, .26, .9], [22.6, 9.4, .26, 1], [1.4, 9.4, .22, .8], [5.6, 3.3, .22, .7], [11.7, 3.3, .24, .9], [13.4, 3.3, .2, .7], [17.7, 7, .2, .6]]) k.pincho(x, -.05, z, r, h); k.crystals(17.6, 0, 3.4, 4, .35); k.crystals(1.4, 0, 3.4, 4, .35); k.lichen(14, 0, 26.6, 1.4); k.lichen(8.6, 0, 12.7, 1.1); }, { mudo: 1 });
  // Rejas de las celdas, con su banda de arquillos; la puerta gira sobre las bisagras
  const verja = (k, x0, x1, y0 = 0, o = {}) => k.at(0, 0, 8.5, 0, () => k.rejaF(x0, x1, y0, 3.42, { r: .042, alto: .85, ...o }));
  await T(k => { verja(k, 1.05, 5.95); verja(k, 13.05, 17.95); verja(k, 7.05, 8.9); verja(k, 10.1, 11.95); verja(k, 9, 10, 2.52, { arcos: 1, n: 4, h: [2.56], alto: .72 }); for (const x of [8.95, 10.05]) k.box(x - .07, x + .07, 0, 3.42, 8.41, 8.59, FM); for (const x of [1, 6, 7, 12, 13, 18]) k.pilarF(x, 3.62, .34, 8.24, 8.8, { nervio: 0 }); });
  const hoja = await T(k => k.hojaF(.96, 2.48, { n: 3, h: [.2, .9] })); hoja.position.set(9.03, .02, 8.5); mueve.push(['A', hoja, 'rotation.y', 0, -1.85]);
  const rastrillo = await tramo(g, k => k.at(23.7, 0, 21.5, Q, () => rastrilloF(k, 2.94, .42, 4.4, 7))); mueve.push(['B', rastrillo, 'position.y', 0, 3.7]);
  await tramo(g, k => { k.at(27, 0, 21.5, -Q, () => k.steps(3, 8, .25, .375)); k.at(4, 0, 32, Math.PI, () => k.steps(2, 8, .25, .375)); });
  await alza(k => k.at(22.7, 0, 21.5, -Q, () => { k.molduraF(3.3, 2.6, 4.6, .12, { w: .36, t: .5, conopial: 1 }); k.star(0, 5.3, .38, .3, .6, .5, FZ.br); for (const s of [-1, 1]) k.pilarF(s * 1.86, 5.1, .46, -.4, .3);
    k.at(0, 3.9, .3, 0, () => { k.at(0, 0, 0, 0, () => k.lathe([[-1.3, .06], [-.8, .06], [-.8, .2, FZ.br], [-.74, .2], ...Array.from({ length: 15 }, (_, i) => [-.7 + i * .1, i % 2 ? .16 : .13]), [.74, .2, FZ.br], [.8, .2], [.8, .06], [1.3, .06]], 8, { c: FZ.bd }), 0, Q); for (const s of [-1, 1]) k.box(s * 1.05 - .08, s * 1.05 + .08, -.28, .28, -.3, .12, FM); }); }), { corte: 1, mudo: 1 });
  // Arco de roca entre la galería y la sala de guardia, y el arco roto del desagüe con su hilo de agua
  await alza(async k => P(k, 'froca', 3, 19.5, 14.9, 0, 1.14, 0), { corte: 1, mudo: 1, roca: 2, fino: 1 });
  await alza(k => k.at(4, 0, 26.95, Math.PI, () => { anilloF(k, 1.02, 1.85, .2, { a0: -1.5708, a1: 1.5708, n: 9, w: .32, t: .45 }); for (const s of [-1, 1]) { k.box(s * 1.18 - .16, s * 1.18 + .16, 0, 1.84, -.25, .2, FB); k.pilarF(s * 1.62, 3.5, .42, -.35, .3); } for (const [x, h] of [[-.7, .5], [-.35, .9], [0, .35], [.35, .6], [.7, .95]]) k.tube([[x, 1.85 + Math.sqrt(1.03 - x * x), 0], [x + .02, 1.85 + Math.sqrt(1.03 - x * x) - h, .02]], .045, FZ.me, 'plain', 5); }), { corte: 1, mudo: 1, fino: 1 });
  await T(async k => { k.river([[4, .03, 29.2, .8], [4.05, .03, 28, .75], [4, .03, 26.9, .9]], { fo: .04 }); k.at(4, .02, 26.6, 0, () => { k.box(-.6, .6, -.02, .03, -.3, .3, { b: 0, c: FZ.ne, tc: FZ.ne }); for (let i = 0; i < 7; i++) k.box(-.54 + i * .18 - .03, -.54 + i * .18 + .03, .02, .07, -.3, .3, FM); }); for (const [x, z, a, c] of [[1.75, 26.2, .6, .42], [22.3, 16.2, -1.2, .4]]) await P(k, 'froca', 5, x, z, a, c, 0); }, { mudo: 1 });
  // Ajuar de la prisión
  await alza(async k => {
    await P(k, 'mazmorra', 2, 21, 3.7, 0, 1.2, 0); k.at(21.55, 0, 25.66, -Q, () => palancaF(k), 0, 0, .9); for (const [x, z, a] of [[2.2, 24.1, .2]]) k.at(x, .13, z, a, () => jaulaF(k, { cadena: .3 })); await P(k, 'arsenal', 4, 13.5, 15.7, 0, 1, 0); await P(k, 'arsenal', 2, 8.6, 15.7, 0, 1, 0);
    await P(k, 'fuegos', 5, 11.5, 21.5, 0, 1.5, 0); for (const [x, z] of [[1.7, 12.3], [22.3, 12.3], [1.8, 16.6], [22.2, 18]]) await P(k, 'fuegos', 3, x, z, 0, 1.15, 0);
  }, { huella: 1 });
  const vara = await T(varaF); vara.position.set(21.55, 1.026, 25.66); vara.scale.setScalar(.9); mueve.push(['B', vara, 'rotation.z', -.6, .6]);
  // La vida de los guardias: mesa puesta, silla, arcón de armas, aparador, vela del centinela y el cuarto del carcelero. Ocupan las casillas de M1.muebles
  await alza(async k => {
    await P(k, 'comedor', 0, 11, 25.5, 0, .95, 0); k.at(11, .75, 25.5, 0, () => { k.jarraA(.2, 0, -.28, 1.1, undefined, 2); k.tazaA(.16, 0, .3, .4); k.tazaA(-.85, 0, .1, 2.4); }); await P(k, 'comedor', 1, 12.4, 25.5, -Q, 1.1, 0);
    await P(k, 'alcoba', 2, 9, 16.5, 0, 1.25, 0); await P(k, 'comedor', 5, 2.4, 21, Q, 1.15, 0); await P(k, 'alcoba', 3, 20.5, 23.5, 0, 1.35, 0);
    await P(k, 'alcoba', 1, 22.5, 5, -Q, 1.08, 0); await P(k, 'alcoba', 5, 19.4, 4.5, Q, 1, 0); await P(k, 'comedor', 2, 21.2, 5.6, .4, 1.05, 0);
  }, { huella: 1 });
  const cosas = (k, d) => { for (const [x, y] of M1.setas) if (!!M1.den(x, y) === d) k.setal(x, y, d ? 0 : 2); for (const [x, y] of M1.cajas) if (!!M1.den(x, y) === d && ![...M1.muebles, ...M1.enseres.flatMap(e => e[6])].some(m => m[0] === x && m[1] === y)) k.bultos(x, y, d ? 0 : 2); };
  const enseres = async (k, d) => { for (const [g_, i, x, z, a, s, , y = 0] of M1.enseres) if (!!M1.den(x, z) === d) await P(k, g_, i, x, z, a, s, y + (d ? .02 : 2)); };
  await T(async k => {
    for (const x of [6.5, 12.5]) await P(k, 'fuegos', 1, x, 9.12, 0, 1, 1.05);
    k.crystals(3, 0, 28.6, 5, .5); k.lichen(4.6, 0, 27.4, 1.2); await P(k, 'mazmorra', 1, 11.5, 11.2, 0, .9, .01); cosas(k, true); await enseres(k, true);
  }, { mudo: 1 });
  // Cadenas: una argolla en la pared de cada celda, con su cadena y un collar. La del héroe se mueve (js/cadena.js); las otras yacen abiertas en el suelo
  const HR = '#a79db8', aro = (k, x, y, z, r, t, N = 10) => k.tube(Array.from({ length: N + 1 }, (_, i) => [x + r * Math.sin(i / N * 6.2832), y + r * Math.cos(i / N * 6.2832), z]), t, HR, 'plain', 5), argolla = (k, x, y, z) => { k.box(x - .11, x + .11, y - .11, y + .11, z - .5, z, { b: .02, c: IN.sl, e: IN.br }); aro(k, x, y - .05, z + .035, .07, .018); }, cad = (k, ...L) => { for (let i = 1; i < L.length; i++) k.chain(L[i - 1], L[i], 0, .078, HR); };
  await T(k => {
    for (const c of [3.5, 9.5, 15.5]) argolla(k, c, 1.2, 3.44);
    for (const [c, s] of [[3.5, 1], [15.5, -1]]) { cad(k, [c, 1.08, 3.5], [c, .06, 3.56], [c + s * .5, .03, 3.9], [c + s * .75, .03, 4.6], [c + s * .3, .03, 5.1], [c - s * .3, .03, 4.9], [c - s * .55, .03, 5.4]); k.lathe([[.01, .1], [.01, .115], [.07, .115], [.07, .1]], 10, { x: c - s * .6, z: 5.52, c: HR, cap: false }); }
    for (const x of [5.2, 11.1]) for (const s of [-.6, .6]) { argolla(k, x + s, 1.5, 15.42); cad(k, [x + s, 1.38, 15.5], [x + s, .85, 15.52]); aro(k, x + s, .76, 15.52, .09, .02); }
  }, { mudo: 1 });
  // --- La prisión vista desde la ciudad: un peñón macizo con las dos bocas
  zona = 'fuera'; await T(async k => { cosas(k, false); for (const x of [50.5, 51.5]) k.at(x, 2, 42.5, 0, () => k.cajaZ(.94, .82, .88)); await enseres(k, false); }, { mudo: 1 });
  const boca = (x, y) => x >= 23 && x < 27 && y >= 20 && y < 23 ? 6.2 : x >= 3 && x < 5 && y >= 29 && y < 32 ? 4.8 : 0;
  await alza(async k => {
    cueva(k, 'e', (x, y) => x < 26 && y < 31 && x >= 0 && y >= 0 ? boca(x, y) : null, () => 'e', [0, 0, 27, 32], 1); k.box(23, 23.1, 0, 6.2, 20, 23, { c: '#0f0c18' }); k.box(3, 5, 0, 4.8, 28.9, 29, { c: '#0f0c18' });
    k.box(-1.4, 26.4, HM - .2, HM + .7, -.4, 31.4, { m: 'brick', c: IN.st, tm: 'tile', tc: IN.fl, e: IN.br, b: .08 }); for (const [a, b, c, d] of [[-1.2, 31.2, 26.2, 31.2], [26.2, 31.2, 26.2, 0], [-1.2, 0, -1.2, 31.2]]) k.almenasF(a, b, c, d, HM + .7, 1.7, 1);
    k.at(20.5, HM + .7, 24, 0, () => { k.spire(8, 2.6, 0, 2.6, { dome: 1 }); }); await P(k, 'torres', 2, 8, 23, .2, 1.7, HM + .6); await P(k, 'torres', 0, 14, 9, .3, 1.7, HM + .6);
  }, { corte: 1, mudo: 1, roca: 1 });
  // Fachada de la fortaleza: arquerías, ventanas y las dos puertas de la prisión
  await alza(k => { k.at(26.66, 2, 21.5, Q, () => { k.molduraF(3.3, 2.6, 4.5, .1, { w: .36, t: .6, conopial: 1 }); k.star(0, 5.2, .42, .34, .7, .55, FZ.br); for (const s of [-1, 1]) k.pilarF(s * 1.9, 5.3, .5, -.4, .34); }); k.at(4, 2, 31.66, 0, () => { k.molduraF(2.2, 1.5, 2.7, .1, { w: .3, t: .5 }); for (const s of [-1, 1]) k.pilarF(s * 1.4, 4, .44, -.4, .3); }); }, { mudo: 1 });
  await alza(async k => { for (const [a, b] of [[.6, 5.25], [9.55, 13.9], [17.1, 19.5]]) k.murallaF(26.5, b, 26.5, a, 2, 4.7, { t: .5, una: 1 }); k.murallaF(26.5, 25.9, 26.5, 23.5, 2, 4.7, { t: .5, una: 1 }); k.murallaF(26.5, 31.5, 26.5, 29.4, 2, 4.7, { t: .5, una: 1 }); await P(k, 'fventanas', 4, 26.32, 7.4, Q, 1.34); await P(k, 'fventanas', 3, 26.5, 15.5, Q, 1.02); }, { corte: 1, huella: 1, mudo: 1 });
  await alza(async k => { for (const [a, b] of [[5.6, 9.6], [13.9, 18.3], [22.6, 26.9]]) k.murallaF(a, 31.5, b, 31.5, 2, 4.7, { t: .5, una: 1 }); k.murallaF(-1.2, 31.5, 2.5, 31.5, 2, 4.7, { t: .5, una: 1 }); for (const x of [11.75, 20.45]) await P(k, 'fventanas', 4, x, 31.32, 0, 1.34); }, { corte: 1, huella: 1, mudo: 1 });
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
  const LZ = [[9.5, 10, 3.6, F, .4], [6.5, 10.4, 3, F, .8], [12.5, 10.4, 3, F, .8], [1.8, 12, 2.6, F, .6], [22, 12, 2.8, F, .6], [11.5, 21.5, 4.6, F, .9], [2.2, 16.2, 2.8, F, .5], [22, 18, 2.8, F, .6], [9.5, 5.4, 2.6, '#7f8cff', .35], [15.5, 5.4, 2.4, '#7f8cff', .28], [3.6, 27, 2.4, VI, .6], [41.6, 12, 3.6, F, .8], [46.4, 12, 3.6, F, .8], [44, 24, 5, F, .3], [35.5, 13.8, 3.2, F, .55], [52.6, 17.2, 3.2, F, .55], [38.2, 25, 3, F, .5], [49.4, 25, 3, F, .5], [28.8, 18.6, 3, F, .5], [28.4, 21.5, 3, F, .5], [34.5, 25.6, 2.6, F, .5], [34.5, 29.6, 2.6, F, .5], [54.5, 25.6, 2.6, F, .5], [54.5, 29.6, 2.6, F, .5], [44.6, 38.8, 3.2, F, .5], [28, 38, 3, F, .5], [34, 40.4, 4, F, .4], [49.2, 40, 3.4, F, .45], [56, 34.6, 3, F, .5], [47.6, 43.4, 3, F, .7], [6, 34.6, 3, F, .45], [17, 35, 3, F, .45], [60, 40, 4, VI, .6], ...M1.setas.filter((_, i) => i % 3 === 0).map(([x, y]) => [x + .8, y + .8, 2.6, VI, .5])]; g.add(charcos(LZ.filter(l => M1.den(l[0], l[1]))), charcos(LZ.filter(l => !M1.den(l[0], l[1])), 1));
  g.userData.huellas = D;
};
