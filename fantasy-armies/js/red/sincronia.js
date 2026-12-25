// Sincronización de partidas en línea.
// El anfitrión simula la batalla y envía instantáneas del estado ~10 veces por segundo;
// cada invitado las aplica a su copia del mundo (solo para dibujar) y envía sus órdenes al anfitrión.
const FORMAS = ['linea', 'bloque', 'columna', 'dispersa'], POSTURAS = ['agresiva', 'defensiva', 'mantener'], ORDENES = ['mover', 'atacar'];
const PELIGROS = ['geiserAviso', 'geiserAtaque', 'entAviso', 'entGolpe', 'hielo', 'cristalAviso', 'cristalGolpe', 'rayoAviso', 'rayoGolpe'];
const PROY = ['flecha', 'magia', 'bala', 'cura'];
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;

function indices(mundo) {
  if (mundo._idx && mundo._idx.n === mundo.formaciones.length) return mundo._idx;
  const F = mundo.formaciones, fi = new Map(), si = new Map(), sol = [];
  F.forEach((f, i) => { fi.set(f, i); for (const m of f.miembros) { si.set(m, sol.length); sol.push(m); } });
  return (mundo._idx = { n: F.length, fi, si, sol });
}

// ---------- órdenes ----------
export function codificarOrden(mundo, f, orden, encolar) {
  const { fi } = indices(mundo);
  const o = { ...orden };
  if (o.objetivo) o.objetivo = fi.get(o.objetivo);
  if (o.est) o.est = o.est.id;
  delete o.ruta;
  return { t: 'orden', fi: fi.get(f), o, e: !!encolar };
}
export function aplicarOrden(mundo, msg, equipoPermitido) {
  const f = mundo.formaciones[msg.fi];
  if (!f || f.equipo !== equipoPermitido) return;
  const o = { ...msg.o };
  if (o.objetivo != null) o.objetivo = mundo.formaciones[o.objetivo];
  mundo.ordenar(f, o, msg.e);
}

// ---------- eventos (para sonidos, avisos y efectos del invitado) ----------
export function grabarEventos(mundo, buffer) {
  const { fi, si } = indices(mundo);
  let golpes = 0;
  mundo.on('gema', d => buffer.push(['gema', { i: d.gema.i, equipo: d.equipo }]));
  mundo.on('gemaUsada', d => buffer.push(['gemaUsada', d]));
  mundo.on('dragonAviso', d => buffer.push(['dragonAviso', d]));
  mundo.on('dragonAtaque', d => buffer.push(['dragonAtaque', d]));
  for (const n of PELIGROS) mundo.on(n, d => buffer.push([n, d]));
  mundo.on('especial', d => buffer.push(['especial', d]));
  mundo.on('goblins', d => buffer.push(['goblins', { fi: fi.get(d.f), x: r1(d.x), z: r1(d.z), contra: d.contra }]));
  mundo.on('gemaRobada', d => buffer.push(['gemaRobada', { i: d.gema.i }]));
  mundo.on('curacion', d => buffer.push(['curacion', { x: r1(d.x), z: r1(d.z), area: d.area }]));
  mundo.on('explosion', d => buffer.push(['explosion', { x: r1(d.x), z: r1(d.z), tipo: d.tipo, area: d.area, raza: d.raza }]));
  mundo.on('disparo', d => buffer.push(['disparo', { si: si.get(d.m), tipo: d.tipo }]));
  mundo.on('golpe', d => { if (golpes++ % 3 === 0) buffer.push(['golpe', { si: si.get(d.m) }]); });
  mundo.on('formacionDestruida', d => buffer.push(['formacionDestruida', { fi: fi.get(d.f) }]));
  mundo.on('generalAtacado', d => buffer.push(['generalAtacado', { fi: fi.get(d.f) }]));
  mundo.on('habilidadActivada', d => buffer.push(['habilidadActivada', { fi: fi.get(d.f) }]));
  let golpesPiedra = 0;
  mundo.on('golpeEstructura', d => { if (golpesPiedra++ % 3 === 0) buffer.push(['golpeEstructura', { si: si.get(d.s), id: d.e.id }]); });
  mundo.on('disparoTorre', d => buffer.push(['disparoTorre', { id: d.t.id }]));
  mundo.on('aceite', d => buffer.push(['aceite', { x: r1(d.x), z: r1(d.z), r: d.r }]));
  mundo.on('plaza', d => buffer.push(['plaza', d]));
}
const estructura = (mundo, id) => mundo.mapa.fortaleza && mundo.mapa.fortaleza.estructuras.find(e => e.id === id);
function reproducirEventos(mundo, eventos, modo) {
  const { sol } = indices(mundo), F = mundo.formaciones;
  for (const [tipo, d] of eventos || []) {
    if (tipo === 'explosion') mundo.emit('explosion', d);
    else if (tipo === 'curacion') mundo.emit('curacion', d);
    else if (tipo === 'gemaUsada') mundo.emit('gemaUsada', d);
    else if (tipo === 'dragonAviso' || tipo === 'dragonAtaque' || PELIGROS.includes(tipo)) mundo.emit(tipo, d);
    else if (tipo === 'especial') mundo.emit('especial', d);
    else if (tipo === 'goblins' && F[d.fi]) mundo.emit('goblins', { f: F[d.fi], x: d.x, z: d.z, contra: d.contra });
    else if (tipo === 'gemaRobada' && mundo.gemas) mundo.emit('gemaRobada', { gema: mundo.gemas[d.i] });
    else if (tipo === 'gema' && mundo.gemas) mundo.emit('gema', { gema: mundo.gemas[d.i], equipo: d.equipo });
    else if (tipo === 'disparo' && sol[d.si]) mundo.emit('disparo', { m: sol[d.si], tipo: d.tipo });
    else if (tipo === 'golpe' && sol[d.si]) mundo.emit('golpe', { m: sol[d.si] });
    else if (['formacionDestruida', 'generalAtacado', 'habilidadActivada'].includes(tipo) && F[d.fi]) mundo.emit(tipo, { f: F[d.fi] });
    else if (tipo === 'golpeEstructura' && sol[d.si] && estructura(mundo, d.id)) mundo.emit(tipo, { s: sol[d.si], e: estructura(mundo, d.id) });
    else if (tipo === 'disparoTorre' && estructura(mundo, d.id)) mundo.emit(tipo, { t: estructura(mundo, d.id) });
    else if (tipo === 'aceite' || tipo === 'plaza') mundo.emit(tipo, d);
  }
}

// ---------- instantánea ----------
export function instantanea(partida, extra) {
  const m = partida.mundo, { fi, si } = indices(m), modo = partida.modo;
  const f = m.formaciones.map(x => {
    const o = x.orden && !x.orden.auto ? x.orden : null;
    return [FORMAS.indexOf(x.forma), POSTURAS.indexOf(x.postura), r2(x.dir), x.cols, o ? ORDENES.indexOf(o.tipo) : -1,
      o && o.tipo === 'mover' ? r1(o.x) : 0, o && o.tipo === 'mover' ? r1(o.z) : 0, o && o.objetivo ? fi.get(o.objetivo) : -1,
      r1(x.centro.x), r1(x.centro.z), x.enCombate ? 1 : 0, x.liderado ? 1 : 0, x.peligro != null ? r1(x.peligro) : -99, r1(x.pos.x), r1(x.pos.z), x.fija && x.puestoMuro != null ? x.puestoMuro : null];
  });
  const s = [];
  for (const x of m.formaciones) for (const q of x.miembros) s.push(r1(q.x), r1(q.z), r2(q.ang), Math.round(q.hp), Math.round(q.golpe * 10), r1(q.rapidez), q.vivo ? 0 : r1(q.muerteT));
  const pr = m.proyectiles.map(p => [PROY.indexOf(p.tipo), r1(p.x0), r1(p.z0), r1(p.y0), r1(p.x1), r1(p.z1), r1(p.y1), r2(p.t), r2(p.dur), r1(p.arco), p.raza]);
  // lo que ve cada jugador en línea (el anfitrión es el equipo 0)
  const vis = {};
  const host = partida.config.equipoAnfitrion || 0;
  for (const e of m.humanos || [1]) if (e !== host && m.visibles[e]) vis[e] = [...m.visibles[e]].map(id => m.formaciones.findIndex(x => x.id === id)).filter(i => i >= 0);
  const est = { t: 'est', T: r2(m.t), fase: partida.fase, f, s, pr, vis, bj: m.bajas, fin: m.terminado || null, ...extra };
  if (m.gemas) { est.ge = m.gemas.map(g => g.cogida ? 1 : 0); est.inv = m.inventario; }
  if (m.recargaEsp) est.re = m.recargaEsp;
  const fs = modo.sistemas.fortaleza;
  if (fs) est.fz = { h: fs.estructuras.map(e => Math.max(0, Math.round(e.hp))), toma: r2(fs.toma), d: fs.disputa ? 1 : 0, ac: fs.aceiteUsado ? 1 : 0 };
  if (modo.sistemas.generales) est.g = modo.sistemas.generales.generales.map(g => g ? [r1(g.habilidad.listaEn), r1(g.habilidad.activaHasta)] : null);
  if (modo.sistemas.generales) est.gm = modo.sistemas.generales.muertes;
  return est;
}

export function aplicarInstantanea(partida, est, equipo = 1) {
  const m = partida.mundo, { sol } = indices(m), modo = partida.modo;
  m.t = est.T; m.bajas = est.bj;
  est.f.forEach((d, i) => {
    const x = m.formaciones[i]; if (!x) return;
    x.forma = FORMAS[d[0]]; x.postura = POSTURAS[d[1]]; x.dir = d[2]; x.cols = d[3];
    if (d[4] === 0) x.orden = { tipo: 'mover', x: d[5], z: d[6], ruta: null };
    else if (d[4] === 1) x.orden = { tipo: 'atacar', objetivo: m.formaciones[d[7]] };
    else x.orden = null;
    x.cola = [];
    x.centro = { x: d[8], z: d[9] }; x.enCombate = !!d[10]; x.liderado = !!d[11]; x.peligro = d[12] > -99 ? d[12] : undefined;
    x.pos = { x: d[13], z: d[14] };
    // tiradores en el adarve: suben o bajan como en la partida del anfitrión
    const A = m.adarve, pm = d[15] ?? null;
    if (A && pm !== (x.fija ? x.puestoMuro : null) && !x.prefijada) {
      if (x.fija) A.bajar(x);
      const e = pm != null && A.estructuras.find(q => q.id === pm);
      if (e) { x.fija = true; x.puestoMuro = e.id; x.colocada = true; x.yFija = m.mapa.altura(e.x, e.z) + A.F.alto - 0.35; m.emit('adarve', { f: x, e, sube: true }); }
    }
  });
  const fs = modo.sistemas.fortaleza;
  if (est.fz && fs) {
    fs.toma = est.fz.toma; fs.disputa = !!est.fz.d; if (est.fz.ac) fs.aceiteUsado = true;
    fs.estructuras.forEach((e, k) => { const h = est.fz.h[k]; if (h == null) return; if (h < e.hp) e.tocada = m.t; e.hp = h; if (h <= 0 && !e.roto) fs.derribar(e); });
  }
  const s = est.s;
  for (let k = 0; k < sol.length; k++) {
    const q = sol[k], b = k * 7;
    q.tx = s[b]; q.tz = s[b + 1]; q.ang = s[b + 2]; q.hp = s[b + 3]; q.golpe = s[b + 4] / 10; q.rapidez = s[b + 5];
    const vivo = s[b + 6] === 0;
    if (!vivo && q.vivo) { q.x = q.tx; q.z = q.tz; }
    q.vivo = vivo; q.muerteT = s[b + 6];
    if (q._nuevo === undefined) { q.x = q.tx; q.z = q.tz; q._nuevo = false; }
  }
  if (est.re) m.recargaEsp = est.re;
  if (est.ge && m.gemas) { est.ge.forEach((c, k) => { if (m.gemas[k]) m.gemas[k].cogida = !!c; }); m.inventario = est.inv; }
  m.proyectiles = est.pr.map(p => ({ tipo: PROY[p[0]], x0: p[1], z0: p[2], y0: p[3], x1: p[4], z1: p[5], y1: p[6], t: p[7], dur: p[8], arco: p[9], raza: p[10] }));
  const vis = est.vis && est.vis[equipo]; if (vis) m.visibles[equipo] = new Set(vis.map(i => m.formaciones[i] && m.formaciones[i].id));
  if (est.g && modo.sistemas.generales) est.g.forEach((d, e) => { const g = modo.sistemas.generales.general(e); if (g && d) { g.habilidad.listaEn = d[0]; g.habilidad.activaHasta = d[1]; } });
  if (est.gm && modo.sistemas.generales) modo.sistemas.generales.muertes = est.gm;
  if (partida.vcs) partida.vcs.restanteRemoto = est.dur ? Math.max(0, est.dur - est.T) : Infinity;
  reproducirEventos(m, est.ev, modo);
}

// El invitado suaviza el movimiento entre instantáneas.
export function suavizar(mundo, dt) {
  const k = Math.min(1, dt * 12);
  for (const f of mundo.formaciones) for (const q of f.miembros) {
    if (q.tx === undefined) continue;
    q.x += (q.tx - q.x) * k; q.z += (q.tz - q.z) * k;
    q.y = f.fija && f.yFija != null ? f.yFija : mundo.mapa.alturaPaso(q.x, q.z);
  }
}
