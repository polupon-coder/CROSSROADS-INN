import { OBJETO, EQUIPO_GOBLINS } from './datos.js';
import { buscarRuta } from './nucleo/ruta.js';
import { fotoVida, aDistanciaDeAtaque, LEJOS } from './especiales.js';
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
  const largo = (a, b) => { const r = buscarRuta(M, a.x, a.z, b.x, b.z); if (!r) return Infinity; let L = 0, p = a; for (const q of r) { L += Math.hypot(q.x - p.x, q.z - p.z); p = q; } return L; };
  const b0 = base(0), b1 = base(1);
  // punto despejado: libre y lejos de copas de árboles, rocas y edificios (para que el diamante se vea entero)
  const radioObj = o => { const d = OBJETO[o.t] || {}; return (/^arbol|casa_arbol/.test(o.t) ? 4.5 : d.ancho ? d.ancho / 2 : Math.max(2, (d.alto || 3) * 0.45)) * (o.s || 1) + 1.5; };
  // ni sobre un puente ni al borde del agua o la lava
  const orilla = (x, z) => { for (let a = 0; a < 6.28; a += 0.52) if (M.tipoSuelo(x + Math.cos(a) * 3, z + Math.sin(a) * 3).agua) return true; return false; };
  const enPuente = (x, z) => { const [i, j] = M.celdaDe(x, z); return M.esPuente && M.dentro(i, j) && M.esPuente[j * M.gw + i]; };
  // ni en el fondo de una grieta o al pie de un acantilado
  const hondo = (x, z) => { const h = M.altura(x, z); for (let r = 3; r <= 10; r += 3.5) for (let a = 0; a < 6.28; a += 0.52) if (M.altura(x + Math.cos(a) * r, z + Math.sin(a) * r) - h > 2.5) return true; return false; };
  const despejado = (x, z) => M.transitable(x, z) && !enPuente(x, z) && !orilla(x, z) && !hondo(x, z) && (M.objetos || []).every(o => Math.hypot(o.x - x, o.z - z) > radioObj(o));
  const libreVisible = (x, z) => {
    for (let r = 0; r < 30; r += 1.5) for (let a = 0; a < 6.28; a += r ? 1.2 / r : 7) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (px > 3 && pz > 3 && px < M.ancho - 3 && pz < M.alto - 3 && despejado(px, pz)) return { x: px, z: pz }; }
    return M.puntoLibre(x, z);
  };
  const orden = GEMAS.map(g => g.id).sort(() => rnd() - 0.5);
  const puntos = [];
  if (M.fortaleza) { // asalto: todas en el campo entre tu despliegue y el foso, en parejas simétricas
    const F = M.fortaleza, zf = Math.max(...F.muros.map(m => Math.max(m.z1, m.z2))) + 14, z0 = Z[0].z - 4, ze = cx;
    const fila = t => zf + (z0 - zf) * t;
    puntos.push(libreVisible(ze, fila(0.5)));
    for (const [dx, t] of [[16, 0.25], [32, 0.7], [46, 0.35]]) {
      const p = libreVisible(ze - dx, fila(t)); puntos.push(p, libreVisible(2 * ze - p.x, p.z));
    }
    mundo.gemas = puntos.map((p, k) => ({ i: k, id: orden[k], x: p.x, z: p.z, cogida: false }));
    mundo.inventario = mundo.equipos.map(() => []); mundo.areas = [];
    return;
  }
  // diamante central: el punto libre cerca del centro con caminos más parecidos desde las dos bases
  let mejor = null, md = Infinity;
  for (let k = 0; k < 40; k++) {
    const a = rnd() * Math.PI * 2, r = k < 4 ? k * 3 : 4 + rnd() * Math.min(cx, cz) * 0.6;
    const p = libreVisible(cx + Math.cos(a) * r * 1.6, cz + Math.sin(a) * r * 0.5);
    const l0 = largo(b0, p), l1 = largo(b1, p); if (!isFinite(l0) || !isFinite(l1)) continue;
    const v = Math.abs(l0 - l1) + Math.hypot(p.x - cx, p.z - cz) * 0.6; if (v < md) { md = v; mejor = p; }
  }
  puntos.push(mejor || libreVisible(cx, cz));
  // tres parejas espejo (giro de 180° sobre el centro) entre los dos ejércitos, sea cual sea su orientación
  // (sirve también para mapas del editor con los despliegues a los lados)
  const L = Math.hypot(b1.x - b0.x, b1.z - b0.z) || 1, ux = (b1.x - b0.x) / L, uz = (b1.z - b0.z) / L, vx = -uz, vz = ux;
  const anchoLat = Math.abs(vx) * M.ancho + Math.abs(vz) * M.alto;
  const enDespliegue = q => Z.some(z => q.x > z.x - 4 && q.x < z.x + z.w + 4 && q.z > z.z - 4 && q.z < z.z + z.h + 4);
  const dentro = q => q.x > 4 && q.z > 4 && q.x < M.ancho - 4 && q.z < M.alto - 4;
  let cands = null;
  for (let k = 0; k < 3; k++) {
    let par = null, mejorC = Infinity;
    for (let intento = 0; intento < 60 && mejorC > 0.04; intento++) {
      const a = (rnd() - 0.5) * L * 0.42, b = ((k - 1) * 0.3 + (rnd() - 0.5) * 0.18) * anchoLat;
      const p0 = { x: cx + ux * a + vx * b, z: cz + uz * a + vz * b }; if (!dentro(p0)) continue;
      const p = libreVisible(p0.x, p0.z), q = libreVisible(2 * cx - p.x, 2 * cz - p.z);
      if (!dentro(p) || !dentro(q) || enDespliegue(p) || enDespliegue(q)) continue;
      if (Math.hypot(q.x - (2 * cx - p.x), q.z - (2 * cz - p.z)) > 6) continue; // el gemelo tiene que caer en su sitio
      if (puntos.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 8 || Math.hypot(o.x - q.x, o.z - q.z) < 8)) continue;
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
          const p = libreVisible(p0.x, p0.z); if (!dentro(p) || enDespliegue(p)) continue;
          const l0 = largo(b0, p), l1 = largo(b1, p); if (!isFinite(l0) || !isFinite(l1)) continue;
          cands.push({ ...p, l0, l1, lat: (p.x - cx) * vx + (p.z - cz) * vz });
        }
      }
      const objetivo = (k - 1) * 0.3 * anchoLat;
      for (const p of cands) for (const q of cands) {
        if (p === q || Math.hypot(p.x - q.x, p.z - q.z) < 16) continue;
        if (puntos.some(o => Math.hypot(o.x - p.x, o.z - p.z) < 8 || Math.hypot(o.x - q.x, o.z - q.z) < 8)) continue;
        if (p.l0 > p.l1 || q.l1 > q.l0) continue; // p es el del ejército 0 y q el del 1
        const c = (Math.abs(p.l0 - q.l1) + Math.abs(p.l1 - q.l0)) / (p.l0 + q.l1 + p.l1 + q.l0) + Math.abs(p.lat + q.lat - 2 * objetivo) / anchoLat * 0.08;
        if (c < mejorC) { mejorC = c; par = [{ x: p.x, z: p.z }, { x: q.x, z: q.z }]; }
      }
    }
    if (par) puntos.push(...par);
  }
  mundo.gemas = puntos.slice(0, 7).map((p, k) => ({ i: k, id: orden[k], x: p.x, z: p.z, cogida: false }));
  mundo.inventario = mundo.equipos.map(() => []);
  mundo.areas = [];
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
