// Diamantes mágicos: 7 tipos repartidos por el mapa. La primera tropa que pasa por encima de uno
// lo recoge para su ejército, que puede usarlo una vez: ataques mágicos sobre el enemigo o curación.
export const GEMAS = [
  { id: 'rubi',      nombre: 'Rubí de fuego',      color: '#ff3b2e', tipo: 'fuego',  radio: 7,  dano: 85,  desc: 'Lluvia de fuego: gran daño en área.' },
  { id: 'zafiro',    nombre: 'Zafiro de escarcha', color: '#3b8bff', tipo: 'hielo',  radio: 8,  dano: 30,  dur: 7, desc: 'Escarcha: daña y frena mucho a los enemigos.' },
  { id: 'esmeralda', nombre: 'Esmeralda vital',    color: '#36e86a', tipo: 'cura',   radio: 9,  cura: 140, desc: 'Curación: sana a tus tropas en área.' },
  { id: 'topacio',   nombre: 'Topacio del rayo',   color: '#ffd23b', tipo: 'rayo',   radio: 4,  dano: 170, desc: 'Rayo: daño enorme en un punto.' },
  { id: 'amatista',  nombre: 'Amatista maldita',   color: '#b03bff', tipo: 'veneno', radio: 8,  dano: 14,  dur: 7, desc: 'Maldición: daño continuo durante unos segundos.' },
  { id: 'diamante',  nombre: 'Diamante protector', color: '#dff0ff', tipo: 'escudo', radio: 10, dur: 12, desc: 'Escudo: tus tropas reciben la mitad de daño.' },
  { id: 'onice',     nombre: 'Ónice sísmico',      color: '#ff8a3b', tipo: 'sismo',  radio: 10, dano: 55,  desc: 'Terremoto: daña y derriba en un área grande.' },
];
export const GEMA = Object.fromEntries(GEMAS.map(g => [g.id, g]));
const RADIO_RECOGIDA = 2.6;

// Reparte los 7 diamantes por la franja central del mapa (fuera de las zonas de despliegue).
export function repartirGemas(mundo, semilla = 1) {
  let s = semilla >>> 0 || 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const M = mundo.mapa, z0 = M.zonas.despliegue, ymin = Math.min(z0[0].z, z0[1].z) + Math.min(z0[0].h, z0[1].h), ymax = Math.max(z0[0].z, z0[1].z);
  const orden = GEMAS.map(g => g.id).sort(() => rnd() - 0.5);
  mundo.gemas = orden.map((id, k) => {
    const x = M.ancho * (k + 0.5) / 7 + (rnd() - 0.5) * M.ancho / 10;
    const z = ymin + 4 + rnd() * Math.max(4, ymax - ymin - 8);
    const p = M.puntoLibre(x, z);
    return { i: k, id, x: p.x, z: p.z, cogida: false };
  });
  mundo.inventario = [[], []];
  mundo.areas = [];
}

// Comprobación de recogida y efectos que duran (maldición). Se llama en cada paso.
export function pasoGemas(mundo, dt) {
  if (!mundo.gemas) return;
  for (const g of mundo.gemas) {
    if (g.cogida) continue;
    let quien = null;
    mundo.rejilla.cerca(g.x, g.z, RADIO_RECOGIDA, s => { if (!quien && s.vivo && Math.hypot(s.x - g.x, s.z - g.z) < RADIO_RECOGIDA) quien = s; });
    if (quien) { g.cogida = true; mundo.inventario[quien.f.equipo].push(g.id); mundo.emit('gema', { gema: g, equipo: quien.f.equipo }); }
  }
  mundo.areas = (mundo.areas || []).filter(a => {
    if (mundo.t > a.hasta) return false;
    mundo.rejilla.cerca(a.x, a.z, a.r, s => { if (s.vivo && s.f.equipo !== a.equipo && Math.hypot(s.x - a.x, s.z - a.z) < a.r) mundo.aplicarDanio(s, a.dps * dt, null); });
    return true;
  });
}

// Usa el diamante número «i» del inventario del equipo en el punto (x, z).
export function usarGema(mundo, equipo, i, x, z) {
  const id = mundo.inventario && mundo.inventario[equipo][i]; if (!id) return false;
  const g = GEMA[id];
  mundo.inventario[equipo].splice(i, 1);
  mundo.rejilla.limpiar();
  for (const f of mundo.formaciones) for (const m of f.miembros) if (m.vivo) mundo.rejilla.meter(m);
  const enArea = (r, fn, amigos = false) => mundo.rejilla.cerca(x, z, r, s => {
    if (!s.vivo || (amigos ? s.f.equipo !== equipo : s.f.equipo === equipo)) return;
    const d = Math.hypot(s.x - x, s.z - z); if (d < r) fn(s, d / r);
  });
  const t = mundo.t;
  switch (g.tipo) {
    case 'fuego': enArea(g.radio, (s, u) => mundo.aplicarDanio(s, g.dano * (1 - u * 0.5), null)); break;
    case 'rayo': enArea(g.radio, (s, u) => mundo.aplicarDanio(s, g.dano * (1 - u * 0.4), null)); break;
    case 'hielo': enArea(g.radio, s => { mundo.aplicarDanio(s, g.dano, null); s.f.lentoHasta = t + g.dur; }); break;
    case 'veneno': mundo.areas.push({ x, z, r: g.radio, equipo, dps: g.dano, hasta: t + g.dur }); break;
    case 'cura': enArea(g.radio, (s) => { s.hp = Math.min(s.f.s.hp, s.hp + g.cura); }, true); break;
    case 'escudo': { const vistas = new Set(); enArea(g.radio, s => { if (!vistas.has(s.f)) { vistas.add(s.f); s.f.escudoHasta = t + g.dur; } }, true); break; }
    case 'sismo': enArea(g.radio, (s, u) => {
      mundo.aplicarDanio(s, g.dano * (1 - u * 0.5), null);
      const dx = s.x - x, dz = s.z - z, l = Math.hypot(dx, dz) || 1, px = s.x + dx / l * 2.5, pz = s.z + dz / l * 2.5;
      if (mundo.mapa.transitable(px, pz)) { s.x = px; s.z = pz; }
    }); break;
  }
  mundo.emit('gemaUsada', { id, equipo, x, z, radio: g.radio });
  return true;
}
