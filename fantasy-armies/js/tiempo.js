// Tiempo atmosférico de la batalla: sale solo del mapa y de la semilla, así que la simulación
// (rayos con la lluvia) y el dibujo (render/clima.js) eligen siempre lo mismo.
const TIEMPOS = ['despejado', 'lluvia', 'nieve', 'ceniza'];

export function rnd(semilla) { let s = (semilla >>> 0) || 7; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function elegir(r, pesos) { const t = Object.values(pesos).reduce((a, b) => a + b, 0); let x = r() * t; for (const [k, v] of Object.entries(pesos)) { if ((x -= v) < 0) return k; } return Object.keys(pesos)[0]; }

export function elegirClima(mapa, semilla) {
  const r = rnd((semilla || 1) * 2654435761 + (mapa.ancho | 0) * 97);
  const tono = mapa.tono || 'normal';
  const hora = ['manana', 'dia', 'atardecer'].includes(mapa.hora) ? mapa.hora : elegir(r, { dia: 5, manana: 2, atardecer: 1.5 });
  let pesos;
  if (tono === 'nieve') pesos = { despejado: 4, nieve: 6 };
  else if (tono === 'volcanico' || tono === 'ceniza') pesos = { despejado: 4, ceniza: 6 };
  else if (tono === 'arena') pesos = { despejado: 1 };
  else if (tono === 'selva') pesos = { despejado: 5, lluvia: 5 };
  else pesos = { despejado: 7, lluvia: 3 };
  const tiempo = TIEMPOS.includes(mapa.tiempo) ? mapa.tiempo : elegir(r, pesos);
  return { hora, tiempo };
}
