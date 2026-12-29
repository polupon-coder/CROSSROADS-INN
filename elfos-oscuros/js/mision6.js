// Las criptas de la Casa Vhalmor. Aquí se despierta Orzeth, el Nigromante, y Draek encuentra su propio nombre tallado en una tumba vacía.
const TRIO4 = (x, y, d = EL, o) => [...TRIO(x, y, d), { id: 'ni', name: 'Orzeth', x: x - 2, y: y + .3, dir0: d, skill: 'alza', aux: true, ...o }];
const CRIPTA = (x, y) => (x * 5 + y * 3) % 7 < 3 ? ['#565468', 1] : (x + y) % 5 < 2 ? ['#4f5064', 1] : ['#5a5262', .98];
// Muebles de piedra con sus casillas: sepulcros (tumbado y de pie), nichos contra la pared y centinelas de piedra
const sepH = (x, y, a = 0, e = 1) => ['cripta', a, x + .5, y, 0, e, [-1, 0, 1].flatMap(u => [[x + u, y - 1], [x + u, y]])], sepV = (x, y, a = 0, e = 1) => ['cripta', a, x, y + .5, Q4, e, [-1, 0, 1].flatMap(v => [[x - 1, y + v], [x, y + v]])];
const nic = (x, y, l) => { const c = [0, 1, 2, 3]; return l === 'N' ? ['cripta', 2, x + 2, y + .52, 0, 1.02, c.map(i => [x + i, y]), 0, 1] : l === 'S' ? ['cripta', 2, x + 2, y + .48, Math.PI, 1.02, c.map(i => [x + i, y]), 0, 1] : l === 'O' ? ['cripta', 2, x + .52, y + 2, Q4, 1.02, c.map(i => [x, y + i]), 0, 1] : ['cripta', 2, x + .48, y + 2, -Q4, 1.02, c.map(i => [x, y + i]), 0, 1]; };
const cent = (x, y, a, e = 1.25) => ['cripta', 3, x, y, a, e, [[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]], 0, e > 1.5 ? 1 : 1], yacente = (id, x, y, a = 0, n = 'Un muerto') => ({ id, kind: 'mt', name: n, yace: 1, wp: [{ x, y, look: [[a, 3], [a + 1.6, 3]] }] }), caidoM = (id, x, y, a = 0, k = 'rc') => ({ id, kind: k, name: 'Un saqueador muerto', difunto: 1, wp: [{ x, y, look: [[a, 3]] }] });
// Llama fría de la Casa Vhalmor: arde cuando alguien la prende
async function llamaCasa({ g, anima }, id, x, z, h = 1.62, s = 1) {
  const G = new THREE.Group(), M = ['#5a3ad0', '#8a6cff', '#b9a8ff'].map((c, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.3 - i * .085, 1), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: [.34, .42, .5][i], depthWrite: false, blending: THREE.AdditiveBlending })); m.scale.y = 2.3; G.add(m); return m; }), b = brillo('#7a5cff', .7, 5 * s), p = brillo('#6a5cff', .5, 6.5 * s); G.position.set(x, h, z); G.scale.setScalar(s); b.position.set(x, h + .3, z); p.position.set(x, .3, z); for (const q of [G, b, p]) { q.userData.dentro = 1; g.add(q); } let k = 0, t = x;
  anima.push(dt => { t += dt; k += ((id === 1 || who(id)?.hecho ? 1 : 0) - k) * Math.min(1, dt * 1.6); G.visible = b.visible = p.visible = k > .02 && claro(x, z) > .1; const f = 1 + .12 * Math.sin(t * 9) + .08 * Math.sin(t * 14.3); M.forEach((m, i) => { m.scale.set(k, 2.3 * k * (f + .1 * Math.sin(t * 11 + i * 2)), k); m.position.set(Math.sin(t * 5 + i) * .03, .28 * k + i * .02, Math.cos(t * 4.3 + i) * .03); m.rotation.y = t * (1 + i); }); b.material.opacity = .36 * k * f; p.material.opacity = .34 * k * f; });
}
const ZO8 = excava({
  w: 96, h: 57, tono: (x, y) => x < 15 ? GRUTA(x, y) : CRIPTA(x, y), losada: x => x > 14, mordisco: .06,
  grutas: [[7.4, 28, 5.6, 5.4]], tubos: [[[12, 28.5], [18, 28.5], 3]],
  salas: [[17, 19, 36, 38], [19, 3, 41, 14], [15, 43, 37, 53], [44, 15, 66, 41], [51, 3, 62, 9], [74, 13, 91, 33], [47, 46, 92, 53]],
  pasos: [[26, 15, 28, 18], [24, 39, 26, 42], [37, 27, 43, 29], [55, 10, 57, 14], [67, 27, 73, 29], [81, 34, 83, 45], [40, 48, 46, 50]],
  puertas: [{ id: 'D', t: 'rastrillo', x0: 40, y0: 27, x1: 40, y1: 29, h: 4.6 }, { id: 'A', t: 'derrumbe', x0: 55, y0: 12, x1: 57, y1: 12, h: 4 }, { id: 'B', t: 'losa', x0: 70, y0: 27, x1: 70, y1: 29, h: 4 }, { id: 'E', t: 'rastrillo', x0: 81, y0: 40, x1: 83, y1: 40, h: 4.6 }],
  hoyos: [[55.4, 28.4, 4.6, 3.5, 'sima'], [5, 31, 1.8, 1.2, 'lago']],
  pilares: [[22, 24], [32, 24], [22, 34], [32, 34], [26, 9], [35, 8], [21, 48], [31, 48], [49, 20], [62, 20], [49, 37], [62, 37], [79, 18], [87, 18], [79, 29], [87, 29], [56, 50], [68, 50], [79, 50]],
  libre: [[8, 28], [38, 6], [35, 50], [56.5, 14], [56.5, 11], [69, 28.5], [83, 24], [82.5, 38], [49, 49]],
  manchas: [[24, 30, 1.4, 'AG'], [33, 21, 1, 'SA'], [30, 12, 1.4, 'SA'], [20, 51, 1.6, 'AG'], [48, 25, 1.3, 'AG'], [63, 33, 1.3, 'SA'], [76, 24, 1.2, 'AG'], [62, 51, 1.6, 'AG'], [86, 48, 1.2, 'SA']],
  enseres: [
    // Osario
    sepH(26, 23), sepH(29, 33), sepV(19, 24), sepV(35, 33), sepH(26, 36), sepH(29, 22, 1), nic(18, 19, 'N'), nic(22, 19, 'N'), nic(30, 19, 'N'), nic(18, 38, 'S'), nic(28, 38, 'S'), nic(32, 38, 'S'), nic(17, 21, 'O'), nic(17, 31, 'O'), nic(36, 21, 'E'), nic(36, 32, 'E'), ['huesos', 5, 20.6, 36.4, .4, 1.1, []], ['huesos', 2, 34.6, 25.6, 1.2, 1, []], ['cripta', 4, 24.5, 30.4, .2, 1, []], ['cripta', 4, 31, 30.6, -.2, 1, []],
    // Campamento de los saqueadores
    nic(20, 3, 'N'), nic(25, 3, 'N'), nic(31, 3, 'N'), ['muelles', 4, 39.6, 5, -Q4, 1, [[39, 4], [39, 5]]], ['muebles', 1, 30.5, 7.4, .1, 1, [[29, 6], [30, 6], [31, 6], [29, 7], [30, 7], [31, 7]]], ['arsenal', 0, 22, 12.6, Math.PI, 1, [[21, 12], [22, 12]]], ['arsenal', 5, 36.6, 12.6, 2.9, 1, [[36, 12]]], ['muelles', 2, 33.4, 12.4, .3, 1, [[33, 12]]], sepV(21, 8, 1), ['muebles', 9, 38.6, 11.4, -1.2, 1, [[38, 11]]],
    // Cripta baja
    sepH(19, 46), sepH(26, 46), sepH(26, 51), sepV(34, 46), sepH(19, 51, 1), nic(16, 43, 'N'), nic(28, 43, 'N'), nic(33, 43, 'N'), nic(22, 53, 'S'), nic(29, 53, 'S'), nic(15, 46, 'O'), nic(37, 45, 'E'), ['huesos', 5, 17, 49.6, .4, 1.2, []], ['huesos', 0, 33.6, 51.6, .4, 1, []],
    // Nave de la Casa
    cent(48, 17, 0), cent(53, 17, 0), cent(60, 17, 0), cent(64, 17, 0), cent(48, 41, Math.PI), cent(53, 41, Math.PI), cent(59, 41, Math.PI), cent(64, 41, Math.PI), sepH(53, 22), sepH(58, 22), sepH(53, 35), sepH(58, 35), nic(44, 20, 'O'), nic(44, 32, 'O'), nic(44, 36, 'O'), nic(66, 20, 'E'), nic(66, 32, 'E'), nic(66, 36, 'E'),
    // Celda tapiada
    sepH(60, 6), nic(52, 3, 'N'), nic(57, 3, 'N'), ['santuario', 1, 52.6, 7.6, .4, 1, []], ['santuario', 0, 55, 8.4, 0, 1, []],
    // Cámara del heredero
    ['cripta', 1, 83, 24, 0, 1.4, [81, 82, 83, 84].flatMap(x => [[x, 23], [x, 24]])], ['cripta', 7, 83, 16.4, 0, 1, [81, 82, 83, 84].flatMap(x => [[x, 15], [x, 16], [x, 17]])], ['cripta', 4, 77, 14.6, 0, 1.3, [[76, 14], [77, 14]]], ['cripta', 4, 89, 14.6, 0, 1.3, [[88, 14], [89, 14]]], nic(91, 16, 'E'), nic(91, 21, 'E'), nic(91, 26, 'E'), nic(74, 15, 'O'), nic(74, 20, 'O'), cent(81, 33, Math.PI), cent(85, 33, Math.PI),
    // Galería de los siervos
    nic(48, 46, 'N'), nic(53, 46, 'N'), nic(60, 46, 'N'), nic(65, 46, 'N'), nic(72, 46, 'N'), nic(86, 46, 'N'), nic(51, 53, 'S'), nic(58, 53, 'S'), nic(63, 53, 'S'), nic(71, 53, 'S'), nic(76, 53, 'S'), nic(84, 53, 'S'), sepV(62, 49), sepV(74, 50), sepH(88, 50), ['muelles', 2, 90.4, 48.4, .3, 1, [[90, 48]]], ['arsenal', 0, 82, 52.6, Math.PI, 1, [[81, 52], [82, 52]]]],
  fuegos: [[23.4, 6.6], [35.6, 11], [51, 52], [86, 52]], luces: [[7.4, 27, 3.6, '#5a8cff', .7], [15, 28.5, 2.4, '#5a8cff', .4], [27, 28.4, 4.4, '#5a8cff', .7], [19.6, 21.4, 3.2, '#7a4cff', .7], [34, 36, 3.4, '#5a8cff', .7], [33.6, 21.4, 3, '#5a8cff', .5], [20, 48.4, 3.6, '#5a8cff', .8], [27, 48.8, 3.6, '#7a4cff', .7], [34.6, 50, 3, '#5a8cff', .7], [47.4, 24, 3.8, '#5a8cff', .8], [55.4, 20, 3.8, '#7a4cff', .8], [63.4, 26, 3.6, '#5a8cff', .7], [55.4, 37.6, 4, '#5a8cff', .8], [56.6, 6, 3.6, '#7a4cff', 1], [83, 20.4, 4.6, '#7a4cff', 1.1], [77, 26, 3.4, '#5a8cff', .7], [88.6, 25, 3.2, '#5a8cff', .7], [82.5, 38, 2.6, '#5a8cff', .5], [59, 49, 3.6, '#5a8cff', .7], [71, 49, 3.6, '#7a4cff', .6], [43, 49.5, 3, '#8fa8ff', 1]],
  brotes: .01, pinchos: .04, musgo: [[7, 25, 1.3], [16, 27, 1], [20, 44.6, 1.2], [46, 39, 1.2], [76, 32, 1.2]], charcos: undefined,
  extra: async c => { await llamaCasa(c, 1, 81.8, 16.4, 1.3, .3); await llamaCasa(c, 1, 84.2, 16.4, 1.3, .3); await c.T(k => { for (const [x, z, a, w, h] of [[23.8, 21, .7, 2.4, 2.4], [35, 30.6, 1.5, 2.2, 2.4], [16.6, 45.6, .8, 2.4, 2.4], [35.8, 52, 2.4, 2.2, 2.2], [45.6, 39.4, 2.4, 2.4, 2.4], [90, 31.6, 2.3, 2.4, 2.4], [61.4, 8, 2.3, 1.8, 2.2]]) k.at(x, 0, z, a, () => telaT(k, w, h, '#7f7992')); }, { mudo: 1 }); }
});
NIVELES.m8 = {
  n: 8, mundo: ZO8, libre: true, trio: 1, cura: 8, opacas: 'AB', titulo: 'Las criptas', ciudad: true, x0: 0, oscuro: [ZO8.w, ZO8.h], dentro: () => true, inicio: { malvek: true, polvora: true }, ojo: [15, 20], sigue: 'm9',
  meta: ['Busca la manivela del torno', 'Levanta el rastrillo de la nave', 'Malvek: abre la pared tapiada', 'Libera a quien está dentro', 'Un muerto debe abrir la losa', 'Busca la tumba del heredero', 'Orzeth: escucha a los muertos', 'Sigue la galería'],
  consejo: ['Los muertos del osario no ven, pero oyen. Cruza en modo sigilo. La manivela está en la cripta baja, al sur.', 'El torno está al norte, en el campamento de los saqueadores.', 'Al norte de la nave hay una pared levantada con prisas. La explosión la oirá todo el mundo.', 'Acércate y toca la mano.', 'Elige a Orzeth, pulsa su habilidad y toca un cuerpo cercano a la losa.', 'En el centro de la cámara.', 'Ante el altar.', 'Al sur, y luego al oeste.'],
  gana: 'Los muertos han hablado.', exit: { x0: 41, x1: 45, y0: 47.4, y1: 51.4 }, alt: () => 0,
  pasos: [{ ok: S => S.manivela, en: () => jefe().x < 15 ? [16, 28.5, 1, 1] : [34.4, 50.4, .8] }, { ok: S => S.rejas.D, en: () => [38.3, 5.6, 1.1] }, { ok: S => S.rejas.A, en: () => [56.5, 14.4, 1.5] }, { ok: S => S.con_ni, en: () => [55.4, 5.6, 2] }, { ok: S => S.rejas.B, en: () => [69, 28.5, 1.8] }, { ok: () => who('lapida').hecho, en: () => [83, 26, 1.2] }, { ok: S => S.rejas.E, en: () => [83, 18.8, 1.3] }, { ok: () => false, en: () => [43, 49.5, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Nyra: «Esto ya no es una cueva. Son sillares»', 'Malvek: «Criptas. De las viejas»', 'Draek: «¿De quién?»', 'Malvek: «De una Casa que ya no existe»'] },
    { id: 'osario', ok: () => jefe().x > 16.4 && !S.guards.some(q => q.st === 'alert'), dial: ['Nyra: «¿Soy yo, o esos respiran?»', 'Malvek: «No respiran. Escuchan. De puntillas»'] },
    { id: 'saqueo', ok: () => jefe().y < 17 && jefe().x < 42 && !S.guards.some(q => q.st === 'alert'), dial: ['Nyra: «Segunda Casa. Han venido a desvalijar tumbas»', 'Draek: «Y nosotros a pasar»'] },
    { id: 'baja', ok: () => jefe().y > 41.6 && jefe().x < 38, dice: 'Malvek: «Esos dos bajaron a por algo. Y aquí siguen»' },
    { id: 'nave', ok: S => S.rejas.D && jefe().x > 43, dial: ['Draek: «Una estrella partida por una espada. La he visto antes»', 'Malvek: «Se ve en muchas tumbas»', 'Nyra: «Mientes fatal, viejo»'] },
    { id: 'tapia', ok: S => S.rejas.D && !S.rejas.A && jefe().y < 19 && jefe().x > 50 && jefe().x < 62, dial: ['Una voz: «¿Hay alguien vivo? Por variar»', 'Nyra: «Ahí detrás hay gente»', 'Malvek: «Apartaos. Esto va a sonar»'] },
    { id: 'losa', ok: S => S.con_ni && !S.rejas.B && jefe().x > 64, dial: ['Orzeth: «Esta puerta solo obedece a los muertos»', 'Nyra: «Qué práctico»', 'Orzeth: «Buscadme un cuerpo. Yo lo convenzo»'] },
    { id: 'camara', ok: S => S.rejas.B && jefe().x > 74, dice: 'Orzeth: «La cámara del heredero. Mira tú, muchacho»' },
    { id: 'galeria', ok: S => S.rejas.E && jefe().y > 43 && jefe().x > 46, dice: 'Orzeth: «La galería de los siervos. Al fondo empieza el panteón»' }],
  portada: [56, 28, -1, 42, 0, 1.12, 22], ratas: [[20.6, 28.4], [30, 46.4], [66, 51]], cucarachas: [[8, 25.4, 5], [21, 30, 6], [24, 49, 6], [46.4, 30, 5], [77, 21.6, 5]],
  cosas: [
    { id: 'manivela', n: 'Coger la manivela', ico: 'torno', x: 34.4, y: 50.4, dir: EL, z: .8, da: 'manivela', dice: 'Draek: «Pesa. Será la del torno»' },
    { id: 'torno', n: 'Levantar el rastrillo', ico: 'torno', x: 38.3, y: 5.6, dir: EL, z: 1.1, reja: 'D', pide: 'manivela', no: 'Al torno le falta la manivela', dice: 'El rastrillo de la nave se levanta' },
    { id: 'tapia', n: 'Volar la pared', ico: 'barril', x: 56.5, y: 14.4, dir: NL, z: 1.3, reja: 'A', forzar: 'al', tarda: 2.6, tarea: 'Malvek prepara la carga', mecha: 2.8, boom: [56.5, 12.5, 3], dice: 'Malvek: «¡Atrás!»', luego: 'Una voz: «¡Con cuidado, que soy lo único que se mueve aquí!»' },
    { id: 'orzeth', n: 'Ayudar a salir', ico: 'voz', x: 55.4, y: 6.6, dir: NL, z: 1.4, libera: 'ni', dial: ['Orzeth: «Ah. Aire. Y pólvora»', 'Nyra: «¿Quién te ha encerrado aquí?»', 'Orzeth: «La Segunda Casa. Yo guardo a los muertos de la Casa Vhalmor. Y los muertos lo cuentan todo»', 'Orzeth: «Muchacho… esa cara la tengo yo tallada en piedra»', 'Draek: «¿Dónde?»', 'Orzeth: «Tras la losa del este. Dadme un cuerpo y nos abrirá»'] },
    { id: 'losa', n: 'Abrir la losa', ico: 'fuerza', x: 68.7, y: 28.5, dir: EL, z: 1.6, reja: 'B', muerto: 1, suena: 'losa', dice: 'Orzeth: «Gracias, amigo. Ya puedes descansar»' },
    { id: 'lapida', n: 'Leer la tumba', ico: 'fuerza', x: 83, y: 26, dir: NL, z: 1.1, dial: ['Draek: «“Draek. Heredero de la Casa Vhalmor”»', 'Nyra: «Es tu nombre»', 'Draek: «Está vacía»', 'Orzeth: «La tallaron la misma noche. Faltaba un cuerpo»', 'Draek: «Malvek, ¿tú sabías algo?»', 'Malvek: «Yo conozco los caminos, muchacho. De príncipes no me cuentan nada»'] },
    { id: 'muertos', n: 'Escuchar a los muertos', ico: 'voz', x: 83, y: 18.8, dir: NL, z: 1.3, forzar: 'ni', pide: 'visto', no: 'Orzeth: «Primero, que Draek mire su tumba»', tarda: 3, tarea: 'Orzeth escucha', reja: 'E', dial: ['Orzeth: «Chss. Hablan todos a la vez»', 'Orzeth: «Fue la Segunda Casa. Una sola noche. Alguien les abrió la puerta desde dentro»', 'Draek: «¿Quién?»', 'Orzeth: «No lo dicen. Les da miedo»', 'Orzeth: «Hay otros dos, que no son de aquí. Contrabandistas. Los colgó la Casa Vhalmor. Preguntan por su hija. Por Nyra»', 'Draek: «Nyra…»', 'Nyra: «Ahora no. Andando»'] }],
  tick: () => { if (who('lapida').hecho) S.visto = true; },
  elfos: TRIO4(6.6, 27.6, EL, { x: 54, y: 5.6, dir0: SL, cap: true }), vecinos: [],
  guardias: [
    yacente('z1', 24.4, 26.4, 1), yacente('z2', 30.4, 26, 2.4), yacente('z3', 27.6, 30.8, -1), yacente('z4', 34.6, 29.8, 2), yacente('z5', 21, 31.4, .4),
    { id: 's1', kind: 'rc', name: 'Un saqueador', wp: [{ x: 27.6, y: 11.6, look: [[SL, 2.6], [WL, 1.6]] }] }, { id: 's2', kind: 'ce', name: 'El vigilante del campamento', wp: [{ x: 32.6, y: 10, look: [[WL, 2], [SL, 1.6]] }, { x: 24, y: 9.6, look: [[EL, 1.8], [SL, 1.4]] }] }, { id: 's3', kind: 'sg', name: 'El sargento saqueador', wp: [{ x: 33.4, y: 6.6, look: [[SL, 2.4], [EL, 1.6]] }, { x: 37.4, y: 9.4, look: [[WL, 2], [NL, 1.4]] }] },
    yacente('z6', 23.4, 48.6, .3), yacente('z7', 28.6, 48.4, 2), yacente('z8', 33.4, 48, -1.4), yacente('z9', 24, 44.8, 1), caidoM('d1', 25.4, 43.6, 1.2), caidoM('d2', 32.6, 50.8, .2, 'ce'),
    { id: 'c1', kind: 'ln', name: 'La patrulla de la nave', wp: [{ x: 47.4, y: 23.6, look: [[SL, 2], [EL, 1.4]] }, { x: 58.6, y: 24, look: [[SL, 1.8], [WL, 1.4]] }] }, { id: 'c2', kind: 'ce', name: 'La patrulla de la nave', wp: [{ x: 58.4, y: 33, look: [[NL, 2], [WL, 1.4]] }, { x: 47.6, y: 33, look: [[NL, 1.8], [EL, 1.4]] }] },
    { id: 'c3', kind: 'gd', name: 'El campeón de los saqueadores', sp: .7, duro: 4, wp: [{ x: 65, y: 28.4, look: [[WL, 3.4], [NL, 1.8], [WL, 2.6], [SL, 1.8]] }] }, { id: 'c4', kind: 'rc', name: 'El que pica la pared', wp: [{ x: 57, y: 17, look: [[NL, 4], [SL, 1.8]] }] }, caidoM('d3', 65, 34.8, 2),
    { id: 'h1', kind: 'ce', name: 'El guardia de la cámara', wp: [{ x: 77, y: 27.4, look: [[EL, 2], [NL, 1.8]] }, { x: 77, y: 18, look: [[EL, 2], [SL, 1.6]] }] }, { id: 'h2', kind: 'ln', name: 'La lancera de la cámara', wp: [{ x: 89, y: 20, look: [[WL, 2.2], [SL, 1.6]] }, { x: 88.6, y: 31, look: [[WL, 2.2]] }] }, yacente('za', 80.4, 20.6, 1), yacente('zb', 86, 26.6, 2.6),
    { id: 'g1', kind: 'ce', name: 'El centinela de la galería', wp: [{ x: 85, y: 48.4, look: [[WL, 2.4], [NL, 1.6]] }, { x: 77, y: 48.4, look: [[WL, 2], [EL, 1.6]] }] }, { id: 'g2', kind: 'ln', name: 'La patrulla de la galería', wp: [{ x: 71, y: 48, look: [[EL, 1.8]] }, { x: 58.6, y: 48, look: [[EL, 1.8], [WL, 1.4]] }] }, { id: 'g3', kind: 'rc', name: 'La patrulla de la galería', wp: [{ x: 58.6, y: 51.8, look: [[EL, 1.8]] }, { x: 71, y: 51.8, look: [[WL, 1.6]] }] }, { id: 'g4', kind: 'sg', name: 'El sargento de la galería', wp: [{ x: 50.4, y: 49.6, look: [[EL, 3], [SL, 1.6], [EL, 2.4], [NL, 1.6]] }] }, caidoM('d4', 66, 48.6, 1.6)],
  mapa: ZO8.mapa()
};
// ---------- El panteón ----------
const ROTONDA = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = (i + .5) * Math.PI / 4; return [Math.round(48.5 + Math.cos(a) * 9.6), Math.round(29.6 + Math.sin(a) * 9.2), 1.15]; });
const ZO9 = excava({
  w: 98, h: 60, tono: CRIPTA, losada: () => true, mordisco: .06, grutas: [[48.5, 29.5, 18.4, 17.4]],
  salas: [[3, 23, 15, 36], [33, 3, 64, 9], [31, 50, 67, 57], [74, 16, 94, 43], [79, 50, 91, 57]],
  pasos: [[16, 28, 33, 30], [47, 10, 49, 16], [47, 43, 49, 49], [63, 28, 73, 30], [84, 44, 86, 49]],
  puertas: [{ id: 'B', t: 'losa', x0: 47, y0: 48, x1: 49, y1: 48, h: 4 }, { id: 'A', t: 'derrumbe', x0: 70, y0: 28, x1: 70, y1: 30, h: 4 }, { id: 'E', t: 'losa', x0: 84, y0: 46, x1: 86, y1: 46, h: 4 }],
  hoyos: [[55.4, 6.5, 2.8, 6, 'sima']], pilares: [...ROTONDA, [38, 53], [58, 53], [79, 23], [88, 23], [79, 36], [88, 36]],
  libre: [[6, 29], [51, 6.5], [62, 6.5], [64, 53.5], [48.5, 46], [68.6, 29.5], [71.5, 29.5], [91, 29.5], [85.5, 53], [48.5, 32]],
  manchas: [[10, 31, 1.4, 'AG'], [40, 26, 1.6, 'AG'], [57, 35, 1.6, 'SA'], [38, 6, 1.2, 'AG'], [52, 54, 1.6, 'AG'], [82, 30, 1.6, 'SA'], [88, 40, 1.3, 'HO']],
  enseres: [
    nic(4, 23, 'N'), nic(10, 23, 'N'), nic(4, 36, 'S'), nic(10, 36, 'S'), nic(3, 24, 'O'), nic(3, 32, 'O'), cent(14, 26, Q4, 1.35), cent(14, 34, Q4, 1.35), sepV(9, 26), sepV(9, 33),
    // Rotonda: el sello en el centro y la guardia de piedra alrededor
    ['cripta', 7, 48.5, 29.5, 0, 1.15, [46, 47, 48, 49, 50].flatMap(x => [[x, 28], [x, 29], [x, 30]])], cent(37, 23, .95, 1.6), cent(37, 37, 2.2, 1.6), cent(60, 23, -.95, 1.6), cent(60, 37, -2.2, 1.6), cent(43, 17, .4, 1.6), cent(54, 17, -.4, 1.6), cent(43, 43, 2.75, 1.6), cent(54, 43, -2.75, 1.6), sepH(44, 26), sepH(52, 26), sepH(44, 34), sepH(52, 34),
    // Galería del norte
    nic(34, 3, 'N'), nic(39, 3, 'N'), nic(44, 3, 'N'), nic(59, 3, 'N'), nic(34, 9, 'S'), nic(39, 9, 'S'), sepH(42, 6), sepH(36, 6), ['cripta', 5, 62, 6.5, 0, 1.1, [[61, 6], [62, 6]]],
    // Cripta de los caídos
    nic(32, 50, 'N'), nic(37, 50, 'N'), nic(53, 50, 'N'), nic(59, 50, 'N'), nic(34, 57, 'S'), nic(40, 57, 'S'), nic(48, 57, 'S'), nic(55, 57, 'S'), nic(61, 57, 'S'), nic(31, 52, 'O'), sepH(43, 54), sepH(50, 54, 1), sepV(55, 53), sepV(61, 54), ['cripta', 5, 65.5, 53.5, 0, 1.1, [[65, 53]]], ['huesos', 5, 34, 55, .5, 1.2, []], ['huesos', 5, 46, 56, 1.5, 1, []],
    // Sala de los señores
    nic(76, 16, 'N'), nic(82, 16, 'N'), nic(88, 16, 'N'), nic(76, 43, 'S'), nic(89, 43, 'S'), nic(94, 18, 'E'), nic(94, 38, 'E'), nic(74, 18, 'O'), nic(74, 34, 'O'), sepV(84, 22), sepV(84, 38), sepH(80, 33), sepH(80, 26, 1), cent(93, 26, -Q4, 1.4), cent(93, 34, -Q4, 1.4), ['cripta', 5, 92.5, 29.5, 0, 1.1, [[92, 29]]], ['muelles', 2, 76.6, 41, .3, 1, [[76, 40], [76, 41]]], ['arsenal', 0, 91, 17.6, 0, 1, [[90, 17], [91, 17]]], ['muelles', 0, 77.6, 19, .3, 1, [[77, 18], [77, 19]]],
    nic(80, 57, 'S'), nic(86, 57, 'S'), cent(81, 52, .4, 1.3), cent(90, 52, -.4, 1.3)],
  fuegos: [[82, 19.4], [87, 41]], luces: [[9, 29.5, 4, '#5a8cff', .8], [22, 29.5, 3, '#5a8cff', .5], [36.6, 29.5, 4.2, '#5a8cff', .8], [48.5, 20.4, 4.6, '#7a4cff', .8], [60.6, 29.5, 4.2, '#5a8cff', .8], [48.5, 39, 4.6, '#5a8cff', .8], [48.5, 29.5, 5.4, '#6a5cff', .7], [39.4, 6.5, 3.6, '#5a8cff', .8], [49.6, 6.5, 3.4, '#5a8cff', .7], [61.4, 6.5, 3.2, '#7a4cff', .6], [36, 53.4, 3.6, '#5a8cff', .7], [47.6, 53, 3.8, '#5a8cff', .7], [58, 55.4, 3.2, '#7a4cff', .6], [64, 53.5, 3, '#7a4cff', .6], [77, 29.5, 3.8, '#5a8cff', .7], [84, 30, 4.4, '#7a4cff', .7], [91, 29.5, 3.4, '#5a8cff', .7], [85.5, 48, 2.6, '#5a8cff', .5], [85.5, 54, 4, '#9ab4ff', 1.1]],
  brotes: .01, pinchos: .03, musgo: [[5, 34.6, 1.2], [36, 33, 1.4], [59, 41, 1.3], [33, 55.6, 1.2], [76, 31, 1.2]],
  extra: async c => {
    await llamaCasa(c, 'll1', 62, 6.5, 1.75); await llamaCasa(c, 'll2', 65.5, 53.5, 1.75); await llamaCasa(c, 'll3', 92.5, 29.5, 1.75); await llamaCasa(c, 'sello', 48.5, 29.5, 1.3, 1.3);
    await c.T(k => { for (const [x, z, a, w, h] of [[14.4, 24, .8, 2, 2.4], [34, 8, 2.4, 2, 2.4], [32.6, 51.4, .8, 2.4, 2.4], [66, 56, 2.3, 2.2, 2.2], [75.4, 42, 2.3, 2.2, 2.4]]) k.at(x, 0, z, a, () => telaT(k, w, h, '#7f7992')); }, { mudo: 1 });
  }
});
const TRES = ['ll1', 'll2', 'll3'], llamas_ = () => TRES.filter(i => who(i).hecho).length;
NIVELES.m9 = {
  n: 9, mundo: ZO9, libre: true, trio: 1, cura: 8, opacas: 'ABE', titulo: 'El panteón', ciudad: true, x0: 0, oscuro: [ZO9.w, ZO9.h], dentro: () => true, inicio: { malvek: true, polvora: true, con_ni: true }, ojo: [16, 21], sigue: 'm10',
  meta: ['Enciende las tres llamas de la Casa', 'Draek: toca el sello', 'Acabad con el capitán y los suyos', 'Salid por la losa del heredero'],
  consejo: ['El guardián de piedra no puede morir: evítalo y escóndete tras los pilares. Norte: la daga de Nyra alcanza al otro lado de la sima. Sur: la losa pide un muerto. Este: Malvek puede volar la roca.', 'En el centro de la rotonda.', 'El guardián pelea de vuestro lado. Dejadle sitio.', 'Al fondo de la sala del este, hacia el sur.'],
  gana: 'El heredero ha salido de su tumba.', exit: { x0: 82, x1: 89, y0: 53, y1: 56.4 }, alt: () => 0,
  pasos: [{ ok: () => llamas_() === 3, en: () => { const L = [['ll1', 49.6, 7], ['ll2', 48.5, S.rejas.B ? 51 : 46.6], ['ll3', S.rejas.A ? 91 : 68.6, 29.5]].filter(q => !who(q[0]).hecho).sort((a, b) => Math.hypot(a[1] - jefe().x, a[2] - jefe().y) - Math.hypot(b[1] - jefe().x, b[2] - jefe().y))[0]; return L && [L[1], L[2], 1.6]; } }, { ok: () => who('sello').hecho, en: () => [48.5, 32, 1.4] }, { ok: S => S.rejas.E, en: () => [who('jj').x, who('jj').y, 2.4] }, { ok: () => false, en: () => [85.5, 54.6, .3] }],
  avisos: [
    { id: 'llega', ok: S => S.t > 1.4, dial: ['Draek: «Nyra. No recuerdo haber sido ese»', 'Nyra: «Ya. Pues procura no volver a serlo»', 'Orzeth: «El panteón. Tres llamas y la sangre del heredero: así se abre»', 'Malvek: «¿Y eso que anda ahí dentro?»', 'Orzeth: «El guardián. De piedra. No lo miréis mucho»'] },
    { id: 'guardian', ok: () => jefe().x > 29 && !S.guards.some(q => q.st === 'alert'), dice: 'Nyra: «Es enorme. De pilar en pilar, y calladitos»' },
    { id: 'norte', ok: () => jefe().y < 12 && !who('ll1').hecho, dice: 'Nyra: «La llama está al otro lado. Me basta con una daga y una chispa»' },
    { id: 'sur', ok: () => jefe().y > 43.6 && jefe().x < 52 && !S.rejas.B, dice: 'Orzeth: «Otra puerta de las mías. Buscadme un cuerpo»' },
    { id: 'este', ok: () => jefe().x > 64.6 && jefe().x < 70 && !S.rejas.A, dice: 'Malvek: «Derrumbe viejo. Lo oirá, eso os lo aviso»' },
    { id: 'uno', ok: () => llamas_() === 1, dice: 'Orzeth: «Una. La Casa se despereza»' }, { id: 'dos', ok: () => llamas_() === 2, dice: 'Orzeth: «Dos. Falta una»' }, { id: 'tres', ok: () => llamas_() === 3, dice: 'Orzeth: «Las tres. Ahora tú, heredero. Al sello»' }],
  tick: () => {
    if (llamas_() === 3) S.llamas = true; const g = who('gp1'), J = ['jj', 'j1', 'j2', 'j3', 'j4'].map(who);
    if (who('sello').hecho && !S.pactado) { S.pactado = true; if (S.lid?.g === g.id) S.lid = null; Object.assign(g, { st: 'alza', fiel: 1, sur: .6, vida: 9, path: null, det: 0, con: null, rp: 0, hit: 0 }); for (const e of S.elves) if (e.order?.t === g.id) e.order = null; for (const q of J) { q.st = 'patrol'; } S.asalto = S.t + 2.5; }
    if (S.asalto && S.t > S.asalto && !S.dial) { S.asalto = 0; hooks.sound('cry'); hooks.say('El capitán: «¡El príncipe vive! ¡Que no salga de aquí!»', 1); for (const q of J) { search(q, 46, 32); q.t = 40; } }
    if (S.pactado && !S.rejas.E && J.every(q => q.st === 'dead')) { S.rejas.E = true; hooks.sound('losa'); habla(['Orzeth: «La losa del heredero. La Casa os deja salir»', 'Nyra: «¿Y adónde da eso?»', 'Malvek: «Si no me falla la nariz, a las cloacas del barrio bajo»', 'Nyra: «Entonces, a mi casa»']); }
  },
  portada: [48.5, 29.5, -1, 44, 0, 1.12, 22], ratas: [[12, 34], [40, 55.4]], cucarachas: [[6, 27, 5], [36, 26.6, 5], [44, 52, 6], [77, 39, 6]],
  cosas: [
    { id: 'll1', n: 'Prender la llama de lejos', ico: 'daga', x: 62, y: 6.5, dir: EL, z: 1.8, lejos: 13.4, desde: [50, 6.5], forzar: 'la', tarda: 1.2, tarea: 'Nyra enciende la mecha y apunta', suena: 'llama', dice: 'Nyra: «Ni un parpadeo»' },
    { id: 'losa', n: 'Abrir la losa', ico: 'fuerza', x: 48.5, y: 46.6, dir: SL, z: 1.6, reja: 'B', muerto: 1, suena: 'losa', dice: 'La losa se hunde' },
    { id: 'll2', n: 'Prender la llama', ico: 'llama', x: 64.4, y: 53.5, dir: EL, z: 1.4, suena: 'llama' },
    { id: 'roca', n: 'Volar el derrumbe', ico: 'barril', x: 68.8, y: 29.5, dir: EL, z: 1.3, reja: 'A', forzar: 'al', tarda: 2.6, tarea: 'Malvek prepara la carga', mecha: 2.8, boom: [70.5, 29.5, 3], dice: 'Malvek: «¡Atrás!»', luego: 'Nyra: «Y ahora, a correr»' },
    { id: 'll3', n: 'Prender la llama', ico: 'llama', x: 91.2, y: 29.5, dir: EL, z: 1.4, suena: 'llama' },
    { id: 'sello', n: 'Tocar el sello', ico: 'fuerza', x: 48.5, y: 32, dir: NL, z: 1.2, pide: 'llamas', no: 'El sello está frío. Faltan llamas por encender', suena: 'llama', dial: ['Orzeth: «Mirad. Se arrodilla»', 'Draek: «Me ha reconocido»', 'Orzeth: «Llevaba esperando un heredero desde aquella noche»', 'Nyra: «Silencio. Botas. Muchas»', 'Draek: «Guardián. En pie»'] }],
  elfos: TRIO4(6.4, 29), vecinos: [],
  guardias: [
    { id: 'gp1', kind: 'gp', name: 'El guardián de piedra', esc: 1.62, wp: [{ x: 38.4, y: 30, look: [[WL, 2.4], [EL, 1.4]] }, { x: 48.5, y: 20.6, look: [[NL, 2.4]] }, { x: 59.4, y: 30, look: [[EL, 2.4]] }, { x: 48.5, y: 38.6, look: [[SL, 2.4]] }] },
    { id: 'n1', kind: 'ce', name: 'El vigilante de la sima', wp: [{ x: 51.4, y: 5, look: [[WL, 2.6], [SL, 1.6]] }, { x: 46.6, y: 7.6, look: [[WL, 1.8], [SL, 1.4]] }] }, { id: 'n2', kind: 'ln', name: 'La patrulla del norte', wp: [{ x: 45.4, y: 5, look: [[EL, 1.8]] }, { x: 34.8, y: 7.6, look: [[EL, 1.8]] }] },
    caidoM('d1', 45.6, 41, .6, 'ln'), yacente('z0', 52.4, 45.4 - 5, 1), yacente('z1', 46.4, 52.4, .4), yacente('z2', 53, 51.6, 2), yacente('z3', 45.6, 55.6, -.6), yacente('z4', 58.4, 51.8, 1.4), yacente('z5', 63.4, 51.6, 2.6), yacente('z6', 40, 54, 0),
    { id: 'e1', kind: 'gd', name: 'El campeón del saqueo', sp: .7, duro: 4, wp: [{ x: 89.4, y: 29, look: [[WL, 3], [NL, 1.6]] }, { x: 86.6, y: 31.6, look: [[WL, 2.4], [SL, 1.6]] }] }, { id: 'e2', kind: 'ln', name: 'La patrulla de los señores', wp: [{ x: 77.4, y: 23, look: [[SL, 1.8]] }, { x: 91, y: 21, look: [[SL, 1.8], [WL, 1.4]] }] }, { id: 'e3', kind: 'ce', name: 'La patrulla de los señores', wp: [{ x: 91, y: 40, look: [[NL, 1.8]] }, { x: 78, y: 40.6, look: [[NL, 1.8], [EL, 1.4]] }] }, { id: 'e4', kind: 'rc', name: 'Un saqueador', wp: [{ x: 82.6, y: 29, look: [[EL, 2.6], [SL, 1.8], [WL, 1.6]] }] },
    ...[['jj', 'du', 12, 29.6, 3], ['j1', 'ce', 10, 28.4], ['j2', 'ln', 10, 30.8], ['j3', 'sg', 7, 28.6], ['j4', 'ln', 7, 30.6]].map(([id, kind, x, y, duro]) => ({ id, kind, name: id === 'jj' ? 'El capitán' : 'Un soldado del capitán', reserva: true, ...(duro ? { duro } : {}), wp: [{ x, y, look: [[EL, 3]] }] }))],
  mapa: ZO9.mapa()
};
