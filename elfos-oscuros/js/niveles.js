// Niveles. x crece hacia la derecha; y crece hacia la cámara. Una casilla = 1 m.
// MUN: el mundo del nivel (trazado, alturas, pavimento, luces y montaje)
// # muro alto  | pretil bajo  c bloque bajo (tapa a quien va en sigilo)  C columna  P plataforma  ~ agua  s escondite  1 2 3 peldaños  A B X rejas (se ve a través; X no se abre)  . suelo
let NIV = null, MAP = [], W = 1, H = 1, WX = 0, WR = 1, EXIT = {}, DX = 4, MUN = null, GUARDS = [], ELVES = [], TALL = [], LOW = [], FL = [], WAT = [], HID = [], STA = [], HT = [], REJ = [], ALTURAS = [0];
const PH = 1.2, EL = 0, SL = Math.PI / 2, WL = Math.PI, NL = -Math.PI / 2;
const at = (x, y) => MAP[y]?.[x - WX] ?? '#';
const NIVELES = {};
// alt(x, y, c): altura del suelo; tope(x, y, c): altura a la que un muro deja de tapar
function usaNivel(id) {
  const N = NIV = NIVELES[id]; N.id = id; MUN = N.mundo; MAP = N.mapa; W = MAP[0].length; H = MAP.length; WX = N.x0 || 0; WR = WX + W; EXIT = N.exit; DX = N.puerta || 0; GUARDS = N.guardias; ELVES = N.elfos; for (const a of [TALL, LOW, FL, WAT, HID, STA, HT, REJ]) a.length = 0;
  for (let y = 0; y < H; y++) for (let x = WX; x < WR; x++) { const c = MAP[y][x - WX], f = N.alt ? N.alt(x, y, c) : c === 'P' ? PH : 0; TALL.push(c === '#' || c === 'C'); LOW.push(c === 'c' || c === '|'); WAT.push(c === '~'); HID.push(c === 's'); STA.push(c === '1' || c === '2' || c === '3'); REJ.push('ABDEFGHX'.includes(c) ? c : 0); FL.push(f); HT.push(N.tope ? N.tope(x, y, c) : 99); }
  ALTURAS = [...new Set(FL)].sort((a, b) => b - a);
}
// locked: habilidades que se desbloquean más adelante
const SKILLS = {
  hueso: { name: 'Hueso afilado', r: 2.3, cd: 3, tip: 'Golpea a quien pase a tu lado.' },
  chain: { name: 'Encadenar', r: 4.5, cd: 16, tip: 'Toca a un guardia. Si hay otro cerca, caen los dos.' },
  dagger: { name: 'Daga de Nyra', r: 5, cd: 14, tip: 'Toca a un guardia a la vista.' },
  trampa: { name: 'Trampa explosiva', r: 2.5, cd: 9, tip: 'Toca el suelo: Malvek la entierra ahí y salta al pisarla un enemigo.' },
  humo: { name: 'Bomba de humo', r: 7, cd: 18, tip: 'Toca el suelo o a un guardia: dentro del humo nadie ve.' },
  alza: { name: 'Levantar a un caído', r: 6.5, cd: 20, tip: 'Toca un cuerpo: se levanta y pelea por vosotros. También abre lo que solo obedece a los muertos.' },
  sombra: { name: 'Paso de sombra', r: 7.5, cd: 11, tip: 'Toca a un guardia y saldrás a su espalda, o toca el suelo para cruzar: agua, rejas y huecos no estorban.' },
  paso: { name: 'Paso de sombra', r: 7.5, cd: 11, tip: '' },
  swap: { name: 'Intercambiar', r: 8, cd: 14, tip: 'Toca al primer personaje: elfo o guardia.', tip2: 'Ahora toca al segundo.' }
};
