// Estrategias de la IA, una por modo de juego. Todas usan las mismas utilidades de IA.js.
import { normalFuera } from '../fortaleza.js';
const DISTANCIA = ['arqueros', 'arcanistas', 'artilleria'];

// ================= DESTRUCCIÓN TOTAL =================
// Avanza en línea de batalla (cuerpo a cuerpo delante, tiradores detrás, artillería atrás,
// caballería en los flancos) y elimina al enemigo eligiendo buenas contrapartidas.
export class EstrategiaAniquilacion {
  constructor(ia) { this.ia = ia; }
  pensar() { this.batalla(this.ia.tropas); }

  // Lógica de combate reutilizable por otras estrategias.
  batalla(tropas, opciones = {}) {
    const ia = this.ia; if (!tropas.length) return;
    const enem = ia.enemigas;
    const yo = ia.centroide(tropas), ellos = opciones.objetivo || ia.frenteEnemigo();
    const dir = Math.atan2(ellos.x - yo.x, ellos.z - yo.z);
    const d = ia.dist(yo, ellos);
    const avance = enem.length ? Math.max(0, d - 26) : Math.min(d - 8, 30);
    const frente = opciones.frente || { x: yo.x + Math.sin(dir) * avance, z: yo.z + Math.cos(dir) * avance };
    this.linea(tropas, frente, dir, enem, opciones);
  }

  linea(tropas, frente, dir, enem, op = {}) {
    const ia = this.ia, m = ia.mundo.mapa;
    const fx = Math.sin(dir), fz = Math.cos(dir), rx = Math.cos(dir), rz = -Math.sin(dir);
    const lat = f => (f.centro.x - frente.x) * rx + (f.centro.z - frente.z) * rz;
    const cac = tropas.filter(f => !DISTANCIA.includes(f.cat) && f.cat !== 'caballeria').sort((a, b) => lat(a) - lat(b));
    const dist = tropas.filter(f => f.cat === 'arqueros' || f.cat === 'arcanistas').sort((a, b) => lat(a) - lat(b));
    const art = tropas.filter(f => f.cat === 'artilleria');
    const cab = tropas.filter(f => f.cat === 'caballeria').sort((a, b) => lat(a) - lat(b));
    const colocar = (lista, atras, hueco) => {
      const ancho = lista.reduce((s, f) => s + f.anchura() + hueco, 0);
      let x = -ancho / 2;
      for (const f of lista) {
        const w = f.anchura() + hueco, l = x + w / 2; x += w;
        const p = m.puntoLibre(frente.x + rx * l - fx * atras, frente.z + rz * l - fz * atras);
        f._puesto = p;
      }
      return ancho;
    };
    const anchoFrente = colocar(cac, 0, 4);
    colocar(dist, 10, 3); colocar(art, 20, 5);
    cab.forEach((f, k) => {
      const lado = k % 2 === 0 ? 1 : -1, l = lado * (Math.max(anchoFrente, 20) / 2 + 14 + Math.floor(k / 2) * 12);
      f._puesto = m.puntoLibre(frente.x + rx * l + fx * 4, frente.z + rz * l + fz * 4);
    });
    // en difícil, la tropa de choque del extremo rodea al enemigo por una ruta alternativa
    if (ia.dif.experto && enem.length && cac.length > 2 && !op.sinFlanqueo) {
      const ext = cac[cac.length - 1], ec = ia.centroide(enem), d = ia.dist(ext.centro, ec);
      if (d > 30 && d < 80 && !ext.enCombate) {
        const w = Math.max(...enem.map(g => g.anchura())) / 2 + 26;
        const p = m.puntoEnRegion(ec.x + rx * w - fx * 6, ec.z + rz * w - fz * 6, m.regionDe(ext.centro.x, ext.centro.z));
        if (Math.abs((p.x - ec.x) * rx + (p.z - ec.z) * rz) > w * 0.6) ext._puesto = p, ext._flanco = true;
      } else ext._flanco = false;
    }
    for (const f of tropas) f._puesto = this.ajustarPuesto(f, f._puesto, fx, fz);
    for (const f of tropas) this.actuar(f, enem, dir, op);
  }

  // Lee el terreno: el puesto debe ser alcanzable a pie; los tiradores buscan altura (o bosque);
  // nadie espera al enemigo sobre un puente o un vado.
  ajustarPuesto(f, p, fx, fz) {
    if (!p) return p;
    const ia = this.ia, m = ia.mundo.mapa, reg = m.regionDe(f.centro.x, f.centro.z);
    p = m.puntoEnRegion(p.x, p.z, reg);
    const malo = q => m.enPuente(q.x, q.z) || m.tipoSuelo(q.x, q.z).clave === 'pantano';
    if (f.esDistancia && ia.dif.id !== 'facil') {
      const valor = q => m.altura(q.x, q.z) + (f.cat === 'arqueros' && m.tipoSuelo(q.x, q.z).clave === 'bosque' ? 0.8 : 0) - (malo(q) ? 5 : 0);
      let mejor = p, mv = valor(p) + 1;
      for (const r of [7, 13]) for (let k = 0; k < 10; k++) {
        const a = k / 10 * Math.PI * 2, q = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r };
        if (!m.transitable(q.x, q.z) || m.regionDe(q.x, q.z) !== reg) continue;
        const v = valor(q) - r * 0.04 - Math.max(0, -(Math.cos(a) * fx + Math.sin(a) * fz)) * 0.4; // sin retroceder demasiado
        if (v > mv) { mv = v; mejor = q; }
      }
      return mejor;
    }
    for (let k = 1; k <= 6 && malo(p); k++) { // retroceder hasta tierra firme
      const q = m.puntoLibre(p.x - fx * 4 * k, p.z - fz * 4 * k);
      if (!malo(q) && m.regionDe(q.x, q.z) === reg) return q;
    }
    return p;
  }

  // Decide para una formación: atacar, retroceder (si es tirador acosado) o ir a su puesto.
  actuar(f, enem, dir, op = {}) {
    const ia = this.ia;
    const radio = op.radio || (f.cat === 'caballeria' ? 40 : f.esDistancia ? f.s.alc + 8 : 24);
    const cerca = enem.filter(g => ia.dist(g.centro, f.centro) < radio + g.anchura() / 2);
    // tiradores: retroceder si el cuerpo a cuerpo enemigo se acerca (dificultad alta)
    if (f.esDistancia && ia.dif.flanqueo) {
      const amenaza = enem.find(g => !g.esDistancia && ia.dist(g.centro, f.centro) < 11 && g.cat !== 'artilleria');
      if (amenaza && !f.enCombate) {
        const dx = f.centro.x - amenaza.centro.x, dz = f.centro.z - amenaza.centro.z, l = Math.hypot(dx, dz) || 1;
        const p = ia.mundo.mapa.puntoLibre(f.centro.x + dx / l * 16, f.centro.z + dz / l * 16);
        ia.mover(f, p.x, p.z, Math.atan2(-dx, -dz));
        return;
      }
    }
    if (cerca.length) {
      const g = ia.mejorObjetivo(f, cerca, op.extra);
      // caballería con flanqueo: rodear antes de cargar
      if (f.cat === 'caballeria' && ia.dif.flanqueo && !f.enCombate && g && ia.dist(g.centro, f.centro) > 25 && !g.esDistancia) {
        const gx = Math.sin(g.dir), gz = Math.cos(g.dir);
        const p = ia.mundo.mapa.puntoLibre(g.centro.x - gx * 14 + gz * 10, g.centro.z - gz * 14 - gx * 10);
        if (ia.dist(p, f.centro) > 8 && !(f.orden && f.orden.tipo === 'atacar' && f.orden.objetivo === g)) {
          if (!(f.orden && f.orden.tipo === 'mover')) { ia.mundo.ordenar(f, { tipo: 'mover', x: p.x, z: p.z }); ia.mundo.ordenar(f, { tipo: 'atacar', objetivo: g }, true); }
          return;
        }
      }
      if (g) { ia.atacar(f, g); return; }
    }
    if (f.orden && f.orden.tipo === 'atacar' && f.orden.objetivo.viva && ia.dist(f.orden.objetivo.centro, f.centro) < radio * 1.4) return;
    if (f._puesto) ia.mover(f, f._puesto.x, f._puesto.z, dir);
  }
}

// ================= CAPTURA DE BANDERA =================
// Reparte el ejército en defensa, incursión, escolta, recuperación y ataque.
export class EstrategiaGeneral extends EstrategiaAniquilacion {
  constructor(ia, modo) { super(ia); this.modo = modo; }
  pensar() {
    const ia = this.ia, m = ia.mundo;
    const gs = this.modo.sistemas.generales;
    const g = gs.general(ia.equipo), eg = gs.general(ia.rival);
    const egVisible = eg && eg.viva && m.esVisible(ia.equipo, eg);
    const enem = ia.enemigas;
    const tropas = ia.tropas;
    const extra = x => (x === eg ? 0.35 : 1);
    if (!tropas.length && g && g.viva) { // solo queda el general: huir del enemigo
      const amenaza = enem[0];
      if (amenaza) { const dx = g.centro.x - amenaza.centro.x, dz = g.centro.z - amenaza.centro.z, l = Math.hypot(dx, dz) || 1; const p = m.mapa.puntoLibre(g.centro.x + dx / l * 20, g.centro.z + dz / l * 20); ia.mover(g, p.x, p.z); }
      return;
    }
    const yo = ia.centroide(tropas);
    let ellos = ia.frenteEnemigo();
    // sin enemigos a la vista: batir el terreno hacia donde se oculta el general rival
    if (!enem.some(x => !x.esGeneral) && eg && eg.viva) ellos = { x: eg.centro.x + Math.sin(m.t * 0.1) * 12, z: eg.centro.z + Math.cos(m.t * 0.1) * 12 };
    const dir = Math.atan2(ellos.x - yo.x, ellos.z - yo.z);
    // guardia: lanceros (o una infantería) junto al general
    let guardia = tropas.filter(f => f.cat === 'lanceros').slice(0, 2);
    if (!guardia.length) guardia = tropas.filter(f => f.cat === 'infanteria').slice(0, 1);
    const asalto = tropas.filter(f => f.cat === 'caballeria');
    const resto = tropas.filter(f => !guardia.includes(f) && !asalto.includes(f));

    // ¿todo el ejército a por el general rival? (si está al alcance y poco protegido)
    let todos = false;
    if (egVisible) {
      const escolta = enem.filter(x => x !== eg && ia.dist(x.centro, eg.centro) < 16).length;
      const cerca = ia.dist(eg.centro, yo) < 60;
      todos = ia.dif.experto ? escolta <= 1 && cerca : escolta === 0 && cerca && ia.dif.flanqueo;
    }
    // resto del ejército: línea de batalla con prioridad al general rival
    if (resto.length) {
      if (todos) for (const f of resto) ia.atacar(f, eg);
      else this.batalla(resto, { extra, objetivo: ellos });
    }
    // asalto: caballería contra el general rival si es viable
    for (const f of asalto) {
      if (egVisible && (todos || ia.dif.flanqueo || enem.filter(x => x !== eg && ia.dist(x.centro, eg.centro) < 15).length <= 1)) ia.atacar(f, eg);
      else this.actuar(f, enem, dir, { extra });
    }
    if (!g || !g.viva) return;
    // general: detrás de la línea, huye si le amenazan
    const amenazas = enem.filter(x => ia.dist(x.centro, g.centro) < 20 && !x.esGeneral);
    let puesto;
    if (amenazas.length) {
      const a = ia.centroide(amenazas), dx = g.centro.x - a.x, dz = g.centro.z - a.z, l = Math.hypot(dx, dz) || 1;
      puesto = m.mapa.puntoLibre(g.centro.x + dx / l * 18, g.centro.z + dz / l * 18);
    } else {
      const atras = resto.length ? 20 : 8;
      const ref = resto.length ? ia.centroide(resto) : yo;
      puesto = m.mapa.puntoLibre(ref.x - Math.sin(dir) * atras, ref.z - Math.cos(dir) * atras);
    }
    if (eg && egVisible && todos && ia.dif.experto && g.fraccion > 0.7 && ia.dist(eg.centro, g.centro) < 25) ia.atacar(g, eg);
    else ia.mover(g, puesto.x, puesto.z, dir);
    // habilidad: cuando hay tropas combatiendo cerca o el general sufre
    if (gs.listo(g)) {
      const aliados = tropas.filter(f => ia.dist(f.centro, g.centro) < g.habilidad.radio && f.enCombate).length;
      if (aliados >= 2 || (g.fraccion < 0.6 && ['silvanos', 'enanos'].includes(g.raza)) || (g.raza === 'gnomos' && tropas.some(f => f.s.mecanica && f.enemigosCerca.length))) gs.activar(g);
    }
    // guardia: entre el general y el enemigo; ataca lo que se acerque
    guardia.forEach((f, k) => {
      const amenaza = enem.filter(x => ia.dist(x.centro, g.centro) < 26).sort((a, b) => ia.dist(a.centro, g.centro) - ia.dist(b.centro, g.centro))[0];
      if (amenaza) { ia.atacar(f, amenaza); return; }
      const lado = guardia.length > 1 ? (k ? 1 : -1) * 7 : 0;
      const p = m.mapa.puntoLibre(g.pos.x + Math.sin(dir) * 8 + Math.cos(dir) * lado, g.pos.z + Math.cos(dir) * 8 - Math.sin(dir) * lado);
      ia.mover(f, p.x, p.z, dir);
    });
  }
}

// ================= ASALTO A LA FORTALEZA (la IA defiende) =================
// Los tiradores se colocan tras la muralla por donde llega el enemigo; el cuerpo a cuerpo espera tras la
// puerta y corre a tapar cualquier puerta derribada o brecha; quien entra en el recinto es atacado por todos.
// La guarnición nunca sale a campo abierto.
export class EstrategiaFortaleza extends EstrategiaAniquilacion {
  constructor(ia, modo) { super(ia); this.modo = modo; this.sinGemas = true; }
  pensar() {
    const ia = this.ia, m = ia.mundo, M = m.mapa, fs = this.modo.sistemas.fortaleza, F = fs.F;
    // aceite hirviendo sobre el montón que golpea la puerta principal
    if (fs.puedeAceite(ia.equipo) && fs.enZonaAceite() >= 9) fs.aceite(ia.equipo);
    const tropas = ia.tropas.filter(f => !f.fija);
    if (!tropas.length) return;
    const enem = ia.enemigas, dentro = enem.filter(g => !g.fija && fs.dentro(g.centro.x, g.centro.z));
    const cx = F.centro.x, cz = F.centro.z, expuestos = new Set(fs.expuestos());
    const haciaDentro = (x, z, d) => { const dx = cx - x, dz = cz - z, l = Math.hypot(dx, dz) || 1; return M.puntoLibre(x + dx / l * d, z + dz / l * d); };
    // aberturas: puertas derribadas y brechas (las que dan al campo)
    const abiertas = fs.aberturas().filter(e => e.tipo !== 'muro' || expuestos.has(e)); // las que dan a un acantilado no cuentan
    const principal = F.puertas.find(p => p.principal) || F.puertas[0];
    const Z = M.zonas.despliegue[0], foco = enem.length ? ia.centroide(enem) : { x: Z.x + Z.w / 2, z: Z.z + Z.h / 2 };
    // tramo de muralla más cercano al enemigo: allí se ponen los tiradores
    const cerca = F.muros.filter(e => expuestos.has(e) && !e.roto).sort((a, b) => Math.hypot(a.x - foco.x, a.z - foco.z) - Math.hypot(b.x - foco.x, b.z - foco.z))[0] || principal;
    const tiradores = tropas.filter(f => f.esDistancia); let choque = tropas.filter(f => !f.esDistancia);
    const dirA = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
    // guardia de la bandera: un cuerpo a cuerpo no se separa nunca de ella (se captura en pocos segundos)
    const P = F.plaza;
    if (!this.guardia || !this.guardia.viva || this.guardia.fija) this.guardia = choque.length >= 2 ? (choque.find(f => f.cat === 'lanceros') || choque.find(f => f.cat === 'infanteria') || choque[choque.length - 1]) : null;
    const G = this.guardia;
    if (G) {
      choque = choque.filter(f => f !== G);
      const g = enem.filter(x => !x.fija && m.alcanzable(G, x, true) && ia.dist(x.centro, P) < P.r + 10).sort((a, b) => ia.dist(a.centro, P) - ia.dist(b.centro, P))[0];
      if (g) ia.atacar(G, g); else { const q = M.puntoLibre(P.x, P.z - P.r * 0.4); ia.mover(G, q.x, q.z, dirA(q, foco)); }
    }
    // 0) asaltantes en el adarve: la infantería y los lanceros más cercanos suben por la escalera a echarlos
    const arriba = enem.filter(g => g.fija && g.asalto);
    for (const g of arriba) {
      const e = fs.tramoDe(g); if (!e || !e.pie) continue;
      const ya = choque.filter(f => f.vaAsalto === e);
      const f = ya[0] || choque.filter(f => fs.puedeEscalar(f) && !f.vaAsalto).sort((a, b) => ia.dist(a.centro, e.pie) - ia.dist(b.centro, e.pie))[0];
      if (!f) continue;
      ia.atacar(f, g); choque = choque.filter(x => x !== f);
    }
    // 1) enemigos dentro: todo el cuerpo a cuerpo a por ellos; los tiradores disparan desde donde estén
    if (dentro.length) {
      for (const f of choque) { const g = ia.mejorObjetivo(f, dentro); if (g) ia.atacar(f, g); }
      for (const f of tiradores) { const g = ia.mejorObjetivo(f, dentro); if (g && ia.dist(g.centro, f.centro) < f.s.alc) ia.atacar(f, g); else this.aSuPuesto(f, cerca, haciaDentro, foco, dirA); }
      return;
    }
    // 2) salida: si hay artillería o tiradores poco escoltados cerca de una puerta, la caballería y parte del
    //    cuerpo a cuerpo salen a por ellos y vuelven a entrar cuando caen o cuando la cosa se pone fea
    const salen = this.salida(choque, enem, F, M, m);
    // 3) tapar las aberturas (la más amenazada primero) con el cuerpo a cuerpo; si no hay, esperar tras la puerta principal
    choque = choque.filter(f => !salen.has(f));
    const objetivos = abiertas.length ? abiertas.sort((a, b) => Math.hypot(a.x - foco.x, a.z - foco.z) - Math.hypot(b.x - foco.x, b.z - foco.z)) : [principal];
    choque.forEach((f, k) => {
      const e = objetivos[k % Math.min(objetivos.length, Math.max(1, Math.ceil(choque.length / 2)))];
      const p = haciaDentro(e.x, e.z, abiertas.length ? 4 + (k >> 1) * 3 : 9 + (k >> 1) * 4);
      const lado = (k % 2 ? 1 : -1) * (f.anchura() / 2 + 3), dir = dirA(p, foco);
      const q = M.puntoLibre(p.x + Math.cos(dir) * lado, p.z - Math.sin(dir) * lado);
      // enemigos al alcance desde dentro (en la brecha): atacarlos
      const g = enem.find(x => m.alcanzable(f, x) && ia.dist(x.centro, q) < 14);
      if (g) ia.atacar(f, g); else ia.mover(f, q.x, q.z, dir);
    });
    // arqueros: a los tramos libres del adarve más cercanos al enemigo, subiendo por sus escaleras
    const libres = fs.tramosAdarve().filter(e => fs.libre(e) && !tiradores.some(f => f.vaAdarve === e)).sort((a, b) => Math.hypot(a.x - foco.x, a.z - foco.z) - Math.hypot(b.x - foco.x, b.z - foco.z));
    for (const f of tiradores) {
      if (f.vaAdarve) continue;
      if (f.cat === 'arqueros' && libres.length && fs.puedeSubir(f)) { m.ordenar(f, { tipo: 'adarve', est: libres.shift() }); continue; }
      this.aSuPuesto(f, cerca, haciaDentro, foco, dirA);
    }
  }
  salida(choque, enem, F, M, m) {
    const ia = this.ia, S = this.sal;
    // puertas sanas que dan al campo del atacante
    if (!this.puertasCampo) {
      const Z = M.zonas.despliegue[0], b = M.puntoLibre(Z.x + Z.w / 2, Z.z + Z.h / 2), rb = M.regionDe(b.x, b.z);
      this.puertasCampo = F.puertas.filter(p => { const { nx, nz } = normalFuera(F, p); for (const d of [8, 12, 16]) { const x = p.x + nx * d, z = p.z + nz * d; if (M.transitable(x, z) && M.regionDe(x, z) === rb) return true; } return false; });
    }
    const puertas = this.puertasCampo.filter(p => !p.roto);
    const cuerpo = g => !g.esDistancia && !g.fija;
    if (S) {
      const o = S.objetivo, gl = S.fs.filter(f => f.viva && f.fraccion > 0.45);
      const lejos = !puertas.some(p => ia.dist(p, o.centro) < 60);
      if (!o.viva || lejos || !gl.length || m.t - S.t0 > 50) { this.sal = null; this.calma = m.t + 20; return new Set(); }
      for (const f of gl) ia.atacar(f, o);
      S.fs = gl; return new Set(gl);
    }
    if (!puertas.length || m.t < (this.calma || 0) || choque.length < 2) return new Set();
    // presa: artillería o tiradores fuera, cerca de una puerta, con poca escolta cuerpo a cuerpo
    let mejor = null, md = Infinity;
    for (const g of enem) {
      if (g.fija || !g.esDistancia || g.equipo === 2 || this.modo.sistemas.fortaleza.dentro(g.centro.x, g.centro.z)) continue;
      const p = puertas.find(p => ia.dist(p, g.centro) < 45); if (!p) continue;
      const escolta = enem.filter(h => cuerpo(h) && h.equipo !== 2 && ia.dist(h.centro, g.centro) < 14).length;
      if (escolta > 1) continue;
      const d = ia.dist(p, g.centro) * (g.cat === 'artilleria' ? 0.6 : 1);
      if (d < md) { md = d; mejor = g; }
    }
    if (!mejor) return new Set();
    const cab = choque.filter(f => f.cat === 'caballeria'), resto = choque.filter(f => f.cat !== 'caballeria' && f.fraccion > 0.6).sort((a, b) => ia.dist(a.centro, mejor.centro) - ia.dist(b.centro, mejor.centro));
    const fs = [...cab, ...resto.slice(0, Math.max(cab.length ? 0 : 1, Math.floor(choque.length / 2) - cab.length))].filter(f => f.fraccion > 0.45);
    if (!fs.length) return new Set();
    this.sal = { objetivo: mejor, fs, t0: m.t };
    for (const f of fs) ia.atacar(f, mejor);
    m.emit('salida', { equipo: fs[0].equipo, objetivo: mejor });
    return new Set(fs);
  }
  // tiradores: tras el tramo de muralla más amenazado, repartidos a lo largo, disparando por encima
  aSuPuesto(f, tramo, haciaDentro, foco, dirA) {
    const ia = this.ia, tir = ia.tropas.filter(g => g.esDistancia && !g.fija), k = tir.indexOf(f), n = tir.length;
    const atras = f.cat === 'artilleria' ? 16 : f.cat === 'arcanistas' ? 9 : 6;
    const base = haciaDentro(tramo.x, tramo.z, atras);
    const vx = tramo.x1 !== undefined ? tramo.x2 - tramo.x1 : Math.cos(tramo.a || 0), vz = tramo.x1 !== undefined ? tramo.z2 - tramo.z1 : Math.sin(tramo.a || 0), l = Math.hypot(vx, vz) || 1;
    const off = (k - (n - 1) / 2) * 7;
    const p = ia.mundo.mapa.puntoLibre(base.x + vx / l * off, base.z + vz / l * off);
    const g = ia.enemigas.filter(x => ia.dist(x.centro, f.centro) < f.s.alc).sort((a, b) => ia.dist(a.centro, f.centro) - ia.dist(b.centro, f.centro))[0];
    if (g && ia.dist(p, f.centro) < 8) { ia.atacar(f, g); return; }
    ia.mover(f, p.x, p.z, dirA(p, foco));
  }
}

// ================= ASALTO A LA FORTALEZA (la IA ataca; el jugador defiende) =================
// Asedio y choque contra la puerta más a mano (la principal si se puede); los tiradores barren el adarve
// y la caballería y los lanceros esperan fuera cubriendo a los de la puerta. Abierta una brecha útil,
// todos entran a por la guarnición y a ocupar la plaza del torreón.
export class EstrategiaAsaltante extends EstrategiaAniquilacion {
  constructor(ia, modo) { super(ia); this.modo = modo; this.sinGemas = true; this.blanco = null; }
  pensar() {
    const ia = this.ia, m = ia.mundo, M = m.mapa, fs = this.modo.sistemas.fortaleza, F = fs.F;
    const tropas = ia.tropas; if (!tropas.length) return;
    const Z = M.zonas.despliegue[ia.equipo], base = M.puntoLibre(Z.x + Z.w / 2, Z.z + Z.h / 2), rb = M.regionDe(base.x, base.z);
    const P = F.plaza, pp = M.puntoLibre(P.x, P.z);
    const abierto = M.regionDe(pp.x, pp.z) === rb; // se puede llegar a la plaza a pie
    const visibles = ia.enemigas, moviles = visibles.filter(g => !g.fija);
    const cerca = (f, r) => moviles.filter(g => m.alcanzable(f, g) && ia.dist(g.centro, f.centro) < r);
    const disparar = f => { const g = visibles.filter(x => m.alcanzable(f, x) && ia.dist(x.centro, f.centro) < f.s.alc * 1.05).sort((a, b) => ia.dist(a.centro, f.centro) - ia.dist(b.centro, f.centro))[0]; if (g) { ia.atacar(f, g); return true; } return false; };
    if (abierto) { // dentro: a por la guarnición y a la plaza
      // los arqueros del adarve: parte de la infantería y los lanceros suben por las escaleras interiores a por ellos
      const muros = visibles.filter(g => g.fija && !g.asalto && (e => e && !e.roto && e.pie)(fs.tramoDe(g)));
      const escala = new Set();
      if (muros.length) {
        const aptos = tropas.filter(f => fs.puedeEscalar(f) && !cerca(f, 12).length);
        let cupo = Math.ceil(aptos.length / 2);
        for (const g of muros) {
          if (cupo <= 0) break;
          const e = fs.tramoDe(g), libres = aptos.filter(f => !escala.has(f));
          const f = libres.find(f => f.vaAsalto === e) || libres.sort((a, b) => ia.dist(a.centro, e.pie) - ia.dist(b.centro, e.pie))[0];
          if (!f) break;
          escala.add(f); cupo--; ia.atacar(f, g);
        }
      }
      tropas.forEach((f, k) => {
        if (escala.has(f)) return;
        if (f.esDistancia && disparar(f)) return;
        const g = ia.mejorObjetivo(f, cerca(f, f.esDistancia ? 10 : 28));
        if (g) { ia.atacar(f, g); return; }
        const a = k * 2.4, r = Math.min(P.r * 0.8, 2 + (k % 4) * 2), q = M.puntoLibre(P.x + Math.cos(a) * r, P.z + Math.sin(a) * r);
        ia.mover(f, q.x, q.z);
      });
      return;
    }
    // cerrado: elegir la puerta (o el tramo) a derribar, por dónde se llega desde el campo
    if (!this.blanco || this.blanco.roto) {
      const accesible = e => { const { nx, nz } = normalFuera(F, e); for (const d of [8, 12, 16]) { const x = e.x + nx * d, z = e.z + nz * d; if (M.transitable(x, z) && M.regionDe(x, z) === rb) return true; } return false; };
      const dB = e => Math.hypot(e.x - base.x, e.z - base.z) * (e.tipo === 'puerta' ? (e.principal ? 0.6 : 0.8) : 1.4);
      this.blanco = F.estructuras.filter(e => !e.roto && e.tipo !== 'torre' && accesible(e)).sort((a, b) => dB(a) - dB(b))[0] || null;
    }
    const B = this.blanco; if (!B) return this.batalla(tropas);
    const { nx, nz } = normalFuera(F, B), fuera = d => M.puntoLibre(B.x + nx * d, B.z + nz * d), dirB = Math.atan2(-nx, -nz);
    tropas.forEach((f, k) => {
      const g = ia.mejorObjetivo(f, cerca(f, 14)); // una salida de la guarnición: se le hace frente
      if (g && !f.esDistancia) { ia.atacar(f, g); return; }
      if (['artilleria', 'colosos', 'infanteria', 'arcanistas'].includes(f.cat)) {
        if (f.cat === 'arcanistas' && disparar(f)) return;
        if (!(f.orden && f.orden.tipo === 'asedio' && f.orden.est === B)) m.ordenar(f, { tipo: 'asedio', est: B });
        return;
      }
      if (f.esDistancia) { if (disparar(f)) return; const q = fuera(20), l = (k % 2 ? 1 : -1) * (6 + (k >> 1) * 5); const p = M.puntoLibre(q.x + nz * l, q.z - nx * l); ia.mover(f, p.x, p.z, dirB); return; }
      // lanceros y caballería: fuera, a los lados de la puerta, listos para entrar
      const q = fuera(f.cat === 'caballeria' ? 26 : 16), l = (k % 2 ? 1 : -1) * (10 + (k >> 1) * 6), p = M.puntoLibre(q.x + nz * l, q.z - nx * l);
      ia.mover(f, p.x, p.z, dirB);
    });
  }
}
