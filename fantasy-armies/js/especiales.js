// Ataques especiales: cada tipo de tropa tiene uno. Se lanza desde la barra de la derecha y luego
// tarda en recargarse. Los de «objetivo» se apuntan en el mapa (como los diamantes); los de
// «tropa» se aplican al momento sobre todas tus formaciones de ese tipo.
export const ESPECIALES = [
  { cat: 'infanteria', nombre: 'Muro de escudos', modo: 'objetivo', sobre: 'tropa', sel: 10, recarga: 45, dur: 8,  color: '#9fc4ff', desc: 'Tu infantería en la zona elegida recibe la mitad de daño unos segundos.' },
  { cat: 'lanceros',   nombre: 'Carga de picas',  modo: 'objetivo', sobre: 'tropa', sel: 10, recarga: 45, dur: 8,  color: '#ffd36a', desc: 'Tus lanceros en la zona elegida golpean más fuerte unos segundos.' },
  { cat: 'arqueros',   nombre: 'Lluvia de flechas', modo: 'objetivo', recarga: 40, radio: 7, dano: 55, color: '#ffe9a8', desc: 'Una andanada de flechas cae sobre una zona.' },
  { cat: 'caballeria', nombre: 'Galope',          modo: 'objetivo', sobre: 'tropa', sel: 10, recarga: 40, dur: 7,  color: '#ffffff', desc: 'Tu caballería en la zona elegida corre mucho más y carga con más fuerza.' },
  { cat: 'arcanistas', nombre: 'Tormenta arcana', modo: 'objetivo', recarga: 50, radio: 6, dano: 80, color: '#c77dff', desc: 'Una explosión mágica en la zona elegida.' },
  { cat: 'colosos',    nombre: 'Pisotón',         modo: 'objetivo', sobre: 'tropa', sel: 10, recarga: 45, radio: 6, dano: 60, color: '#e0b070', desc: 'Tus colosos en la zona elegida golpean el suelo: dañan y apartan a los enemigos cercanos.' },
  { cat: 'artilleria', nombre: 'Andanada',        modo: 'objetivo', recarga: 55, radio: 6, dano: 70, color: '#ff8a3b', desc: 'Varias balas caen a la vez sobre la zona elegida.' },
];
export const ESPECIAL = Object.fromEntries(ESPECIALES.map(e => [e.cat, e]));

// Especiales que puede usar un equipo (los tipos de tropa vivos que tiene) y su recarga restante
export function especialesDe(mundo, equipo) {
  mundo.recargaEsp ||= mundo.equipos.map(() => ({}));
  const cats = new Set(mundo.formaciones.filter(f => f.equipo === equipo && f.viva && !f.esGeneral).map(f => f.cat));
  return ESPECIALES.filter(e => cats.has(e.cat)).map(e => ({ ...e, falta: Math.max(0, (mundo.recargaEsp[equipo][e.cat] || 0) - mundo.t) }));
}

// Vida de cada formación antes de un efecto; al llamar a la función devuelta, los cambios (+/−) por formación.
export function fotoVida(mundo) {
  const vida = f => f.miembros.reduce((a, s) => a + (s.vivo ? s.hp : 0), 0);
  const antes = new Map(mundo.formaciones.map(f => [f, vida(f)]));
  return () => {
    const out = [];
    for (const f of mundo.formaciones) {
      const v = Math.round(vida(f) - (antes.get(f) || 0)); if (Math.abs(v) < 1) continue;
      const ms = f.miembros.filter(s => s.vivo || s.hp <= 0); let x = 0, z = 0; for (const s of ms) { x += s.x; z += s.z; }
      out.push({ x: x / ms.length, z: z / ms.length, v });
    }
    return out;
  };
}
// ¿Hay alguna formación tuya (de ese tipo, si se indica) a distancia de ataque del punto (x, z)?
export function aDistanciaDeAtaque(mundo, equipo, x, z, r, cat = null) {
  return mundo.formaciones.some(f => f.viva && f.equipo === equipo && (!cat || f.cat === cat) && f.miembros.some(s => s.vivo && Math.hypot(s.x - x, s.z - z) <= f.s.alc + r + 1.5));
}
const tropasEnZona = (lista, x, z, r) => lista.filter(f => f.miembros.some(s => s.vivo && Math.hypot(s.x - x, s.z - z) < r));
export const LEJOS = 'Demasiado lejos: tus tropas deben estar a distancia de ataque del enemigo.';

// ¿Tendría efecto el ataque especial? Devuelve null si sí, o el motivo por el que no.
export function motivoEspecialInutil(mundo, equipo, cat, x, z) {
  const e = ESPECIAL[cat]; if (!e) return 'Ataque desconocido.';
  if ((mundo.recargaEsp && mundo.recargaEsp[equipo][cat] || 0) > mundo.t) return 'Aún se está recargando.';
  let mias = mundo.formaciones.filter(f => f.equipo === equipo && f.viva && f.cat === cat);
  if (!mias.length) return 'No te quedan tropas de ese tipo.';
  if (e.sobre === 'tropa') { mias = tropasEnZona(mias, x, z, e.sel); if (!mias.length) return 'No hay tropas tuyas de ese tipo en esa zona.'; }
  const enemigoCerca = (cx, cz, r) => mundo.formaciones.some(f => f.viva && f.equipo !== equipo && f.miembros.some(s => s.vivo && Math.hypot(s.x - cx, s.z - cz) < r));
  switch (cat) {
    case 'infanteria': case 'lanceros': return mias.some(f => f.enCombate) ? null : 'Tus tropas de ese tipo no están combatiendo ahora.';
    case 'caballeria': return mias.some(f => enemigoCerca(f.centro.x, f.centro.z, 18)) ? null : LEJOS;
    case 'colosos': return mias.some(f => enemigoCerca(f.centro.x, f.centro.z, e.radio)) ? null : 'No hay enemigos junto a tus colosos.';
    default: return !enemigoCerca(x, z, e.radio) ? 'No hay enemigos en esa zona: el ataque se desperdiciaría.' : aDistanciaDeAtaque(mundo, equipo, x, z, e.radio, cat) ? null : LEJOS;
  }
}

export function usarEspecial(mundo, equipo, cat, x, z) {
  if (motivoEspecialInutil(mundo, equipo, cat, x, z)) return false;
  const e = ESPECIAL[cat]; if (!e) return false;
  mundo.recargaEsp ||= mundo.equipos.map(() => ({}));
  if ((mundo.recargaEsp[equipo][cat] || 0) > mundo.t) return false;
  let mias = mundo.formaciones.filter(f => f.equipo === equipo && f.viva && f.cat === cat);
  if (e.sobre === 'tropa') mias = tropasEnZona(mias, x, z, e.sel);
  if (!mias.length) return false;
  mundo.recargaEsp[equipo][cat] = mundo.t + e.recarga;
  mundo.rejilla.limpiar();
  for (const f of mundo.formaciones) for (const m of f.miembros) if (m.vivo) mundo.rejilla.meter(m);
  const enemigosEn = (cx, cz, r, fn) => mundo.rejilla.cerca(cx, cz, r, s => { if (s.vivo && s.f.equipo !== equipo) { const d = Math.hypot(s.x - cx, s.z - cz); if (d < r) fn(s, d / r); } });
  const t = mundo.t, puntos = [], medir = fotoVida(mundo), extra = [];
  switch (cat) {
    case 'infanteria': for (const f of mias) { f.escudoHasta = t + e.dur; puntos.push(f.centro); extra.push({ x: f.centro.x, z: f.centro.z, txt: '+50%' }); } break;
    case 'lanceros': for (const f of mias) { f.atkMasHasta = t + e.dur; puntos.push(f.centro); extra.push({ x: f.centro.x, z: f.centro.z, txt: '+50%' }); } break;
    case 'caballeria': for (const f of mias) { f.velMasHasta = t + e.dur; puntos.push(f.centro); extra.push({ x: f.centro.x, z: f.centro.z, txt: '+60%' }); } break;
    case 'colosos': for (const f of mias) { const c = f.centro; puntos.push(c);
      enemigosEn(c.x, c.z, e.radio, (s, u) => { mundo.aplicarDanio(s, e.dano * (1 - u * 0.5), null); const dx = s.x - c.x, dz = s.z - c.z, l = Math.hypot(dx, dz) || 1, px = s.x + dx / l * 2.5, pz = s.z + dz / l * 2.5; if (mundo.mapa.paso(s.x, s.z, px, pz)) { s.x = px; s.z = pz; mundo.ajustarCuerpo(s); } }); } break;
    default: // arqueros, arcanistas y artillería: daño en la zona elegida
      enemigosEn(x, z, e.radio, (s, u) => mundo.aplicarDanio(s, e.dano * (1 - u * 0.45), null)); puntos.push({ x, z });
  }
  mundo.emit('especial', { cat, equipo, x, z, radio: e.radio || 4, puntos: puntos.map(p => ({ x: p.x, z: p.z })), cambios: [...extra, ...medir()] });
  return true;
}
