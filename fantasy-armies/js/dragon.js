// Dragón: cada minuto de batalla sobrevuela el campo y ataca con fuego una zona al azar.
// La zona se marca unos segundos antes. Daña a todas las tropas que haya allí, de los dos ejércitos.
export const DRAGON = { cada: 60, aviso: 5, radio: 9, dano: 75 };

export function pasoDragon(mundo) {
  if (mundo.sinDragon) return;
  const d = mundo.dragon ||= { prox: DRAGON.cada, ataque: null };
  const M = mundo.mapa, R = mundo.rand;
  if (!d.ataque && mundo.t >= d.prox - DRAGON.aviso) {
    // a veces sobre unas tropas (de cualquier bando), a veces en cualquier punto del campo
    const vivas = mundo.formaciones.filter(f => f.viva && f.centro);
    let x, z;
    if (vivas.length && R() < 0.6) { const f = vivas[Math.floor(R() * vivas.length)]; x = f.centro.x + (R() - 0.5) * 12; z = f.centro.z + (R() - 0.5) * 12; }
    else { x = 12 + R() * (M.ancho - 24); z = 12 + R() * (M.alto - 24); }
    x = Math.min(Math.max(x, 8), M.ancho - 8); z = Math.min(Math.max(z, 8), M.alto - 8);
    const a = R() * Math.PI * 2;
    d.ataque = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, r: DRAGON.radio, t0: d.prox, dx: Math.round(Math.cos(a) * 1000) / 1000, dz: Math.round(Math.sin(a) * 1000) / 1000 };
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
