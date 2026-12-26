// Niveles. x crece hacia la derecha; y crece hacia la cámara. Una casilla = 1 m.
// # muro alto  | pretil bajo  c bloque bajo (tapa a quien va en sigilo)  C columna  P plataforma  ~ agua  s escondite  1 2 3 peldaños  A B X rejas (se ve a través; X no se abre)  . suelo
let NIV = null, MAP = [], W = 1, H = 1, WX = 0, WR = 1, EXIT = {}, DX = 4, GUARDS = [], ELVES = [], TALL = [], LOW = [], FL = [], WAT = [], HID = [], STA = [], HT = [], REJ = [], ALTURAS = [0];
const PH = 1.2, EL = 0, SL = Math.PI / 2, WL = Math.PI, NL = -Math.PI / 2;
const at = (x, y) => MAP[y]?.[x - WX] ?? '#';
const NIVELES = {
  sala: {
    titulo: 'Sala de pruebas', meta: ['Llega a la puerta'], puerta: 4, exit: { x0: 3, x1: 7, y0: 0, y1: 2.3 },
    mapa: ['##########', '#........|', '#........|', '#.c....c.|', '#........|', '#..C.....|', '#......c.|', '#........|', '#.c..c...|', '#........|', '#........|', '||||||||||'],
    guardias: [
      { id: 'g1', kind: 'ln', name: 'La patrulla', wp: [{ x: 1.7, y: 7.4, look: [[SL, 1.8]] }, { x: 8.2, y: 5.4, look: [[SL, 1.8]] }] },
      { id: 'g2', kind: 'ce', name: 'El centinela', wp: [{ x: 5.5, y: 3.4, look: [[SL, 3.5], [WL - .4, 2.5], [SL, 2], [EL + .4, 2.5]] }] }
    ],
    elfos: [{ id: 'es', name: 'Guerrero', x: 4.5, y: 10.4, skill: 'chain', locked: ['Desviar', 'Duelo'] }]
  }
};
// alt(x, y, c): altura del suelo; tope(x, y, c): altura a la que un muro deja de tapar
function usaNivel(id) {
  const N = NIV = NIVELES[id]; N.id = id; MAP = N.mapa; W = MAP[0].length; H = MAP.length; WX = N.x0 || 0; WR = WX + W; EXIT = N.exit; DX = N.puerta || 0; GUARDS = N.guardias; ELVES = N.elfos; for (const a of [TALL, LOW, FL, WAT, HID, STA, HT, REJ]) a.length = 0;
  for (let y = 0; y < H; y++) for (let x = WX; x < WR; x++) { const c = MAP[y][x - WX], f = N.alt ? N.alt(x, y, c) : c === 'P' ? PH : 0; TALL.push(c === '#' || c === 'C'); LOW.push(c === 'c' || c === '|'); WAT.push(c === '~'); HID.push(c === 's'); STA.push(c === '1' || c === '2' || c === '3'); REJ.push('ABDEX'.includes(c) ? c : 0); FL.push(f); HT.push(N.tope ? N.tope(x, y, c) : 99); }
  ALTURAS = [...new Set(FL)].sort((a, b) => b - a);
}
// locked: habilidades que se desbloquean más adelante
const SKILLS = {
  hueso: { name: 'Hueso afilado', r: 2.3, cd: 3, tip: 'Golpea a quien pase a tu lado.' },
  chain: { name: 'Encadenar', r: 4.5, cd: 16, tip: 'Toca a un guardia. Si hay otro cerca, caen los dos.' },
  dagger: { name: 'Daga de la Ladrona', r: 5, cd: 14, tip: 'Toca a un guardia a la vista.' },
  swap: { name: 'Intercambiar', r: 8, cd: 14, tip: 'Toca al primer personaje: elfo o guardia.', tip2: 'Ahora toca al segundo.' }
};
usaNivel('sala');
