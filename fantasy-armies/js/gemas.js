import { OBJETO, EQUIPO_GOBLINS } from './datos.js';
import { buscarRuta } from './nucleo/ruta.js';
import { fotoVida, aDistanciaDeAtaque, LEJOS } from './especiales.js';
import { peligrosDe } from './peligros.js';
import { dentroRecinto, distEstructura } from './fortaleza.js';
// Diamantes mágicos: 7 tipos repartidos por el mapa. La primera tropa que pasa por encima de uno
// lo recoge para su ejército, que puede usarlo una vez: ataques mágicos sobre el enemigo o curación.
export const GEMAS = [
  { id: 'rubi',      nombre: 'Rubí de fuego',      color: '#c4141c', tipo: 'fuego',  radio: 7,  dano: 85,  desc: 'Lluvia de fuego: gran daño en área.' },
  { id: 'zafiro',    nombre: 'Zafiro de escarcha', color: '#1c4cc0', tipo: 'hielo',  radio: 8,  dano: 30,  dur: 7, desc: 'Escarcha: daña y frena mucho a los enemigos.' },
  { id: 'esmeralda', nombre: 'Esmeralda vital',    color: '#0f8f45', tipo: 'cura',   radio: 9,  cura: 140, desc: 'Curación: sana a tus tropas en área.' },
  { id: 'topacio',   nombre: 'Topacio del rayo',   color: '#e09a0c', tipo: 'rayo',   radio: 4,  dano: 170, desc: 'Rayo: daño enorme en un punto.' },
  { id: 'amatista',  nombre: 'Amatista maldita',   color: '#7420b4', tipo: 'veneno', radio: 8,  dano: 14,  dur: 7, desc: 'Maldición: daño continuo durante unos segundos.' },
  { id: 'diamante',  nombre: 'Diamante protector', color: '#8fbde6', tipo: 'escudo', radio: 10, dur: 12, desc: 'Escudo: tus tropas reciben la mitad de daño.' },
  { id: 'onice',     nombre: 'Ónice sísmico',      color: '#c0521a', tipo: 'sismo',  radio: 10, dano: 55,  desc: 'Terremoto: daña y derriba en un área grande.' },
];
export const GEMA = Object.fromEntries(GEMAS.map(g => [g.id, g]));
export const esDefensa = g => g.tipo === 'cura' || g.tipo === 'escudo';
export const claseGema = g => esDefensa(g) ? 'Defensa' : 'Ataque';
const RADIO_RECOGIDA = 2.6;

// Reparte los 7 diamantes de forma justa: tres parejas simétricas respecto al centro del mapa
// (cada diamante tiene su gemelo a la misma distancia del otro ejército) y uno central, elegido
// para que el camino real desde ambas bases sea lo más parecido posible.
export function repartirGemas(mundo, semilla = 1) {
  let s = semilla >>> 0 || 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const M = mundo.mapa, cx = M.ancho / 2, cz = M.alto / 2, Z = M.zonas.despliegue;
  const base = e => ({ x: Z[e].x + Z[e].w / 2, z: Z[e].z + Z[e].h / 2 });
  // Paso tal como lo ven los atacantes (puertas cerradas). Accesible = en la misma zona conectada que todos los despliegues
  // (buscarRuta no falla nunca: si no hay paso devuelve el camino hasta el punto más cercano, así que no sirve para saberlo)
  const vistaPrev = M.vistaAbierta; if (M.vista) M.vista(false);
  const regDe = z => { const p = M.puntoLibre(z.x + z.w / 2, z.z + z.h / 2); return M.regionDe(p.x, p.z); };
  const regiones = new Set((M.fortaleza ? Z.slice(0, 1) : Z.slice(0, mundo.equipos.length)).map(regDe).filter(r => r >= 0));
  const accesible = (x, z) => { const r = M.regionDe(x, z); return r >= 0 && (!regiones.size || [...regiones].every(q => q === r)); };
  const largo = (a, b) => { if (!accesible(b.x, b.z)) return Infinity; const r = buscarRuta(M, a.x, a.z, b.x, b.z); if (!r) return Infinity; let L = 0, p = a; for (const q of r) { L += Math.hypot(q.x - p.x, q.z - p.z); p = q; } return L; };
  const b0 = base(0), b1 = base(1);
  // holgura: metros desde el punto hasta la casilla sin paso más cercana (rocas, árboles, casas, agua, acantilados o el borde del mapa)
  const C = M.ancho / M.gw;
  const holgura = (x, z) => {
    const [ci, cj] = M.celdaDe(x, z); let h = 6;
    for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) {
      if (M.transitableCelda(i, j)) continue;
      const dx = Math.max(0, Math.abs((i + 0.5) * C - x) - C / 2), dz = Math.max(0, Math.abs((j + 0.5) * C - z) - C / 2); h = Math.min(h, Math.hypot(dx, dz));
    }
    return h;
  };
  // punto despejado: libre y lejos de copas de árboles, rocas y edificios (para que el diamante se vea entero)
  const radioObj = o => { const d = OBJETO[o.t] || {}; return Math.max(/^arbol|casa_arbol/.test(o.t) ? 4.5 : /^(planta|flor|hierba|seta)/.test(o.t) ? 1.2 : d.ancho ? d.ancho / 2 : Math.max(2, (d.alto || 3) * 0.45), (d.bloqueo || 0) + 1) * (o.s || 1) + 1.5; };
  // en un mapa muy cerrado vale bajo la copa de un árbol, pero nunca tocando el tronco ni otra cosa
  const radioMedio = o => /^arbol|casa_arbol/.test(o.t) ? 3.3 * (o.s || 1) + 1.2 : radioObj(o);
  const radioLaxo = o => /^arbol|casa_arbol/.test(o.t) ? 2.2 * (o.s || 1) + 1 : radioObj(o) * 0.8;
  const cubos = new Map(); for (const o of M.objetos || []) { const k = Math.floor(o.x / 12) * 4096 + Math.floor(o.z / 12); if (!cubos.has(k)) cubos.set(k, []); cubos.get(k).push(o); }
  const nb = Math.ceil(Math.max(12, ...(M.objetos || []).map(radioObj)) / 12); // objetos grandes (ruinas a escala) alcanzan más allá del cubo vecino
  const cerca = (x, z, fn) => { const bi = Math.floor(x / 12), bj = Math.floor(z / 12); for (let i = bi - nb; i <= bi + nb; i++) for (let j = bj - nb; j <= bj + nb; j++) for (const o of cubos.get(i * 4096 + j) || []) fn(o); };
  // ni sobre un puente ni al borde del agua o la lava
  const orilla = (x, z) => { for (const r of [2, 3.5]) for (let a = 0; a < 6.28; a += 0.52) if (M.tipoSuelo(x + Math.cos(a) * r, z + Math.sin(a) * r).agua) return true; return false; };
  // ni en el fondo de una grieta o al pie de un acantilado
  const hondo = (x, z) => { const h = M.altura(x, z); for (let r = 3; r <= 10; r += 3.5) for (let a = 0; a < 6.28; a += 0.52) if (M.altura(x + Math.cos(a) * r, z + Math.sin(a) * r) - h > 2.5) return true; return false; };
  // ni en mitad de una cuesta (el diamante quedaría torcido respecto al suelo)
  const cuesta = (x, z) => { const h = M.altura(x, z); for (let a = 0; a < 6.28; a += 0.785) if (Math.abs(M.altura(x + Math.cos(a) * 2, z + Math.sin(a) * 2) - h) > 0.9) return true; return false; };
  // ni donde brotan los peligros del mapa (géiseres, hielo, el ent) ni junto a la fortaleza
  const P = peligrosDe(M), F = M.fortaleza;
  const peligro = (x, z) => (P && P.lista.some(p => Math.hypot(p.x - x, p.z - z) < 11)) || (F && (dentroRecinto(F, x, z) || F.estructuras.some(e => distEstructura(e, x, z, F) < 7)));
  const margen = 12; // lejos del límite del mapa
  const puntos = []; // diamantes ya colocados: ninguno junto a otro
  const enDespliegue = (q, m = 4) => Z.some(z => q.x > z.x - m && q.x < z.x + z.w + m && q.z > z.z - m && q.z < z.z + z.h + m);
  // Todos los sitios válidos del mapa (rejilla de 1,5 m), con su holgura y si están lejos de todo o solo del tronco
  const sitios = [];
  for (let z = margen + 0.75; z < M.alto - margen; z += 1.5) for (let x = margen + 0.75; x < M.ancho - margen; x += 1.5) {
    if (!M.transitable(x, z) || enDespliegue({ x, z }) || !accesible(x, z) || M.enPuente(x, z)) continue;
    const h = holgura(x, z); if (h < 2) continue;
    if (peligro(x, z) || M.fueraDeObstaculos(x, z, 1.8) || cuesta(x, z) || orilla(x, z) || hondo(x, z)) continue;
    let lejos = 2, laxo = true; cerca(x, z, o => { const d = Math.hypot(o.x - x, o.z - z); if (d <= radioObj(o)) lejos = Math.min(lejos, 1); if (d <= radioMedio(o)) lejos = 0; if (d <= radioLaxo(o)) laxo = false; });
    if (laxo) sitios.push({ x, z, h, lejos });
  }
  // El sitio válido más cercano a (x, z), separado de los diamantes ya puestos. Primero con mucha holgura y cerca; con «siempre»,
  // si no hay, en cualquier parte del mapa y con algo menos (nunca inaccesible ni pegado a un borde). Sin él, puede devolver null.
  // [holgura mínima, distancia máxima, lejanía a objetos (2 todo, 1 bajo el borde de una copa, 0 solo lejos del tronco), separación entre diamantes]
  const NIVELES = [[4, 30, 2, 10], [3, 50, 2, 10]], TODOS = [...NIVELES, [3, 1e9, 2, 10], [2.5, 1e9, 2, 10], [2.5, 1e9, 1, 10], [2, 1e9, 1, 10], [2, 1e9, 1, 8], [2, 1e9, 0, 10], [2, 1e9, 0, 6]];
  const libreVisible = (x, z, siempre) => {
    for (const [minH, R, lejos, sep] of siempre ? TODOS : NIVELES) {
      let mejor = null, md = R * R;
      for (const s of sitios) {
        if (s.h < minH || s.lejos < lejos) continue;
        const d = (s.x - x) ** 2 + (s.z - z) ** 2; if (d >= md || puntos.some(p => Math.hypot(p.x - s.x, p.z - s.z) < sep)) continue;
        md = d; mejor = s;
      }
      if (mejor) return { x: mejor.x, z: mejor.z };
    }
    if (!siempre) return null;
    const p = M.puntoLibre(x, z); return accesible(p.x, p.z) ? p : M.puntoEnRegion(x, z, [...regiones][0] ?? -1);
  };
  const orden = GEMAS.map(g => g.id).sort(() => rnd() - 0.5);
  if (M.fortaleza) { // asalto: todas en el campo entre tu despliegue y el foso, en parejas simétricas
    const F = M.fortaleza, zf = Math.max(...F.muros.map(m => Math.max(m.z1, m.z2))) + 14, z0 = Z[0].z - 4, ze = cx;
    const fila = t => zf + (z0 - zf) * t;
    puntos.push(libreVisible(ze, fila(0.5), true));
    for (const [dx, t] of [[16, 0.25], [32, 0.7], [46, 0.35]]) {
      const p = libreVisible(ze - dx, fila(t), true); puntos.push(p); puntos.push(libreVisible(2 * ze - p.x, p.z, true));
    }
    mundo.gemas = puntos.map((p, k) => ({ i: k, id: orden[k], x: p.x, z: p.z, cogida: false }));
    mundo.inventario = mundo.equipos.map(() => []); mundo.areas = [];
    if (M.vista) M.vista(vistaPrev);
    return;
  }
  // diamante central: el punto libre cerca del centro con caminos más parecidos desde las dos bases
  // (entre los sitios válidos: los más cercanos al centro y otros al azar, por si el centro está ocupado por un pueblo o un lago)
  // por escalones: primero entre los huecos del todo despejados; si ninguno queda a la misma distancia de los dos, con algo menos
  let mejor = null, md = Infinity;
  for (const [lj, hm] of [[2, 3], [2, 2.5], [1, 2.5], [0, 2]]) {
    if (lj === 0 && mejor) break; // pegado a algo solo si no hay otro sitio
    const porCentro = sitios.filter(q => q.lejos >= lj && q.h >= hm).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz));
    const pruebas = porCentro.slice(0, 40); for (let n = 0; n < 90 && porCentro.length > 40; n++) pruebas.push(porCentro[40 + Math.floor(rnd() * Math.min(porCentro.length - 40, 1500))]);
    for (const p of pruebas) {
      if (p.l0 === undefined) { p.l0 = largo(b0, p); p.l1 = largo(b1, p); }
      if (!isFinite(p.l0) || !isFinite(p.l1)) continue;
      const v = Math.abs(p.l0 - p.l1) * 1.5 + Math.hypot(p.x - cx, p.z - cz) * 0.3 + Math.max(0, 4 - p.h) * 4 + (2 - p.lejos) * 5; if (v < md) { md = v; mejor = { x: p.x, z: p.z, d: Math.abs(p.l0 - p.l1) / (p.l0 + p.l1) }; }
    }
    if (mejor && mejor.d < 0.05) break;
  }
  puntos.push(mejor || libreVisible(cx, cz, true));
  // tres parejas espejo (giro de 180° sobre el centro) entre los dos ejércitos, sea cual sea su orientación
  // (sirve también para mapas del editor con los despliegues a los lados)
  const L = Math.hypot(b1.x - b0.x, b1.z - b0.z) || 1, ux = (b1.x - b0.x) / L, uz = (b1.z - b0.z) / L, vx = -uz, vz = ux;
  const anchoLat = Math.abs(vx) * M.ancho + Math.abs(vz) * M.alto;
  const dentro = q => q.x > 4 && q.z > 4 && q.x < M.ancho - 4 && q.z < M.alto - 4;
  let cands = null;
  for (let k = 0; k < 3; k++) {
    let par = null, mejorC = Infinity;
    for (let intento = 0; intento < 60 && mejorC > 0.04; intento++) {
      const a = (rnd() - 0.5) * L * 0.42, b = ((k - 1) * 0.3 + (rnd() - 0.5) * 0.18) * anchoLat;
      const p0 = { x: cx + ux * a + vx * b, z: cz + uz * a + vz * b }; if (!dentro(p0)) continue;
      const p = libreVisible(p0.x, p0.z); if (!p) continue; puntos.push(p); const q = libreVisible(2 * cx - p.x, 2 * cz - p.z); puntos.pop(); if (!q) continue;
      if (!dentro(p) || !dentro(q) || enDespliegue(p) || enDespliegue(q)) continue;
      if (Math.hypot(q.x - (2 * cx - p.x), q.z - (2 * cz - p.z)) > 6) continue; // el gemelo tiene que caer en su sitio
      if (Math.hypot(p.x - q.x, p.z - q.z) < 10 || puntos.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 10 || Math.hypot(o.x - q.x, o.z - q.z) < 10)) continue;
      const l0p = largo(b0, p), l1p = largo(b1, p), l0q = largo(b0, q), l1q = largo(b1, q);
      if (!isFinite(l0p) || !isFinite(l1p) || !isFinite(l0q) || !isFinite(l1q)) continue; // alcanzables por los dos
      // justo: el camino real de cada ejército a «su» diamante de la pareja mide lo mismo (ríos y puentes incluidos)
      const c = (Math.abs(l0p - l1q) + Math.abs(l1p - l0q)) / (l0p + l1q + l1p + l0q);
      if (c < mejorC) { mejorC = c; par = [p, q]; }
    }
    // mapa sin simetría (p. ej. un río que obliga a rodear): la pareja se busca por caminos de igual longitud, no por espejo
    if (mejorC > 0.08) {
      if (!cands) {
        cands = [];
        for (let n = 0; n < 160 && cands.length < 70; n++) {
          const a = (rnd() - 0.5) * L * 0.5, bl = (rnd() - 0.5) * 0.9 * anchoLat;
          const p0 = { x: cx + ux * a + vx * bl, z: cz + uz * a + vz * bl }; if (!dentro(p0)) continue;
          const p = libreVisible(p0.x, p0.z); if (!p || !dentro(p) || enDespliegue(p)) continue;
          const l0 = largo(b0, p), l1 = largo(b1, p); if (!isFinite(l0) || !isFinite(l1)) continue;
          cands.push({ ...p, l0, l1, lat: (p.x - cx) * vx + (p.z - cz) * vz });
        }
      }
      const objetivo = (k - 1) * 0.3 * anchoLat;
      for (const p of cands) for (const q of cands) {
        if (p === q || Math.hypot(p.x - q.x, p.z - q.z) < 16) continue;
        if (puntos.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 10 || Math.hypot(o.x - q.x, o.z - q.z) < 10)) continue;
        if (p.l0 > p.l1 || q.l1 > q.l0) continue; // p es el del ejército 0 y q el del 1
        const c = (Math.abs(p.l0 - q.l1) + Math.abs(p.l1 - q.l0)) / (p.l0 + q.l1 + p.l1 + q.l0) + Math.abs(p.lat + q.lat - 2 * objetivo) / anchoLat * 0.08;
        if (c < mejorC) { mejorC = c; par = [{ x: p.x, z: p.z }, { x: q.x, z: q.z }]; }
      }
    }
    if (par && mejorC < 0.1) puntos.push(...par); // si no es justa, la busca luego el relleno (con todos los huecos del mapa)
  }
  // mapa muy cerrado (bosque denso, lagos, pueblos): las parejas que falten, entre los huecos que quedan, también con caminos
  // de igual longitud desde las dos bases (la del ejército 0 y la del 1), aunque sea con algo menos de holgura
  // [lejanía mínima a objetos, holgura mínima, separación, desigualdad admitida]: primero solo huecos del todo despejados
  for (const [lj, hm, sep, cmax] of [[2, 3, 10, 0.12], [2, 2.5, 10, 0.12], [2, 2, 8, 0.15], [1, 2.5, 10, 0.15], [1, 2, 8, 0.2], [0, 2, 8, 0.25], [0, 2, 6, 9]]) {
    if (puntos.length >= 7) break;
    const libres = sitios.filter(q => q.lejos >= lj && q.h >= hm && dentro(q) && puntos.every(o => Math.hypot(o.x - q.x, o.z - q.z) >= sep));
    const muestra = []; for (let n = 0; n < 90 && libres.length; n++) muestra.push(libres.splice(Math.floor(rnd() * libres.length), 1)[0]);
    for (const q of muestra) if (q.l0 === undefined) { q.l0 = largo(b0, q); q.l1 = largo(b1, q); }
    const val = muestra.filter(q => isFinite(q.l0) && isFinite(q.l1));
    while (puntos.length < 7) {
      let par = null, mejorC = cmax;
      if (puntos.length < 6) for (const p of val) for (const q of val) {
        if (p.l0 > p.l1 || q.l1 > q.l0 || Math.hypot(p.x - q.x, p.z - q.z) < 16) continue;
        if (puntos.some(o => Math.hypot(o.x - p.x, o.z - p.z) < sep || Math.hypot(o.x - q.x, o.z - q.z) < sep)) continue;
        const c = (Math.abs(p.l0 - q.l1) + Math.abs(p.l1 - q.l0)) / (p.l0 + q.l1 + p.l1 + q.l0) + (Math.max(0, 4 - p.h) + Math.max(0, 4 - q.h)) * 0.01;
        if (c < mejorC) { mejorC = c; par = [p, q]; }
      } else for (const p of val) { // impar: el que queda, a la misma distancia de los dos
        if (puntos.some(o => Math.hypot(o.x - p.x, o.z - p.z) < sep)) continue;
        const c = Math.abs(p.l0 - p.l1) / (p.l0 + p.l1); if (c < mejorC) { mejorC = c; par = [p]; }
      }
      if (!par) break;
      puntos.push(...par.map(q => ({ x: q.x, z: q.z })));
    }
  }
  while (puntos.length < 7) puntos.push(libreVisible(cx + (rnd() - 0.5) * M.ancho * 0.5, cz + (rnd() - 0.5) * M.alto * 0.5, true)); // nunca debería hacer falta
  mundo.gemas = puntos.slice(0, 7).map((p, k) => ({ i: k, id: orden[k], x: p.x, z: p.z, cogida: false }));
  mundo.inventario = mundo.equipos.map(() => []);
  mundo.areas = [];
  if (M.vista) M.vista(vistaPrev);
}

// Comprobación de recogida y efectos que duran (maldición). Se llama en cada paso.
export function pasoGemas(mundo, dt) {
  if (!mundo.gemas) return;
  for (const g of mundo.gemas) {
    if (g.cogida) continue;
    let quien = null;
    mundo.rejilla.cerca(g.x, g.z, RADIO_RECOGIDA, s => { if (!quien && s.vivo && Math.hypot(s.x - g.x, s.z - g.z) < RADIO_RECOGIDA) quien = s; });
    if (quien && quien.f.equipo === EQUIPO_GOBLINS) { g.cogida = true; mundo.emit('gemaRobada', { gema: g }); } // los goblins se lo llevan
    else if (quien) { g.cogida = true; mundo.inventario[quien.f.equipo].push(g.id); mundo.emit('gema', { gema: g, equipo: quien.f.equipo }); }
  }
  mundo.areas = (mundo.areas || []).filter(a => {
    if (mundo.t > a.hasta) return false;
    mundo.rejilla.cerca(a.x, a.z, a.r, s => { if (s.vivo && s.f.equipo !== a.equipo && Math.hypot(s.x - a.x, s.z - a.z) < a.r) mundo.aplicarDanio(s, a.dps * dt, null); });
    return true;
  });
}

// ¿Tendría efecto el diamante ahí? Devuelve null si sí, o el motivo por el que no.
export function motivoGemaInutil(mundo, equipo, i, x, z) {
  const id = mundo.inventario && mundo.inventario[equipo][i]; if (!id) return 'No tienes ese diamante.';
  const g = GEMA[id], r = g.radio;
  const soldados = (amigos, f = () => true) => mundo.formaciones.some(fm => fm.viva && (amigos ? fm.equipo === equipo : fm.equipo !== equipo) && fm.miembros.some(s => s.vivo && Math.hypot(s.x - x, s.z - z) < r && f(s)));
  if (g.tipo === 'cura') return soldados(true, s => s.hp < s.f.s.hp * 0.98) ? null : 'Ninguna de tus tropas está herida en esa zona.';
  const enemigoCerca = mundo.formaciones.some(fm => fm.viva && fm.equipo !== equipo && fm.miembros.some(s => s.vivo && Math.hypot(s.x - x, s.z - z) < r + 12));
  if (g.tipo === 'escudo') return !soldados(true) ? 'No hay tropas tuyas en esa zona para proteger.' : enemigoCerca ? null : 'No hay enemigos cerca de esas tropas: el escudo se desperdiciaría.';
  if (!soldados(false)) return 'No hay enemigos en esa zona: el diamante se desperdiciaría.';
  return aDistanciaDeAtaque(mundo, equipo, x, z, r) ? null : LEJOS;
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
  const t = mundo.t, medir = fotoVida(mundo), extra = [];
  switch (g.tipo) {
    case 'fuego': enArea(g.radio, (s, u) => mundo.aplicarDanio(s, g.dano * (1 - u * 0.5), null)); break;
    case 'rayo': enArea(g.radio, (s, u) => mundo.aplicarDanio(s, g.dano * (1 - u * 0.4), null)); break;
    case 'hielo': enArea(g.radio, s => { mundo.aplicarDanio(s, g.dano, null); s.f.lentoHasta = t + g.dur; }); break;
    case 'veneno': mundo.areas.push({ x, z, r: g.radio, equipo, dps: g.dano, hasta: t + g.dur }); extra.push({ x, z, v: -Math.round(g.dano * g.dur) }); break;
    case 'cura': enArea(g.radio, (s) => { s.hp = Math.min(s.f.s.hp, s.hp + g.cura); }, true); break;
    case 'escudo': { const vistas = new Set(); enArea(g.radio, s => { if (!vistas.has(s.f)) { vistas.add(s.f); s.f.escudoHasta = t + g.dur; extra.push({ x: s.f.centro.x, z: s.f.centro.z, txt: '+50%' }); } }, true); break; }
    case 'sismo': enArea(g.radio, (s, u) => {
      mundo.aplicarDanio(s, g.dano * (1 - u * 0.5), null);
      const dx = s.x - x, dz = s.z - z, l = Math.hypot(dx, dz) || 1, px = s.x + dx / l * 2.5, pz = s.z + dz / l * 2.5;
      if (mundo.mapa.paso(s.x, s.z, px, pz)) { s.x = px; s.z = pz; }
    }); break;
  }
  mundo.emit('gemaUsada', { id, equipo, x, z, radio: g.radio, cambios: [...extra, ...medir()] });
  return true;
}
