// El barrio bajo de Zorath: callejones, mercado negro y, debajo, la cofradía de los cuchillos. Aquí se une Ilzar, el Asesino.
const TRIO5 = (x, y, d = EL, o) => [...TRIO4(x, y, d), { id: 'as', name: 'Ilzar', x: x - 2.4, y: y - .9, dir0: d, skill: 'sombra', aux: true, ...o }];
const CALLE = (x, y) => (x * 3 + y * 5) % 7 < 3 ? ['#5a5560', 1] : (x + y * 2) % 5 < 2 ? ['#544c58', 1] : ['#4d4e60', 1];
// Casas del barrio: [x, y, ancho, fondo, pisos, semilla]. Van pegadas en manzanas; entre ellas, calles de dos o tres metros
const puesto = (x, y, q = 0) => ['barrio', 0, x + .5, y + .5, q * Q4, 1, q % 2 ? [[x, y - 1], [x, y], [x, y + 1]] : [[x - 1, y], [x, y], [x + 1, y]]], farola = (x, y, a = 0) => ['mobiliario', 4, x + .5, y + .5, a, .72, [[x, y]]], atalaya = (x, y, q = 0) => ['barrio', 3, x + .5, y + .5, q * Q4, 1, [-1, 0, 1].flatMap(u => [-1, 0, 1].map(v => [x + u, y + v]))], uno = (g, i, x, y, a = 0, e = 1) => [g, i, x + .5, y + .5, a, e, [[x, y]]];
const corte10 = (x, y, q = 0, i = 7) => ['barrio', i, x + (q ? .5 : 1), y + (q ? 1 : .5), q * Q4, q === 0 || q === 1 ? .84 : 1, q ? [[x, y], [x, y + 1]] : [[x, y], [x + 1, y]]], corte10a = (x, y, i = 7) => ['barrio', i, x + .5, y + 1.5, Q4, 1.12, [[x, y], [x, y + 1], [x, y + 2]]];
const paso10 = (x, y, q = 0) => ['barrio', 9, x, y, q * Q4, 1, [], 0, 1.6];
const ZO10 = excava({
  w: 102, h: 66, tono: CALLE, losada: () => true, mordisco: .16,
  salas: [[3, 27, 12, 37], [15, 5, 88, 60], [93, 27, 99, 37]], pasos: [[13, 30, 15, 34], [89, 31, 92, 33]], canal: { x0: 47, y0: 4, x1: 50, y1: 61, agua: 1 },
  puertas: [{ id: 'B', t: 'puente', x0: 47, y0: 31, x1: 50, y1: 33 }, { id: 'E', t: 'rastrillo', x0: 91, y0: 31, x1: 91, y1: 33, h: 4.6 }],
  libre: [[7, 32], [14, 32], [90, 32], [96, 32], [15, 26], [15, 12], [15, 39], [15, 47], [15, 57]], pilares: [],
  casas: [
    // Oeste, fila del acantilado
    [17, 5, 7, 6, 3], [17, 13, 4, 7, 4], [21, 13, 3, 7, 5], [17, 20, 7, 5, 3, 2], [17, 28, 4, 3, 2], [21, 28, 3, 3, 3], [17, 34, 7, 4, 3], [17, 40, 3, 7, 4], [20, 40, 4, 7, 3, 1], [17, 49, 7, 4, 2], [17, 53, 7, 4, 4],
    // Oeste, en torno a la plaza del pozo
    [26, 5, 4, 7, 5], [30, 5, 4, 7, 3], [26, 14, 8, 4, 3], [26, 18, 4, 6, 4], [30, 18, 4, 6, 2, 4], [26, 39, 4, 6, 3], [30, 39, 4, 6, 5], [26, 47, 8, 3, 2], [26, 50, 4, 5, 4], [30, 50, 4, 5, 3], [26, 57, 8, 4, 3],
    // Oeste, primera línea del canal
    [36, 5, 7, 7, 3], [36, 14, 3, 5, 5], [39, 14, 4, 5, 3], [36, 21, 7, 4, 4], [36, 25, 7, 5, 2], [36, 34, 4, 6, 4], [40, 34, 3, 6, 2], [36, 42, 7, 4, 3], [36, 46, 7, 3, 5], [36, 51, 7, 7, 3],
    // Este: la taberna y las casas del mercado
    [55, 5, 4, 6, 4], [59, 5, 4, 6, 3], [55, 13, 8, 5, 3, 5], [55, 22, 4, 4, 3], [59, 22, 4, 4, 5], [65, 5, 8, 4, 2], [65, 9, 8, 4, 4], [65, 15, 8, 3, 3], [65, 22, 5, 4, 3], [70, 22, 3, 4, 4],
    [55, 41, 8, 6, 4], [55, 49, 4, 8, 3], [59, 49, 4, 8, 5], [65, 49, 8, 3, 3], [65, 54, 8, 6, 4],
    // Este, hacia el callejón de los cuchillos
    [75, 5, 7, 5, 3], [75, 12, 3, 7, 5], [78, 12, 4, 7, 3], [75, 21, 7, 5, 4], [75, 26, 7, 4, 3], [75, 34, 4, 5, 3], [79, 34, 3, 5, 5], [75, 41, 7, 6, 3], [75, 49, 7, 4, 2], [75, 53, 7, 4, 5],
    [84, 5, 5, 7, 4], [84, 12, 5, 7, 3], [84, 19, 5, 8, 5], [84, 37, 5, 8, 4], [84, 45, 5, 7, 3], [84, 52, 5, 9, 4]],
  manchas: [[24, 32, 1.4, 'AG'], [33, 28, 1.2, 'SA'], [15.8, 47, 1, 'HO'], [34.6, 9, 1, 'AG'], [60, 31, 1.6, 'AG'], [72, 38, 1.4, 'SA'], [53, 48, 1.5, 'AG'], [85, 32, 1.3, 'HO'], [24.8, 44, 1, 'AG'], [63.8, 50, 1, 'HO'], [82.8, 42, 1, 'AG']],
  enseres: [
    // Calles cortadas: la del norte de la plaza, dos callejones del oeste, el paso alto del mercado y el de la torre
    corte10a(20, 25, 8), corte10(34, 15, 0), corte10(24, 52, 0, 8), corte10(40, 12, 1), corte10(82, 24, 0, 8), corte10(69, 13, 1), corte10(63, 52, 0),
    // Casas que saltan la calle
    paso10(25, 9), paso10(35, 22), paso10(25, 42.6), paso10(35, 45), paso10(20, 12, 1), paso10(39.6, 41, 1), paso10(39.6, 20, 1), paso10(64, 8), paso10(74, 15.6), paso10(83, 43), paso10(74, 51), paso10(58, 48, 1), paso10(78, 40, 1), paso10(78.6, 48, 1), paso10(64, 56), paso10(39, 50, 1),
    // Plaza del pozo y muelle oeste
    ['mobiliario', 1, 27.5, 32.5, 0, 1, [[26, 31], [27, 31], [28, 31], [26, 32], [27, 32], [28, 32], [26, 33], [27, 33], [28, 33]]], atalaya(44, 26), farola(25, 36), farola(34, 25), farola(45, 13), farola(45, 44), farola(43, 36), uno('muelles', 0, 33, 36), uno('muelles', 2, 32, 37, .3), uno('muelles', 0, 26, 25), uno('muelles', 0, 27, 25, .5), uno('muelles', 0, 45, 21), uno('muelles', 0, 45, 22, .4), uno('muelles', 2, 45, 37), uno('muelles', 3, 45, 29), uno('muelles', 5, 45, 48), uno('muelles', 2, 43, 55, .2), uno('muelles', 0, 23, 27, .4), uno('muelles', 2, 25, 57, .2), uno('muelles', 0, 35, 53), uno('muelles', 0, 34, 24, .2),
    // Taberna, mercado negro y placita de la fuente
    ['barrio', 2, 64, 18.6, 0, 1, [[63, 18]]], uno('muelles', 0, 57, 19, .3), ['comedor', 2, 58.7, 19.4, .4, 1, []], ['comedor', 2, 56.3, 19.7, 1.4, 1, []], uno('muelles', 0, 68, 21, .3), ['comedor', 2, 69.7, 20.9, .4, 1, []], uno('muelles', 0, 55, 18), uno('muelles', 0, 54, 18, .3),
    puesto(58, 28), puesto(64, 28), puesto(70, 28), puesto(58, 34, 2), puesto(64, 34, 2), puesto(70, 34, 2), puesto(61, 39), ['mobiliario', 2, 69, 44.4, 0, .8, [67, 68, 69, 70].flatMap(x => [43, 44, 45].map(y => [x, y]))],
    atalaya(75, 32, 1).map((v, i) => i === 6 ? [[74, 31], [74, 32], [74, 33], [75, 31], [75, 33], [75, 32]] : v), farola(55, 27), farola(55, 39), farola(67, 31), farola(73, 39), farola(64, 47), farola(73, 19), farola(83, 28), farola(89, 35), uno('muelles', 2, 52, 22), uno('muelles', 0, 52, 23), uno('muelles', 2, 51, 44, .2), uno('muelles', 4, 52, 28, -Q4), uno('muelles', 0, 62, 26), uno('muelles', 0, 63, 26, .4), uno('muelles', 2, 73, 47, .3), uno('muelles', 0, 82, 47), uno('muelles', 0, 54, 57, .3), uno('muelles', 2, 83, 14, .2), uno('muelles', 0, 82, 33), uno('muelles', 0, 82, 34, .3),
    uno('muelles', 0, 4, 28), uno('muelles', 2, 11, 36, .3), uno('fmazmorra', 2, 4, 34)],
  luces: [[7, 32, 3.8, '#5a8cff', .7], [14, 32, 2.6, '#5a8cff', .4], [25.5, 36.4, 3.4, '#ff9a5c', .5], [34, 25.6, 3.4, '#ff9a5c', .6], [15.8, 14.4, 3, '#5a8cff', .5], [15.8, 49, 3.2, '#ff9a5c', .4], [44.6, 13.4, 3.2, '#ff9a5c', .5], [44.6, 44.4, 3.2, '#ff9a5c', .5], [48.6, 20, 4, '#5a8cff', .6], [48.6, 48, 4, '#5a8cff', .6], [37, 31.6, 3.6, '#7a4cff', .5], [24.8, 47, 3, '#5a8cff', .5], [25, 16, 3, '#ff9a5c', .4], [35, 41, 3, '#ff9a5c', .4], [61, 20, 4, '#ff9a5c', .7], [55.5, 27.4, 3.2, '#ff9a5c', .5], [67.5, 31.6, 3.8, '#ff9a5c', .6], [55.6, 39.4, 3.2, '#ff9a5c', .5], [69, 44, 3.6, '#5a8cff', .8], [73, 39.4, 3, '#ff9a5c', .5], [73.4, 19.4, 3, '#ff9a5c', .5], [86.4, 32, 4, '#c04a6a', .6], [82.8, 21, 3, '#7a4cff', .5], [63.8, 47.6, 3, '#ff9a5c', .5], [83, 38.4, 3, '#5a8cff', .4], [96, 32, 3.6, '#7a4cff', .9]],
  brotes: .012, pinchos: .05, musgo: [[45.6, 33, 1.1], [51.6, 40, 1.1], [5, 35, 1.2]]
});
NIVELES.m10 = {
  n: 10, mundo: ZO10, libre: true, trio: 1, cura: 8, opacas: '', titulo: 'El barrio bajo', ciudad: true, x0: 0, oscuro: [ZO10.w, ZO10.h], dentro: () => true, inicio: { malvek: true, polvora: true, con_ni: true }, ojo: [16, 21], sigue: 'm11',
  meta: ['Llega a la plaza del pozo', 'Draek: vence al asesino', 'Ilzar: cruza el canal y baja el puente', 'Consigue la moneda negra', 'Abre el callejón de los cuchillos', 'Baja a la cofradía'],
  consejo: ['La calle Mayor está llena de guardias. Rodea por los callejones: alguno está cortado.', 'Os espera junto al pozo. Es un duelo: tócalo con Draek y defiéndete.', 'Elige a Ilzar, pulsa su habilidad y toca la otra orilla. Luego, el cabrestante.', 'La lleva el sargento que ronda el mercado. A los arqueros de las atalayas llegan la daga y el paso de sombra.', 'Al este, tras el campeón que lo guarda. La calle recta tiene demasiados ojos.', 'Al este.'],
  gana: 'La cofradía está debajo.', exit: { x0: 94, x1: 99, y0: 29.6, y1: 34.4 }, alt: () => 0,
  pasos: [{ ok: S => S.con_as || dist(jefe(), who('il')) < 9, en: () => [27.5, 30, 1.8, 1] }, { ok: S => S.con_as, en: () => [who('il').x, who('il').y, 2.4] }, { ok: S => S.rejas.B, en: () => [53.4, 29.4, 1.2] }, { ok: S => S.moneda, en: () => [who('c1').x, who('c1').y, 2.4] }, { ok: S => S.rejas.E, en: () => [90, 32, 1.6] }, { ok: () => false, en: () => [96.4, 32, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Nyra: «Huele a casa»', 'Malvek: «Huele a cloaca»', 'Nyra: «Pues eso»', 'Draek: «¿Quién manda aquí?»', 'Nyra: «De día, la Segunda Casa. De noche, los cuchillos»'] },
    { id: 'calles', ok: () => jefe().x > 15.4 && !S.guards.some(q => q.st === 'alert'), dice: 'Nyra: «Por los callejones. Las calles anchas son para quien no debe nada»' },
    { id: 'ilzar', ok: S => !S.con_as && dist(jefe(), who('il')) < 8, dial: ['Ilzar: «Cuatro, y pisando charcos. Me lo ponéis muy fácil»', 'Draek: «¿Quién paga?»', 'Ilzar: «La Segunda Casa. Tu cabeza vale más que esta calle»'] },
    { id: 'canal', ok: S => S.con_as && !S.rejas.B && jefe().x > 41, dice: 'Ilzar: «Puente izado. Dadme un momento y una sombra»' },
    { id: 'mercado', ok: () => jefe().x > 55 && jefe().y > 20 && jefe().y < 46, dial: ['Nyra: «El mercado negro. No compréis nada y no miréis a nadie»', 'Orzeth: «Aquí venden dientes. Alguno lo conozco»'] },
    { id: 'mayor', ok: S => !S.con_as && jefe().x > 13.4 && jefe().x < 17, dial: ['Nyra: «Tres picas en la calle Mayor. Ni lo intentéis»', 'Draek: «¿Y por dónde?»', 'Nyra: «Por detrás de las casas. Al norte han cegado el primer callejón»'] },
    { id: 'cegada', ok: () => dist(jefe(), { x: 19, y: 27 }) < 2.6 || dist(jefe(), { x: 82.8, y: 23 }) < 2.6, dice: 'Malvek: «Una casa entera en mitad de la calle. Por aquí no»' },
    { id: 'taberna', ok: () => jefe().x > 56 && jefe().x < 72 && jefe().y < 21, dice: 'Nyra: «La Rata Coja. Debo dinero ahí dentro. Sigamos»' },
    { id: 'verja', ok: S => !S.rejas.E && jefe().x > 79 && jefe().y > 28 && jefe().y < 37, dice: 'Ilzar: «El callejón. Sin la moneda negra no abren ni a su madre»' }],
  portada: [54, 32, -1, 46, 0, 1.12, 22], ratas: [[15.6, 36], [29, 56], [53, 18]], cucarachas: [[6, 30, 6], [25, 20, 5], [34.6, 43, 5], [54, 47, 5], [79, 32, 5]],
  cosas: [
    { id: 'cabrestante', n: 'Bajar el puente', ico: 'torno', x: 53.4, y: 29.4, dir: WL, z: 1.1, reja: 'B', dice: 'Ilzar: «Pasad. Y sin aplaudir»' },
    { id: 'verja', n: 'Mostrar la moneda negra', ico: 'llave', x: 89.9, y: 32, dir: EL, z: 1.3, reja: 'E', pide: 'moneda', no: 'Hace falta la moneda negra. La lleva el sargento del mercado', dice: 'Una voz: «Pasad. La Maestra os espera… o no»' }],
  elfos: TRIO5(7, 32, EL, { x: 97.5, y: 28.6, cap: true, oculta: true }),
  vecinos: [['v7', 25.4, 27.4, .4], ['v5', 30.4, 25.5, SL], ['v6', 30.6, 37.4, NL], ['v9', 43.4, 16.4, WL], ['vp', 34.4, 56, WL], ['v1', 58.5, 27.4, SL], ['v2', 64.5, 27.4, SL], ['v3', 70.5, 27.4, SL], ['v8', 58.5, 36.2, NL], ['vm', 64.5, 36.2, NL], ['v4', 70.5, 36.2, NL], ['v5', 61.5, 38.2, SL], ['v6', 62, 31.6, NL], ['v9', 66.4, 42.4, .6], ['vk', 60.4, 19.4, SL], ['vj', 66.6, 20.4, WL], ['v8', 72.4, 46.4, WL], ['v2', 15.6, 23.4, NL], ['v7', 24.6, 13.4, SL], ['v1', 82.6, 51.4, NL]],
  guardias: [
    /* calle Mayor del oeste: demasiada guardia */
    { id: 'b1', kind: 'ln', name: 'El piquete de la calle Mayor', wp: [{ x: 21, y: 32.6, look: [[WL, 3], [EL, 1.4]] }] }, { id: 'b2', kind: 'ce', name: 'El piquete de la calle Mayor', wp: [{ x: 22.6, y: 31.6, look: [[WL, 2.4], [EL, 1.6]] }] }, { id: 'b7', kind: 'ln', name: 'El piquete de la calle Mayor', wp: [{ x: 24.2, y: 32.6, look: [[WL, 2.6], [EL, 2]] }] },
    { id: 'b3', kind: 'sg', name: 'El sargento de los callejones', wp: [{ x: 16.5, y: 21.4, look: [[SL, 2]] }, { x: 16.5, y: 12.4, look: [[EL, 2.2]] }] }, { id: 'b8', kind: 'ce', name: 'La ronda del norte', wp: [{ x: 25, y: 12.8, look: [[WL, 2], [NL, 1.2]] }, { x: 25, y: 22.4, look: [[SL, 2], [NL, 1.2]] }] },
    { id: 'b4', kind: 'rc', name: 'La ronda del sur', wp: [{ x: 16, y: 48, look: [[EL, 2], [NL, 1.4]] }, { x: 24.6, y: 48, look: [[WL, 1.4], [NL, 1.6]] }] }, { id: 'b9', kind: 'rc', name: 'La ronda de los callejones', wp: [{ x: 34.9, y: 41, look: [[SL, 2], [EL, 1.2]] }, { x: 34.9, y: 55.4, look: [[NL, 2], [WL, 1.2]] }] },
    { id: 'b5', kind: 'ce', name: 'El guardia del muelle', wp: [{ x: 44, y: 57, look: [[NL, 2]] }, { x: 44, y: 38.4, look: [[NL, 2], [WL, 1.4]] }] }, { id: 'b10', kind: 'ln', name: 'La patrulla del muelle', wp: [{ x: 44, y: 8, look: [[SL, 2]] }, { x: 44, y: 19.4, look: [[NL, 2], [WL, 1.4]] }] },
    { id: 'b6', kind: 'ar', name: 'La arquera del muelle', alt: 2.52, high: true, R: 9, wp: [{ x: 44.5, y: 26.5, look: [[SL, 2.8], [NL, 1.8], [SL, 2.2], [2.5, 2.2]] }] },
    { id: 'il', kind: 'il', name: 'Ilzar', duro: 3, rinde: 'as', pacta: 'con_as', R: 6.5, wp: [{ x: 34, y: 31, look: [[WL, 3.4], [SL, 1.4], [WL, 2.6], [NL, 1.4]] }], dial: ['Ilzar: «Basta. Podías haberme matado»', 'Draek: «Ya ha muerto bastante gente por encargo»', 'Nyra: «Ilzar. ¿Te han pagado ya?»', 'Ilzar: «La mitad. La otra, al volver»', 'Nyra: «A los que vuelven no les pagan. Los entierran»', 'Ilzar: «…Tres compañeros este mes»', 'Ilzar: «La cofradía guarda los contratos. En uno pone quién abrió vuestra puerta aquella noche»', 'Draek: «Llévanos»'] },
    { id: 'c1', kind: 'sg', name: 'El sargento del mercado', llave: 'moneda', conLlave: 'Tienes la moneda negra', wp: [{ x: 56.4, y: 31.4, look: [[EL, 2]] }, { x: 72.6, y: 31.4, look: [[SL, 2]] }, { x: 72.6, y: 37.4, look: [[WL, 2]] }, { x: 56.4, y: 37.4, look: [[NL, 2]] }] }, { id: 'c2', kind: 'ln', name: 'La patrulla del mercado', wp: [{ x: 73, y: 32.4, look: [[WL, 2]] }, { x: 61, y: 32.4, look: [[EL, 2], [NL, 1.4]] }] },
    { id: 'c3', kind: 'ce', name: 'El guardia de la otra orilla', wp: [{ x: 52.6, y: 40, look: [[NL, 2]] }, { x: 52.6, y: 57, look: [[NL, 2], [EL, 1.4]] }] }, { id: 'c4', kind: 'rc', name: 'Un guardia con sed', wp: [{ x: 55.6, y: 20.8, look: [[EL, 3], [WL, 1.4]] }, { x: 70.6, y: 19.6, look: [[WL, 3], [EL, 1.4]] }] },
    /* calle Mayor del este: la otra que conviene rodear */
    { id: 'c5', kind: 'ar', name: 'El arquero del mercado', alt: 2.52, high: true, R: 9, wp: [{ x: 75.5, y: 32.5, look: [[WL, 2.6], [2.5, 2], [WL, 2.4], [-2.5, 1.6]] }] }, { id: 'c9', kind: 'ln', name: 'El piquete del callejón', wp: [{ x: 78.4, y: 31.6, look: [[WL, 3], [EL, 1.4]] }] }, { id: 'c10', kind: 'ce', name: 'El piquete del callejón', wp: [{ x: 81, y: 32.6, look: [[WL, 2.6], [NL, 1.2], [SL, 1.2]] }] },
    { id: 'c6', kind: 'ce', name: 'La ronda de la torre', wp: [{ x: 82.9, y: 20.4, look: [[NL, 2]] }, { x: 82.9, y: 6.6, look: [[SL, 2]] }] }, { id: 'c7', kind: 'ln', name: 'La ronda del sur', wp: [{ x: 65.4, y: 47.8, look: [[EL, 2]] }, { x: 80.4, y: 47.8, look: [[WL, 2], [NL, 1.4]] }] }, { id: 'c11', kind: 'rc', name: 'La ronda de los tintoreros', wp: [{ x: 74.4, y: 40, look: [[EL, 2], [NL, 1.2]] }, { x: 82.6, y: 40, look: [[NL, 1.6], [WL, 1.6]] }] },
    { id: 'c8', kind: 'du', name: 'El portero de los cuchillos', duro: 4, wp: [{ x: 87.4, y: 32, look: [[WL, 3.6], [SL, 1.4], [WL, 2.6], [NL, 1.4]] }] }],
  mapa: ZO10.mapa()
};
// ---------- La cofradía ----------
const ZO11 = excava({
  w: 98, h: 62, tono: (x, y) => x > 74 ? ((x + y) % 5 < 2 ? ['#5c4a58', 1] : ['#524656', 1]) : CALLE(x, y), losada: () => true, mordisco: .1,
  salas: [[3, 25, 13, 37], [18, 14, 71, 46], [20, 3, 41, 10], [50, 3, 67, 10], [20, 50, 42, 57], [77, 14, 94, 46], [78, 51, 92, 58]],
  pasos: [[14, 30, 17, 32], [29, 11, 31, 13], [57, 11, 59, 13], [30, 47, 32, 49], [72, 29, 76, 31], [84, 47, 86, 50]], canal: { x0: 43, y0: 13, x1: 46, y1: 47, agua: 1 },
  puertas: [{ id: 'A', t: 'hoja', x0: 15, y0: 30, x1: 15, y1: 32 }, { id: 'B', t: 'puente', x0: 43, y0: 29, x1: 46, y1: 31 }, { id: 'F', t: 'hoja', x0: 57, y0: 12, x1: 59, y1: 12 }, { id: 'D', t: 'losa', x0: 74, y0: 29, x1: 74, y1: 31, h: 4 }, { id: 'E', t: 'porton', x0: 84, y0: 48, x1: 86, y1: 48, h: 4 }],
  libre: [[7, 31], [22, 5], [58.5, 14], [58.5, 10], [70, 30], [79, 30], [85.5, 46], [85.5, 55], [91, 30]],
  pilares: [[25, 21], [36, 21], [25, 39], [36, 39], [53, 21], [64, 21], [53, 39], [64, 39], [82, 21], [90, 21], [82, 39], [90, 39], [31, 53]],
  manchas: [[30, 30, 1.6, 'SA'], [22, 36, 1.3, 'AG'], [56, 33, 1.5, 'AG'], [66, 26, 1.3, 'SA'], [30, 7, 1.2, 'AG'], [27, 54, 1.4, 'HO'], [86, 28, 1.5, 'SA']],
  enseres: [
    // Entrada
    farola(4, 27), uno('muelles', 2, 5, 36, .2), uno('muelles', 0, 12, 26), uno('muelles', 0, 12, 35, .4),
    // Sala de armas
    uno('barrio', 4, 29, 26, .3), uno('barrio', 4, 33, 26, -.2), uno('barrio', 4, 29, 34, 2.8), uno('barrio', 4, 33, 34, 3.3), ['barrio', 6, 22.5, 16.6, 0, 1, [[22, 16]]], ['barrio', 6, 26.5, 16.6, 0, 1, [[26, 16]]], ['barrio', 6, 35.5, 16.6, 0, 1, [[35, 16]]], ['barrio', 6, 39.5, 16.6, 0, 1, [[39, 16]]], ['arsenal', 0, 19.6, 24, Q4, 1, [[19, 23], [19, 24]]], ['arsenal', 2, 19.6, 38, Q4, 1, [[19, 37], [19, 38]]], ['arsenal', 0, 23, 45.4, Math.PI, 1, [[22, 45], [23, 45]]], ['arsenal', 3, 38.5, 45.4, Math.PI, 1, [[38, 45]]], ['barrio', 5, 31, 30.5, 0, 1.2, [[29, 30], [30, 30], [31, 30], [32, 30]]], ['barrio', 5, 39.5, 25.5, Q4, 1.1, [[39, 24], [39, 25], [39, 26]]], ['barrio', 5, 39.5, 36.5, Q4, 1.1, [[39, 35], [39, 36], [39, 37]]], ['barrio', 5, 22.5, 28.5, Q4, 1.1, [[22, 27], [22, 28], [22, 29]]],
    // Dormitorio
    ...[21, 25, 35, 39].map(x => ['muebles', 2, x + .8, 4.2, 0, .9, [[x, 3], [x + 1, 3]]]), ['muebles', 9, 22.6, 8.6, .8, 1, [[22, 8]]], ['muebles', 5, 33, 6.4, .2, 1, [[32, 6], [33, 6]]], uno('muelles', 0, 26, 6, .3), ['comedor', 2, 27.7, 6.4, .4, 1, []], ['comedor', 2, 25.3, 6.7, 1.4, 1, []], uno('muelles', 2, 40, 9, .3),
    // Bodega
    ...[[21, 51], [22, 51], [21, 52], [38, 56], [39, 56], [40, 56], [40, 55], [27, 56], [28, 56]].map(([x, y], i) => uno('muelles', 0, x, y, i * .7)), uno('muelles', 2, 24, 56, .3), uno('muelles', 2, 36, 51), ['tormento', 0, 40, 52, .3, 1, []], ['muebles', 2, 35.6, 57, Math.PI, .9, [[34, 57], [35, 57]]],
    // Patio de los cuchillos
    ['muebles', 1, 58, 30, 0, 1.1, [[56, 29], [57, 29], [58, 29], [59, 29], [56, 30], [57, 30], [58, 30], [59, 30]]], ['comedor', 3, 58, 32, 0, 1, [[57, 31], [58, 31]]], ['comedor', 3, 58, 27.6, 0, 1, [[57, 27], [58, 27]]], uno('muelles', 0, 65, 33, .3), ['comedor', 2, 66.7, 33.4, .4, 1, []], ['comedor', 2, 64.3, 33.7, 1.4, 1, []], uno('muelles', 0, 49, 16), uno('muelles', 0, 50, 16, .5), uno('muelles', 2, 49, 44), uno('muelles', 4, 48, 27, -Q4), uno('muelles', 2, 70, 18), uno('muelles', 0, 70, 43), ['barrio', 5, 62.5, 25.5, .2, 1.1, [[61, 25], [62, 25], [63, 25]]], ['barrio', 5, 52.5, 34.5, 0, 1.1, [[51, 34], [52, 34], [53, 34]]], ['barrio', 6, 62.5, 45.2, Math.PI, 1, [[62, 45]]], ['barrio', 6, 57.5, 45.2, Math.PI, 1, [[57, 45]]], farola(68, 24), farola(68, 36), farola(50, 22), farola(50, 38),
    // Archivo
    ...[51, 54, 60, 63].map(x => ['muebles', 8, x + 1, 3.8, 0, 1, [[x, 3], [x + 1, 3]], 0, 1]), ['muebles', 4, 58.5, 6, 0, 1, [[57, 5], [58, 5], [59, 5]]], ['muebles', 8, 66.4, 7, -Q4, 1, [[66, 6], [66, 7]], 0, 1],
    // Sala de la Maestra
    ['muebles', 0, 92.6, 30, -Q4, 1.2, [[92, 29], [92, 30], [93, 29], [93, 30]]], ['muebles', 4, 88.5, 30, Q4, 1.1, [[88, 28], [88, 29], [88, 30], [88, 31]]], ['muebles', 8, 79, 15, 0, 1, [[78, 14], [79, 14]], 0, 1], ['muebles', 8, 86, 15, 0, 1, [[85, 14], [86, 14]], 0, 1], ['arsenal', 1, 93.4, 22, -Q4, 1, [[93, 21]]], ['arsenal', 1, 93.4, 38, -Q4, 1, [[93, 37]]], ['arsenal', 5, 91, 45, Math.PI, 1, [[90, 45]]], ['muebles', 5, 79, 40, .4, 1, [[78, 39], [79, 39]]], ['muebles', 11, 79.4, 22, Q4, 1, [[78, 21], [78, 22], [79, 21], [79, 22]]],
    uno('muelles', 2, 80, 57, .3), uno('muelles', 0, 91, 52)],
  fuegos: [[21.4, 21.4], [40.6, 42], [55, 25], [61.4, 36.4], [86, 24.4], [86, 36]], luces: [[7.6, 31, 3.8, '#ff9a5c', .6], [16, 31, 2.4, '#5a8cff', .4], [31, 24, 4.4, '#5a8cff', .7], [31, 36, 4.4, '#7a4cff', .6], [38, 30, 3.4, '#5a8cff', .6], [30, 7, 4, '#ff9a5c', .6], [37, 7, 3.2, '#7a4cff', .5], [31, 54, 3.8, '#ff9a5c', .5], [24, 54, 3, '#5a8cff', .5], [44.6, 20, 3.8, '#5a8cff', .6], [44.6, 40, 3.8, '#5a8cff', .6], [50.5, 22.4, 3, '#ff9a5c', .5], [50.5, 38, 3, '#ff9a5c', .5], [67.6, 24.4, 3.2, '#ff9a5c', .5], [67.6, 36, 3.2, '#ff9a5c', .5], [58, 30, 4, '#c04a6a', .6], [58.6, 7, 4, '#7a4cff', .9], [80, 30, 4, '#7a4cff', .7], [90.6, 30, 4, '#c04a6a', .9], [85.5, 55, 4, '#9ab4ff', 1.1]],
  brotes: .006, pinchos: .03, musgo: [[42, 34, 1.1], [47.6, 24, 1.1], [20.6, 56, 1.2]]
});
const hoja_ = (id, x, y, look, x2, y2, l2) => ({ id, kind: 'hj', name: 'Un cuchillo de la cofradía', R: 7.5, wp: [{ x, y, look }, ...(x2 ? [{ x: x2, y: y2, look: l2 }] : [])] });
NIVELES.m11 = {
  n: 11, mundo: ZO11, libre: true, trio: 1, cura: 8, opacas: 'DE', titulo: 'La cofradía', ciudad: true, x0: 0, oscuro: [ZO11.w, ZO11.h], dentro: () => true, inicio: { malvek: true, polvora: true, con_ni: true, con_as: true }, ojo: [16, 21],
  meta: ['Nyra: abre la puerta de servicio', 'Encuentra la llave del archivo', 'Ilzar: cruza la cisterna y baja el puente', 'Busca el contrato en el archivo', 'Abre la sala de la Maestra', 'Draek: vence a la Maestra', 'Lee el contrato', 'Malvek: abre la salida', 'Fuera de aquí'],
  consejo: ['Acércate a la verja y toca el botón.', 'Está en un baúl del dormitorio, al norte de la sala de armas. Los cuchillos ven más lejos que un soldado.', 'Paso de sombra hasta la otra orilla, y luego el cabrestante.', 'Al norte del patio.', 'La losa reconoce la mano de uno de los suyos, viva o no. Orzeth puede levantarlo.', 'Es un duelo. Tócala con Draek.', 'Está en su mesa.', 'Mientras Malvek trabaja vendrán más. Trampas y pasillos estrechos.', 'Al sur.'],
  gana: 'Alguien de tu sangre abrió la puerta. Y sigue vivo.', exit: { x0: 81, x1: 90, y0: 53.4, y1: 57.6 }, alt: () => 0,
  pasos: [{ ok: S => S.rejas.A, en: () => [14, 31, 1.4] }, { ok: S => S.llavar, en: () => [23.8, 8.8, 1] }, { ok: S => S.rejas.B, en: () => [49.4, 28.4, 1.2] }, { ok: () => who('registro').hecho, en: S => S.rejas.F ? [58.5, 7.6, 1.3] : [58.5, 14, 1.4] }, { ok: S => S.rejas.D, en: () => [72.6, 30, 1.8] }, { ok: () => who('ma').st === 'dead', en: () => [who('ma').x, who('ma').y, 2.4] }, { ok: () => who('contrato').hecho, en: () => [86.8, 30, 1.2] }, { ok: S => S.rejas.E, en: () => [85.5, 46.4, 1.5] }, { ok: () => false, en: () => [85.5, 55.4, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Ilzar: «La puerta de servicio. Aquí aprendí el oficio»', 'Malvek: «¿Y te despides así?»', 'Ilzar: «De la cofradía no se despide nadie»'] },
    { id: 'armas', ok: S => S.rejas.A && jefe().x > 18.4 && !S.guards.some(q => q.st === 'alert'), dial: ['Ilzar: «La sala de armas. Ven bien y callan mejor»', 'Nyra: «Los contratos, ¿dónde?»', 'Ilzar: «Archivo. La llave, en el dormitorio de los veteranos»'] },
    { id: 'cisterna', ok: S => S.llavar && !S.rejas.B && jefe().x > 38, dice: 'Ilzar: «De noche izan el puente. Esperad aquí»' },
    { id: 'losa', ok: S => who('registro').hecho && !S.rejas.D && jefe().x > 66, dial: ['Ilzar: «Se abre con la mano de uno de los nuestros»', 'Orzeth: «¿Ha de estar vivo?»', 'Ilzar: «Nunca lo han especificado»'] },
    { id: 'maestra', ok: S => S.rejas.D && jefe().x > 77 && who('ma').st !== 'dead', dial: ['La Maestra: «Ilzar. Vuelves con la cabeza puesta en su sitio. Mal hecho»', 'Ilzar: «Ibais a pagarme con tierra encima»', 'La Maestra: «Como a todos. Y tú, principito… moriste muy barato»', 'Draek: «Repetídmelo de cerca»'] },
    { id: 'salida', ok: S => who('contrato').hecho && !S.rejas.E && jefe().y > 41, dial: ['Nyra: «Sin cerradura. Lo han soldado por fuera»', 'Malvek: «Entonces me toca a mí. Dadme diez segundos y guardadme la espalda»'] }],
  portada: [58, 30, -1, 46, 0, 1.12, 22], ratas: [[24, 53.4], [66, 42]], cucarachas: [[6, 33, 5], [35, 54, 6], [68, 40, 6], [80, 26, 5]],
  cosas: [
    { id: 'verja', n: 'Forzar la cerradura', ico: 'llave', x: 14.2, y: 31, dir: EL, z: 1.3, reja: 'A', forzar: 'la', tarda: 4, dice: 'Nyra: «Cerradura de gremio. Qué mimo»' },
    { id: 'baul', n: 'Abrir el baúl', ico: 'baul', x: 23.8, y: 8.8, dir: WL, z: .9, da: 'llavar', dice: 'Nyra: «La llave del archivo. Y calcetines»' },
    { id: 'cabrestante', n: 'Bajar el puente', ico: 'torno', x: 49.4, y: 28.4, dir: WL, z: 1.1, reja: 'B', dice: 'El puente baja' },
    { id: 'archivo', n: 'Abrir el archivo', ico: 'llave', x: 58.5, y: 13.8, dir: NL, z: 1.3, reja: 'F', pide: 'llavar', no: 'Cerrado. La llave está en el dormitorio' },
    { id: 'registro', n: 'Leer el registro', ico: 'fuerza', x: 58.5, y: 7.6, dir: NL, z: 1.2, dial: ['Nyra: «Aquí están todos. Hasta… mis padres»', 'Draek: «Firmado por la Casa Vhalmor»', 'Nyra: «Hace veinte años. Tú aún no sabías ni atarte las botas»', 'Draek: «Lo siento, Nyra»', 'Nyra: «Ya. Venga, busca el tuyo»', 'Ilzar: «No está. Los grandes los guarda la Maestra en su mesa»'] },
    { id: 'losa', n: 'Abrir la losa', ico: 'fuerza', x: 72.6, y: 30, dir: EL, z: 1.6, reja: 'D', muerto: 1, suena: 'losa', dice: 'Ilzar: «Funciona. No volveré a dormir»' },
    { id: 'contrato', n: 'Leer el contrato', ico: 'fuerza', x: 86.8, y: 30, dir: EL, z: 1.1, pide: 'sellada', no: 'La Maestra no va a dejar que lo leas', dial: ['Ilzar: «Este es. Una noche, una Casa entera. Paga la Segunda»', 'Draek: «Y abajo, quien abrió la puerta»', 'Malvek: «Ese sello…»', 'Draek: «Es el mío. El de la Casa Vhalmor»', 'Orzeth: «No está entre mis muertos. Los he contado»', 'Nyra: «Entonces sigue vivo»'] },
    { id: 'porton', n: 'Volar el portón', ico: 'barril', x: 85.5, y: 46.4, dir: SL, z: 1.4, reja: 'E', pide: 'leido', no: 'Malvek: «Antes, el contrato»', forzar: 'al', tarda: 10, tarea: 'Malvek empieza a taladrar la piedra', jaleo: ['r1', 'r2', 'r3', 'r4'], avisa: 'La cofradía entera viene hacia aquí', mecha: 3, boom: [85.5, 48.5, 3], dice: 'Malvek: «¡Listo! ¡Atrás!»', luego: 'Ilzar: «Ya no puedo volver. Bien»' }],
  tick: () => { if (who('ma').st === 'dead') S.sellada = true; if (who('contrato').hecho) S.leido = true; },
  elfos: TRIO5(7, 31), vecinos: [],
  guardias: [
    hoja_('h1', 27.4, 28, [[EL, 2.2], [SL, 1.6]], 27.4, 18.6, [[SL, 2], [EL, 1.4]]), hoja_('h2', 35.4, 28, [[WL, 2.2], [SL, 1.4]], 35.4, 36.6, [[WL, 2.2], [NL, 1.4]]), hoja_('h3', 24, 42.6, [[EL, 2.2], [NL, 1.6]], 37.4, 42.6, [[NL, 2], [WL, 1.6]]), { id: 'h4', kind: 'du', name: 'El maestro de armas', duro: 3, wp: [{ x: 40.6, y: 30, look: [[WL, 3.4], [NL, 1.6], [WL, 2.4], [SL, 1.6]] }] },
    hoja_('n1', 36, 7, [[WL, 2.6], [SL, 1.6]], 29.6, 8, [[WL, 2], [SL, 1.8]]), hoja_('n2', 24.6, 6, [[EL, 3], [SL, 2.4]]), { id: 's1', kind: 'rc', name: 'El bodeguero', wp: [{ x: 26, y: 54, look: [[EL, 3], [NL, 2]] }, { x: 36.6, y: 54, look: [[WL, 2.4]] }] },
    hoja_('p1', 48.6, 24, [[WL, 2.6], [SL, 1.4]], 48.6, 33, [[WL, 2.2], [EL, 1.6]]), hoja_('p2', 60, 24, [[SL, 2.2], [WL, 1.6]], 56, 17.4, [[SL, 2.2], [EL, 1.6]]), hoja_('p3', 66.6, 30, [[WL, 3], [NL, 1.6], [SL, 1.6]]), hoja_('p4', 55, 42.6, [[NL, 2.2], [EL, 1.4]], 67.4, 42.6, [[NL, 2.2], [WL, 1.6]]), hoja_('p5', 64.6, 7.6, [[WL, 2.6], [SL, 1.4]], 53.4, 7.6, [[EL, 2.4]]),
    { id: 'ma', kind: 'ms', name: 'La Maestra', esc: 1.06, duro: 5, wp: [{ x: 86, y: 32.6, look: [[WL, 3.4], [NL, 1.6]] }] }, hoja_('m1', 79.6, 19, [[WL, 2.4], [SL, 1.6]]), hoja_('m2', 79.6, 42.6, [[WL, 2.4], [NL, 1.6]]),
    ...[['r1', 'hj', 76.4, 29.5], ['r2', 'hj', 76.4, 31.5], ['r3', 'du', 75.4, 30.5], ['r4', 'hj', 72.6, 30.5]].map(([id, kind, x, y]) => ({ id, kind, name: 'Un cuchillo de la cofradía', reserva: true, wp: [{ x, y, look: [[EL, 3]] }] }))],
  mapa: ZO11.mapa()
};
