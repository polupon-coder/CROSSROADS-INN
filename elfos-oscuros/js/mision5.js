// Las grutas bajo las minas: aquí no manda ninguna casa. Arañas, murciélagos que solo oyen, lagartos y, al fondo, la bestia de cristal.
const GRUTA = (x, y) => (x * 2 + y * 3) % 7 < 3 ? ['#565468', 1] : (x + y) % 5 < 2 ? ['#5a5160', 1] : ['#4e5062', 1.02];
const ZO6 = excava({
  w: 76, h: 46, tono: GRUTA, grutas: [[8, 24, 5.6, 5], [24, 13, 8.6, 7], [23, 35, 10.6, 6.4], [45, 23, 9, 9.4], [61, 23.5, 4.4, 5]],
  tubos: [[[12, 23], [16, 17], [19, 15], 3], [[8, 27], [10, 33], [15, 35], 3], [[31, 14.5], [39, 14.5], [42, 17], 3], [[32, 34], [38, 30], 3], [[53, 23.5], [58, 23.5], 3]],
  hoyos: [[23.5, 10.4, 4.4, 2.4, 'lago'], [45, 25.4, 3.6, 2.8, 'lago'], [20, 37.4, 3.6, 2, 'sima']],
  puertas: [{ id: 'D', t: 'tela', x0: 35, y0: 13, x1: 35, y1: 15, h: 3.9 }, { id: 'E', t: 'derrumbe', x0: 56, y0: 22, x1: 56, y1: 24, h: 4 }],
  libre: [[8, 24], [34, 14.5], [55, 23.5], [48, 17], [29, 15.6], [19, 14.6], [50, 27], [40, 22], [62, 23.5]], pilares: [[23, 17], [41, 19], [50, 20], [27, 33], [16, 33]],
  manchas: [[24, 16.6, 1.4, 'AG'], [28, 36, 1.5, 'SA'], [45, 29.4, 1.4, 'AG'], [9, 26, 1, 'AG']],
  enseres: [
    ['cantera', 0, 15.4, 17.4, .9, 1.2, []], ['gemas', 4, 18.4, 8.6, .4, 1.4, [[17, 8], [18, 8]], 0, 1], ['gemas', 0, 30, 10.4, -.3, 1.6, [[29, 9], [30, 9], [30, 10]], 0, 1], ['cantera', 4, 27.4, 18.6, .4, 1.1, [[27, 18]]], ['esqueletos', 0, 20.6, 17.4, .5, 1, []], ['huesos', 0, 31, 17, 1.2, 1, []], ['huesos', 3, 26.4, 7.2, .4, 1, []],
    ['cantera', 2, 14.4, 38, .4, 1.1, [[13, 37], [14, 37], [14, 38]], 0, 1], ['cantera', 4, 24, 30.4, 1.4, 1.2, [[23, 30], [24, 30]]], ['cantera', 1, 30.6, 38, 1.2, 1.1, [[30, 37], [30, 38], [31, 37]], 0, 1], ['huesos', 1, 25, 38.4, .5, 1.1, []], ['esqueletos', 2, 18.4, 32, -.5, 1, []], ['cantera', 6, 32.4, 31.6, -.5, 1, [[32, 31]]],
    ['gemas', 0, 38, 19.4, .3, 1.7, [[37, 19], [38, 19]], 0, 1], ['gemas', 5, 45.4, 14.8, 0, 1.5, [[44, 14], [45, 14], [46, 14]], 0, 1], ['cantera', 5, 51.6, 29.6, -.8, 1.1, [[51, 29], [52, 29]]], ['gemas', 3, 39.4, 28.6, .4, 1.3, [[39, 28]]], ['cantera', 4, 44.4, 31.4, .2, 1, [[44, 31]]], ['esqueletos', 0, 53.4, 25.6, -.6, 1, []], ['gemas', 4, 61, 19.4, .4, 1.5, [[60, 19], [61, 19]], 0, 1]],
  cajas: [], fuegos: [[4.6, 21.4], [11.4, 26.4]], luces: [[8, 24, 3.4, '#5a8cff', .5], [18.8, 10.4, 3.6, '#7a4cff', .9], [29, 11.6, 3.8, '#5a8cff', 1], [23.5, 14.6, 3.4, '#5a8cff', .6], [16, 35, 3, '#7a4cff', .5], [23, 34, 3.6, '#5a8cff', .5], [30, 34.6, 3, '#7a4cff', .5], [39.4, 20.4, 4, '#5a8cff', 1], [45.4, 17, 3.8, '#7a4cff', .9], [45, 29.4, 3.6, '#5a8cff', .7], [51, 23.4, 3.4, '#7a4cff', .5], [61, 22, 4, '#7a4cff', 1], [36.6, 14.5, 2.6, '#5a8cff', .5]],
  brotes: .1, pinchos: .3, musgo: [[7, 25.6, 1.2], [21, 14.6, 1.4], [27, 13.4, 1.3], [15.4, 35.4, 1.3], [29, 36.4, 1.4], [42.4, 28.4, 1.5], [49.4, 25.6, 1.3], [40.6, 23, 1.2], [62, 25.6, 1.3]],
  extra: async c => { await inestable(c, 'cristal', 49.4, 17.6, 1.5); await c.T(k => { for (const [x, z, a, w, h] of [[29.6, 18.4, .7, 2.6, 2.2], [17.4, 12, 1.3, 2.4, 2.4], [32.4, 12.6, 1.5, 2.2, 2.6], [21, 6.9, .1, 2.6, 2.2]]) k.at(x, 0, z, a, () => telaT(k, w, h, '#8a849e')); }, { mudo: 1 }); }
});
NIVELES.m6 = {
  n: 6, mundo: ZO6, libre: true, trio: 1, cura: 8, opacas: 'E', titulo: 'Las grutas', ciudad: true, x0: 0, oscuro: [ZO6.w, ZO6.h], dentro: () => true, inicio: { malvek: true, polvora: true }, ojo: [15, 20], sigue: 'm7',
  meta: ['Busca un paso entre las grutas', 'Malvek: vuela la roca del este', 'Seguid bajando'], consejo: ['Hay dos caminos: el nido de arañas, cerrado por una tela que Draek puede cortar, o la gruta de los murciélagos. No ven, pero oyen: usa el modo sigilo.', 'Los lagartos guardan la roca. Nyra puede reventar el cristal que late cuando pasen cerca; Malvek, enterrar una trampa.', 'Al este.'],
  gana: 'Las grutas siguen bajando.', exit: { x0: 61, x1: 65, y0: 21.4, y1: 26 }, alt: () => 0,
  pasos: [{ ok: () => jefe().x > 37.4 && jefe().x < 55, en: S => jefe().y > 29 ? [37, 31, 1, 1] : [34.4, 14.5, 1.6] }, { ok: S => S.rejas.E, en: () => [55, 23.5, 1.5] }, { ok: () => false, en: () => [63, 23.6, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Nyra: «Esto no lo ha picado nadie»', 'Malvek: «No. Esto ya estaba. Y tapado con un portón de tres palmos»', 'Draek: «Algo se mueve ahí abajo»', 'Malvek: «Arañas al norte. Al sur, murciélagos: ciegos como piedras, pero lo oyen todo»'] },
    { id: 'aranas', ok: () => jefe().x > 15 && jefe().y < 18.5 && !S.guards.some(q => q.st === 'alert'), dice: 'Nyra: «Qué patas. Procurad no hacer ruido»' },
    { id: 'murcielagos', ok: () => jefe().y > 30.4 && jefe().x < 15, dial: ['Nyra: «Duermen. Pasemos de puntillas»', 'Draek: «Modo sigilo. Ni una piedra»'] },
    { id: 'lagartos', ok: S => S.paso > 0 && !S.guards.some(q => q.st === 'alert'), dial: ['Malvek: «Ese cristal late. Un golpe y revienta»', 'Nyra: «Un golpe… ¿de daga, por ejemplo?»'] },
    { id: 'roca', ok: S => S.paso > 0 && !S.rejas.E && jefe().x > 52, dice: 'Malvek: «Aquí la roca es fina. Dejadme sitio»' }],
  portada: [30, 23, -1, 40, 0, 1.12, 22], ratas: [], cucarachas: [[6, 26, 6], [21, 16, 6], [28.4, 34, 6], [42.4, 21, 5], [48, 29.6, 6]],
  cosas: [
    { id: 'tela', n: 'Cortar la tela', ico: 'filo', x: 34.4, y: 14.5, dir: EL, z: 1.4, reja: 'D', forzar: 'es', gesto: 'tajo', tarda: 1.1, tarea: 'Draek corta la tela', dice: 'Draek: «Pegajosa»' },
    { id: 'cristal', n: 'Reventar el cristal', ico: 'daga', x: 49.4, y: 17.6, dir: NL, z: 1, lejos: 7.5, desde: [44, 19.4], forzar: 'la', estalla: 3, dice: 'Nyra: «Bonito. Y ruidoso»' },
    { id: 'derrumbe', n: 'Volar la roca', ico: 'barril', x: 55.2, y: 23.5, dir: EL, z: 1.2, reja: 'E', forzar: 'al', tarda: 2.4, tarea: 'Malvek prepara la carga', mecha: 2.6, boom: [56.5, 23.5, 3], dice: 'Malvek: «¡Atrás!»', luego: 'Draek: «Se oye algo. Muy abajo»' }],
  elfos: TRIO(6.6, 24), vecinos: [],
  guardias: [
    { id: 'a1', kind: 'ra', name: 'La araña del lago', wp: [{ x: 19, y: 14.6, look: [[SL, 1.8]] }, { x: 28.6, y: 15.4, look: [[SL, 1.6], [EL, 1.2]] }] }, { id: 'a2', kind: 'ra', name: 'La tejedora', wp: [{ x: 29.4, y: 13, look: [[WL, 2.6], [SL, 1.8]] }] }, { id: 'a3', kind: 'ra', name: 'La araña del norte', wp: [{ x: 26.4, y: 7.6, look: [[SL, 2.4]] }, { x: 29, y: 12, look: [[SL, 1.4]] }] },
    ...[[17, 34.6], [21, 32.6], [24.4, 35], [27.4, 36.4], [30.4, 33.6]].map(([x, y], i) => ({ id: 'b' + (i + 1), kind: 'mu', name: 'Un murciélago', wp: [{ x, y, look: [[SL, 3], [WL, 3]] }] })),
    { id: 'l1', kind: 'lg', name: 'El lagarto', wp: [{ x: 48.4, y: 19.4, look: [[WL, 2.6]] }, { x: 43.4, y: 18.4, look: [[SL, 1.6]] }] }, { id: 'l2', kind: 'lg', name: 'El lagarto viejo', wp: [{ x: 50.4, y: 18.8, look: [[SL, 2]] }, { x: 51, y: 26.6, look: [[WL, 2.4]] }] },
    { id: 'l3', kind: 'eb', name: 'El escarabajo acorazado', duro: 3, wp: [{ x: 53, y: 23.4, look: [[WL, 4], [NL, 1.6], [WL, 3], [SL, 1.6]] }] }, { id: 'l4', kind: 'co', name: 'La cobra', wp: [{ x: 41.4, y: 27, look: [[NL, 2.4], [WL, 2]] }] }],
  mapa: ZO6.mapa()
};
// ---------- El nido ----------
const ZO7 = excava({
  w: 78, h: 46, tono: (x, y) => x > 36 ? ((x + y) % 5 < 2 ? ['#5a5068', 1] : ['#514f66', 1]) : GRUTA(x, y), grutas: [[8, 23, 5.4, 5], [25, 23, 8.8, 8.4], [50, 23, 11, 13]],
  tubos: [[[12, 23.5], [17, 23.5], 3], [[33, 23.5], [40, 23.5], 3]], pasos: [[59, 22, 67, 24]], hoyos: [[24, 27.4, 3, 1.9, 'lago'], [50.5, 11.4, 4, 2.2, 'sima']],
  puertas: [{ id: 'A', t: 'cristal', x0: 36, y0: 22, x1: 36, y1: 24, h: 4 }, { id: 'E', t: 'derrumbe', x0: 63, y0: 22, x1: 63, y1: 24, h: 4 }],
  libre: [[7, 23.5], [35, 23.5], [33, 23.5], [52, 23], [44, 16], [44, 31], [56, 31], [57, 16], [62, 23.5], [65, 23.5], [42, 23.5]], pilares: [[21, 20], [30, 27], [46, 19, 1.1], [46, 29, 1.1], [55, 18, 1.1], [55, 28, 1.1]],
  manchas: [[25, 20, 1.6, 'AG'], [50, 23, 2, 'SA'], [46, 25.4, 1.4, 'SA'], [54, 24, 1.3, 'HO']],
  enseres: [
    ['huesos', 0, 5, 25.6, 1.2, 1, []], ['cantera', 4, 9.4, 19.6, .4, 1, [[9, 19]]], ['gemas', 4, 19.6, 17.6, .4, 1.5, [[19, 17], [20, 17], [19, 16]], 0, 1], ['gemas', 1, 30.4, 17.4, 1, 1.6, [[30, 17], [30, 16]]], ['esqueletos', 0, 22, 23.6, .5, 1, []], ['esqueletos', 2, 28.4, 20.4, -.5, 1, []], ['huesos', 1, 26.4, 30, .5, 1.1, []], ['cantera', 6, 31.6, 29.6, -.5, 1.1, [[31, 29]]],
    ['gemas', 0, 41.6, 15.6, .3, 1.8, [[41, 15], [41, 14]], 0, 1], ['gemas', 4, 58.6, 14, .4, 1.8, [[58, 13], [58, 14], [59, 14]], 0, 1], ['gemas', 5, 50, 35.4, Math.PI, 1.7, [[48, 35], [49, 35], [50, 35], [51, 35]], 0, 1], ['gemas', 3, 42, 31.6, .4, 1.5, [[41, 31]]], ['cantera', 2, 59.4, 31, .4, 1.2, [[58, 30], [59, 30], [59, 31]], 0, 1], ['huesos', 0, 48, 26, 1.2, 1.2, []], ['huesos', 3, 53, 20.4, .4, 1.1, []], ['esqueletos', 0, 57.4, 24.4, -.6, 1, []], ['huesos', 1, 47, 32.6, .5, 1.1, []]],
  fuegos: [], luces: [[8, 23, 3.6, '#5a8cff', .7], [20.6, 18.8, 3.8, '#7a4cff', 1], [29.6, 18.8, 3.6, '#7a4cff', .9], [25, 23.6, 3.8, '#5a8cff', .6], [31, 28.4, 3, '#5a8cff', .6], [35, 23.5, 3, '#a050ff', .8], [43, 17, 4.2, '#5a8cff', 1], [57.4, 16, 4.2, '#7a4cff', 1], [50, 33.4, 4.4, '#7a4cff', 1], [50, 23, 6, '#6a5cff', .6], [43.4, 30, 3.4, '#5a8cff', .7], [58, 28.4, 3.2, '#5a8cff', .6], [66, 23.5, 4, '#9ab4ff', 1.2]],
  brotes: .16, pinchos: .3, musgo: [[7, 25, 1.2], [22.4, 21, 1.4], [28, 25.6, 1.3], [52, 31, 1.5], [44, 25, 1.4], [57, 21, 1.4]],
  extra: async c => {
    for (const [id, x, y] of [['c1', 44, 15.4], ['c2', 57, 30.4], ['c3', 43.6, 29]]) await inestable(c, id, x, y, 1.6);
    // El nido: telas y huevos
    await c.T(k => { for (const [x, z, a, w, h] of [[18.4, 28.6, .9, 3, 2.6], [31.6, 21, 1.4, 2.8, 2.8], [23.4, 15.6, .1, 3.2, 2.6], [27.6, 31, 2.9, 3, 2.4], [14.6, 22, 1.5, 1.6, 2.4], [17.4, 20, 1.1, 2.6, 2.6]]) k.at(x, 0, z, a, () => telaT(k, w, h, '#8a849e')); for (const [x, z] of [[24.4, 17.4], [25.2, 17], [24.9, 17.9], [31.4, 24.8], [32, 25.3], [19.2, 27.6], [18.6, 27], [19.6, 27], [27.2, 30.2], [28, 30.6]]) { const r = k.r(.24, .4); k.lathe([[0, r * .7], [r * .5, r], [r * 1.2, r * .92], [r * 1.9, r * .5], [r * 2.15, .03]], 8, { x, z, c: '#4f4a60' }); k.shine(x, r, z, r * 2.6, '#8a7cff', .22); } }, { mudo: 1 });
  }
});
NIVELES.m7 = {
  n: 7, mundo: ZO7, libre: true, trio: 1, cura: 8, opacas: 'E', titulo: 'El nido', sigue: 'm8', ciudad: true, x0: 0, oscuro: [ZO7.w, ZO7.h], dentro: () => true, inicio: { malvek: true, polvora: true }, ojo: [15, 20],
  meta: ['Cruza el nido', 'Nyra: revienta los cristales del paso', 'Rompe la coraza de la bestia', 'Draek: acaba con ella', 'Hacia la luz'],
  consejo: ['Las arañas van en grupo. Las trampas y las explosiones pueden con varias a la vez.', 'Cierran el paso al este. La daga los alcanza de lejos.', 'Solo ceden las explosiones: tres. Atráela a un cristal que late y que Nyra lo reviente, o hazla pisar una trampa.', 'Sin coraza ya sangra. Es cosa de Draek.', 'Al este entra luz.'],
  gana: 'La bestia ha caído.', exit: { x0: 64.4, x1: 68, y0: 21.6, y1: 25.4 }, alt: () => 0,
  pasos: [{ ok: () => jefe().x > 29 || S.rejas.A, en: () => [32.6, 23.5, 1, 1] }, { ok: S => S.rejas.A, en: () => [36.4, 23.5, 1.6] }, { ok: () => !(who('rey').coraza > 0), en: () => { const g = who('rey'); return [g.x, g.y, 2.6, 1]; } }, { ok: S => S.rejas.E, en: () => { const g = who('rey'); return [g.x, g.y, 2.6]; } }, { ok: () => false, en: () => [65.6, 23.5, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Nyra: «Huesos. De elfo»', 'Malvek: «Y de cosas que se comían elfos»', 'Draek: «Entonces hay algo más grande»'] },
    { id: 'nido', ok: () => jefe().x > 15.4 && !S.guards.some(q => q.st === 'alert'), dice: 'Malvek: «Un nido. Si van juntas, mejor para mí»' },
    { id: 'paso', ok: S => S.paso === 1 && !S.guards.some(q => q.st === 'alert'), dice: 'Nyra: «Esos cristales laten. Puedo darles desde aquí»' },
    { id: 'rey', ok: S => S.rejas.A && jefe().x > 38.6 && who('rey').st !== 'dead', dial: ['Draek: «Ahí está»', 'Malvek: «Lleva una montaña encima. El acero no le hará nada»', 'Nyra: «¿Y tus polvos?»', 'Malvek: «Tres. Con tres se quedará desnuda»'] },
    { id: 'fin', ok: S => S.rejas.E, dial: ['Malvek: «Al caer ha abierto la roca»', 'Nyra: «Eso… ¿es luz?»', 'Draek: «Vamos a verlo»'] }],
  tick: () => { const g = who('rey'); if (g.st === 'dead' && !S.rejas.E) { if (!S.temblor) { S.temblor = S.t + 1.6; hooks.golpe?.(1); } else if (S.t > S.temblor) { S.rejas.E = true; FX.push({ k: 'boom', x: 63, y: 23.5, z: 0, r: 2.6 }); hooks.sound('boom'); hooks.golpe?.(1); } } },
  portada: [49, 23, -1, 38, 0, 1.12, 22], ratas: [], cucarachas: [[6, 25, 6], [22, 25, 7], [29.4, 23, 6], [47, 23, 6], [53, 32, 6]],
  cosas: [
    { id: 'paso', n: 'Reventar los cristales', ico: 'daga', x: 35.4, y: 23.5, dir: EL, z: 1.4, lejos: 7, desde: [31.6, 23.5], reja: 'A', forzar: 'la', estalla: 2.6, dice: 'Nyra: «Abierto»' },
    ...[['c1', 44, 15.4], ['c2', 57, 30.4], ['c3', 43.6, 29]].map(([id, x, y]) => ({ id, n: 'Reventar el cristal', ico: 'daga', x, y, dir: EL, z: 1, lejos: 9, desde: [50, 23], forzar: 'la', estalla: 3.4 }))],
  elfos: TRIO(6.4, 23.4), vecinos: [],
  guardias: [
    { id: 'n1', kind: 'ra', name: 'Una araña del nido', wp: [{ x: 20.4, y: 22.6, look: [[WL, 2.2], [SL, 1.4]] }, { x: 26, y: 20.4, look: [[SL, 1.6]] }] }, { id: 'n2', kind: 'ra', name: 'Una araña del nido', wp: [{ x: 21.4, y: 24, look: [[WL, 2.2], [SL, 1.4]] }, { x: 27, y: 21.8, look: [[SL, 1.6]] }] }, { id: 'n3', kind: 'ra', name: 'La guardiana', wp: [{ x: 30, y: 23.6, look: [[WL, 3], [NL, 1.6]] }] }, { id: 'n4', kind: 'ra', name: 'Una araña del nido', wp: [{ x: 28.6, y: 29.4, look: [[NL, 2.4], [WL, 1.6]] }, { x: 28.4, y: 25, look: [[WL, 1.6]] }] },
    { id: 'rey', kind: 'bs', name: 'La bestia de cristal', esc: 1.45, wp: [{ x: 52, y: 22.6, look: [[WL, 3], [SL, 1.6]] }, { x: 50, y: 27, look: [[WL, 2], [NL, 1.6]] }] }],
  mapa: ZO7.mapa()
};
