// Las minas hondas: dos zonas que no se pasan sin los tres. Nyra abre y lanza, Draek vence a los campeones y Malvek entierra trampas y vuela lo que estorba.
const TRIO = (x, y, d = EL) => [{ id: 'es', name: 'Draek', x, y, dir0: d, skill: 'chain', locked: ['Desviar', 'Duelo'] }, { id: 'la', name: 'Nyra', x: x - 1, y: y + 1, dir0: d, skill: 'dagger', aux: true }, { id: 'al', name: 'Malvek', x: x - 1.2, y: y - .8, dir0: d, skill: 'humo', skill2: 'trampa', aux: true }];
const TIERRA = (x, y) => (x * 3 + y) % 7 < 3 ? ['#665749', 1] : ['#5e544e', 1.02];
const Q4 = Math.PI / 2;
// ---------- Las galerías hondas ----------
const ZO4 = excava({
  w: 76, h: 38, tono: (x, y) => x < 14 ? ['#625a58', 1] : x > 54 ? ['#5c5a62', 1] : TIERRA(x, y),
  salas: [[2, 13, 10, 21], [16, 8, 31, 26], [18, 2, 28, 6], [14, 29, 31, 35], [35, 13, 51, 22], [55, 12, 65, 22]],
  pasos: [[11, 16, 12, 18], [14, 16, 15, 18], [22, 27, 24, 28], [33, 16, 34, 18], [37, 9, 38, 12], [37, 7, 50, 8], [49, 9, 50, 12], [53, 16, 54, 18]],
  puertas: [{ id: 'D', t: 'hoja', x0: 13, y0: 16, x1: 13, y1: 18 }, { id: 'A', t: 'hoja', x0: 22, y0: 7, x1: 24, y1: 7 }, { id: 'B', t: 'rastrillo', x0: 32, y0: 16, x1: 32, y1: 18, h: 4.6 }, { id: 'E', t: 'derrumbe', x0: 52, y0: 16, x1: 52, y1: 18, h: 4 }],
  libre: [[6, 17], [12.5, 17.5], [23.5, 9], [25.5, 4.4], [31, 17.5], [51.4, 17.5], [19, 11], [29.4, 11.4], [18.4, 23.4], [23.5, 32], [37.5, 13.5], [49.8, 13.5], [64, 17.5]],
  pilares: [[21, 15, 1], [24, 21, 1], [41, 16], [46, 20], [59, 15], [19, 32]], vias: [[16, 31, 17.5], [35, 51, 17.5], [55, 64, 17.5]], manchas: [[22, 24.4, 1.4, 'HO'], [38, 20, 1.2, 'SA'], [47, 14.6, 1.2, 'HO'], [24, 32.6, 1.5, 'SA'], [60, 20, 1.2, 'AG']],
  cajas: [[17, 14], [17, 15], [26, 13], [27, 13], [20, 24], [21, 24], [30, 24], [27, 32], [43, 21], [44, 21], [36, 20], [48, 15], [57, 20]],
  enseres: [
    ['galerias', 3, 4.8, 15.2, 0, 1.7, [[3, 14], [4, 14], [5, 14], [6, 14], [3, 15], [6, 15]], 0, 1], ['galerias', 0, 11.6, 17.5, Q4, 1.22, []], ['galerias', 0, 15.5, 17.5, Q4, 1.22, []], ['galerias', 0, 33.6, 17.5, Q4, 1.22, []], ['galerias', 0, 54, 17.5, Q4, 1.22, []], ['galerias', 0, 37.9, 10.6, 0, 1, []], ['galerias', 0, 50, 10.6, 0, 1, []],
    ['gemas', 5, 18.4, 8.7, 0, 1.2, [[17, 8], [18, 8], [19, 8]], 0, 1], ['galerias', 2, 20.4, 17.5, Q4, 1, [[19, 17], [20, 17]]], ['fundicion', 5, 17, 20.6, Q4, .95, [[16, 20], [16, 21]]], ['gemas', 6, 26.4, 24.8, .3, 1.05, [[26, 24]]], ['ingenios', 4, 29.6, 14.4, .6, 1, [[29, 14]]], ['galerias', 4, 28.5, 9, 0, 1, [[27, 8], [28, 8], [29, 8]], 0, 1],
    ['gemas', 6, 19.6, 3.6, .2, 1, [[19, 3]]], ['gemas', 6, 20.8, 3.5, -.2, .95, [[20, 3]]], ['alquimia', 4, 25.5, 3, 0, 1.2, [[24, 2], [25, 2], [26, 2]]], ['laboratorio', 5, 27.4, 4.6, .4, 1, [[27, 4]]],
    ['fundicion', 2, 29.6, 30.4, -.5, 1, [[29, 30]], 0, 1], ['ingenios', 0, 15.6, 30.6, 0, 1.1, [[15, 30]]], ['ingenios', 0, 30, 34, 0, 1.1, [[29, 33]]], ['huesos', 1, 17.2, 34, .6, 1, []], ['huesos', 0, 28.2, 34.2, 1.2, 1, []], ['esqueletos', 0, 25.6, 29.8, .4, 1, []],
    ['gemas', 5, 44.4, 13.6, 0, 1.4, [[43, 13], [44, 13], [45, 13]], 0, 1], ['gemas', 3, 36.4, 14.6, .5, 1.1, [[36, 14]]], ['galerias', 2, 44.4, 17.5, Q4, 1, [[43, 17], [44, 17]]], ['cantera', 3, 39.6, 21.8, .1, 1, [[38, 21], [39, 21], [40, 21]]], ['ingenios', 2, 50.6, 21.6, .4, 1, []], ['cantera', 4, 44, 7.4, .3, .8, []],
    ['gemas', 0, 62.4, 13.5, .3, 1.5, [[62, 13]], 0, 1], ['gemas', 4, 57, 13.4, .3, 1.3, [[56, 13], [57, 13]], 0, 1], ['galerias', 0, 64.4, 17.5, Q4, 1.3, []], ['esqueletos', 2, 58.4, 21.4, -.5, 1, []]],
  bajos: [[27, 20], [28, 20], [27, 21], [28, 21]],
  fuegos: [[9.4, 14.6], [9.4, 20.6], [16.8, 12.4], [25.4, 9.4], [30.6, 15.4], [30.6, 20.4], [17.4, 25.2], [25.6, 25.6], [20.4, 5.6], [21.4, 29.8], [16.4, 33.6], [35.8, 15.4], [40.6, 19.6], [47.4, 21.4], [50.6, 15.4], [56, 15.4], [64.4, 20.4]],
  luces: [[4.8, 17.4, 3, '#5a8cff', .5], [24, 14, 3, '#5a8cff', .4], [25.4, 4.6, 3, '#7a4cff', .8], [22.4, 32, 3.8, '#ff7a3c', .6], [44, 15.6, 3.2, '#7a4cff', .7], [44, 8, 2.8, '#5a8cff', .6], [61.6, 15.6, 3.4, '#5a8cff', .8], [57.4, 15.6, 2.8, '#7a4cff', .6]], brotes: .05, pinchos: .12, musgo: [[38, 8, 1], [46, 8, 1.1], [60.4, 20.6, 1.2]],
  // Vías, y el andamio de la arquera
  extra: async ({ T }) => { await T(k => { viaT(k, 16, 31.6, 17.5); viaT(k, 35, 51, 17.5); viaT(k, 55, 64, 17.5); }); await T(k => { for (const x of [27.1, 28.9]) for (const z of [20.1, 21.9]) { maderoT(k, [x, 0, z], [x, 2, z], .2); maderoT(k, [x, 2, z], [x, 2.9, z], .12, MIN.m2); } for (let x = 26.95, i = 0; x < 29; x += .35, i++) k.box(x, x + .33, 1.9, 2, 19.95, 22.05, i % 3 ? MIN.m : MIN.m2); maderoT(k, [27.1, .2, 21.95], [28.9, 1.8, 21.95], .12, MIN.m2); maderoT(k, [27.05, .2, 20.1], [27.05, 1.8, 21.9], .12, MIN.m2); for (const z of [20.1, 21.9]) maderoT(k, [27, 2.72, z], [29, 2.72, z], .09, MIN.m2); }); }
});
NIVELES.m4 = {
  n: 4, mundo: ZO4, libre: true, trio: 1, cura: 9, opacas: 'E', titulo: 'Las galerías hondas', ciudad: true, x0: 0, oscuro: [ZO4.w, ZO4.h], dentro: () => true, inicio: { malvek: true }, ojo: [15, 20], sigue: 'm5',
  meta: ['Nyra: abre la verja', 'Consigue pólvora para Malvek', 'Draek: vence al campeón y quítale el sello', 'Abre el rastrillo', 'Malvek: vuela el derrumbe', 'Seguid hacia las fraguas'],
  consejo: ['Acércate a la verja y toca el botón: Nyra se encarga.', 'El polvorín está al norte de la sala grande, tras otra cerradura. A la arquera del andamio solo llega la daga de Nyra.', 'Está en la cueva del sur. Ni la daga ni la sorpresa le hacen nada: tócalo con Draek y aguanta el duelo.', 'El rastrillo está al este de la sala grande.', 'Los tres del túnel van juntos. Lleva a Malvek, entierra una trampa en su camino y espera lejos. Luego, al derrumbe.', 'Al este.'],
  gana: 'Las galerías quedan atrás.', exit: { x0: 62.4, x1: 65, y0: 15.6, y1: 19.4 }, alt: () => 0,
  pasos: [{ ok: S => S.rejas.D, en: () => [12.6, 17.5, 1.4] }, { ok: S => S.polvora, en: S => S.rejas.A ? [25.5, 4.4, 1.2] : [23.5, 8.4, 1.4] }, { ok: S => S.sello, en: () => { const g = who('f4'); return [g.x, g.y, 2.2]; } }, { ok: S => S.rejas.B, en: () => [31.4, 17.5, 1.4] }, { ok: S => S.rejas.E, en: () => [51.4, 17.5, 1.4] }, { ok: () => false, en: () => [63.6, 17.5, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Nyra: «Dijiste que subía»', 'Malvek: «Y subió. Un buen rato»', 'Draek: «¿Dónde estamos?»', 'Malvek: «En las galerías hondas. Más abajo que nadie que haya vuelto»', 'Nyra: «Qué alivio que lo sepas»'] },
    { id: 'arquera', ok: S => S.rejas.D && jefe().x > 15.2 && who('f3').st !== 'dead', dice: 'Nyra: «Hay una arquera en el andamio. Esa es mía»' },
    { id: 'campeon', ok: () => { const g = who('f4'); return g.st !== 'dead' && jefe().y > 26.4 && jefe().y < 30 && dist(g, jefe()) > 2.6 && !S.guards.some(q => q.st === 'alert'); }, dial: ['Draek: «Ese lleva el sello del rastrillo»', 'Nyra: «Y una armadura que no atraviesa ni mi daga»', 'Draek: «Entonces me toca a mí»'] },
    { id: 'trio', ok: S => S.rejas.B && jefe().x > 32.6 && !S.guards.some(q => q.st === 'alert'), dial: ['Nyra: «Son tres. Y van pegados»', 'Malvek: «Mejor. Así gasto una sola»'] },
    { id: 'roca', ok: S => S.polvora && !S.rejas.E && jefe().x > 47 && !S.guards.some(q => q.st === 'alert'), dice: 'Malvek: «Un derrumbe. Nada que no arregle otro»' }],
  portada: [24, 16, -2, 36, 0, 1.1, 20], ratas: [[8.4, 19.4], [18.4, 19.4], [29.6, 25.4], [20.4, 33.6], [42, 8], [37, 19.4], [58.4, 19]], cucarachas: [[4.4, 19.4, 5], [25.4, 5.6, 5], [30.4, 32, 6], [45.4, 15.4, 5], [63, 20.6, 5]],
  cosas: [
    { id: 'verja', n: 'Verja de la galería', ico: 'baul', x: 12.5, y: 17.5, dir: EL, z: 1.4, reja: 'D', forzar: true, tarda: 1.4, dice: 'Nyra: «Abierta. Ni las gracias, por favor»' },
    { id: 'polvorin', n: 'Puerta del polvorín', ico: 'baul', x: 23.5, y: 8.5, dir: NL, z: 1.4, reja: 'A', forzar: true, tarda: 1.8, dice: 'Nyra: «Guardan bien los polvos. Buena señal»' },
    { id: 'polvora', n: 'Pólvora', x: 25.5, y: 4.4, dir: NL, z: 1.1, forzar: 'al', tarda: 1.5, tarea: 'Malvek escoge entre los frascos', da: 'polvora', dial: ['Malvek: «Azufre, salitre y carbón. Echaba de menos este olor»', 'Nyra: «¿Eso explota?»', 'Malvek: «Si lo pisan, sí. Procurad que no seáis vosotros»'] },
    { id: 'rastrillo', n: 'Rastrillo', ico: 'torno', x: 31.4, y: 17.5, dir: EL, z: 1.3, reja: 'B', pide: 'sello', no: 'Hace falta el sello del campeón' },
    { id: 'derrumbe', n: 'Volar el derrumbe', ico: 'barril', x: 51.4, y: 17.5, dir: EL, z: 1.2, reja: 'E', pide: 'polvora', no: 'Hace falta pólvora', forzar: 'al', tarda: 2.2, tarea: 'Malvek prepara la carga', mecha: 2.6, boom: [52.5, 17.5, 3], dice: 'Malvek: «¡Atrás!»', luego: 'Nyra: «Discreto. Como tú»' }],
  elfos: TRIO(7.4, 17.4), vecinos: [['z1', 18.4, 9.6, NL], ['z4', 46.6, 14.6, NL], ['z1', 42.4, 14.6, NL], ['z5', 30.4, 22.6, EL]],
  guardias: [
    { id: 'f1', kind: 'ln', name: 'La patrulla del almacén', wp: [{ x: 19, y: 11, look: [[SL, 1.8]] }, { x: 29.4, y: 11.4, look: [[SL, 1.8], [WL, 1.2]] }] },
    { id: 'f2', kind: 'ce', name: 'El guardia del sur', wp: [{ x: 18.4, y: 23.4, look: [[NL, 2]] }, { x: 28.6, y: 23.4, look: [[NL, 1.8], [WL, 1.4]] }] },
    { id: 'f3', kind: 'ar', name: 'La arquera del andamio', alt: 2, high: true, R: 9, wp: [{ x: 27.6, y: 20.6, look: [[WL, 2.8], [-2.4, 2], [WL, 2.4], [2.5, 1.8]] }] },
    { id: 'f4', kind: 'gd', name: 'El campeón de las galerías', sp: .7, duro: 4, llave: 'sello', conLlave: 'Tienes el sello del rastrillo', wp: [{ x: 23.5, y: 32.4, look: [[NL, 3], [WL, 1.8]] }, { x: 27, y: 31, look: [[WL, 2.4], [NL, 2]] }] },
    { id: 'f6', kind: 'ln', name: 'La patrulla del túnel', wp: [{ x: 48.6, y: 18.6, look: [[EL, 1.6]] }, { x: 38, y: 18.6, look: [[WL, 2]] }] }, { id: 'f7', kind: 'ce', name: 'La patrulla del túnel', wp: [{ x: 49.8, y: 19.2, look: [[EL, 1.6]] }, { x: 39.2, y: 19.2, look: [[WL, 2]] }] }, { id: 'f8', kind: 'sg', name: 'El sargento del túnel', wp: [{ x: 49.4, y: 18, look: [[EL, 1.6]] }, { x: 38.8, y: 18, look: [[WL, 2]] }] },
    { id: 'f9', kind: 'rc', name: 'El guardia del fondo', wp: [{ x: 58, y: 18.8, look: [[WL, 3], [NL, 2]] }] }, { id: 'f10', kind: 'ce', name: 'El centinela del fondo', wp: [{ x: 62, y: 16.4, look: [[WL, 2.4], [SL, 2]] }] }],
  mapa: ZO4.mapa()
};
// ---------- Las fraguas ----------
const ZO5 = excava({
  w: 78, h: 40, tono: (x, y) => x > 14 && x < 37 ? ((x + y * 3) % 5 < 2 ? ['#5e4f49', 1] : ['#574c4c', 1]) : x > 60 ? ['#565468', 1] : TIERRA(x, y),
  salas: [[2, 15, 9, 22], [15, 8, 36, 31], [42, 11, 59, 28], [45, 2, 55, 6], [45, 33, 55, 37]], grutas: [[66, 19.5, 3.4, 4.6]],
  pasos: [[10, 17, 12, 19], [14, 17, 14, 19], [38, 18, 41, 20], [49, 7, 51, 10], [49, 29, 51, 32], [61, 18, 64, 20]], canal: { x0: 26, y0: 8, x1: 28, y1: 31 },
  puertas: [{ id: 'D', t: 'hoja', x0: 13, y0: 17, x1: 13, y1: 19 }, { id: 'B', t: 'puente', x0: 26, y0: 18, x1: 28, y1: 20 }, { id: 'A', t: 'rastrillo', x0: 37, y0: 18, x1: 37, y1: 20, h: 4.6 }, { id: 'E', t: 'porton', x0: 60, y0: 18, x1: 60, y1: 20, h: 4 }],
  libre: [[6, 18.5], [12.5, 18.5], [25, 18.5], [24.5, 9.6], [24.5, 29.6], [30.6, 9.6], [30.6, 30], [36, 19.5], [59, 19.5], [30, 16.4], [18, 27], [18.6, 12.4], [34, 27]],
  pilares: [[19, 16, 1], [22, 25, 1], [33, 15, 1], [33, 24, 1], [47, 16, 1], [47, 24, 1], [54, 16, 1], [54, 24, 1]], manchas: [[20, 20, 1.6, 'HO', .42], [31, 21, 1.4, 'HO', .4], [51, 19.6, 1.8, 'SA'], [50, 5, 1.2, 'HO'], [50, 35, 1.2, 'HO']],
  cajas: [[16, 22], [16, 23], [24, 13], [24, 26], [30, 26], [35, 13], [35, 22], [43, 24], [43, 25], [57, 13], [57, 26], [46, 35], [54, 4], [45, 20]],
  enseres: [
    ['galerias', 0, 11.6, 18.5, Q4, 1.22, []], ['galerias', 0, 39.6, 19.5, Q4, 1.22, []], ['galerias', 0, 50.5, 9, 0, 1.22, []], ['galerias', 0, 50.5, 30.6, 0, 1.22, []], ['galerias', 2, 6, 21, Q4, 1, [[5, 20], [6, 20]]], ['gemas', 6, 3.8, 17, .3, 1, [[3, 16]]],
    ['fundicion', 0, 19.6, 9.6, 0, 1.6, [[17, 8], [18, 8], [19, 8], [20, 8], [21, 8], [18, 9], [19, 9], [20, 9]], 0, 1], ['fundicion', 0, 33, 9.6, 0, 1.6, [[31, 8], [32, 8], [33, 8], [34, 8], [32, 9], [33, 9]], 0, 1], ['fundicion', 1, 21, 13.2, .4, 1.1, [[20, 13], [21, 13]]], ['fundicion', 1, 21, 28.4, -.3, 1.1, [[20, 28], [21, 28]]], ['fundicion', 1, 31.4, 13.4, .2, 1.1, [[31, 13]]], ['fundicion', 5, 16, 26.6, Q4, .95, [[15, 26], [15, 27]]], ['ingenios', 1, 34.8, 30.6, Math.PI, 1.6, [[33, 30], [34, 30], [35, 30], [33, 31], [34, 31], [35, 31]], 0, 1], ['galerias', 4, 18.4, 31.2, 0, 1, [[17, 31], [18, 31], [19, 31]], 0, 1], ['gemas', 6, 23.4, 29.6, .3, 1, [[23, 29]]], ['armas', 0, 0, 0, 0, 0, []],
    ['fundicion', 2, 43.6, 13.4, .5, 1, [[43, 13]], 0, 1], ['ingenios', 0, 58, 16.6, 0, 1.1, [[58, 16]]], ['ingenios', 0, 58, 22.6, 0, 1.1, [[58, 22]]], ['cantera', 1, 44, 27, 1.2, 1, [[43, 27], [44, 27]], 0, 1], ['fundicion', 5, 47, 2.9, 0, .95, [[46, 2], [47, 2]]], ['fundicion', 5, 47, 36.9, Math.PI, .95, [[46, 36], [47, 36]]], ['esqueletos', 0, 56.4, 27, -.5, 1, []], ['gemas', 0, 67.4, 16.6, .3, 1.4, [[67, 16]], 0, 1]].filter(e => e[5]),
  fuegos: [[8.6, 16.6], [3.6, 21.4], [16.4, 14.6], [16.4, 29.4], [24.4, 16.4], [24.4, 22.4], [30.4, 22.6], [36, 16.6], [36, 22.4], [42.6, 17], [42.6, 22], [48.4, 12], [52.6, 12], [48.4, 27.4], [52.6, 27.4], [54, 5.4], [54, 34]],
  luces: [...[9.4, 12.6, 15.8, 19.4, 23, 26.4, 29.8].map(y => [27.5, y, 4.2, '#ff7a3c', 1]), [19.6, 11.6, 4.2, '#ff7a3c', .9], [33, 11.6, 4, '#ff7a3c', .8], [18.6, 20.4, 3, '#5a8cff', .35], [51, 19.6, 4, '#5a8cff', .5], [45, 14.6, 3, '#7a4cff', .4], [45, 25, 3, '#7a4cff', .4], [66, 19.4, 3.8, '#5a8cff', 1], [57.6, 19.5, 3, '#7a4cff', .5]], brotes: .03, pinchos: .1, musgo: [[66, 21.6, 1.2], [5, 19, 1]],
  extra: async ({ T }) => { await T(k => viaT(k, 2.4, 12.6, 18.5)); await T(k => { for (const z of [10.4, 13.6, 24.6, 28.4]) { const y = 5.4; for (const x of [25.2, 29.8]) maderoT(k, [x, 0, z], [x, y, z], .26, MIN.m2); maderoT(k, [24.8, y, z], [30.2, y, z], .28); } }); }
});
NIVELES.m5 = {
  n: 5, mundo: ZO5, libre: true, trio: 1, cura: 9, opacas: 'E', titulo: 'Las fraguas', ciudad: true, x0: 0, oscuro: [ZO5.w, ZO5.h], dentro: () => true, inicio: { malvek: true, polvora: true }, ojo: [15, 20], sigue: 'm6',
  meta: ['Nyra: abre la verja de las fraguas', 'Nyra: corta la cuerda del puente', 'Draek: vence al maestro de fragua', 'Abre el rastrillo', 'Malvek: vuela el portón', 'Entrad en las grutas'],
  consejo: ['Acércate a la verja y toca el botón.', 'La cuerda está al otro lado del metal fundido. Acércate al borde: Nyra la alcanza con su daga. El puente hará ruido al caer.', 'Está al otro lado del puente. Solo Draek puede con él; una trampa de Malvek lo ablanda.', 'Al este, pasado el metal.', 'Preparar la carga lleva tiempo y vendrán por el norte y por el sur. Entierra antes trampas en esos dos pasos.', 'Por la brecha.'],
  gana: 'Detrás del portón no hay mina.', exit: { x0: 65, x1: 69, y0: 17, y1: 22 }, alt: () => 0,
  pasos: [{ ok: S => S.rejas.D, en: () => [12.6, 18.5, 1.4] }, { ok: S => S.rejas.B, en: () => [30.3, 16.6, 1.6] }, { ok: S => S.llavin, en: () => { const g = who('w4'); return [g.x, g.y, 2.2]; } }, { ok: S => S.rejas.A, en: () => [36.4, 19.5, 1.4] }, { ok: S => S.rejas.E, en: () => [59, 19.5, 1.5] }, { ok: () => false, en: () => [66.4, 19.5, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Malvek: «Las fraguas. Aquí hacen las espadas de la Segunda Casa»', 'Draek: «¿Y detrás?»', 'Malvek: «Un portón. Lo cerraron hace cien años y nadie dice por qué»', 'Nyra: «Suena a que hay que abrirlo»'] },
    { id: 'puente', ok: S => S.rejas.D && !S.rejas.B && jefe().x > 20 && !S.guards.some(q => q.st === 'alert'), dice: 'Nyra: «El puente cuelga de una cuerda. Y yo tengo una daga»' },
    { id: 'maestro', ok: S => S.rejas.B && jefe().x > 27 && who('w4').st !== 'dead', dice: 'Draek: «El grande es mío»' },
    { id: 'porton', ok: S => S.rejas.A && !S.rejas.E && jefe().x > 42 && !S.guards.some(q => q.st === 'alert'), dial: ['Malvek: «Ahí está. Necesito tiempo para la carga»', 'Nyra: «Y ellos oirán los golpes. Vendrán por el norte y por el sur»', 'Malvek: «Entonces dejémosles algo que pisar»'] }],
  portada: [27, 19, -2, 38, 0, 1.1, 20], ratas: [[4.4, 19.6], [17, 24.6], [30.4, 28.6], [44, 16.4], [56, 25.6]], cucarachas: [[8, 21, 5], [23.4, 11, 5], [45.6, 26.4, 6], [53, 36, 5]],
  cosas: [
    { id: 'verja', n: 'Verja de las fraguas', ico: 'baul', x: 12.5, y: 18.5, dir: EL, z: 1.4, reja: 'D', forzar: true, tarda: 1.4, dice: 'Nyra: «Qué calor. Entrad vosotros primero»' },
    { id: 'cuerda', n: 'Cuerda del puente', ico: 'daga', x: 30.3, y: 16.6, dir: EL, z: 1.6, lejos: 7.5, desde: [24.6, 17.6], reja: 'B', forzar: 'la', ruido: 9, dice: 'Nyra: «Cuidado con los dedos»' },
    { id: 'rastrillo', n: 'Rastrillo', ico: 'torno', x: 36.4, y: 19.5, dir: EL, z: 1.3, reja: 'A', pide: 'llavin', no: 'La llave la lleva el maestro de fragua' },
    { id: 'porton', n: 'Volar el portón', ico: 'barril', x: 59.2, y: 19.5, dir: EL, z: 1.4, reja: 'E', forzar: 'al', tarda: 11, tarea: 'Malvek empieza a taladrar la piedra', jaleo: ['r1', 'r2', 'r3', 'r4', 'r5'], avisa: 'Han oído los golpes. ¡Vienen!', mecha: 3, boom: [60.5, 19.5, 3], dice: 'Malvek: «¡Ya está! ¡Atrás!»', luego: 'Malvek: «Cien años cerrado. A ver por qué»' }],
  elfos: TRIO(6.4, 18.4), vecinos: [['z1', 21.4, 12.4, SL], ['z4', 21.6, 27.6, SL], ['z5', 33.4, 13.4, WL], ['z1', 17, 27.4, WL]],
  guardias: [
    { id: 'w1', kind: 'sg', name: 'El capataz de las fraguas', wp: [{ x: 23.4, y: 11.4, look: [[WL, 2.4], [SL, 2.4]] }, { x: 18.4, y: 12.4, look: [[SL, 2]] }] },
    { id: 'w2', kind: 'ln', name: 'La patrulla del metal', wp: [{ x: 24.4, y: 28, look: [[NL, 1.8]] }, { x: 18, y: 27, look: [[NL, 1.8]] }, { x: 18.4, y: 21, look: [[EL, 1.6]] }] },
    { id: 'w3', kind: 'ce', name: 'El guardia del puente', wp: [{ x: 31, y: 28, look: [[NL, 2]] }, { x: 35, y: 26, look: [[WL, 2]] }] },
    { id: 'w4', kind: 'gd', name: 'El maestro de fragua', sp: .7, duro: 5, llave: 'llavin', conLlave: 'Tienes la llave del rastrillo', wp: [{ x: 33.4, y: 19.6, look: [[WL, 3.4], [NL, 2]] }, { x: 35, y: 17.4, look: [[WL, 2.4]] }] },
    { id: 'w5', kind: 'ce', name: 'El centinela del portón', wp: [{ x: 55.8, y: 19.4, look: [[WL, 3], [NL, 1.6], [WL, 2.4], [SL, 1.6]] }] }, { id: 'w6', kind: 'ln', name: 'La patrulla del portón', wp: [{ x: 50.4, y: 14, look: [[SL, 1.8]] }, { x: 50.4, y: 25, look: [[NL, 1.8]] }] },
    ...[['r1', 'ln', 48.6, 4.6], ['r2', 'ce', 52, 4.6], ['r3', 'ln', 48.6, 35], ['r4', 'ce', 52, 35], ['r5', 'sg', 50.4, 35.6]].map(([id, kind, x, y]) => ({ id, kind, name: 'El refuerzo', reserva: true, wp: [{ x, y, look: [[y < 20 ? SL : NL, 3]] }] }))],
  mapa: ZO5.mapa()
};
