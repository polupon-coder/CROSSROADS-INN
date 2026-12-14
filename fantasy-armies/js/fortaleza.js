// Fortaleza de un mapa de ASALTO: tramos de muralla, torres, puertas y torreón (sin dependencias de dibujo).
// Los datos vienen del JSON del mapa (campo «fortaleza»); aquí se preparan, se calcula qué celdas cierran
// el paso y se responden las consultas de distancia que usan el modo, la IA y la interfaz.
const CELDA = 2; // como en mapa.js

export const ALTO_MURO = 7, GROSOR_MURO = 3;

// Prepara la fortaleza leída del mapa: cada estructura con su tipo, su id y su vida máxima.
export function prepararFortaleza(d) {
  const F = { raza: d.raza, alto: d.alto || ALTO_MURO, grosor: d.grosor || GROSOR_MURO, plaza: d.plaza, homenaje: d.homenaje, interior: d.interior, foso: d.foso || 'agua' };
  F.muros = (d.muros || []).map((m, k) => ({ tipo: 'muro', id: 'm' + k, ...m, largo: Math.hypot(m.x2 - m.x1, m.z2 - m.z1), x: (m.x1 + m.x2) / 2, z: (m.z1 + m.z2) / 2 }));
  F.torres = (d.torres || []).map((t, k) => ({ tipo: 'torre', id: 't' + k, r: 3.2, ...t }));
  // torres avanzadas: sueltas en el campo, junto a los diamantes de los extremos (más débiles que las de la muralla)
  for (const [k, t] of (d.avanzadas || []).entries()) F.torres.push({ tipo: 'torre', id: 'a' + k, r: 2.4, avanzada: true, ...t });
  F.puertas = (d.puertas || []).map((p, k) => ({ tipo: 'puerta', id: 'p' + k, ancho: 6, ...p, a: p.a ?? (p.eje === 'z' ? Math.PI / 2 : 0) }));
  // recinto: polígono (o el rectángulo interior de los mapas antiguos) y su centro
  const I = d.interior;
  F.poly = d.poly || (I ? [[I.x, I.z], [I.x + I.w, I.z], [I.x + I.w, I.z + I.h], [I.x, I.z + I.h]] : []);
  F.centro = F.poly.length ? { x: F.poly.reduce((a, p) => a + p[0], 0) / F.poly.length, z: F.poly.reduce((a, p) => a + p[1], 0) / F.poly.length } : { x: d.plaza.x, z: d.plaza.z };
  if (d.centro) F.centro = d.centro;
  // la bandera (y su plaza de captura) justo delante de la portada del torreón, que mira al sur (+z)
  if (F.plaza && F.homenaje) { const H = F.homenaje, r = 5; F.plaza = { x: H.x, z: H.z + H.d / 2 + 9, r }; } // radio pequeño: hay que llegar hasta el mástil
  F.estructuras = [...F.muros, ...F.torres, ...F.puertas];
  F.porId = Object.fromEntries(F.estructuras.map(e => [e.id, e]));
  for (const e of F.estructuras) e.roto = false;
  return F;
}
export function fortalezaAJSON(F) {
  const r1 = v => Math.round(v * 10) / 10;
  return { raza: F.raza, alto: F.alto, grosor: F.grosor, plaza: F.plaza, homenaje: F.homenaje, interior: F.interior, foso: F.foso, poly: F.poly, centro: F.centro,
    muros: F.muros.map(m => ({ x1: r1(m.x1), z1: r1(m.z1), x2: r1(m.x2), z2: r1(m.z2) })),
    torres: F.torres.filter(t => !t.avanzada).map(t => ({ x: r1(t.x), z: r1(t.z), r: t.r })),
    avanzadas: F.torres.filter(t => t.avanzada).map(t => ({ x: r1(t.x), z: r1(t.z), r: t.r })),
    puertas: F.puertas.map(p => ({ x: r1(p.x), z: r1(p.z), ancho: p.ancho, a: Math.round(p.a * 1000) / 1000, principal: !!p.principal })) };
}

// Normal hacia fuera del recinto de una estructura y el giro (en Y) que pone la cara +z mirando hacia fuera.
export function normalFuera(F, e) {
  const c = F.centro;
  let nx, nz;
  if (e.tipo === 'muro') { const vx = e.x2 - e.x1, vz = e.z2 - e.z1, l = Math.hypot(vx, vz) || 1; nx = vz / l; nz = -vx / l; }
  else if (e.tipo === 'puerta') { nx = Math.sin(e.a); nz = -Math.cos(e.a); }
  else { const l = Math.hypot(e.x - c.x, e.z - c.z) || 1; return { nx: (e.x - c.x) / l, nz: (e.z - c.z) / l }; }
  if (nx * (e.x - c.x) + nz * (e.z - c.z) < 0) { nx = -nx; nz = -nz; }
  return { nx, nz };
}
export function angFuera(F, e) { const { nx, nz } = normalFuera(F, e); return Math.atan2(nx, nz);
}

// Distancia de un punto a una estructura (a su superficie).
export function distEstructura(e, x, z, F) {
  if (e.tipo === 'torre') return Math.max(0, Math.hypot(x - e.x, z - e.z) - e.r);
  if (e.tipo === 'puerta') {
    const c = Math.cos(e.a), s = Math.sin(e.a), lx = (x - e.x) * c + (z - e.z) * s, lz = -(x - e.x) * s + (z - e.z) * c; // a lo largo del muro / a través
    const dx = Math.max(0, Math.abs(lx) - e.ancho / 2), dz = Math.max(0, Math.abs(lz) - F.grosor / 2);
    return Math.hypot(dx, dz);
  }
  // tramo de muro: segmento con grosor
  const vx = e.x2 - e.x1, vz = e.z2 - e.z1, L2 = vx * vx + vz * vz || 1;
  const t = Math.max(0, Math.min(1, ((x - e.x1) * vx + (z - e.z1) * vz) / L2));
  return Math.max(0, Math.hypot(x - (e.x1 + vx * t), z - (e.z1 + vz * t)) - F.grosor / 2);
}

// Celda dentro del grueso del muro (extremos rectos: no invade el hueco de una puerta contigua)
function dentroDeMuro(e, x, z, g) {
  const vx = e.x2 - e.x1, vz = e.z2 - e.z1, L = Math.hypot(vx, vz) || 1, ux = vx / L, uz = vz / L;
  const s = (x - e.x1) * ux + (z - e.z1) * uz, n = Math.abs(-(x - e.x1) * uz + (z - e.z1) * ux);
  return s >= -0.3 && s <= L + 0.3 && n <= g;
}
// Marca como bloqueadas las celdas que ocupan las estructuras en pie (y siempre el torreón).
export function bloquearFortaleza(mapa, b, puertasAbiertas = false) {
  const F = mapa.fortaleza; if (!F) return;
  const { gw, gh } = mapa;
  const marcar = (x0, z0, x1, z1, dentro) => {
    const i0 = Math.max(0, Math.floor(x0 / CELDA)), i1 = Math.min(gw - 1, Math.floor(x1 / CELDA));
    const j0 = Math.max(0, Math.floor(z0 / CELDA)), j1 = Math.min(gh - 1, Math.floor(z1 / CELDA));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (dentro((i + 0.5) * CELDA, (j + 0.5) * CELDA)) b[j * gw + i] = 1;
  };
  const M = 0.35; // margen: el soldado no roza la piedra
  for (const e of F.estructuras) {
    if (e.roto || (puertasAbiertas && e.tipo === 'puerta')) continue;
    const R = e.tipo === 'torre' ? e.r + 1 : e.tipo === 'puerta' ? e.ancho / 2 + F.grosor : e.largo / 2 + F.grosor;
    marcar(e.x - R, e.z - R, e.x + R, e.z + R, e.tipo === 'muro' ? (x, z) => dentroDeMuro(e, x, z, F.grosor / 2 + M + 0.2) : (x, z) => distEstructura(e, x, z, F) <= M);
  }
  const H = F.homenaje;
  if (H) marcar(H.x - H.w / 2, H.z - H.d / 2, H.x + H.w / 2, H.z + H.d / 2, () => true);
}

// Escombros de un tramo derribado: caen hacia fuera y rellenan el foso, de modo que la brecha se puede cruzar.
// Devuelve el rectángulo (como un puente: centro, giro, largo hacia fuera y ancho) o null si no hay foso delante.
export function rellenoDe(F, e) {
  if (e.tipo !== 'muro') return null;
  const { nx, nz } = normalFuera(F, e);
  const largo = 13, ancho = Math.min(9, e.largo - 2);
  return { x: e.x + nx * largo / 2, z: e.z + nz * largo / 2, r: Math.atan2(-nz, nx), largo, ancho, nx, nz };
}
export function rellenarFosos(mapa, b, pu) {
  const F = mapa.fortaleza; if (!F) return;
  for (const e of F.muros) {
    if (!e.roto) continue;
    const R = rellenoDe(F, e); if (!R) continue;
    if (!mapa.tipoSuelo(e.x + R.nx * 7, e.z + R.nz * 7).agua) continue; // sin foso delante (acantilado): nada que rellenar
    const p = { x: R.x, z: R.z, r: R.r, largo: R.largo, ancho: R.ancho, y0: 0.15, alto: 0.25, relleno: true };
    mapa.puentes.push(p);
    mapa.recorrerRect(p, (i, j) => { b[j * mapa.gw + i] = 0; pu[j * mapa.gw + i] = 1; });
  }
}

// ¿Está el punto dentro del recinto amurallado?
export function dentroRecinto(F, x, z) {
  const P = F.poly; let d = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d;
  return d;
}
