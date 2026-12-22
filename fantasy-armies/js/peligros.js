import { dentroRecinto, distEstructura } from './fortaleza.js';
import { elegirClima } from './tiempo.js';
// Peligros del terreno (aparte del dragón):
//  · volcánico: géiseres de lava que revientan cada cierto tiempo; la zona se marca antes, como con el dragón
//  · bosque: un ent (árbol vivo) hacia el centro del mapa que golpea a quien se acerque; la zona del golpe se marca antes
//  · nieve: placas de hielo que se agrietan si hay tropas encima y acaban hundiéndose
//  · cristales lilas: brotan cristales afilados bajo las tropas; la zona se marca antes con un círculo
//  · con lluvia (en cualquier mapa): caen rayos sobre las tropas, también avisados con un círculo
// (en la arena, el dragón se cambia por un gusano gigante: ver dragon.js)
// Las posiciones salen solo del mapa (iguales en anfitrión e invitado), por parejas simétricas para que sea justo.
export const GEISER = { radio: 6, dano: 60, aviso: 3, periodo: 17 };
export const ENT = { alcance: 9, radio: 3.4, dano: 55, aviso: 1.6, espera: 5 };
export const HIELO = { radio: 6, aguante: 8, frio: 18, deshielo: 22 };
export const CRISTAL = { radio: 4.5, dano: 55, aviso: 2.2, cada: 7, inicio: 10 };
export const RAYO = { radio: 3.2, dano: 70, aviso: 1.8, cada: 10, inicio: 8 };

export function tipoPeligro(M) {
  if ((M.objetos || []).filter(o => /^cristal_morado/.test(o.t)).length > 40) return 'cristal';
  if (M.tono === 'volcanico') return 'geiser';
  if (M.tono === 'nieve') return 'hielo';
  if (M.sinEnt) return null;
  if (['selva', 'otono', 'bosque'].includes(M.tono) || (M.objetos || []).filter(o => /^arbol/.test(o.t)).length > 100) return 'ent';
  return null;
}
export const conGusano = M => M.tono === 'arena';

export function peligrosDe(M) {
  if (M._peligros !== undefined) return M._peligros;
  const tipo = tipoPeligro(M);
  if (!tipo) return (M._peligros = null);
  if (tipo === 'cristal') return (M._peligros = { tipo, lista: [] }); // brotan donde estén las tropas: sin sitios fijos
  let s = 11; for (const c of (M.nombre || 'x') + tipo) s = (s * 31 + c.charCodeAt(0)) % 2147483647; s = s || 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const desp = (x, z, m) => (M.zonas.despliegue || []).some(d => x > d.x - m && x < d.x + d.w + m && z > d.z - m && z < d.z + d.h + m);
  const fort = (x, z, r) => M.fortaleza && (dentroRecinto(M.fortaleza, x, z) || M.fortaleza.estructuras.some(e => distEstructura(e, x, z, M.fortaleza) < r + 3));
  const suelo = (x, z) => { const t = M.tipoSuelo(x, z); return !t.agua && !M.enPuente(x, z); };
  const libre = (x, z, r) => { for (let a = 0; a < 6.28; a += 0.8) for (const k of [0, 0.5, 1]) { const px = x + Math.cos(a) * r * k, pz = z + Math.sin(a) * r * k; if (!M.transitable(px, pz) || !suelo(px, pz)) return false; } return true; };
  const arboles = (M.objetos || []).filter(o => /^arbol/.test(o.t));
  const n = tipo === 'ent' ? 2 : tipo === 'geiser' ? (M.ancho * M.alto > 20000 ? 3 : 2) : (M.ancho * M.alto > 20000 ? 3 : 2);
  const sep = tipo === 'ent' ? 40 : 30, lista = [];
  let claro = 6, centro = Math.min(M.ancho, M.alto) * 0.22; // ent: primero en claros amplios y cerca del centro; si no hay, en huecos más pequeños y algo más lejos
  const valida = (x, z) => {
    if (x < 14 || z < 14 || x > M.ancho - 14 || z > M.alto - 14) return false;
    if (desp(x, z, tipo === 'ent' ? 14 : 8) || fort(x, z, 8)) return false;
    if (tipo === 'ent' && Math.hypot(x - M.ancho / 2, z - M.alto / 2) > centro) return false; // uno solo, cerca del centro: a la misma distancia de los dos ejércitos
    if (lista.some(p => Math.hypot(p.x - x, p.z - z) < sep)) return false;
    if (tipo === 'ent') { // al borde de una arboleda: en un hueco transitable con árboles cerca
      if (!M.transitable(x, z) || !suelo(x, z)) return false;
      if ((M.objetos || []).some(o => !/^(arbol|planta)/.test(o.t) && Math.hypot(o.x - x, o.z - z) < 12)) return false; // lejos de casas, rocas y ruinas
      let c = 0; for (const o of arboles) if (Math.hypot(o.x - x, o.z - z) < 14) c++;
      return c >= 5 && !arboles.some(o => Math.hypot(o.x - x, o.z - z) < claro) && libre(x, z, Math.min(2.5, claro - 1)); // en un claro, para que se le vea
    }
    return libre(x, z, tipo === 'hielo' ? HIELO.radio : GEISER.radio * 0.6);
  };
  for (let t = 0; t < 4500 && lista.length < n * 2; t++) {
    if (t === 1500 || t === 3000) { claro -= 1.5; centro *= 1.5; }
    const x = 14 + rnd() * (M.ancho - 28), z = 14 + rnd() * (M.alto - 28), x2 = M.ancho - x, z2 = M.alto - z;
    if (tipo === 'ent') { if (valida(x, z)) { lista.push({ x, z }); break; } continue; }
    if (Math.hypot(x - x2, z - z2) < sep) continue;
    if (!valida(x, z)) continue;
    lista.push({ x, z });
    if (!valida(x2, z2)) { lista.pop(); continue; }
    lista.push({ x: x2, z: z2 });
  }
  lista.forEach((p, i) => { p.i = i; p.x = Math.round(p.x * 10) / 10; p.z = Math.round(p.z * 10) / 10; p.ang = rnd() * 6.28; });
  return (M._peligros = lista.length ? { tipo, lista } : null);
}

const tierra = s => s.vivo && !(s.f.s && s.f.s.vuela);

export const conRayos = (M, semilla) => elegirClima(M, semilla).tiempo === 'lluvia';

// Punto de caída sobre las tropas: cada vez sobre un ejército distinto (por turnos, para que sea justo)
function sobreTropas(mundo, e, jit) {
  const R = mundo.rand, n = mundo.equipos.length;
  for (let k = 0; k < n; k++) {
    const eq = (e.turno + k) % n, vivos = [];
    for (const f of mundo.formaciones) if (f.equipo === eq) for (const s of f.miembros) if (tierra(s)) vivos.push(s);
    if (!vivos.length) continue;
    e.turno = eq + 1;
    const s = vivos[Math.floor(R() * vivos.length)], a = R() * 6.28, d = R() * jit;
    const M = mundo.mapa, x = Math.min(Math.max(s.x + Math.cos(a) * d, 4), M.ancho - 4), z = Math.min(Math.max(s.z + Math.sin(a) * d, 4), M.alto - 4);
    return { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10 };
  }
  return null;
}
// Golpe avisado que cae cada cierto tiempo sobre las tropas (cristales que brotan o rayos)
function golpeAvisado(mundo, e, C, aviso, golpe) {
  const t = mundo.t;
  if (!e.golpe && t >= e.prox - C.aviso) {
    const p = sobreTropas(mundo, e, C.radio * 0.6);
    if (!p) { e.prox = t + C.aviso + 2; return; }
    e.golpe = { ...p, r: C.radio, t0: Math.round((t + C.aviso) * 100) / 100 }; mundo.emit(aviso, { ...e.golpe });
  }
  if (e.golpe && t >= e.golpe.t0) {
    const g = e.golpe;
    mundo.rejilla.cerca(g.x, g.z, C.radio, s => { const u = Math.hypot(s.x - g.x, s.z - g.z) / C.radio; if (tierra(s) && u < 1) mundo.aplicarDanio(s, C.dano * (1 - u * 0.4), null); });
    mundo.emit(golpe, { ...g }); e.golpe = null; e.prox = t + C.cada * (0.8 + mundo.rand() * 0.4);
  }
}

export function pasoPeligros(mundo, dt) {
  const M = mundo.mapa;
  if (mundo.rayos === undefined) mundo.rayos = conRayos(M, mundo.semilla) ? { prox: RAYO.inicio + RAYO.aviso, turno: 1, golpe: null } : null;
  if (mundo.rayos) golpeAvisado(mundo, mundo.rayos, RAYO, 'rayoAviso', 'rayoGolpe');
  const P = peligrosDe(M); if (!P) return;
  if (P.tipo === 'cristal') { golpeAvisado(mundo, mundo.cristales ||= { prox: CRISTAL.inicio + CRISTAL.aviso, turno: 0, golpe: null }, CRISTAL, 'cristalAviso', 'cristalGolpe'); return; }
  const t = mundo.t, st = mundo.peligros ||= P.lista.map((p, i) => ({ prox: 14 + i * 5.5, carga: 0, etapa: 0, roto: -1, espera: 0, golpe: null }));
  if (P.tipo === 'geiser') P.lista.forEach((p, i) => {
    const e = st[i];
    if (!e.golpe && t >= e.prox - GEISER.aviso) { e.golpe = { i, x: p.x, z: p.z, r: GEISER.radio, t0: e.prox }; mundo.emit('geiserAviso', { ...e.golpe }); }
    if (e.golpe && t >= e.golpe.t0) {
      mundo.rejilla.cerca(p.x, p.z, GEISER.radio, s => { const u = Math.hypot(s.x - p.x, s.z - p.z) / GEISER.radio; if (s.vivo && u < 1) mundo.aplicarDanio(s, GEISER.dano * (1 - u * 0.5), null); });
      mundo.emit('geiserAtaque', { ...e.golpe }); e.golpe = null; e.prox += GEISER.periodo + (i % 3) * 2;
    }
  });
  else if (P.tipo === 'ent') P.lista.forEach((p, i) => {
    const e = st[i];
    if (e.golpe) {
      if (t < e.golpe.t0) return;
      const g = e.golpe;
      mundo.rejilla.cerca(g.x, g.z, ENT.radio, s => { const u = Math.hypot(s.x - g.x, s.z - g.z) / ENT.radio; if (tierra(s) && u < 1) mundo.aplicarDanio(s, ENT.dano * (1 - u * 0.4), null); });
      mundo.emit('entGolpe', { ...g }); e.golpe = null; e.espera = t + ENT.espera; return;
    }
    if (t < e.espera || mundo.pasos % 4 !== i % 4) return;
    // la tropa más cercana de cada ejército a su alcance; si hay más de uno cerca, golpea por turnos a uno distinto
    // del último (no se ceba con el primero que llega: también va a por el ejército rival)
    const cerca = new Map();
    mundo.rejilla.cerca(p.x, p.z, ENT.alcance, s => { if (!tierra(s)) return; const d = Math.hypot(s.x - p.x, s.z - p.z), q = cerca.get(s.f.equipo); if (d < ENT.alcance && (!q || d < q.d)) cerca.set(s.f.equipo, { s, d }); });
    if (!cerca.size) return;
    const op = [...cerca.entries()].sort((a, b) => a[1].d - b[1].d), sig = op.find(([eq]) => eq !== e.ultimo) || op[0];
    const mejor = sig[1].s, dm = sig[1].d; e.ultimo = sig[0];
    // golpea donde está la tropa (sin pasar del alcance del brazo)
    const d = Math.max(dm, 0.01), k = Math.min(1, (ENT.alcance - 1.5) / d), gx = p.x + (mejor.x - p.x) * k, gz = p.z + (mejor.z - p.z) * k;
    e.golpe = { i, x: Math.round(gx * 10) / 10, z: Math.round(gz * 10) / 10, r: ENT.radio, t0: t + ENT.aviso };
    mundo.emit('entAviso', { ...e.golpe });
  });
  else if (P.tipo === 'hielo') P.lista.forEach((p, i) => {
    const e = st[i];
    if (e.roto >= 0) { // agujero: agua helada que hiere a quien se quede dentro; luego vuelve a helarse
      if (mundo.pasos % 20 === i % 20) mundo.rejilla.cerca(p.x, p.z, HIELO.radio * 0.85, s => { if (tierra(s) && Math.hypot(s.x - p.x, s.z - p.z) < HIELO.radio * 0.85) mundo.aplicarDanio(s, HIELO.frio, null); });
      if (t - e.roto > HIELO.deshielo) { e.roto = -1; e.carga = 0; e.etapa = 0; mundo.emit('hielo', { i, e: 0 }); }
      return;
    }
    let n = 0; mundo.rejilla.cerca(p.x, p.z, HIELO.radio, s => { if (tierra(s) && Math.hypot(s.x - p.x, s.z - p.z) < HIELO.radio) n++; });
    e.carga = n ? e.carga + dt * (0.6 + 0.6 * Math.min(n, 40) / 40) : Math.max(0, e.carga - dt * 0.5); // más tropas encima, antes se rompe (entre ~7 y ~13 s)
    const et = Math.min(3, Math.floor(e.carga / HIELO.aguante * 4));
    if (e.carga >= HIELO.aguante) {
      mundo.rejilla.cerca(p.x, p.z, HIELO.radio, s => { if (tierra(s) && Math.hypot(s.x - p.x, s.z - p.z) < HIELO.radio * 0.95) { s.ahogado = 1; mundo.aplicarDanio(s, 1e9, null); } }); // todos los que estén encima caen al agua
      e.roto = t; e.etapa = 4; mundo.emit('hielo', { i, e: 4 });
    } else if (et !== e.etapa) { e.etapa = et; mundo.emit('hielo', { i, e: et }); }
  });
}
