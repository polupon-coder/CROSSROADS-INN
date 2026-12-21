// Goblins ladrones: bandas neutrales (equipo 2) que salen del borde del mapa en los mapas de orcos y de bosque
// y atacan al azar a uno de los dos ejércitos. Al acabar con su presa eligen otra, de cualquiera de los dos.
// Se crean al empezar la partida, ocultas (soldados sin vida y sin caída), y aparecen a su hora.
import { dentroRecinto, distEstructura } from './fortaleza.js';

import { EQUIPO_GOBLINS } from './datos.js';
export { EQUIPO_GOBLINS };
// una banda por ejército (mínimo dos); las que pasan de dos salen en otros momentos
export const GOBLINS = { bandas: 2, aparece: [[45, 75], [140, 190], [95, 125], [70, 100], [120, 150], [55, 85], [160, 190]], tam: 8 };

export function hayGoblins(mapa) { return !!mapa.goblins; }

export function prepararGoblins(mundo) {
  const M = mundo.mapa;
  if (!hayGoblins(M) || mundo.sinGoblins) return;
  const R = mundo.rand;
  mundo.bandasGoblin = [];
  const bandas = Math.min(GOBLINS.aparece.length, Math.max(GOBLINS.bandas, mundo.equipos.length));
  for (let b = 0; b < bandas; b++) {
    const f = mundo.crearFormacion(EQUIPO_GOBLINS, 'goblins', 'infanteria', M.ancho / 2, M.alto / 2, 0);
    f.nombre = 'Goblins ladrones'; f.forma = 'dispersa';
    for (const m of f.miembros) { m.vivo = false; m.muerteT = 0; m.hp = 0; }
    const [a, z] = GOBLINS.aparece[b];
    f.emboscada = { t: a + R() * (z - a), fuera: true };
    mundo.bandasGoblin.push(f);
  }
}

// Punto de salida: el borde del mapa más alejado de los dos ejércitos, a ser posible en bosque
function puntoSalida(mundo) {
  const M = mundo.mapa, R = mundo.rand, vivos = mundo.formaciones.filter(f => f.viva && f.equipo !== EQUIPO_GOBLINS);
  let mejor = null, nota = -Infinity;
  const regs = new Set(vivos.filter(f => !f.fija).map(f => M.regionDe(f.centro.x, f.centro.z)).filter(r => r >= 0));
  for (let k = 0; k < 120; k++) {
    const lado = Math.floor(R() * 4), u = 0.12 + R() * 0.76, m = 6;
    let x = lado < 2 ? u * M.ancho : (lado === 2 ? m : M.ancho - m), z = lado < 2 ? (lado === 0 ? m : M.alto - m) : u * M.alto;
    const p = M.puntoLibre(x, z); x = p.x; z = p.z;
    const rg = M.regionDe(x, z); if (regs.size && !regs.has(rg)) continue; // que haya paso hasta los ejércitos
    if (!M.transitable(x, z) || (M.fortaleza && M.fortaleza.estructuras && dentroCerca(M, x, z))) continue;
    let dmin = Infinity; for (const f of vivos) dmin = Math.min(dmin, Math.hypot(f.centro.x - x, f.centro.z - z));
    const n = Math.min(dmin, 70) + (M.tipoSuelo(x, z).clave === 'bosque' ? 15 : 0) + R() * 10;
    if (n > nota) { nota = n; mejor = { x, z }; }
  }
  return mejor || M.puntoLibre(M.ancho / 2, 6);
}
function dentroCerca(M, x, z) { const F = M.fortaleza; return dentroRecinto(F, x, z) || F.estructuras.some(e => distEstructura(e, x, z, F) < 14); }

function elegirPresa(mundo, f) {
  const R = mundo.rand;
  const n = mundo.equipos.length, eq0 = Math.floor(R() * n);
  let cand = [];
  for (let k = 0; k < n && !cand.length; k++) { const eq = (eq0 + k) % n; cand = mundo.formaciones.filter(g => g.viva && g.equipo === eq && !g.fija && mundo.alcanzable(f, g)); }
  if (!cand.length) return null;
  cand.sort((a, b) => Math.hypot(a.centro.x - f.centro.x, a.centro.z - f.centro.z) - Math.hypot(b.centro.x - f.centro.x, b.centro.z - f.centro.z));
  return cand[0];
}

export function pasoGoblins(mundo) {
  const B = mundo.bandasGoblin; if (!B) return;
  for (const f of B) {
    const e = f.emboscada;
    if (e.fuera) {
      if (mundo.t < e.t) continue;
      e.fuera = false;
      const p = puntoSalida(mundo), dir = Math.atan2(mundo.mapa.ancho / 2 - p.x, mundo.mapa.alto / 2 - p.z);
      for (const m of f.miembros) { m.vivo = true; m.hp = f.s.hp; m.muerteT = 0; }
      f.colocar(p.x, p.z, dir);
      for (const m of f.miembros) m.y = mundo.mapa.alturaPaso(m.x, m.z);
      const presa = elegirPresa(mundo, f);
      if (presa) { mundo.ordenar(f, { tipo: 'atacar', objetivo: presa }); f.presa = presa; }
      mundo.emit('goblins', { f, x: p.x, z: p.z, contra: presa ? presa.equipo : -1 });
      continue;
    }
    if (!f.viva) continue;
    // sin presa (muerta o perdida): otra al azar, de cualquiera de los dos ejércitos
    if (!f.presa || !f.presa.viva || !f.orden) {
      const presa = elegirPresa(mundo, f);
      if (presa && presa !== f.presa) { f.presa = presa; mundo.ordenar(f, { tipo: 'atacar', objetivo: presa }); }
      else if (presa && !f.orden) mundo.ordenar(f, { tipo: 'atacar', objetivo: presa });
    }
  }
}
