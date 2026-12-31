// Niveles. x crece hacia la derecha; y crece hacia la cámara. Una casilla = 1 m.
// MUN: el mundo del nivel (trazado, alturas, pavimento, luces y montaje)
// # muro alto  | pretil bajo  c bloque bajo (tapa a quien va en sigilo)  C columna  P plataforma  ~ agua  s escondite  1 2 3 peldaños  A B X rejas (se ve a través; X no se abre)  . suelo
let NIV = null, MAP = [], W = 1, H = 1, WX = 0, WR = 1, EXIT = {}, DX = 4, MUN = null, GUARDS = [], ELVES = [], TALL = [], LOW = [], FL = [], WAT = [], HID = [], STA = [], HT = [], REJ = [], ALTURAS = [0], ROMPE = [], CASR = [];
const PH = 1.2, EL = 0, SL = Math.PI / 2, WL = Math.PI, NL = -Math.PI / 2;
const at = (x, y) => MAP[y]?.[x - WX] ?? '#';
const NIVELES = {};
const rompible = e => e[0] === 'muelles' && (e[1] === 0 || e[1] === 2) && e[6]?.length === 1;
// Guardias de la ronda (tres, y dos más por cada acompañante posible), fuera de escena hasta que alguien da aviso (ronda, en sim.js)
function ronda_(N) { const G = N.guardias.filter(g => !BICHOS[g.kind]?.bi && !g.duro && !g.inmune && !g.difunto && !g.yace && !g.reserva && g.alt === undefined && !g.pacto && !['cc', 'gd'].includes(g.kind)), K = [...new Set(G.map(g => g.kind))]; return K.length ? Array.from({ length: 3 + 2 * (N.elfos.length - 1) }, (_, i) => ({ id: 'rz' + (i + 1), kind: K[i % K.length], name: 'La ronda', reserva: 'ronda', wp: [{ ...G[0].wp[0] }] })) : []; }
// alt(x, y, c): altura del suelo; tope(x, y, c): altura a la que un muro deja de tapar
function usaNivel(id) {
  const N = NIV = NIVELES[id]; N.id = id; MUN = N.mundo; MAP = N.mapa; W = MAP[0].length; H = MAP.length; WX = N.x0 || 0; WR = WX + W; EXIT = N.exit; DX = N.puerta || 0; GUARDS = [...N.guardias, ...ronda_(N)]; ELVES = N.elfos; for (const a of [TALL, LOW, FL, WAT, HID, STA, HT, REJ]) a.length = 0;
  for (let y = 0; y < H; y++) for (let x = WX; x < WR; x++) { const c = MAP[y][x - WX], f = N.alt ? N.alt(x, y, c) : c === 'P' ? PH : 0; TALL.push(c === '#' || c === 'C'); LOW.push(c === 'c' || c === '|'); WAT.push(c === '~'); HID.push(c === 's'); STA.push(c === '1' || c === '2' || c === '3'); REJ.push('ABDEFGHX'.includes(c) ? c : 0); FL.push(f); HT.push(N.tope ? N.tope(x, y, c) : 99); }
  ALTURAS = [...new Set(FL)].sort((a, b) => b - a);
  // Barriles y cajas que se pueden romper: i es la pieza (0 barril, 2 cajas) o -1 para los bultos sueltos; c, su casilla
  const Q = MUN.D || MUN, E_ = (Q.enseres || []).filter(rompible); CASR.length = 0; ROMPE = N.n === 1 ? [] : [...E_.map(e => ({ x: e[2], y: e[3], a: e[4] || 0, s: e[5] || 1, i: e[1], c: e[6][0] })), ...(Q.cajas || []).map(([x, y]) => ({ x: x + .5, y: y + .5, i: -1, c: [x, y] }))]; ROMPE.forEach((r, i) => { CASR[r.c[1] * W + r.c[0] - WX] = i + 1; });
}
// locked: habilidades que se desbloquean más adelante
const SKILLS = {
  hueso: { name: 'Hueso afilado', r: 2.3, cd: 3, tip: 'Golpea a quien pase a tu lado.' },
  chain: { name: 'Danza de acero', r: 3.5, cd: 6, max: 3, salto: 3, tip: 'Toca a un guardia: Draek salta sobre él y su cimitarra sigue con los que tenga cerca, hasta tres.' },
  dagger: { name: 'Puñales de Nyra', r: 6, cd: 14, tip: 'Toca a un guardia a la vista.' },
  trampa: { name: 'Trampa', r: 2.5, cd: 9, tip: 'Toca el suelo por donde vayan a pasar: aguanta diez segundos y estalla si alguien pasa cerca.' },
  humo: { name: 'Bomba de humo', r: 7, cd: 18, tip: 'Toca el suelo o a un guardia: dentro del humo nadie ve.' },
  alza: { name: 'Levantar a un caído', r: 6.5, cd: 20, tip: 'Toca un cuerpo: se levanta y pelea por vosotros. También abre lo que solo obedece a los muertos.' },
  sombra: { name: 'Paso de sombra', r: 7.5, cd: 11, tip: 'Toca a un guardia y saldrás a su espalda, o toca el suelo para cruzar: agua, rejas y huecos no estorban.' },
  paso: { name: 'Paso de sombra', r: 7.5, cd: 11, tip: '' },
  swap: { name: 'Intercambiar', r: 8, cd: 14, tip: 'Toca al primer personaje: elfo o guardia.', tip2: 'Ahora toca al segundo.' }
};
