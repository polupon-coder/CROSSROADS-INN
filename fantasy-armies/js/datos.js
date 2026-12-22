// FANTASY ARMIES — datos del juego: razas, categorías de unidades, generales, terrenos y objetos de mapa.
// Todos los valores son configurables: el resto del juego los lee de aquí.

export const RAZAS = [
  { id: 'humanos',   nombre: 'Humanos',   color: '#3d6fd6', bandera: 'bandera_humanos',   estandarte: 'estandarte_humanos',   desc: 'Equilibrados y disciplinados.',
    mod: { hp: 1.05, atk: 1.05, def: 1.035, vel: 1, alc: 1, prec: 0.01 }, altura: 1.8,
    estrella: 'lanceros', extra: { lanceros: { hp: 1.13, def: 1.26, atk: 1.1, antiCab: 1.3 } } },
  { id: 'elfos',     nombre: 'Elfos',     color: '#9b5de5', bandera: 'bandera_elfos',     estandarte: 'estandarte_elfos',     desc: 'Ágiles, precisos y letales a distancia.',
    mod: { hp: 0.97, atk: 1.02, def: 0.95, vel: 1.1, alc: 1.15, prec: 0.12 }, altura: 1.9,
    estrella: 'arqueros', extra: { arqueros: { atk: 1.3, alc: 1.12, prec: 0.08, cad: 0.9 } } },
  { id: 'enanos',    nombre: 'Enanos',    color: '#2bb3c0', bandera: 'bandera_enanos',    estandarte: 'estandarte_enanos',    desc: 'Duros como la roca. Lentos pero resistentes.',
    mod: { hp: 1.08, atk: 1, def: 1.12, vel: 0.85, alc: 1, prec: 0 }, altura: 1.4,
    estrella: 'infanteria', extra: { infanteria: { hp: 1.1, def: 1.2, atk: 1.05 } } },
  { id: 'orcos',     nombre: 'Orcos',     color: '#c0392b', bandera: 'bandera_orcos',     estandarte: 'estandarte_orcos',     desc: 'Brutales en el cuerpo a cuerpo.',
    mod: { hp: 1.08, atk: 1.12, def: 0.88, vel: 1, alc: 1, prec: -0.05 }, altura: 2.1,
    estrella: 'colosos', extra: { colosos: { hp: 1.2, atk: 1.3, vel: 1.1 } } },
  { id: 'gnomos',    nombre: 'Gnomos',    color: '#16a596', bandera: 'bandera_gnomos',    estandarte: 'estandarte_gnomos',    desc: 'Ingenieros: artillería y máquinas superiores.',
    mod: { hp: 0.99, atk: 1.015, def: 1.01, vel: 0.95, alc: 1.05, prec: 0.05 }, altura: 1.15,
    estrella: 'artilleria', extra: { artilleria: { atk: 1.45, cad: 0.72, alc: 1.1, hp: 1.15 }, colosos: { atk: 1.2, hp: 1.1 }, arcanistas: { atk: 1.1 } } },
  { id: 'bestiales', nombre: 'Bestiales', color: '#e67e22', bandera: 'bandera_bestiales', estandarte: 'estandarte_bestiales', desc: 'Rápidos y feroces. Cargas devastadoras.',
    mod: { hp: 1.09, atk: 1.1, def: 0.94, vel: 1.15, alc: 0.95, prec: -0.05, carga: 1.25 }, altura: 2.2,
    estrella: 'caballeria', extra: { caballeria: { hp: 1.15, atk: 1.2, vel: 1.12, carga: 1.3 } } },
  { id: 'silvanos',  nombre: 'Silvanos',  color: '#7d9b2f', bandera: 'bandera_silvanos',  estandarte: 'estandarte_silvanos',  desc: 'Guardianes del bosque. Se regeneran.',
    mod: { hp: 1.2, atk: 0.95, def: 1, vel: 0.95, alc: 1, prec: 0, regen: 0.4 }, altura: 2.0,
    estrella: 'arcanistas', extra: { arcanistas: { hp: 1.1, atk: 1.08, cad: 0.92 } } },
];
export const RAZA = Object.fromEntries(RAZAS.map(r => [r.id, r]));
// Goblins ladrones: bandas neutrales que no se eligen en el menú (ver js/goblins.js)
RAZA.goblins = { id: 'goblins', nombre: 'Goblins', color: '#8fbf3a', bandera: 'bandera_orcos', estandarte: 'estandarte_goblins', desc: 'Ladrones del bosque.',
  mod: { hp: 0.72, atk: 0.85, def: 0.8, vel: 1.4, alc: 1, prec: 0 }, altura: 1.15, extra: {} };

// Categorías de unidades. Las estadísticas son por integrante.
// n: integrantes · coste: puntos · hp: salud · atk: ataque · def: defensa · vel: m/s · alc: alcance (m)
// cad: segundos entre ataques · tipo: 'cac' cuerpo a cuerpo, 'arco' proyectil, 'magia' área, 'canon' área parabólica
export const CATEGORIAS = [
  { id: 'infanteria', nombre: 'Infantería', modelo: 'infanteria', n: 6, coste: 7, hp: 150, atk: 10.5, def: 5, vel: 3.2, alc: 1.6, cad: 1.2, tipo: 'cac', radio: 0.45, sep: 1.5, cols: 3,
    desc: 'Línea de batalla versátil.', bandera: true },
  { id: 'lanceros', nombre: 'Lanceros', modelo: 'lancero', n: 6, coste: 7, hp: 150, atk: 9, def: 6, vel: 3.0, alc: 2.6, cad: 1.3, tipo: 'cac', radio: 0.45, sep: 1.5, cols: 3,
    antiCab: 3.2, desc: 'Frenan cargas. Letales contra caballería.', bandera: true },
  { id: 'caballeria', nombre: 'Caballería', modelo: 'caballeria', n: 6, coste: 10, hp: 160, atk: 9, def: 4, vel: 7.0, alc: 1.9, cad: 1.3, tipo: 'cac', radio: 1.15, sep: 3.4, cols: 3,
    carga: 2.2, masa: 3, desc: 'Rápida. Cargas por los flancos.', bandera: true },
  { id: 'arqueros', nombre: 'Arqueros', modelo: 'arquero', n: 6, coste: 8, hp: 105, atk: 9, def: 2, vel: 3.2, alc: 21, cad: 2.2, tipo: 'arco', prec: 0.62, cac: 3, radio: 0.45, sep: 1.6, cols: 3,
    desc: 'Disparan a gran distancia. Frágiles de cerca.', bandera: true },
  { id: 'arcanistas', nombre: 'Arcanistas', modelo: 'mago', n: 1, coste: 7, hp: 320, atk: 30, def: 3, vel: 3.0, alc: 16, cad: 3.0, tipo: 'magia', area: 3.2, prec: 0.85, perfora: 0.5, cac: 5, radio: 0.6, sep: 2.0, cols: 1,
    desc: 'Hechicero: daña en área, cura a las tropas heridas cercanas y destroza a los colosos.', bandera: true },
  { id: 'artilleria', nombre: 'Artillería', modelo: 'artilleria', n: 1, coste: 8, hp: 420, atk: 44, def: 3, vel: 1.7, alc: 34, minAlc: 7, cad: 6, tipo: 'canon', area: 3.8, prec: 0.5, cac: 3, radio: 1.5, sep: 5, cols: 1,
    mecanica: true, desc: 'Gran alcance y daño de área. Indefensa de cerca.', bandera: false },
  { id: 'colosos', nombre: 'Colosos', modelo: 'golem', n: 1, coste: 9, hp: 950, atk: 30, def: 9, vel: 2.6, alc: 2.9, cad: 2.0, tipo: 'cac', golpes: 3, radio: 1.6, sep: 4, cols: 1,
    masa: 10, mecanica: true, desc: 'Gigante que arrasa varias filas de un golpe.', bandera: false },
];
export const CATEGORIA = Object.fromEntries(CATEGORIAS.map(c => [c.id, c]));

// Debilidades: daño extra que recibe una categoría (clave) de un atacante concreto.
//  · la caballería sufre mucho contra los lanceros
//  · la artillería, trabada en cuerpo a cuerpo, cae rápido ante la infantería
//  · la magia arcana destroza a los colosos
export const DEBILIDADES = {
  caballeria: { lanceros: 1.8 },
  artilleria: { infanteria: 2.5, lanceros: 1.6, caballeria: 1.8 },
  colosos: { arcanistas: 4 },
};

// Octava categoría, exclusiva de ASESINATO DEL GENERAL.
export const GENERAL_BASE = { id: 'general', nombre: 'General', modelo: 'general', n: 1, coste: 0, hp: 350, atk: 9, def: 6, vel: 3.8, alc: 2, cad: 1.0, tipo: 'cac',
  radio: 0.7, sep: 2, cols: 1, liderazgo: 12, recarga: 45, bandera: false };

// Generales por raza: modificadores, aura pasiva (radio de liderazgo) y habilidad activa.
// aura/efecto: multiplicadores aplicados a las tropas aliadas dentro del radio.
export const GENERALES = {
  humanos:   { nombre: 'Caballero comandante', mod: { hp: 1, atk: 1, def: 1.1, vel: 1 },
    aura: { def: 1.15, atk: 1.05 }, habilidad: { nombre: 'Disciplina de batalla', radio: 16, dur: 12, recarga: 45, efecto: { def: 1.35, atk: 1.15 },
    desc: '+35% defensa y +15% ataque a las tropas cercanas.' } },
  elfos:     { nombre: 'Comandante elfo', mod: { hp: 0.9, atk: 1, def: 0.9, vel: 1.25 },
    aura: { prec: 0.1, atkDist: 1.1 }, habilidad: { nombre: 'Precisión ancestral', radio: 20, dur: 12, recarga: 45, efecto: { prec: 0.35, atkDist: 1.3 },
    desc: 'Los ataques a distancia cercanos aciertan casi siempre y hacen +30% de daño.' } },
  enanos:    { nombre: 'Señor de la guerra', mod: { hp: 1.3, atk: 1, def: 1.35, vel: 0.85 },
    aura: { def: 1.2 }, habilidad: { nombre: 'Defensa inquebrantable', radio: 16, dur: 12, recarga: 45, efecto: { def: 1.7, antiCarga: true },
    desc: '+70% defensa e inmunidad a las cargas.' } },
  orcos:     { nombre: 'Caudillo', mod: { hp: 1.15, atk: 1.35, def: 0.95, vel: 1 },
    aura: { atk: 1.12 }, habilidad: { nombre: 'Furia de guerra', radio: 30, dur: 12, recarga: 45, efecto: { atk: 1.45, vel: 1.15 },
    desc: '+45% ataque y +15% velocidad a todo el ejército cercano.' } },
  gnomos:    { nombre: 'Comandante ingeniero', mod: { hp: 0.85, atk: 0.9, def: 1, vel: 1 },
    aura: { atkMec: 1.2, cadMec: 0.9 }, habilidad: { nombre: 'Sobrecarga mecánica', radio: 40, dur: 12, recarga: 45, efecto: { atkMec: 1.3, cadMec: 0.5 },
    desc: 'La artillería y los colosos atacan el doble de rápido y con +30% de daño.' } },
  bestiales: { nombre: 'Líder de la manada', mod: { hp: 1.1, atk: 1.15, def: 0.9, vel: 1.3 },
    aura: { vel: 1.1, carga: 1.2 }, habilidad: { nombre: 'Llamada de la manada', radio: 18, dur: 12, recarga: 45, efecto: { vel: 1.35, carga: 1.6 },
    desc: '+35% velocidad y cargas un 60% más fuertes.' } },
  silvanos:  { nombre: 'Guardián ancestral', mod: { hp: 1.3, atk: 0.95, def: 1.1, vel: 0.9 },
    aura: { regen: 0.8 }, habilidad: { nombre: 'Regeneración natural', radio: 16, dur: 12, recarga: 45, efecto: { regenPct: 0.035, def: 1.15 },
    desc: 'Las tropas cercanas recuperan un 3,5% de su salud por segundo.' } },
};

// Radio del cuerpo de cada modelo (m, medido sobre el modelo a su tamaño, entre el percentil 70 y el 90 de su silueta con armas): evita que los soldados se solapen.
// Solo se anotan los que superan el radio de su categoría; la artillería, como mucho 3 m.
export const RADIO_CUERPO = { humanos_infanteria: 0.61, humanos_artilleria: 2.35, humanos_golem: 2.19, elfos_infanteria: 0.54, elfos_artilleria: 1.95, elfos_golem: 2.04, enanos_infanteria: 0.58, enanos_arquero: 0.57, enanos_artilleria: 2.05, enanos_golem: 1.87, orcos_infanteria: 0.94, orcos_lancero: 0.67, orcos_arquero: 0.71, orcos_mago: 0.8, orcos_artilleria: 2.85, orcos_caballeria: 2.2, bestiales_caballeria: 1.8, orcos_golem: 1.86, gnomos_artilleria: 1.85, gnomos_golem: 1.92, bestiales_infanteria: 0.78, bestiales_lancero: 0.56, bestiales_arquero: 0.66, bestiales_mago: 0.7, bestiales_artilleria: 3.0, silvanos_infanteria: 0.51, silvanos_lancero: 0.5, silvanos_arquero: 0.52, silvanos_mago: 0.65, silvanos_artilleria: 2.8, silvanos_golem: 1.74 };

// Estadísticas finales de un integrante de una categoría para una raza.
export const RITMO_MARCHA = 0.65; // las tropas se mueven más despacio
export function stats(razaId, catId) {
  const r = RAZA[razaId];
  const base = catId === 'general' ? GENERAL_BASE : CATEGORIA[catId];
  const m = r.mod, x = (r.extra && r.extra[catId]) || {};
  const s = { ...base };
  s.hp = Math.round(base.hp * m.hp * (x.hp || 1));
  s.atk = base.atk * m.atk * (x.atk || 1);
  s.def = base.def * m.def * (x.def || 1);
  s.vel = base.vel * m.vel * (x.vel || 1) * RITMO_MARCHA;
  s.cad = base.cad * (x.cad || 1);
  if (base.tipo !== 'cac') s.alc = base.alc * m.alc * (x.alc || 1);
  s.prec = Math.min(0.97, (base.prec || 0.85) + (m.prec || 0) + (x.prec || 0));
  s.carga = (base.carga || 1) * (base.carga ? (m.carga || 1) * (x.carga || 1) : 1);
  if (x.antiCab && base.antiCab) s.antiCab = base.antiCab * x.antiCab;
  s.estrella = r.estrella === catId; // tropa destacada de la raza
  s.regen = m.regen || 0;
  const rc = RADIO_CUERPO[modeloDe(razaId, catId)];
  if (rc) { s.radio = rc; s.sep = Math.max(base.sep, rc * 2 + 0.25); } // hueco suficiente entre soldados para que no se metan unos en otros
  if (catId === 'general') {
    const g = GENERALES[razaId].mod;
    s.hp = Math.round(base.hp * g.hp); s.atk = base.atk * g.atk; s.def = base.def * g.def; s.vel = base.vel * g.vel * RITMO_MARCHA;
  }
  return s;
}

export function modeloDe(razaId, catId) {
  const base = catId === 'general' ? GENERAL_BASE : CATEGORIA[catId];
  return `${razaId}_${base.modelo}`;
}

export const EQUIPO_GOBLINS = 9; // bandas neutrales: fuera del rango de los ejércitos (0…6)
export const MAX_EJERCITOS = 7; // tú y hasta 6 rivales
// color de cada ejército en pantalla: tú (azul), rivales (rojo, naranja, violeta, amarillo, rosa, blanco) y goblins (verde, el último)
export const COLORES_EQUIPO = [0x4aa3ff, 0xff4a3d, 0xff9a2e, 0xb06bff, 0xf2d43a, 0xff5fb8, 0xe8e8e8, 0x9ad63a];
export const ESCALA_TROPAS = 1.2; // tamaño visual de las tropas (no cambia el juego)
export const ANCHO_PUENTE = 1.3; // los puentes son algo más anchos que el modelo original (paso y dibujo)
// Tamaño en el mundo (metros) de cada modelo, en proporción con la infantería:
// el jinete de la caballería y la dotación de la artillería tienen la talla de un soldado de a pie.
// Ajuste por modelo (cada artillería y cada arcanista tienen proporciones distintas en su archivo)
// caballería: la altura total incluye la montura; ajustado modelo a modelo para que el jinete tenga la talla de su infantería
const CAB_ESCALA = { humanos: 1.3, orcos: 1.9, elfos: 1.32, enanos: 1.38, gnomos: 1.45, bestiales: 1.38, silvanos: 1.55 };
const ART_ESCALA = { humanos: 0.96, elfos: 0.92, enanos: 1.04, orcos: 1.6, gnomos: 1.26, bestiales: 1.65, silvanos: 1.23 };
const ARC_ESCALA = { humanos: 1.16, elfos: 1.1, enanos: 1.3, orcos: 1.1, gnomos: 1.43, bestiales: 1.0, silvanos: 0.99 };
// general: misma talla que sus soldados (el silvano va montado)
const GEN_ESCALA = { humanos: 1.06, elfos: 0.96, enanos: 0.97, orcos: 1.12, gnomos: 1.15, bestiales: 1.15, silvanos: 1.3 };
export function alturaModelo(razaId, catId) {
  const h = RAZA[razaId].altura * ESCALA_TROPAS;
  switch (catId) {
    case 'caballeria': return h * (CAB_ESCALA[razaId] || 1.15);
    case 'colosos': return 3.6 * ESCALA_TROPAS;
    case 'artilleria': return h * (ART_ESCALA[razaId] || 1.2); // ajustado modelo a modelo: la dotación con la talla de la infantería
    case 'arcanistas': return h * (ARC_ESCALA[razaId] || 1.1); // figura con la talla de la infantería
    case 'general': return h * (GEN_ESCALA[razaId] || 1.1);
    default: return h;
  }
}

// Tipos de suelo. vel: multiplicador de velocidad · cobertura: probabilidad de esquivar proyectiles
export const SUELOS = [
  { id: 0, clave: 'prado',    nombre: 'Prado',          tex: 'tex/cesped.webp',            vel: 1,    color: '#7f9a3e' },
  { id: 1, clave: 'bosque',   nombre: 'Suelo de bosque', tex: 'tex/cesped.webp',          vel: 0.8,  cobertura: 0.35, color: '#4e5a2a' },
  { id: 2, clave: 'tierra',   nombre: 'Arena',          tex: 'tex/arena.webp',      vel: 1,    color: '#a98a55' },
  { id: 3, clave: 'camino',   nombre: 'Camino de tierra', tex: 'tex/arena.webp', vel: 1.2,  color: '#c9ad7c' },
  { id: 4, clave: 'piedra',   nombre: 'Empedrado',      tex: 'tex/granito_claro.webp', vel: 1.15, color: '#9b978c' },
  { id: 5, clave: 'roca',     nombre: 'Roca',           tex: 'tex/granito_claro.webp',    vel: 0.7,  color: '#7d7466' },
  { id: 6, clave: 'pantano',  nombre: 'Pantano / vado', tex: 'tex/cantos_musgo.webp',     vel: 0.55, color: '#5d6b3a' },
  { id: 7, clave: 'agua',     nombre: 'Agua profunda',  tex: 'tex/arena_rio.webp',        vel: 0,    color: '#3f7fb0', agua: true },
  { id: 8, clave: 'lava',     nombre: 'Río de lava',    tex: 'tex/lava.webp',             vel: 0,    color: '#e0521c', agua: true, lava: true },
];

// Objetos de escenario. archivo: assets/props/<archivo>.glb · alto: altura en metros a escala 1
// ancho: si se da, se escala por la mayor medida horizontal en vez de por la altura
// bloqueo: radio que bloquea el paso (m, a escala 1); 0 = no bloquea · puente: hace transitable el agua
export const OBJETOS = [
  { id: 'arbol_normal_01', nombre: 'Árbol 1', grupo: 'Árboles', alto: 8, bloqueo: 0.8 },
  { id: 'arbol_normal_02', nombre: 'Árbol 2', grupo: 'Árboles', alto: 8.5, bloqueo: 0.8 },
  { id: 'arbol_normal_03', nombre: 'Árbol 3', grupo: 'Árboles', alto: 7.5, bloqueo: 0.8 },
  { id: 'arbol_tipo_b_01', nombre: 'Árbol B', grupo: 'Árboles', alto: 9, bloqueo: 0.8 },
  { id: 'arbol_tipo_c_01', nombre: 'Árbol C', grupo: 'Árboles', alto: 9.5, bloqueo: 0.9 },
  { id: 'arbol_diferente', nombre: 'Árbol singular', grupo: 'Árboles', alto: 10, bloqueo: 1 },
  { id: 'arbol_diferente_02', nombre: 'Árbol singular 2', grupo: 'Árboles', alto: 8, bloqueo: 0.8 },
  { id: 'arbol_roto', nombre: 'Árbol roto', grupo: 'Árboles', alto: 5, bloqueo: 0.8 },
  { id: 'arbol_roto_02', nombre: 'Árbol roto 2', grupo: 'Árboles', alto: 4.5, bloqueo: 0.8 },
  { id: 'arbol_roto_03', nombre: 'Tronco caído', grupo: 'Árboles', alto: 2.5, bloqueo: 1.2 },
  { id: 'casa_arbol', nombre: 'Casa árbol', grupo: 'Árboles', alto: 13, bloqueo: 3.5 },
  { id: 'planta_01', nombre: 'Planta', grupo: 'Plantas', alto: 1.6, bloqueo: 0 },
  { id: 'planta_base', nombre: 'Matorral', grupo: 'Plantas', alto: 1.2, bloqueo: 0 },
  { id: 'planta_flor_01', nombre: 'Flores', grupo: 'Plantas', alto: 1.4, bloqueo: 0 },
  { id: 'planta_palmera', nombre: 'Palmera', grupo: 'Plantas', alto: 9, bloqueo: 0.7 },
  { id: 'planta_palmera_02', nombre: 'Palmera alta', grupo: 'Plantas', alto: 11, bloqueo: 0.7 },
  { id: 'planta_palmera_03', nombre: 'Palmera joven', grupo: 'Plantas', alto: 5, bloqueo: 0.6 },
  { id: 'monticulo_verde', nombre: 'Montículo', grupo: 'Plantas', ancho: 8, bloqueo: 3 },
  { id: 'roca_alta', nombre: 'Roca alta', grupo: 'Rocas', alto: 7, bloqueo: 2.4 },
  { id: 'roca_alta_02', nombre: 'Roca alta 2', grupo: 'Rocas', alto: 7, bloqueo: 2.4 },
  { id: 'rocas_normal', nombre: 'Rocas', grupo: 'Rocas', alto: 2.5, bloqueo: 2 },
  { id: 'rocas_media', nombre: 'Rocas medianas', grupo: 'Rocas', alto: 3.5, bloqueo: 2.5 },
  { id: 'rocas_pico', nombre: 'Pico rocoso', grupo: 'Rocas', alto: 8, bloqueo: 2.5 },
  { id: 'rocas_desfiladero', nombre: 'Pared de desfiladero', grupo: 'Rocas', ancho: 16, bloqueo: 5 },
  { id: 'roca_tipo_b_01', nombre: 'Roca B1', grupo: 'Rocas', alto: 2, bloqueo: 1.2 },
  { id: 'roca_tipo_b_02', nombre: 'Roca B2', grupo: 'Rocas', alto: 2, bloqueo: 1.2 },
  { id: 'roca_tipo_b_03', nombre: 'Roca B3', grupo: 'Rocas', alto: 2.2, bloqueo: 1.2 },
  { id: 'roca_tipo_b_04', nombre: 'Roca B4', grupo: 'Rocas', alto: 2.2, bloqueo: 1.2 },
  { id: 'roca_ipo_b_05', nombre: 'Roca B5', grupo: 'Rocas', alto: 2.4, bloqueo: 1.2 },
  { id: 'roca_tipo_c_pack', nombre: 'Pedregal', grupo: 'Rocas', ancho: 7, bloqueo: 0, oculto: true }, // agrupado: en el editor van sus piezas sueltas
  { id: 'piedra_01', nombre: 'Piedra 1', grupo: 'Piedras', alto: 2.42, bloqueo: 1.3 },
  { id: 'piedra_02', nombre: 'Piedra 2', grupo: 'Piedras', alto: 1.58, bloqueo: 1.2 },
  { id: 'piedra_03', nombre: 'Piedra 3', grupo: 'Piedras', alto: 1.25, bloqueo: 0.6 },
  { id: 'piedra_04', nombre: 'Piedra 4', grupo: 'Piedras', alto: 0.99, bloqueo: 0 },
  { id: 'piedra_05', nombre: 'Piedra 5', grupo: 'Piedras', alto: 1.78, bloqueo: 0.9 },
  { id: 'piedra_06', nombre: 'Piedra 6', grupo: 'Piedras', alto: 0.93, bloqueo: 0 },
  { id: 'piedra_07', nombre: 'Piedra 7', grupo: 'Piedras', alto: 2.56, bloqueo: 1.2 },
  { id: 'piedra_08', nombre: 'Piedra 8', grupo: 'Piedras', alto: 0.64, bloqueo: 0 },
  { id: 'piedra_09', nombre: 'Piedra 9', grupo: 'Piedras', alto: 1.71, bloqueo: 1.2 },
  { id: 'piedra_10', nombre: 'Piedra 10', grupo: 'Piedras', alto: 0.7, bloqueo: 0.7 },
  { id: 'piedra_11', nombre: 'Piedra 11', grupo: 'Piedras', alto: 2.56, bloqueo: 0.8 },
  { id: 'piedra_12', nombre: 'Piedra 12', grupo: 'Piedras', alto: 0.59, bloqueo: 0 },
  { id: 'piedra_13', nombre: 'Piedra 13', grupo: 'Piedras', alto: 1.94, bloqueo: 0.6 },
  { id: 'piedra_14', nombre: 'Piedra 14', grupo: 'Piedras', alto: 2.37, bloqueo: 1.1 },
  { id: 'piedra_15', nombre: 'Piedra 15', grupo: 'Piedras', alto: 0.82, bloqueo: 0 },
  { id: 'piedra_16', nombre: 'Piedra 16', grupo: 'Piedras', alto: 2.03, bloqueo: 0.6 },
  { id: 'roca_orca_normal', nombre: 'Roca orca', grupo: 'Rocas', alto: 4, bloqueo: 2 },
  { id: 'roca_orca_oscura', modelo: 'roca_orca_grande', nombre: 'Roca orca oscura', grupo: 'Rocas', alto: 6, bloqueo: 3 },
  { id: 'roca_orca_grande', nombre: 'Roca orca grande', grupo: 'Rocas', alto: 7, bloqueo: 3.5 },
  { id: 'roca_orca_alta_02', nombre: 'Roca orca alta', grupo: 'Rocas', alto: 9, bloqueo: 2.5 },
  { id: 'roca_orca_plana', nombre: 'Roca orca plana', grupo: 'Rocas', ancho: 9, bloqueo: 3.5 },
  { id: 'roca_orca_desfiladero', nombre: 'Desfiladero orco', grupo: 'Rocas', ancho: 16, bloqueo: 5.5 },
  { id: 'roca_orca_especial', nombre: 'Roca orca especial', grupo: 'Rocas', alto: 6, bloqueo: 2.5 },
  { id: 'puente_01', nombre: 'Puente 1', grupo: 'Puentes', largo: 16, bloqueo: 0, puente: true },
  { id: 'puente_02', nombre: 'Puente 2', grupo: 'Puentes', largo: 16, bloqueo: 0, puente: true },
  { id: 'puente_03', nombre: 'Puente 3', grupo: 'Puentes', largo: 16, bloqueo: 0, puente: true },
  { id: 'ruinas_arcos', nombre: 'Arcos en ruinas', grupo: 'Ruinas', alto: 7, bloqueo: 2 },
  { id: 'ruinas_muro', nombre: 'Muro en ruinas', grupo: 'Ruinas', ancho: 9, bloqueo: 3 },
  { id: 'ruinas_muro_02', nombre: 'Muro en ruinas 2', grupo: 'Ruinas', alto: 5, bloqueo: 2.5 },
  { id: 'ruinas_muro_03', nombre: 'Muro en ruinas 3', grupo: 'Ruinas', ancho: 10, bloqueo: 3 },
  { id: 'ruinas_pilares', nombre: 'Pilares', grupo: 'Ruinas', alto: 6, bloqueo: 2 },
  { id: 'ruinas_torre', nombre: 'Torre en ruinas', grupo: 'Ruinas', alto: 11, bloqueo: 3.5 },
  { id: 'ruinas_zona', nombre: 'Suelo en ruinas', grupo: 'Ruinas', ancho: 22, bloqueo: 0 },
  { id: 'ruinas_varias', nombre: 'Ruinas varias', grupo: 'Ruinas', ancho: 16, bloqueo: 3, oculto: true },
  { id: 'ruina_pieza_01', nombre: 'Pilar roto', grupo: 'Ruinas', alto: 4.58, bloqueo: 1.6 },
  { id: 'ruina_pieza_02', nombre: 'Arco roto', grupo: 'Ruinas', alto: 4.73, bloqueo: 2.0 },
  { id: 'ruina_pieza_03', nombre: 'Esquina rota', grupo: 'Ruinas', alto: 4.07, bloqueo: 1.4 },
  { id: 'ruina_pieza_04', nombre: 'Muro roto', grupo: 'Ruinas', alto: 3.71, bloqueo: 1.8 },
  { id: 'muro_ruina', nombre: 'Muro en ruinas', grupo: 'Ruinas', ancho: 10, bloqueo: 2.5 },
  { id: 'esquina_ruina', nombre: 'Esquina en ruinas', grupo: 'Ruinas', ancho: 9, bloqueo: 3 },
  { id: 'arco_ruina', nombre: 'Arco en ruinas', grupo: 'Ruinas', ancho: 11, bloqueo: 2 },
  { id: 'columnata_ruina', nombre: 'Columnata', grupo: 'Ruinas', ancho: 11, bloqueo: 1.5 },
  { id: 'ruina_grande', nombre: 'Gran ruina', grupo: 'Ruinas', ancho: 20, bloqueo: 6 },
  { id: 'plataforma_redonda', nombre: 'Plataforma redonda', grupo: 'Ruinas', ancho: 12, bloqueo: 5.5 },
  { id: 'plataforma_cuadrada', nombre: 'Plataforma cuadrada', grupo: 'Ruinas', ancho: 12, bloqueo: 5.5 },
  { id: 'ruina_humana', nombre: 'Casa humana derruida', grupo: 'Ruinas', escala: 1, bloqueo: 4.6 },
  { id: 'ruina_humana_02', nombre: 'Casa humana hundida', grupo: 'Ruinas', escala: 1, bloqueo: 4.6 },
  { id: 'ruina_humana_03', nombre: 'Casa humana quemada', grupo: 'Ruinas', escala: 1, bloqueo: 4.6 },
  { id: 'ruina_elfa', nombre: 'Sala élfica en ruinas', grupo: 'Ruinas', escala: 1, bloqueo: 4.2 },
  { id: 'ruina_elfa_02', nombre: 'Torre élfica rota', grupo: 'Ruinas', escala: 1, bloqueo: 2.2 },
  { id: 'ruina_elfa_03', nombre: 'Casa élfica en ruinas', grupo: 'Ruinas', escala: 1, bloqueo: 4.0 },
  { id: 'ruina_elfa_04', nombre: 'Arco élfico roto', grupo: 'Ruinas', escala: 1, bloqueo: 1.0 },
  { id: 'ruina_enana', nombre: 'Casa enana en ruinas', grupo: 'Ruinas', escala: 1, bloqueo: 4.4 },
  { id: 'ruina_enana_02', nombre: 'Torre enana rota', grupo: 'Ruinas', escala: 1, bloqueo: 2.9 },
  { id: 'ruina_enana_03', nombre: 'Forja enana en ruinas', grupo: 'Ruinas', escala: 1, bloqueo: 5.2 },
  { id: 'ruina_orca', nombre: 'Choza orca en ruinas', grupo: 'Ruinas', escala: 1, bloqueo: 3.8 },
  { id: 'ruina_orca_02', nombre: 'Atalaya orca rota', grupo: 'Ruinas', escala: 1, bloqueo: 2.4 },
  { id: 'ruina_orca_03', nombre: 'Tótem orco roto', grupo: 'Ruinas', escala: 1, bloqueo: 0.9 },
  { id: 'ruina_bestial', nombre: 'Tienda bestial rota', grupo: 'Ruinas', escala: 1, bloqueo: 3.4 },
  { id: 'ruina_bestial_02', nombre: 'Tótem bestial roto', grupo: 'Ruinas', escala: 1, bloqueo: 0.9 },
  { id: 'ruina_bestial_03', nombre: 'Campamento bestial abandonado', grupo: 'Ruinas', escala: 1, bloqueo: 3.4 },
  { id: 'ruina_gnoma', nombre: 'Casa gnoma en ruinas', grupo: 'Ruinas', escala: 1, bloqueo: 3.2 },
  { id: 'ruina_gnoma_02', nombre: 'Torre gnoma rota', grupo: 'Ruinas', escala: 1, bloqueo: 2.3 },
  { id: 'ruina_gnoma_03', nombre: 'Torre de engranajes rota', grupo: 'Ruinas', escala: 1, bloqueo: 1.9 },
  { id: 'ruina_silvana', nombre: 'Árbol hogar muerto', grupo: 'Ruinas', escala: 1, bloqueo: 3.4 },
  { id: 'ruina_silvana_02', nombre: 'Cabaña silvana en ruinas', grupo: 'Ruinas', escala: 1, bloqueo: 3.4 },
  { id: 'ruina_silvana_03', nombre: 'Tocón de árbol hogar', grupo: 'Ruinas', escala: 1, bloqueo: 3.4 },
  { id: 'casa_ruina', nombre: 'Casa en ruinas', grupo: 'Edificios', alto: 10.8, bloqueo: 4.8 },
  { id: 'casa_humana', nombre: 'Casa humana', grupo: 'Edificios', alto: 10.8, bloqueo: 5.4 },
  { id: 'casa_humana_01', nombre: 'Casa humana 1', grupo: 'Edificios', alto: 10.8, bloqueo: 5.4 },
  { id: 'casa_humana_02', nombre: 'Casa humana 2', grupo: 'Edificios', alto: 10.8, bloqueo: 5.4 },
  { id: 'casa_humana_03', nombre: 'Casa humana 3', grupo: 'Edificios', alto: 10.8, bloqueo: 5.4 },
  { id: 'obelisco_arcano', nombre: 'Obelisco arcano', grupo: 'Arcano', alto: 8.6, bloqueo: 1.4 },
  { id: 'cristal_arcano', nombre: 'Cristales arcanos', grupo: 'Arcano', alto: 6.5, bloqueo: 2.6 },
  { id: 'circulo_runas', nombre: 'Círculo de runas', grupo: 'Arcano', ancho: 20, bloqueo: 0 },
  // pueblos de cada raza (modelados por código)
  { id: 'molino_humano', nombre: 'Molino', grupo: 'Humanos', alto: 16.2, bloqueo: 3.6 },
  { id: 'pozo_humano', nombre: 'Pozo', grupo: 'Humanos', alto: 3.4, bloqueo: 1.3 },
  { id: 'granero_humano', nombre: 'Granero', grupo: 'Humanos', alto: 9.0, bloqueo: 5.04 },
  { id: 'torre_vigia_humana', nombre: 'Torre de vigía', grupo: 'Humanos', alto: 12.5, bloqueo: 2.2 },
  { id: 'torre_elfa', nombre: 'Torre élfica', grupo: 'Elfos', alto: 17, bloqueo: 2.4 },
  { id: 'casa_elfa', nombre: 'Casa élfica', grupo: 'Elfos', alto: 11.4, bloqueo: 4.56 },
  { id: 'casa_elfa_02', nombre: 'Casa élfica de dos alturas', grupo: 'Elfos', alto: 13, bloqueo: 3.6 },
  { id: 'casa_elfa_03', nombre: 'Sala élfica', grupo: 'Elfos', alto: 10, bloqueo: 4.8 },
  { id: 'casa_elfa_04', nombre: 'Casa élfica de dos torres', grupo: 'Elfos', alto: 13.5, bloqueo: 4.4 },
  { id: 'arco_elfo', nombre: 'Arco élfico', grupo: 'Elfos', alto: 8.4, bloqueo: 0 },
  { id: 'fuente_elfa', nombre: 'Fuente élfica', grupo: 'Elfos', alto: 4.4, bloqueo: 3 },
  { id: 'casa_enana', nombre: 'Casa enana', grupo: 'Enanos', alto: 8.64, bloqueo: 5.04 },
  { id: 'forja_enana', nombre: 'Forja enana', grupo: 'Enanos', alto: 14.76, bloqueo: 6.0 },
  { id: 'torre_enana', nombre: 'Torre enana', grupo: 'Enanos', alto: 12, bloqueo: 3.2 },
  { id: 'choza_orca', nombre: 'Choza orca', grupo: 'Orcos', alto: 8.88, bloqueo: 4.32 },
  { id: 'torre_orca', nombre: 'Atalaya orca', grupo: 'Orcos', alto: 13.6, bloqueo: 2.6 },
  { id: 'totem_orco', nombre: 'Tótem orco', grupo: 'Orcos', alto: 7.2, bloqueo: 0.9 },
  { id: 'estacas_orcas', nombre: 'Estacas', grupo: 'Orcos', ancho: 9, bloqueo: 1.6 },
  { id: 'casa_gnoma', nombre: 'Casa gnoma', grupo: 'Gnomos', alto: 8.88, bloqueo: 3.6 },
  { id: 'casa_gnoma_02', nombre: 'Casa gnoma alta', grupo: 'Gnomos', alto: 10.08, bloqueo: 3.36 },
  { id: 'casa_gnoma_03', nombre: 'Casa gnoma ancha', grupo: 'Gnomos', alto: 6.48, bloqueo: 4.32 },
  { id: 'casa_gnoma_04', nombre: 'Casa gnoma torre', grupo: 'Gnomos', alto: 10.8, bloqueo: 2.52 },
  { id: 'torre_engranaje', nombre: 'Torre de engranajes', grupo: 'Gnomos', alto: 14.5, bloqueo: 2 },
  { id: 'tienda_bestial', nombre: 'Tienda bestial', grupo: 'Bestiales', alto: 6.96, bloqueo: 3.96 },
  { id: 'totem_bestial', nombre: 'Tótem bestial', grupo: 'Bestiales', alto: 8, bloqueo: 0.9 },
  { id: 'hoguera_bestial', nombre: 'Hoguera', grupo: 'Bestiales', alto: 2.4, bloqueo: 1.8 },
  { id: 'hogar_silvano', nombre: 'Árbol hogar', grupo: 'Silvanos', alto: 19.2, bloqueo: 3.84 },
  { id: 'casa_seta', nombre: 'Cabaña de troncos', grupo: 'Silvanos', alto: 7.4, bloqueo: 3.84 },
  { id: 'circulo_silvano', nombre: 'Círculo de piedras', grupo: 'Silvanos', ancho: 25, bloqueo: 0 },
  { id: 'seco_01', nombre: 'Árbol seco', grupo: 'Árboles', alto: 8.5, bloqueo: 0.7 },
  { id: 'seco_02', nombre: 'Árbol seco retorcido', grupo: 'Árboles', alto: 6, bloqueo: 0.6 },
  { id: 'seco_03', nombre: 'Árbol seco de copa plana', grupo: 'Árboles', alto: 6.5, bloqueo: 0.7 },
  { id: 'cristal_morado', nombre: 'Cristales morados', grupo: 'Arcano', alto: 4.2, bloqueo: 1.4 },
  { id: 'cristal_morado_02', nombre: 'Gran cristal morado', grupo: 'Arcano', alto: 7, bloqueo: 1.6 },
  { id: 'cristal_morado_03', nombre: 'Cristalitos morados', grupo: 'Arcano', alto: 1.6, bloqueo: 0 },
  { id: 'orcos_edificio_01', nombre: 'Fortaleza orca', grupo: 'Edificios', ancho: 16, bloqueo: 6.5 },
];
export const OBJETO = Object.fromEntries(OBJETOS.map(o => [o.id, o]));

export const DIFICULTADES = [
  // fuerza: multiplicador del daño que hace el bot
  { id: 'facil', nombre: 'Fácil', reaccion: 2.3, enfoque: true, flanqueo: false, presupuesto: 0.85, fuerza: 0.92 },
  { id: 'normal', nombre: 'Normal', reaccion: 1.4, enfoque: true, flanqueo: true, presupuesto: 1, fuerza: 1.02 },
  { id: 'dificil', nombre: 'Difícil', reaccion: 0.65, enfoque: true, flanqueo: true, experto: true, presupuesto: 1.15, fuerza: 1.12 },
];

export const DURACIONES = [{ s: 600, t: '10 minutos' }, { s: 900, t: '15 minutos' }, { s: 0, t: 'Sin límite' }];
export const PRESUPUESTOS = [100, 150, 200];

export const FORMACIONES = [
  { id: 'linea', nombre: 'Línea', tecla: '1' },
  { id: 'bloque', nombre: 'Bloque', tecla: '2' },
  { id: 'columna', nombre: 'Columna', tecla: '3' },
  { id: 'dispersa', nombre: 'Dispersa', tecla: '4' },
];
export const POSTURAS = [
  { id: 'agresiva', nombre: 'Agresiva', desc: 'Persigue y ataca a los enemigos cercanos.' },
  { id: 'defensiva', nombre: 'Defensiva', desc: 'Combate lo que llega y vuelve a su puesto.' },
  { id: 'mantener', nombre: 'Mantener', desc: 'No se mueve; solo combate en su sitio.' },
];

// Efectos tácticos del terreno (se explican en las reglas y en la ayuda de la batalla)
export const REGLAS_TERRENO = [
  'Altura: desde arriba los arqueros, magos y cañones disparan un 20% más lejos y hacen hasta un 32% más de daño (+4% por metro). Disparar cuesta arriba resta un 12%. En cuerpo a cuerpo, quien golpea desde arriba hace +15%.',
  'Bosque: las flechas fallan un 35% más y los hechizos hacen un 20% menos. Los silvanos defienden un 20% mejor entre árboles.',
  'Casas: una casa intacta entre el tirador y tus tropas las cubre: las flechas hacen un 55% menos y los hechizos un 40% menos. Las explosiones de cañón y magia derriban las casas y la cobertura desaparece.',
  'Puentes y vados: quien combate sobre un puente o con el agua por las rodillas defiende un 30% peor y golpea un 15% más flojo. Cruza rápido o espera al enemigo al otro lado.',
  'Caminos aceleran la marcha; pantano y roca la frenan; el agua profunda y la lava solo se cruzan por puentes.',
];
