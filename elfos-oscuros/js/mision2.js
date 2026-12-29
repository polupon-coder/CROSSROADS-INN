// Misión 2: las mazmorras hondas. Más abajo de las celdas hay una cisterna, la redonda donde tienen a Nyra, un osario y la sala del baúl.
// En esa sala, una escalera de honor sube al palacio y un portalón baja a las minas. Arriba (0): la entrada, la redonda y la sala del baúl. Abajo (-2): la cisterna y el osario.
const M2 = {
  w: 62, h: 38, C: 0, den: () => true, lim: [0, 58, 0, 36], losa: [61, 37], pie: [60, 36], puerta: [50, 24], sinBase: (x, y) => Math.hypot(x + .5 - 47.5, y + .5 - 13) < 2.35 + 1.1, pozo: [47.5, 13, 2.35],
  cota: (x, y) => x >= 11 && x <= 34 ? -2 : x > 57 ? -2 : 0,
  abre: (x, y) => { x = Math.floor(x); y = Math.floor(y); const B = M2.B0 || (M2.B0 = M2.base()); return x >= 0 && y >= 0 && x < M2.w && y < M2.h && B[y][x] !== '#'; },
  // Las losas se cortan en el borde de cada escalera, del agua y del pozo
  recorta: (o, pis, corta) => {
    const [x, y] = o; if (x < 14 && y > 7 && y < 13) pis ? corta(-1, 0, -11) : corta(1, 0, 8); if (x > 32 && x < 41 && y > 10.6 && y < 16) pis ? corta(1, 0, 35) : corta(-1, 0, -38); if (x > 32 && x < 40 && y > 25.6 && y < 31) pis ? corta(1, 0, 35) : corta(-1, 0, -38);
    if (pis && y < 21) for (const [a, b] of [[9, 12], [14, 17]]) { const q = [[a - y, 0, 1, a], [y - b, 0, -1, -b], [16 - x, 1, 0, 16], [x - 28, -1, 0, -28]].sort((u, v) => v[0] - u[0])[0]; if (q[0] < 1.6) corta(q[1], q[2], q[3]); }
    if (x > 47.4 && x < 52.6 && y > 20 && y < 26) corta(0, -1, -24); if (x > 54 && x < 59 && y > 27 && y < 34) corta(1, 0, 57);
    const [px, pz, pr] = M2.pozo, X = px - x, Z = pz - y, D = Math.hypot(X, Z); if (D < pr + 3 && D > .1) corta(X / D, Z / D, (px * X + pz * Z) / D - pr);
  },
  manchas: ({ HO, SA, AG }) => [[13.4, 13, 1.3, AG, .4, 0], [30.6, 13, 1.2, AG, .36, 1], [22, 7, 1.1, AG, .34, 0], [22, 18.8, 1.2, AG, .36, 1], [44, 16, .9, HO, .32, 0], [43.4, 29, 1, HO, .32, 1], [47.4, 26.6, 1, HO, .4, 0], [52.6, 26.6, 1, HO, .4, 1], [24.4, 27, 1.2, HO, .36, 0]],
  // Grutas: x inicial y final, y inicial y final, fila de la reja
  grutas: [[12, 14, 1, 3, 4], [18, 21, 1, 3, 4], [25, 28, 1, 3, 4], [41, 43, 3, 5, 6], [45, 49, 2, 5, 6], [51, 53, 3, 5, 6]],
  pilares: [[15, 8], [30, 8], [15, 19], [30, 19], [21, 29, .9], [29, 28, 1]],
  salientes: [[2, 8], [7, 12], [11, 5], [33, 5], [33, 6], [11, 20], [12, 20], [33, 20], [32, 20], [11, 16], [33, 9], [25, 20], [18, 1], [28, 1], [45, 2], [49, 2], [46, 18], [47, 18], [53, 18], [41, 7], [13, 24], [14, 24], [13, 25], [13, 32], [14, 32], [17, 24], [24, 24], [25, 24], [34, 24], [33, 24], [34, 25], [34, 32], [33, 32], [32, 32], [13, 28], [27, 32], [26, 32], [19, 32], [29, 24], [34, 31], [41, 25], [41, 33], [56, 33], [43, 33], [56, 25], [55, 33]],
  base() {
    const G = Array.from({ length: M2.h }, () => Array(M2.w).fill('#')), R = (x0, y0, x1, y1, c = '.') => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x] = c; };
    R(2, 8, 7, 12); R(8, 9, 8, 11, '3'); R(9, 9, 9, 11, '2'); R(10, 9, 10, 11, '1');                                      // entrada y escalera a la cisterna
    R(11, 5, 33, 20); R(16, 9, 27, 11, '~'); R(16, 14, 27, 16, '~');                                                    // cisterna: dos aguas y una calzada entre ellas
    for (const [a, b, c, d, z] of M2.grutas) { R(a, c, b, d); R(a, z, b, z, 'X'); } G[6][47] = 'D';
    R(34, 12, 34, 14); R(35, 12, 35, 14, '1'); R(36, 12, 36, 14, '2'); R(37, 12, 37, 14, '3'); R(38, 12, 40, 14); R(41, 7, 53, 18); // subida a la redonda
    const [px, pz, pr] = M2.pozo; for (let y = 9; y < 17; y++) for (let x = 43; x < 53; x++) if (Math.hypot(x + .5 - px, y + .5 - pz) < pr + .1) G[y][x] = '~';
    R(42, 19, 44, 24); R(41, 25, 56, 33);                                                                              // paso y sala del baúl
    R(48, 21, 51, 24, '~');                                                                                             // la escalera del palacio: se ve, no se pisa
    R(57, 29, 57, 31, 'B'); R(58, 29, 58, 31, '3'); R(59, 29, 59, 31, '2'); R(60, 29, 60, 31, '1');                      // el portalón de las minas y su bajada
    R(20, 21, 22, 23); R(13, 24, 34, 32); R(35, 27, 35, 29, '1'); R(36, 27, 36, 29, '2'); R(37, 27, 37, 29, '3'); R(38, 27, 39, 29); R(40, 27, 40, 29, 'A'); // osario, y su escalera a la sala del baúl
    for (const [x, y] of M2.salientes) G[y][x] = '#'; for (const [x, y] of M2.pilares) R(x - 1, y - 1, x, y, '#');
    return G.map(r => r.join(''));
  },
  mapa() { const G = M2.base().map(r => [...r]); for (const [, , , , , , L, , alto] of M2.enseres) for (const [x, y] of L) G[y][x] = alto ? '#' : 'c'; for (const [x, y] of M2.cajas) G[y][x] = 'c'; return G.map(r => r.join('')); },
  piso: () => 'irregular', tono: (x, y) => x > 10 && x < 35 ? y > 21 ? ['#6f6a72', 1.05] : ['#5b647c', 1.02] : x > 40 && y < 19 ? ['#6d6a7e', 1.05] : ['#696973', 1.05],
  cajas: [[3, 12], [32, 17], [32, 18], [12, 6], [20, 24], [16, 27], [51, 32]],
  // [grupo, pieza, x, z, giro, escala, casillas que ocupa, altura sobre el suelo, si tapa del todo]
  enseres: (() => { const Q = Math.PI / 2; return [
    ['tormento', 4, 32.4, 7.6, -.5, 1.05, [[32, 7]], 0, 1], ['tormento', 5, 12.7, 18.2, .5, 1, [[12, 18]]], ['huesos', 3, 13.4, 14.4, 1.2, 1, []], ['muelles', 0, 31.5, 11.4, .4, .9, [[31, 11]]],
    // Los que no salieron
    ['huesos', 5, 12.6, 1.9, .3, .9, []], ['esqueletos', 0, 20.9, 2.4, -1, 1, []], ['huesos', 0, 18.9, 3.3, .8, 1.1, []], ['esqueletos', 4, 26.2, 2.4, .5, 1, []], ['esqueletos', 2, 27.6, 3, -.6, 1, []], ['huesos', 2, 25.5, 3.4, .3, 1.2, []],
    ['esqueletos', 3, 42.4, 4.2, .4, 1, []], ['huesos', 1, 41.6, 5.4, 1.1, 1.1, []], ['huesos', 0, 48.9, 5.2, .5, 1.1, []], ['huesos', 3, 51.6, 5.2, .3, 1, []],
    // Osario
    ['huesos', 5, 15.6, 25.5, .4, 1.6, [[15, 25]]], ['huesos', 5, 31.4, 31.3, 1.4, 1.7, [[31, 31]]], ['huesos', 5, 23.4, 31.9, 2, 1.5, [[23, 31]]], ['huesos', 5, 32.6, 25.6, .7, 1.5, [[32, 25]]], ['huesos', 5, 17.6, 31.6, 3, 1.6, [[17, 31]]], ['huesos', 5, 27.4, 25, 1.1, 1.35, [[27, 24]]],
    ['huesos', 2, 16.7, 25.3, .3, 1.7, []], ['huesos', 2, 30.3, 31.7, 1.3, 1.9, []], ['huesos', 2, 24.5, 31.6, 2.2, 1.5, []], ['huesos', 2, 21.6, 30.4, .4, 1.6, []], ['huesos', 2, 14.4, 30.6, 1, 1.8, []], ['huesos', 2, 33.4, 26.6, 2, 1.4, []], ['huesos', 4, 19, 29.8, .6, 1.1, []], ['huesos', 4, 25.6, 29.8, 2, 1.05, []],
    ['esqueletos', 0, 14.5, 27.2, .9, 1, []], ['esqueletos', 1, 24, 25.7, .4, 1, []], ['esqueletos', 3, 30.8, 29.7, 2.4, 1, []], ['santuario', 5, 28.4, 29.3, .4, 1.2, []], ['santuario', 5, 20.3, 30.5, 1.4, 1.1, []],
    // Sala del baúl. Junto a la puerta, el mineral que sube de las minas
    ['arsenal', 0, 56.45, 26.9, -Q, .95, [[56, 26], [56, 27], [55, 32], [56, 32]]], ['comedor', 0, 47.6, 32.6, 0, .95, [[46, 32], [47, 32], [48, 32]]], ['comedor', 1, 47.4, 33.5, Math.PI, 1.05, []], ['espionaje', 3, 47.1, 32.6, .2, 1, [], .75], ['espionaje', 0, 48, 32.5, .3, 1, [], .75],
    ['gemas', 6, 52.6, 32.5, .3, 1, [[52, 32]]], ['baul', 0, 42, 31.3, Q, 1, [[41, 30], [42, 30], [41, 31], [42, 31]]],
    // Los dos colosos de la puerta
    ['coloso', 0, 46, 25.1, 0, 1, [[45, 24], [46, 24], [45, 25], [46, 25], [45, 26], [46, 26]]], ['coloso', 1, 54, 25.1, 0, 1, [[53, 24], [54, 24], [53, 25], [54, 25], [53, 26], [54, 26]]]
  ]; })()
};
NIVELES.m2 = {
  n: 2, mundo: M2, inicio: { hueso: true }, titulo: 'Las mazmorras hondas', ciudad: true, sigue: 'm3', x0: 0, oscuro: [M2.w, M2.h], dentro: () => true,
  meta: ['Encuentra a la ladrona', 'Coge la llave de su celda', 'Abre la celda de Nyra', 'Recupera tu armadura y tu espada', 'Abre el portalón de las minas', 'Bajad a las minas'],
  consejo: ['La tienen en la redonda, al este, pasada el agua. Sin armas, si te ven, no sales de esta: sigue a los guardias por detrás, o sílbales desde un pilar y espera.', 'La llave está en la mesa, junto al portalón de las minas, al sur de la redonda.', 'Tienes la llave. Su celda está en la redonda, es la del centro.', 'Sigue a Nyra: vuestras cosas están en un baúl, al sur de la redonda. También puede abrir la reja del osario y entrar por el otro lado.', 'Prueba la cimitarra: con su botón, Draek salta sobre un guardia y sigue con los que tenga cerca. Nyra ya puede lanzar sus puñales y abrir el portalón de las minas.', 'Por ahí se baja a las minas.'],
  gana: 'Nyra se une a ti.', estrena: ['es', 'la'],
  guia: { id: 'la', x: 44.6, y: 30.4, fin: 'armado' }, exit: { x0: 58.2, x1: 61, y0: 29, y1: 32 }, alt: (x, y, c) => '123'.includes(c) ? -2 + c * .5 : M2.cota(x, y),
  pasos: [
    { ok: S => S.trato, en: () => { const h = jefe(), g = who('h3'); return h.x < 11 ? [11.6, 10.5, -.6, 1] : h.x < 34.5 ? [34.4, 13.5, -.4, 1] : g.st === 'dead' ? [47.5, 7.7, 1.4] : [g.x, g.y, g.z + 2.7]; } },
    { ok: S => S.llave2, en: () => { const h = jefe(); return h.x < 11 ? [11.6, 10.5, -.6, 1] : h.x < 34.5 ? [34.4, 13.5, -.4, 1] : h.y < 19 ? [43.5, 19.6, 1.6, 1] : [47.5, 31.5, 1.4]; } },
    { ok: S => S.rejas.D, en: () => [47.5, 6.7, 1.2] },
    { ok: S => S.armado, en: () => { const h = jefe(); return h.z > -1 && h.y < 19 ? [43.5, 19.6, 1.6, 1] : h.z < -1 && h.y > 21 ? [36.5, 28.5, .6, 1] : [42.2, 31.3, 1.3]; } },
    { ok: S => S.rejas.B, en: () => [54.6, 32.3, 1.6] },
    { ok: () => false, en: () => [56.4, 30.5, 1.5] }
  ],
  avisos: [{ id: 'agua', ok: S => jefe().x > 11.4, dice: 'Aquí abajo todo gotea' }, { id: 'redonda', ok: S => !S.libre && dist(jefe(), { x: 19.5, y: 5.4 }) < 3, dice: 'Preso: «Por favor… Sácame de aquí»' },
    { id: 'jaula', ok: S => dist(jefe(), { x: 47.5, y: 13 }) < 4, dice: 'Preso: «¡Aquí arriba! ¡Bájame, sácame de aquí!»' }, { id: 'trato', ok: S => !S.libre && dist(jefe(), { x: 47.5, y: 7.5 }) < 2.3 && !S.guards.some(g => g.st === 'alert' || g.st !== 'dead' && dist(g, jefe()) < 3.4), da: 'trato', cine: 'nyra', en: [47.5, 7.2],
      dial: ['Nyra: «Eh, tú. Sácame de aquí»', 'Draek: «No. Si estás ahí, será por algo»', 'Nyra: «Entonces gritaré. Y vendrán todos»', 'Draek: «…Está bien. ¿Cómo se abre?»', 'Nyra: «La llave está en la mesa, junto al portalón de las minas. No tardes»'] },
    { id: 'palacio', ok: S => S.armado && dist(jefe(), { x: 50, y: 26 }) < 5.4 && !S.guards.some(g => g.st === 'alert' || g.st !== 'dead' && dist(g, jefe()) < 5), dial: ['Nyra: «Esa escalera sube al palacio»', 'Draek: «Y a la calle»', 'Nyra: «Con cien guardias en medio. ¿Tienes prisa por morir?»', 'Draek: «Hoy no. Por las minas, entonces»'] }, { id: 'puerta', ok: S => !S.libre && dist(jefe(), { x: 48, y: 27 }) < 5, dice: 'La escalera del palacio. Por ahí, ni loco' }, { id: 'osario', ok: S => jefe().z < -1 && jefe().y > 24.4, dice: 'Los que no aguantaron arriba acaban aquí' }],
  portada: [5, 10.6, 0, 24, 0, 1.32, 16],
  ratas: [[4.6, 9.4], [13, 9], [24, 18.6], [31, 5.8], [36.5, 13], [44, 10], [51.6, 17], [18, 27], [26, 30.5], [33, 28], [45, 30], [54, 31], [22, 12.6]],
  cucarachas: [[6.4, 11.4, 5], [13.4, 7, 6], [20.4, 2.4, 5], [31.4, 15, 5], [26.4, 6.4, 6], [43.6, 8.4, 5], [51, 15.6, 5], [16.4, 29.6, 7], [30.6, 26.4, 6], [23, 27.4, 6], [45, 27.6, 5], [51.6, 31.4, 5]],
  cosas: [
    { id: 'llaves', n: 'Llaves de las celdas', ico: 'llave', x: 47.5, y: 31.5, dir: SL, z: 1, reja: 'llaves', pide: 'trato', no: 'Unas llaves. ¿De qué celda serán?', da: 'llave2', dice: 'La llave de la ladrona' },
    { id: 'reja', n: 'Celda de Nyra', x: 47.5, y: 7.45, dir: NL, z: 1.6, reja: 'D', pide: 'llave2', no: 'La llave está en la mesa, junto al portalón de las minas', libera: 'la', daDial: 'guia', dial: ['Nyra: «Nyra. Ladrona, de las buenas. ¿Y tú cómo te llamas?»', 'Draek: «A mí también me gustaría saberlo»', 'Nyra: «Los guardias te llaman Draek. Pues Draek»', 'Nyra: «Sígueme. Sé dónde guardan nuestras cosas»'] },
    { id: 'baul', n: 'Baúl', x: 43.6, y: 31.3, dir: WL, z: 1, reja: 'baul', pide: 'libre', no: 'Cerrado. Hace falta quien sepa de cerraduras.', forzar: true, da: 'armado', dial: ['Nyra: «Mis puñales. Os he echado de menos»', 'Draek: «Y esta cimitarra… La mano se acuerda. Yo no»', 'Nyra: «Pues que hable la mano. Yo abro puertas y lanzo de lejos»', 'Draek: «Y yo entro donde haya más de uno»'] },
    { id: 'osario', n: 'Reja del osario', ico: 'baul', x: 39.2, y: 28.5, dir: EL, z: 1.4, reja: 'A', pide: 'libre', no: 'Cerrada. Hace falta quien sepa de cerraduras.', forzar: true, dice: 'Nyra: «Por aquí no nos oirá nadie. Vivo, digo»' },
    { id: 'puerta', n: 'Palanca del portalón', ico: 'torno', x: 54.5, y: 32.3, dir: EL, z: 1.4, reja: 'B', pide: 'armado', no: 'Antes, tu armadura y tu espada', forzar: true, tarda: 1.9, gesto: 'acciona', tarea: 'Nyra se cuelga de la palanca', ruido: 6, dice: 'Nyra: «Huele a hierro y a sudor. Las minas de Zorath»' }],
  elfos: [{ id: 'es', name: 'Draek', x: 3.8, y: 10.5, dir0: EL, skill: 'hueso', locked: ['Desviar', 'Duelo'] }, { id: 'la', name: 'Nyra', x: 47.4, y: 4, dir0: SL, skill: 'dagger', aux: true, cap: true }],
  vecinos: [['p3', 13.4, 2.3, SL - .2], ['p2', 19.5, 3.42, SL], ['p1', 52.6, 4.4, SL + .4], ['p1', 47.5, 13, SL + .3, { z: 1.2 }]],
  guardias: [
    { id: 'h1', kind: 'ce', name: 'El centinela del agua', wp: [{ x: 26.4, y: 13, look: [[EL, 2], [WL, 1.6]] }, { x: 18, y: 13, look: [[WL, 2.4]] }] },
    { id: 'h2', kind: 'ln', name: 'La patrulla de la cisterna', wp: [{ x: 13, y: 7, look: [[SL, 1.2]] }, { x: 31, y: 6.6, look: [[SL, 1.4]] }, { x: 31.2, y: 18, look: [[WL, 1.4]] }, { x: 13, y: 19, look: [[NL, 1.4]] }] },
    { id: 'h3', kind: 'sg', name: 'El sargento de la redonda', wp: [{ x: 46.2, y: 8.4, look: [[WL, 2.6], [SL, 1.8], [EL, 2.4]] }] },
    { id: 'h4', kind: 'rc', name: 'El vigilante del pozo', wp: [{ x: 43, y: 16.6, look: [[NL, 1.4]] }, { x: 51.4, y: 16.4, look: [[NL, 1.4]] }, { x: 52, y: 9, look: [[SL, 1.8]] }, { x: 51.4, y: 16.4, look: [[WL, 1.2]] }] },
    { id: 'h5', kind: 'cc', name: 'El sepulturero', sp: .8, wp: [{ x: 16.6, y: 28.6, look: [[EL, 1.8]] }, { x: 24.4, y: 28, look: [[SL, 1.6]] }, { x: 32.2, y: 28.6, look: [[EL, 1.8]] }] },
    { id: 'h6', kind: 'gd', name: 'El Guardián del baúl', sp: .7, wp: [{ x: 50, y: 26.8, look: [[SL, 3], [EL, 2.4]] }, { x: 47.4, y: 27.4, look: [[SL, 1.6], [EL, 2.4]] }] },
    { id: 'h7', kind: 'ce', name: 'El guardia de la puerta', wp: [{ x: 54.4, y: 30, look: [[NL, 2.6], [WL, 1.2]] }, { x: 51.4, y: 29.2, look: [[NL, 2.8]] }] },
    ...[[3.4, 9.6, 'rc'], [3.4, 11.4, 'ce'], [38.6, 13, 'rc']].map(([x, y, kind], i) => ({ id: 'q' + (i + 1), kind, name: 'Otro guardia', reserva: 'den', wp: [{ x, y, look: [[EL, 3]] }] }))
  ],
  mapa: M2.mapa()
};
// Bordillo: sillares irregulares que rematan el canto del agua o del pozo
const sillares = (k, x0, z0, x1, z1, y, an = .34, al = .1) => { const L = Math.hypot(x1 - x0, z1 - z0), az = n => { const s = Math.sin(n * 91.7 + x0 * 13.1 + z0 * 47.3) * 43758.5453; return s - Math.floor(s); };
  k.at(x0, y, z0, -Math.atan2(z1 - z0, x1 - x0), () => { let p = 0, i = 0; while (p < L - .05) { const w = Math.min(L - p, .38 + az(i) * az(i + 2) * 1.05), q = L - p - w < .3 ? L - p : w, falta = az(i + 13) > .9 && q < .8, m = an * .5, h = falta ? -.06 : al + (az(i + 9) - .5) * .085;
    piedraRota(k, p + .012, p + q - .012, -.5, h, -m * (.86 + az(i + 5) * .36), m * (.86 + az(i + 7) * .36), i * 5.3 + x0 + z0 * 1.7, TONOS_P[az(i + 3) * 5 | 0], { ch: .085, on: .03, inc: .05 }); p += q; i++; } }); };
// Brocal: dovelas macizas que encajan una con otra; cierran el círculo sin huecos entre piezas
const brocal = (k, x, z, r0, r1, y0, y1, n, giro, c, T_) => { const az = i => { const s = Math.sin(i * 91.7 + n * 13.1 + r0 * 7) * 43758.5453; return s - Math.floor(s); }, A = Array.from({ length: n }, (_, i) => giro + (i + (az(i) - .5) * .34) / n * 6.2832);
  k.lathe([[y0, r1 - .05], [y1 - .07, r1 - .05], [y1 - .07, r0 + .05], [y0, r0 + .05]], 40, { c: '#1b1922', cap: false, x, z }); /* argamasa: cierra por detrás de cada junta */
  for (let i = 0; i < n; i++) { const j = .009, a = A[i] + j / r1, b = (i + 1 < n ? A[i + 1] : A[0] + 6.2832) - j / r1, h = y1 + (az(i + 7) - .5) * .05, s = (az(i + 3) - .5) * .05, m = 3, P = (t, r) => [x + Math.cos(t) * r, z + Math.sin(t) * r], arc = (r, u, v) => Array.from({ length: m + 1 }, (_, q) => P(u + (v - u) * q / m, r)), Q = [...arc(r1 + s, a, b), ...arc(r0, b, a)], bi = .035, e = bi / r1, Q2 = [...arc(r1 + s - bi, a + e, b - e), ...arc(r0 + bi, b - e, a + e)];
    k.prism(Q, y0, Q, h - bi, { c, b: .001 }); k.prism(Q, h - bi, Q2, h, { c, tc: T_[(az(i + 5) * 4) | 0], b: .001 }); } };
// Agua negra de la cisterna: refleja lo que tiene encima y tiembla apenas
const aguaNegra = () => { const m = new THREE.MeshPhongMaterial({ color: '#14161e', shininess: 40, specular: '#14161d' }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', `
  { vec2 wa=vPo.xz; float w1=sin(wa.x*1.9+uT*.5+1.6*sin(wa.y*1.3-uT*.31))*sin(wa.y*2.7-uT*.42+1.3*sin(wa.x*.9+uT*.23)), w2=sin(wa.x*5.1-uT*.7+2.*sin(wa.y*2.2+uT*.3))*sin(wa.y*6.3+uT*.6+1.7*sin(wa.x*1.7)), wo=w1*.62+w2*.38; vec2 xu=gl_FragCoord.xy/uRes+vec2(wo*.006,wo*.011); vec4 xr=texture2D(uRef,vec2(1.-xu.x,xu.y));
    gl_FragColor.rgb=vec3(.108,.114,.150)+vec3(.018,.020,.027)*wo+uRefOn*mix(vec3(dot(xr.rgb,vec3(.3,.59,.11))),xr.rgb,.45)*xr.a*.42+vec3(.045,.050,.068)*smoothstep(.55,1.,wo)*.4; }
  #include <fog_fragment>`); }; m.customProgramCacheKey = () => 'aguanegra'; return m; };
// Coloso de piedra (herramientas/coloso.py) sobre su plinto. s: a qué lado de la puerta
function colosoT(k, x, z, s) {
  const d = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), A = colosoT.d || (colosoT.d = { p: new Int16Array(d(COLOSO.p).buffer), c: d(COLOSO.c) }), TN = ['#565263', '#4f4a5e', '#5c5562'].map(c => new THREE.Color(c)), q = new THREE.Color();
  k.box(x - 1.25, x + 1.25, -.02, .34, z - 1, z + 1.42, { c: '#2c2835', tc: '#494452', e: '#7d7488', b: .06 }); k.box(x - 1.1, x + 1.1, .34, .62, z - .95, z + 1.3, { c: '#332e3d', tc: '#4f4a59', e: '#857b8f', b: .05 });
  k.at(x, .6, z, s * -.12, () => { for (let i = 0; i < A.c.length; i++) { const P = [0, 1, 2].map(j => new THREE.Vector3(A.p[i * 9 + j * 3] / 4000, A.p[i * 9 + j * 3 + 1] / 4000, A.p[i * 9 + j * 3 + 2] / 4000)); { const X = (P[0].x + P[1].x + P[2].x) / 3 * -s, Y = (P[0].y + P[1].y + P[2].y) / 3, Z = (P[0].z + P[1].z + P[2].z) / 3, l = clamp((X + 1.4) / 2.6, 0, 1) * clamp((Z + .5) / 1.6, 0, 1) * clamp(1.15 - Y / 8.4, 0, 1); q.copy(TN[i % 3]).multiplyScalar(A.c[i] / 255 * 2.1); q.r *= 1 + l * 1.5; q.g *= 1 + l * .72; q.b *= 1 + l * .2; } k.f('rock', P, '#' + q.getHexString()); } }, 0, 0, .98);
  for (const e of [-1, 1]) k.shine(x + e * .17, 6.62, z + .55, .28, '#ff6a2a', .5);
}
// Portada: tres arcos apuntados que se hunden, pilastras con púas, friso y el emblema de la Segunda Casa
function portadaT(k, x, z, h) {
  const PI_ = { c: '#322d3b', tc: '#4d4757', e: '#81778c', b: .05 }, BR = { c: '#6b4c39', tc: '#7d5a42', e: '#c08e62', b: .03 };
  k.at(x, 0, z, 0, () => {
    for (const [w, ys, ya, d, zz, c, e] of [[4.05, 3.5, h, .34, .28, '#3a3444', '#8b8096'], [4.75, 3.7, h + .55, .36, .5, '#2f2a39', '#7a7086'], [5.5, 3.9, h + 1.1, .4, .74, '#3a3444', '#8f8399']]) { const A = k.ogee(w, ys, ya, 9), L = A.map(p => p.clone().setZ(zz)); L.unshift(new THREE.Vector3(L[0].x, 0, zz)); L.push(new THREE.Vector3(L[L.length - 1].x, 0, zz)); k.sweep(L, { w: .42, t: d + .2, ch: .06, c, e }); }
    { const A = k.ogee(4.42, 3.6, h + .3, 9), L = A.map(p => p.clone().setZ(.66)); L.unshift(new THREE.Vector3(L[0].x, 0, .66)); L.push(new THREE.Vector3(L[L.length - 1].x, 0, .66)); k.sweep(L, { w: .09, t: .1, ch: .02, c: '#a06f49', e: '#e0a673' }); }
    for (const s of [-1, 1]) { const X = s * 3.05; k.box(X - .34, X + .34, 0, .7, .1, 1.16, PI_); k.box(X - .25, X + .25, .7, 5.3, .1, .98, PI_); for (const y of [.74, 2.4, 4.1, 5.1]) k.box(X - .3, X + .3, y, y + .12, .1, 1.06, BR); k.box(X - .36, X + .36, 5.3, 5.62, .1, 1.14, PI_); k.lathe([[5.6, .3], [6.1, .2], [7, .07], [7.6, .01]], 5, { x: X, z: .62, c: '#3a3444', cap: false }); for (const y of [3, 4.6]) k.horn([[X + s * .2, y, .7], [X + s * .5, y + .16, .8], [X + s * .72, y + .6, .86]], .17); }
    k.star(0, h + .98, 1.12, .34, .62, .52, '#b57e52'); k.shine(0, h + .98, 1.3, 1.5, '#ff6a2a', .32);
  });
}
M2.monta = async g => {
  const Q = Math.PI / 2, B = M2.B0 = M2.base(), F = '#ff7a3c', VI = '#7a4cff', CI = '#5a8cff', HM_ = 8.6, FO = -2, mueve = g.userData.mueve = []; g.userData.huellas = [];
  const T = (fn, o = {}) => tramo(g, fn, { dentro: 1, ...o }), P = (k, G, i, x, z, ry = 0, sc = 1, y = 0) => G === 'baul' ? k.at(x, y, z, ry, () => baulT(k)) : G === 'coloso' ? 0 : pon(k, G, i, x, y, z, ry, sc), lv = (x, z) => altura(Math.floor(x), Math.floor(z)), pil = (x, y) => M2.pilares.some(([a, b]) => (x === a || x === a - 1) && (y === b || y === b - 1));
  g.add(...suelos(1), losas());
  // Roca: cada macizo es un sólido aparte, para rebajar solo el que tapa
  const hueco = (x, y) => { const c = B[y]?.[x] ?? '#'; return c === '#' ? 0 : c === 'X' || c === 'D' ? (y === 4 ? 1.4 : 3.4) : y === 21 && x < 30 ? 1.7 : x === 34 && y > 11 && y < 15 ? 2.1 : y === 19 && x > 41 && x < 45 ? 3.9 : y > 20 && y < 25 && x > 47 && x < 52 ? 6.5 : x > 56 && y > 28 && y < 32 ? 3.7 : x === 40 && y > 26 ? 4.5 : 0; };
  const base = (x, y) => { if (x < 0 || y < 0 || x >= M2.w || y >= M2.h) return FO; const h = hueco(x, y); return h || (B[y][x] === '#' && !pil(x, y) ? FO : null); };
  const grupo = (x, y) => y < 5 && x < 38 ? (hueco(x, y) ? 'f' : 'n') : x > 37 && y < 7 ? (hueco(x, y) ? 'fr' : 'nr') : x < 2 ? 'o' : x < 11 && y < 24 ? (y < 10 ? 'en' : 'es') : x > (y < 21 ? 53 : 56) ? (hueco(x, y) ? 'p5' : 'e') : hueco(x, y) && x === 34 ? 'p1' : hueco(x, y) && x === 40 ? 'p2' : hueco(x, y) && y === 19 ? 'p3' : hueco(x, y) && y > 20 && y < 25 && x > 47 ? 'p4' : x > 32 && x < 41 ? (y < 12 ? 'm1' : y < 27 ? 'm2' : 'ms') : x > 40 ? (y < 25 ? (y < 19 ? (x < 47 ? 'm2' : 'e') : x < 43 ? 's2' : 's3') : 'cs') : y < 20 ? (x < 14 ? 'hw' : 'm1') : y < 25 ? (x < 20 ? 's1' : 's4') : x < 14 ? 'ow' : 'os';
  const S_ = { alt_: [.4], baja: [.4, -.1], sombra: 2.6 }, SB = { alt_: [-.1, .4], baja: [.4, -.1], sombra: 1 }, TR = { n: { sombra: .6 }, f: { alt_: [-.1] }, nr: { sombra: .6 }, fr: { alt_: [2.3] }, o: { sombra: 1 }, en: { alt_: [2.3] }, es: S_, hw: SB, m1: { alt_: [-.1, 2.3], baja: [.4, -.1], sombra: 1 }, m2: { alt_: [-.1, .4], baja: [.4, -.1], sombra: 1 }, p1: { alt_: [2.3, -.1] }, p2: { alt_: [2.3, -.1] }, p3: { alt_: [2.3] }, p4: { alt_: [2.3] }, p5: { alt_: [2.3] }, s1: SB, s4: SB, s2: S_, s3: S_, ow: { alt_: [-.1] }, os: SB, ms: SB, cs: S_, e: { alt_: [2.3], sombra: 2.6 } };
  const col = { n: [[16.4, 4.6, .65], [23.4, 4.7, .6], [30.6, 4.6, .7]], nr: [[44.6, 6.7, .5], [50.4, 6.7, .5]], m1: [[34, 10.4, .6]], m2: [[34.4, 16.4, .7], [40.6, 16.4, .6]], s1: [[18.4, 21, .7]], s4: [[24.2, 21, .65], [30, 21.2, .7]], os: [[22, 33, .8], [29.8, 33, .7]], s2: [[41.4, 19.6, .5]], s3: [[46, 19.4, .6]], cs: [[45, 34, .7], [52, 34, .7]] };
  for (const id in TR) await T(k => { cueva(k, id, base, grupo, [-14, -12, 76, 50]); for (const [x, z, s] of col[id] || []) k.at(0, FO, 0, 0, () => k.columna(x, z, HM_ - FO, s, { lisa: 1 })); }, { corte: 1, mudo: 1, roca: 2, s: 11, sombra: .5, ...TR[id] });
  for (const [x, y, gr = .8] of M2.pilares) { const h = lv(x + 1, y + 1); await T(k => k.at(0, h, 0, 0, () => { k.columna(x, y, HM_ - h, gr); for (const [a, b, r, q] of gr !== .8 ? [] : [[1.05, .5, .24, .8], [-1.1, -.5, .28, 1]]) k.pincho(x + a, 0, y + b, r, q); }), { corte: 1, mudo: 1, roca: 2, fino: 1, max: 3 + h, sombra: 3.4 + h, alt_: [h < 0 ? -.1 : 2.3] }); }
  for (const [ex, ez, eq] of [[24, 8, -Q], [22, 16, Q], [22, 31, Q]]) tinte(await T(k => k.at(ex, 0, ez, eq, () => escaleraRoca(k))));
  // El agua: dos balsas negras entre sillares, con la calzada en medio
  await T(k => { const N = { c: '#15121c', tc: '#15121c', b: 0 }; for (const [a, b] of [[9, 12], [14, 17]]) { k.box(15.86, 28.14, -3.4, -2.12, a - .14, a, N); k.box(15.86, 28.14, -3.4, -2.12, b, b + .14, N); k.box(15.86, 16, -3.4, -2.12, a, b, N); k.box(28, 28.14, -3.4, -2.12, a, b, N); } }, { mudo: 1 });
  for (const z of [10.5, 15.5]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 3).rotateX(-Math.PI / 2), aguaNegra()); m.position.set(22, -2.24, z); m.userData.dentro = 1; g.add(m); }
  tinte(await T(k => { for (const [a, b] of [[9, 12], [14, 17]]) { sillares(k, 15.7, a, 28.3, a, -2); sillares(k, 15.7, b, 28.3, b, -2); sillares(k, 16, a + .16, 16, b - .16, -2); sillares(k, 28, a + .16, 28, b - .16, -2); } }, { mudo: 1 }));
  // El pozo, con la jaula colgada encima
  const [px, pz, pr] = M2.pozo;
  await T(k => { const n = 22, A = i => i / n * 6.2832, V3_ = (a, r, y) => new THREE.Vector3(px + Math.cos(a) * r, y, pz + Math.sin(a) * r), TN = ['#2b2735', '#252230', '#322c3b']; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const a = A(i), b = A(i + 1), y0 = .02 - j * 1.1, y1 = y0 - 1.1, q = c => '#' + new THREE.Color(c).multiplyScalar(Math.max(.06, 1 - j * .26)).getHexString(); k.f('rock', [V3_(a, pr, y0), V3_(b, pr, y0), V3_(b, pr, y1), V3_(a, pr, y1)], q(TN[(i * 5 + j * 3) % 3])); } k.f('plain', Array.from({ length: n }, (_, i) => V3_(-A(i), pr, -5.3)), '#020104'); }, { mudo: 1 });
  tinte(await T(k => { const T_ = ['#4c4a58', '#544f5c', '#434351', '#4f4a55']; brocal(k, px, pz, pr - .06, pr + .44, -.3, .24, 15, .2, '#24212c', T_); brocal(k, px, pz, pr - .12, pr + .33, .235, .5, 13, 0, '#2a2634', T_); }));
  await T(async k => { await P(k, 'fmazmorra', 0, px, pz, .2, 1.35, 1.05); k.chain([px, 5.9, pz], [px, 8.4, pz], .035, .2, '#5a5364'); }, { mudo: 1 });
  // Estalagmitas, cristales y musgo que brilla
  await T(k => {
    for (const [x, z, r, h] of [[2.6, 9.4, .24, .9], [7.4, 8.4, .2, .7], [11.6, 7.4, .28, 1.1], [11.5, 14.4, .24, .9], [33.4, 8, .3, 1.2], [33.4, 17, .26, 1], [24.4, 20.6, .28, 1.1], [17.6, 5.4, .2, .7], [53.4, 8, .24, .9], [41.5, 10.6, .22, .8], [53.5, 15, .26, 1], [14.5, 29.4, .3, 1.3], [18.4, 24.5, .26, 1], [26.4, 31.4, .28, 1.1], [31.5, 24.6, .3, 1.2], [33.6, 30.4, .24, .9], [23.5, 24.6, .22, .8], [41.5, 25, .22, .8], [56.4, 27.4, .24, .9], [44.6, 33.4, .24, .9]]) k.pincho(x, lv(x, z) - .05, z, r, h);
    for (const [x, z, n, s] of [[11.5, 6.4, 5, .5], [32.4, 5.6, 5, .5], [33.4, 18.6, 6, .55], [12.6, 19.4, 5, .45], [53.4, 10.5, 4, .4], [41.4, 16.4, 4, .4], [15.4, 31.4, 6, .6], [33.4, 28, 4, .4], [22.6, 32.4, 5, .5], [45.6, 3.1, 4, .3]]) k.crystals(x, lv(x, z), z, n, s);
    k.lichen(14.4, -2, 10.6, 1.3); k.lichen(29.6, -2, 15.4, 1.3); k.lichen(22, -2, 5.8, 1.1); k.lichen(26.4, -2, 26.6, 1.3); k.lichen(17, -2, 30.4, 1.1); k.lichen(45, 0, 17.4, 1);
  }, { mudo: 1 });
  // Rejas de las grutas; la de Nyra gira sobre las bisagras
  await T(k => { for (const [a, b, , , z] of M2.grutas) { const y = z === 4 ? -2 : 0; if (a !== 45) verjaT(k, a - .15, b + 1.15, z + .5, y); else { verjaT(k, a - .15, 46.9, z + .5, y); verjaT(k, 48.1, b + 1.15, z + .5, y); marcoT(k, 47.5, z + .5, y); } } });
  const hoja = await T(k => hojaT(k, .94, 2.46)); hoja.position.set(47.03, .02, 6.5); mueve.push(['D', hoja, 'rotation.y', 0, -1.85]);
  const rast = await T(k => k.at(40.5, 0, 28.5, Q, () => rastrilloF(k, 2.94, .42, 4.4, 7))); mueve.push(['A', rast, 'position.y', 0, 3.8]);
  // La escalera del palacio: portada tallada, dos colosos y peldaños que suben hacia la luz
  const [gx, gz] = M2.puerta, GH = 6.1;
  await T(k => portadaT(k, gx, gz, GH), { mudo: 1 });
  for (const s of [-1, 1]) await T(k => colosoT(k, gx + s * 4, gz + 1.6, s), { sombra: 3 });
  tinte(await T(k => { for (let j = 0; j < 4; j++) piedraRota(k, gx - 2.74 + j * 1.37 + .012, gx - 1.37 + j * 1.37 - .012, -.3, .034, gz + .02, gz + 1.02, j + 200, TONOS_P[j], { inc: .02 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const u = j ? gx - 2 + j * 1.333 + Math.sin(i * 5.1 + j * 2.3) * .3 : gx - 2, v = j < 2 ? gx - 2 + (j + 1) * 1.333 + Math.sin(i * 5.1 + (j + 1) * 2.3) * .3 : gx + 2; piedraRota(k, u + .01, v - .01, -.3, .3 * (i + 1) + Math.sin(i * 3.7 + j * 9.1) * .018, gz - .42 * (i + 1) + .3, gz - .42 * i + .33 + Math.sin(i * 7.3 + j * 4.1) * .035, i * 3 + j + 220, TONOS_P[(i * 2 + j * 3) % 5], { inc: .035 }); } }));
  { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), I = x.createImageData(64, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const u = (i + .5) / 32 - 1, v = (j + .5) / 128, a = Math.exp(-u * u * 2.4 - (v - .45) ** 2 * 6) * suave(1, .55, Math.abs(u)) * suave(0, .22, v) * suave(1, .74, v), o = (j * 64 + i) * 4; I.data[o] = I.data[o + 1] = I.data[o + 2] = a * 255; I.data[o + 3] = 255; } x.putImageData(I, 0, 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 5.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#b9a6e0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .42 })); m.material.userData.luz = 1; m.position.set(gx, 3.7, gz - 2.9); m.renderOrder = 3; m.userData.dentro = 1; g.add(m); }
  // El portalón de las minas: dos hojas de tablones con herrajes, entre postes de roble
  const PX = 57, PZ = 30.5, MA = { c: '#4a3530', tc: '#6b4d43', e: '#7d5c4e', b: .02 }, HR = { c: '#2a2833', tc: '#36333f', e: '#6f6a7c', b: .015, m: 'metal' };
  await T(k => { for (const s of [-1, 1]) k.box(PX + .02, PX + .5, 0, 3.7, PZ + s * 1.5 - .16, PZ + s * 1.5 + .16, MA); k.box(PX - .02, PX + .54, 3.2, 3.62, PZ - 1.8, PZ + 1.8, MA); for (const s of [-1, 1]) k.box(PX - .05, PX + .57, 3.12, 3.7, PZ + s * 1.5 - .1, PZ + s * 1.5 + .1, HR); }, { mudo: 1 });
  tinte(await T(k => { for (let i = 0; i < 4; i++) k.box(PX + i, PX + i + 1.02, -3, -.5 * i - (i ? 0 : .012), PZ - 1.5, PZ + 1.5, { c: '#2a2730', tc: '#4a4550', e: '#7d7488', b: .03 }); }));
  for (const s of [1, -1]) { const h = await T(k => { const X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)]; for (let i = 0; i < 5; i++) k.box(...X(i * .268 + .006, (i + 1) * .268 - .006), .03, 3.18 - (i % 2) * .02, -.05, .05, { ...MA, c: ['#54403a', '#4a3733', '#5b453d'][i % 3], tc: '#6b4d43' }); for (const y of [.45, 1.6, 2.7]) { k.box(...X(.02, 1.3), y, y + .13, -.075, .075, HR); for (let i = 0; i < 5; i++) k.box(...X(i * .268 + .11, i * .268 + .16), y + .04, y + .09, -.095, .095, HR); } k.box(...X(1.12, 1.24), 1.2, 1.5, -.13, .13, HR); }); h.position.set(PX + .26, .02, PZ - s * 1.35); h.rotation.y = -Q; mueve.push(['B', h, 'rotation.y', -Q, -Q + s * 1.55, 1.1]); }
  // Suelo alrededor del pozo: un anillo, para que nada asome dentro
  { const p = [], c = [], n = 40, r0 = M2.pozo[2] + .04, r1 = r0 + 1.75, q = new THREE.Color('#23212b'); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, V_ = (t, r) => [M2.pozo[0] + Math.cos(t) * r, -.044, M2.pozo[1] + Math.sin(t) * r]; for (const v of [V_(a, r0), V_(b, r1), V_(a, r1), V_(a, r0), V_(b, r0), V_(b, r1)]) { p.push(...v); c.push(q.r, q.g, q.b); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.computeVertexNormals(); const m = new THREE.Mesh(G, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 4, side: THREE.DoubleSide })); m.receiveShadow = true; m.userData.dentro = 1; g.add(m); }
  await T(async k => { for (const s of [-1, 1]) await P(k, 'fuegos', 3, gx + s * 2.6, gz + 2.7, 0, 1.9); }, { mudo: 1 });
  // Mobiliario. Lo alto se corta si tapa; lo demás va junto por zonas
  const zona = (x, z) => x < 35 ? z < 21.5 ? 0 : 1 : z < 19 ? 2 : 3; for (let q = 0; q < 4; q++) await T(async k => { for (const [G, i, x, z, a, s, , y = 0] of M2.enseres.filter(e => !rompible(e))) if (zona(x, z) === q) await P(k, G, i, x, z, a, s, y + lv(x, z) + (G === 'baul' ? 0 : .02)); });
  // La palanca del portalón y, en la mesa, las llaves de las celdas
  await T(k => k.at(55.6, 0, 32.55, -Q, () => palancaF(k), 0, 0, .9)); const vara = await T(varaF); vara.position.set(55.6, 1.026, 32.55); vara.scale.setScalar(.9); mueve.push(['B', vara, 'rotation.z', -.6, .6]);
  const llv = await T(k => P(k, 'espionaje', 1, 0, 0, .5, 2.3)); llv.position.set(47.45, .79, 32.25); mueve.push(['llaves', llv, 'position.y', .79, 1.4, 6]);
  const tapa = await T(tapaT); tapa.position.set(41.54, .5, 27.3); tapa.rotation.order = 'YXZ'; tapa.rotation.y = Q; mueve.push(['baul', tapa, 'rotation.x', 0, -1.75]);
  // Fuegos: de pie en el suelo o colgados de la pared
  const FU = [[6.6, 8.6], [15.7, 5.5], [32.4, 15.4], [12.5, 11.8], [41.6, 14.8], [53.3, 12.2], [44.6, 8.4], [26.5, 24.6], [18.6, 27.4], [31.5, 26.7], [41.6, 28.4], [56.3, 28.3], [44.6, 32.6]];
  await T(async k => { for (const [x, z] of FU) await P(k, 'fuegos', 3, x, z, 0, 1.15, lv(x, z)); }, { mudo: 1 });
  const LZ = [...FU.map(([x, z]) => [x, z, 3.2, F, .72]), [5, 10.6, 3, CI, .4], [22, 10.5, 4.6, CI, .75], [22, 15.5, 4.6, CI, .7], [18, 13, 3, VI, .5], [26, 13, 3, VI, .45], [22, 6.6, 3, CI, .45], [23, 18.6, 3, CI, .45], [13.4, 2.6, 2.2, CI, .45], [19.6, 2.8, 2.4, CI, .5], [26.6, 2.8, 2.2, CI, .4], [47.5, 13, 4.4, VI, .95], [47.4, 4.4, 2.8, CI, .7], [42.4, 4.6, 2, CI, .35], [52.4, 4.6, 2, CI, .45], [43.5, 21, 2.4, CI, .35], [24, 28.4, 3.6, VI, .55], [16, 30, 2.8, VI, .5], [30.4, 30.4, 2.6, CI, .45], [38.6, 28.4, 2.2, CI, .35], [43, 31, 2.8, VI, .55], [47.6, 32.4, 2.4, F, .4], [47.7, 26.7, 3.6, F, .95], [52.3, 26.7, 3.6, F, .95], [50, 28.4, 3.6, VI, .45]];
  M2.haces = LZ.filter(l => l[3] !== F).map(([x, y, r, c]) => [x, altura(Math.floor(x), Math.floor(y)), y, r * .72, 5.8, c === CI ? '#8fa0d8' : '#9a84d8', .14]); g.add(guijarros(true), manchas(true), aguaSuelta(), charcos(LZ));
};
