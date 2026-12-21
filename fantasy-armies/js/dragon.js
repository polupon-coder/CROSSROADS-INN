import { dentroRecinto, distEstructura } from './fortaleza.js';
import { conGusano } from './peligros.js';
// Dragón: sobrevuela el campo en espiral. Empieza atacando con fuego las zonas alejadas del centro
// y va cerrando el círculo hasta golpear el centro a los 4 minutos; luego vuelve a empezar desde fuera.
// La zona se marca unos segundos antes. Daña a todas las tropas que haya allí, de los dos ejércitos.
export const DRAGON = { cada: 20, ciclo: 240, vueltas: 2, aviso: 5, radio: 9, dano: 75 };

// Fortaleza: el dragón no quema el interior; su punto se aparta del recinto hasta quedar fuera de las murallas
function fueraDeMurallas(M, x, z, r) {
  const F = M.fortaleza, c = F.centro;
  const cerca = (px, pz) => dentroRecinto(F, px, pz) || F.estructuras.some(e => distEstructura(e, px, pz, F) < r + 1);
  if (!cerca(x, z)) return [x, z];
  let dx = x - c.x, dz = z - c.z; if (Math.hypot(dx, dz) < 1) { dx = 0; dz = 1; }
  const l = Math.hypot(dx, dz); dx /= l; dz /= l;
  // hacia fuera desde el centro; si choca con el borde del mapa, se prueba girando hacia el lado del atacante
  for (const g of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) {
    const ux = dx * Math.cos(g) - dz * Math.sin(g), uz = dx * Math.sin(g) + dz * Math.cos(g);
    for (let d = 0; d < 160; d += 2) {
      const px = x + ux * d, pz = z + uz * d;
      if (px < 8 || pz < 8 || px > M.ancho - 8 || pz > M.alto - 8) break;
      if (!cerca(px, pz)) return [px, pz];
    }
  }
  return [x, z];
}

export function pasoDragon(mundo) {
  if (mundo.sinDragon) return;
  const M = mundo.mapa, R = mundo.rand;
  const d = mundo.dragon ||= { prox: DRAGON.cada, ataque: null, a0: R() * Math.PI * 2, giro: R() < 0.5 ? 1 : -1 };
  if (!d.ataque && mundo.t >= d.prox - DRAGON.aviso) {
    // posición en la espiral: el radio baja de casi el borde del mapa hasta 0 al final de cada ciclo
    const tc = ((d.prox - 1e-6) % DRAGON.ciclo) + 1e-6, f = tc / DRAGON.ciclo; // 1/12 … 1
    const pos = g => { const k = Math.min(1, (g - DRAGON.cada) / (DRAGON.ciclo - DRAGON.cada)), ang = d.a0 + d.giro * k * DRAGON.vueltas * Math.PI * 2;
      return [M.ancho / 2 + Math.cos(ang) * (M.ancho / 2 - 12) * (1 - k), M.alto / 2 + Math.sin(ang) * (M.alto / 2 - 12) * (1 - k)]; };
    let [x, z] = pos(tc);
    const [x2, z2] = pos(tc + 4); let dx = x2 - x, dz = z2 - z; // vuela siguiendo la espiral
    if (f >= 1 - 1e-9) { const [xp, zp] = pos(tc - 4); dx = x - xp; dz = z - zp; }
    const l = Math.hypot(dx, dz) || 1;
    x = Math.min(Math.max(x, 8), M.ancho - 8); z = Math.min(Math.max(z, 8), M.alto - 8);
    if (M.fortaleza) [x, z] = fueraDeMurallas(M, x, z, DRAGON.radio);
    d.ataque = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, r: DRAGON.radio, t0: d.prox, dx: Math.round(dx / l * 1000) / 1000, dz: Math.round(dz / l * 1000) / 1000 };
    if (conGusano(M)) d.ataque.gusano = 1; // en el desierto no hay dragón: un gusano gigante sale de la arena
    mundo.emit('dragonAviso', { ...d.ataque });
  }
  if (d.ataque && mundo.t >= d.ataque.t0) {
    const { x, z, r } = d.ataque;
    mundo.rejilla.cerca(x, z, r, s => {
      if (!s.vivo) return; const u = Math.hypot(s.x - x, s.z - z) / r;
      if (u < 1) mundo.aplicarDanio(s, DRAGON.dano * (1 - u * 0.5), null);
    });
    mundo.emit('dragonAtaque', { ...d.ataque });
    d.ataque = null; d.prox += DRAGON.cada;
  }
}
