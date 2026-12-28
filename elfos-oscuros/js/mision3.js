// Misión 3: las minas de Zorath. Draek y Nyra bajan a buscar a Malvek, el viejo boticario, que sabe cómo abrir el montacargas.
// Arriba (0): la boca, la galería, el laboratorio, la sala de máquinas y el muelle. Abajo (-2): el tajo y la gruta de cristales.
const M3 = {
  w: 70, h: 40, C: 0, den: () => true, lim: [0, 70, 0, 40], losa: [69, 39], pie: [68, 38],
  bajo: (x, y) => (x >= 18 && x <= 39 && y >= 10 && y <= 30) || (x >= 21 && x <= 46 && y > 30),
  cota: (x, y) => M3.bajo(x, y) ? -2 : 0,
  abre: (x, y) => { x = Math.floor(x); y = Math.floor(y); const B = M3.B0 || (M3.B0 = M3.base()); return x >= 0 && y >= 0 && x < M3.w && y < M3.h && B[y][x] !== '#'; },
  // Las losas se cortan en el borde de cada escalera
  recorta: (o, pis, corta) => { const [x, y] = o; if (x < 24 && y > 16 && y < 23) pis ? corta(-1, 0, -21) : corta(1, 0, 18); if (x > 32 && x < 44 && y > 11 && y < 17.6) pis ? corta(1, 0, 37) : corta(-1, 0, -40); if (x > 40 && x < 51 && y > 31.4 && y < 37.4) pis ? corta(1, 0, 44) : corta(-1, 0, -47); },
  manchas: ({ HO, SA, AG }) => [[48, 24, 1.6, HO, .42, 0], [55.4, 23.4, 1.2, HO, .36, 1], [28.4, 19, 1, SA, .3, 0], [30.5, 34.6, 1.1, AG, .34, 1], [64.6, 22, 1.2, HO, .32, 0]],
  pilares: [[25, 15], [32, 22], [31, 14, .9], [64, 28, 1.05]],
  salientes: [[21, 11], [36, 11], [36, 27], [21, 27], [22, 31], [22, 37], [43, 31], [33, 37], [28, 37], [2, 17], [57, 6], [45, 15], [46, 28], [68, 16], [68, 31], [60, 31], [40, 16], [43, 7]],
  base() {
    const G = Array.from({ length: M3.h }, () => Array(M3.w).fill('#')), R = (x0, y0, x1, y1, c = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x] = c; };
    R(2, 17, 8, 21); R(9, 18, 17, 20); R(12, 15, 14, 17); R(18, 18, 18, 20, '3'); R(19, 18, 19, 20, '2'); R(20, 18, 20, 20, '1');  // boca, galería con su recodo y escalera al tajo
    R(21, 11, 36, 27); R(37, 13, 37, 15, '1'); R(38, 13, 38, 15, '2'); R(39, 13, 39, 15, '3'); R(40, 12, 43, 16);                   // el tajo y la subida al laboratorio
    R(40, 11, 43, 11, 'X'); G[11][41] = 'D'; R(40, 7, 43, 10); R(44, 7, 44, 10); R(45, 6, 57, 15); R(52, 16, 54, 16, 'A'); R(52, 17, 54, 19); R(46, 20, 57, 28);       // laboratorio y sala de máquinas
    R(27, 28, 29, 30); R(22, 31, 43, 37); R(44, 33, 44, 35, '1'); R(45, 33, 45, 35, '2'); R(46, 33, 46, 35, '3'); R(47, 32, 51, 36); R(49, 29, 51, 31); // por la gruta de los cristales también se llega
    R(58, 23, 58, 25, 'B'); R(59, 23, 59, 25); R(60, 16, 68, 31);                                                                   // el muelle del montacargas
    for (const [x, y] of M3.salientes) G[y][x] = '#'; for (const [x, y] of M3.pilares) R(x - 1, y - 1, x, y, '#');
    return G.map(r => r.join(''));
  },
  mapa() { const G = M3.base().map(r => [...r]); for (const [, , , , , , L, , alto] of M3.enseres) for (const [x, y] of L) G[y][x] = alto ? '#' : 'c'; for (const [x, y] of M3.cajas) G[y][x] = 'c'; return G.map(r => r.join('')); },
  piso: () => 'irregular', tono: (x, y) => y > 30 && x < 47 ? ['#62668c', 1.05] : M3.bajo(x, y) ? ['#6d6973', 1.05] : x > 44 && y < 17 ? ['#77718a', 1.05] : ['#696973', 1.05],
  cajas: [[6, 17], [23, 22], [24, 22], [34, 18], [35, 18], [26, 12], [33, 25], [61, 20], [62, 20], [67, 25], [67, 26], [61, 28], [48, 14]],
  // [grupo, pieza, x, z, giro, escala, casillas que ocupa, altura sobre el suelo, si tapa del todo]
  enseres: (() => { const Q = Math.PI / 2; return [
    ...[10.4, 16.6].map(x => ['galerias', 0, x, 19.5, Q, 1.22, []]), ...[3.4, 5.65, 7.9, 10.15, 12.4, 14.65, 16.6].map(x => ['galerias', 1, x, 19.5, Q, 1, [], -.1]), ['galerias', 2, 13.6, 19.5, Q, 1, [[13, 19], [14, 19]]],
    ['ingenios', 4, 3.1, 18, .5, 1.1, [[2, 18], [3, 18]]], ['fundicion', 5, 5, 21.45, Math.PI, .95, [[4, 21], [5, 21]]], ['gemas', 6, 7.5, 21.4, .3, 1.05, [[7, 21]]],
    // El tajo: vías hasta la gruta, vagonetas, vetas y soportes
    ...[12.2, 14.45, 16.7, 18.95, 21.2, 23.45, 25.7, 27.95, 30.2, 32.45].map(z => ['galerias', 1, 28.5, z, 0, 1, [], -.1]), ['galerias', 2, 28.5, 16.2, 0, 1, [[28, 15], [28, 16]]], ['galerias', 2, 28.5, 23.4, 0, 1, [[28, 22], [28, 23]]], ['galerias', 0, 28.5, 28.6, 0, 1.12, []],
    ['gemas', 5, 23.4, 11.6, 0, 1.25, [[22, 11], [23, 11], [24, 11]], 0, 1], ['fundicion', 3, 34.4, 11.7, 0, 1.15, [[33, 11], [34, 11], [35, 11]], 0, 1], ['cantera', 1, 35.8, 21.6, 1.3, 1, [[35, 21], [36, 21], [36, 22]], 0, 1], ['cantera', 3, 23.6, 26.7, .1, 1.05, [[22, 26], [23, 26], [24, 26]]], ['gemas', 6, 26.5, 19.4, .4, 1.05, [[26, 19]]], ['ingenios', 2, 21.5, 14, Q, 1, [[21, 13], [21, 14]]], ['galerias', 4, 31.4, 26.6, 0, 1.1, [[30, 26], [31, 26], [32, 26]], 0, 1],
    // Laboratorio de refinado
    ['laboratorio', 0, 50.5, 7.5, 0, 1.15, [[49, 7], [50, 7], [51, 7]]], ['laboratorio', 1, 47.2, 6.42, 0, 1.2, [[46, 6], [47, 6]], 0, 1], ['laboratorio', 1, 48.6, 6.42, 0, 1.2, [[48, 6]], 0, 1], ['laboratorio', 1, 53.6, 6.42, 0, 1.2, [[53, 6]], 0, 1], ['laboratorio', 1, 55, 6.42, 0, 1.2, [[54, 6], [55, 6]], 0, 1], ['fundicion', 2, 52.6, 8.5, -.6, 1, [[52, 8]], 0, 1],
    ['alquimia', 4, 56.5, 9.6, -Q, 1.3, [[56, 9]]], ['laboratorio', 5, 56.4, 13.4, .4, 1.15, [[56, 13]]], ['laboratorio', 3, 55.6, 13.9, .2, 1.1, []], ['laboratorio', 4, 48.6, 9.4, 0, 1, []], ['laboratorio', 2, 46.6, 9.3, .8, 1, [[46, 9]]], ['gemas', 6, 45.5, 12.5, .2, 1, [[45, 12]]], ['gemas', 0, 57.4, 11.6, .4, .9, [[57, 11]], 0, 1],
    // Sala de máquinas
    ['fundicion', 0, 48.1, 21.5, 0, 1.55, [[46, 20], [47, 20], [48, 20], [49, 20], [46, 21], [47, 21], [48, 21], [49, 21]], 0, 1], ['ingenios', 1, 55.8, 21.1, 0, 1.75, [[54, 20], [55, 20], [56, 20], [57, 20], [54, 21], [55, 21], [56, 21], [57, 21]], 0, 1], ['fundicion', 1, 47, 25.2, .5, 1.1, [[46, 25], [47, 25]]], ['ingenios', 0, 51, 23.6, 0, 1.2, [[50, 23], [51, 23]]], ['galerias', 4, 55.8, 28.2, 0, 1.15, [[54, 28], [55, 28], [56, 28]], 0, 1], ['gemas', 6, 47.4, 27.5, -.2, 1.05, [[47, 27]]], ['fundicion', 4, 57.4, 26.5, 0, 1, [[57, 26]]],
    // Gruta de los cristales
    ['gemas', 4, 24.2, 32.2, .4, 1.5, [[23, 31], [24, 31], [23, 32], [24, 32]], 0, 1], ['gemas', 0, 33, 32, -.3, 1.5, [[32, 31], [33, 31], [32, 32], [33, 32]], 0, 1], ['gemas', 5, 40.6, 31.8, 0, 1.4, [[39, 31], [40, 31], [41, 31], [40, 32]], 0, 1], ['gemas', 1, 36.4, 36.7, 1, 1.5, [[35, 36], [36, 36], [37, 36]]], ['gemas', 3, 25.6, 36.6, .3, 1.3, [[25, 36], [26, 36]]], ['cantera', 4, 30.6, 36.9, .4, 1.2, [[30, 36], [31, 36]]], ['cantera', 6, 42.2, 36.6, -.5, 1.1, [[41, 36], [42, 36]]], ['gemas', 2, 37.4, 33.2, .8, .9, []], ['cantera', 5, 28, 34.6, .5, .7, [[27, 34], [28, 34]]], ['cantera', 4, 49.6, 36.3, 1, 1, [[49, 36], [50, 36]]],
    // Muelle
    ['galerias', 3, 65, 17.2, 0, 2, [[63, 16], [64, 16], [65, 16], [66, 16], [62, 16], [67, 16]], 0, 1], ...[59.6, 61.85, 64.1].map(x => ['galerias', 1, x, 24.5, Q, 1, [], -.1]), ['galerias', 2, 63.9, 24.5, Q, 1, [[63, 24], [64, 24]]], ['galerias', 0, 59.2, 24.5, Q, 1.22, []], ['fundicion', 5, 65.6, 30.9, Math.PI, 1, [[65, 30], [66, 30]]], ['gemas', 6, 61.4, 17.5, .3, 1.1, [[61, 17]]], ['ingenios', 2, 68.4, 22, -Q, 1, [[68, 21], [68, 22]]],
    // Los que no salieron
    ['huesos', 3, 13.2, 15.6, .4, 1, []], ['esqueletos', 2, 38.6, 32.6, -.6, 1, []], ['huesos', 0, 27.4, 32.4, 1.2, 1.1, []], ['huesos', 1, 48.2, 33, .5, 1, []], ['esqueletos', 0, 35.6, 25.6, -2.4, 1, []]
  ]; })()
};
NIVELES.m3 = {
  n: 3, mundo: M3, libre: true, titulo: 'Las minas de Zorath', ciudad: true, x0: 0, oscuro: [M3.w, M3.h], dentro: () => true,
  meta: ['Entra en el laboratorio', 'Libera a Malvek', 'Llega a la sala de máquinas', 'Sabotea la maquinaria', 'Subid al montacargas'],
  consejo: ['El laboratorio está al noreste, pasado el tajo. Hay un guardia en la puerta: sílbale desde la escalera o usa la daga de Nyra.', 'Es el viejo encadenado junto a su mesa.', 'La puerta del sur lleva a las máquinas. También se llega desde el tajo por la gruta de los cristales.', 'Malvek sabe qué pieza tocar. Hará mucho ruido: despeja antes la sala.', 'Toca el retrato de Malvek y lanza su bomba de humo entre los guardias: dentro nadie ve.'],
  gana: 'Malvek se une a ti.',
  exit: { x0: 63, x1: 67, y0: 17.2, y1: 20 }, alt: (x, y, c) => '123'.includes(c) ? -2 + c * .5 : M3.cota(x, y),
  pasos: [
    { ok: S => S.rejas.D || S.malvek, en: () => { const h = jefe(); return h.x < 17.5 ? [19, 19.5, 1, 1] : h.x < 36.5 && h.y < 31 ? [38, 14.5, .6, 1] : [41.5, 11.6, 1.2]; } },
    { ok: S => S.malvek, en: () => [50.5, 8.7, 1.9] },
    { ok: S => S.rejas.A || (jefe().x > 45.8 && jefe().y > 19.8 && jefe().x < 58), en: () => [53, 15.6, 1.4] },
    { ok: S => S.rejas.B, en: () => [53.4, 22.3, 1.4] },
    { ok: () => false, en: () => jefe().x < 58 ? [58.5, 24.5, 1.8, 1] : [65, 18.6, .3] }
  ],
  avisos: [{ id: 'boca', ok: S => S.t > 1.2, dice: 'Nyra: «Las minas. Aquí entra gente y sale mineral»' }, { id: 'tajo', ok: S => jefe().x > 21.4, dice: 'Nyra: «Busca a Malvek, el boticario. Conoce cada tornillo de este sitio»' }, { id: 'muelle', ok: S => S.rejas.B && jefe().x > 56.6, dice: 'Malvek: «Son muchos ojos. Dejadme el humo a mí»' }],
  portada: [4.6, 19.4, 0, 27, 0, 1.32, 18],
  ratas: [[7.6, 18.4], [22.4, 17.2], [34.6, 14.4], [26, 25], [39.6, 35.4], [50.4, 35], [47.6, 13], [57, 24.4], [62, 30], [67.4, 23.4]],
  cucarachas: [[8.2, 20.4, 5], [22.6, 24.6, 6], [35.6, 16.6, 5], [42.6, 12.6, 4], [46.4, 11.4, 5], [52.6, 27, 6], [31.8, 35.4, 5], [61.4, 22.4, 5]],
  cosas: [
    { id: 'lab', n: 'Puerta del laboratorio', ico: 'baul', x: 41.5, y: 12.4, dir: NL, z: 1.4, reja: 'D', forzar: true, tarda: 1.4, dice: 'Nyra: «Cerraduras de mina. Las hacen para esclavos, no para mí»' },
    { id: 'malvek', n: 'Los grilletes de Malvek', ico: 'baul', x: 50.5, y: 9.5, dir: NL, z: 1.2, reja: 'M', forzar: true, tarda: 1.8, libera: 'al', dice: 'Malvek: «Esa cara… No, nada. Cosas de viejo. Os llevaré al montacargas»' },
    { id: 'labsur', n: 'Verja de las máquinas', ico: 'acido', x: 53.5, y: 15.4, dir: SL, z: 1.4, reja: 'A', pide: 'malvek', no: 'La cerradura está soldada. Hace falta otra cosa', forzar: 'al', tarda: 2, tarea: 'Malvek destapa un frasco de ácido', dice: 'Malvek: «Hasta el hierro se rinde, si se le insiste»' },
    { id: 'maquina', n: 'La maquinaria', ico: 'torno', x: 53.4, y: 22.4, dir: NL, z: 1.3, reja: 'B', pide: 'malvek', no: 'Mueve la verja del muelle, pero nadie aquí entiende cómo', forzar: 'al', tarda: 3.2, tarea: 'Malvek hurga en los engranajes', ruido: 8, chispas: [54.9, 21.9, 1.5], dice: 'Malvek: «Vía libre. Lo del ruido… era inevitable»' }],
  elfos: [{ id: 'es', name: 'Draek', x: 4.4, y: 19.5, dir0: EL, skill: 'chain', locked: ['Desviar', 'Duelo'] }, { id: 'la', name: 'Nyra', x: 3.4, y: 20.3, dir0: EL, skill: 'dagger', aux: true }, { id: 'al', name: 'Malvek', x: 50.5, y: 8.7, dir0: NL, skill: 'humo', aux: true, cap: true }],
  vecinos: [['z1', 27, 11.75, NL], ['z1', 29.7, 11.75, NL], ['z4', 26.5, 20.5, NL], ['z5', 22.6, 23.6, .3], ['z2', 33.2, 16.2, .1], ['z3', 30.6, 24.4, 2.6], ['z6', 47.6, 10.6, -1.9], ['z4', 34.6, 34.6, -1.2], ['z3', 60.8, 26.6, -.3]],
  guardias: [
    { id: 'e1', kind: 'ce', name: 'El guardia de la galería', wp: [{ x: 16.4, y: 18.5, look: [[EL, 2.6], [EL + .4, 1.4]] }, { x: 9.6, y: 18.5, look: [[WL, 1.6]] }] },
    { id: 'e2', kind: 'ln', name: 'La patrulla del tajo', wp: [{ x: 26.4, y: 14, look: [[SL, 1.8]] }, { x: 22.6, y: 17.4, look: [[SL, 1.4]] }, { x: 26.6, y: 26, look: [[EL, 2]] }, { x: 22.6, y: 17.4, look: [[NL, 1.2]] }] },
    { id: 'e3', kind: 'sg', name: 'El capataz', wp: [{ x: 34.4, y: 23.4, look: [[WL, 2.4], [SL, 1.4]] }, { x: 34.4, y: 15.4, look: [[WL, 2.2]] }, { x: 30.4, y: 18.6, look: [[WL, 1.8]] }] },
    { id: 'e5', kind: 'ce', name: 'El guardia del laboratorio', wp: [{ x: 42.4, y: 14, look: [[WL, 3.6], [SL, 1.8], [WL, 3], [NL, 1.8]] }] },
    { id: 'e6', kind: 'rc', name: 'El vigilante de Malvek', wp: [{ x: 54.6, y: 11, look: [[WL, 2.2]] }, { x: 47.4, y: 12.4, look: [[WL, 2]] }, { x: 53, y: 13.4, look: [[SL, 1.8]] }] },
    { id: 'e7', kind: 'cc', name: 'El vigilante de la gruta', sp: .85, wp: [{ x: 41.6, y: 34.4, look: [[EL, 2]] }, { x: 34.4, y: 35.4, look: [[NL, 1.4]] }, { x: 24.4, y: 34.6, look: [[WL, 2.2]] }, { x: 34.4, y: 34, look: [[SL, 1.2]] }] },
    { id: 'e8', kind: 'ln', name: 'La patrulla de las máquinas', wp: [{ x: 53.4, y: 26.4, look: [[EL, 1.8]] }, { x: 48.6, y: 23.4, look: [[NL, 2.4]] }, { x: 48.8, y: 26.6, look: [[SL, 1.8]] }] },
    { id: 'e9', kind: 'gd', name: 'El Guardián del montacargas', sp: .7, wp: [{ x: 64, y: 21.4, look: [[WL + .5, 3.6], [SL, 2.4]] }, { x: 66.6, y: 21.6, look: [[SL, 2.6], [WL, 2]] }] },
    { id: 'e10', kind: 'ln', name: 'La patrulla del muelle', wp: [{ x: 61.6, y: 29.8, look: [[EL, 1.6]] }, { x: 66.6, y: 28, look: [[NL, 1.8]] }, { x: 62, y: 26.4, look: [[WL, 2]] }] },
    { id: 'e11', kind: 'ce', name: 'El centinela del muelle', wp: [{ x: 61.8, y: 21.8, look: [[SL, 3.4], [WL, 2], [EL, 1.6]] }] }
  ],
  mapa: M3.mapa()
};
M3.monta = async g => {
  const Q = Math.PI / 2, B = M3.B0 = M3.base(), F = '#ff7a3c', VI = '#7a4cff', CI = '#5a8cff', HM_ = 8.6, FO = -2, mueve = g.userData.mueve = []; g.userData.huellas = [];
  const T = (fn, o = {}) => tramo(g, fn, { dentro: 1, ...o }), P = (k, G, i, x, z, ry = 0, sc = 1, y = 0) => pon(k, G, i, x, y, z, ry, sc), lv = (x, z) => altura(Math.floor(x), Math.floor(z)), pil = (x, y) => M3.pilares.some(([a, b]) => (x === a || x === a - 1) && (y === b || y === b - 1));
  g.add(...suelos(1), losas());
  // Roca: cada macizo es un sólido aparte, para rebajar solo el que tapa
  const hueco = (x, y) => { const c = B[y]?.[x] ?? '#'; return c === '#' ? 0 : y === 11 && x > 39 && x < 44 ? 3.95 : x === 44 && y < 17 ? 3.8 : y === 16 && x > 51 && x < 55 ? 3.95 : x === 58 ? 4.6 : y === 29 && x < 30 ? 1.6 : y === 30 && x > 48 ? 3.8 : x === 9 && y > 17 ? 3.9 : 0; };
  const base = (x, y) => { if (x < 0 || y < 0 || x >= M3.w || y >= M3.h) return FO; const h = hueco(x, y); return h || (B[y][x] === '#' && !pil(x, y) ? FO : null); };
  const grupo = (x, y) => x < 0 || (x < 2 && y < 24) ? 'o' : x === 9 && hueco(x, y) ? 'bo' : x < 21 ? (y < 19 ? 'nw' : 'sw') : x > 39 && x < 45 && y > 6 && y < 13 ? (x === 44 ? 'pl' : 'pt') : x < 45 && y < 13 ? 'n' : x === 44 && y < 17 ? 'pm' : x < 46 && y < 28 && x > 36 ? 'm' : x < 46 && y < 32 ? 's1' : x < 47 && y > 35 || (y > 36 && x < 53) ? 's2' : x < 22 ? 'go' : x < 47 ? 'g2' : x < 59 && y < 7 ? 'ln' : x < 58 && y > 15 && y < 21 ? 'lm' : x === 58 && hueco(x, y) ? 'pb' : x > 56 && x < 61 ? (y < 24 ? 'e1' : 'e2') : x < 57 && y > 27 ? 'sm' : y < 17 ? 'mn' : y > 30 ? 'ms' : 'me';
  const S_ = { alt_: [.4], baja: [.4, -.1], sombra: 2.6 }, TR = { o: { sombra: 1 }, bo: { alt_: [2.3] }, nw: { alt_: [2.3] }, sw: S_, n: { alt_: [-.1], sombra: .6 }, pl: { alt_: [2.3] }, pt: { alt_: [2.3] }, pm: { alt_: [2.3, .4], baja: [.4, -.1] }, m: { alt_: [-.1, .4], baja: [.4, -.1], sombra: 1 }, s1: { alt_: [-.1], sombra: 1 }, s2: { alt_: [-.1, .4], baja: [.4, -.1], sombra: 1 }, go: { alt_: [-.1] }, g2: { alt_: [-.1, .4], baja: [.4, -.1] }, ln: {}, lm: S_, pb: { alt_: [2.3] }, e1: { alt_: [2.3], sombra: 2.6 }, e2: S_, sm: S_, mn: {}, ms: S_, me: S_ };
  const col = { nw: [[11.4, 17.6, .6]], sw: [[8.8, 21.4, .6]], n: [[27.4, 10.7, .6], [31.8, 10.8, .5]], m: [[37, 18.8, .7], [37, 23.6, .6]], s1: [[25.6, 28.2, .7], [36, 30.7, .6]], s2: [[27.4, 38, .7], [39.2, 38, .8]], ln: [[45.2, 6, .5], [57.8, 6, .5]], lm: [[48, 16.2, .5]], mn: [[61.6, 16, .7], [68.4, 16, .6]] };
  for (const id in TR) await T(k => { cueva(k, id, base, grupo, [-26, -14, 92, 56]); for (const [x, z, s] of col[id] || []) k.at(0, FO, 0, 0, () => k.columna(x, z, HM_ - FO, s, { lisa: 1 })); }, { corte: 1, mudo: 1, roca: 2, s: 7, sombra: .5, ...TR[id] });
  for (const [x, y, gr = .8] of M3.pilares) { const h = lv(x + 1, y + 1); await T(k => k.at(0, h, 0, 0, () => { k.columna(x, y, HM_ - h, gr); for (const [a, b, r, q] of gr > 1 ? [] : [[1.05, .5, .24, .8], [-1.1, -.5, .28, 1]]) k.pincho(x + a, 0, y + b, r, q); }), { corte: 1, mudo: 1, roca: 2, fino: 1, max: 3 + h, sombra: 3.4 + h, alt_: [h < 0 ? -.1 : 2.3] }); }
  for (const [ex, ez, eq] of [[34, 17, -Q], [24, 17, Q], [31, 37, Q]]) tinte(await T(k => k.at(ex, 0, ez, eq, () => escaleraRoca(k))));
  // Estalagmitas, cristales y musgo que brilla
  await T(k => {
    for (const [x, z, r, h] of [[8.4, 17.4, .24, .9], [12.4, 15.4, .2, .7], [14.6, 15.4, .26, 1], [21.6, 16.6, .26, 1], [21.6, 22.4, .3, 1.2], [36.5, 18.4, .28, 1.1], [36.4, 24.4, .24, .9], [22.6, 33.6, .3, 1.3], [22.5, 35.4, .24, .9], [35.4, 31.4, .26, 1.1], [43.5, 36.6, .28, 1.2], [47.4, 32.5, .24, .9], [51.6, 36.4, .26, 1], [40.4, 7.5, .22, .8], [68.5, 29, .3, 1.2], [60.5, 30.6, .26, 1], [68.5, 18.4, .24, .9], [57.6, 28.5, .22, .8]]) k.pincho(x, lv(x, z) - .05, z, r, h);
    for (const [x, z, n, s] of [[22.4, 31.9, 6, .7], [34.6, 31.6, 7, .75], [38.4, 31.5, 5, .55], [42.6, 32.4, 6, .7], [23, 36.6, 6, .65], [33.6, 36.6, 5, .5], [39.6, 36.7, 7, .7], [28.6, 36.7, 5, .45], [21.4, 25.6, 4, .35], [36.5, 12.6, 4, .4], [57.5, 7.6, 4, .35], [51.5, 32.4, 4, .4], [14.4, 16.4, 3, .3], [68.4, 26.5, 4, .4]]) k.crystals(x, lv(x, z), z, n, s);
    k.lichen(31, -2, 33.4, 1.6); k.lichen(24.6, -2, 34.2, 1.2); k.lichen(8, 0, 20.6, 1); k.lichen(35, -2, 26, 1.2); k.lichen(62, 0, 30.4, 1.1);
  }, { mudo: 1 });
  // Rejas y puertas
  await T(k => k.at(41.5, 0, 11.5, 0, () => { verjaT(k, -1.65, -.6, 0, 0); verjaT(k, .6, 2.65, 0, 0); marcoT(k, 0, 0, 0); }));
  const hoja = await T(k => hojaT(k, .94, 2.46)); hoja.position.set(41.03, .02, 11.5); mueve.push(['D', hoja, 'rotation.y', 0, 1.85]);
  const sur = await T(k => k.at(53.5, 0, 16.5, 0, () => k.rejaF(-1.55, 1.55, .04, 2.7, { r: .04, alto: 0 }))); mueve.push(['A', sur, 'position.y', 0, 3]);
  const rast = await T(k => k.at(58.5, 0, 24.5, Q, () => rastrilloF(k, 2.94, .42, 4.4, 7))); mueve.push(['B', rast, 'position.y', 0, 3.8]);
  // Mobiliario de mina. Lo alto se corta si tapa; lo demás va junto por zonas
  const zona = (x, z) => z > 30.9 && x < 47 ? 0 : x < 20 ? 1 : x < 44 ? 2 : x > 58.4 ? 3 : z < 17 ? 4 : 5; for (let q = 0; q < 6; q++) await T(async k => { for (const [G, i, x, z, a, s, , y = 0, al] of M3.enseres) if (zona(x, z) === q && !(al && s > 1.5)) await P(k, G, i, x, z, a, s, y + lv(x, z) + .02); for (const [x, y] of M3.cajas) if (zona(x, y) === q) k.bultos(x, y, lv(x, y)); });
  for (const [G, i, x, z, a, s, , y = 0, al] of M3.enseres) if (al && s > 1.5) await T(k => P(k, G, i, x, z, a, s, y + lv(x, z) + .02), { corte: 1, fino: 1 });
  await T(k => k.at(53.4, 0, 21.4, 0, () => palancaF(k), 0, 0, 1)); const vara = await T(varaF); vara.position.set(53.4, 1.14, 21.4); mueve.push(['B', vara, 'rotation.z', -.6, .6]);
  // Fuegos: de pie en el suelo o colgados de la pared
  const FU = [[7.4, 17.5], [17.4, 20.5], [21.5, 21.5], [35.5, 12.5], [21.6, 12.4], [32.6, 26.5], [40.6, 15.6], [45.6, 14.5], [57.4, 14.5], [46.6, 23.5], [57.4, 27.6], [47.5, 35.6], [60.5, 22.5], [60.5, 26.5], [68.4, 20], [67.6, 30.4]];
  await T(async k => { for (const [x, z] of FU) await P(k, 'fuegos', 3, x, z, 0, 1.15, lv(x, z)); for (const [x, z] of [[51.9, 6.12], [46, 6.12], [30.4, 11.12]]) await P(k, 'fuegos', 1, x, z, 0, 1, lv(x, z + .5) + 1.05); }, { mudo: 1 });
  const LZ = [...FU.map(([x, z]) => [x, z, 3.2, F, .72]), [50.5, 9, 3.4, F, .55], [54.6, 12, 3, F, .35], [48.1, 23.6, 4.6, F, .95], [55.4, 23, 3.2, F, .5], [30.4, 13, 2.6, F, .5], [65, 19, 4, F, .6], [28.5, 19.5, 3.4, CI, .4], [24.5, 24.6, 2.6, CI, .3], [33.6, 20, 2.6, CI, .3], [5, 19.4, 3, CI, .45], [13.4, 16.6, 2, CI, .35], [24.6, 33.6, 3.4, VI, .8], [33.4, 33.6, 3.6, CI, .8], [40, 33.4, 3.4, VI, .85], [36.4, 35.6, 3, VI, .7], [28.6, 35.6, 2.8, CI, .5], [49.6, 34, 2.8, VI, .5], [64, 26, 3, CI, .35], [50.4, 13, 2.8, CI, .3], [42, 14.5, 2.4, CI, .35], [41.6, 9, 2.6, CI, .5], [47.2, 9.6, 2.4, CI, .3]];
  M3.haces = LZ.filter(l => l[3] !== F).map(([x, y, r, c]) => [x, altura(Math.floor(x), Math.floor(y)), y, r * .72, 5.8, c === CI ? '#8fa0d8' : '#9a84d8', .14]); g.add(guijarros(true), manchas(true), aguaSuelta(), charcos(LZ));
};
